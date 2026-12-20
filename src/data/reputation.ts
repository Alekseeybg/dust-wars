export const REPUTATION_RANKS = [
  { id: 'unknown', minimum: 0, name: 'Unknown', description: 'Starting equipment' },
  { id: 'familiar', minimum: 15, name: 'Familiar Face', description: 'First equipment vendor' },
  {
    id: 'established',
    minimum: 35,
    name: 'Established',
    description: 'Intermediate equipment and contacts',
  },
  {
    id: 'respected',
    minimum: 60,
    name: 'Respected',
    description: 'Advanced equipment and special opportunities',
  },
  {
    id: 'legend',
    minimum: 100,
    name: 'City Legend',
    description: 'Highest-tier equipment after debt repayment',
  },
] as const;

export type ReputationRankId = (typeof REPUTATION_RANKS)[number]['id'];
