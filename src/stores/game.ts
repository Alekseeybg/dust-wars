import { acceptHMRUpdate, defineStore } from 'pinia';
import type {
  CityId,
  GameState,
  DrugId,
  LogCategory,
  LogKind,
  LogSegment,
  TradeResult,
  TradeDirection,
} from 'types';
import { CONFIG } from 'data/config';
import { ENCOUNTERS } from 'data/encounters';
import { rollEncounter, resolveEncounter } from 'domain/encounters';
import { planTravel, restoreVisits, revealedByVisit } from 'domain/travel';
import { getCity } from 'data/cities';
import { advanceMarkets, createDistricts } from 'domain/markets';
import { calculateMarket } from 'domain/pricing';
import { heldQty, totalHeld, groupCargo } from 'domain/cargo';
import { money } from 'utils/format';
import { saveGame, loadGame, clearSave } from 'src/services/gameStorage';
import { createGame } from 'domain/game';
import { prepareTrade } from 'domain/trading';
import { dailyInterest, debtWarning, isFinalDay, prepareDebtPayment } from 'domain/debt';
import { recordPricePoints } from 'domain/history';
import { logSegment, epochMovementSegments } from 'domain/log';

function restoreOrFresh(): GameState {
  const saved = loadGame();
  if (!saved) return createGame(Date.now() >>> 0);

  saved.districts ??= createDistricts(saved.seed, saved.day, saved.market?.epoch);
  const local = saved.districts[saved.cityId];
  local.observedDay = saved.day;
  saved.openingPrices ??= null;
  saved.market = calculateMarket(saved.cityId, local, saved.supply, saved.openingPrices);
  saved.marketHistory = recordPricePoints(saved.marketHistory ?? {}, saved.market, saved.day);
  saved.pendingEncounter ??= null;
  saved.discovery ??= null;
  if (!saved.recentEncounters) {
    const legacy = saved as GameState & { lastEncounter?: GameState['pendingEncounter'] };
    saved.recentEncounters = legacy.lastEncounter ? [legacy.lastEncounter] : [];
    delete legacy.lastEncounter;
  }
  saved.visitedCities = restoreVisits(saved);
  saved.cargoLots = saved.cargoLots ?? {};
  if (saved.phase === 'survival' && saved.debt === 0) saved.phase = 'building';
  return saved;
}

