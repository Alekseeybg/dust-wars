import { CONFIG } from 'data/config';
import { SKILLS, SKILL_LEVELS, MAX_SKILL_EXPERIENCE, type SkillId } from 'data/skills';
import type { GameState, PlayerSkills } from 'types';
import { historicalSettlements } from './collections';
import { record, type CampaignEvent } from './events';

export function newSkills(): PlayerSkills {
  return {
    trading: { experience: 0, lastEarnedDay: null },
    negotiation: { experience: 0, lastEarnedDay: null },
    streetSmarts: { experience: 0, lastEarnedDay: null },
    connections: { experience: 0, lastEarnedDay: null },
  };
}

export function skillLevel(experience: number) {
  return SKILL_LEVELS.findLast((entry) => experience >= entry.experience) ?? SKILL_LEVELS[0];
}

export function nextSkillLevel(experience: number) {
  return SKILL_LEVELS.find((entry) => experience < entry.experience);
}

export function sellingSpread(level: number) {
  return CONFIG.SELL_SPREAD - (level - 1) * CONFIG.SKILL_TRADE_SPREAD_STEP;
}

export function negotiationDiscount(level: number) {
  return (level - 1) * CONFIG.SKILL_NEGOTIATION_DISCOUNT_STEP;
}

export function negotiatedCost(state: Pick<GameState, 'skills'>, base: number) {
  return Math.max(
    1,
    Math.round(
      base * (1 - negotiationDiscount(skillLevel(state.skills.negotiation.experience).level)),
    ),
  );
}

export function streetSuccessChance(level: number) {
  return 50 + (level - 1) * CONFIG.SKILL_STREET_SUCCESS_STEP;
}

export function rumorProductCount(level: number) {
  return CONFIG.SKILL_RUMOR_BASE_PRODUCTS + level - 1;
}

function qualifyingSkills(event: CampaignEvent): SkillId[] {
  switch (event.type) {
    case 'trade':
      return event.direction === 'sell' && event.profit > 0 ? ['trading'] : [];
    case 'arrival':
      return event.firstVisit ? ['connections'] : [];
    case 'settled':
    case 'cleared':
      return ['negotiation'];
    case 'equipment':
      return event.action === 'buy' ? ['negotiation'] : [];
    case 'rumor':
      return ['negotiation', 'connections'];
    case 'recovery':
      return event.method === 'treatment' && event.cost > 0 ? ['negotiation'] : [];
    case 'encounter': {
      const { label, effect } = event.outcome;
      const earned: SkillId[] = ['streetSmarts'];
      if (
        (effect.cash ?? 0) < 0 &&
        ['askAbout', 'buyTheRemainingStock', 'getPatchedUp', 'orderAHotMeal'].includes(label)
      ) {
        earned.push('negotiation');
        if (label === 'askAbout' || label === 'buyTheRemainingStock') earned.push('connections');
      }
      return earned;
    }
    default:
      return [];
  }
}

export function awardSkillExperience(state: GameState, event: CampaignEvent) {
  for (const id of qualifyingSkills(event)) {
    const skill = state.skills[id];
    if (skill.experience >= MAX_SKILL_EXPERIENCE || skill.lastEarnedDay === event.day) continue;
    const before = skillLevel(skill.experience).level;
    skill.lastEarnedDay = event.day;
    skill.experience++;
    const level = skillLevel(skill.experience).level;
    if (level > before) record(state, { type: 'skillLevel', skill: id, level });
  }
}

/** Restore at most one experience point per skill per historical day. */
export function restoreSkills(state: GameState): PlayerSkills {
  const skills = newSkills();
  const days: Record<SkillId, Set<number>> = {
    trading: new Set(),
    negotiation: new Set(),
    streetSmarts: new Set(),
    connections: new Set(),
  };
  for (const event of state.events) {
    for (const id of qualifyingSkills(event)) days[id].add(event.day);
  }
  for (const day of historicalSettlements(state).values()) days.negotiation.add(day);
  for (const { id } of SKILLS) {
    skills[id].experience = Math.min(MAX_SKILL_EXPERIENCE, days[id].size);
    for (const day of days[id])
      skills[id].lastEarnedDay = Math.max(skills[id].lastEarnedDay ?? 0, day);
  }
  return skills;
}
