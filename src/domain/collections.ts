import type { CollectionHistory, GameState } from 'types';
import { injuryDamage } from './health';

export function newCollections(): CollectionHistory {
  return { paid: 0, misses: 0, extensionDay: null, missedDay: null };
}

// An extension shifts one collection only. Later dates stay on the original schedule.
function scheduledDay(day: number, history: CollectionHistory, interval: number) {
  if (history.extensionDay === day) return day - 1;
  return Math.ceil(day / interval) * interval;
}

export function weeklyPayment(state: GameState) {
  if (state.phase !== 'survival' || !state.debt) return null;
  const history = state.collections;
  const { interval } = state.rules;
  const scheduled = scheduledDay(state.day, history, interval);
  if (scheduled >= state.rules.deadline) return null;
  const due = history.extensionDay === scheduled + 1 ? scheduled + 1 : scheduled;
  const week = scheduled / interval;
  const target = state.rules.firstPayment + (week - 1) * state.rules.increase;
  const paid = Math.min(history.paid, target);
  const remaining = Math.min(target - paid, state.debt);
  const daysLeft = due - state.day;
  const nextDue = scheduled + interval;
  const next =
    nextDue < state.rules.deadline ? { day: nextDue, amount: target + state.rules.increase } : null;
  const missed = history.missedDay === state.day;
  return {
    week,
    next,
    due,
    daysLeft,
    paid,
    target,
    remaining,
    missed,
    dueNow: daysLeft === 0 && remaining > 0 && !missed,
    canExtend: history.extensionDay === null,
  };
}

export function beginCollectionDay(state: GameState) {
  const history = state.collections;
  const { interval } = state.rules;
  if (scheduledDay(state.day - 1, history, interval) !== scheduledDay(state.day, history, interval))
    history.paid = 0;
  return weeklyPayment(state);
}

export function missedPayment(state: GameState) {
  const count = state.collections.misses + 1;
  const lost = count >= state.rules.missLimit;
  const debt = lost ? 0 : 250 * (count - 1);
  const damage = lost ? 0 : injuryDamage(state.health, Math.max(0, count - 2) * 5);
  return { count, lost, debt, damage };
}

/** Includes early settlements from saves that predate explicit early-payment events. */
export function historicalSettlements(state: GameState) {
  const settledWeeks = new Map<number, number>();
  const paidByWeek = new Map<number, number>();
  const missedDays = new Set<number>();
  let extensionDay: number | null = null;
  const { interval, deadline, firstPayment, increase } = state.rules;

  function settle(week: number, day: number) {
    if (!settledWeeks.has(week)) settledWeeks.set(week, day);
  }

  for (const event of state.events) {
    switch (event.type) {
      case 'extension':
        extensionDay = event.due;
        break;
      case 'miss':
        missedDays.add(event.day);
        break;
      case 'settled':
        settle(event.week, event.day);
        break;
      case 'payment': {
        const scheduled =
          extensionDay === event.day ? event.day - 1 : Math.ceil(event.day / interval) * interval;
        if (scheduled >= deadline || missedDays.has(event.day)) break;
        const week = scheduled / interval;
        const paid = (paidByWeek.get(week) ?? 0) + event.paid;
        paidByWeek.set(week, paid);
        if (paid >= firstPayment + (week - 1) * increase || event.remaining === 0)
          settle(week, event.day);
        break;
      }
    }
  }
  return settledWeeks;
}
