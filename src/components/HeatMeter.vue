<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { computed } from 'vue';
import { CONFIG } from 'data/config';
import { QMenu } from 'quasar';
import { heatTier } from 'domain/heat';
import { number } from 'src/presentation/format';

const props = defineProps<{
  level: number;
  max: number;
  progress: number;
  tradeHeatToday: number;
}>();

const pips = computed(() => Array.from({ length: props.max }, (_, i) => i < props.level));
const tierLabel = computed(() => {
  switch (heatTier(props.level)) {
    case 'critical':
      return t('Critical');
    case 'high':
      return t('High');
    case 'elevated':
      return t('Elevated');
    default:
      return t('Low');
  }
});
const progressPercent = computed(
  () => Math.min(1, props.progress / CONFIG.HEAT_TRADE_VOLUME) * 100,
);
</script>

<template>
  <button
    type="button"
    class="heat"
    :aria-label="
      t('Heat {level} out of {max} · {status}. Show details.', { level, max, status: tierLabel })
    "
  >
    <span class="heat__head" aria-hidden="true">
      <span class="heat__label">{{ t('Heat') }}</span>
      <span class="heat__value mono"
        >{{ level }}<span> / {{ max }}</span></span
      >
    </span>
    <span
      class="meter"
      role="meter"
      :aria-label="t('Heat')"
      :aria-valuenow="level"
      aria-valuemin="0"
      :aria-valuemax="max"
      :aria-valuetext="t('{level} out of {max}', { level: level, max: max })"
    >
      <span
        v-for="(on, i) in pips"
        :key="i"
        class="meter__pip"
        :class="{
          'is-on': on,
          'is-warm': i >= CONFIG.HEAT_WARNING_LEVEL - 3,
          'is-hot': i >= CONFIG.HEAT_WARNING_LEVEL - 1,
          'is-partial': i === level && progress > 0,
        }"
        :style="i === level ? { '--exposure-fill': progressPercent + '%' } : undefined"
      />
    </span>
    <QMenu class="heat-details" anchor="bottom right" self="top right" :offset="[0, 10]">
      <div class="heat-details__content">
        <strong class="heat-details__title"
          >{{ t('Heat') }} · {{ tierLabel }} · {{ level }}/{{ max }}</strong
        >
        <div class="heat-details__row">
          <span>{{ t('Trading exposure') }}</span
          ><b class="mono">{{ number(progress) }}/{{ CONFIG.HEAT_TRADE_VOLUME }}</b>
        </div>
        <progress
          :max="CONFIG.HEAT_TRADE_VOLUME"
          :value="progress"
          :aria-label="t('Trading exposure')"
        />
        <p>
          {{
            t('Every {amount} exposure points adds 1 Heat. Trading adds at most 1 Heat per day.', {
              amount: CONFIG.HEAT_TRADE_VOLUME,
            })
          }}
        </p>
        <p>
          {{
            t(
              'Exposure per gram: common 0.5, uncommon 1, other rare products 1.5, Heroin and Fentanyl 2.',
            )
          }}
        </p>
        <p v-if="tradeHeatToday >= CONFIG.HEAT_DAILY_TRADE_CAP" class="heat-details__cap">
          {{ t('Daily trading Heat limit reached.') }}
        </p>
        <p>
          {{
            t(
              'Heat fades by 1 every two days. Lie low for one day to reduce Heat by up to {amount}.',
              { amount: CONFIG.HEAT_LIE_LOW_REDUCTION },
            )
          }}
        </p>
      </div>
    </QMenu>
  </button>
</template>

<style lang="scss" scoped>
.heat {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  padding: 0;
  color: inherit;
  background: transparent;
  border: 0;
  text-align: left;
  cursor: pointer;
}
.heat:focus-visible {
  outline: 1px solid var(--gold);
  outline-offset: 3px;
}
.heat__head,
.meter {
  width: 100%;
}
.heat__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
}
.heat__label {
  color: var(--header-muted, var(--muted));
  font: 800 var(--fs-control)/1 var(--display);
  letter-spacing: 0.1em;
  line-height: 1;
  text-transform: uppercase;
}
.heat__value {
  color: var(--header-text, var(--text));
  font-size: var(--fs-label);
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
}
.heat__value span {
  color: var(--header-muted, var(--muted));
  font-size: var(--fs-caption);
  font-weight: 400;
}
.meter {
  display: flex;
  align-items: center;
  gap: 3px;
  height: 12px;
}
.meter__pip {
  transform: skewX(-12deg);
  flex: 1;
  height: 13px;
  background: #303030;
  border: 1px solid rgba(166, 184, 200, 0.12);
  border-radius: 1px;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.3);
  transition:
    background var(--t-med),
    border-color var(--t-med);
}
.meter__pip.is-on {
  background: linear-gradient(180deg, #c8a05b, #9d7637);
  border-color: #d3a75c99;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
}
.meter__pip.is-on.is-warm {
  background: linear-gradient(180deg, #d88d56, #a75a35);
  border-color: #d88d5699;
}
.meter__pip.is-on.is-hot {
  background: linear-gradient(180deg, #d67566, #a14238);
  border-color: #d6756699;
}
.meter__pip.is-partial {
  background: linear-gradient(90deg, #c8a05b var(--exposure-fill), #303030 var(--exposure-fill));
}
.meter__pip.is-partial.is-warm {
  background: linear-gradient(90deg, #d88d56 var(--exposure-fill), #303030 var(--exposure-fill));
}
.meter__pip.is-partial.is-hot {
  background: linear-gradient(90deg, #d67566 var(--exposure-fill), #303030 var(--exposure-fill));
}
.heat-details__content {
  display: grid;
  gap: 8px;
  padding: 12px;
  width: min(290px, calc(100vw - 28px));
  color: var(--text);
  font-size: var(--fs-detail);
  line-height: 1.45;
}
.heat-details__title {
  color: var(--gold-soft);
  font-weight: 700;
}
.heat-details__row {
  display: flex;
  justify-content: space-between;
  gap: 6px;
}
.heat-details__content p {
  margin: 0;
  color: var(--muted);
}
.heat-details__content progress {
  width: 100%;
  height: 8px;
  accent-color: var(--gold);
}
.heat-details__content .heat-details__cap {
  color: var(--gold-soft);
}
@container (width < 140px) {
  .heat__head:lang(bg) {
    gap: 3px;
  }
  .heat__label:lang(bg) {
    letter-spacing: 0.03em;
    font-size: 10px;
  }
  .heat__value:lang(bg),
  .heat__value:lang(bg) span {
    font-size: 11px;
  }
}
@container (width < 100px) {
  .heat__head {
    flex-wrap: wrap;
    gap: 3px;
  }
  .heat__label {
    font-size: 10px;
    letter-spacing: 0.025em;
  }
  .heat__value,
  .heat__value span {
    font-size: 10px;
  }
  .heat {
    gap: 5px;
  }
  .meter {
    gap: 2px;
  }
}
@media (max-width: 600px) {
  .heat__label {
    font-size: 12px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .meter__pip {
    transition: none;
  }
}
</style>
