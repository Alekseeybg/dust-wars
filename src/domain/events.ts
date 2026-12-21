import type { CityId, ConfiscatedCargo, DrugId, GameState, TradeDirection } from 'types';
import type { MarketStoryId } from 'data/marketStories';
import type { ReputationRankId } from 'data/reputation';
import type { SkillId } from 'data/skills';
import type { EquipmentId, VendorId } from 'data/equipment';
import type { GoalId } from 'data/goals';
import type { EquipmentAction } from './equipment';
import type { RumorReport } from './rumors';
import type { resolveEncounter } from './encounters';
import type { missedPayment } from './collections';

export type EncounterOutcome = NonNullable<ReturnType<typeof resolveEncounter>>['outcome'];
export type Arrival = {
  type: 'arrival';
  origin: CityId;
  destination: CityId;
  routes: CityId[];
  firstVisit: boolean;
  interest: number;
  fare: number;
  miles: number;
};
export type Penalty = ReturnType<typeof missedPayment>;
export type Movement = { id: DrugId; delta: number };
type EventData =
  | { type: 'start'; city: CityId; cash: number }
  | { type: 'loan'; debt: number; deadline: number; interest: number }
  | {
      type: 'trade';
      city: CityId;
      direction: TradeDirection;
      drugId: DrugId;
      qty: number;
      total: number;
      profit: number;
    }
  | { type: 'payment'; paid: number; remaining: number }
  | { type: 'bankUnlocked' }
  | { type: 'bankDeposit' | 'bankWithdrawal' | 'bankInterest'; amount: number; balance: number }
  | { type: 'heatChanged'; cause: 'trade' | 'decay' | 'lieLow'; delta: number; level: number }
  | { type: 'bankScrutiny'; repeatedDeposits: boolean; highBalance: boolean; delta: number }
  | { type: 'policeStop' | 'arrest'; city: CityId; cargo: ConfiscatedCargo[]; custodyDays: number }
  | { type: 'released'; level: number }
  | { type: 'recovery'; method: 'lieLow' | 'treatment'; gain: number; cost: number; health: number }
  | { type: 'emergencyTreatment'; cost: number; health: number }
  | { type: 'healthLost' }
  | { type: 'reputationPromoted'; rank: ReputationRankId; points: number }
  | { type: 'skillLevel'; skill: SkillId; level: number }
  | { type: 'vendorUnlocked'; city: VendorId }
  | { type: 'equipment'; action: EquipmentAction; id: EquipmentId; amount: number; city: CityId }
  | { type: 'rumor'; report: RumorReport; cost: number }
  | { type: 'goalCompleted'; goal: GoalId }
  | { type: 'settled'; week: number }
  | { type: 'cleared' | 'deadline' }
  | { type: 'extension'; remaining: number; due: number }
  | { type: 'miss'; penalty: Penalty }
  | { type: 'collection'; remaining: number; due: number; week: number }
  | { type: 'warning'; daysLeft: number }
  | { type: 'remote'; cities: CityId[] }
  | { type: 'story'; city: CityId; story: MarketStoryId | null; product?: DrugId }
  | { type: 'local'; city: CityId; changes: Movement[] | null }
  | Arrival
  | { type: 'encounter'; outcome: EncounterOutcome }
  | { type: 'job'; amount: number; damage?: number }
  | { type: 'debug'; amount: number };

export type CampaignEvent = EventData & { day: number };
export function record(state: GameState, event: EventData) {
  const recorded: CampaignEvent = { ...event, day: state.day };
  state.events.push(recorded);
  return recorded;
}
