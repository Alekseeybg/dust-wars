<script setup lang="ts">
import { failureText } from 'src/presentation/errors';
import { locale } from 'src/presentation/locale';
import { t } from 'src/presentation/i18n';

import { computed, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { notify } from 'src/presentation/notify';
import { useGameStore } from 'stores/game';
import { headline } from 'src/presentation/markets';
import { DRUGS } from 'data/drugs';
import { supplyAt, supplyPressure } from 'domain/pricing';
import { sellingSpread, skillLevel } from 'domain/skills';

import type { DrugId, PricePoint } from 'types';
import Panel from 'components/Panel.vue';
import DestinationArt from 'components/DestinationArt.vue';
import SectionHeading from 'components/SectionHeading.vue';
import StreetLog from 'components/StreetLog.vue';
import BaseDialog from 'components/BaseDialog.vue';
import { money, number } from 'src/presentation/format';
import { tradeQuote } from 'domain/pricing';
import DiscoveryDialog from './DiscoveryDialog.vue';
import DrugRow from 'components/market/DrugRow.vue';
import type { MarketRow } from 'components/market/types';

type MarketSort = 'rarity' | 'name' | 'price';
type SortDirection = 'asc' | 'desc';

const game = useGameStore();
const { market, supply, city, cash, freeCapacity } = storeToRefs(game);
const activeStory = computed(() => game.districts[game.cityId].event);
const sortBy = ref<MarketSort>('rarity');
const sortDirection = ref<SortDirection>('asc');
const tierRank = { common: 0, uncommon: 1, rare: 2 } as const;

/** Bumping this causes every row to reset its local quantities to 1. */
const resetSignal = ref(0);
function resetAllQuantities() {
  resetSignal.value += 1;
}

const rows = computed<MarketRow[]>(() => {
  const snapshot = market.value;
  if (!snapshot) return [];
  const marketRows = DRUGS.map((drug, index) => {
    const supplyLevel = supplyAt(supply.value, game.cityId, drug.id);
    return {
      drug,
      price: snapshot.prices[drug.id],
      held: game.heldQty(drug.id),
      pressure: supplyPressure(supplyLevel),
      defaultOrder: index,
    };
  });

  return marketRows.sort((left, right) => {
    const direction = sortDirection.value === 'asc' ? 1 : -1;
    const comparison =
      sortBy.value === 'name'
        ? t(left.drug.name).localeCompare(t(right.drug.name), locale.value)
        : sortBy.value === 'price'
          ? left.price - right.price
          : tierRank[left.drug.tier] - tierRank[right.drug.tier];

    return comparison === 0 ? left.defaultOrder - right.defaultOrder : comparison * direction;
  });
});

function setSort(nextSort: MarketSort) {
  if (sortBy.value === nextSort) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
    return;
  }

  sortBy.value = nextSort;
  sortDirection.value = 'asc';
}

function sortAriaState(sort: MarketSort) {
  if (sortBy.value !== sort) return undefined;
  return sortDirection.value === 'asc' ? 'ascending' : 'descending';
}

function historyFor(drugId: DrugId): PricePoint[] {
  return game.marketHistory[game.cityId]?.[drugId] ?? [];
}

function maxBuyFor(price: number): number {
  return Math.min(freeCapacity.value, Math.floor(cash.value / price));
}

const riskyOrder = ref<{
  drugId: DrugId;
  qty: number;
  left: number;
  due: number;
  today: boolean;
}>();
function confirmPurchase() {
  const order = riskyOrder.value;
  riskyOrder.value = undefined;
  if (order) executeTrade('buy', order.drugId, order.qty);
}
function trade(direction: 'buy' | 'sell', drugId: DrugId, qty: number) {
  const invoice = game.weekly;
  if (direction === 'buy' && invoice && invoice.daysLeft <= 1 && !invoice.missed) {
    const left = game.cash - tradeQuote(game, drugId, direction, qty).total;
    if (left < invoice.remaining) {
      riskyOrder.value = { drugId, qty, left, due: invoice.remaining, today: invoice.dueNow };
      return;
    }
  }
  executeTrade(direction, drugId, qty);
}
function executeTrade(direction: 'buy' | 'sell', drugId: DrugId, qty: number) {
  const result = game[direction](drugId, qty);
  if (!result.ok)
    notify({
      type: 'negative',
      message: failureText(result.reason, result.amount),
    });
}
</script>

