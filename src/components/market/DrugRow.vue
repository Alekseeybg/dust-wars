<script setup lang="ts">
import { compactMoney } from 'src/presentation/format';
import { t } from 'src/presentation/i18n';

import { computed, ref, watchEffect } from 'vue';
import { QMenu, QTooltip } from 'quasar';
import type { DrugId, PricePoint, PriceTrend } from 'types';
import type { MarketRow } from './types';
import TradeControls from './TradeControls.vue';

const props = defineProps<{
  row: MarketRow;
  maxBuy: number;
  history: PricePoint[];
  resetSignal: number;
}>();
const emit = defineEmits<{
  buy: [drugId: DrugId, qty: number];
  sell: [drugId: DrugId, qty: number];
}>();
const trendLabel = computed<Record<PriceTrend, string>>(() => ({
  up: t('Price is rising'),
  down: t('Price is falling'),
  flat: t('Price is holding steady'),
}));
const hasHistory = computed(() => props.history.length >= 2);
const historyTrigger = ref<HTMLButtonElement>();
const historyHeading = ref<HTMLDivElement>();

const nameBlock = ref<HTMLElement>();
const tooltipHeading = ref<HTMLElement>();

function positionPointer(trigger?: HTMLElement, heading?: HTMLElement) {
  const popup = heading?.closest<HTMLElement>('.price-history-menu, .dust-tip');
  if (!trigger || !popup) return;

  const anchor = trigger.getBoundingClientRect();
  const bounds = popup.getBoundingClientRect();
  const pointerX = Math.max(
    16,
    Math.min(bounds.width - 16, anchor.left + anchor.width / 2 - bounds.left),
  );
  popup.style.setProperty('--pointer-x', `${pointerX}px`);
  popup.dataset.pointerSide = bounds.top < anchor.top ? 'bottom' : 'top';
}
// Quasar can shift or flip an open popup when its anchor moves.
watchEffect((onCleanup) => {
  if (!historyHeading.value && !tooltipHeading.value) return;
  let frame = 0;
  function refreshPointers() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      positionPointer(historyTrigger.value, historyHeading.value);
      positionPointer(nameBlock.value, tooltipHeading.value);
    });
  }
  window.addEventListener('resize', refreshPointers);
  window.addEventListener('scroll', refreshPointers, true);
  onCleanup(() => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', refreshPointers);
    window.removeEventListener('scroll', refreshPointers, true);
  });
});

const historyRows = computed(() =>
  props.history.map((point, index) => {
    const previous = props.history[index - 1];
    const delta = previous ? point.price - previous.price : undefined;
    return {
      ...point,
      deltaLabel:
        delta === undefined
          ? ''
          : delta === 0
            ? '—'
            : `${delta > 0 ? '+' : '−'}${compactMoney(Math.abs(delta))}`,
      deltaClass: delta === undefined || delta === 0 ? 'flat' : delta > 0 ? 'up' : 'down',
    };
  }),
);
</script>

