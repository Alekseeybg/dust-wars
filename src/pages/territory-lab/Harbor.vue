<template>
  <g aria-hidden="true" pointer-events="none">
    <defs>
      <radialGradient id="water" gradientUnits="userSpaceOnUse" cx="550" cy="395" r="610"
        ><stop stop-color="#335b62" /><stop offset="1" stop-color="#0d202d"
      /></radialGradient>
      <pattern id="wash" width="1540" height="790" x="-220" patternUnits="userSpaceOnUse">
        <image :href="water" width="1540" height="790" preserveAspectRatio="xMidYMid slice" />
      </pattern>
    </defs>
    <rect x="-1100" width="3300" height="790" fill="url(#water)" />
    <rect x="-1100" width="3300" height="790" fill="url(#wash)" opacity=".8" />
    <path
      d="M102 199l81 4-50-1m52 3-29 2m795 474-45 3m-14-1 35-2M133 713l46 2m-13-3h-14"
      stroke="#86a4a8"
      stroke-width="1.3"
      opacity=".7"
    />
    <use href="#tug" x="170" y="157" width="89" height="51" />
    <use href="#cargo" x="893" y="616" width="130" height="64" />
    <use href="#ferry" x="40" y="661" width="119" height="59" />
    <g
      fill="#9aafb1"
      font-style="italic"
      font-family="Georgia, serif"
      font-size="16"
      letter-spacing="5"
      font-weight="600"
    >
      <text transform="translate(210 139)" text-anchor="middle">{{ t('East River') }}</text>
      <text x="958" y="712" text-anchor="middle">{{ t('Jamaica Bay') }}</text>
    </g>
    <g transform="translate(983 101)" stroke="#bca87c" fill="none">
      <circle r="33" stroke-opacity=".5" /><path d="M-43 0H43M0 40V-40" /><path
        d="M-10 22 0-33 10 22 0 11Z"
        fill="#ddc595"
      /><path d="M0-33V11L10 22Z" fill="#11212b" />
      <text
        y="-49"
        fill="#ddc595"
        stroke="none"
        text-anchor="middle"
        font-weight="700"
        font-size="18"
        >{{ t('N') }}</text
      >
    </g>
  </g>
</template>
<script setup lang="ts">
import water from 'src/assets/map/water.png';
import { t } from 'src/presentation/i18n';
</script>
