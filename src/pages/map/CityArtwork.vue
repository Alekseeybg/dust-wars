<script setup lang="ts">
import { computed, useId } from 'vue';
import type { CityId } from 'types';
import { CITIES } from 'data/cities';
import { discoveryStatus } from 'domain/travel';
import water from 'src/assets/map/water.webp';
import illustratedCity from 'src/assets/map/illustrated-city.webp';
import { districts } from './districts';
import StreetLights from './StreetLights.vue';
import HarborAtmosphere from './HarborAtmosphere.vue';

const props = defineProps<{
  visited: CityId[];
  selected: CityId;
  hovered?: CityId | undefined;
  reveal?: boolean;
}>();

const atlasBounds = { x: -100, y: -100, width: 1710, height: 1235 };
const seaBounds = computed(() =>
  props.reveal ? { x: -950, y: -500, width: 3410, height: 2035 } : atlasBounds,
);
const uid = useId();
const ink = (name: string) => 'url(#' + uid + name + ')';
const shapes = CITIES.map(({ id }) => ({ id, ...districts[id] }));
const foundationDepth = 25;

const foundations = shapes.map((area) => {
  const points = (area.foundation ?? area.outline)
    .split(' ')
    .map((point) => point.split(',').map(Number) as [number, number]);
  // The clockwise coast outlines expose their south-facing edges in this perspective.
  const edges = points.flatMap(([x1, y1], index) => {
    const [x2, y2] = points[(index + 1) % points.length]!;
    if (x2 >= x1) return [];
    const along = (fraction: number, depth: number) =>
      `${Math.round(x1 + (x2 - x1) * fraction)} ${Math.round(y1 + (y2 - y1) * fraction + depth)}`;
    const hasDetail = Math.hypot(x2 - x1, y2 - y1) >= 24;
    const chipAt = index % 2 ? 0.32 : 0.62;
    return [
      {
        face: `M${x1} ${y1}L${x2} ${y2}v${foundationDepth}L${x1} ${y1 + foundationDepth}Z`,
        base: `M${x1} ${y1 + foundationDepth}L${x2} ${y2 + foundationDepth}`,
        lip: `M${x1} ${y1}L${x2} ${y2}v5L${x1} ${y1 + 5}Z`,
        bevel: `M${x1} ${y1 + foundationDepth - 5}L${x2} ${y2 + foundationDepth - 5}v5L${x1} ${y1 + foundationDepth}Z`,
        rim: hasDetail
          ? `M${along(0.06, 5)}L${along(0.28, 5)}M${along(0.47, 5)}L${along(0.84, 5)}`
          : '',
        chip: hasDetail
          ? `M${along(chipAt - 0.05, 2)}L${along(chipAt + 0.05, 4)}L${along(chipAt + 0.03, 9)}L${along(chipAt - 0.012, 7)}Z`
          : '',
        scratch: hasDetail
          ? `M${along(0.2, 10)}L${along(0.16, 16)}L${along(0.1, 17)}M${along(0.76, 11)}L${along(0.73, 14)}`
          : '',
        shaded: y2 > y1,
      },
    ];
  });
  return {
    id: area.id,
    color: area.color,
    shadowFaces: edges
      .filter((edge) => edge.shaded)
      .map((edge) => edge.face)
      .join(' '),
    lightFaces: edges
      .filter((edge) => !edge.shaded)
      .map((edge) => edge.face)
      .join(' '),
    lip: edges.map((edge) => edge.lip).join(' '),
    bevel: edges.map((edge) => edge.bevel).join(' '),
    base: edges.map((edge) => edge.base).join(' '),
    faces: edges.map((edge) => edge.face).join(' '),
    rim: edges
      .filter((edge) => !edge.shaded)
      .map((edge) => edge.rim)
      .join(' '),
    chips: edges.map((edge) => edge.chip).join(' '),
    scratches: edges.map((edge) => edge.scratch).join(' '),
  };
});

function shadow(id: CityId) {
  if (props.reveal) return id === props.selected ? 0 : 0.78;
  return { locked: 0.69, accessible: 0.18, unlocked: 0 }[discoveryStatus(props.visited, id)];
}
</script>

