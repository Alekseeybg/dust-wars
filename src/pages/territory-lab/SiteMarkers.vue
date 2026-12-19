<script setup lang="ts">
import { t } from 'src/presentation/i18n';
const emit = defineEmits<{ select: [id: string] }>();
const sites = [
  { id: 'bk-02', x: 572, y: 215, business: true },
  { id: 'bk-05', x: 744, y: 469, business: false },
  { id: 'bk-09', x: 625, y: 564, business: true },
  { id: 'bk-08', x: 125, y: 556, business: false },
];
</script>
<template>
  <g class="sites">
    <g
      v-for="site in sites"
      :key="site.id"
      :transform="'translate(' + site.x + ' ' + site.y + ')'"
      role="button"
      tabindex="0"
      :aria-label="site.business ? t('Business') : t('Property')"
      @click="emit('select', site.id)"
      @keydown.enter.prevent="emit('select', site.id)"
      @keydown.space.prevent="emit('select', site.id)"
    >
      <title>{{ site.business ? t('Business') : t('Property') }}</title>
      <g class="symbol"
        ><circle r="18" fill="#141414" stroke="#f1cb85" stroke-width="2" />
        <path
          v-if="site.business"
          d="M-9-2L-6-9H6L9-2Q7 2 4-2Q0 2-4-2Q-7 2-9-2ZM-7 1V8H7V1M-2 8V3H2V8"
        />
        <path v-else d="M-10 0L0-9 10 0M-7-2V8H7V-2M-2 8V2H2V8" /> </g
    ></g>
  </g>
</template>
<style scoped>
.symbol {
  transform: scale(var(--detail-scale));
}
.sites g {
  cursor: pointer;
  outline: none;
}
.sites path {
  fill: none;
  stroke: #ffda8f;
  stroke-width: 2;
  stroke-linejoin: round;
}
.sites g:hover circle,
.sites g:focus-visible circle {
  stroke: white;
  stroke-width: 3;
  fill: #493724;
}
</style>
