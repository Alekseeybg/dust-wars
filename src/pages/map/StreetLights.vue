<script setup lang="ts">
import { useId } from 'vue';
import type { CityId } from 'types';
import { discoveryStatus } from 'domain/travel';

const props = defineProps<{ visited: CityId[] }>();
const glow = useId();

// Artwork pixels in the illustrated atlas, expressed in the 1710 × 1235 reference frame.
// These follow individual streets and windows, keeping the illumination local.
const locations: Record<CityId, [number, number][]> = {
  bronx: [
    [952, 153],
    [1099, 244],
    [1162, 186],
    [1017, 268],
  ],
  harlem: [
    [873, 306],
    [925, 343],
    [960, 378],
  ],
  manhattan: [
    [647, 571],
    [691, 443],
    [747, 555],
    [808, 567],
    [580, 689],
  ],
  queens: [
    [1054, 512],
    [1213, 464],
    [1100, 613],
    [1301, 565],
  ],
  longisland: [
    [1415, 550],
    [1534, 622],
    [1576, 735],
  ],
  brooklyn: [
    [809, 778],
    [910, 885],
    [1042, 820],
    [1117, 770],
  ],
  coney: [
    [658, 1072],
    [849, 1054],
    [955, 1026],
  ],
  staten: [
    [267, 850],
    [200, 1015],
    [144, 1113],
  ],
  jersey: [
    [204, 512],
    [297, 481],
    [370, 604],
  ],
};

const lamps = Object.entries(locations).flatMap(([districtId, points]) =>
  points.map(([x, y], index) => ({
    id: districtId as CityId,
    x: x - 100,
    y: y - 100,
    duration: 5 + ((x + y) % 7),
    delay: -((x + index * 3) % 12),
  })),
);

function illumination(id: CityId) {
  return { locked: 0, accessible: 0.5, unlocked: 0.85 }[discoveryStatus(props.visited, id)];
}
</script>

<template>
  <g>
    <defs>
      <radialGradient :id="glow">
        <stop stop-color="#ffe4a4" stop-opacity=".88" />
        <stop offset=".24" stop-color="#ffb962" stop-opacity=".58" />
        <stop offset="1" stop-color="#c96e31" stop-opacity="0" />
      </radialGradient>
    </defs>
    <g v-for="lamp in lamps" :key="lamp.x" :opacity="illumination(lamp.id)">
      <circle
        :cx="lamp.x"
        :cy="lamp.y"
        r="11"
        :fill="'url(#' + glow + ')'"
        :style="{ animationDuration: lamp.duration + 's', animationDelay: lamp.delay + 's' }"
      />
    </g>
  </g>
</template>

<style scoped>
circle {
  opacity: 0.48;
}
@media (prefers-reduced-motion: no-preference) {
  circle {
    animation-name: breathe;
    animation-timing-function: ease-in-out;
    animation-iteration-count: infinite;
    animation-direction: alternate;
  }
}
@keyframes breathe {
  from {
    opacity: 0.25;
  }
  to {
    opacity: 0.82;
  }
}
</style>
