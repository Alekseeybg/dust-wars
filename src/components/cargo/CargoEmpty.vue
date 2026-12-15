<script setup lang="ts">
import { t } from 'src/presentation/i18n';
</script>
<template>
  <div class="cargo-empty">
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="m5 10 11-6 11 6v13l-11 6-11-6V10Zm0 0 11 6 11-6M16 16v13M10.5 7l11 6v5" />
    </svg>
    <strong>{{ t('Your hold is empty') }}</strong>
    <p>{{ t('Market purchases appear here.') }}</p>
  </div>
</template>

<style lang="scss" scoped>
.cargo-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 6px 6px;
  text-align: center;
}
.cargo-empty svg {
  width: 24px;
  height: 24px;
  margin-bottom: 3px;
  fill: none;
  stroke: var(--muted);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.25;
}
.cargo-empty strong {
  color: #d3d3d9;
  font-size: var(--fs-detail);
  font-weight: 500;
}
.cargo-empty p {
  max-width: 240px;
  margin: 0;
  color: var(--muted);
  font-size: var(--fs-note);
  line-height: 1.6;
}
</style>
