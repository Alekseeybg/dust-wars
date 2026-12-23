<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { vDragScroll } from './dragScroll';
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useGameStore } from 'stores/game';
import type { DrugId } from 'types';
import Panel from './Panel.vue';
import SectionHeading from './SectionHeading.vue';
import CargoDialog from './CargoDialog.vue';
import CargoCapacity from './cargo/CargoCapacity.vue';
import CargoLabel from './cargo/CargoLabel.vue';
import CargoEmpty from './cargo/CargoEmpty.vue';
import { vFeedback } from 'src/presentation/feedback';

const { cargoGroups: items, cargoUsed: used, capacity } = storeToRefs(useGameStore());
const showDialog = ref(false);
const dialogFocusId = ref<DrugId | null>(null);

function openDialog(drugId: DrugId | null = null) {
  if (items.value.length === 0) return;
  dialogFocusId.value = drugId;
  showDialog.value = true;
}
</script>

<template>
  <Panel class="cargo-hold" data-tutorial-target="cargo" :title="t('Cargo Hold')" variant="sidebar">
    <template #header>
      <SectionHeading illustration="bag" :title="t('Cargo Hold')" :subtitle="t('Inventory')" />
    </template>

    <CargoCapacity :used="used" :capacity="capacity" />

    <TransitionGroup
      v-if="items.length"
      v-drag-scroll
      tag="ul"
      name="inventory-item"
      appear
      class="cargo dust-scroll dust-scroll--neutral"
    >
      <li v-for="item in items" :key="item.id">
        <button
          class="cargo__row"
          type="button"
          :aria-label="
            t('View {name} purchase details, {total} grams', {
              name: t(item.name),
              total: item.total,
            })
          "
          @click="openDialog(item.id)"
        >
          <CargoLabel :name="item.name" :swatch="item.swatch" />
          <span v-feedback.gold="item.total" class="cargo__qty mono"
            >{{ item.total }}<span class="cargo__unit">{{ t('g') }}</span></span
          >
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
        </button>
      </li>
    </TransitionGroup>
    <CargoEmpty v-else />

    <button
      v-if="items.length"
      class="section-action cargo-hold__details"
      type="button"
      @click="openDialog()"
    >
      {{ t('View details') }}
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3H3v10h10v-3M9 3h4v4M7 9l6-6" /></svg>
    </button>

    <CargoDialog v-model="showDialog" :focus-drug-id="dialogFocusId" />
  </Panel>
</template>

<style lang="scss" scoped>
.cargo {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 282px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
}
.cargo__row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 44px;
  padding: 9px 11px;
  text-align: left;
  font-family: var(--sans);
  background: linear-gradient(112deg, #1d1d1f 0 12%, #131315 12%);
  border: 0;
  border-radius: 2px;
  cursor: pointer;
  transition: background var(--t-fast);
}
.cargo__row :deep(.cargo-label) {
  flex: 1;
}
.cargo__row:hover {
  background: #19191c;
}
.cargo__row:focus-visible {
  outline: 2px solid #a6a6ad;
  outline-offset: -2px;
}
.cargo__qty {
  color: #efb34f;
  font-size: var(--fs-sm);
  font-weight: 600;
  white-space: nowrap;
}
.cargo__unit {
  margin-left: 3px;
  color: #929299;
  font-size: var(--fs-caption);
  font-weight: 400;
}
.cargo__row svg {
  flex: 0 0 12px;
  width: 12px;
  height: 12px;
  fill: none;
  stroke: #929299;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.3;
}
.cargo-hold__details {
  width: 100%;
  min-height: 38px;
  margin-top: 14px;
  font-size: var(--fs-caption);
}
@media (prefers-reduced-motion: reduce) {
  .cargo__row {
    transition: none;
  }
}
</style>
