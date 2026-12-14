<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { CITIES, getCity } from 'data/cities';
import type { City, CityId } from 'types';
import mapUrl from 'src/assets/districts.png';
import { discoveryStatus, travelRoute } from 'domain/travel';
import { districts } from './districts';

const props = defineProps<{ origin: City; destination: City; visited: CityId[] }>();
const status = (id: CityId) => discoveryStatus(props.visited, id);
const visibleDistricts = computed(() => CITIES.filter((city) => status(city.id) !== 'locked'));
const emit = defineEmits<{ select: [id: CityId] }>();
const hovered = ref<CityId>();
const viewport = ref<HTMLDivElement>();
const zoom = ref(1);
const routes = CITIES.flatMap((from) =>
  from.links.filter((id) => id > from.id).map((id) => ({ from, to: getCity(id) })),
);
const legs = computed(() => {
  const stops = travelRoute(props.origin.id, props.destination.id, props.visited);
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
function liftLabel(city: City) {
  return legs.value.some(({ from, to }) => {
    if (city.id !== from.id && city.id !== to.id) return false;
    const dx = (city.id === from.id ? to.x : from.x) - city.x;
    return Math.abs(from.y - to.y) < 110 && (city.id === 'longisland' ? dx < 0 : dx > 0);
  });
}

async function resize(step: number) {
  zoom.value += step;
  await nextTick();
  const el = viewport.value;
  if (!el) return;
  el.scrollTo(
    (el.scrollWidth * props.destination.x) / 1490 - el.clientWidth / 2,
    (el.scrollHeight * props.destination.y) / 1055 - el.clientHeight / 2,
  );
}
</script>
<template>
  <div class="map">
    <div ref="viewport" class="viewport dust-scroll">
      <div class="atlas" :style="{ width: zoom * 100 + '%' }">
        <svg viewBox="0 0 1490 1055" aria-hidden="true">
          <defs>
            <clipPath id="revealed-districts">
              <polygon
                v-for="city in visibleDistricts"
                :key="city.id"
                :points="districts[city.id].outline"
              />
            </clipPath>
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
          <image
            :href="mapUrl"
            width="1490"
            height="1055"
            style="filter: grayscale(1) brightness(0.42)"
          />
          <image
            :href="mapUrl"
            width="1490"
            height="1055"
            clip-path="url(#revealed-districts)"
            opacity=".9"
          />
          <polygon
            v-for="city in CITIES"
            :key="city.id"
            :points="districts[city.id].outline"
            :class="{ highlight: hovered === city.id, frontier: status(city.id) === 'accessible' }"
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
        </svg>
        <button
          v-for="city in CITIES"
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
          :style="{ left: (city.x / 1490) * 100 + '%', top: (city.y / 1055) * 100 + '%' }"
          :data-city="city.id"
          :data-status="status(city.id)"
          :aria-label="city.name + ', ' + status(city.id)"
          :aria-current="city.id === origin.id ? 'location' : undefined"
          :aria-pressed="city.id === destination.id"
          @click="emit('select', city.id)"
          @focus="hovered = city.id"
          @blur="hovered = undefined"
        >
          <span class="dot"></span
          ><span class="label"
            ><small v-if="city.id === origin.id">You are here</small>{{ city.name }}</span
          >
        </button>
      </div>
    </div>
    <div class="zoom">
      <button type="button" aria-label="Zoom in" :disabled="zoom >= 2" @click="resize(0.5)">
        +</button
      ><button type="button" aria-label="Zoom out" :disabled="zoom <= 1" @click="resize(-0.5)">
        −
      </button>
    </div>
  </div>
  <div class="legend">
    <strong>{{ visited.length }} / {{ CITIES.length }} unlocked</strong>
    <span>Accessible</span><span>Locked</span>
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
  font-size: 12px;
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
.legend span:last-child::before {
  background: #888;
  border-radius: 2px;
}
.map {
  position: relative;
  aspect-ratio: 1490/1055;
  container-type: inline-size;
}
.viewport {
  position: absolute;
  inset: 0;
  overflow: auto;
}
.atlas {
  position: relative;
  aspect-ratio: 1490/1055;
}
.atlas > svg {
  display: block;
  width: 100%;
}
line.faint {
  opacity: 0.35;
}
.frontier {
  stroke: #ffcf66;
  stroke-width: 3;
  stroke-linejoin: round;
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
  transition: fill 0.15s;
}
.atlas > svg > polygon:hover,
.atlas > svg > .highlight {
  fill: #fff2;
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
  filter: drop-shadow(0 0 6px #ff9600) drop-shadow(0 1px 3px #000);
}
.stop {
  position: absolute;
  transform: translate(-50%, -50%);
  padding: 0;
  border: 0;
  background: none;
  color: white;
  cursor: pointer;
  font: 600 clamp(11px, 1.52cqw, 17px)/1.2 var(--sans);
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
  left: 85%;
  transform: translateY(-50%);
  background: #090909ef;
  border: 1px solid #ffffff50;
  border-radius: 6px;
  white-space: nowrap;
  padding: 0.28em 0.62em;
  box-shadow: 0 2px 6px #0009;
}
.west .label {
  right: 85%;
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
small {
  display: block;
  color: #ffca60;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.7em;
}
.stop:hover,
.stop:focus-visible,
.hovered,
.selected {
  z-index: 1;
  outline: none;
  .label {
    border-color: #ffca60;
    color: #ffce70;
  }
}
.zoom {
  position: absolute;
  bottom: 10px;
  right: 10px;
  z-index: 2;
  display: grid;
  border-radius: 7px;
  overflow: hidden;
  border: 1px solid #fff4;
  background: #101010;
}
.zoom button {
  background: none;
  color: white;
  border: 0;
  font: 20px/34px var(--sans);
  width: 36px;
  cursor: pointer;
}
.zoom button:hover {
  color: #ffca60;
}
.zoom button + button {
  border-top: 1px solid #fff3;
}
@container (width >= 560px) {
  .lifted .label {
    top: auto;
    bottom: 100%;
    transform: none;
  }
}
@container (width < 560px) {
  .label,
  .west .label {
    left: 50%;
    right: auto;
    top: 95%;
    transform: translateX(-50%);
    padding: 2px 4px;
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
