<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { computed, ref } from 'vue';
import { mapMarker } from './markers';
import { CITIES, getCity } from 'data/cities';
import type { City, CityId, MarketEvent } from 'types';
import { MARKET_STORIES } from 'data/marketStories';
import { headline } from 'src/presentation/markets';
import CityArtwork from './CityArtwork.vue';
import { discoveryStatus, travelRoute } from 'domain/travel';
import { vDragScroll } from 'components/dragScroll';
import { useMapZoom } from './useMapZoom';
import { districts } from './districts';

const props = defineProps<{
  origin: City;
  destination: City;
  visited: CityId[];
  marketNews: Partial<Record<CityId, MarketEvent>>;
}>();
const status = (id: CityId) => discoveryStatus(props.visited, id);
const markers = CITIES.map(mapMarker);
function markerLabel(city: City) {
  const event = props.marketNews[city.id];
  return [t(city.name), t(status(city.id)), event ? headline(event) : '']
    .filter(Boolean)
    .join(' · ');
}
function newsDirection(event: MarketEvent) {
  return MARKET_STORIES[event.id].impact > 0 ? '↑' : '↓';
}
const emit = defineEmits<{ select: [id: CityId] }>();
const hovered = ref<CityId>();
const { viewport, zoom, maxZoom, wheel, resetGesture, touchMove, resize } = useMapZoom();
const frame = { left: 100, top: 100, width: 1710, height: 1235 };
const routes = markers.flatMap((from) =>
  from.links.filter((id) => id > from.id).map((id) => ({ from, to: mapMarker(getCity(id)) })),
);
const route = computed(() =>
  travelRoute(props.origin.id, props.destination.id, props.visited).map(mapMarker),
);
const routePoints = computed(() => route.value.map(({ x, y }) => x + ',' + y).join(' '));
const legs = computed(() => {
  const stops = route.value;
  return stops.slice(1).map((to, index) => {
    const from = stops[index]!;
    return {
      from,
      to,
      points: `${from.x},${from.y} ${(from.x + to.x) / 2},${(from.y + to.y) / 2} ${to.x},${to.y}`,
    };
  });
});

// Keep the arrows visible where a label would cover a nearly horizontal leg.
function liftLabel(city: ReturnType<typeof mapMarker>) {
  return legs.value.some(({ from, to }) => {
    if (city.id !== from.id && city.id !== to.id) return false;
    const dx = (city.id === from.id ? to.x : from.x) - city.x;
    return Math.abs(from.y - to.y) < 110 && (city.id === 'longisland' ? dx < 0 : dx > 0);
  });
}
</script>
<template>
  <div class="map">
    <div
      ref="viewport"
      v-drag-scroll
      class="viewport"
      :data-zoomed="zoom > 1"
      @dragstart.prevent
      @wheel="wheel"
      @touchstart.passive="resetGesture"
      @touchmove="touchMove"
      @touchend="resetGesture"
      @touchcancel="resetGesture"
    >
      <div class="atlas" :style="{ width: zoom * 100 + '%' }">
        <svg
          :viewBox="[-frame.left, -frame.top, frame.width, frame.height].join(' ')"
          aria-hidden="true"
        >
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="5"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto"
            >
              <path fill="#ffcf66" d="M0 0L10 5 0 10 3 5Z" />
            </marker>
          </defs>
          <CityArtwork :visited="visited" :selected="destination.id" :hovered="hovered" />
          <g transform="translate(115 58)" stroke="#bca87c" fill="none">
            <circle r="33" stroke-opacity=".5" />
            <path d="M-43 0H43M0 40V-40" />
            <path d="M-10 22 0-33 10 22 0 11Z" fill="#ddc595" />
            <path d="M0-33V11L10 22Z" fill="#11212b" />
            <text
              y="-49"
              fill="#ddc595"
              stroke="none"
              text-anchor="middle"
              font-weight="700"
              font-size="18"
            >
              {{ t('N') }}
            </text>
          </g>
          <polygon
            v-for="city in markers"
            :key="city.id"
            :points="districts[city.id].outline"
            @click="emit('select', city.id)"
            @mouseenter="hovered = city.id"
            @mouseleave="hovered = undefined"
          />
          <line
            v-for="{ from, to } in routes"
            :key="from.id + to.id"
            :class="{ faint: status(from.id) === 'locked' || status(to.id) === 'locked' }"
            :x1="from.x"
            :y1="from.y"
            :x2="to.x"
            :y2="to.y"
          />
          <polyline
            v-for="leg in legs"
            :key="leg.to.id"
            class="route"
            :points="leg.points"
            marker-mid="url(#arrow)"
          />
          <polyline
            v-if="legs.length"
            :key="routePoints"
            class="pulse"
            :points="routePoints"
            pathLength="1000"
            :style="{ animationDuration: 1.7 + legs.length * 0.65 + 's' }"
          />
        </svg>
        <button
          v-for="city in markers"
          :key="city.id"
          type="button"
          class="stop"
          :class="{
            current: city.id === origin.id,
            selected: city.id === destination.id,
            west: city.id === 'longisland',
            lifted: liftLabel(city),
            hovered: hovered === city.id,
          }"
          :style="{
            left: ((city.x + frame.left) / frame.width) * 100 + '%',
            top: ((city.y + frame.top) / frame.height) * 100 + '%',
          }"
          :data-city="city.id"
          :data-tutorial-target="city.id"
          :data-status="status(city.id)"
          :aria-label="markerLabel(city)"
          :aria-current="city.id === origin.id ? 'location' : undefined"
          :aria-pressed="city.id === destination.id"
          @click="emit('select', city.id)"
          @mouseenter="hovered = city.id"
          @mouseleave="hovered = undefined"
          @focus="hovered = city.id"
          @blur="hovered = undefined"
        >
          <span class="dot" data-tutorial-pointer></span>
          <span class="label" data-tutorial-label>
            <span class="label-copy">
              <small v-if="city.id === origin.id">{{ t('You are here') }}</small>
              <span>{{ t(city.name) }}</span>
            </span>
            <span
              v-if="marketNews[city.id]"
              class="news-mark"
              :title="headline(marketNews[city.id]!)"
              aria-hidden="true"
              >{{ newsDirection(marketNews[city.id]!) }}</span
            >
          </span>
        </button>
      </div>
    </div>
    <div class="zoom">
      <button
        type="button"
        :aria-label="t('Zoom in')"
        :disabled="zoom >= maxZoom"
        @click="resize(0.5)"
      >
        +</button
      ><button
        type="button"
        :aria-label="t('Zoom out')"
        :disabled="zoom <= 1"
        @click="resize(-0.5)"
      >
        −
      </button>
    </div>
  </div>
  <div class="legend">
    <strong>{{
      t('{visited} / {total} unlocked', { visited: visited.length, total: CITIES.length })
    }}</strong>
    <span>{{ t('Accessible') }}</span>
    <span class="legend-locked">{{ t('Locked') }}</span>
    <span v-if="Object.keys(marketNews).length" class="legend-news">{{ t('Market news') }}</span>
  </div>
