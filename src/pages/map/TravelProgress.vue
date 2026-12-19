<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { QDialog } from 'quasar';
import { t } from 'src/presentation/i18n';

import type { CityId } from 'types';
import CityArtwork from './CityArtwork.vue';
import { districts } from './districts';
const props = defineProps<{ origin: string; destination: string; discovery: CityId | undefined }>();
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
      <svg v-if="discovery" :viewBox="viewBox" aria-hidden="true">
        <CityArtwork :selected="discovery" :visited="[]" reveal />
      </svg>
      <strong>{{ t('Travelling') }}</strong>
      <div class="route">{{ origin }} <span aria-hidden="true">→</span> {{ destination }}</div>
      <div class="track"><div :style="{ animationDuration: duration + 'ms' }" /></div>
    </div>
  </QDialog>
</template>

<style scoped>
.journey {
  width: min(340px, 90vw);
  padding: 24px;
  text-align: center;
}
svg {
  display: block;
  width: 100%;
  height: min(170px, 32vh);
  max-width: 62vh;
  margin-inline: auto;
  margin-bottom: 18px;
  background: #0e202e;
  border-radius: 6px;
  overflow: hidden;
}
strong {
  color: var(--gold-soft);
  font-size: 17px;
  text-transform: uppercase;
  letter-spacing: 0.14em;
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
  height: 5px;
  border-radius: 5px;
  overflow: hidden;
  background: #ffffff1a;
}
.track div {
  height: 100%;
  transform-origin: left;
  background: linear-gradient(90deg, #d5982e, #ffdb82);
  animation: fill ease-in-out both;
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
</style>
