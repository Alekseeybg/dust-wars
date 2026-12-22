import { acceptHMRUpdate, defineStore } from 'pinia';
import { computed, reactive, ref, toRefs, onScopeDispose } from 'vue';
import type { CityId, DrugId, TradeDirection, TradeResult } from 'types';
import type { Arrival, EncounterOutcome } from 'domain/events';
import { getCity } from 'data/cities';
import { createGame } from 'domain/game';
import * as engine from 'domain/engine';
import { weeklyPayment } from 'domain/collections';
import { groupCargo, heldQty, totalHeld } from 'domain/cargo';
import { isFinalDay, nextInterest } from 'domain/debt';
import {
  campaignSlot,
  SAVE_KEY,
  type SaveProblem,
  type SaveStatus,
} from 'src/services/gameStorage';
import type { CampaignSave } from 'src/services/campaignSave';
import { normal, rulesForDifficulty, type Difficulty } from 'data/difficulties';
import { outcomeMessage } from 'src/presentation/encounters';
import type { EquipmentId } from 'data/equipment';
import { equipmentPlan, type EquipmentAction } from 'domain/equipment';
import { createLogPresenter } from 'src/presentation/log';
import {
  bankTransferLimit,
  bankWeek,
  transferBank,
  unlockBank,
  type BankTransfer,
} from 'domain/bank';

export type Discovery = Arrival & {
  encounter?: { id: EncounterOutcome['id']; message: string };
};
function fresh(difficulty: Difficulty, seed = Date.now() >>> 0) {
  return createGame(seed, rulesForDifficulty(difficulty));
}

