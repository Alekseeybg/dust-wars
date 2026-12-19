<script setup lang="ts">
import { computed } from 'vue';
import { edges, territories } from './geometry';
import print from 'src/assets/map/print.png';

const props = defineProps<{
  active: (typeof territories)[number];
  hovered: string;
  owners: Record<string, string>;
  contested: Set<string>;
  showControl: boolean;
}>();

const shore = edges.filter((edge) => !edge.right);
const interior = edges.filter((edge): edge is typeof edge & { right: string } => !!edge.right);

const sweepKey = computed(() =>
  [props.active.id, props.owners[props.active.id], props.contested.has(props.active.id)].join('-'),
);
</script>

<template>
  <g class="territory-ink" stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <g id="land">
        <polygon v-for="area in territories" :key="area.id" :points="area.points" />
      </g>
      <g id="coast" fill="none">
        <polyline v-for="edge in shore" :key="edge.id" :points="edge.points" />
      </g>
      <clipPath id="ground">
        <polygon v-for="area in territories" :key="area.id" :points="area.points" />
      </clipPath>
      <clipPath v-for="area in territories" :id="'selection-' + area.id" :key="area.id"
        ><polygon :points="area.points"
      /></clipPath>
      <linearGradient id="dusk" x1="0" x2=".37" y1="0" y2="1">
        <stop stop-color="#ffe299" stop-opacity=".34" />
        <stop offset=".46" stop-color="#ffe89c" stop-opacity=".04" />
        <stop offset="1" stop-color="#0e1020" stop-opacity=".34" />
      </linearGradient>
      <radialGradient id="vignette" r=".66">
        <stop offset=".4" stop-color="#0e0e1c" stop-opacity="0" />
        <stop offset="1" stop-color="#100f1a" stop-opacity=".36" />
      </radialGradient>
      <linearGradient id="light-pass" x1="0" y1=".35" x2="1" y2=".65">
        <stop stop-color="#fff5c3" stop-opacity="0" />
        <stop offset=".48" stop-color="#ffebae" stop-opacity=".2" />
        <stop offset=".56" stop-color="#fff8d7" stop-opacity=".38" />
        <stop offset=".57" stop-color="#ffeaab" stop-opacity=".15" />
        <stop offset="1" stop-color="#ffd495" stop-opacity="0" />
      </linearGradient>
      <pattern
        id="hatch"
        width="13"
        height="13"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(35)"
      >
        <path d="M0 0H3V13H0Z M5 0H5.8V13H5Z" fill="#14101d" opacity=".34" />
        <path d="M3 0H4V13H3Z" fill="#ffe4ad" opacity=".3" />
      </pattern>
    </defs>

    <g pointer-events="none">
      <use
        href="#land"
        transform="translate(4 9)"
        stroke="#020916"
        stroke-width="12"
        opacity=".63"
      />
      <use
        href="#coast"
        stroke="#92bfbd"
        stroke-width="21"
        opacity=".31"
        stroke-dasharray="48 6 3 8 98 18"
      />
      <use href="#land" fill="#112735" stroke="#0a1e2a" stroke-width="19" />
      <use href="#coast" stroke="#8eb5ad" stroke-width="13" opacity=".61" />
      <use href="#land" fill="#161820" stroke="#11151b" stroke-width="10" />
    </g>
    <slot />
    <g pointer-events="none">
      <image
        clip-path="url(#ground)"
        :href="print"
        x="80"
        y="34"
        width="930"
        height="720"
        preserveAspectRatio="xMidYMid slice"
        opacity=".17"
        style="mix-blend-mode: multiply"
      />
      <g clip-path="url(#ground)">
        <use href="#land" fill="url(#dusk)" />
        <use href="#coast" stroke="#130d20" stroke-width="25" opacity=".15" />
        <use href="#coast" stroke="#0c101b" stroke-width="11" opacity=".25" />
      </g>
      <g v-for="area in territories" :key="area.id">
        <polygon :points="area.points" fill="url(#vignette)" />
        <polygon
          v-if="showControl && contested.has(area.id)"
          :points="area.points"
          fill="url(#hatch)"
          opacity=".6"
        />
        <polygon
          class="highlight"
          :points="area.points"
          fill="#ffefb6"
          :opacity="hovered === area.id ? 0.18 : 0"
        />
      </g>

      <g
        v-for="area in territories"
        :key="'outline-' + area.id"
        class="outline"
        :opacity="active.id === area.id ? 1 : 0"
        :clip-path="'url(#selection-' + area.id + ')'"
      >
        <polygon
          :points="area.points"
          stroke="#ffbb4e"
          fill="#ffcf67"
          fill-opacity=".09"
          stroke-opacity=".23"
          class="inset"
        />
        <rect
          v-if="active.id === area.id"
          :key="sweepKey"
          :x="active.label[0]! - 120"
          :y="active.label[1]! - 250"
          width="240"
          height="420"
          fill="url(#light-pass)"
          class="sweep"
        />
        <polygon :points="area.points" stroke="#ffdf91" class="rim" fill="none" />
      </g>
      <g
        v-for="edge in interior"
        :key="edge.id"
        class="edge"
        :class="{ frontier: showControl && owners[edge.left] !== owners[edge.right] }"
        fill="none"
      >
        <polyline :points="edge.points" class="keyline" />
        <polyline :points="edge.points" class="ink" />
      </g>
      <use href="#coast" stroke="#0f1018" stroke-width="3" />
      <use
        href="#coast"
        stroke="#eac995"
        stroke-dasharray="39 3 4 2 15 1"
        stroke-width="1.25"
        opacity=".78"
      />
    </g>
  </g>
</template>
<style scoped>
.territory-ink {
  --paint-duration: 1.15s;
}
.edge {
  --weight: 1.55px;
  --trim: 3.1px;
}
.frontier {
  --weight: 3.8px;
  --trim: 6.4px;
}
.ink {
  stroke: #12101a;
  stroke-width: calc(var(--weight) * var(--detail-scale));
  opacity: 0.76;
}
.keyline {
  stroke: #f6d19f;
  stroke-width: calc(var(--trim) * var(--detail-scale));
  opacity: 0.23;
}
.frontier .ink {
  opacity: 1;
}
.frontier .keyline {
  opacity: 0.52;
}
.inset {
  stroke-width: calc(17px * var(--detail-scale));
}
.rim {
  stroke-width: calc(9px * var(--detail-scale));
}
.sweep {
  opacity: 0;
}
@media (prefers-reduced-motion: no-preference) {
  .sweep {
    animation: sweep var(--paint-duration) ease-in-out;
  }
  .outline {
    transition: opacity 320ms ease-in-out;
  }
  .highlight {
    transition: opacity 180ms ease-out;
  }
  .ink,
  .keyline {
    transition:
      opacity 0.32s ease,
      stroke-width 0.32s ease;
  }
}
@keyframes sweep {
  from {
    transform: translateX(-365px);
    opacity: 0;
  }
  25%,
  65% {
    opacity: 1;
  }
  to {
    transform: translateX(365px);
    opacity: 0;
  }
}
</style>
