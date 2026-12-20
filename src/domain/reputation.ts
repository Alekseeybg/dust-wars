import { CONFIG } from 'data/config';
import { REPUTATION_RANKS } from 'data/reputation';
import { CITY_BY_ID } from 'data/cities';
import type { CityId, GameState, PlayerReputation } from 'types';
import { record, type CampaignEvent } from './events';
import { historicalSettlements } from './collections';

export function newReputation(): PlayerReputation {
  return { points: 0, lastProfitableDay: null, profitableCities: [], pendingRank: null };
}

export function reputationRank(points: number) {
  return REPUTATION_RANKS.findLast((rank) => rank.minimum <= points) ?? REPUTATION_RANKS[0];
}

export function nextReputationRank(points: number) {
  return REPUTATION_RANKS.find((rank) => rank.minimum > points);
}

function addPoints(reputation: PlayerReputation, amount: number) {
  reputation.points = Math.min(CONFIG.REPUTATION_MAX, reputation.points + amount);
}

function applyEvent(reputation: PlayerReputation, event: CampaignEvent) {
  switch (event.type) {
    case 'trade':
      if (event.direction !== 'sell' || !Number.isFinite(event.profit) || event.profit <= 0) return;
      if (reputation.lastProfitableDay !== event.day) {
        reputation.lastProfitableDay = event.day;
        addPoints(reputation, CONFIG.REPUTATION_PROFITABLE_DAY);
      }
      if (CITY_BY_ID.has(event.city) && !reputation.profitableCities.includes(event.city)) {
        reputation.profitableCities.push(event.city);
        addPoints(reputation, CONFIG.REPUTATION_FIRST_LOCAL_SALE);
      }
      return;
    case 'arrival':
      if (event.firstVisit) addPoints(reputation, CONFIG.REPUTATION_DISCOVERY);
      return;
    case 'settled':
      addPoints(reputation, CONFIG.REPUTATION_WEEKLY_PAYMENT);
      return;
    case 'job':
      addPoints(reputation, CONFIG.REPUTATION_JOB);
      return;
    case 'encounter':
      if (event.outcome.label === 'takeTheShift' && (event.outcome.effect.cash ?? 0) > 0)
        addPoints(reputation, CONFIG.REPUTATION_JOB);
      return;
    case 'cleared':
      addPoints(reputation, CONFIG.REPUTATION_DEBT_CLEARED);
  }
}

export function awardReputation(state: GameState, event: CampaignEvent) {
  const before = reputationRank(state.reputation.points);
  applyEvent(state.reputation, event);
  const rank = reputationRank(state.reputation.points);
  if (rank.id === before.id) return;
  state.reputation.pendingRank = rank.id;
  record(state, { type: 'reputationPromoted', rank: rank.id, points: state.reputation.points });
}

/** Recover earned progress from structured history, including payments made before collection day. */
export function restoreReputation(state: GameState) {
  const reputation = newReputation();
  const visited = new Set<CityId>([CONFIG.START_CITY, ...state.visitedCities]);
  let cleared = false;

  for (const event of state.events) {
    switch (event.type) {
      case 'arrival':
        if (CITY_BY_ID.has(event.destination)) visited.add(event.destination);
        break;
      case 'settled':
        break;
      case 'cleared':
        if (!cleared) applyEvent(reputation, event);
        cleared = true;
        break;
      default:
        applyEvent(reputation, event);
    }
  }
  addPoints(reputation, (visited.size - 1) * CONFIG.REPUTATION_DISCOVERY);
  addPoints(reputation, historicalSettlements(state).size * CONFIG.REPUTATION_WEEKLY_PAYMENT);
  if (!cleared && state.debt === 0 && state.phase !== 'survival')
    addPoints(reputation, CONFIG.REPUTATION_DEBT_CLEARED);
  return reputation;
}
