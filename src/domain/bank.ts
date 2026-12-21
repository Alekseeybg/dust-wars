import { CONFIG } from 'data/config';
import type { BankAccount, GameState } from 'types';
import { record } from './events';
import { updateGoals } from './goals';

const interestDenominator = 100 * CONFIG.BANK_WEEK_LENGTH;
export type BankTransfer = 'deposit' | 'withdraw';

export function newBankAccount(): BankAccount {
  return {
    balance: 0,
    depositedThisWeek: 0,
    nextSettlementDay: null,
    accruedUnits: 0,
    unlockNoticePending: false,
    peakBalance: 0,
    previousLargeDepositWeek: false,
  };
}

export function unlockBank(state: GameState) {
  if (
    state.unlockedFeatures.bank ||
    state.phase === 'lost' ||
    state.day < CONFIG.BANK_UNLOCK_DAY ||
    state.cash < CONFIG.BANK_UNLOCK_CASH
  )
    return false;
  state.unlockedFeatures.bank = true;
  state.bank.unlockNoticePending = true;
  state.bank.nextSettlementDay = state.day + CONFIG.BANK_WEEK_LENGTH;
  record(state, { type: 'bankUnlocked' });
  updateGoals(state);
  return true;
}

export function bankWeek(state: Pick<GameState, 'bank'>) {
  const limit = CONFIG.BANK_WEEKLY_DEPOSIT_LIMIT;
  return {
    limit,
    remaining: Math.max(0, limit - state.bank.depositedThisWeek),
    resetDay: state.bank.nextSettlementDay,
    pendingInterest: Math.floor(state.bank.accruedUnits / interestDenominator),
  };
}

export function bankReview(bank: BankAccount, additionalDeposit = 0) {
  return {
    repeatedDeposits:
      bank.previousLargeDepositWeek &&
      bank.depositedThisWeek + additionalDeposit >= CONFIG.BANK_SCRUTINY_DEPOSIT,
    highBalance:
      Math.max(bank.peakBalance, bank.balance + additionalDeposit) >= CONFIG.BANK_SCRUTINY_BALANCE,
  };
}

export function bankTransferLimit(state: GameState, direction: BankTransfer) {
  if (
    !state.unlockedFeatures.bank ||
    state.phase === 'lost' ||
    state.pendingEncounter ||
    state.health.emergencyNotice !== null ||
    state.heatActivity.policeNotice
  )
    return 0;
  return direction === 'deposit'
    ? Math.min(state.cash, bankWeek(state).remaining)
    : state.bank.balance;
}

export function transferBank(state: GameState, direction: BankTransfer, amount: number) {
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > bankTransferLimit(state, direction))
    return false;
  const deposit = direction === 'deposit';
  state.cash += deposit ? -amount : amount;
  state.bank.balance += deposit ? amount : -amount;
  state.bank.peakBalance = Math.max(state.bank.peakBalance, state.bank.balance);
  if (deposit) state.bank.depositedThisWeek += amount;
  record(state, {
    type: deposit ? 'bankDeposit' : 'bankWithdrawal',
    amount,
    balance: state.bank.balance,
  });
  updateGoals(state);
  return true;
}

/** Accrue on the closing balance of the elapsed day, credit after every seventh day. */
export function advanceBankDay(state: GameState) {
  if (!state.unlockedFeatures.bank) return;
  const bank = state.bank;
  bank.accruedUnits += bank.balance * CONFIG.BANK_WEEKLY_INTEREST_PERCENT;
  if (state.day !== bank.nextSettlementDay) return;
  const review = bankReview(bank);
  bank.previousLargeDepositWeek = bank.depositedThisWeek >= CONFIG.BANK_SCRUTINY_DEPOSIT;
  bank.nextSettlementDay += CONFIG.BANK_WEEK_LENGTH;
  bank.depositedThisWeek = 0;
  const amount = Math.floor(bank.accruedUnits / interestDenominator);
  bank.accruedUnits %= interestDenominator;
  if (amount > 0) {
    bank.balance += amount;
    record(state, { type: 'bankInterest', amount, balance: bank.balance });
  }
  bank.peakBalance = bank.balance;
  return review;
}