<template>
  <div class="market-page">
    <BaseDialog
      v-if="riskyOrder"
      :model-value="true"
      variant="survival"
      :title="t('Payment at risk')"
      @update:model-value="riskyOrder = undefined"
    >
      <div class="purchase-warning">
        <p>
          {{
            t(
              riskyOrder.today
                ? 'This purchase leaves {cash} in cash. The loan shark expects {due} today.'
                : 'This purchase leaves {cash} in cash. The loan shark expects {due} tomorrow.',
              { cash: money(riskyOrder.left), due: money(riskyOrder.due) },
            )
          }}
        </p>
        <button
          class="section-action section-action--block section-action--accent"
          autofocus
          @click="riskyOrder = undefined"
        >
          {{ t('Keep cash') }}
        </button>
        <button class="section-action section-action--block" @click="confirmPurchase">
          {{ t('Buy anyway') }}
        </button>
      </div>
    </BaseDialog>
    <DiscoveryDialog
      v-if="
        game.discovery &&
        !game.pendingEncounter &&
        !game.heatActivity.policeNotice &&
        game.health.emergencyNotice === null &&
        game.phase !== 'lost'
      "
      :trip="game.discovery"
    />
    <Panel class="market-panel" :title="t('Market')" :subtitle="t(city.name)">
      <template #header>
        <DestinationArt priority class="market-scene" :city="city.id" />
        <SectionHeading class="market-banner" :title="t('Market')" :subtitle="t(city.name)">
          <template #subtitle-icon>
            <svg class="market-panel__location-icon" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M12.5 6.5c0 3.1-4.5 7-4.5 7s-4.5-3.9-4.5-7a4.5 4.5 0 0 1 9 0Z" />
              <circle cx="8" cy="6.5" r="1.5" />
            </svg>
          </template>
        </SectionHeading>
      </template>
      <div v-if="!market" class="empty">{{ t('Market data unavailable.') }}</div>
      <div v-else class="drugs">
        <div class="trade-note">
          <span>{{
            t(
              'The listed buy price applies to the whole order. Large sales reduce the quoted sell price. Selling spread {percent}% (minimum $1/g).',
              {
                percent: number(
                  sellingSpread(skillLevel(game.skills.trading.experience).level) * 100,
                ),
              },
            )
          }}</span>
          <button
            class="section-action section-action--responsive"
            type="button"
            :aria-label="t('Reset all quantities')"
            :title="t('Reset all quantities')"
            @click="resetAllQuantities"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13 6.5A5.25 5.25 0 1 0 13.1 10M13 2.75v3.9H9.1" />
            </svg>
            <span>{{ t('Reset qty') }}</span>
          </button>
        </div>
        <div v-if="activeStory" :key="activeStory.id" class="market-story">
          <strong>{{ t('Market news') }}</strong> {{ headline(activeStory) }}
        </div>
        <div class="drugs__sort-bar" :aria-label="t('Market sorting')">
          <span class="drugs__sort-label">{{ t('Sort by') }}</span>
          <button
            v-for="sort in ['rarity', 'name', 'price'] as const"
            :key="sort"
            class="drugs__sort-button"
            :class="{ 'is-active': sortBy === sort }"
            type="button"
            :aria-pressed="sortBy === sort"
            @click="setSort(sort)"
          >
            {{ t(sort) }}
            <span
              v-if="sortBy === sort"
              class="sort-indicator"
              :class="sortDirection"
              aria-hidden="true"
            />
          </button>
        </div>

        <div class="drugs__head">
          <span />
          <div class="drugs__head-cell drugs__head-cell--product">
            <button
              class="drugs__sort-button"
              :class="{ 'is-active': sortBy === 'name' }"
              type="button"
              :aria-pressed="sortBy === 'name'"
              :aria-sort="sortAriaState('name')"
              @click="setSort('name')"
            >
              {{ t('Name') }}
              <span
                v-if="sortBy === 'name'"
                class="sort-indicator"
                :class="sortDirection"
                aria-hidden="true"
              />
            </button>
            <button
              class="drugs__sort-button"
              :class="{ 'is-active': sortBy === 'rarity' }"
              type="button"
              :aria-pressed="sortBy === 'rarity'"
              :aria-sort="sortAriaState('rarity')"
              @click="setSort('rarity')"
            >
              {{ t('Rarity') }}
              <span
                v-if="sortBy === 'rarity'"
                class="sort-indicator"
                :class="sortDirection"
                aria-hidden="true"
              />
            </button>
          </div>
          <span class="drugs__head-cell drugs__head-cell--divided">{{ t('Owned') }}</span>
          <button
            class="drugs__head-cell drugs__head-cell--divided drugs__sort-button"
            :class="{ 'is-active': sortBy === 'price' }"
            type="button"
            :aria-pressed="sortBy === 'price'"
            :aria-sort="sortAriaState('price')"
            @click="setSort('price')"
          >
            {{ t('Price') }}
            <span
              v-if="sortBy === 'price'"
              class="sort-indicator"
              :class="sortDirection"
              aria-hidden="true"
            />
          </button>
          <span class="drugs__head-cell drugs__head-cell--divided">{{ t('Buy') }}</span>
          <span class="drugs__head-cell">{{ t('Sell') }}</span>
        </div>

        <div class="drugs__body">
          <DrugRow
            v-for="row in rows"
            :key="row.drug.id"
            :row="row"
            :max-buy="maxBuyFor(row.price)"
            :history="historyFor(row.drug.id)"
            :reset-signal="resetSignal"
            @buy="(id, qty) => trade('buy', id, qty)"
            @sell="(id, qty) => trade('sell', id, qty)"
          />
        </div>
      </div>
    </Panel>

    <StreetLog />
  </div>
