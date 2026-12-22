import { CITIES, CITY_BY_ID } from 'data/cities';
import { DRUGS, DRUG_BY_ID } from 'data/drugs';
import { ENCOUNTERS } from 'data/encounters';
import { MARKET_STORIES } from 'data/marketStories';
import type { DrugId, GameState } from 'types';
import { logCategory, type LogEntry } from 'src/presentation/logTypes';
import { newCollections } from 'domain/collections';
import { createDistricts } from 'domain/markets';
import { restoreVisits } from 'domain/travel';
import { campaignRules } from 'domain/rules';
import { refreshMarket } from 'domain/game';
import { newBankAccount } from 'domain/bank';
import { heatTier, newHeatActivity } from 'domain/heat';
import { CONFIG } from 'data/config';
import { reputationRank, restoreReputation } from 'domain/reputation';
import { restoreSkills } from 'domain/skills';
import { SKILLS, MAX_SKILL_EXPERIENCE } from 'data/skills';
import { availableVendors, newEquipment, validEquipment } from 'domain/equipment';
import { restoreGoals, updateGoals, validGoals } from 'domain/goals';

export const SAVE_VERSION = 13;
export function supportsSaveVersion(version: number) {
  return (
    version === 3 ||
    version === 4 ||
    version === 5 ||
    version === 6 ||
    version === 7 ||
    version === 8 ||
    version === 9 ||
    version === 10 ||
    version === 11 ||
    version === 12 ||
    version === SAVE_VERSION
  );
}
export interface CampaignSave {
  state: GameState;
  previousLog: LogEntry[];
}

type LegacyState = GameState & {
  log?: LogEntry[];
  discovery?: unknown;
  collections: GameState['collections'] & { reviewing?: boolean };
};

function isRecord(value: unknown) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function restoreCampaign(file: CampaignSave & { version: number }): CampaignSave | null {
  if (!supportsSaveVersion(file.version)) return null;
  const saved: LegacyState = file.state;
  if (!saved || !Number.isSafeInteger(saved.day) || !Number.isSafeInteger(saved.seed)) return null;
  const previousLog = file.version === 3 ? (saved.log ?? []) : (file.previousLog ?? []);
  if (file.version === 3) {
    saved.events = [];
    delete saved.log;
    delete saved.discovery;
  }
  if (!Array.isArray(saved.events) || !Array.isArray(previousLog)) return null;
  if (saved.rules !== undefined && !isRecord(saved.rules)) return null;
  // Saves created before collection terms were persisted used $100 + $50 per week.
  saved.rules = campaignRules({
    ...saved.rules,
    firstPayment: saved.rules?.firstPayment === undefined ? 100 : saved.rules.firstPayment,
    increase: saved.rules?.increase === undefined ? 50 : saved.rules.increase,
  });
  saved.districts ??= createDistricts(saved.seed, saved.day, saved.market?.epoch);
  saved.openingPrices ??= null;
  saved.marketHistory ??= {};
  saved.collections ??= newCollections();
  if (file.version < 5) {
    saved.bank = newBankAccount();
    saved.unlockedFeatures = { ...saved.unlockedFeatures, bank: false };
  }
  if (file.version < 6) {
    saved.heatActivity = newHeatActivity();
    const tier = heatTier(saved.heat);
    saved.heatActivity.warningPending = tier === 'critical' || tier === 'high' ? tier : null;
    saved.bank.peakBalance = saved.bank.balance;
    saved.bank.previousLargeDepositWeek = false;
  }
  saved.pendingEncounter ??= null;
  if (file.version < 8 && saved.health) {
    saved.health.emergencyUsed = false;
    saved.health.emergencyNotice = null;
    if (saved.phase !== 'lost' && saved.health.current === 0) saved.health.current = 1;
  }

  if (!saved.recentEncounters) {
    const legacy = saved as GameState & { lastEncounter?: GameState['pendingEncounter'] };
    saved.recentEncounters = legacy.lastEncounter ? [legacy.lastEncounter] : [];
    delete legacy.lastEncounter;
  }
  saved.supply ??= {};
  if (saved.visitedCities !== undefined && !Array.isArray(saved.visitedCities)) return null;
  saved.visitedCities = restoreVisits(saved);
  saved.cargoLots = saved.cargoLots ?? {};
  if (saved.phase === 'survival' && saved.debt === 0) saved.phase = 'building';
  if (file.version < 9) saved.reputation = restoreReputation(saved);
  if (file.version < 10) saved.skills = restoreSkills(saved);
  if (file.version < 11) {
    saved.equipment = newEquipment(saved.capacity);
    saved.equipment.vendors = availableVendors(saved);
  }

  if (
    !validCampaign(saved) ||
    !previousLog.every(
      (entry) =>
        Array.isArray(entry.segments) &&
        entry.segments.every((segment) => typeof segment.text === 'string'),
    )
  )
    return null;
  if (file.version < 12)
    restoreGoals(saved, previousLog.filter((entry) => logCategory(entry) === 'trade').length);
  else {
    if (file.version === 12 && saved.goals) saved.goals.completion = null;
    if (!validGoals(saved)) return null;
    updateGoals(saved, false);
  }
  if (!validGoals(saved)) return null;
  delete saved.collections.reviewing;
  refreshMarket(saved);
  return { state: saved, previousLog };
}

