<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from 'stores/game';
import { t } from 'src/presentation/i18n';
const game = useGameStore();
const message = computed(() => {
  switch (game.problem) {
    case 'changed':
      return t('Another tab changed this save. Reload to use the latest campaign.');
    case 'busy':
      return t('This campaign is open in another tab. Return to its main menu or close it first.');
    case 'failed':
      return game.playing
        ? t('Progress is not saved. Free up browser storage and retry before leaving.')
        : t('Could not save the new campaign. Your previous save is unchanged.');
  }
  switch (game.status) {
    case 'invalid':
      return t('This save is damaged. Download a copy before replacing it.');
    case 'unsupported':
      return t('This save uses a different game version. Download a copy before replacing it.');
    case 'unavailable':
      return t('Browser storage is unavailable. Allow site storage and retry.');
    default:
      return '';
  }
});
function retry() {
  if (game.playing) {
    if (game.problem === 'changed') window.location.reload();
    else game.retrySave();
  } else game.refresh();
}
function download() {
  const data = game.backup();
  if (data === null) return;
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'dust-wars-backup.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
</script>
<template>
  <div v-if="message" class="save-notice" role="alert">
    <p>{{ message }}</p>
    <button
      v-if="!game.problem && (game.status === 'invalid' || game.status === 'unsupported')"
      class="btn"
      @click="download"
    >
      {{ t('Download save') }}
    </button>
    <button v-else class="btn" @click="retry">
      {{ game.problem === 'changed' ? t('Reload') : t('Retry') }}
    </button>
  </div>
</template>
<style scoped>
.save-notice {
  border-left: 3px solid var(--wine-soft);
  padding: 12px;
  background: var(--bg-inset);
  color: var(--paper);
  font-size: var(--fs-control);
}
p {
  margin: 0 0 10px;
}
.btn {
  min-height: 36px;
}
</style>
