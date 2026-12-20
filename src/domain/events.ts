import type { CityId, DrugId, GameState, TradeDirection } from 'types';
import type { MarketStoryId } from 'data/marketStories';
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
  | { type: 'job' | 'debug'; amount: number };

export type CampaignEvent = EventData & { day: number };
export function record(state: GameState, event: EventData) {
  state.events.push({ ...event, day: state.day });
}
