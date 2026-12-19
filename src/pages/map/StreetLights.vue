<script setup lang="ts">
import { useId } from 'vue';

defineProps<{ pattern: string }>();
const lamp = useId();
const glow = useId();
// Keep timing local to the artwork and independent of the simulation RNG.
const lamps = [
  [112, 50, 1],
  [167, 50, 0.6],
  [50, 109, 0.7],
  [112, 129, 0.45],
  [240, 171, 1],
  [352, 236, 1],
  [352, 280, 0.6],
  [403, 236, 0.55],
  [112, 310, 1],
  [352, 50, 0.75],
].map(([x, y, opacity]) => ({
  x,
  y,
  opacity,
  timing: {
    animationDuration: 3 + Math.random() * 5 + 's',
    animationDelay: -Math.random() * 12 + 's',
  },
}));
</script>
<template>
  <pattern
    :id="pattern"
    patternUnits="userSpaceOnUse"
    width="480"
    height="360"
    patternTransform="rotate(-19) scale(.57)"
  >
    <defs>
      <radialGradient :id="glow">
        <stop stop-color="#fff5be" />
        <stop offset=".09" stop-color="#ffdb80" stop-opacity=".93" />
        <stop offset=".32" stop-color="#ff9138" stop-opacity=".52" />
        <stop offset="1" stop-color="#ed6222" stop-opacity="0" />
      </radialGradient>
      <g :id="lamp">
        <circle r="42" :fill="'url(#' + glow + ')'" />
        <path d="M-4 -3h8v6h-8z" fill="#fffad7" />
      </g>
    </defs>
    <g :fill="'url(#' + glow + ')'" opacity=".38">
      <ellipse cx="117" cy="80" rx="117" ry="80" />
      <ellipse cx="345" cy="243" rx="123" ry="86" />
      <ellipse cx="240" cy="171" rx="54" ry="92" transform="rotate(43 240 171)" />
    </g>
    <g fill="none" stroke="#ffba62">
      <path
        d="M0 50H480M0 236H480M112 0V360M352 0V360M0 310H112L352 50H480"
        opacity=".37"
        stroke-width="1.6"
      />
      <path
        d="M0 109H297M112 171H480M0 280H480M50 0V236M167 0V171M243 109V360M403 171V360"
        opacity=".22"
      />
      <g stroke-dasharray="2 13 3 6 1 4 2 38 1 14 2 7 3 5 1 21" stroke-width="4">
        <path d="M0 50H480M112 360V0M480 236H0M352 0V360M112 310L352 50" />
        <path
          d="M0 109H297M352 171H112M0 280H480M50 236V0M167 0V171M243 109V360M403 171V360"
          opacity=".6"
          stroke-dashoffset="38"
        />
      </g>
    </g>
    <g v-for="(light, index) in lamps" :key="index" :opacity="light.opacity">
      <use :href="'#' + lamp" :x="light.x" :y="light.y" :style="light.timing" />
    </g>
  </pattern>
</template>
<style scoped>
@media (prefers-reduced-motion: no-preference) {
  use {
    animation: breathe ease-in-out infinite alternate;
  }
  @keyframes breathe {
    from {
      opacity: 1;
    }
    to {
      opacity: 0.62;
    }
  }
}
</style>
