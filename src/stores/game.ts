import { acceptHMRUpdate, defineStore } from 'pinia';
import { computed, reactive, ref, toRefs } from 'vue';
import type { CityId, DrugId, TradeDirection, TradeResult } from 'types';
import type { Arrival, EncounterOutcome } from 'domain/events';
import { getCity } from 'data/cities';
import { createGame } from 'domain/game';
import * as engine from 'domain/engine';
import { weeklyPayment } from 'domain/collections';
import { groupCargo, heldQty, totalHeld } from 'domain/cargo';
import { isFinalDay, nextInterest } from 'domain/debt';
import { loadGame, saveGame, clearSave } from 'src/services/gameStorage';
import { outcomeMessage } from 'src/presentation/encounters';
import { createLogPresenter, logCategory } from 'src/presentation/log';

export type Discovery = Arrival & {
  encounter?: { id: EncounterOutcome['id']; message: string };
};
const fresh = () => createGame(Date.now() >>> 0);

export const useGameStore = defineStore('game', () => {
  const saved = loadGame();
  const state = reactive(saved?.state ?? fresh());
  const previousLog = ref(saved?.previousLog ?? []);
  const presentEvent = createLogPresenter();
  const discovery = ref<Discovery | null>(null);
  const reviewing = ref(false);
  const weekly = computed(() => weeklyPayment(state));
  const collecting = computed(() => !!weekly.value?.dueNow && !reviewing.value);
  const cargoUsed = computed(() => totalHeld(state.cargoLots));

  function persist() {
    saveGame({ state, previousLog: previousLog.value });
  }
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
  function chooseEncounter(index: number) {
    const result = engine.chooseEncounter(state, index);
    if (!result) return;
    const message = outcomeMessage(result);
    if (discovery.value) discovery.value.encounter = { id: result.id, message };
    persist();
    return message;
  }
  function reset() {
    clearSave();
    Object.assign(state, fresh());
    previousLog.value = [];
    finishTurn();
  }
  return {
    ...toRefs(state),
    discovery,
    weekly,
    collecting,
    cargoUsed,
    city: computed(() => getCity(state.cityId)),
    tradeCount: computed(
      () =>
        previousLog.value.filter((entry) => logCategory(entry) === 'trade').length +
        state.events.filter((event) => event.type === 'trade').length,
    ),
    log: computed(() => previousLog.value.concat(state.events.map(presentEvent))),
    canWorkStreetJob: computed(() => engine.canWorkStreetJob(state)),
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
    chooseEncounter,
    reset,
  };
});
if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useGameStore, import.meta.hot));
