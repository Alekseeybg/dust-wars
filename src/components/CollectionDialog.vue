<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useGameStore } from 'stores/game';
import { penaltyDescription } from 'src/presentation/log';
import { missedPayment, type weeklyPayment } from 'domain/collections';
import { money } from 'src/presentation/format';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';

const props = defineProps<{ invoice: NonNullable<ReturnType<typeof weeklyPayment>> }>();
const game = useGameStore();
const router = useRouter();
const confirming = ref(false);
const penalty = computed(() => missedPayment(game));
const dialogue = computed(() => {
  if (penalty.value.lost) return t('One more missed payment and we are done. You know the deal.');
  if (game.collections.extensionDay === game.day)
    return t('You asked for another day. You got it. Time to pay.');
  if (game.collections.misses)
    return t('I keep a record of every missed payment. You really want to add another one?');
  if (props.invoice.paid) return t('I got the first part. I came for the rest.');
  return game.rules.interval === 7
    ? t('Every seven days, I collect. Have you got my money?')
    : t('Every {days} days, I collect. Have you got my money?', { days: game.rules.interval });
});
function review() {
  game.resolveCollection('review');
  void router.push('/market');
}
</script>
<template>
  <BaseDialog :model-value="true" persistent :title="t('Loan shark')" variant="encounter">
    <template #header="{ titleId }">
      <SectionHeading
        :title-id="titleId"
        :title="t('Loan shark')"
        :subtitle="
          t('Week {week} · Day {day} · {city}', {
            week: invoice.week,
            day: game.day,
            city: t(game.city.name),
          })
        "
      />
    </template>
    <div
      class="portrait"
      role="img"
      :aria-label="t('The loan shark waits under the streetlights')"
    ></div>
    <div class="collection">
      <p class="quote">{{ dialogue }}</p>
      <dl>
        <div>
          <dt>{{ t('Due now') }}</dt>
          <dd class="mono">{{ money(invoice.remaining) }}</dd>
        </div>
        <div>
          <dt>{{ t('Cash') }}</dt>
          <dd class="mono">{{ money(game.cash) }}</dd>
        </div>
        <div>
          <dt>{{ t('Misses') }}</dt>
          <dd class="mono">{{ game.collections.misses }} / {{ game.rules.missLimit }}</dd>
        </div>
      </dl>
      <template v-if="confirming">
        <p class="risk" role="alert">
          {{
            t('Missed payment {count} · {penalty}', {
              count: penalty.count,
              penalty: penaltyDescription(penalty),
            })
          }}
        </p>
        <button class="section-action section-action--block" @click="confirming = false">
          {{ t('Go back') }}
        </button>
        <button
          class="section-action section-action--block risk"
          @click="game.resolveCollection('miss')"
        >
          {{ penalty.lost ? t('End run') : t('Accept consequence') }}
        </button>
      </template>
      <template v-else>
        <button
          class="section-action section-action--block section-action--accent"
          :disabled="game.cash < invoice.remaining"
          @click="game.resolveCollection('pay')"
        >
          {{ t('Pay {amount}', { amount: money(invoice.remaining) }) }}
        </button>
        <button v-if="game.cargoUsed" class="section-action section-action--block" @click="review">
          {{ t('Sell cargo first') }}
        </button>
        <button
          v-if="invoice.canExtend"
          class="section-action section-action--block"
          @click="game.resolveCollection('extend')"
        >
          {{ t('One more day · Once per run') }}
        </button>
        <button class="section-action section-action--block" @click="confirming = true">
          {{ t('Miss payment') }}
        </button>
        <p class="hint">
          {{
            t('Every payment reduces your debt. Your run ends after {limit} misses.', {
              limit: game.rules.missLimit,
            })
          }}
        </p>
      </template>
    </div>
  </BaseDialog>
</template>
<style scoped lang="scss">
.portrait {
  flex: none;
  height: clamp(125px, 25vh, 245px);
  background:
    linear-gradient(transparent 78%, #101010),
    url('../assets/collector.png') center 6% / cover;
}
.collection {
  display: grid;
  gap: 9px;
  padding: 14px 20px 20px;
}
p,
dl,
dd {
  margin: 0;
}
.quote {
  font-size: var(--fs-sm);
  line-height: 1.55;
}
dl {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  background: #191919;
  border-radius: 8px;
  padding: 12px 0;
  text-align: center;
  margin: 3px 0;
}
dl div + div {
  border-left: 1px solid var(--stroke-2);
}
dt,
.hint {
  font-size: var(--fs-note);
  color: var(--muted);
}
dd {
  font-size: var(--fs-sm);
  font-weight: 600;
}
dl div:first-child dd {
  color: var(--gold-soft);
}
.risk {
  color: #ef8179;
  text-align: center;
}
.collection button {
  white-space: normal;
  line-height: 1.35;
}
</style>
