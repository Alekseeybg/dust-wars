<script setup lang="ts">
import { useId } from 'vue';
import water from 'src/assets/map/water.webp';

const haze = useId();
const glint = useId();
// South-facing stretches of open water, in atlas coordinates.
const reflections = [
  [972, 228, 0.56],
  [1036, 191, 0.45],
  [471, 650, 1],
  [509, 636, 0.72],
  [324, 525, 0.76],
  [262, 562, 0.5],
  [1005, 875, 0.88],
  [1098, 679, 0.57],
  [581, 1024, 0.86],
  [696, 990, 1],
  [739, 979, 0.54],
  [238, 996, 0.77],
  [1377, 804, 0.93],
  [1440, 796, 0.66],
];
</script>
<template>
  <g>
    <defs>
      <radialGradient :id="haze">
        <stop stop-color="#bfdbd6" stop-opacity=".16" />
        <stop offset="1" stop-color="#abcfd2" stop-opacity="0" />
      </radialGradient>
      <g :id="glint">
        <ellipse rx="23" ry="62" cy="47" :fill="'url(#' + haze + ')'" />
        <path
          d="M-9 24h15m-9 5h14m-18 6H5m-8 7h6m-15 7H2m3 0h4m-10 9h8m-11 12h5"
          stroke="#ffc37a"
          stroke-width="2.4"
        />
        <path
          d="M-14 40h8m5 14h13m-15 9h6m-13 12h11m-4 9h6"
          stroke="#ef9a56"
          stroke-width="2"
          opacity=".65"
        />
      </g>
    </defs>
    <image
      class="current"
      :href="water"
      x="-142"
      y="-120"
      width="1794"
      height="1275"
      opacity=".26"
      preserveAspectRatio="xMidYMid slice"
    />
    <g :fill="'url(#' + haze + ')'">
      <g class="mist">
        <ellipse cx="437" cy="301" rx="310" ry="68" />
        <ellipse cx="307" cy="342" rx="200" ry="40" />
        <ellipse cx="1096" cy="949" rx="350" ry="76" />
        <ellipse cx="1243" cy="923" rx="210" ry="43" />
      </g>
      <g class="mist distant">
        <ellipse cx="448" cy="755" rx="249" ry="65" />
        <ellipse cx="1290" cy="142" rx="322" ry="86" />
      </g>
    </g>
    <g
      v-for="[x, y, scale] in reflections"
      :key="x"
      :transform="'translate(' + x + ' ' + y + ') scale(' + scale + ')'"
      class="reflection"
    >
      <use :href="'#' + glint" />
    </g>
  </g>
</template>
<style scoped>
.reflection use {
  opacity: 0.42;
}
@media (prefers-reduced-motion: no-preference) {
  .current {
    animation: tide 14s ease-in-out infinite alternate;
  }
  .mist {
    animation: drift 38s ease-in-out infinite alternate;
  }
  .distant {
    animation-duration: 53s;
    animation-delay: -32s;
    animation-direction: alternate-reverse;
  }
  .reflection use {
    animation: shimmer 3.8s ease-in-out infinite alternate;
  }
  .reflection:nth-child(odd) use {
    animation-duration: 2.7s;
    animation-delay: -2s;
  }
  .reflection:nth-child(3n) use {
    animation-delay: -4s;
  }
  @keyframes tide {
    from {
      transform: translate(-14px, 4px);
    }
    to {
      transform: translate(18px, -6px);
    }
  }
  @keyframes drift {
    from {
      transform: translate(-125px, 12px);
      opacity: 0.45;
    }
    to {
      transform: translate(135px, -18px);
      opacity: 0.92;
    }
  }
  @keyframes shimmer {
    from {
      opacity: 0.22;
      transform: translateX(-2px) scaleY(0.88);
    }
    to {
      opacity: 0.56;
      transform: translateX(2px) scaleY(1.08);
    }
  }
}
</style>
