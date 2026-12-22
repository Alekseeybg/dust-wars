<script setup lang="ts">
import collectorUrl from 'src/assets/events/collector.webp';
import { t } from 'src/presentation/i18n';

import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useGameStore } from 'stores/game';
import { penaltyDescription } from 'src/presentation/log';
import { missedPayment, type weeklyPayment } from 'domain/collections';
import { money } from 'src/presentation/format';
import { collapseWarning } from 'src/presentation/health';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';
import { localVendor } from 'domain/equipment';
import { CONFIG } from 'data/config';

const props = defineProps<{ invoice: NonNullable<ReturnType<typeof weeklyPayment>> }>();
const game = useGameStore();
const router = useRouter();
const confirming = ref(false);
const penalty = computed(() => missedPayment(game));
const fatal = computed(
  () =>
    penalty.value.lost ||
    (game.health.emergencyUsed && penalty.value.damage >= game.health.current),
);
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
function review(destination = '/market') {
  game.resolveCollection('review');
  void router.push(destination);
}
</script>
<template>
  <BaseDialog
    :model-value="true"
    persistent
    :title="t('Loan shark')"
    variant="encounter"
    tone="danger"
  >
    <template #header="{ titleId }">
      <SectionHeading
        class="section-heading--ink"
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
    <img class="portrait" :src="collectorUrl" :alt="t('The loan shark waits in his office')" />
    <div class="collection">
      <p class="quote">{{ dialogue }}</p>
      <dl class="event-stats">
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
        <p v-if="!penalty.lost && collapseWarning(game.health, penalty.damage)" class="risk">
          {{ collapseWarning(game.health, penalty.damage) }}
        </p>
        <button class="section-action section-action--block" @click="confirming = false">
          {{ t('Go back') }}
        </button>
        <button
          class="section-action section-action--block section-action--danger"
          @click="game.resolveCollection('miss')"
        >
          {{ fatal ? t('End run') : t('Accept consequence') }}
        </button>
      </template>
      <template v-else>
        <p
          v-if="
            game.cash >= invoice.remaining &&
            game.cash - invoice.remaining + game.bank.balance < CONFIG.WORKING_CAPITAL_WARNING &&
            !game.cargoUsed
          "
          class="risk"
        >
          {{
            t(
              'Only {amount} remains in cash and savings after payment. Keep funds for your next trade.',
              { amount: money(game.cash - invoice.remaining + game.bank.balance) },
            )
          }}
        </p>
        <button
          class="section-action section-action--block section-action--accent"
          :disabled="game.cash < invoice.remaining"
          @click="game.resolveCollection('pay')"
        >
          {{ t('Pay {amount}', { amount: money(invoice.remaining) }) }}
        </button>
        <button
          v-if="game.cargoUsed"
          class="section-action section-action--block"
          @click="review()"
        >
          {{ t('Sell cargo first') }}
        </button>
        <button
          v-if="game.unlockedFeatures.bank && game.bank.balance"
          class="section-action section-action--block"
          @click="review('/bank')"
        >
          {{ t('Withdraw from bank first') }}
        </button>
        <button
          v-if="localVendor(game) && Object.keys(game.equipment.owned).length"
          class="section-action section-action--block"
          @click="review('/profile?view=equipment')"
        >
          {{ t('Sell equipment first') }}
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
  width: 100%;
  object-fit: cover;
  object-position: center 15%;
  mask-image: linear-gradient(black 78%, transparent);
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
  padding: 5px 12px;
  border-left: 3px solid var(--ember);
  color: var(--paper);
  font-size: var(--fs-sm);
  line-height: 1.55;
}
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
