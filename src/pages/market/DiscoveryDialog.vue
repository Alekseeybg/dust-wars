<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { computed } from 'vue';
import BaseDialog from 'components/BaseDialog.vue';
import { CITIES, getCity } from 'data/cities';
import { ENCOUNTERS } from 'data/encounters';
import { typicalDemand } from 'domain/markets';
import { headline } from 'src/presentation/markets';
import { useGameStore } from 'stores/game';
import type { Discovery } from 'stores/game';
import { distance, money } from 'src/presentation/format';
import DestinationArt from 'components/DestinationArt.vue';

defineProps<{ trip: Discovery }>();
const game = useGameStore();
const event = computed(() => game.districts[game.cityId].event);
const demand = computed(() =>
  typicalDemand(game.city)
    .map((d) => t(d.name))
    .join(', '),
);
</script>

<template>
  <BaseDialog
    :model-value="true"
    variant="discovery"
    tone="reward"
    :title="t(game.city.name)"
    @update:model-value="game.dismissDiscovery()"
  >
    <template #header="{ titleId }">
      <div class="hero">
        <DestinationArt class="skyline" :city="game.cityId" />
        <button
          type="button"
          class="dust-dialog__close"
          :aria-label="t('Close travel summary')"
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
          {{ t('Neighborhood unlocked') }}
        </div>
        <h2 :id="titleId">{{ t(game.city.name) }}</h2>
        <p>
          {{
            t('Day {day} · {miles} mi from {city}', {
              day: game.day,
              miles: distance(trip.miles),
              city: t(getCity(trip.origin).name),
            })
          }}
        </p>
      </div>
    </template>
    <div class="report">
      <div class="progress">
        <strong>{{
          game.visitedCities.length === CITIES.length
            ? t('City fully explored')
            : t('City explored')
        }}</strong>
        <span class="meter" aria-hidden="true"
          ><i
            v-for="n in CITIES.length"
            :key="n"
            :class="{ filled: n <= game.visitedCities.length }"
        /></span>
        <b class="mono">{{ game.visitedCities.length }} / {{ CITIES.length }}</b>
      </div>
      <dl class="event-stats">
        <div>
          <dt>{{ t('Travel time') }}</dt>
          <dd>{{ t('1 day') }}</dd>
        </div>
        <div>
          <dt>{{ t('Fare') }}</dt>
          <dd>&minus;{{ money(trip.fare) }}</dd>
        </div>
        <div>
          <dt>{{ t('Debt interest') }}</dt>
          <dd>{{ trip.interest ? '+' : '' }}{{ money(trip.interest) }}</dd>
        </div>
      </dl>
      <div v-if="trip.encounter" class="entry">
        <h3>{{ t(ENCOUNTERS[trip.encounter.id].title) }}</h3>
        <p>{{ trip.encounter.message }}</p>
      </div>
      <div class="entry">
        <h3>{{ t('Market outlook unlocked') }}</h3>
        <p>{{ t('Local prices saved to the travel map.') }}</p>
        <p v-if="demand">
          {{ t('Typical demand ·') }} <strong>{{ demand }}</strong>
        </p>
        <p v-if="event">{{ headline(event) }}</p>
      </div>
      <div class="entry" v-if="trip.routes.length">
        <h3>{{ t('Now accessible') }}</h3>
        <div class="routes">
          <span v-for="id in trip.routes" :key="id">&rarr; {{ t(getCity(id).name) }}</span>
        </div>
      </div>
      <p v-if="game.finalDay" class="warning">
        {{ t('Final day. Clear your debt before ending the day.') }}
      </p>
      <button
        class="section-action section-action--block section-action--accent"
        type="button"
        @click="game.dismissDiscovery()"
      >
        {{ t('Enter market') }}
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
  top: 0;
}
.hero::after {
  content: '';
  background:
    var(--print-grain),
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
  font: 800 var(--fs-value)/1.2 var(--display);
  text-transform: uppercase;
  letter-spacing: 0.035em;
  color: #ffac5c;
  margin: 0;
}
h2 {
  margin: 5px 0;
  font: 800 clamp(30px, 7vw, 44px)/1.1 var(--display);
  transform: skew(-8deg);
  text-transform: uppercase;
  color: var(--paper);
  text-shadow: var(--ink-shadow);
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
.progress b {
  white-space: nowrap;
}
@container event (max-width: 325px) {
  .progress {
    flex-wrap: wrap;
    justify-content: space-between;
  }
  .progress .meter {
    order: 1;
    flex-basis: 100%;
  }
}
.meter {
  display: flex;
  flex: 1;
  min-width: 65px;
  gap: 3px;
}
.meter i {
  flex: 1;
  height: 9px;
  transform: skew(-14deg);
  background: #393939;
  border-radius: 2px;
}
.meter .filled {
  background: linear-gradient(110deg, var(--ember), #ffcb62);
}
dl.event-stats {
  margin-top: 16px;
}
dd {
  font-family: var(--mono);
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
  color: var(--paper);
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
    padding-right: 48px;
  }
  h2 {
    font-size: 24px;
  }
}
</style>