const nonnegative = (n: number) => Number.isSafeInteger(n) && n >= 0;
const positive = (n: number) => nonnegative(n) && n > 0;
const validPrices = (prices: Record<DrugId, number>) =>
  DRUGS.every(({ id }) => Number.isFinite(prices[id]) && prices[id] > 0);

function validCampaign(s: GameState) {
  const { health, collections, reputation } = s;
  if (
    !s.bank ||
    !nonnegative(s.bank.balance) ||
    !nonnegative(s.bank.depositedThisWeek) ||
    !nonnegative(s.bank.accruedUnits) ||
    !nonnegative(s.bank.peakBalance) ||
    s.bank.peakBalance < s.bank.balance ||
    typeof s.bank.previousLargeDepositWeek !== 'boolean' ||
    !s.heatActivity ||
    typeof s.heatActivity.tradeProgress !== 'number' ||
    !nonnegative(s.heatActivity.tradeProgress * 2) ||
    s.heatActivity.tradeProgress >= CONFIG.HEAT_TRADE_VOLUME ||
    !nonnegative(s.heatActivity.tradeHeatToday) ||
    ![null, 'high', 'critical'].includes(s.heatActivity.warningPending) ||
    !validPoliceNotice(s) ||
    typeof s.bank.unlockNoticePending !== 'boolean' ||
    typeof s.unlockedFeatures?.bank !== 'boolean' ||
    (s.unlockedFeatures.bank
      ? !positive(s.bank.nextSettlementDay ?? 0) || (s.bank.nextSettlementDay ?? 0) <= s.day
      : s.bank.nextSettlementDay !== null) ||
    ![s.supply, s.districts, s.cargoLots, s.marketHistory].every(isRecord) ||
    !CITY_BY_ID.has(s.cityId) ||
    !['survival', 'building', 'lost'].includes(s.phase) ||
    !positive(s.day) ||
    (s.phase === 'survival' && s.day > s.rules.deadline) ||
    !positive(s.capacity) ||
    !nonnegative(s.cash) ||
    !nonnegative(s.debt) ||
    !nonnegative(s.heat) ||
    s.heat > CONFIG.HEAT_MAX ||
    !positive(health?.max) ||
    !nonnegative(health.current) ||
    health.current > health.max ||
    !reputation ||
    !isRecord(s.skills) ||
    !SKILLS.every(({ id }) => {
      const progress = s.skills[id];
      return (
        !!progress &&
        nonnegative(progress.experience) &&
        progress.experience <= MAX_SKILL_EXPERIENCE &&
        (progress.experience === 0
          ? progress.lastEarnedDay === null
          : positive(progress.lastEarnedDay ?? 0) && (progress.lastEarnedDay ?? 0) <= s.day)
      );
    }) ||
    !nonnegative(reputation.points) ||
    reputation.points > CONFIG.REPUTATION_MAX ||
    (reputation.lastProfitableDay !== null &&
      (!positive(reputation.lastProfitableDay) || reputation.lastProfitableDay > s.day)) ||
    !Array.isArray(reputation.profitableCities) ||
    new Set(reputation.profitableCities).size !== reputation.profitableCities.length ||
    !reputation.profitableCities.every((city) => CITY_BY_ID.has(city)) ||
    (reputation.pendingRank !== null &&
      (reputation.pendingRank === 'unknown' ||
        reputation.pendingRank !== reputationRank(reputation.points).id)) ||
    (s.phase !== 'lost' && health.current === 0) ||
    typeof health.emergencyUsed !== 'boolean' ||
    (health.emergencyNotice !== null &&
      (!health.emergencyUsed ||
        !nonnegative(health.emergencyNotice) ||
        health.emergencyNotice > CONFIG.HEALTH_EMERGENCY_COST)) ||
    !nonnegative(collections.paid) ||
    !nonnegative(collections.misses) ||
    ![collections.extensionDay, collections.missedDay].every(
      (day) => day === null || positive(day),
    ) ||
    (s.pendingEncounter !== null && !Object.hasOwn(ENCOUNTERS, s.pendingEncounter)) ||
    !Array.isArray(s.recentEncounters) ||
    !s.recentEncounters.every((id) => Object.hasOwn(ENCOUNTERS, id)) ||
    (s.openingPrices !== null && !validPrices(s.openingPrices))
  )
    return false;

  for (const [id, lots] of Object.entries(s.cargoLots)) {
    if (
      !DRUG_BY_ID.has(id as DrugId) ||
      !Array.isArray(lots) ||
      !lots.every(
        (lot) =>
          positive(lot.qty) &&
          nonnegative(lot.price) &&
          positive(lot.day) &&
          (!lot.cityId || CITY_BY_ID.has(lot.cityId)),
      )
    )
      return false;
  }
  for (const { id } of CITIES) {
    if (
      (s.supply[id] !== undefined && !isRecord(s.supply[id])) ||
      (s.marketHistory[id] !== undefined && !isRecord(s.marketHistory[id]))
    )
      return false;
    const district = s.districts[id];
    if (
      !district ||
      !nonnegative(district.cycle) ||
      !positive(district.nextRefresh) ||
      !positive(district.changedDay) ||
      !validPrices(district.factors) ||
      (district.previous !== null && !validPrices(district.previous))
    )
      return false;
    const event = district.event;
    if (
      event &&
      (!positive(event.duration) ||
        !positive(event.remaining) ||
        !Array.isArray(event.products) ||
        !Object.hasOwn(MARKET_STORIES, event.id) ||
        !event.products.every((product) => DRUG_BY_ID.has(product)))
    )
      return false;
    if (!Object.values(s.supply[id] ?? {}).every((value) => Number.isFinite(value) && value > 0))
      return false;
    for (const points of Object.values(s.marketHistory[id] ?? {})) {
      if (
        !Array.isArray(points) ||
        !points.every((point) => positive(point.day) && positive(point.price))
      )
        return false;
    }
  }
  return validEquipment(s) && s.events.every((e) => positive(e.day) && typeof e.type === 'string');
}

function validPoliceNotice(state: GameState) {
  const notice = state.heatActivity.policeNotice;
  if (notice === null) return true;
  if (!notice || state.pendingEncounter || !Array.isArray(notice.cargo)) return false;
  if (
    notice.kind === 'arrest'
      ? !positive(notice.custodyRemaining)
      : notice.kind !== 'stop' || notice.custodyRemaining !== 0
  )
    return false;
  return notice.cargo.every(
    (lot) => DRUG_BY_ID.has(lot.id) && positive(lot.qty) && nonnegative(lot.cost),
  );
}
