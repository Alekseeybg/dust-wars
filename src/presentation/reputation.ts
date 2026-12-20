import { REPUTATION_RANKS, type ReputationRankId } from 'data/reputation';
import { t } from './i18n';

export function reputationName(id: ReputationRankId) {
  const rank = REPUTATION_RANKS.find((entry) => entry.id === id);
  if (!rank) throw new RangeError('Unknown reputation rank: ' + id);
  return t(rank.name);
}
