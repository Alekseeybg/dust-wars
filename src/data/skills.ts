export const SKILLS = [
  { id: 'trading', name: 'Trading', description: 'Make profitable sales.' },
  {
    id: 'negotiation',
    name: 'Negotiation',
    description: 'Complete paid deals, treatments or loan agreements.',
  },
  { id: 'streetSmarts', name: 'Street Smarts', description: 'Resolve street encounters.' },
  {
    id: 'connections',
    name: 'Connections',
    description: 'Discover neighborhoods and purchase rumors or merchant offers.',
  },
] as const;

export type SkillId = (typeof SKILLS)[number]['id'];

export const SKILL_LEVELS = [
  { level: 1, experience: 0, name: 'Beginner' },
  { level: 2, experience: 5, name: 'Apprentice' },
  { level: 3, experience: 12, name: 'Experienced' },
  { level: 4, experience: 22, name: 'Expert' },
  { level: 5, experience: 35, name: 'Master' },
] as const;

export const MAX_SKILL_EXPERIENCE = SKILL_LEVELS[SKILL_LEVELS.length - 1]!.experience;
