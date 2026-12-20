import { CONFIG } from 'data/config';
import type { GameState, PlayerHealth } from 'types';
import { record } from './events';

export function newHealth(): PlayerHealth {
  return {
    current: CONFIG.START_HEALTH_MAX,
    max: CONFIG.START_HEALTH_MAX,
    emergencyUsed: false,
    emergencyNotice: null,
  };
}

export function healthStatus(health: PlayerHealth) {
  const ratio = health.current / health.max;
  if (ratio <= CONFIG.HEALTH_CRITICAL_RATIO) return 'critical';
  if (ratio <= CONFIG.HEALTH_INJURED_RATIO) return 'injured';
  return 'healthy';
}

export function injuryDamage(health: PlayerHealth, amount: number) {
  const multiplier = healthStatus(health) === 'healthy' ? 1 : CONFIG.HEALTH_INJURY_MULTIPLIER;
  return Math.min(health.current, Math.ceil(amount * multiplier));
}

export function recoveryGain(health: PlayerHealth, amount: number) {
  return Math.min(health.max - health.current, amount);
}

export function stabilizeHealth(state: GameState) {
  if (state.health.current > 0 || state.phase === 'lost') return;
  if (state.health.emergencyUsed) {
    state.phase = 'lost';
    state.health.emergencyNotice = null;
    record(state, { type: 'healthLost' });
    return;
  }
  const cost = Math.min(state.cash, CONFIG.HEALTH_EMERGENCY_COST);
  state.cash -= cost;
  state.health.current = Math.min(state.health.max, CONFIG.HEALTH_EMERGENCY_GAIN);
  state.health.emergencyUsed = true;
  state.health.emergencyNotice = cost;
  record(state, { type: 'emergencyTreatment', cost, health: state.health.current });
}