export const useGameStore = defineStore('game', {
  state: (): GameState => restoreOrFresh(),

  getters: {
    city: (s) => getCity(s.cityId),

    canWorkStreetJob: (s) =>
      s.phase === 'survival' &&
      !s.pendingEncounter &&
      !isFinalDay(s) &&
      s.cash < CONFIG.JOB_CASH_LIMIT &&
      !totalHeld(s.cargoLots),
    cargoUsed: (s) => totalHeld(s.cargoLots),

    freeCapacity: (s) => s.capacity - totalHeld(s.cargoLots),

    finalDay: (s) => isFinalDay(s),
    nextInterest: (s) => (isFinalDay(s) ? 0 : dailyInterest(s.debt)),
    maxDebtPayment: (s) => Math.max(0, Math.floor(Math.min(s.cash, s.debt))),

    cargoGroups: (s) => groupCargo(s.cargoLots),

    /** Units held for a specific drug, summed across lots. */
    heldQty: (s) => (drugId: DrugId) => heldQty(s.cargoLots, drugId),
  },

  actions: {
    persist() {
      saveGame(this.$state);
    },

    addLog(kind: LogKind, segments: LogSegment[] | string, category: LogCategory = 'event') {
      const segs = typeof segments === 'string' ? [logSegment(segments)] : segments;
      this.log.push({ day: this.day, kind, category, segments: segs });
    },

    // ---------------------------------------------------------- market --
    refreshMarket() {
      const district = this.districts[this.cityId];
      district.observedDay = this.day;
      const newMarket = calculateMarket(this.cityId, district, this.supply, this.openingPrices);
      this.market = newMarket;
      this.marketHistory = recordPricePoints(this.marketHistory, newMarket, this.day);
    },

    // ----------------------------------------------------------- trade --
    buy(drugId: DrugId, qty: number): TradeResult {
      return this.executeTrade('buy', drugId, qty);
    },

    sell(drugId: DrugId, qty: number): TradeResult {
      return this.executeTrade('sell', drugId, qty);
    },

    executeTrade(direction: TradeDirection, drugId: DrugId, qty: number): TradeResult {
      if (this.phase === 'lost') return { ok: false, reason: 'This run is over.' };
      if (this.pendingEncounter) return { ok: false, reason: 'Finish the encounter first.' };
      const plan = prepareTrade(this.$state, direction, drugId, qty);
      if (!plan.ok) return plan;

      this.$patch((state) => {
        state.openingPrices ??= state.market?.prices ?? null;
        state.cash = plan.update.cash;
        state.cargoLots = plan.update.cargoLots;
        state.supply = plan.update.supply;
      });
      this.addLog(plan.log.kind, plan.log.segments, 'trade');
      this.refreshMarket();
      this.persist();
      return { ok: true };
    },

    payDebt(amount?: number) {
      if (this.phase === 'lost') return { ok: false as const, reason: 'This run is over.' };
      if (this.pendingEncounter)
        return { ok: false as const, reason: 'Finish the encounter first.' };
      const plan = prepareDebtPayment(this.$state, amount ?? this.maxDebtPayment);
      if (!plan.ok) return plan;
      this.$patch(plan.update);
      if (this.debt === 0) this.phase = 'building';
      this.addLog('good', [
        logSegment('Paid '),
        logSegment(money(plan.paid), { bold: true, color: 'gold-soft' }),
        logSegment(plan.update.debt === 0 ? ' — debt cleared.' : ' toward debt. Remaining '),
        ...(plan.update.debt > 0 ? [logSegment(money(plan.update.debt), { bold: true })] : []),
      ]);
      if (this.debt === 0)
        this.addLog('good', 'Survival complete. You are debt-free. The Building phase begins.');
      this.persist();
      return { ok: true as const, paid: plan.paid };
    },

    // ------------------------------------------------------------ time --
    travel(destination: CityId) {
      const trip = planTravel(this.$state, destination);
      if (this.pendingEncounter)
        return { ...trip, ok: false, reason: 'Finish the encounter first.' };
      if (!trip.ok) return trip;
      const origin = this.city.name;
      const revealed = revealedByVisit(this.visitedCities, destination);
      this.$patch((state) => {
        state.cash -= trip.fare;
        state.discovery =
          trip.status === 'accessible'
            ? {
                origin: state.cityId,
                routes: revealed,
                miles: trip.miles,
                fare: trip.fare,
                interest: this.nextInterest,
              }
            : null;
        state.cityId = destination;

        if (trip.status === 'accessible') state.visitedCities.push(destination);
        // Never compare the previous city's prices with the arrival market.
        state.market = null;
      });
      this.advanceDay(trip.arrival - this.day, [
        logSegment('Travelled from ' + origin + ' to '),
        logSegment(this.city.name, { bold: true }),
        logSegment(' for ' + money(trip.fare) + '.'),
        ...(trip.status === 'accessible'
          ? [logSegment(' Market outlook unlocked.', { color: 'gold-soft' })]
          : []),
        ...(revealed.length
          ? [
              logSegment(
                ' Now accessible: ' + revealed.map((id) => getCity(id).name).join(', ') + '.',
              ),
            ]
          : []),
      ]);
      return trip;
    },

    dismissDiscovery() {
      this.discovery = null;
      this.persist();
    },

    workStreetJob() {
      if (!this.canWorkStreetJob) return;
      this.cash += CONFIG.JOB_PAY;
      this.addLog('good', 'Street job earned ' + money(CONFIG.JOB_PAY) + '.');
      this.advanceDay();
    },

    advanceDay(n = 1, arrivalLog?: LogSegment[]) {
      if (this.phase === 'lost' || this.pendingEncounter) return;
      for (let i = 0; i < n; i++) {
        if (this.finalDay) {
          this.phase = 'lost';
          this.addLog('bad', 'Deadline missed. The loan shark closed your operation.');
          this.persist();
          return;
        }
        this.debt += this.nextInterest;
        const previous = this.market;
        this.day += 1;
        this.openingPrices = null;
        if (!arrivalLog) this.discovery = null;
        const warning = debtWarning(this.day);
        if (this.debt > 0 && warning) this.addLog('bad', warning);

        const { changed, stories } = advanceMarkets(this.$state);
        this.refreshMarket();
        const remote = changed.filter((name) => name !== this.city.name);
        if (remote.length)
          this.addLog('info', 'Market prices shifted in ' + remote.join(', ') + '.', 'market');
        for (const story of stories) {
          this.addLog(
            'info',
            [
              logSegment(story.city + ' · ', { bold: true, color: 'gold-soft' }),
              logSegment(story.text),
            ],
            'market',
          );
        }
        if (changed.includes(this.city.name)) {
          const movement =
            previous && this.market
              ? epochMovementSegments(previous, this.market)
              : [logSegment('Market prices shifted.')];
          this.addLog(
            'info',
            [logSegment(this.city.name + ' · ', { bold: true }), ...movement],
            'market',
          );
        }
      }

      if (arrivalLog) {
        this.addLog('info', arrivalLog);
        this.pendingEncounter = rollEncounter(this.$state);
      }
      this.persist();
    },

    chooseEncounter(index: number) {
      const id = this.pendingEncounter;
      if (!id) return;
      const result = resolveEncounter(this.$state, index);
      if (!result) return;
      this.$patch(result.update);
      if (this.discovery) this.discovery.encounter = { id, message: result.message };
      this.addLog('info', [
        logSegment(ENCOUNTERS[id].title + ' · ', { bold: true, color: 'gold-soft' }),
        logSegment(result.message),
      ]);
      this.persist();
      return result.message;
    },

    // ----------------------------------------------------------- debug --
    debugAddMoney(amount: number) {
      if (this.phase === 'lost' || this.pendingEncounter) return;
      this.cash += amount;
      this.addLog('good', [
        logSegment('[DEBUG] '),
        logSegment(money(amount), { bold: true, color: 'gold-soft' }),
        logSegment(' added.'),
      ]);
      this.persist();
    },

    // ----------------------------------------------------------- reset --
    reset() {
      clearSave();
      this.$state = createGame(Date.now() >>> 0);
      this.persist();
    },
  },
});

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useGameStore, import.meta.hot));
}