</template>
<style scoped lang="scss">
.legend {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 6px 16px;
  padding: 12px 6px;
  font: 700 var(--fs-base)/1.2 var(--display);
  background: #090a0d;
  color: var(--muted);
  border-top: 1px solid var(--stroke);
}
.legend strong {
  color: var(--forest-soft);
}
.legend span::before {
  content: '';
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 5px;
  background: #ffcf66;
}
.legend .legend-locked::before {
  background: #888;
  border-radius: 2px;
}
.legend .legend-news::before {
  content: '↑↓';
  width: auto;
  height: auto;
  background: none;
  color: #e1b266;
  font-weight: 800;
}
.map {
  position: relative;
  aspect-ratio: 1710/1235;
  container-type: inline-size;
}
.viewport {
  position: absolute;
  inset: 0;
  overflow: hidden;
  touch-action: pan-y;
  background: #070707;
}
.viewport[data-zoomed='true'] {
  touch-action: none;
  cursor: grab;
  overflow-anchor: none;
  overscroll-behavior: contain;
}
.viewport.is-dragging :deep(*) {
  animation-play-state: paused;
}
.viewport.is-dragging .atlas {
  pointer-events: none;
}
.atlas {
  position: relative;
  aspect-ratio: 1710/1235;
}
.atlas > svg {
  display: block;
  width: 100%;
}
line.faint {
  opacity: 0.35;
}
.stop[data-status='locked'] {
  .dot {
    background: #242424;
    border-color: #aaa;
    border-radius: 3px;
    width: 0.9em;
    height: 0.75em;
  }
  .dot::before {
    content: '';
    position: absolute;
    width: 0.6em;
    height: 0.6em;
    border: 2px solid #aaa;
    border-bottom: none;
    left: 50%;
    transform: translateX(-50%);
    bottom: 90%;
    border-radius: 1em 1em 0 0;
  }
  .label {
    color: #c1bfba;
  }
}
.stop[data-status='accessible']:not(.selected) .dot {
  background: #ffcf66;
}
.stop[data-status='unlocked']:not(.current):not(.selected) .dot {
  background: var(--forest-soft);
}
.atlas > svg > polygon {
  cursor: pointer;
  fill: transparent;
}
line,
.route {
  pointer-events: none;
  stroke: #fffc;
  stroke-width: 3;
  stroke-dasharray: 9 6;
  filter: drop-shadow(0 1px 2px #000);
}
.route {
  stroke: #ffce66;
  stroke-dasharray: none;
  stroke-width: 6;
  fill: none;
  filter: drop-shadow(0 1px 3px #000);
}
.pulse {
  pointer-events: none;
  fill: none;
  stroke: #fff9ce;
  stroke-width: 5;
  stroke-linecap: round;
  stroke-dasharray: 78 1100;
  filter: drop-shadow(0 0 5px #ffd26b);
  opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .pulse {
    animation: travel-pulse linear infinite;
  }
}
@keyframes travel-pulse {
  from {
    stroke-dashoffset: 78;
    opacity: 0;
  }
  12%,
  76% {
    opacity: 1;
  }
  90%,
  to {
    stroke-dashoffset: -1000;
    opacity: 0;
  }
}
.stop {
  position: absolute;
  transform: translate(-50%, -50%);
  padding: 0;
  border: 0;
  background: none;
  color: white;
  cursor: pointer;
  font: 650 clamp(11px, 1.35cqw, 16px)/1.2 var(--sans);
}
.dot {
  display: block;
  width: 1em;
  height: 1em;
  border-radius: 50%;
  background: #fff8e6;
  border: 2px solid #111;
  box-shadow: 0 1px 5px #000;
}
.label {
  position: absolute;
  top: 50%;
  left: 100%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  gap: 5px;
  background: linear-gradient(180deg, #242423f5, #101012f5);
  border: 1px solid #8e8067;
  border-radius: 4px;
  color: #f0e9dd;
  white-space: nowrap;
  padding: 0.32em 0.62em;
  box-shadow:
    inset 0 1px #ffffff12,
    0 2px 8px #000c;
}
.label-copy {
  display: grid;
}
.news-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.1em;
  height: 1.1em;
  border: 1px solid #a87d45;
  border-radius: 3px;
  color: #f0c47e;
  background: #2f2518;
  font-size: 0.94em;
  font-weight: 800;
  line-height: 1;
}
@media (prefers-reduced-motion: no-preference) {
  .label {
    transition:
      color 125ms ease,
      background-color 125ms ease;
  }
}
.stop:focus-visible .dot {
  outline: 2px solid white;
  outline-offset: 2px;
}
.west .label {
  right: 100%;
  left: auto;
}
.current .dot,
.selected .dot {
  width: 1.75em;
  height: 1.75em;
  border: 3px solid #ffca60;
  background: #131313;
  box-shadow: 0 0 10px #ff9900;
}
.current .dot {
  border-radius: 50% 50% 50% 0;
  transform: translateY(-45%) rotate(-45deg);
  border-width: 0.52em;
}
@media (prefers-reduced-motion: no-preference) {
  .current .dot {
    animation: location-pulse 2.8s ease-out infinite;
  }
  @keyframes location-pulse {
    0%,
    100% {
      box-shadow: 0 0 10px #ff9900;
    }
    40% {
      box-shadow:
        0 0 13px #ffae36,
        0 0 0 8px #ffca602b;
    }
    72% {
      box-shadow:
        0 0 10px #ff9900,
        0 0 0 12px #ffca6000;
    }
  }
}
small {
  display: block;
  color: #ffca60;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.7em;
}
.stop:is(:hover, :focus-visible, .hovered, .selected) {
  z-index: 1;
  outline: none;
  .label {
    background: linear-gradient(180deg, #33291c, #1a1713);
    border-color: #efbd68;
    color: #ffdc9b;
    box-shadow:
      inset 0 1px #ffdf9a29,
      0 2px 8px #000b;
  }
}
.zoom {
  position: absolute;
  bottom: 10px;
  right: 10px;
  z-index: 2;
  display: grid;
  border-radius: 2px;
  overflow: hidden;
  border: 1px solid #fff4;
  background: #101010;
}
.zoom button {
  background: none;
  color: var(--paper);
  border: 0;
  font: 20px/34px var(--sans);
  width: 36px;
  cursor: pointer;
}
.zoom button:hover:enabled {
  background: var(--ember);
  color: black;
}
.zoom button:disabled {
  opacity: 0.45;
}
.zoom button + button {
  border-top: 1px solid #fff3;
}
@container (width < 760px) {
  .stop[data-city='jersey']:lang(bg) .label {
    width: 7em;
    text-align: center;
    white-space: normal;
    text-wrap: balance;
  }
}
@container (width >= 560px) {
  .lifted .label {
    top: auto;
    bottom: 100%;
    transform: none;
  }
}
@container (width < 560px) {
  .stop {
    font-size: 10px;
  }
  .label,
  .west .label {
    left: 50%;
    right: auto;
    top: 95%;
    transform: translateX(-50%);
    padding: 2px 4px;
    gap: 3px;
  }
  .west .label {
    left: auto;
    right: -1em;
    transform: none;
  }
  .stop[data-city='jersey'] .label,
  .stop[data-city='staten'] .label {
    transform: translateX(-40%);
  }
  .stop[data-city='jersey']:lang(bg) .label {
    transform: translateX(-53%);
  }
  .stop[data-city='queens'] .label {
    top: auto;
    bottom: 100%;
  }
  .stop[data-city='bronx'] .label {
    left: 100%;
    top: 50%;
    transform: translateY(-50%);
  }
  .stop[data-city='coney'] .label {
    top: 70%;
  }
  small {
    display: none;
  }
  .zoom {
    display: flex;
    bottom: 3px;
    right: 3px;
  }
  .zoom button {
    width: 29px;
    line-height: 26px;
  }
}
</style>
