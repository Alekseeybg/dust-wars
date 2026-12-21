import type { EquipmentItem, EQUIPMENT_VENDORS } from 'data/equipment';
import { getCity } from 'data/cities';
import { RUMOR_REQUEST_INTERVAL } from 'data/equipment';
import type { GameState } from 'types';
import { vendorStatus } from 'domain/equipment';
import { plural, t } from './i18n';

export function itemBenefit(item: EquipmentItem) {
  switch (item.category) {
    case 'cargo':
      return t('{capacity}g cargo capacity', { capacity: item.benefit });
    case 'protection':
      return t('−{amount} base injury damage in risky escapes', { amount: item.benefit });
    case 'communication':
      return item.benefit
        ? t('Paid rumors every {days} days · {bonus}', {
            days: RUMOR_REQUEST_INTERVAL,
            bonus: plural(item.benefit, '+{count} product', '+{count} products'),
          })
        : t('Paid rumors every {days} days', { days: RUMOR_REQUEST_INTERVAL });
    case 'travel':
      return t('−{percent}% fare · −{points} pp encounter chance', {
        percent: item.benefit,
        points: item.tier,
      });
  }
}

export function vendorRequirement(state: GameState, vendor: (typeof EQUIPMENT_VENDORS)[number]) {
  const status = vendorStatus(state, vendor);
  if (status === 'unlocked') return t('Unlocked');
  if (state.reputation.points < vendor.reputation)
    return t(
      vendor.debtFree && state.debt > 0
        ? '{points} reputation and loan repayment required'
        : '{points} reputation required',
      { points: vendor.reputation },
    );
  if (vendor.debtFree && state.debt > 0) return t('Repay the loan to unlock');
  return t('Visit {city} to unlock', { city: t(getCity(vendor.city).name) });
}
