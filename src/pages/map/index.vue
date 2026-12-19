<script setup lang="ts">
import { failureText } from 'src/presentation/errors';
import { t } from 'src/presentation/i18n';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { notify } from 'src/presentation/notify';
import Panel from 'components/Panel.vue';
import SectionHeading from 'components/SectionHeading.vue';
import { useGameStore } from 'stores/game';
import { getCity } from 'data/cities';
import { typicalDemand } from 'domain/markets';
import { encounterChance } from 'domain/encounters';
import { isFinalDay } from 'domain/debt';
import { distance, money } from 'src/presentation/format';
import { discoveryStatus, planTravel, revealedByVisit } from 'domain/travel';
import DestinationArt from 'components/DestinationArt.vue';
import MarketMemory from './MarketMemory.vue';
import TravelProgress from './TravelProgress.vue';
import TravelMap from './TravelMap.vue';

const game = useGameStore();
const router = useRouter();
const selected = ref(
  game.city.links.find((id) => !game.visitedCities.includes(id)) ??
    game.city.links[0] ??
    game.cityId,
);
const destination = computed(() => getCity(selected.value));

const trip = computed(() => planTravel(game, selected.value));
const arrivalChance = computed(() =>
  isFinalDay({ day: trip.value.arrival, debt: game.debt, rules: game.rules })
    ? 0
    : encounterChance(selected.value, game.heat),
);
const newRoutes = computed(() =>
  revealedByVisit(game.visitedCities, selected.value).map((id) => t(getCity(id).name)),
);
const neighbors = computed(() => {
  const links = destination.value.links;
  const accessible = links.filter((id) => discoveryStatus(game.visitedCities, id) === 'accessible');
  const choices = accessible.length ? accessible : links;
  return {
    reachable: accessible.length > 0,
    names: choices.map((id) => t(getCity(id).name)).join(t(' or ')),
  };
});
const demand = computed(() => typicalDemand(destination.value));
const travelling = ref(false);

function travel() {
  if (travelling.value || !trip.value.ok || game.requestCollection()) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finishTravel();
    return;
  }
  travelling.value = true;
}

