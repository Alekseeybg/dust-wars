<script setup lang="ts">
import { t } from 'src/presentation/i18n';

defineProps<{ day: number; size?: 'compact' | 'regular' }>();
</script>

<template>
  <span class="day-badge" :class="{ 'day-badge--regular': size === 'regular' }"
    ><span>{{ t('Day') }}</span
    ><strong class="mono">{{ day }}</strong></span
  >
</template>

<style lang="scss" scoped>
.day-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 56px;
  padding: 2px 5px;
  color: #929299;
  font-size: var(--fs-badge);
  font-weight: 600;
  letter-spacing: 0.08em;
  line-height: 20px;
  white-space: nowrap;
  text-transform: uppercase;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.035), transparent 70%), #08080a;
  border: 1px solid rgba(255, 255, 255, 0.11);
  border-radius: 6px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.035);
}
.day-badge strong {
  color: #d3d3d9;
  font-size: var(--fs-note);
  font-weight: 500;
  letter-spacing: 0;
}
.day-badge--regular {
  min-width: 74px;
  padding: 4px 8px;
  color: #a6a6ad;
  font-size: var(--fs-note);
  line-height: 22px;
}
.day-badge--regular strong {
  color: #e5e1d9;
  font-size: var(--fs-base);
}
:is(.street-log, .dust-dialog--window) .day-badge {
  font: 800 var(--fs-detail)/1.5 var(--display);
  letter-spacing: 0.035em;
  border: 0;
  color: #e7c585;
  background: #252320;
  border-radius: 0;
  clip-path: polygon(5px 0, 100% 0, calc(100% - 5px) 100%, 0 100%);
  strong {
    color: #fff3dd;
    font-weight: 700;
  }
}
</style>
