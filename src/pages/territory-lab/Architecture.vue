<script setup lang="ts">
import blocks from './blocks.png';
import docks from './docks.png';

// Source rectangles in the two transparent illustration sheets.
const blocksByName = {
  factory: '0 0 510 338',
  brownstones: '512 0 510 338',
  bodega: '1024 0 512 338',
  towers: '0 341 510 338',
  cranes: '512 341 510 338',
  chapel: '1024 341 512 338',
  park: '0 683 510 341',
  rail: '512 683 510 341',
  tenements: '1024 683 512 341',
};
const waterfront = {
  warehouse: '0 0 887 480',
  tug: '890 0 884 480',
  ferry: '0 488 887 399',
  cargo: '890 488 884 399',
};
</script>
<template>
  <defs>
    <image id="blocks" :href="blocks" width="1536" height="1024" />
    <image id="docks" :href="docks" width="1774" height="887" />
    <symbol
      v-for="(box, name) in blocksByName"
      :id="name"
      :key="name"
      :viewBox="box"
      preserveAspectRatio="xMidYMax meet"
      ><use href="#blocks"
    /></symbol>
    <symbol
      v-for="(box, name) in waterfront"
      :id="name"
      :key="name"
      :viewBox="box"
      preserveAspectRatio="xMidYMax meet"
      ><use href="#docks"
    /></symbol>
    <g id="cast-shadow">
      <path
        fill="#101321"
        opacity=".48"
        d="M-49-2 -23-7 32-9 68-3 53 0 63 2 28 4 41 6 -25 4 -19 2Z"
      />
      <path fill="#11101a" d="M-48-2 12-5 56-1 35 1 -31 2Z" />
    </g>
    <pattern id="stone" width="8" height="6" patternUnits="userSpaceOnUse">
      <rect width="8" height="6" fill="#b17c50" />
      <path d="M0 0H8M0 3H8M3 0V3M7 3V6" stroke="#512e28" stroke-width=".58" />
    </pattern>
    <g id="arch" stroke="#0a1019" stroke-linejoin="round" stroke-width="1.6">
      <path d="M-19 8H19L25 14V20L16 25H-17L-23 20V14Z" fill="#13202b" />
      <path d="M-19 5L-9-2H23V12L14 18H-19Z" fill="#513e37" />
      <path d="M14-62L23-65V12L14 18Z" fill="#302832" />
      <path
        fill="url(#stone)"
        fill-rule="evenodd"
        d="M-18 17V-59H15V17Z M-13 0V-28Q-13-38-8-44Q-3-38-3-28V0Z M1 0V-28Q1-38 6-44Q11-38 11-28V0Z"
      />
      <path
        d="M-13 0V-28Q-13-38-8-44Q-3-38-3-28V0M1 0V-28Q1-38 6-44Q11-38 11-28V0"
        fill="#17222f"
      />
      <path d="M-19-58H15L23-65H-11Z" fill="#efb765" />
      <path d="M-20-61H-15V-58H-4V-61H2V-58H10V-61H16V-54H-20Z" fill="#bb8a5a" />
      <path d="M-18-51H14M-18 10H15M-18-48V10" stroke="#ffcd83" stroke-width="1.25" />
      <path
        d="M-18-45L13-54V-47L-18-40Z M-18-12L15-27V10H-18Z"
        fill="#150e1c"
        opacity=".4"
        stroke="none"
      />
      <path d="M-17 13H14" stroke="#452e29" stroke-width="3" />
      <path d="M-6 28H25M-23 23H5M-13 32H1" stroke="#9caaa0" opacity=".65" stroke-width="1" />
    </g>
    <g id="span" fill="none" stroke="#0c101a">
      <path d="M0-57Q73 35 146-57" stroke-width="2.6" />
      <path d="M0-58Q73 34 146-58" stroke="#e9b46b" stroke-width="1.25" />
      <path
        v-for="i in 17"
        :key="i"
        :d="'M' + (i * 146) / 18 + ' ' + (-57 + (184 * i * (18 - i)) / 324) + 'V0'"
        stroke-width="1.45"
      />
      <path
        d="M0-56L36 0M0-56L55 0M0-56L70 0M146-56L110 0M146-56L91 0M146-56L76 0"
        stroke-width="1"
      />
    </g>
    <g id="suspension" transform="translate(-10 260) rotate(12)" stroke-linejoin="round">
      <path d="M-1100 21H276" stroke="#04101a" stroke-width="18" opacity=".7" />
      <path d="M-1100 0H287" stroke="#11141a" stroke-width="15" />
      <path d="M-1100-3H287" stroke="#896245" stroke-width="6" />
      <path d="M-1100 4H287" stroke="#845641" stroke-width="4" />
      <path d="M-1100 4H287" stroke="#090f17" stroke-width="4" stroke-dasharray="2 3" />
      <use href="#span" x="-83" /><use href="#span" x="63" />
      <path
        d="M209-55Q243-11 287-5M209-55L260-5M209-55L243-5M232-30V-2M248-17V0M268-10V0"
        stroke="#0c101a"
        stroke-width="1.6"
        fill="none"
      />
      <use href="#arch" x="-83" /><use href="#arch" x="63" /><use href="#arch" x="209" />
      <path d="M-1100 0H287" stroke="#15161b" stroke-width="4" />
      <path d="M-1100-2H287" stroke="#ffd681" stroke-width="2" stroke-dasharray="3 9" />
    </g>
  </defs>
</template>