function finishTravel() {
  travelling.value = false;
  const result = game.travel(selected.value);
  if (!result.ok) return;
  if (!result.arrivalEvent.firstVisit) {
    notify({
      type: game.finalDay ? 'warning' : 'arrival',
      message: t('Arrived in {city} · Day {day}', { city: t(game.city.name), day: game.day }),
      caption: game.finalDay ? t('Final day. Clear your debt before ending the day.') : '',
    });
  }
  void router.push('/market');
}
</script>
<template>
  <TravelProgress
    v-if="travelling"
    :origin="t(game.city.name)"
    :destination="t(destination.name)"
    :discovery="trip.status === 'accessible' ? selected : undefined"
    @complete="finishTravel"
  />
  <div class="travel">
    <Panel :title="t('Travel')" variant="sidebar">
      <template #header
        ><SectionHeading
          class="section-heading--ink"
          :title="t('Travel')"
          :subtitle="t('New York City')"
          ><template #subtitle-icon
            ><svg
              width="13"
              height="13"
              viewBox="0 0 16 16"
              stroke="currentColor"
              fill="none"
              aria-hidden="true"
            >
              <path d="M8 15S3 9 3 6a5 5 0 1 1 10 0c0 3-5 9-5 9Z" />
              <circle cx="8" cy="6" r="2" /></svg></template></SectionHeading
      ></template>
      <TravelMap
        :visited="game.visitedCities"
        :origin="game.city"
        :destination="destination"
        @select="selected = $event"
      />
    </Panel>
    <Panel :title="t('Destination')" variant="sidebar" class="destination">
      <template #header
        ><SectionHeading
          class="section-heading--ink"
          :title="t('Destination')"
          :subtitle="t(trip.status)"
      /></template>
      <DestinationArt
        class="skyline"
        :class="{ locked: trip.status === 'locked' }"
        :city="selected"
      />
      <div class="details" :class="{ known: trip.status === 'unlocked' }" aria-live="polite">
        <h3>{{ t(destination.name) }}</h3>
        <p v-if="selected !== game.cityId">{{ t(game.city.name) }} → {{ t(destination.name) }}</p>
        <dl v-if="trip.status !== 'locked' && selected !== game.cityId && !game.finalDay">
          <div>
            <dt>{{ t('Distance') }}</dt>
            <dd>{{ distance(trip.miles) }} {{ t('mi') }}</dd>
          </div>
          <div>
            <dt>{{ t('Travel time') }}</dt>
            <dd>{{ t('1 day') }}</dd>
          </div>
          <div>
            <dt>{{ t('Fare') }}</dt>
            <dd class="fare mono">{{ money(trip.fare) }}</dd>
          </div>
          <div>
            <dt>{{ t('Arrival') }}</dt>
            <dd>{{ t('Day') }} {{ trip.arrival }}</dd>
          </div>
          <div>
            <dt>{{ t('Encounter chance') }}</dt>
            <dd>{{ arrivalChance }}%</dd>
          </div>
          <div v-if="game.nextInterest">
            <dt>{{ t('Debt interest') }}</dt>
            <dd class="mono">+{{ money(game.nextInterest) }}</dd>
          </div>
        </dl>
        <p v-if="game.weekly?.daysLeft === 1 && game.weekly.remaining && trip.ok" class="notice">
          {{
            t('Loan shark collects {amount} on arrival. Cash after fare {cash}.', {
              amount: money(game.weekly.remaining),
              cash: money(game.cash - trip.fare),
            })
          }}
        </p>
        <p v-if="trip.reason" class="notice">{{ failureText(trip.reason) }}</p>
        <div v-if="trip.status === 'locked'" class="info">
          <h4>{{ neighbors.reachable ? t('Visit first') : t('Connected districts') }}</h4>
          <p>{{ neighbors.names }}</p>
        </div>
        <div v-else-if="trip.status === 'accessible'" class="info">
          <h4>{{ t('First visit') }}</h4>
          <p>{{ t('Records local prices and unlocks market insights.') }}</p>
          <p v-if="newRoutes.length">
            {{ t('Opens travel to {routes}.', { routes: newRoutes.join(', ') }) }}
          </p>
        </div>
        <button
          v-if="game.finalDay || selected === game.cityId"
          type="button"
          class="go"
          @click="router.push('/market')"
        >
          {{ t('Return to Market') }}
        </button>
        <button v-else type="button" class="go" :disabled="travelling || !trip.ok" @click="travel">
          {{
            trip.status === 'locked'
              ? t('Destination locked')
              : t('Travel to {city} →', { city: t(destination.name) })
          }}
        </button>
        <template v-if="trip.status === 'unlocked'">
          <MarketMemory :city-id="selected" />
          <div class="goods">
            <strong>{{ t('Typical demand') }}</strong>
            <span v-for="drug in demand" :key="drug.id">{{ t(drug.name) }}</span>
          </div>
        </template>
      </div>
    </Panel>
  </div>
</template>
<style scoped lang="scss">
@use '../../css/components/ink-frame';

