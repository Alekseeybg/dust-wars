<script setup lang="ts">
import { computed } from 'vue';
import BaseDialog from 'components/BaseDialog.vue';
import { CITIES, getCity } from 'data/cities';
import { ENCOUNTERS } from 'data/encounters';
import { typicalDemand, headline } from 'domain/markets';
import { useGameStore } from 'stores/game';
import type { GameState } from 'types';
import { money } from 'utils/format';
import { districts } from '../map/districts';

defineProps<{ trip: NonNullable<GameState['discovery']> }>();
const game = useGameStore();
const event = computed(() => game.districts[game.cityId].event);
const demand = computed(() =>
  typicalDemand(game.city)
    .map((d) => d.name)
    .join(', '),
);
</script>

<template>
  <BaseDialog
    :model-value="true"
    variant="discovery"
    :title="game.city.name"
    @update:model-value="game.dismissDiscovery()"
  >
    <template #header="{ titleId }">
      <div class="hero">
        <div class="skyline" :style="{ backgroundPosition: districts[game.cityId].skyline }" />
        <button
          type="button"
          class="dust-dialog__close"
          aria-label="Close travel summary"
          @click="game.dismissDiscovery()"
        >
          &times;
        </button>
        <div class="eyebrow">
          <svg
            width="15"
            height="15"
            viewBox="0 0 16 16"
            stroke="currentColor"
            stroke-width="1.5"
            fill="none"
            aria-hidden="true"
          >
            <rect x="2.5" y="7" width="10" height="7.5" rx="1.5" />
            <path d="M5 7V4a3 3 0 0 1 6 0M7.5 10v2" />
          </svg>
          Neighborhood unlocked
        </div>
        <h2 :id="titleId">{{ game.city.name }}</h2>
        <p>Day {{ game.day }} &middot; {{ trip.miles }} mi from {{ getCity(trip.origin).name }}</p>
      </div>
    </template>
    <div class="report">
      <div class="progress">
        <strong>{{
          game.visitedCities.length === CITIES.length ? 'City fully explored' : 'City explored'
        }}</strong>
        <span class="meter" aria-hidden="true"
          ><i
            v-for="n in CITIES.length"
            :key="n"
            :class="{ filled: n <= game.visitedCities.length }"
        /></span>
        <b class="mono">{{ game.visitedCities.length }} / {{ CITIES.length }}</b>
      </div>
      <dl>
        <div>
          <dt>Travel time</dt>
          <dd>1 day</dd>
        </div>
        <div>
          <dt>Fare</dt>
          <dd>&minus;{{ money(trip.fare) }}</dd>
        </div>
        <div>
          <dt>Debt interest</dt>
          <dd>{{ trip.interest ? '+' : '' }}{{ money(trip.interest) }}</dd>
        </div>
      </dl>
      <div v-if="trip.encounter" class="entry">
        <h3>{{ ENCOUNTERS[trip.encounter.id].title }}</h3>
        <p>{{ trip.encounter.message }}</p>
      </div>
      <div class="entry">
        <h3>Market outlook unlocked</h3>
        <p>Local prices saved to the travel map.</p>
        <p v-if="demand">
          Typical demand &middot; <strong>{{ demand }}</strong>
        </p>
        <p v-if="event">{{ headline(event) }}</p>
      </div>
      <div class="entry" v-if="trip.routes.length">
        <h3>Now accessible</h3>
        <div class="routes">
          <span v-for="id in trip.routes" :key="id">&rarr; {{ getCity(id).name }}</span>
        </div>
      </div>
      <p v-if="game.finalDay" class="warning">Final day. Clear your debt before ending the day.</p>
      <button
        class="section-action section-action--block section-action--accent"
        type="button"
        @click="game.dismissDiscovery()"
      >
        Enter market
      </button>
    </div>
  </BaseDialog>
</template>

<style scoped lang="scss">
.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: 100%;
  padding: clamp(44px, 10vh, 96px) 22px 17px;
  background: #111;
}
.skyline,
.hero::after {
  position: absolute;
  inset: 0;
  z-index: -1;
}
.skyline {
  inset: auto 0;
  top: 50%;
  transform: translateY(-50%);
  aspect-ratio: 1.5;
  background: url('../../assets/skylines.png') no-repeat;
  background-size: 300% 300%;
}
.hero::after {
  content: '';
  background:
    linear-gradient(0deg, #101010 0%, rgba(0, 0, 0, 0.68) 40%, transparent 100%),
    linear-gradient(90deg, rgba(0, 0, 0, 0.48), transparent);
}
.dust-dialog__close {
  position: absolute;
  right: 10px;
  top: 10px;
  background: rgba(10, 10, 10, 0.8);
  border-color: var(--stroke);
}
.eyebrow,
.progress,
.routes {
  display: flex;
  align-items: center;
  gap: 8px;
}
.eyebrow,
h3 {
  font-size: var(--fs-label);
  text-transform: uppercase;
  letter-spacing: 0.13em;
  font-weight: 700;
  color: var(--gold-soft);
  line-height: 1.45;
  margin: 0;
}
h2 {
  margin: 5px 0;
  font-size: 32px;
  font-weight: 750;
  line-height: 1.1;
  letter-spacing: -0.02em;
  color: white;
}
p {
  margin: 0;
  color: #ccc;
  font-size: var(--fs-control);
  line-height: 1.5;
}
.report {
  padding: 16px 22px 20px;
}
.progress {
  font-size: var(--fs-detail);
  gap: 14px;
}
.progress b,
.warning {
  color: var(--gold-soft);
}
.meter {
  display: flex;
  flex: 1;
  gap: 3px;
}
.meter i {
  flex: 1;
  height: 5px;
  background: #393939;
  border-radius: 2px;
}
.meter .filled {
  background: var(--gold-soft);
}
dl {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin: 16px 0 0;
  padding: 12px 0;
  border-radius: 8px;
  background: #191919;
  border: 1px solid var(--stroke);
  text-align: center;
}
dl div + div {
  border-left: 1px solid var(--stroke);
}
dt {
  font-size: var(--fs-note);
  color: var(--muted);
}
dd {
  margin: 3px 0 0;
  font: 600 var(--fs-sm) var(--mono);
}
.entry {
  padding: 15px 0;
}
.entry + .entry {
  border-top: 1px solid var(--stroke);
}
h3 {
  margin-bottom: 5px;
}
.routes {
  flex-wrap: wrap;
}
.routes span {
  font-weight: 600;
  font-size: var(--fs-control);
}
.report button {
  margin-top: 4px;
  min-height: 40px;
}
@media (max-width: 400px) {
  .report {
    padding: 14px;
  }
  .hero {
    padding-inline: 14px;
  }
  .progress {
    gap: 8px;
  }
}
@media (max-height: 500px) {
  .hero {
    padding-block: 12px;
  }
  h2 {
    font-size: 24px;
  }
}
</style>