export const useGameStore = defineStore('game', () => {
  const slot = campaignSlot();
  const status = ref<SaveStatus>('empty');
  const problem = ref<SaveProblem | null>(null);
  const playing = ref(false);
  const pending = ref(false);
  // Keep the reactive fields stable across replacements. No campaign is playable until opened.
  const state = reactive(fresh(normal, 0));
  const previousLog = ref<CampaignSave['previousLog']>([]);
  const presentEvent = createLogPresenter();
  const discovery = ref<Discovery | null>(null);
  const reviewing = ref(false);
  const weekly = computed(() => weeklyPayment(state));
  const collecting = computed(() => !!weekly.value?.dueNow && !reviewing.value);
  const cargoUsed = computed(() => totalHeld(state.cargoLots));

  function install(save: CampaignSave) {
    Object.assign(state, save.state);
    previousLog.value = save.previousLog;
    discovery.value = null;
    reviewing.value = false;
    status.value = 'ready';
  }

  function refresh() {
    if (playing.value || pending.value) return;
    const saved = slot.read();
    status.value = saved.status;
    problem.value = null;
    if (saved.campaign) {
      try {
        // Resolve event references before an imported history reaches the log.
        if (!saved.campaign.state.events.every((event) => presentEvent(event)))
          throw new Error('Invalid event');
        install(saved.campaign);
      } catch {
        status.value = 'invalid';
      }
    }
  }
  refresh();

  async function openCampaign(difficulty?: Difficulty) {
    if (playing.value) return true;
    if (
      pending.value ||
      status.value === 'unavailable' ||
      (!difficulty && status.value !== 'ready')
    )
      return false;
    pending.value = true;
    try {
      problem.value = await slot.claim();
      if (problem.value) return false;
      if (difficulty) {
        const next = { state: fresh(difficulty), previousLog: [] };
        problem.value = slot.write(next);
        if (problem.value) {
          slot.close();
          return false;
        }
        install(next);
      }
      playing.value = true;
      if (unlockBank(state)) persist();
      return true;
    } finally {
      pending.value = false;
    }
  }
  function leave() {
    slot.close();
    playing.value = false;
    refresh();
  }
  function persist() {
    if (!playing.value) return;
    problem.value = slot.write({ state, previousLog: previousLog.value });
  }
  function storageChanged(event: StorageEvent) {
    if (event.key !== null && event.key !== SAVE_KEY) return;
    const issue = slot.check();
    if (issue) problem.value = issue;
  }
  function restorePage(event: PageTransitionEvent) {
    if (!event.persisted) return;
    if (playing.value) window.location.reload();
    else refresh();
  }
  window.addEventListener('storage', storageChanged);
  window.addEventListener('pagehide', slot.close);
  window.addEventListener('pageshow', restorePage);
  onScopeDispose(() => {
    slot.close();
    window.removeEventListener('storage', storageChanged);
    window.removeEventListener('pagehide', slot.close);
    window.removeEventListener('pageshow', restorePage);
  });
  function requestCollection() {
    if (!weekly.value?.dueNow) return false;
    reviewing.value = false;
    return true;
  }
  function trade(direction: TradeDirection, id: DrugId, qty: number): TradeResult {
    const result = engine.trade(state, direction, id, qty, reviewing.value);
    if (result.ok) persist();
    return result;
  }
  function payDebt(amount?: number) {
    const result = engine.payDebt(state, amount);
    if (result.ok) persist();
    return result;
  }
  function resolveCollection(choice: engine.CollectionChoice | 'review') {
    if (choice === 'review') {
      reviewing.value = !!weekly.value?.dueNow;
      return;
    }
    if (engine.resolveCollection(state, choice)) {
      reviewing.value = false;
      persist();
    }
  }
  function finishTurn(arrival?: Arrival) {
    discovery.value = arrival?.firstVisit ? arrival : null;
    reviewing.value = false;
    persist();
  }
  function travel(id: CityId) {
    const result = engine.travel(state, id);
    if (result.ok) finishTurn(result.arrivalEvent);
    else requestCollection();
    return result;
  }
  function advanceDay() {
    if (!requestCollection() && engine.advanceDay(state)) finishTurn();
  }
  function recover(method: engine.RecoveryMethod) {
    if (!playing.value || problem.value || requestCollection() || !engine.recover(state, method))
      return false;
    finishTurn();
    return true;
  }
  function dismissEmergencyNotice() {
    if (!playing.value || problem.value || !engine.acknowledgeEmergencyTreatment(state)) return;
    persist();
  }
  function dismissReputationNotice() {
    if (!playing.value || problem.value || state.reputation.pendingRank === null) return;
    state.reputation.pendingRank = null;
    persist();
  }
  function acknowledgeChapterCompletion() {
    if (!playing.value || problem.value || !state.goals.completion) return;
    if (state.goals.completion.acknowledged) return;
    state.goals.completion.acknowledged = true;
    persist();
  }
  function resolvePoliceNotice() {
    const notice = state.heatActivity.policeNotice;
    if (!playing.value || problem.value || !notice) return false;
    if (notice.kind === 'stop') engine.acknowledgePoliceStop(state);
    else {
      while (state.heatActivity.policeNotice && engine.serveCustodyDay(state)) {
        // Each custody day advances and settles the calendar independently.
      }
      reviewing.value = false;
      if (state.phase === 'lost') discovery.value = null;
    }
    persist();
    return true;
  }
  function dismissHeatWarning() {
    if (!playing.value || problem.value) return;
    state.heatActivity.warningPending = null;
    persist();
  }
  function chooseEncounter(index: number) {
    const result = engine.chooseEncounter(state, index);
    if (!result) return;
    const message = outcomeMessage(result);
    if (discovery.value) discovery.value.encounter = { id: result.id, message };
    persist();
    return message;
  }
  function reset() {
    if (!playing.value) return false;
    const next = { state: fresh(normal), previousLog: [] };
    problem.value = slot.write(next);
    if (!problem.value) install(next);
    return !problem.value;
  }
  function bankTransfer(direction: BankTransfer, amount: number) {
    if (!playing.value || problem.value || collecting.value) return false;
    if (!transferBank(state, direction, amount)) return false;
    persist();
    return true;
  }
  function changeEquipment(action: EquipmentAction, id: EquipmentId) {
    if (
      !playing.value ||
      problem.value ||
      !engine.changeEquipment(state, action, id, reviewing.value)
    )
      return false;
    persist();
    return true;
  }
  function requestRumor(city: CityId) {
    if (!playing.value || problem.value || !engine.requestRumor(state, city)) return false;
    persist();
    return true;
  }
  function dismissBankNotice() {
    if (!playing.value || problem.value || !state.bank.unlockNoticePending) return;
    state.bank.unlockNoticePending = false;
    persist();
  }
  return {
    ...toRefs(state),
    status,
    problem,
    playing,
    pending,
    refresh,
    openCampaign,
    leave,
    retrySave: persist,
    backup: slot.backup,
    discovery,
    weekly,
    collecting,
    cargoUsed,
    bankWeek: computed(() => bankWeek(state)),
    maxDeposit: computed(() => (collecting.value ? 0 : bankTransferLimit(state, 'deposit'))),
    maxWithdrawal: computed(() => (collecting.value ? 0 : bankTransferLimit(state, 'withdraw'))),
    bankTransfer,
    equipmentQuote: (action: EquipmentAction, id: EquipmentId) =>
      equipmentPlan(state, action, id, reviewing.value),
    changeEquipment,
    requestRumor,
    dismissBankNotice,
    city: computed(() => getCity(state.cityId)),
    tradeCount: computed(() => state.goals.tradeCount),
    log: computed(() => previousLog.value.concat(state.events.map(presentEvent))),
    canWorkStreetJob: computed(() => engine.canWorkStreetJob(state)),
    restPlan: computed(() => engine.recoveryPlan(state, 'lieLow')),
    treatmentPlan: computed(() => engine.recoveryPlan(state, 'treatment')),
    freeCapacity: computed(() => state.capacity - cargoUsed.value),
    finalDay: computed(() => isFinalDay(state)),
    nextInterest: computed(() => nextInterest(state)),
    maxDebtPayment: computed(() => Math.min(state.cash, state.debt)),
    cargoGroups: computed(() => groupCargo(state.cargoLots)),
    heldQty: (id: DrugId) => heldQty(state.cargoLots, id),
    buy: (id: DrugId, qty: number) => trade('buy', id, qty),
    sell: (id: DrugId, qty: number) => trade('sell', id, qty),
    workStreetJob() {
      if (engine.workStreetJob(state)) finishTurn();
    },
    dismissDiscovery() {
      discovery.value = null;
    },
    debugAddMoney(amount: number) {
      if (engine.debugAddMoney(state, amount)) persist();
    },
    requestCollection,
    resolveCollection,
    payDebt,
    travel,
    advanceDay,
    recover,
    dismissEmergencyNotice,
    dismissReputationNotice,
    acknowledgeChapterCompletion,
    resolvePoliceNotice,
    dismissHeatWarning,
    chooseEncounter,
    reset,
  };
});
if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useGameStore, import.meta.hot));
