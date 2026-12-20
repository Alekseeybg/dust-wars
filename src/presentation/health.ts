import type { PlayerHealth } from 'types';
import { healthStatus } from 'domain/health';
import { t } from './i18n';

const labels = { healthy: 'Healthy', injured: 'Injured', critical: 'Critical' };

export function healthLabel(health: PlayerHealth) {
  return t(labels[healthStatus(health)]);
}

export function healthWarning(health: PlayerHealth) {
  const status = healthStatus(health);
  if (status === 'healthy') return '';
  return t(
    status === 'critical'
      ? 'Physical work is unavailable. Injuries cause more damage.'
      : 'Injuries cause more damage.',
  );
}

export function collapseWarning(health: PlayerHealth, damage: number) {
  if (!damage || damage < health.current) return '';
  return t(health.emergencyUsed ? 'Run ends' : 'Emergency treatment required');
}
