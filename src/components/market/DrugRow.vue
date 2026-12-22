<script setup lang="ts">
import { compactMoney, number } from 'src/presentation/format';
import { productBalance } from 'data/drugs';
import { t } from 'src/presentation/i18n';

import { computed, ref, watch, watchEffect } from 'vue';
import { QMenu, QTooltip } from 'quasar';
import type { DrugId, PricePoint } from 'types';
import type { MarketRow } from './types';
import TradeControls from './TradeControls.vue';
import { reducedMotion, vFeedback } from 'src/presentation/feedback';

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
const tradeCue = ref<{ id: number; quantity: number } | null>(null);
let cueSequence = 0;
watch(
  () => props.row.held,
  (held, previous) => {
    if (reducedMotion()) {
      tradeCue.value = null;
      return;
    }
    if (held !== previous) tradeCue.value = { id: ++cueSequence, quantity: held - previous };
  },
);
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
    const delta = previous ? point.price - previous.price : 0;
    return {
      ...point,
      deltaLabel: !previous
        ? ''
        : delta === 0
          ? '—'
          : `${delta > 0 ? '+' : '−'}${compactMoney(Math.abs(delta))}`,
      deltaClass: delta === 0 ? 'flat' : delta > 0 ? 'up' : 'down',
    };
  }),
);
const latestHistoryRow = computed(() => historyRows.value.at(-1));
const changeLabel = computed(() => latestHistoryRow.value?.deltaLabel || '—');
const trendTitle = computed(() =>
  hasHistory.value
    ? `${t('{change} since the previous recorded price', { change: changeLabel.value })}. ${t('View price history')}`
    : t('Price history will appear after the price changes'),
);
</script>

<template>
  <div v-feedback.surface.gold="row.held" class="row">
    <span
      v-if="tradeCue"
      :key="`sweep-${tradeCue.id}`"
      class="row__trade-sweep"
      aria-hidden="true"
    />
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
        <div class="dust-tip__desc">
          {{
            t('Trading exposure per gram: {amount}', {
              amount: number(productBalance(props.row.drug.id).heat),
            })
          }}
        </div>
      </QTooltip>
    </div>

    <span
      v-feedback.gold="row.held"
      class="row__owned mono row__cell row__divided"
      :class="{ 'row__owned--empty': props.row.held === 0 }"
    >
      {{ props.row.held }}
      <span
        v-if="tradeCue"
        :key="tradeCue.id"
        class="row__quantity-cue"
        :class="{ 'row__quantity-cue--out': tradeCue.quantity < 0 }"
        aria-hidden="true"
        @animationend="tradeCue = null"
        >{{ tradeCue.quantity > 0 ? '+' : '−' }}{{ Math.abs(tradeCue.quantity) }}{{ t('g') }}</span
      >
    </span>

    <div class="row__price-block row__cell row__divided">
      <div class="row__price-main">
        <span v-feedback="row.price" class="row__price mono">{{ compactMoney(row.price) }}</span>
        <button
          ref="historyTrigger"
          class="row__history-trigger mono"
          :class="`row__trend--${latestHistoryRow?.deltaClass ?? 'flat'}`"
          type="button"
          :disabled="!hasHistory"
          :aria-label="trendTitle"
          :title="trendTitle"
        >
          <svg
            v-if="latestHistoryRow?.deltaClass === 'up' || latestHistoryRow?.deltaClass === 'down'"
            class="row__trend-arrow"
            viewBox="0 0 16 16"
            aria-hidden="true"
          >
            <path d="M7.7 1.2 14.5 7.9 10.7 8.1 10.3 14.6 5.3 14.2 5.8 8.1 1.5 8.4Z" />
            <path class="row__trend-arrow-ink" d="m8 10.2-.2 2.4m1.8-8.5 2 2" />
          </svg>
          {{ changeLabel }}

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
  min-height: calc(44px + 4 * var(--desktop-step));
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
.row__trade-sweep {
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background: linear-gradient(
    105deg,
    transparent 34%,
    #efbd6633 47%,
    #ffdc914c 50%,
    transparent 62%
  );
  animation: trade-sweep 560ms ease-out both;
}
.row__quantity-cue {
  position: absolute;
  z-index: 3;
  inset: 1px auto auto 50%;
  translate: -50% 0;
  padding: 2px 4px;
  border: 1px solid #a4e890;
  border-radius: 2px;
  background: #10150e;
  color: #b6ef9e;
  font: 800 12px/1 var(--mono);
  white-space: nowrap;
  pointer-events: none;
  animation: quantity-stamp 850ms ease-out both;
}
.row__quantity-cue--out {
  color: #ffcd7b;
  border-color: #e7b369;
  background: #19150f;
}
@keyframes trade-sweep {
  from {
    transform: translateX(-82%);
    opacity: 0;
  }
  16% {
    opacity: 1;
  }
  to {
    transform: translateX(82%);
    opacity: 0;
  }
}
@keyframes quantity-stamp {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.82);
  }
  18%,
  72% {
    opacity: 1;
    transform: none;
  }
  to {
    opacity: 0;
    transform: translateY(-4px);
  }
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
  padding: 3px var(--sp-3) 3px var(--sp-2);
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
  position: relative;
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
  padding: 4px var(--sp-1) 7px;
  line-height: 1;
}

.row__price-main {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 4px;
  max-width: 100%;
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

.row__trend--up {
  color: var(--forest-soft);
}

.row__trend--down {
  color: var(--wine-soft);
}

.row__trend--flat {
  color: var(--muted);
}

.row__history-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 39px;
  min-height: 22px;
  padding: 2px 3px;
  font-size: var(--fs-label);
  font-weight: 700;
  white-space: nowrap;
  background: var(--print-grain), linear-gradient(160deg, #242424, #0c0c0c);
  border: 1px solid rgba(214, 204, 184, 0.1);
  border-radius: 2px;
  box-shadow: inset 0 -2px #070707;
  cursor: pointer;
  transition:
    color var(--t-fast),
    background var(--t-fast),
    border-color var(--t-fast);
}

.row__trend-arrow {
  width: 16px;
  height: 16px;
  flex: none;
  fill: currentColor;
  stroke: #060606;
  stroke-width: 1.1;
  stroke-linejoin: bevel;
  filter: drop-shadow(1px 1px 0 #000);
}

.row__trend-arrow-ink {
  fill: none;
  stroke-width: 0.8;
}

.row__trend--down .row__trend-arrow {
  transform: rotate(180deg);
}

.row__history-trigger:hover:not(:disabled),
.row__history-trigger:focus-visible {
  background: var(--print-grain), linear-gradient(160deg, #39352c, #141414);
  border-color: var(--gold-dim);
  outline: none;
}

.row__history-trigger:disabled {
  background: transparent;
  border-color: transparent;
  cursor: not-allowed;
  box-shadow: none;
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
  color: var(--forest-soft);
}

.price-history__delta--down {
  color: var(--wine-soft);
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
    grid-template-columns: 12px minmax(0, 1fr) 34px 104px;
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
  .row__trade-sweep,
  .row__quantity-cue {
    display: none;
  }
  .row,
  .row::before,
  .row::after,
  .row :is(.row__name, .row__tier, .row__swatch, .row__owned, .row__price, .trade) {
    transition: none;
  }
}
</style>
