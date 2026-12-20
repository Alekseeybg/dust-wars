import { SKILLS, type SkillId } from 'data/skills';
import {
  sellingSpread,
  negotiationDiscount,
  streetSuccessChance,
  rumorProductCount,
} from 'domain/skills';
import { number } from './format';
import { t } from './i18n';

export function skillName(id: SkillId) {
  const skill = SKILLS.find((entry) => entry.id === id);
  if (!skill) throw new RangeError('Unknown skill: ' + id);
  return t(skill.name);
}

export function skillBenefit(id: SkillId, level: number) {
  switch (id) {
    case 'trading':
      return t('{percent}% selling spread (minimum $1/g)', {
        percent: number(sellingSpread(level) * 100),
      });
    case 'negotiation':
      return t('{percent}% discount on optional services and deals', {
        percent: number(negotiationDiscount(level) * 100),
      });
    case 'streetSmarts':
      return t('{percent}% chance of escaping without injury', {
        percent: number(streetSuccessChance(level)),
      });
    case 'connections':
      return t('{count} products in each price rumor', { count: rumorProductCount(level) });
  }
}
