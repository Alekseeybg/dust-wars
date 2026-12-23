<script setup lang="ts">
import { compactMoney, number } from 'src/presentation/format';
import { t } from 'src/presentation/i18n';

import { computed, ref, watch } from 'vue';
import { tradeQuote } from 'domain/pricing';
import { tradeExposure, tradeRiskUnits } from 'domain/heat';
import { CONFIG } from 'data/config';
import { useGameStore } from 'stores/game';
import type { DrugId, TradeDirection } from 'types';
import { clamp } from 'utils/math';
import QtyStepper from './QtyStepper.vue';
import { TUTORIAL_QUANTITY } from 'domain/tutorial';

const props = defineProps<{
  direction: TradeDirection;
  drugName: string;
  drugId: DrugId;
  max: number;
  resetSignal: number;
}>();
const emit = defineEmits<{ trade: [qty: number] }>();

const quantity = ref(1);
const game = useGameStore();
const tutorialTrade = computed(() => game.tutorial === props.direction && props.drugId === 'opium');
const max = computed(() =>
  tutorialTrade.value ? Math.min(props.max, TUTORIAL_QUANTITY) : props.max,
);
const effectiveQuantity = computed(() =>
  Number.isFinite(quantity.value)
    ? clamp(Math.floor(quantity.value), 1, Math.max(max.value, 1))
    : 1,
);
const canTrade = computed(() => max.value >= 1 && (!game.tutorial || tutorialTrade.value));
const validOrder = computed(() => canTrade.value && quantity.value === effectiveQuantity.value);
const canSubmit = computed(
  () => validOrder.value && (!tutorialTrade.value || quantity.value === TUTORIAL_QUANTITY),
);
const total = computed(
  () => tradeQuote(game, props.drugId, props.direction, effectiveQuantity.value).total,
);
const isMaxActive = computed(() => validOrder.value && quantity.value === max.value);
const label = computed(() => (props.direction === 'buy' ? t('Buy') : t('Sell')));
const exposureHint = computed(() => {
  if (!validOrder.value) return undefined;
  const { earned, progress } = tradeExposure(
    game,
    tradeRiskUnits(props.drugId, effectiveQuantity.value),
  );
  if (game.heatActivity.tradeHeatToday >= CONFIG.HEAT_DAILY_TRADE_CAP)
    return t('Daily trading Heat limit reached.');
  if (earned && game.heat < CONFIG.HEAT_MAX)
    return t('This order adds {amount} Heat.', {
      amount: Math.min(earned, CONFIG.HEAT_MAX - game.heat),
    });
  return t('Trading exposure after order: {amount}/{limit}.', {
    amount: number(progress),
    limit: CONFIG.HEAT_TRADE_VOLUME,
  });
});

watch(
  () => props.resetSignal,
  () => {
    quantity.value = 1;
  },
);

watch(max, () => {
  quantity.value = effectiveQuantity.value;
});

function trade() {
  if (canSubmit.value) emit('trade', effectiveQuantity.value);
}
</script>

<template>
  <div
    class="trade"
    :data-tutorial-target="`${direction}-${drugId}`"
    :class="[`trade--${direction}`, { 'trade--disabled': !canTrade }]"
  >
    <QtyStepper
      v-model="quantity"
      :min="1"
      :disabled="!canTrade"
      :max="Math.max(1, max)"
      :label="t('{label} quantity for {drugName}', { label, drugName: t(drugName) })"
    />
    <div class="chip-group">
      <button
        type="button"
        class="chip"
        :aria-label="
          t('Reset {drugName} {direction} quantity to 1g', {
            drugName: t(drugName),
            direction: t(direction),
          })
        "
        :disabled="!canTrade"
        :class="{ 'is-active': validOrder && effectiveQuantity === 1 && !isMaxActive }"
        @click="quantity = 1"
      >
        1
      </button>
      <button
        type="button"
        class="chip"
        :aria-label="
          t('Add 10g to {drugName} {direction} quantity', {
            drugName: t(drugName),
            direction: t(direction),
          })
        "
        :disabled="!canTrade || isMaxActive"
        @click="quantity = Math.min(max, effectiveQuantity + 10)"
      >
        +10
      </button>
      <button
        type="button"
        class="chip chip--wide"
        :data-tutorial-pointer="tutorialTrade && !canSubmit ? '' : undefined"
        :class="{ 'is-active': isMaxActive }"
        :disabled="!canTrade"
        @click="quantity = max"
      >
        {{ t('MAX') }}
      </button>
    </div>
    <button
      class="btn btn--split btn--lg"
      :data-tutorial-pointer="tutorialTrade && canSubmit ? '' : undefined"
      :class="[`btn--${direction}`, { 'btn--tutorial-wait': tutorialTrade && !canSubmit }]"
      type="button"
      :disabled="!canSubmit"
      :title="exposureHint"
      @click="trade"
    >
      <span>{{ label }}</span>
      <span class="btn__value mono">{{ validOrder ? compactMoney(total) : '—' }}</span>
    </button>
  </div>
