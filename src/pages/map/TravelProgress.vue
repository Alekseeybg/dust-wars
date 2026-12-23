<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { QDialog } from 'quasar';
import { t } from 'src/presentation/i18n';
import { useGameStore } from 'stores/game';
const game = useGameStore();

import type { CityId } from 'types';
import CityArtwork from './CityArtwork.vue';
import DestinationArt from 'components/DestinationArt.vue';
import { districts } from './districts';
const props = defineProps<{
  origin: string;
  destination: string;
  destinationId: CityId;
  discovery: CityId | undefined;
}>();
const viewBox = computed(() => {
  if (!props.discovery) return;
  const points = districts[props.discovery].outline.split(' ');
  const bounds = (axis: number) => {
    const values = points.map((point) => Number(point.split(',')[axis]));
    const min = Math.min(...values);
    return [min - 30, Math.max(...values) - min + 60] as const;
  };
  const [x, width] = bounds(0);
  const [y, height] = bounds(1);
  return [x, y, width, height].join(' ');
});

const emit = defineEmits<{ complete: [] }>();
const duration = 1200;
let timer: number;
onMounted(() => {
  timer = window.setTimeout(() => emit('complete'), duration);
});
onUnmounted(() => window.clearTimeout(timer));
</script>

<template>
  <QDialog :model-value="true" persistent no-refocus :transition-duration="120">
    <div class="dust-dialog journey" role="status">
      <div class="journey-scene">
        <svg v-if="discovery" :viewBox="viewBox" aria-hidden="true">
          <CityArtwork :selected="discovery" :visited="[]" reveal />
        </svg>
        <DestinationArt v-else :city="destinationId" />
        <span class="journey-sweep" aria-hidden="true" />
      </div>
      <strong>{{ t('Travelling') }}</strong>
      <div class="route">{{ origin }} <span aria-hidden="true">→</span> {{ destination }}</div>
      <div class="track" :style="{ '--journey-duration': duration + 'ms' }"><div /></div>
      <button
        v-if="game.tutorial"
        type="button"
        class="section-action section-action--block"
        data-tutorial-skip
        @click="game.skipTutorial()"
      >
        {{ t('Skip tutorial') }}
      </button>
    </div>
  </QDialog>
</template>

<style scoped>
.journey.dust-dialog {
  width: min(340px, 90vw);
  padding: 24px;
  text-align: center;
  background: var(--print-grain), linear-gradient(145deg, #242424, #0b0b0b 75%);
  border: 1px solid #6c5940;
  border-radius: 3px;
}
.journey-scene {
  position: relative;
  overflow: hidden;
  height: min(170px, 30vh);
  margin-bottom: 18px;
  border: 1px solid #735b3a;
  border-radius: 3px;
  background: #101012;
}
.journey-scene :deep(.destination-art),
svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.journey-sweep {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(105deg, transparent 26%, #ffcc6638 48%, transparent 65%);
  transform: translateX(-100%);
  animation: journey-sweep 1100ms ease-out both;
}
strong {
  color: var(--gold-soft);
  font: 800 24px/1.1 var(--display);
  text-transform: uppercase;
  letter-spacing: 0.07em;
  text-shadow: var(--ink-shadow);
}
.route {
  margin: 8px 0 18px;
  font-size: 15px;
}
.route span {
  margin: 0 6px;
  color: var(--gold-soft);
}
.track {
  height: 7px;
  border-radius: 2px;
  position: relative;
  overflow: hidden;
  background: #ffffff1a;
}
.track div {
  height: 100%;
  transform-origin: left;
  background: linear-gradient(90deg, #d5982e, #ffdb82);
  animation: fill var(--journey-duration) ease-in-out both;
  box-shadow: 0 0 8px #f6aa45;
}
@keyframes fill {
  from {
    transform: scaleX(0);
  }
  94%,
  to {
    transform: scaleX(1);
  }
}
@keyframes journey-sweep {
  to {
    transform: translateX(100%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .journey-sweep,
  .track div {
    animation: none;
  }
}
</style>
