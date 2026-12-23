<script setup lang="ts">
import { failureText } from 'src/presentation/errors';
import { t } from 'src/presentation/i18n';

import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { notify } from 'src/presentation/notify';
import Panel from 'components/Panel.vue';
import SectionHeading from 'components/SectionHeading.vue';
import { useGameStore } from 'stores/game';
import { getCity, CITY_BY_ID } from 'data/cities';
import { EQUIPMENT_VENDORS } from 'data/equipment';
import { encounterReduction, equippedItem, vendorStatus } from 'domain/equipment';
import { rumorPlan } from 'domain/rumors';
import { vendorRequirement } from 'src/presentation/equipment';
import { typicalDemand } from 'domain/markets';
import { encounterChance } from 'domain/encounters';
import { policeRisk } from 'domain/heat';
import { CONFIG } from 'data/config';
import { isFinalDay } from 'domain/debt';
import { distance, money, probability } from 'src/presentation/format';
import { discoveryStatus, planTravel, revealedByVisit } from 'domain/travel';
import DestinationArt from 'components/DestinationArt.vue';
import MarketMemory from './MarketMemory.vue';
import TravelProgress from './TravelProgress.vue';
import TravelMap from './TravelMap.vue';
import { headline } from 'src/presentation/markets';
import { rumorMessage } from 'src/presentation/encounters';
import type { CityId, MarketEvent } from 'types';
import { reducedMotion } from 'src/presentation/feedback';
import { tutorialDestination } from 'domain/tutorial';

const game = useGameStore();
const router = useRouter();
const route = useRoute();
const initial = route.query.destination as CityId;
const selected = ref(
  game.tutorial === 'travelHarlem' || game.tutorial === 'travelManhattan'
    ? tutorialDestination(game.tutorial)!
    : game.tutorial
      ? game.cityId
      : CITY_BY_ID.has(initial)
        ? initial
        : game.cityId,
);
function selectDestination(id: CityId) {
  if (game.selectTutorialDestination(id)) selected.value = id;
}
const destination = computed(() => getCity(selected.value));
const marketNews = computed(() => {
  const news: Partial<Record<CityId, MarketEvent>> = {};
  for (const [id, district] of Object.entries(game.districts)) {
    if (district.event) news[id as CityId] = district.event;
  }
  return news;
});
const destinationNews = computed(() => marketNews.value[selected.value]);
const lastRumor = computed(() => {
  const event = game.events.findLast(
    (event) =>
      (event.type === 'encounter' && event.outcome.effect.report?.city === selected.value) ||
      (event.type === 'rumor' && event.report.city === selected.value),
  );
  if (event?.type === 'rumor') return { day: event.day, text: rumorMessage(event.report) };
  return event?.type === 'encounter' && event.outcome.effect.report
    ? { day: event.day, text: rumorMessage(event.outcome.effect.report) }
    : null;
});
const rumor = computed(() => rumorPlan(game, selected.value));
const contactDevice = computed(() => equippedItem(game, 'communication'));
const destinationVendor = computed(() =>
  EQUIPMENT_VENDORS.find(
    (vendor) => vendor.city === selected.value && game.reputation.points >= vendor.reputation,
  ),
);
function requestReport() {
  if (game.requestRumor(selected.value))
    notify({
      type: 'positive',
      message: t('Price rumor received'),
      caption: t(destination.value.name),
    });
}