</template>

<style lang="scss" scoped>
.market-scene {
  position: absolute;
  inset: 0;
  aspect-ratio: auto;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 36%;
}
.market-banner {
  position: relative;
  isolation: isolate;
  min-height: clamp(84px, 10cqw, 140px);
  padding-block: 10px;
  overflow: hidden;
  background: var(--print-grain), linear-gradient(0deg, #0304067d, transparent 30%, #0002);
  &::before {
    content: '';
    position: absolute;
    inset: 0 auto 0 -3%;
    width: 32%;
    background: url('../../assets/market/protagonist.webp') center 19% / cover no-repeat;
  }
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: radial-gradient(ellipse at 86% 54%, #e9a8623b, transparent 38%);
    opacity: 0.2;
  }
  :deep(.section-heading__titles) {
    position: relative;
    transform: rotate(-3deg);
    gap: 4px;
    &::before {
      content: '';
      position: absolute;
      inset: -16% -34%;
      mask: var(--brush);
      background: #08090a;
      z-index: -1;
    }
    &::after {
      content: '';
      position: absolute;
      bottom: -6%;
      right: -8%;
      width: 54%;
      height: 4%;
      background: var(--hot-gold);
      mask: var(--brush);
      transform: rotate(-3deg);
    }
  }
  :deep(.section-heading__title) {
    font: 800 clamp(32px, 5.6cqw, 78px)/0.98 var(--display);
    transform: skewX(-8deg);
    color: #ffefcf;
    padding: 0;
    letter-spacing: 0.025em;
    text-shadow:
      3px 3px #a53815,
      6px 6px #000;
  }
  :deep(.section-heading__subtitle) {
    color: #ffca66;
    font-size: clamp(13px, 1.55cqw, 20px);
    font-weight: 700;
    padding-bottom: 4px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .market-banner::after {
    animation: alley-light 9s ease-in-out infinite alternate;
  }
  .market-story {
    animation: market-headline 420ms ease-out both;
  }
  @keyframes alley-light {
    to {
      opacity: 0.8;
    }
  }
  @keyframes market-headline {
    from {
      opacity: 0.65;
      box-shadow: inset 4px 0 var(--gold-soft);
    }
  }
}
@container market (width < 620px) {
  .market-banner::before {
    width: 38%;
    left: -6%;
  }
  .market-banner :deep(.section-heading__titles) {
    left: 5cqw;
  }
}
.trade-note .section-action {
  flex: none;
}
.trade-note {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  color: #dfd9cf;
  position: relative;
  &::after {
    content: '';
    position: absolute;
    inset: auto 0 0;
    height: 3px;
    background: linear-gradient(90deg, var(--ember), #ffbf48a6 42%, transparent 86%);
    mask: var(--brush);
  }
  font-size: var(--fs-detail);
  line-height: 1.45;
  padding: 5px 12px;
  background: linear-gradient(105deg, #1b1b1e, #0d0d0d 68%);
  .section-action {
    font: 800 var(--fs-control)/1 var(--display);
    letter-spacing: 0.05em;
    color: #efe2ca;
    border-color: #938163;
    border-radius: 3px;
  }
}
.market-story {
  padding: 12px 16px;
  font-size: var(--fs-detail);
  line-height: 1.55;
  background: var(--bg-panel-2);
  color: var(--text);
  border-bottom: 1px solid var(--stroke-2);
}
.market-story strong {
  margin-right: 8px;
  color: var(--gold-soft);
}
.market-page {
  container: market / inline-size;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

:deep(.market-panel .panel__head) {
  padding: 0;
  border-bottom-color: rgba(255, 255, 255, 0.1);
}

.market-panel__location-icon {
  width: 13px;
  height: 13px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.3;
}

.drugs {
  --cols: 24px minmax(148px, 1fr) calc(54px + 6 * var(--desktop-step))
    calc(120px + 10 * var(--desktop-step))
    repeat(2, minmax(330px, calc(340px + 30 * var(--desktop-step))));
  margin: -18px;
}

.drugs__sort-bar {
  display: none;
}

.drugs__head {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: var(--cols);
  column-gap: 0;
  align-items: stretch;
  min-height: 38px;
  padding: 0 8px;
  font: 800 calc(16px + var(--desktop-step))/1 var(--display);
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--paper);
  text-shadow: 1px 2px #000;
  background:
    var(--print-grain),
    linear-gradient(180deg, rgba(255, 255, 255, 0.025) 0%, rgba(255, 255, 255, 0) 60%),
    var(--bg-inset);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.05),
    inset 0 -1px 0 rgba(0, 0, 0, 0.65),
    0 12px 22px -10px rgba(0, 0, 0, 0.95),
    0 5px 10px -4px rgba(0, 0, 0, 0.6);
}

.drugs__head::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(184, 137, 63, 0.25) 12%,
    rgba(184, 137, 63, 0.7) 50%,
    rgba(184, 137, 63, 0.25) 88%,
    transparent 100%
  );
  pointer-events: none;
}

.drugs__head::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  height: 10px;
  background: linear-gradient(180deg, rgba(184, 137, 63, 0.05), transparent);
  pointer-events: none;
}

