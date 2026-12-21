import type { FailureCode, GameState } from 'types';

export function blockedAction(state: GameState): FailureCode | '' {
  if (state.phase === 'lost') return 'lost';
  if (state.health.emergencyNotice !== null) return 'emergency';
  if (state.pendingEncounter) return 'encounter';
  if (state.heatActivity.policeNotice) return 'police';
  return '';
}
