<script setup lang="ts">
import { t } from 'src/presentation/i18n';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';

const show = defineModel<boolean>({ required: true });
defineProps<{ title: string; message: string; action: string }>();
const emit = defineEmits<{ confirm: [] }>();

function confirmRunChange() {
  show.value = false;
  emit('confirm');
}
</script>

<template>
  <BaseDialog v-model="show" variant="confirm" :title="title">
    <template #header="{ titleId }">
      <SectionHeading class="section-heading--ink" :title-id="titleId" :title="title" />
    </template>
    <div class="confirmation">
      <p>{{ message }}</p>
      <button
        type="button"
        class="section-action section-action--block"
        autofocus
        @click="show = false"
      >
        {{ t('Go back') }}
      </button>
      <button
        type="button"
        class="section-action section-action--block section-action--danger"
        @click="confirmRunChange"
      >
        {{ action }}
      </button>
    </div>
  </BaseDialog>
</template>

<style scoped>
.confirmation {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 18px;
  gap: 10px;
}
p {
  grid-column: 1 / -1;
  margin: 0 0 8px;
  padding-left: 12px;
  border-left: 3px solid var(--ember);
  font-size: var(--fs-control);
  line-height: 1.5;
}
@container event (max-width: 325px) {
  .confirmation {
    grid-template-columns: 1fr;
  }
}
</style>
