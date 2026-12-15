<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import Panel from './Panel.vue';
defineProps<{ title: string }>();
</script>

<template>
  <Panel :title="title">
    <div class="stub">
      <p class="stub__title">{{ title }} {{ t('screen') }}</p>
      <p class="stub__sub">{{ t('Not yet built.') }}</p>
    </div>
  </Panel>
</template>

<style lang="scss" scoped>
.stub {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-2);
  padding: var(--sp-8) var(--sp-5);
  text-align: center;
}
.stub__title {
  font-size: var(--fs-md);
  font-weight: 600;
  color: var(--muted);
}
.stub__sub {
  font-size: var(--fs-sm);
  color: var(--muted-2);
  max-width: 42ch;
}
</style>