<template>
  <div class="row">
    <span class="row__swatch" :style="{ background: props.row.drug.swatch }" />

    <div ref="nameBlock" class="row__name-block">
      <span class="row__name">{{ t(props.row.drug.name) }}</span>
      <span class="row__tier">{{ t(props.row.drug.tier) }}</span>

      <QTooltip
        class="dust-tip"
        anchor="top middle"
        self="bottom middle"
        :offset="[0, 12]"
        :delay="340"
        @show="positionPointer(nameBlock, tooltipHeading)"
      >
        <div ref="tooltipHeading" class="dust-tip__name">{{ t(props.row.drug.name) }}</div>
        <div class="dust-tip__desc">{{ t(props.row.drug.description) }}</div>
      </QTooltip>
    </div>

    <span
      class="row__owned mono row__cell row__divided"
      :class="{ 'row__owned--empty': props.row.held === 0 }"
    >
      <Transition name="value"
        ><span :key="props.row.held">{{ props.row.held }}</span></Transition
      >
    </span>

    <div class="row__price-block row__cell row__divided">
      <div class="row__price-main">
        <span class="row__price mono"
          ><Transition name="value"
            ><span :key="props.row.price">{{ compactMoney(props.row.price) }}</span></Transition
          ></span
        >
        <span
          class="row__trend"
          :class="`row__trend--${props.row.trend}`"
          role="img"
          :aria-label="trendLabel[props.row.trend]"
        >
          <svg v-if="props.row.trend === 'up'" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M6 1.25 10.5 5.75H7.5V11h-3V5.75H1.5L6 1.25Z" />
          </svg>
          <svg v-else-if="props.row.trend === 'down'" viewBox="0 0 12 12" aria-hidden="true">
            <path d="m6 10.75-4.5-4.5h3V1h3v5.25h3l-4.5 4.5Z" />
          </svg>
          <svg v-else viewBox="0 0 12 12" aria-hidden="true">
            <path d="M1.25 4.5h9.5v3h-9.5z" />
          </svg>
        </span>

        <button
          ref="historyTrigger"
          class="row__history-trigger"
          type="button"
          :disabled="!hasHistory"
          :aria-label="
            hasHistory
              ? t('View price history')
              : t('Price history will appear after the market changes')
          "
          :title="
            hasHistory
              ? t('View price history')
              : t('Price history will appear after the market changes')
          "
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m9.15 1.5-5.3 6.1h3.4L6.85 14.5l5.3-6.1h-3.4l.4-6.9Z" />
          </svg>

          <QMenu
            v-if="hasHistory"
            class="price-history-menu"
            anchor="bottom middle"
            self="top middle"
            :offset="[0, 10]"
            @show="positionPointer(historyTrigger, historyHeading)"
          >
            <div ref="historyHeading" class="price-history-menu__head">
              {{ t('Price History') }}
            </div>
            <ul class="price-history">
              <li
                v-for="(point, i) in historyRows"
                :key="`${point.day}-${i}`"
                class="price-history__row"
              >
                <span class="price-history__day mono">{{ t('Day') }} {{ point.day }}</span>
                <span class="price-history__price mono">{{ compactMoney(point.price) }}</span>
                <span
                  class="price-history__delta mono"
                  :class="`price-history__delta--${point.deltaClass}`"
                >
                  {{ point.deltaLabel }}
                </span>
              </li>
            </ul>
          </QMenu>
        </button>
      </div>
      <div
        v-if="props.row.pressure.amount > 0.05"
        class="row__pressure"
        :class="`row__pressure--${props.row.pressure.kind}`"
      />
    </div>

    <TradeControls
      class="row__divided-full"
      direction="buy"
      :drug-name="row.drug.name"
      :drug-id="row.drug.id"
      :max="maxBuy"
      :reset-signal="resetSignal"
      @trade="emit('buy', row.drug.id, $event)"
    />
    <TradeControls
      direction="sell"
      :drug-name="row.drug.name"
      :drug-id="row.drug.id"
      :max="row.held"
      :reset-signal="resetSignal"
      @trade="emit('sell', row.drug.id, $event)"
    />
  </div>
</template>

<style lang="scss" scoped>
.row {
  position: relative;
  display: grid;
  grid-template-columns: var(--cols);
  column-gap: 0;
  align-items: center;
  min-height: calc(55px + 4 * var(--desktop-step));
  overflow: hidden;
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.022), transparent 56%),
    linear-gradient(115deg, rgba(255, 255, 255, 0.012), transparent 42%), #0c0c0e;
  border: 1px solid rgba(230, 215, 187, 0.21);
  border-radius: 2px;
  clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.035),
    inset 0 -2px 0 #050505,
    0 4px 10px -10px rgba(0, 0, 0, 0.95);
  transition: border-color 155ms ease;
}

.row:nth-child(even) {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.028), transparent 56%),
    linear-gradient(115deg, rgba(255, 255, 255, 0.018), transparent 42%), #121214;
}

