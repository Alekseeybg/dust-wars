import type { CampaignRules } from 'domain/rules';

// Only debt and deadline override the engine defaults.
export const difficulties = [
  {
    name: 'Casual',
    startingDebt: 10000,
    deadline: 75,
    description: 'More time to learn the routes and recover from losses.',
  },
  {
    name: 'Normal',
    startingDebt: 15000,
    deadline: 60,
    description: 'Build a trading route and keep up with weekly payments.',
  },
  {
    name: 'Hard',
    startingDebt: 20000,
    deadline: 60,
    description: 'A larger loan leaves less room for slow days.',
  },
  {
    name: 'Very Hard',
    startingDebt: 25000,
    deadline: 60,
    description: 'Heavy interest makes early repayments vital.',
  },
  {
    name: 'Hardcore',
    startingDebt: 25000,
    deadline: 45,
    description: 'The biggest loan and the shortest deadline. Every trip counts.',
  },
] as const;
export type Difficulty = (typeof difficulties)[number];
export const normal = difficulties[1] satisfies { name: 'Normal' };
export function difficultyFor(rules: CampaignRules) {
  return difficulties.find(
    (d) => d.startingDebt === rules.startingDebt && d.deadline === rules.deadline,
  );
}
