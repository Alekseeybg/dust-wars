<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { computed, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useGameStore } from 'stores/game';
import Panel from './Panel.vue';
import SectionHeading from './SectionHeading.vue';
import LogDialog from './LogDialog.vue';
import LogFeed from './log/LogFeed.vue';
import type { LogFilter } from './log/types';

const { log } = storeToRefs(useGameStore());
const showDialog = ref(false);
const filter = ref<LogFilter>('latest');
const fullFilter = computed({
  get: () => (filter.value === 'latest' ? 'all' : filter.value),
  set: (value: LogFilter) => {
    filter.value = value;
  },
});
</script>

<template>
  <Panel class="street-log" :title="t('Street Log')">
    <template #header>
      <SectionHeading
        data-tutorial-target="news"
        illustration="log"
        :title="t('Street Log')"
        :subtitle="t('Latest activity')"
      >
        <template #action>
          <button
            class="section-action section-action--responsive"
            type="button"
            :aria-label="t('Open full street log')"
            :title="t('Open full street log')"
            @click="showDialog = true"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 3H3v10h10v-3M9 3h4v4M7 9l6-6" />
            </svg>
            <span>{{ t('Full log') }}</span>
          </button>
        </template>
      </SectionHeading>
    </template>
    <LogFeed v-model:filter="filter" :entries="log" compact />
    <LogDialog v-model="showDialog" v-model:filter="fullFilter" />
  </Panel>
</template>

<style lang="scss" scoped>
.street-log {
  container: street-log / inline-size;
  background: #0b0b0d;
}
:deep(.panel__head) {
  padding: 0;
  border-bottom-color: rgba(255, 255, 255, 0.1);
}
:deep(.panel__body) {
  padding: 0;
}
@container street-log (max-width: 380px) {
  .street-log :deep(.section-heading[data-art='log']) {
    padding-inline: 8px;
    .section-heading__title {
      font-size: clamp(18px, 7cqw, 26px);
    }
  }
}
</style>
