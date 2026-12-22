<script setup lang="ts">
import { useGameStore } from 'stores/game';
import { t } from 'src/presentation/i18n';
import { money } from 'src/presentation/format';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';
import clinic from 'src/assets/events/clinic.jpg';

const game = useGameStore();
</script>

<template>
  <BaseDialog
    :model-value="true"
    persistent
    variant="encounter"
    tone="danger"
    :title="t('Emergency treatment')"
  >
    <template #header="{ titleId }">
      <SectionHeading
        class="section-heading--ink"
        :title-id="titleId"
        :title="t('Emergency treatment')"
        :subtitle="t('{city} · Day {day}', { city: t(game.city.name), day: game.day })"
      />
    </template>
    <img class="emergency-scene" :src="clinic" alt="" />
    <div class="emergency-body">
      <p>
        {{
          t(
            'You collapsed from your injuries. A clinic stabilized you and took what you could afford toward the emergency bill.',
          )
        }}
      </p>
      <dl class="event-stats">
        <div>
          <dt>{{ t('Health') }}</dt>
          <dd class="mono">{{ game.health.current }}/{{ game.health.max }}</dd>
        </div>
        <div>
          <dt>{{ t('Treatment cost') }}</dt>
          <dd class="mono">{{ money(game.health.emergencyNotice ?? 0) }}</dd>
        </div>
      </dl>
      <p class="warning">
        {{ t('This was your last chance. Reaching zero health again ends the run.') }}
      </p>
      <button
        type="button"
        class="section-action section-action--block section-action--accent"
        @click="game.dismissEmergencyNotice()"
      >
        {{ t('Continue') }}
      </button>
    </div>
  </BaseDialog>
</template>

<style scoped>
.emergency-scene {
  display: block;
  width: 100%;
  height: clamp(100px, 22dvh, 220px);
  object-fit: cover;
  object-position: center;
}
.emergency-body {
  display: grid;
  gap: 12px;
  padding: 18px;
}
.emergency-body p {
  margin: 0;
  font-size: var(--fs-sm);
  line-height: 1.5;
}
.warning {
  border-left: 3px solid var(--wine-soft);
  padding-left: 10px;
  color: var(--wine-soft);
}
.event-stats {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
</style>