</template>

<style lang="scss" scoped>
.trade {
  display: grid;
  grid-template-columns: max-content max-content minmax(0, 1fr);
  justify-content: start;
  align-items: center;
  gap: calc(6px + var(--desktop-step));
  padding: 3px 8px;
  height: 100%;
  transition:
    opacity 120ms ease,
    background 180ms ease;
}
.trade--buy {
  background: rgba(92, 122, 63, 0.07);
}
.trade--sell {
  background: rgba(138, 42, 42, 0.07);
  border-left: 1px solid var(--stroke);
}
.trade--disabled {
  background: rgba(255, 255, 255, 0.015);
}
.trade :deep(:disabled) {
  opacity: 1 !important;
  cursor: not-allowed;
}
.trade--disabled .btn,
.trade .btn--tutorial-wait,
.trade--disabled :deep(.qty__input) {
  color: var(--muted-2);
  background: transparent;
  border-color: var(--stroke-2);
}
.trade .btn--buy:enabled {
  --paint: linear-gradient(115deg, #2d3723, #1d2519 78%, #28321f);
  --edge: #68794e;
  color: #c3d3a6;
}
.trade .btn--sell:enabled {
  --paint: linear-gradient(115deg, #422724, #2d1d1b 78%, #392321);
  --edge: #8d554d;
  color: #e4b0a7;
}
.trade .btn--split:enabled {
  position: relative;
  isolation: isolate;
  background: var(--print-grain), var(--paint);
  border-color: var(--edge);
  box-shadow:
    inset 0 1px #ffffff0c,
    inset 0 -1px #0005;
  text-shadow: 1px 1px 1px #000;
}
.trade .btn--split:enabled:hover {
  filter: brightness(1.22);
}
.trade .btn--split:enabled:active {
  filter: brightness(0.9);
}
.trade .btn--split {
  flex-wrap: wrap;
  justify-content: space-around;
  gap: 1px 5px;
  border-radius: 3px;
  min-height: calc(30px + 2.6 * var(--desktop-step));
  padding: 3px 8px;
  font: 800 var(--fs-value)/1 var(--display);
  letter-spacing: 0.03em;
  min-width: 0;
  white-space: nowrap;
}

.trade .chip-group {
  border-radius: 3px;
  border-color: #ffffff20;
}
.trade .chip.is-active:enabled {
  background: #b8893f30;
  color: var(--gold-soft);
}
.trade .chip.is-active:focus-visible {
  box-shadow: inset 0 0 0 1px var(--gold-soft);
}
.trade .chip {
  color: #c4bfb7;
  min-width: calc(28px + 2 * var(--desktop-step));
  padding-inline: 6px;
}
.trade .chip:disabled {
  color: var(--muted-2);
}

.trade .chip--wide {
  min-width: 34px;
  font-size: var(--fs-label);
}

@container market (width < 1110px) {
  .trade {
    gap: 4px;
    padding: 3px 5px;
  }
  .trade :deep(.qty__btn) {
    width: 26px;
  }
  .trade :deep(.qty__input) {
    width: 38px;
  }
  .trade .chip {
    min-width: 24px;
    padding-inline: 3px;
  }
  .trade .chip--wide {
    min-width: 34px;
    letter-spacing: 0;
  }
  .trade .btn--split {
    font-size: 15px;
    padding: 3px 4px;
    gap: 0 3px;
    letter-spacing: 0;
  }
  .trade .btn__value {
    font-size: 14px;
  }
}
@container market (width < 920px) {
  .trade--buy {
    grid-area: buy;
    border-radius: 8px;
  }
  .trade--sell {
    grid-area: sell;
    border-left: none;
    border-radius: 8px;
  }
}
@container market (650px <= width < 920px) {
  .trade--buy {
    grid-area: 2 / 1;
  }
  .trade--sell {
    grid-area: 2 / 2;
  }
}
@container market (width < 300px) {
  .trade {
    grid-template-columns: max-content minmax(0, 1fr);
    padding-inline: 6px;
  }
  .trade .chip-group {
    grid-column: 1;
    grid-row: 2;
    justify-self: start;
  }
  .trade .btn--split {
    grid-column: 2;
    grid-row: 1 / 3;
    align-self: stretch;
    min-width: 0;
    padding-inline: 10px;
  }
}

@media (max-width: 360px) {
  .trade :deep(.qty__btn) {
    width: 24px;
  }
  .trade :deep(.qty__input) {
    width: 38px;
  }
}
</style>