.travel {
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(300px, 26vw, 380px + 20 * var(--desktop-step));
  gap: 16px;
  align-items: start;
  color: #eeeae2;
}
.travel > .panel {
  position: relative;
  @include ink-frame.frame;
  background: linear-gradient(115deg, #151720, #0d0d10 55%);
}
.travel :deep(.panel__body) {
  padding: 0;
}
.destination {
  align-self: stretch;
  display: flex;
  flex-direction: column;
}
.destination :deep(.panel__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.skyline.locked {
  filter: grayscale(1) brightness(0.55);
}
.info {
  margin-bottom: 20px;
  font-size: var(--fs-control);
}
.destination :deep(.section-heading__subtitle) {
  text-transform: capitalize;
}
.skyline {
  mask-image: linear-gradient(black 68%, transparent);
}
.details {
  padding: 0 22px 20px;
  display: flex;
  flex-direction: column;
  flex: 1;
}
h3 {
  font: 800 clamp(30px, 2.5vw, 42px)/1.08 var(--display);
  text-transform: uppercase;
  color: var(--paper);
  transform: skewX(-8deg);
  text-shadow:
    2px 2px #903217,
    4px 4px #030306;
  overflow-wrap: anywhere;
  margin: 0;
}
p,
dt {
  color: #c6c2bc;
}
p {
  margin: 4px 0 0;
}
dl {
  margin: 14px 0 0;
  background: #06060899;
  padding-inline: 10px;
  border-left: 3px solid var(--ember);
  border-bottom: 1px solid var(--stroke-2);
}
dl div {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  border-top: 1px solid var(--stroke-2);
  padding: 6px 0;
}
dd {
  font: 700 var(--fs-value)/1.25 var(--display);
  color: var(--paper);
  margin: 0;
}
.fare,
h4 {
  color: #efb34f;
}
h4 {
  font: 700 var(--fs-value)/1.3 var(--display);
  text-transform: uppercase;
  letter-spacing: 0.045em;
  margin: 24px 0 10px;
}
.goods {
  display: flex;
  gap: 8px;
  margin: 0 0 16px;
  flex-wrap: wrap;
  align-items: center;
  font-size: var(--fs-note);
}
.goods span,
.notice {
  padding: 5px 12px;
  background: var(--bg-panel-2);
  border: 1px solid var(--stroke-2);
  border-radius: 2px;
  font-size: var(--fs-control);
}
.notice {
  margin-top: 14px;
  color: #ffbc79;
  border-left: 3px solid #df492a;
}
.go {
  margin-top: auto;
  position: relative;
  isolation: isolate;
  background: transparent;
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    mask: var(--brush);
    background: var(--hot-gold);
  }
  color: #17120a;
  border: 0;
  padding: 14px 9%;
  font: 800 calc(var(--fs-value) + 2px)/1.15 var(--display);
  text-transform: uppercase;
  cursor: pointer;
}
.known .go {
  margin-top: 14px;
}
.known dl {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 12px;
}
.known dl div {
  flex-direction: column;
  gap: 3px;
}
.known dt {
  font-size: var(--fs-note);
}
.known dd {
  font-size: var(--fs-sm);
}
.known .goods {
  margin: 0;
}
.known .goods span {
  font-size: var(--fs-note);
  padding: 3px 6px;
}
.go:hover:enabled {
  filter: brightness(1.1);
}
.go:disabled {
  &::before {
    background: #242424;
  }
  color: var(--muted);
}
.go:focus-visible {
  outline: 2px solid white;
  outline-offset: 3px;
}
@media (width > 1100px) {
  .details {
    margin-top: -28px;
    position: relative;
  }
}
@media (1100px < width < 1300px) {
  .details {
    padding: 0 16px 14px;
  }
  dl {
    margin-top: 8px;
  }
  dl div {
    padding: 5px 0;
  }
  h4 {
    margin: 12px 0 4px;
  }
  .goods {
    margin: 6px 0 12px;
  }
  .go {
    padding-block: 10px;
  }
}
@media (max-width: 1100px) {
  .travel {
    grid-template-columns: 1fr;
  }
  .destination :deep(.panel__body) {
    display: grid;
    grid-template-columns: 40% 1fr;
    align-items: center;
  }
  .details {
    padding: 16px;
  }
}
@media (max-width: 650px) {
  .travel {
    gap: 10px;
  }
  .destination :deep(.panel__body) {
    display: flex;
    align-items: stretch;
  }
  .skyline {
    aspect-ratio: 3.4;
  }

  dl {
    margin-top: 10px;
  }
  dl div {
    padding: 5px 0;
  }
  h4 {
    margin-top: 12px;
  }
  .goods {
    margin: 6px 0 12px;
  }
}
</style>