const trip = computed(() => planTravel(game, selected.value));
const finalArrival = computed(() =>
  isFinalDay({ day: trip.value.arrival, debt: game.debt, rules: game.rules }),
);
const arrivalPoliceRisk = computed(() => (finalArrival.value ? null : policeRisk(game.heat)));
const arrivalChance = computed(() =>
  game.tutorial === 'travelHarlem'
    ? 0
    : game.tutorial === 'travelManhattan'
      ? 100
      : finalArrival.value
        ? 0
        : Number(
            (
              encounterChance(selected.value, game.heat, encounterReduction(game)) *
              (1 - (arrivalPoliceRisk.value?.chance ?? 0) / 100)
            ).toFixed(1),
          ),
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
const journey = ref<{ destination: CityId; discovery: boolean } | null>(null);
const travelling = computed(() => journey.value !== null);

function travel() {
  if (travelling.value || !trip.value.ok || game.requestCollection()) return;
  if (reducedMotion()) {
    commitTravel(selected.value);
    return;
  }
  journey.value = { destination: selected.value, discovery: trip.value.status === 'accessible' };
}

function finishTravel() {
  const pending = journey.value;
  if (!pending) return;
  journey.value = null;
  commitTravel(pending.destination);
}

function commitTravel(target: CityId) {
  const result = game.travel(target);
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
    v-if="journey"
    :origin="t(game.city.name)"
    :destination="t(getCity(journey.destination).name)"
    :destination-id="journey.destination"
    :discovery="journey.discovery ? journey.destination : undefined"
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
        :market-news="marketNews"
        @select="selectDestination"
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
        <div v-if="destinationNews" class="market-intel">
          <strong>{{ t('Market news') }}</strong>
          <p>{{ headline(destinationNews) }}</p>
          <small v-if="selected !== game.cityId && destinationNews.remaining === 1">
            {{ t('This event ends before you arrive.') }}
          </small>
          <small v-else>{{
            t('Days remaining: {days}', { days: destinationNews.remaining })
          }}</small>
        </div>
        <div v-if="lastRumor" class="market-intel rumor-intel">
          <strong>{{ t('Price rumor') }} · {{ t('Day') }} {{ lastRumor.day }}</strong>
          <p>{{ lastRumor.text }}</p>
          <small v-if="lastRumor.day !== game.day">{{ t('Historical information') }}</small>
        </div>
        <div
          v-if="selected !== game.cityId && trip.status === 'unlocked' && contactDevice"
          class="market-intel rumor-intel"
        >
          <strong>{{ t('Contact network') }}</strong>
          <p>{{ t('{count} products in report', { count: rumor.count }) }}</p>
          <button
            type="button"
            class="section-action section-action--block"
            :disabled="!!rumor.reason || travelling"
            @click="requestReport"
          >
            {{ t('Request rumor · {amount}', { amount: money(rumor.cost) }) }}
          </button>
          <small v-if="rumor.reason === 'rumorCooldown'">{{
            t('Next report available on day {day}', { day: rumor.nextDay })
          }}</small>
          <small v-else-if="rumor.reason">{{ failureText(rumor.reason) }}</small>
        </div>
        <div v-if="destinationVendor" class="market-intel">
          <strong>{{ t(destinationVendor.name) }}</strong>
          <p>{{ t('Equipment vendor') }} · {{ vendorRequirement(game, destinationVendor) }}</p>
          <router-link
            v-if="selected === game.cityId && vendorStatus(game, destinationVendor) === 'unlocked'"
            class="section-action section-action--block"
            :to="{ path: '/profile', query: { view: 'equipment', shop: '1' } }"
            >{{ t('Visit local shop') }}</router-link
          >
        </div>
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
            <dd class="fare mono">
              <del v-if="trip.fare < trip.baseFare" class="base-fare">{{
                money(trip.baseFare)
              }}</del>
              {{ money(trip.fare) }}
            </dd>
          </div>
          <div>
            <dt>{{ t('Arrival') }}</dt>
            <dd>{{ t('Day') }} {{ trip.arrival }}</dd>
          </div>
          <div>
            <dt>{{ t('Encounter chance') }}</dt>
            <dd>{{ probability(arrivalChance) }}</dd>
          </div>
          <div
            v-if="arrivalPoliceRisk"
            :class="{ 'police-risk': arrivalPoliceRisk.kind === 'arrest' }"
          >
            <dt>
              {{ arrivalPoliceRisk.kind === 'arrest' ? t('Arrest risk') : t('Police stop risk') }}
            </dt>
            <dd>{{ probability(arrivalPoliceRisk.chance) }}</dd>
          </div>
          <div v-if="game.nextInterest">
            <dt>{{ t('Debt interest') }}</dt>
            <dd class="mono">+{{ money(game.nextInterest) }}</dd>
          </div>
        </dl>
        <p v-if="trip.ok && arrivalPoliceRisk" class="notice police-risk">
          {{
            arrivalPoliceRisk.kind === 'arrest'
              ? t('Arrest means losing your cargo and {days} days in custody.', {
                  days: CONFIG.HEAT_CUSTODY_DAYS,
                })
              : t('A police stop can confiscate {percent}% of your cargo.', {
                  percent: arrivalPoliceRisk.confiscation,
                })
          }}
        </p>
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
        <button
          v-else
          type="button"
          class="go"
          data-tutorial-target="go"
          :disabled="travelling || !trip.ok"
          @click="travel"
        >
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
.market-intel {
  margin-top: 12px;
  border: 1px solid #554630;
  border-left: 3px solid #c29957;
  padding: 9px 11px;
  background: linear-gradient(120deg, #252422, #141414);
  font-size: var(--fs-detail);
}
.market-intel strong {
  color: #d3ac69;
  font: 800 var(--fs-control)/1.2 var(--display);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.market-intel p {
  line-height: 1.45;
}
.market-intel small {
  display: block;
  margin-top: 5px;
  color: #d3b88a;
}
.market-intel .section-action {
  text-decoration: none;
  margin-block: 4px;
  white-space: normal;
}
.base-fare {
  color: var(--muted);
  font-weight: 400;
  font-size: var(--fs-note);
}
.rumor-intel {
  border-left-color: #9c9b82;
  background: linear-gradient(120deg, #242423, #141414);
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
.police-risk,
.police-risk dd {
  color: var(--wine-soft);
}
.notice {
  margin-top: 14px;
  color: #ffbc79;
  border-left: 3px solid #df492a;
}
.notice.police-risk {
  color: var(--wine-soft);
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
