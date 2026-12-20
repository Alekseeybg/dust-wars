<script setup lang="ts">
import { computed, useId } from 'vue';
import type { CityId } from 'types';
import { CITIES } from 'data/cities';
import { discoveryStatus } from 'domain/travel';
import water from 'src/assets/map/water.webp';
import grain from 'src/assets/map/print.webp';
import { districts } from './districts';
import StreetLights from './StreetLights.vue';
import HarborAtmosphere from './HarborAtmosphere.vue';

const props = defineProps<{
  visited: CityId[];
  selected: CityId;
  hovered?: CityId | undefined;
  reveal?: boolean;
}>();
// The close-up can extend past the city frame at the outer islands.
const seaBounds = computed(() =>
  props.reveal
    ? { x: -950, y: -500, width: 3410, height: 2035 }
    : { x: -100, y: -100, width: 1710, height: 1235 },
);
const uid = useId();
const ink = (name: string) => 'url(#' + uid + name + ')';
const shapes = CITIES.map(({ id }) => ({ id, ...districts[id] }));
function strength(id: CityId) {
  if (props.reveal) return id === props.selected ? 1 : 0.06;
  return { locked: 0.22, accessible: 0.64, unlocked: 1 }[discoveryStatus(props.visited, id)];
}
</script>
<template>
  <g pointer-events="none" stroke-linejoin="round" class="art">
    <defs>
      <StreetLights :pattern="uid + 'lights'" />
      <radialGradient :id="uid + 'sea'"
        ><stop stop-color="#406b72" /><stop offset="1" stop-color="#0e202e"
      /></radialGradient>
      <radialGradient :id="uid + 'vignette'" r=".68">
        <stop offset=".45" stop-color="#030715" stop-opacity="0" />
        <stop offset="1" stop-color="#020513" stop-opacity=".4" />
      </radialGradient>
      <linearGradient :id="uid + 'light'" x2=".65" y2="1">
        <stop stop-color="#ffda91" stop-opacity=".31" />
        <stop offset=".38" stop-color="#351924" stop-opacity=".08" />
        <stop offset="1" stop-color="#09112c" stop-opacity=".6" />
      </linearGradient>
      <clipPath :id="uid + 'land'"
        ><polygon v-for="area in shapes" :key="area.id" :points="area.outline"
      /></clipPath>
      <g :id="uid + 'shores'"
        ><polygon v-for="area in shapes" :key="area.id" :points="area.outline"
      /></g>
    </defs>
    <rect v-bind="seaBounds" :fill="ink('sea')" />
    <image :href="water" v-bind="seaBounds" preserveAspectRatio="xMidYMid slice" opacity=".72" />
    <HarborAtmosphere v-if="!reveal" />
    <g fill="none">
      <!-- Stepped ink shadows keep the coast crisp at high zoom. -->
      <g stroke="#020916" transform="translate(9 15)">
        <use :href="'#' + uid + 'shores'" stroke-width="46" opacity=".21" />
        <use :href="'#' + uid + 'shores'" stroke-width="29" opacity=".4" />
        <use :href="'#' + uid + 'shores'" stroke-width="17" opacity=".8" />
      </g>
      <use
        :href="'#' + uid + 'shores'"
        stroke="#abcac0"
        opacity=".25"
        stroke-width="31"
        stroke-dasharray="86 18 42 5 7 28"
      />
      <use :href="'#' + uid + 'shores'" stroke="#0a1c2a" stroke-width="27" />
      <use
        :href="'#' + uid + 'shores'"
        transform="translate(-2 -3)"
        stroke="#97d3c9"
        stroke-width="16"
        opacity=".54"
      />
      <use
        :href="'#' + uid + 'shores'"
        transform="translate(-2 -3)"
        stroke="#fff1bf"
        stroke-width="15"
        opacity=".56"
        stroke-dasharray="43 81 7 11 19 95"
      />
      <use :href="'#' + uid + 'shores'" stroke="#090f18" stroke-width="12" />
    </g>
    <g :clip-path="ink('land')">
      <use :href="'#' + uid + 'shores'" fill="#344151" />
      <polygon
        v-for="area in shapes"
        :key="area.id"
        :points="area.outline"
        :fill="area.color"
        :opacity="strength(area.id)"
      />
      <polygon
        v-if="reveal"
        class="map-paint"
        :points="districts[selected].outline"
        fill="#686c6b"
      />
      <image
        :href="grain"
        x="-100"
        y="-100"
        width="1710"
        height="1235"
        preserveAspectRatio="xMidYMid slice"
        opacity=".32"
        style="mix-blend-mode: multiply"
      />
      <use :href="'#' + uid + 'shores'" :fill="ink('light')" />
      <use :href="'#' + uid + 'shores'" fill="#080d20" opacity=".16" />
      <g fill="none" stroke="#070818">
        <use :href="'#' + uid + 'shores'" stroke-width="64" opacity=".07" />
        <use :href="'#' + uid + 'shores'" stroke-width="38" opacity=".13" />
        <use :href="'#' + uid + 'shores'" stroke-width="21" opacity=".28" />
      </g>

      <polygon
        v-for="area in shapes"
        :key="area.id"
        :points="area.outline"
        :fill="ink('lights')"
        :class="{ 'light-reveal': reveal && selected === area.id }"
        :opacity="0.83 * Math.sqrt(strength(area.id))"
        style="mix-blend-mode: screen"
      />

      <use
        :href="'#' + uid + 'shores'"
        fill="none"
        stroke="#fff1d2"
        opacity=".52"
        stroke-width="10"
      />
      <use :href="'#' + uid + 'shores'" fill="none" stroke="#10131b" stroke-width="5" />
    </g>
    <rect v-if="!reveal" v-bind="seaBounds" :fill="ink('vignette')" />
    <polygon
      v-if="hovered && !reveal"
      :key="hovered"
      :points="districts[hovered].outline"
      class="sweep"
      fill="#fff5c8"
    />
    <polygon
      v-for="area in shapes"
      :key="area.id"
      :points="area.outline"
      :fill="area.color"
      class="rim"
      :class="{ active: selected === area.id, over: hovered === area.id }"
    />
  </g>
</template>
<style scoped>
.art {
  isolation: isolate;
  --paint-duration: 1s;
}
.rim {
  opacity: 0;
  fill-opacity: 0.15;
  stroke: #fff1c6;
  stroke-width: 3;
  transition:
    opacity 0.28s ease,
    stroke 0.25s ease,
    stroke-width 0.25s ease,
    fill-opacity 0.28s ease;
  mix-blend-mode: screen;
}
.over {
  opacity: 0.82;
}
.active {
  opacity: 1;
  stroke: #ffda80;
  stroke-width: 5;
  fill-opacity: 0.25;
}
.sweep {
  opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .sweep {
    animation: glint 0.78s ease-in-out;
  }
  .light-reveal {
    animation: lights-on var(--paint-duration) ease-in-out 0.13s both;
  }
}
@keyframes glint {
  from {
    clip-path: polygon(-30% 0, 0 0, -18% 100%, -48% 100%) fill-box;
  }
  35%,
  60% {
    opacity: 0.115;
  }
  to {
    clip-path: polygon(118% 0, 148% 0, 130% 100%, 100% 100%) fill-box;
  }
}
@keyframes lights-on {
  from {
    clip-path: polygon(0 0, 0 0, -18% 100%, 0 100%) fill-box;
  }
  to {
    clip-path: polygon(0 0, 118% 0, 100% 100%, 0 100%) fill-box;
  }
}
@media (prefers-reduced-motion: reduce) {
  .rim {
    transition: none;
  }
}
</style>
