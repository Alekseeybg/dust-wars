<script setup lang="ts">
import { t, plural } from 'src/presentation/i18n';

import { computed, onScopeDispose, ref, useTemplateRef, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useGameStore } from 'stores/game';
import type { DrugId } from 'types';
import { tradeQuote } from 'domain/pricing';
import { compareCargoSale } from 'domain/cargo';
import { money } from 'src/presentation/format';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';
import { getCity } from 'data/cities';
import DayBadge from './DayBadge.vue';
import CargoCapacity from './cargo/CargoCapacity.vue';
import CargoLabel from './cargo/CargoLabel.vue';
import CargoEmpty from './cargo/CargoEmpty.vue';

const outcomes = {
  big: { profit: 'Big profit', loss: 'Big loss' },
  moderate: { profit: 'Moderate profit', loss: 'Moderate loss' },
  small: { profit: 'Small profit', loss: 'Small loss' },
};
function comparisonLabel(comparison: ReturnType<typeof compareCargoSale>) {
  if (comparison.direction === 'even') return t('Break even');
  return t(outcomes[comparison.level][comparison.direction]);
}

const show = defineModel<boolean>({ required: true });
const props = defineProps<{ focusDrugId?: DrugId | null }>();
const game = useGameStore();
const { cargoGroups: groups, cargoUsed: used, capacity, market } = storeToRefs(game);
const inspected = ref(new Set<DrugId>());
const allChecked = computed(() => groups.value.every((group) => inspected.value.has(group.id)));
const detailsByProduct = computed(() =>
  groups.value.map((group) => ({
    group,
    comparison:
      market.value && inspected.value.has(group.id)
        ? compareCargoSale(group, tradeQuote(game, group.id, 'sell', group.total).total)
        : null,
  })),
);

function toggleAll() {
  inspected.value = new Set(allChecked.value ? [] : groups.value.map((group) => group.id));
}

function toggleProduct(id: DrugId) {
  if (inspected.value.has(id)) inspected.value.delete(id);
  else inspected.value.add(id);
}

const dialog = useTemplateRef<InstanceType<typeof BaseDialog>>('dialog');
const details = useTemplateRef<HTMLElement>('details');
const sweepDrugId = ref<DrugId | null>(null);
let sweepObserver: IntersectionObserver | undefined;

function stopObservingSweep() {
  sweepObserver?.disconnect();
  sweepObserver = undefined;
}

watch(show, (visible) => {
  if (visible) inspected.value = new Set(props.focusDrugId ? [props.focusDrugId] : []);
  if (!visible) {
    stopObservingSweep();
    sweepDrugId.value = null;
  }
});
onScopeDispose(stopObservingSweep);

// Position the selected drug after the dialog's opening transition.
function focusDrug() {
  const drugId = props.focusDrugId;
  if (!drugId) return;

  const selector = `[data-drug-id="${drugId}"]`;
  const heading = details.value?.querySelector<HTMLElement>(`${selector} .group__head`);
  const scrollBody = details.value?.parentElement;
  const summaryHeight =
    details.value?.querySelector('.cargo-details__summary')?.getBoundingClientRect().height ?? 0;
  stopObservingSweep();

  // Start the light sweep once the heading is visible below the sticky capacity summary.
  if (heading && scrollBody && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sweepObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry?.intersectionRatio === 1 && show.value) {
          sweepDrugId.value = drugId;
          stopObservingSweep();
        }
      },
      { root: scrollBody, rootMargin: `-${summaryHeight}px 0px 0px 0px`, threshold: 1 },
    );
    sweepObserver.observe(heading);
  }

  dialog.value?.scrollTo(selector);
}
</script>

