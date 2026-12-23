import type { CampaignRules } from 'domain/rules';
import type { CampaignEvent } from 'domain/events';
import type { TutorialStep } from 'domain/tutorial';
// -----------------------------------------------------------------------------
// Domain type definitions.
// -----------------------------------------------------------------------------

import type { MarketStoryId } from 'data/marketStories';
import type { EncounterId } from 'data/encounters';
import type { ReputationRankId } from 'data/reputation';
import type { SkillId } from 'data/skills';
import type { EquipmentCategory, EquipmentId, VendorId } from 'data/equipment';
import type { GoalId } from 'data/goals';

export type DrugId =
  'weed' | 'hash' | 'speed' | 'shrooms' | 'acid' | 'oxy' | 'opium' | 'coke' | 'heroin' | 'fentanyl';

export type CityId =
  | 'bronx'
  | 'harlem'
  | 'manhattan'
  | 'queens'
  | 'longisland'
  | 'brooklyn'
  | 'coney'
  | 'staten'
  | 'jersey';

export type CarId = 'walking' | 'beater' | 'sedan' | 'van';

// -----------------------------------------------------------------------------

export type DrugTier = 'common' | 'uncommon' | 'rare';

export interface Drug {
  id: DrugId;
  name: string;
  tier: DrugTier;
  basePrice: number;
  volatility: number;
  swatch: string;
  description: string;
}

export interface City {
  id: CityId;
  name: string;
  travelX: number;
  travelY: number;
  links: CityId[];
  demand: Partial<Record<DrugId, number>>;
}

export interface Car {
  id: CarId;
  name: string;
  capacity: number;
  range: number;
  speed: number;
  price: number;
}

// -----------------------------------------------------------------------------
// Cargo
// -----------------------------------------------------------------------------

/**
 * A single purchase batch. Sold under FIFO — the oldest lot is consumed
 * first. `price` is per gram.
 */
export interface CargoLot {
  /** Older saves have no recorded origin. */
  cityId?: CityId;
  qty: number;
  price: number;
  day: number;
}

export type CargoLots = Partial<Record<DrugId, CargoLot[]>>;

export interface CargoGroup {
  id: DrugId;
  name: string;
  swatch: string;
  total: number;
  /** Purchase cost of the units still held, summed across their lots. */
  totalCost: number;
  lots: CargoLot[];
}

// -----------------------------------------------------------------------------
// Market
// -----------------------------------------------------------------------------

export type PriceTrend = 'up' | 'down' | 'flat';

export type TradeDirection = 'buy' | 'sell';

export interface SupplyPressure {
  amount: number;
  kind: 'neutral' | 'scarce' | 'glutted';
}

export type SupplyState = Partial<Record<CityId, Partial<Record<DrugId, number>>>>;

export interface MarketEvent {
  id: MarketStoryId;
  products: DrugId[];
  duration: number;
  remaining: number;
}

export interface DistrictMarket {
  cycle: number;
  nextRefresh: number;
  changedDay: number;
  observedDay: number | null;
  factors: Record<DrugId, number>;
  previous: Record<DrugId, number> | null;
  event: MarketEvent | null;
}

export interface MarketPrices {
  cityId: CityId;
  epoch: number;
  prices: Record<DrugId, number>;
  trends: Record<DrugId, PriceTrend>;
}

export interface PricePoint {
  day: number;
  epoch: number;
  price: number;
}

export type MarketHistory = Partial<Record<CityId, Partial<Record<DrugId, PricePoint[]>>>>;

// -----------------------------------------------------------------------------
// Game state
// -----------------------------------------------------------------------------

export type GamePhase = 'lost' | 'survival' | 'building' | 'kingpin' | 'endgame';

export interface UnlockedFeatures {
  bank: boolean;
  profile: boolean;
}

export interface PlayerHealth {
  current: number;
  max: number;
  emergencyUsed: boolean;
  emergencyNotice: number | null;
}

export interface PlayerReputation {
  points: number;
  lastProfitableDay: number | null;
  profitableCities: CityId[];
  pendingRank: ReputationRankId | null;
}

