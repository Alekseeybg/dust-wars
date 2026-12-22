<script setup lang="ts">
import { computed } from 'vue';
import { useGameStore } from 'stores/game';
import { goalSummary } from 'domain/goals';
import { t } from 'src/presentation/i18n';
import { vFeedback, vMeter } from 'src/presentation/feedback';

defineProps<{ compact?: boolean }>();
const game = useGameStore();
const summary = computed(() => goalSummary(game));
</script>

<template>
  <div
    v-feedback.surface.gold="summary.completed"
    class="goal-meter"
    :class="{
      'goal-meter--compact': compact,
      'goal-meter--complete': summary.completed === summary.total,
    }"
  >
    <div class="goal-meter__heading">
      <div>
        <h3>{{ t('Campaign goals') }}</h3>
        <span>{{
          t('{completed} of {total} goals completed', {
            completed: summary.completed,
            total: summary.total,
          })
        }}</span>
      </div>
      <strong v-feedback.gold="summary.percent" class="mono">{{ summary.percent }}%</strong>
    </div>
    <progress
      v-meter
      :value="summary.completed"
      :max="summary.total"
      :aria-label="t('Campaign completion')"
    />
    <p v-if="!compact && summary.completed === summary.total" class="goal-meter__complete">
      {{
        game.goals.completion
          ? t('Chapter I complete · Day {day}', { day: game.goals.completion.day })
          : t('All campaign goals completed')
      }}
    </p>
    <p v-else-if="!compact">
      {{ t('Earn permanent milestones throughout Dust Wars, including after repaying the loan.') }}
    </p>
  </div>
</template>

<style scoped lang="scss">
@use '../css/components/ink-frame';

.goal-meter {
  display: grid;
  gap: 10px;
  padding: 16px;
  border: 1px solid #6c5940;
  background: linear-gradient(155deg, #242424, #111);
}
.goal-meter:not(.goal-meter--compact) {
  position: relative;
  border: 1px solid transparent;
  background: var(--print-grain), linear-gradient(140deg, #292929, #141414 75%);
  @include ink-frame.frame;
}
.goal-meter__heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.goal-meter__heading > div {
  min-width: 0;
  display: grid;
  gap: 4px;
}
h3 {
  margin: 0;
  color: var(--gold-soft);
  font: 800 var(--fs-lg)/1.2 var(--display);
  text-transform: uppercase;
}
.goal-meter__heading span {
  font-size: var(--fs-note);
  color: var(--muted);
  line-height: 1.4;
}
.goal-meter__heading strong {
  color: var(--gold-soft);
  font-size: clamp(24px, 3vw, 36px);
  flex-shrink: 0;
}
.goal-meter:not(.goal-meter--compact) .goal-meter__heading strong {
  color: var(--paper);
  font-family: var(--display);
  font-weight: 800;
  font-size: clamp(32px, 4vw, 54px);
  line-height: 1;
  text-shadow: var(--ink-shadow);
  transform: skewX(-6deg);
}
progress {
  display: block;
  width: 100%;
  height: 8px;
  border: 0;
  background: #070707;
  accent-color: var(--gold-soft);
}
progress::-webkit-progress-bar {
  background: #080808;
  border-radius: 2px;
}
progress::-webkit-progress-value {
  background: linear-gradient(90deg, #916f3f, #dfb86e);
  border-radius: 2px;
}
p {
  margin: 0;
  color: var(--muted);
  font-size: var(--fs-note);
  line-height: 1.5;
}
.goal-meter--compact {
  padding: 10px;
  gap: 8px;
}
.goal-meter--compact h3 {
  font-size: var(--fs-md);
}
.goal-meter--compact .goal-meter__heading strong {
  font-size: var(--fs-lg);
}
.goal-meter--complete {
  border-color: #b99853;
}
.goal-meter__complete {
  color: var(--gold-soft);
  font-weight: 700;
}
</style>