.row::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: linear-gradient(180deg, transparent 0%, var(--gold) 50%, transparent 100%);
  opacity: 0;
  transition: opacity 200ms ease;
  pointer-events: none;
  z-index: 1;
}

.row::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse at 16% 50%, #ffad4219, transparent 52%);
  opacity: 0;
  transition: opacity 155ms ease;
}

.row:is(:hover, :focus-within) {
  border-color: #efb34f80;
  &::after,
  &::before {
    opacity: 1;
  }
}

.row__cell {
  align-self: stretch;
  display: flex;
  align-items: center;
}

.row__divided {
  border-left: 1px solid rgba(214, 204, 184, 0.07);
}

.row__divided-full {
  border-left: 1px solid rgba(214, 204, 184, 0.07);
}

.row__swatch {
  justify-self: center;
  width: 7px;
  height: 34px;
  mask: var(--brush);
  transform: skewX(-6deg);
  border-radius: 2px;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
  margin: 0 var(--sp-2) 0 var(--sp-5);
  transition: filter 155ms ease;
}

.row:is(:hover, :focus-within) .row__swatch {
  filter: brightness(1.35) saturate(1.15);
}

.row__name-block {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  gap: 2px;
  &::before {
    content: '';
    position: absolute;
    inset: 0 0 0 -26px;
    z-index: -1;
    background: radial-gradient(#ffab6638 1px, transparent 1px) 0 0/4px 4px;
    mask-image: linear-gradient(110deg, #000, transparent 76%);
    pointer-events: none;
  }
  padding: 6px var(--sp-3) 6px var(--sp-2);
  min-width: 0;
}

.row__name {
  font: 800 calc(20px + 2 * var(--desktop-step))/1 var(--display);
  letter-spacing: 0.02em;
  color: #f4eddd;
  line-height: 1.1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 180ms ease;
}

.row:is(:hover, :focus-within) .row__name {
  color: var(--paper);
}

.row__tier {
  align-self: flex-start;
  padding: 0;
  font-size: var(--fs-caption);
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #c8bead;
  line-height: 1.35;
  transition:
    color 180ms ease,
    background 180ms ease;
}

.row:is(:hover, :focus-within) .row__tier {
  color: #ffda92;
}

.row__owned {
  justify-content: center;
  font-size: var(--fs-sm);
  font-weight: 600;
  color: var(--text);
  line-height: 1;
  padding: 0 var(--sp-3);
  transition: color 180ms ease;
}

.row__owned--empty {
  color: var(--muted-2);
}

.row:is(:hover, :focus-within) .row__owned--empty {
  color: var(--muted);
}

.row__price-block {
  position: relative;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  padding: 7px var(--sp-3) 10px;
  line-height: 1;
}

.row__price-main {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.row__price {
  font-size: var(--fs-value);
  font-weight: 800;
  color: #ffc461;
  transition:
    color 180ms ease,
    text-shadow 180ms ease;
}

.row:is(:hover, :focus-within) .row__price {
  color: #ffda92;
  text-shadow: 0 0 12px rgba(212, 168, 96, 0.35);
}

.row__trend {
  display: inline-grid;
  place-items: center;
  width: 18px;
  height: 18px;
  line-height: 1;
}

.row__trend svg {
  width: var(--fs-value);
  height: var(--fs-value);
  fill: currentColor;
}

.row__trend--up {
  color: var(--wine-soft);
}

.row__trend--down {
  color: var(--forest-soft);
}

.row__trend--flat {
  color: var(--muted-2);
}

.row__history-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 22px;
  width: 22px;
  height: 22px;
  padding: 0;
  color: var(--gold);
  background: rgba(0, 0, 0, 0.19);
  border: 1px solid rgba(214, 204, 184, 0.1);
  border-radius: 5px;
  cursor: pointer;
  transition:
    color var(--t-fast),
    background var(--t-fast),
    border-color var(--t-fast);
}

.row__history-trigger svg {
  width: 13px;
  height: 13px;
  fill: currentColor;
}

.row__history-trigger:hover:not(:disabled),
.row__history-trigger:focus-visible {
  color: var(--gold-soft);
  background: rgba(184, 137, 63, 0.12);
  border-color: rgba(184, 137, 63, 0.32);
  outline: none;
}

.row__history-trigger:disabled {
  color: var(--muted-2);
  cursor: not-allowed;
}

.row__pressure {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  bottom: 6px;
  width: 60px;
  height: 2px;
  background: rgba(255, 255, 255, 0.04);
  border-radius: 1px;
  overflow: hidden;
}

.row__pressure--scarce {
  background: rgba(184, 74, 74, 0.5);
}

.row__pressure--glutted {
  background: rgba(130, 163, 93, 0.5);
}

.price-history {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0;
  min-width: 150px;
  list-style: none;
}

.price-history__row {
  display: grid;
  grid-template-columns: 48px 1fr auto;
  gap: 12px;
  align-items: baseline;
  min-height: 25px;
  padding: 5px 4px;
  font-size: var(--fs-control);
  line-height: 1.25;
  border-radius: 5px;
}

.price-history__row:nth-child(even) {
  background: rgba(255, 255, 255, 0.03);
}

.price-history__day {
  font-size: var(--fs-label);
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--muted-2);
}

.price-history__price {
  color: var(--text);
  font-weight: 600;
  text-align: right;
}

.price-history__delta {
  min-width: 48px;
  text-align: right;
  font-weight: 600;
  font-size: var(--fs-note);
}

.price-history__delta--up {
  color: var(--wine-soft);
}

.price-history__delta--down {
  color: var(--forest-soft);
}

.price-history__delta--flat {
  color: var(--muted-2);
}

.row:is(:hover, :focus-within) .trade--buy:not(.trade--disabled) {
  background: rgba(92, 122, 63, 0.11);
}

.row:is(:hover, :focus-within) .trade--sell:not(.trade--disabled) {
  background: rgba(138, 42, 42, 0.11);
}

@container market (width < 920px) {
  .row {
    grid-template-columns: 14px minmax(0, 1fr) 48px 106px;
    grid-template-areas:
      'swatch name  owned price'
      'buy    buy   buy   buy'
      'sell   sell  sell  sell';
    row-gap: 9px;
    column-gap: 12px;
    padding: 14px;
    min-height: 0;
  }

  .row::before {
    left: 0;
  }

  .row__swatch {
    grid-area: swatch;
    width: 14px;
    height: 14px;
    border-radius: 4px;
    margin: 0;
  }

  .row__name-block {
    grid-area: name;
    padding: 0;
  }

  .row__owned {
    grid-area: owned;
    padding: 0;
  }

  .row__price-block {
    grid-area: price;
    padding: 0 0 4px;
  }

  .row__divided,
  .row__divided-full {
    border-left: none;
  }

  .row__pressure {
    position: static;
    margin-top: 4px;
    width: 100%;
    transform: none;
    left: auto;
  }
}

@container market (650px <= width < 920px) {
  .row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas: none;
    gap: 6px;
    padding: 8px;
  }
  .row__swatch {
    grid-area: 1 / 1;
    justify-self: start;
    margin-left: 6px;
  }
  .row__name-block {
    grid-area: 1 / 1;
    padding-left: 28px;
  }
  .row__owned {
    grid-area: 1 / 2;
    justify-self: end;
    margin-right: 120px;
  }
  .row__price-block {
    grid-area: 1 / 2;
    justify-self: end;
    width: 110px;
  }
}
@media (max-width: 520px) {
  .row {
    grid-template-columns: 12px minmax(0, 1fr) 34px 94px;
    column-gap: 8px;
    padding: 9px 6px;
    row-gap: 5px;
  }

  .row__tier {
    letter-spacing: 0.06em;
    padding-inline: 3px;
  }
  .row__owned {
    font-size: 13px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .row,
  .row::before,
  .row::after,
  .row :is(.row__name, .row__tier, .row__swatch, .row__owned, .row__price, .trade) {
    transition: none;
  }
}
</style>