export interface SkillProgress {
  experience: number;
  lastEarnedDay: number | null;
}

export type PlayerSkills = Record<SkillId, SkillProgress>;

export interface PlayerEquipment {
  baseCapacity: number;
  owned: Partial<Record<EquipmentId, number>>;
  equipped: Record<EquipmentCategory, EquipmentId | null>;
  vendors: VendorId[];
  lastRumorDay: number | null;
}

export interface ChapterCompletion {
  day: number;
  cash: number;
  bankBalance: number;
  tradeCount: number;
  netProfit: number;
  acknowledged: boolean;
}

export interface PlayerGoals {
  completed: GoalId[];
  completion: ChapterCompletion | null;
  eventCursor: number;
  tradeCount: number;
  soldProducts: DrugId[];
  firstProfit: boolean;
  netProfit: number;
  bestProfit: number;
  encounters: number;
  paidRumor: boolean;
  healthyDay: boolean;
  receivedInterest: boolean;
  peakBankBalance: number;
  peakWealth: number;
  boughtCargoKit: boolean;
}

export interface CollectionHistory {
  paid: number;
  misses: number;
  extensionDay: number | null;
  missedDay: number | null;
}

export interface BankAccount {
  balance: number;
  depositedThisWeek: number;
  nextSettlementDay: number | null;
  // Whole-dollar interest is credited weekly. Carry the fractional remainder.
  accruedUnits: number;
  unlockNoticePending: boolean;
  peakBalance: number;
  previousLargeDepositWeek: boolean;
}

export interface ConfiscatedCargo {
  id: DrugId;
  qty: number;
  cost: number;
}

export interface PoliceNotice {
  kind: 'stop' | 'arrest';
  cargo: ConfiscatedCargo[];
  custodyRemaining: number;
}

export interface HeatActivity {
  tradeProgress: number;
  tradeHeatToday: number;
  warningPending: 'high' | 'critical' | null;
  policeNotice: PoliceNotice | null;
}

export interface GameState {
  tutorial: TutorialStep | null;
  collections: CollectionHistory;
  bank: BankAccount;
  heatActivity: HeatActivity;
  seed: number;
  day: number;
  cash: number;
  debt: number;
  cityId: CityId;
  visitedCities: CityId[];
  pendingEncounter: EncounterId | null;
  recentEncounters: EncounterId[];
  carId: CarId;
  heat: number;

  /**
   * Purchase lots per drug, oldest first. Quantity held and cost basis
   * are both derived from this — there is no separate cargo/cargoCost
   * map, by design.
   */
  cargoLots: CargoLots;

  capacity: number;
  rules: CampaignRules;
  events: CampaignEvent[];

  phase: GamePhase;
  unlockedFeatures: UnlockedFeatures;
  health: PlayerHealth;
  reputation: PlayerReputation;
  skills: PlayerSkills;
  equipment: PlayerEquipment;
  goals: PlayerGoals;

  supply: SupplyState;
  market: MarketPrices | null;
  openingPrices: MarketPrices['prices'] | null;
  marketHistory: MarketHistory;
  districts: Record<CityId, DistrictMarket>;
}

export type FailureCode =
  | 'tutorial'
  | 'deadline'
  | 'sameCity'
  | 'lockedRoute'
  | 'fare'
  | 'paidOff'
  | 'invalidPayment'
  | 'paymentCash'
  | 'excessPayment'
  | 'cash'
  | 'healthy'
  | 'injured'
  | 'emergency'
  | 'rested'
  | 'heat'
  | 'full'
  | 'invalidQty'
  | 'market'
  | 'capacity'
  | 'lost'
  | 'encounter'
  | 'collection'
  | 'police'
  | 'purchaseCash'
  | 'space'
  | 'held'
  | 'vendorLocked'
  | 'vendorLocation'
  | 'equipmentOwned'
  | 'equipmentMissing'
  | 'equipmentEquipped'
  | 'equipmentCapacity'
  | 'communicationRequired'
  | 'rumorCooldown'
  | 'rumorDestination';
export type TradeResult = { ok: true } | { ok: false; reason: FailureCode; amount?: number };
