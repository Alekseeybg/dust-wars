<script setup lang="ts">
import { computed } from 'vue';
import type { ChapterCompletion } from 'types';
import { useGameStore } from 'stores/game';
import { difficultyFor } from 'data/difficulties';
import { GOALS } from 'data/goals';
import { money } from 'src/presentation/format';
import { t } from 'src/presentation/i18n';
import protagonist from 'src/assets/market/protagonist.webp';
import skyline from 'src/assets/destinations/manhattan.webp';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';

defineProps<{ completion: ChapterCompletion }>();
defineEmits<{ close: [] }>();
const game = useGameStore();
const difficulty = computed(() => difficultyFor(game.rules));
</script>

<template>
  <BaseDialog
    :model-value="true"
    persistent
    variant="survival"
    tone="reward"
    :title="t('Chapter I complete')"
  >
    <template #header="{ titleId }">
      <SectionHeading
        class="section-heading--ink"
        :title-id="titleId"
        :title="t('Chapter I complete')"
        :subtitle="t('Dust Wars')"
      />
    </template>
    <div class="victory-scene" :style="{ '--skyline': `url(${skyline})` }">
      <img :src="protagonist" alt="" width="864" height="790" />
      <div class="victory-mark">
        <strong>100%</strong>
        <span>{{ t('City legend') }}</span>
      </div>
    </div>
    <div class="victory-result">
      <p class="victory-message">
        {{
          t(
            'From the Bronx to the top of New York. Every goal achieved. You earned your place in the city.',
          )
        }}
      </p>
      <div class="completion-caption">
        <strong>{{ t('Completed on day {day}', { day: completion.day }) }}</strong>
        <span>{{ difficulty ? t(difficulty.name) : t('Custom campaign') }}</span>
      </div>
      <dl class="victory-stats">
        <div>
          <dt>{{ t('Campaign goals') }}</dt>
          <dd>{{ GOALS.length }}/{{ GOALS.length }}</dd>
        </div>
        <div>
          <dt>{{ t('Trades') }}</dt>
          <dd>{{ completion.tradeCount }}</dd>
        </div>
        <div>
          <dt>{{ t('Cash') }}</dt>
          <dd>{{ money(completion.cash) }}</dd>
        </div>
        <div>
          <dt>{{ t('Bank balance') }}</dt>
          <dd>{{ money(completion.bankBalance) }}</dd>
        </div>
        <div class="victory-stats__profit">
          <dt>{{ t('Net trading profit') }}</dt>
          <dd>{{ money(completion.netProfit) }}</dd>
        </div>
      </dl>
      <p class="sandbox-note">
        {{
          t(
            'Keep trading and growing your wealth with your progress intact, free of debt and deadlines.',
          )
        }}
      </p>
      <button
        type="button"
        class="section-action section-action--block section-action--accent"
        @click="$emit('close')"
      >
        {{ t('Continue sandbox') }}
      </button>
    </div>
  </BaseDialog>
</template>

<style scoped lang="scss">
.victory-scene {
  isolation: isolate;
  position: relative;
  height: clamp(150px, 30dvh, 260px);
  overflow: hidden;
  background:
    linear-gradient(90deg, transparent 38%, #0c0c0cdb 95%),
    var(--skyline) center 45% / cover no-repeat;
  border-bottom: 1px solid var(--gold-dim);
}
.victory-scene img {
  position: absolute;
  height: 110%;
  width: auto;
  bottom: -10%;
  left: -3%;
  max-width: 62%;
  object-fit: contain;
  object-position: bottom left;
  filter: drop-shadow(5px 2px 6px #000b);
}
.victory-scene::after {
  position: absolute;
  inset: 0;
  content: '';
  z-index: -1;
  background: var(--print-grain), linear-gradient(0deg, #090909, transparent 28%);
  pointer-events: none;
}
.victory-mark {
  position: absolute;
  inset: 0 5% 0 49%;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 6px;
  text-align: center;
  color: var(--gold-soft);
  text-shadow: var(--ink-shadow);
  text-transform: uppercase;
}
.victory-mark strong {
  font: 800 clamp(44px, 12vw, 78px)/1 var(--display);
  transform: skewX(-5deg);
}
.victory-mark span {
  font: 800 clamp(15px, 4vw, 23px)/1.15 var(--display);
  letter-spacing: 0.05em;
}
.victory-result {
  display: grid;
  gap: 12px;
  padding: 18px 20px 20px;
  background: var(--print-grain), linear-gradient(150deg, #252525, #101010 85%);
}
.victory-result p {
  margin: 0;
  line-height: 1.5;
}
.victory-message {
  border-left: 3px solid var(--gold-soft);
  padding-left: 12px;
  color: var(--paper);
  font-size: var(--fs-control);
}
.completion-caption {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 12px;
  color: var(--gold-soft);
  font: 700 var(--fs-base)/1.3 var(--display);
  text-transform: uppercase;
}
.completion-caption span {
  color: var(--muted);
}
.victory-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1px;
  margin: 0;
  background: var(--stroke-2);
  border: 1px solid var(--stroke-2);
}
.victory-stats div {
  display: grid;
  gap: 4px;
  padding: 9px 12px;
  background: linear-gradient(155deg, #1d1d1d, #111);
}
.victory-stats dt {
  color: var(--muted);
  font: 700 var(--fs-note)/1.3 var(--display);
  text-transform: uppercase;
}
.victory-stats dd {
  margin: 0;
  color: var(--paper);
  font: 600 var(--fs-lg)/1.2 var(--mono);
  overflow-wrap: anywhere;
}
.victory-stats__profit {
  grid-column: 1 / -1;
}
.victory-stats__profit dd {
  color: var(--gold-soft);
}
.sandbox-note {
  color: var(--muted);
  font-size: var(--fs-note);
}
@media (max-width: 480px) {
  .victory-result {
    padding: 14px;
    gap: 10px;
  }
  .victory-stats div {
    padding: 8px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .victory-mark strong {
    animation: victory-stamp 620ms cubic-bezier(0.18, 0.8, 0.26, 1) both;
  }
  .victory-mark span {
    animation: victory-caption 400ms 260ms ease-out both;
  }
  .victory-scene img {
    animation: victory-portrait 600ms ease-out both;
  }
  @keyframes victory-stamp {
    from {
      opacity: 0;
      scale: 1.18;
      filter: brightness(1.6);
    }
    70% {
      opacity: 1;
      scale: 0.97;
    }
    to {
      scale: 1;
    }
  }
  @keyframes victory-caption {
    from {
      opacity: 0;
      translate: 0 7px;
    }
  }
  @keyframes victory-portrait {
    from {
      opacity: 0.75;
      translate: -8px 0;
    }
  }
}
</style>
