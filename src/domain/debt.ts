import type { FailureCode, GameState } from 'types';

type DebtPaymentPlan =
  | { ok: true; paid: number; update: Pick<GameState, 'cash' | 'debt'> }
  | { ok: false; reason: FailureCode };

/** Validate repayment before changing either balance. */
export function prepareDebtPayment(
  state: Pick<GameState, 'cash' | 'debt'>,
  amount: number,
): DebtPaymentPlan {
  if (state.debt <= 0) return { ok: false, reason: 'paidOff' };
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return { ok: false, reason: 'invalidPayment' };
  }
  if (amount > state.cash) return { ok: false, reason: 'paymentCash' };
  if (amount > state.debt) return { ok: false, reason: 'excessPayment' };
  return {
    ok: true,
    paid: amount,
    update: { cash: state.cash - amount, debt: state.debt - amount },
  };
}

export function isFinalDay(state: Pick<GameState, 'day' | 'debt' | 'rules'>) {
  return state.debt > 0 && state.day >= state.rules.deadline;
}

export function nextInterest(state: GameState) {
  if (!state.debt || isFinalDay(state) || !state.rules.interestPercent) return 0;
  return Math.max(1, Math.round((state.debt * state.rules.interestPercent) / 100));
}