.drugs__head-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 var(--sp-3);
}

.drugs__head-cell--product {
  padding: 3px 4px;
  gap: 4px;
  flex-wrap: wrap;
  align-content: center;
  letter-spacing: 0.025em;
}
.drugs__head-cell--product .drugs__sort-button {
  padding: 4px 5px;
  min-height: 20px;
  gap: 3px;
}

.drugs__head-cell--divided {
  border-left: 1px solid rgba(255, 255, 255, 0.04);
}

.drugs__sort-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 28px;
  padding: 5px 7px;
  font: inherit;
  font-size: inherit;
  font-weight: inherit;
  letter-spacing: inherit;
  line-height: 1;
  text-transform: uppercase;
  color: inherit;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 2px;
  cursor: pointer;
  transition:
    color var(--t-fast),
    background var(--t-fast),
    border-color var(--t-fast);
}

.drugs__head-cell.drugs__sort-button {
  width: 100%;
  min-height: 38px;
  border-radius: 0;
}

.drugs__sort-button:hover {
  color: var(--gold-soft);
  background: rgba(184, 137, 63, 0.06);
}

.drugs__sort-button.is-active {
  color: var(--gold-soft);
  background: rgba(184, 137, 63, 0.1);
  border-color: rgba(184, 137, 63, 0.18);
}

.drugs__sort-button:focus-visible {
  outline: 1px solid var(--gold);
  outline-offset: -2px;
}

.sort-indicator {
  width: 7px;
  height: 7px;
  border-top: 1.5px solid currentColor;
  border-left: 1.5px solid currentColor;
  transform: rotate(45deg) translateY(2px);
}

.sort-indicator.desc {
  transform: rotate(225deg) translateY(2px);
}

.drugs__body {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 6px;
  background: var(--bg-panel);
}

.empty {
  color: var(--muted-2);
  font-size: var(--fs-sm);
  text-align: center;
  padding: var(--sp-5) 0;
}

@container market (width < 1110px) {
  .drugs {
    --cols: 20px minmax(128px, 1fr) 48px 114px repeat(2, 290px);
  }
  .drugs__head {
    letter-spacing: 0.06em;
  }
}
@container market (width < 920px) {
  .drugs__sort-bar {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 10px 12px;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.018), transparent), #080909;
    border-bottom: 1px solid var(--stroke);
  }

  .drugs__sort-label {
    margin-right: 4px;
    color: var(--muted-2);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
  }

  .drugs__sort-button {
    min-height: 28px;
    padding: 5px 8px;
    color: var(--muted);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .drugs__head,
  .drugs__head::before,
  .drugs__head::after {
    display: none;
  }
}

@media (max-width: 520px) {
  .drugs__sort-bar {
    gap: 2px;
    padding-inline: 8px;
  }

  .drugs__sort-label {
    display: none;
  }

  .drugs__sort-button {
    flex: 1;
    padding-inline: 5px;
  }
}
.purchase-warning {
  display: grid;
  gap: 10px;
  padding: 20px;
  font-size: var(--fs-sm);
}
</style>
