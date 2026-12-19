<script setup lang="ts">
import { useTemplateRef } from 'vue';
import { t } from 'src/presentation/i18n';
import { useTerritoryCamera } from './useTerritoryCamera';

const props = defineProps<{ selected: string }>();
const scene = useTemplateRef<SVGSVGElement>('scene');
const {
  camera,
  viewBox,
  dragging,
  maxZoom,
  zoom,
  focus,
  reset,
  wheel,
  down,
  move,
  up,
  guardClick,
} = useTerritoryCamera(scene);
defineExpose({ focus, reset });
</script>

<template>
  <div class="viewport">
    <svg
      ref="scene"
      :viewBox="viewBox"
      :aria-label="t('Brooklyn')"
      class="scene"
      :style="{ '--scale': camera.scale }"
      :class="{ dragging, zoomed: camera.scale > 1, detail: camera.scale > 2 }"
      @pointerdown="down"
      @pointermove="move"
      @pointerup="up"
      @pointercancel="up"
      @pointerleave="up"
      @wheel="wheel"
      @click.capture="guardClick"
      @keydown.esc="reset"
    >
      <slot />
    </svg>
    <div class="controls">
      <button
        class="btn"
        :title="t('Zoom out')"
        :aria-label="t('Zoom out')"
        :disabled="camera.scale <= 1"
        @click="zoom(1 / 1.5)"
      >
        −
      </button>
      <button
        class="btn mono"
        :title="t('Show all of Brooklyn')"
        :aria-label="t('Show all of Brooklyn')"
        @click="reset"
      >
        <svg
          v-if="camera.scale > 1"
          width="14"
          height="14"
          viewBox="0 0 16 16"
          stroke="currentColor"
          fill="none"
          stroke-width="1.7"
          aria-hidden="true"
        >
          <path d="M2 2v5h5M2 7a6 6 0 1 1 1 5" />
        </svg>
        {{ Math.round(camera.scale * 100) }}%
      </button>
      <button
        class="btn"
        :title="t('Zoom in')"
        :aria-label="t('Zoom in')"
        :disabled="camera.scale >= maxZoom"
        @click="zoom(1.5)"
      >
        +
      </button>
      <button
        class="btn"
        :title="t('Focus selected territory')"
        :aria-label="t('Focus selected territory')"
        @click="focus(props.selected)"
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.7"
          aria-hidden="true"
        >
          <path d="M2 7V2H7M13 2H18V7M18 13V18H13M7 18H2V13" />
          <circle cx="10" cy="10" r="3" />
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.viewport {
  position: relative;
}
.scene {
  display: block;
  width: 100%;
  aspect-ratio: 1100/790;
  max-height: calc(100dvh - 230px);
  min-height: 420px;
  background: #0d202d;
  touch-action: none;
  user-select: none;
  overflow: hidden;
  --detail-scale: min(1, calc(1.45 / var(--scale)));
}
.zoomed {
  cursor: grab;
}
.dragging,
.dragging :deep(.area) {
  cursor: grabbing;
}
.controls {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  background: #0c0c0cf5;
  border-radius: 8px;
  box-shadow: 0 3px 14px #0006;
  border: 1px solid #ffffff26;
}
.controls .btn {
  min-width: 40px;
  height: 40px;
  border: none;
  font-size: 21px;
  color: #ffda8f;
}
.controls .mono {
  font-size: var(--fs-control);
  min-width: 60px;
}
.controls .btn:last-child {
  border-left: 1px solid var(--stroke-2);
}
@media (min-width: 1101px) and (max-height: 850px) {
  .scene {
    max-height: calc(100dvh - 185px);
  }
}
@media (max-width: 1100px) {
  .scene {
    min-height: 0;
    max-height: none;
  }
}
@media (max-width: 720px) {
  .scene {
    --detail-scale: min(1, calc(3.2 / var(--scale)));
  }
  .controls {
    position: static;
    justify-content: center;
    box-shadow: none;
    border-radius: 0;
  }
  .controls .btn {
    flex: 1;
  }
  .detail :deep(.place) {
    display: block;
  }
  .detail :deep(.number) {
    display: none;
  }
}
</style>