<template>
  <BaseDialog
    ref="dialog"
    v-model="show"
    :title="t('Cargo Hold')"
    variant="cargo"
    @show="focusDrug"
  >
    <template #header="{ titleId }">
      <SectionHeading
        :title-id="titleId"
        :title="t('Cargo Hold')"
        :subtitle="t('Purchase details')"
      >
        <template #action>
          <button
            class="section-action section-action--icon"
            type="button"
            :aria-label="t('Close Cargo Hold')"
            @click="show = false"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
          </button>
        </template>
      </SectionHeading>
    </template>

    <div ref="details" class="cargo-details">
      <div class="cargo-details__summary">
        <CargoCapacity :used="used" :capacity="capacity" />
        <button
          v-if="market && groups.length"
          type="button"
          class="section-action check-all"
          @click="toggleAll"
        >
          {{ allChecked ? t('Hide all') : t('Check all') }}
        </button>
      </div>
      <div class="cargo-details__groups">
        <CargoEmpty v-if="!groups.length" />

        <section
          v-for="{ group, comparison } in detailsByProduct"
          :key="group.id"
          class="group"
          :class="{
            'group--selected': !!comparison,
            'group--sweep': group.id === sweepDrugId,
          }"
          :data-drug-id="group.id"
          @animationend.self="sweepDrugId = null"
        >
          <header class="group__head">
            <div class="group__identity">
              <h3 class="group__name"><CargoLabel :name="group.name" :swatch="group.swatch" /></h3>
              <span class="group__meta"
                >{{ group.lots.length }}
                {{ plural(group.lots.length, 'purchase', 'purchases') }}</span
              >
            </div>
            <dl class="group__summary">
              <div class="group__metric">
                <dt>{{ t('Quantity') }}</dt>
                <dd class="group__value group__total mono">
                  {{ group.total }}<span>{{ t('g') }}</span>
                </dd>
              </div>
              <div class="group__metric">
                <dt>{{ t('Cost') }}</dt>
                <dd class="group__value group__cost">
                  <strong class="mono">{{ money(group.totalCost) }}</strong>
                </dd>
              </div>
            </dl>
          </header>

          <button
            v-if="market"
            type="button"
            class="market-check"
            :aria-expanded="!!comparison"
            @click="toggleProduct(group.id)"
          >
            <template v-if="comparison">
              <span
                >{{ t('Sell all for') }} <b class="mono">{{ money(comparison.proceeds) }}</b></span
              >
              <span class="market-check__result" :data-outcome="comparison.direction">
                {{ t('Full sale ·') }} {{ comparisonLabel(comparison) }}
              </span>
            </template>
            <span v-else>{{ t('Check market') }}</span>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2 4l4 4 4-4" stroke="currentColor" fill="none" stroke-width="1.5" />
            </svg>
          </button>

          <ul class="lots" :aria-label="t('{name} purchase lots', { name: t(group.name) })">
            <li v-for="(lot, i) in group.lots" :key="i" class="lot">
              <DayBadge :day="lot.day" size="regular" />
              <span class="lot__origin">{{
                lot.cityId ? t(getCity(lot.cityId).name) : t('Unknown location')
              }}</span>
              <span class="lot__price">
                <span class="lot__context">{{ t('at') }} </span
                ><span class="mono">{{ money(lot.price) }}</span
                ><span class="lot__unit">{{ t('/g') }}</span>
              </span>
              <span class="lot__quantity">
                <strong class="mono">{{ lot.qty }}</strong
                ><span class="lot__unit">{{ t('g') }}</span>
              </span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </BaseDialog>
</template>

<style lang="scss" scoped>
.check-all {
  min-width: 100px;
  padding-inline: 16px;
  font: 800 var(--fs-base)/1 var(--display);
  letter-spacing: 0.025em;
  color: #17120a;
  border: none;
  isolation: isolate;
  position: relative;
  background: transparent;
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: linear-gradient(110deg, #e59e33, #ffcf6a);
    mask: var(--brush);
  }
  &:hover:not(:disabled) {
    background: transparent;
    color: #000;
    filter: brightness(1.13);
  }
}
.cargo-details :deep(.cargo-capacity__label),
.group__metric dt {
  color: #e1d6c1;
  font: 800 var(--fs-control)/1.15 var(--display);
  letter-spacing: 0.055em;
  text-transform: uppercase;
}
.cargo-details :deep(.cargo-capacity__track) {
  height: 10px;
  border-radius: 0;
  transform: skewX(-14deg);
  background: #272727;
  mask-image: repeating-linear-gradient(
    90deg,
    black 0 calc(5% - 2px),
    transparent calc(5% - 2px) 5%
  );
}
.cargo-details :deep(.cargo-capacity__foot) {
  font-size: var(--fs-note);
  color: #beb7ab;
}
.group__name :deep(.cargo-label) {
  font: 800 var(--fs-lg)/1.15 var(--display);
  color: #ffedcc;
}
.group__name :deep(.cargo-label__swatch) {
  height: 25px;
  transform: skewX(-7deg);
  mask: var(--brush);
}
.cargo-details__summary {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 12px 16px;
  background: #0b0b0d;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.cargo-details__groups {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
}
.group {
  position: relative;
  isolation: isolate;
  flex-shrink: 0;
  overflow: hidden;
  background: #111113;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 3px;
  scroll-margin-top: 128px;
}
.group--selected {
  border-color: #b69354aa;
}

.group--sweep::after {
  position: absolute;
  inset: -25% auto -25% -40%;
  z-index: 1;
  width: 35%;
  content: '';
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.12), transparent);
  pointer-events: none;
  animation: cargo-section-sweep 650ms cubic-bezier(0.2, 0.6, 0.2, 1) both;
}

