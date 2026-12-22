import { CITIES } from './cities';
import { DRUGS } from './drugs';
import { EQUIPMENT_VENDORS } from './equipment';
import { CONFIG } from './config';
import { MAX_SKILL_EXPERIENCE } from './skills';
import { REPUTATION_RANKS } from './reputation';

export const GOAL_GROUPS = [
  { id: 'trading', name: 'Trading' },
  { id: 'streets', name: 'Street life' },
  { id: 'finance', name: 'Finances' },
  { id: 'progression', name: 'Character progression' },
] as const;

type GoalGroup = (typeof GOAL_GROUPS)[number]['id'];
type GoalDefinition = {
  id: string;
  group: GoalGroup;
  name: string;
  description: string;
  target: number;
  unit?: 'money' | 'xp';
};

export const GOALS = [
  {
    id: 'firstProfit',
    group: 'trading',
    name: 'First profit',
    description: 'Complete a profitable sale.',
    target: 1,
  },
  {
    id: 'streetTrader',
    group: 'trading',
    name: 'Street trader',
    description: 'Complete 30 trades.',
    target: 30,
  },
  {
    id: 'fullCatalog',
    group: 'trading',
    name: 'Full catalog',
    description: 'Sell each of the ten products.',
    target: DRUGS.length,
  },
  {
    id: 'citywideBusiness',
    group: 'trading',
    name: 'Citywide business',
    description: 'Make profitable sales in five different neighborhoods.',
    target: 5,
  },
  {
    id: 'tradersFortune',
    group: 'trading',
    name: "Trader's fortune",
    description: 'Earn $10,000 in cumulative net trading profit.',
    target: 10000,
    unit: 'money',
  },
  {
    id: 'beyondBronx',
    group: 'streets',
    name: 'Beyond the Bronx',
    description: 'Visit five neighborhoods.',
    target: 5,
  },
  {
    id: 'knowCity',
    group: 'streets',
    name: 'Know the city',
    description: 'Discover all nine neighborhoods.',
    target: CITIES.length,
  },
  {
    id: 'wordOnStreet',
    group: 'streets',
    name: 'Word on the street',
    description: 'Obtain a paid price rumor.',
    target: 1,
  },
  {
    id: 'streetExperience',
    group: 'streets',
    name: 'Street experience',
    description: 'Resolve ten street encounters.',
    target: 10,
  },
  {
    id: 'backInShape',
    group: 'streets',
    name: 'Back in shape',
    description: 'Finish day 10 or later with full health and zero Heat.',
    target: 1,
  },
  {
    id: 'openForBusiness',
    group: 'finance',
    name: 'Open for business',
    description: 'Unlock your bank account.',
    target: 1,
  },
  {
    id: 'moneyAtWork',
    group: 'finance',
    name: 'Money at work',
    description: 'Receive your first bank interest payment.',
    target: 1,
  },
  {
    id: 'rainyDayFund',
    group: 'finance',
    name: 'Rainy day fund',
    description: 'Reach a bank balance of {amount}.',
    target: CONFIG.GOAL_BANK_BALANCE,
    unit: 'money',
  },
  {
    id: 'debtFree',
    group: 'finance',
    name: 'Debt free',
    description: 'Repay the loan shark in full.',
    target: 1,
  },
  {
    id: 'financialFreedom',
    group: 'finance',
    name: 'Financial freedom',
    description: 'Reach {amount} in combined cash and bank savings.',
    target: CONFIG.GOAL_LIQUID_WEALTH,
    unit: 'money',
  },
  {
    id: 'established',
    group: 'progression',
    name: 'Established',
    description: 'Reach the Established reputation rank.',
    target: REPUTATION_RANKS.find((rank) => rank.id === 'established')!.minimum,
  },
  {
    id: 'cityLegend',
    group: 'progression',
    name: 'City legend',
    description: 'Reach the highest reputation rank.',
    target: CONFIG.REPUTATION_MAX,
  },
  {
    id: 'specialist',
    group: 'progression',
    name: 'Specialist',
    description: 'Reach the maximum level in any skill.',
    target: MAX_SKILL_EXPERIENCE,
    unit: 'xp',
  },
  {
    id: 'wellEquipped',
    group: 'progression',
    name: 'Well equipped',
    description: 'Unlock every equipment vendor.',
    target: EQUIPMENT_VENDORS.length,
  },
  {
    id: 'heavyLoad',
    group: 'progression',
    name: 'Heavy load',
    description: 'Purchase the highest cargo capacity upgrade.',
    target: 1,
  },
] as const satisfies readonly GoalDefinition[];

export type Goal = (typeof GOALS)[number];
export type GoalId = Goal['id'];

export function getGoal(id: GoalId) {
  const goal = GOALS.find((entry) => entry.id === id);
  if (!goal) throw new Error('Invalid campaign goal');
  return goal;
}
