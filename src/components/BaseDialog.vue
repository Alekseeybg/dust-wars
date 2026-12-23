<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { vDragScroll } from './dragScroll';
import { useDialogWindow } from './useDialogWindow';
import { computed, ref, useId } from 'vue';
import { QDialog } from 'quasar';

const show = defineModel<boolean>({ required: true });
const props = defineProps<{
  title: string;
  subtitle?: string;
  variant: 'discovery' | 'cargo' | 'log' | 'survival' | 'encounter' | 'confirm';
  tone?: 'neutral' | 'danger' | 'reward';
  persistent?: boolean;
}>();
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const adjustable = computed(() => props.variant === 'cargo' || props.variant === 'log');
const story = computed(
  () =>
    props.variant === 'encounter' || props.variant === 'survival' || props.variant === 'discovery',
);
const { panel, positioned, style, start, onKey, reset, captureDefault } = useDialogWindow();
const emit = defineEmits<{ show: [] }>();
function onShow() {
  if (adjustable.value) captureDefault();
  emit('show');
}
const titleId = useId();
const bodyRef = ref<HTMLElement | null>(null);

function scrollTo(selector: string) {
  bodyRef.value?.querySelector<HTMLElement>(selector)?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  });
}
function scrollToTop() {
  bodyRef.value?.scrollTo({ top: 0 });
}
defineExpose({ scrollTo, scrollToTop });
</script>

<template>
  <QDialog
    v-model="show"
    :persistent="persistent"
    transition-show="dust"
    transition-hide="dust"
    :transition-duration="motion.matches ? 0 : story ? 320 : 180"
    @show="onShow"
  >
    <div
      ref="panel"
      class="dust-dialog"
      :class="{
        ['dust-dialog--' + variant]: true,
        'dust-dialog--window': adjustable,
        'dust-dialog--positioned': positioned,
        'dust-dialog--story': story,
        'dust-dialog--guided': !!$slots.companion,
      }"
      :data-tone="tone"
      :style="adjustable ? style : undefined"
      :aria-labelledby="titleId"
    >
      <header
        @pointerdown="adjustable && start($event, 'move')"
        @dblclick="adjustable && reset()"
        @keydown="adjustable && onKey($event, 'move')"
        :tabindex="adjustable ? 0 : undefined"
        :title="adjustable ? t('Drag to move · Double-click to reset') : undefined"
        class="dust-dialog__head"
        :class="{ 'dust-dialog__head--custom': !!$slots.header }"
      >
        <svg v-if="adjustable" class="dust-dialog__grip" viewBox="0 0 12 20" aria-hidden="true">
          <circle
            v-for="i in 6"
            :key="i"
            :cx="i % 2 ? 3 : 9"
            :cy="3 + Math.floor((i - 1) / 2) * 7"
            r="1.5"
          />
        </svg>
        <slot name="header" :title-id="titleId">
          <div class="dust-dialog__titles">
            <h2 :id="titleId" class="dust-dialog__title">{{ title }}</h2>
            <span v-if="subtitle" class="dust-dialog__sub mono">{{ subtitle }}</span>
          </div>
          <button
            class="dust-dialog__close"
            type="button"
            :aria-label="t('Close {title}', { title: title })"
            @click="show = false"
          >
            ×
          </button>
        </slot>
      </header>
      <div
        ref="bodyRef"
        v-drag-scroll="adjustable"
        class="dust-dialog__body dust-scroll dust-scroll--neutral"
      >
        <slot />
      </div>
      <div
        v-if="adjustable"
        class="dust-dialog__resize"
        role="group"
        tabindex="0"
        :aria-label="t('Resize window with arrow keys. Home resets the layout.')"
        :title="t('Drag to resize')"
        @pointerdown="start($event, 'resize')"
        @keydown="onKey($event, 'resize')"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 14 14 2M8 14l6-6" /></svg>
      </div>
    </div>
    <slot name="companion" />
  </QDialog>
</template>
