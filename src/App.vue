<script setup lang="ts">
import SectionHeading from 'components/SectionHeading.vue';
import SaveNotice from 'components/SaveNotice.vue';
import BaseDialog from 'components/BaseDialog.vue';
import { useGameStore } from 'stores/game';
import { t } from 'src/presentation/i18n';
import { watch } from 'vue';
import { locale } from 'src/presentation/locale';
import { readLanguage, saveLanguage } from 'src/services/languagePreference';
const game = useGameStore();
locale.value = readLanguage();
watch(
  locale,
  (value, previous) => {
    document.documentElement.lang = value;
    if (previous) saveLanguage(value);
  },
  { immediate: true, flush: 'sync' },
);
</script>

<template>
  <router-view />
  <BaseDialog
    v-if="game.playing && game.problem"
    :model-value="true"
    persistent
    variant="confirm"
    :title="t('Save problem')"
  >
    <template #header="{ titleId }"
      ><SectionHeading class="section-heading--ink" :title-id="titleId" :title="t('Save problem')"
    /></template>
    <SaveNotice />
  </BaseDialog>
</template>
