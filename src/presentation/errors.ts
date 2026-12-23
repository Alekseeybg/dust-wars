import type { FailureCode } from 'types';
import { money } from 'src/presentation/format';
import { t } from './i18n';
const messages: Record<FailureCode, string> = {
  tutorial: 'Follow the tutorial instructions first.',
  deadline: 'Travel takes a day. Clear your debt before leaving.',
  sameCity: 'You are already here.',
  lockedRoute: 'Visit a neighboring district to open this route.',
  fare: 'Not enough cash for this fare.',
  paidOff: 'Your debt is already paid off.',
  invalidPayment: 'Payment must be a positive whole dollar amount.',
  paymentCash: 'Not enough cash for this payment.',
  excessPayment: 'Payment exceeds your remaining debt.',
  cash: 'Not enough cash',
  healthy: 'Already healthy',
  injured: 'Too injured for physical work',
  emergency: 'Acknowledge emergency treatment first.',
  rested: 'Health is full and Heat is zero.',
  heat: 'Heat at maximum',
  full: 'Cargo full',
  invalidQty: 'Quantity must be positive.',
  market: 'Market not ready.',
  capacity: 'Quantity exceeds capacity.',
  lost: 'This run is over.',
  encounter: 'Finish the encounter first.',
  collection: 'Resolve the collection first.',
  police: 'Resolve the police encounter first.',
  purchaseCash: 'Not enough cash (need {amount}).',
  space: 'Not enough space ({amount} free).',
  held: 'You only hold {amount}g.',
  vendorLocked: 'This equipment vendor is locked.',
  vendorLocation: 'Visit an appropriate equipment vendor.',
  equipmentOwned: 'You already own this item.',
  equipmentMissing: 'You do not own this item.',
  equipmentEquipped: 'This equipment slot is already set.',
  equipmentCapacity: 'Sell {amount}g of cargo before reducing capacity.',
  communicationRequired: 'Equip a handset to request rumors.',
  rumorCooldown: 'Your contacts need time before another report.',
  rumorDestination: 'Select another previously visited neighborhood.',
};
export function failureText(code: FailureCode, amount = 0) {
  return t(messages[code], { amount: code === 'purchaseCash' ? money(amount) : amount });
}
