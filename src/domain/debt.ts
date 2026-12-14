import { CONFIG } from 'data/config';
import type { GameState } from 'types';

type DebtPaymentPlan =
  | { ok: true; paid: number; update: Pick<GameState, 'cash' | 'debt'> }
  | { ok: false; reason: string };

/** Validate repayment before changing either balance. */
export function prepareDebtPayment(
  state: Pick<GameState, 'cash' | 'debt'>,
  amount: number,
): DebtPaymentPlan {
  if (state.debt <= 0) return { ok: false, reason: 'Your debt is already paid off.' };
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return { ok: false, reason: 'Payment must be a positive whole dollar amount.' };
  }
  if (amount > state.cash) return { ok: false, reason: 'Not enough cash for this payment.' };
  if (amount > state.debt) return { ok: false, reason: 'Payment exceeds your remaining debt.' };
  return {
    ok: true,
    paid: amount,
    update: { cash: state.cash - amount, debt: state.debt - amount },
  };
}

export function dailyInterest(debt: number) {
  return debt > 0 ? Math.max(1, Math.round((debt * CONFIG.DAILY_INTEREST_PERCENT) / 100)) : 0;
}

export function isFinalDay(state: Pick<GameState, 'day' | 'debt'>) {
  return state.debt > 0 && state.day >= CONFIG.MAX_DAYS;
}

const warnings = new Map<number, string>([
  [30, 'A reminder from the loan shark. "Thirty days left. Interest keeps running."'],
  [14, 'The loan shark calls. "Two weeks. I want the whole balance."'],
  [7, 'A note slides under your door. "One week. No extensions."'],
  [3, 'The loan shark is waiting outside. "Three days. Have my money ready."'],
  [1, 'The phone rings. "Tomorrow I collect. Every dollar."'],
  [0, 'Final notice. Pay the full balance today or lose the run.'],
]);

export function debtWarning(day: number) {
  return warnings.get(CONFIG.MAX_DAYS - day);
}
