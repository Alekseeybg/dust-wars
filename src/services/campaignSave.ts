import type { GameState } from 'types';
import type { LogEntry } from 'src/presentation/logTypes';
import { newCollections } from 'domain/collections';
import { createDistricts } from 'domain/markets';
import { restoreVisits } from 'domain/travel';
import { campaignRules } from 'domain/rules';
import { refreshMarket } from 'domain/game';

export const SAVE_VERSION = 4;
export interface CampaignSave {
  state: GameState;
  previousLog: LogEntry[];
}

type LegacyState = GameState & {
  log?: LogEntry[];
  discovery?: unknown;
  collections: GameState['collections'] & { reviewing?: boolean };
};

export function restoreCampaign(file: CampaignSave & { version: number }): CampaignSave | null {
  if (file.version !== 3 && file.version !== SAVE_VERSION) return null;
  const saved: LegacyState = file.state;
  if (!saved || !Number.isSafeInteger(saved.day) || !Number.isSafeInteger(saved.seed)) return null;
  const previousLog = file.version === 3 ? (saved.log ?? []) : (file.previousLog ?? []);
  if (file.version === 3) {
    saved.events = [];
    delete saved.log;
    delete saved.discovery;
  }
  if (!Array.isArray(saved.events) || !Array.isArray(previousLog)) return null;
  saved.rules = campaignRules(saved.rules);
  saved.districts ??= createDistricts(saved.seed, saved.day, saved.market?.epoch);
  saved.openingPrices ??= null;
  saved.marketHistory ??= {};
  saved.collections ??= newCollections();
  saved.pendingEncounter ??= null;

  if (!saved.recentEncounters) {
    const legacy = saved as GameState & { lastEncounter?: GameState['pendingEncounter'] };
    saved.recentEncounters = legacy.lastEncounter ? [legacy.lastEncounter] : [];
    delete legacy.lastEncounter;
  }
  saved.visitedCities = restoreVisits(saved);
  saved.cargoLots = saved.cargoLots ?? {};
  if (saved.phase === 'survival' && saved.debt === 0) saved.phase = 'building';

  delete saved.collections.reviewing;
  refreshMarket(saved);
  return { state: saved, previousLog };
}
