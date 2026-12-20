import { CITIES, CITY_BY_ID } from 'data/cities';
import { DRUGS, DRUG_BY_ID } from 'data/drugs';
import { ENCOUNTERS } from 'data/encounters';
import { MARKET_STORIES } from 'data/marketStories';
import type { DrugId, GameState } from 'types';
import type { LogEntry } from 'src/presentation/logTypes';
import { newCollections } from 'domain/collections';
import { createDistricts } from 'domain/markets';
import { restoreVisits } from 'domain/travel';
import { campaignRules } from 'domain/rules';
import { refreshMarket } from 'domain/game';
import { newBankAccount } from 'domain/bank';

export const SAVE_VERSION = 5;
export function supportsSaveVersion(version: number) {
  return version === 3 || version === 4 || version === SAVE_VERSION;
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
  saved.rules = campaignRules(saved.rules);
  saved.districts ??= createDistricts(saved.seed, saved.day, saved.market?.epoch);
  saved.openingPrices ??= null;
  saved.marketHistory ??= {};
  saved.collections ??= newCollections();
  if (file.version < SAVE_VERSION) {
    saved.bank = newBankAccount();
    saved.unlockedFeatures = { ...saved.unlockedFeatures, bank: false };
  }
  saved.pendingEncounter ??= null;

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

  if (
    !validCampaign(saved) ||
    !previousLog.every(
      (entry) =>
        Array.isArray(entry.segments) &&
        entry.segments.every((segment) => typeof segment.text === 'string'),
    )
  )
    return null;
  delete saved.collections.reviewing;
  refreshMarket(saved);
  return { state: saved, previousLog };
}

const nonnegative = (n: number) => Number.isSafeInteger(n) && n >= 0;
const positive = (n: number) => nonnegative(n) && n > 0;
const validPrices = (prices: Record<DrugId, number>) =>
  DRUGS.every(({ id }) => Number.isFinite(prices[id]) && prices[id] > 0);

function validCampaign(s: GameState) {
  const { health, collections } = s;
  if (
    !s.bank ||
    !nonnegative(s.bank.balance) ||
    !nonnegative(s.bank.depositedThisWeek) ||
    !nonnegative(s.bank.accruedUnits) ||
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
    !positive(health?.max) ||
    !nonnegative(health.current) ||
    health.current > health.max ||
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
  return s.events.every((e) => positive(e.day) && typeof e.type === 'string');
}
