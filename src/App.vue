<script setup lang="ts">
import SaveNotice from 'components/SaveNotice.vue';
import { useGameStore } from 'stores/game';
import { t } from 'src/presentation/i18n';
import { defineAsyncComponent, nextTick, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { locale } from 'src/presentation/locale';
import { readLanguage, saveLanguage } from 'src/services/languagePreference';
import { updateStartup } from 'src/presentation/startup';
const SectionHeading = defineAsyncComponent(() => import('components/SectionHeading.vue'));
const BaseDialog = defineAsyncComponent(() => import('components/BaseDialog.vue'));
const game = useGameStore();
const router = useRouter();
onMounted(async () => {
  const startup = document.getElementById('dust-wars-startup');
  if (!startup) return;
  try {
    await router.isReady();
    await nextTick();
    updateStartup('ready');
    startup.remove();
  } catch {
    startup.dataset.failed = '';
  }
});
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