@keyframes cargo-section-sweep {
  from {
    opacity: 0;
    transform: translateX(0) skewX(-18deg);
  }
  15%,
  80% {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translateX(430%) skewX(-18deg);
  }
}
.group__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background:
    linear-gradient(112deg, transparent, #151515 40%),
    radial-gradient(#ffe3ac17 0.8px, transparent 1px) 0 0/4px 4px,
    #171717;
}

@media (prefers-reduced-motion: reduce) {
  .group--sweep::after {
    animation: none;
  }
}
.group__identity {
  display: flex;
  flex: 1 1 100px;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.group__name {
  margin: 0;
  font: inherit;
}
.group__meta {
  padding-left: 18px;
  color: #a6a6ad;
  font-size: var(--fs-detail);
  line-height: 1.4;
}
.group__value {
  margin: 0;
  color: #efb34f;
  font-size: var(--fs-md);
  font-weight: 600;
  line-height: 1.3;
  overflow-wrap: anywhere;
}
.group__total span {
  margin-left: 4px;
  color: #a6a6ad;
  font-size: var(--fs-control);
  font-weight: 400;
}
.group__summary {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  min-width: 0;
  margin: 0 0 0 auto;
  padding: 9px 12px;
  background: #0c0c0e;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 3px;
}
.group__metric {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.group__metric + .group__metric {
  margin-left: 14px;
  padding-left: 14px;
  border-left: 1px solid rgba(255, 255, 255, 0.09);
}
.group__cost strong {
  font-size: inherit;
  font-weight: inherit;
}
.market-check {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  width: 100%;
  padding: 9px 14px;
  border: 0;
  border-top: 1px solid var(--stroke);
  background: var(--bg-panel);
  color: var(--muted);
  font: 600 var(--fs-detail)/1.5 var(--sans);
  &:not([aria-expanded='true']) {
    color: #f2c573;
  }
  cursor: pointer;
}
.market-check:hover {
  background: #191919;
  color: var(--text);
}
.market-check:focus-visible {
  outline: 2px solid var(--gold-soft);
  outline-offset: -2px;
}
.market-check svg {
  margin-left: auto;
}
.market-check[aria-expanded='true'] svg {
  transform: rotate(180deg);
  margin-left: 0;
}
.market-check b {
  color: var(--text);
}
.market-check__result {
  margin-left: auto;
}
.market-check__result[data-outcome='profit'] {
  color: var(--forest-soft);
}
.market-check__result[data-outcome='loss'] {
  color: var(--wine-soft);
}
.lots {
  margin: 0 14px;
  padding: 4px 0;
  list-style: none;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}
.lot {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto 4ch;
  align-items: center;
  gap: 14px;
  min-height: 54px;
  padding: 12px 0;
  color: #e5e1d9;
  font-size: var(--fs-base);
  line-height: 1.4;
}
.lot + .lot {
  border-top: 1px solid rgba(255, 255, 255, 0.045);
}
.lot__origin {
  font-size: var(--fs-control);
  overflow-wrap: anywhere;
}
.lot__price {
  color: #efb34f;
  overflow-wrap: anywhere;
}
.lot__context {
  margin-right: 0.3em;
}
.lot__context,
.lot__unit {
  color: #a6a6ad;
  font-size: var(--fs-control);
}
.lot__quantity {
  text-align: right;
}
.lot__quantity strong {
  font-weight: 500;
}
.lot__quantity .lot__unit {
  margin-left: 3px;
}
@container dialog (max-width: 400px) {
  .cargo-details__summary {
    grid-template-columns: 1fr;
    gap: 6px;
  }
  .check-all {
    justify-self: center;
  }
  .group__metric + .group__metric {
    margin-left: 4px;
    padding-left: 8px;
  }
  .group {
    scroll-margin-top: 144px;
  }
}
@container dialog (max-width: 520px) {
  .market-check[aria-expanded='true'] {
    display: grid;
    grid-template-columns: 1fr auto;
    text-align: left;
  }
  .market-check__result {
    grid-column: 1;
    margin-left: 0;
  }
  .market-check svg {
    grid-column: 2;
    grid-row: 1 / 3;
  }
  .cargo-details__summary {
    padding-inline: 12px;
  }
  .cargo-details__groups {
    padding: 12px;
  }
  .group__summary {
    width: 100%;
    grid-template-columns: 1fr 1fr;
  }
  .group__head {
    padding: 12px;
  }
  .lots {
    margin-inline: 12px;
  }
  .lot {
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 2px 10px;
  }
  .lot > :first-child,
  .lot__quantity {
    grid-row: 1 / 3;
  }
  .lot__quantity {
    grid-column: 3;
  }
  .lot__origin,
  .lot__price {
    grid-column: 2;
  }
}
</style>
