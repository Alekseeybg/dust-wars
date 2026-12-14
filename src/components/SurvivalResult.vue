<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useGameStore } from 'stores/game';
import { logCategory } from 'domain/log';
import { tradeQuote } from 'domain/pricing';
import { money } from 'utils/format';
import BaseDialog from './BaseDialog.vue';
import SectionHeading from './SectionHeading.vue';

const game = useGameStore();
const router = useRouter();
const lost = computed(() => game.phase === 'lost');
const visible = ref(lost.value);
watch(
  () => game.phase,
  (phase, previous) => {
    visible.value = phase === 'lost' || (previous === 'survival' && phase === 'building');
  },
);
const trades = computed(() => game.log.filter((entry) => logCategory(entry) === 'trade').length);
const cargoValue = computed(() =>
  game.cargoGroups.reduce(
    (sum, group) => sum + tradeQuote(game, group.id, 'sell', group.total).total,
    0,
  ),
);

function proceed() {
  if (lost.value) {
    game.reset();
    void router.replace('/market');
    window.scrollTo(0, 0);
  }
  visible.value = false;
}
</script>
<template>
  <BaseDialog
    v-model="visible"
    variant="survival"
    persistent
    :title="lost ? 'Deadline missed' : 'Debt cleared'"
  >
    <template #header="{ titleId }">
      <SectionHeading
        :title-id="titleId"
        :title="lost ? 'Deadline missed' : 'Debt cleared'"
        :subtitle="'Day ' + game.day + ' · ' + game.city.name"
      />
    </template>
    <div class="result">
      <p>
        {{
          lost
            ? 'The loan shark called in the debt. Your run is over.'
            : 'You paid off the loan shark. The Building phase is open. Keep trading without interest or a deadline.'
        }}
      </p>
      <dl>
        <div>
          <dt>Trades</dt>
          <dd>{{ trades }}</dd>
        </div>
        <div>
          <dt>Cash</dt>
          <dd>{{ money(game.cash) }}</dd>
        </div>
        <div>
          <dt>Cargo at local prices</dt>
          <dd>{{ money(cargoValue) }}</dd>
        </div>
        <div>
          <dt>Unpaid debt</dt>
          <dd :class="lost ? 'loss' : 'paid'">{{ money(game.debt) }}</dd>
        </div>
      </dl>
      <button
        type="button"
        class="section-action section-action--block section-action--accent"
        @click="proceed"
      >
        {{ lost ? 'Start new run' : 'Continue building' }}
      </button>
    </div>
  </BaseDialog>
</template>
<style scoped>
.result {
  padding: 20px;
  font-size: var(--fs-control);
  line-height: 1.55;
  background: var(--bg-panel);
}
p {
  margin: 0;
}
dl {
  margin: 16px 0;
}
dl div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-top: 1px solid var(--stroke);
}
dt {
  color: var(--muted);
}
dd {
  margin: 0;
  font: 600 var(--fs-base) var(--mono);
}
.loss {
  color: var(--wine-soft);
}
.paid {
  color: var(--forest-soft);
}
</style>
