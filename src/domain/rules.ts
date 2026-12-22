import { CONFIG } from 'data/config';

const defaultRules = Object.freeze({
  startingDebt: CONFIG.START_DEBT,
  deadline: CONFIG.MAX_DAYS,
  interestPercent: CONFIG.DAILY_INTEREST_PERCENT,
  interval: CONFIG.COLLECTION_INTERVAL,
  firstPayment: CONFIG.FIRST_PAYMENT,
  increase: CONFIG.PAYMENT_INCREASE,
  missLimit: CONFIG.MISSED_PAYMENT_LIMIT,
});
export type CampaignRules = { readonly [K in keyof typeof defaultRules]: number };

export function campaignRules(overrides: Partial<CampaignRules> = {}): CampaignRules {
  const rules = { ...defaultRules, ...overrides };
  for (const [key, value] of Object.entries(rules)) {
    const minimum =
      key === 'increase' || key === 'interestPercent' ? 0 : key === 'interval' ? 2 : 1;
    const units = value * 100;
    const valid =
      key === 'interestPercent'
        ? typeof value === 'number' &&
          Number.isSafeInteger(Math.round(units)) &&
          Math.abs(units - Math.round(units)) < 1e-8
        : Number.isSafeInteger(value);
    if (!valid || value < minimum) throw new RangeError('Invalid campaign rule ' + key);
  }
  return Object.freeze(rules);
}