<template>
  <g pointer-events="none" stroke-linejoin="round" class="art">
    <defs>
      <radialGradient :id="uid + 'vignette'" r=".68">
        <stop offset=".38" stop-color="#080b10" stop-opacity="0" />
        <stop offset="1" stop-color="#07090c" stop-opacity=".36" />
      </radialGradient>
      <pattern
        :id="uid + 'hatching'"
        patternUnits="userSpaceOnUse"
        width="46"
        height="32"
        patternTransform="rotate(-8)"
      >
        <g fill="none" stroke="#0a0d10" stroke-linecap="round" opacity=".66">
          <path
            d="M1 10l5-8M5 11l4-7m1 9 3-5M20 24l6-11m-2 12 7-12m-3 13 4-7M38 5l3-4m-1 8 5-7M7 30l4-7"
            stroke-width="1.5"
          />
          <path d="M13 21l5 2m12-16 5 2m-13 18 5 2m11-8 5 1M9 5l6 2" stroke-width=".8" />
        </g>
        <path
          d="M3 19l4-5m10 0 3-4m15 17 4-6m3-8 2-3"
          stroke="#757d79"
          stroke-width=".9"
          stroke-linecap="round"
          opacity=".27"
        />
      </pattern>
      <mask :id="uid + 'water'" maskUnits="userSpaceOnUse" v-bind="atlasBounds">
        <rect v-bind="atlasBounds" fill="white" />
        <polygon v-for="area in shapes" :key="area.id" :points="area.outline" fill="black" />
        <!-- The illustration's peripheral piers and bridge are also land artwork. -->
        <path d="M383 555L434 488 484 390 514 422 481 552 430 638 373 603Z" fill="black" />
        <path d="M708 468L867 546 1011 593 1002 611 839 565 703 488Z" fill="black" />
      </mask>
    </defs>

    <image v-if="reveal" :href="water" v-bind="seaBounds" preserveAspectRatio="xMidYMid slice" />
    <image
      class="atlas-illustration"
      :href="illustratedCity"
      v-bind="atlasBounds"
      preserveAspectRatio="none"
    />
    <g v-if="!reveal" :mask="ink('water')" opacity=".52">
      <HarborAtmosphere />
    </g>
    <g :mask="ink('water')" stroke-linejoin="round">
      <g v-for="(area, index) in foundations" :key="area.id" fill="none">
        <path :d="area.base" stroke="#03060a" stroke-width="18" opacity=".27" />
        <path :d="area.base" stroke="#030508" stroke-width="9" opacity=".66" />
        <g v-if="!reveal" :opacity="1 - shadow(area.id)">
          <g
            class="shore-reflection"
            stroke-linecap="round"
            :style="{
              animationDuration: 9 + (index % 4) * 2 + 's',
              animationDelay: -index * 2 + 's',
            }"
          >
            <path
              :d="area.base"
              transform="translate(0 6)"
              stroke="#81908b"
              stroke-width="2"
              stroke-dasharray="14 16 4 15 8 27"
            />
            <path
              :d="area.base"
              transform="translate(0 10)"
              :stroke="area.color"
              stroke-width="1.5"
              stroke-dasharray="6 21 3 32 10 18"
              opacity=".61"
            />
          </g>
        </g>
      </g>
      <g v-for="area in foundations" :key="area.id" :opacity="1 - shadow(area.id) * 0.8">
        <path :d="area.shadowFaces" fill="#1d2123" stroke="#1d2123" stroke-width=".7" />
        <path :d="area.lightFaces" fill="#303234" stroke="#303234" stroke-width=".7" />
        <path :d="area.faces" :fill="ink('hatching')" />
        <path :d="area.lip" :fill="area.color" opacity=".13" />
        <path :d="area.chips" fill="#080b0f" opacity=".8" />
        <path
          :d="area.scratches"
          stroke="#a29c85"
          stroke-width="1.1"
          stroke-linecap="round"
          fill="none"
          opacity=".36"
        />
        <path :d="area.rim" stroke="#9e9980" stroke-width="1.5" fill="none" opacity=".48" />
        <path :d="area.bevel" fill="#0c1014" />
        <path :d="area.base" fill="none" stroke="#080b0f" stroke-width="2.5" />
      </g>
    </g>

    <polygon
      v-for="area in shapes"
      :key="area.id"
      :points="area.outline"
      :opacity="shadow(area.id)"
      :class="{ 'discovery-shade': reveal && selected === area.id }"
      fill="#0b1018"
    />
    <StreetLights v-if="!reveal" :visited="visited" />
    <rect v-if="!reveal" v-bind="atlasBounds" :fill="ink('vignette')" />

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
      fill="#ffda80"
      class="rim"
      :class="{ active: selected === area.id, over: hovered === area.id }"
    />
  </g>
</template>

<style scoped>
.art {
  isolation: isolate;
}
.atlas-illustration {
  filter: brightness(0.84) contrast(1.13) saturate(0.84);
}
.rim {
  opacity: 0;
  fill-opacity: 0.045;
  stroke: #ffe4a8;
  stroke-width: 2.5;
}
.over {
  opacity: 0.8;
}
.active {
  opacity: 1;
  stroke: #ffda80;
  stroke-width: 4.5;
  fill-opacity: 0.08;
}
.sweep {
  opacity: 0;
}
.shore-reflection {
  opacity: 0.22;
}
@media (prefers-reduced-motion: no-preference) {
  .shore-reflection {
    animation-name: shore-shimmer;
    animation-timing-function: ease-in-out;
    animation-iteration-count: infinite;
  }
  .rim {
    transition:
      opacity 0.28s ease,
      stroke 0.25s ease,
      stroke-width 0.25s ease;
  }
  .sweep {
    animation: glint 0.78s ease-in-out;
  }
  .discovery-shade {
    animation: discover 1s ease-in-out both;
  }
}
@keyframes shore-shimmer {
  0%,
  100% {
    opacity: 0.13;
    transform: translateY(0);
  }
  37% {
    opacity: 0.48;
    transform: translateY(1px);
  }
  65% {
    opacity: 0.25;
    transform: translateY(3px);
  }
}
@keyframes glint {
  from {
    clip-path: polygon(-30% 0, 0 0, -18% 100%, -48% 100%) fill-box;
  }
  35%,
  60% {
    opacity: 0.1;
  }
  to {
    clip-path: polygon(118% 0, 148% 0, 130% 100%, 100% 100%) fill-box;
  }
}
@keyframes discover {
  from {
    opacity: 0.78;
  }
  to {
    opacity: 0;
  }
}
</style>
