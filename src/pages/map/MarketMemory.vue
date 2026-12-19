<script setup lang="ts">
import { t } from 'src/presentation/i18n';

import { computed } from 'vue';
import type { CityId } from 'types';
import { DRUGS } from 'data/drugs';
import { useGameStore } from 'stores/game';
import { money } from 'src/presentation/format';

const props = defineProps<{ cityId: CityId }>();
const game = useGameStore();
const district = computed(() => game.districts[props.cityId]);
const lastSeen = computed(() => district.value.observedDay);
const stale = computed(() => lastSeen.value === null || lastSeen.value < district.value.changedDay);
const observations = computed(() => {
  const history = game.marketHistory[props.cityId];
  return DRUGS.map((drug) => ({ name: drug.name, price: history?.[drug.id]?.at(-1)?.price }));
});
</script>

<template>
  <section class="memory" :aria-label="t('Market memory')">
    <header>
      <h4>{{ t('Last known prices') }}</h4>
      <span :class="{ stale }">{{ stale ? t('Outdated') : t('Current') }}</span>
    </header>
    <p v-if="lastSeen === null">{{ t('Older records · Visit again to refresh') }}</p>
    <p v-else>
      {{ t('Day') }} {{ lastSeen }} ·
      {{ stale ? t('Market has shifted') : t('Unchanged since visit') }}
    </p>
    <dl>
      <div v-for="item in observations" :key="item.name">
        <dt>{{ t(item.name) }}</dt>
        <dd class="mono">{{ item.price === undefined ? '—' : money(item.price) }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.memory {
  margin: 14px 0 18px;
  font-size: var(--fs-detail);
}
header,
dl div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
}
h4 {
  font: 800 var(--fs-value)/1.2 var(--display);
  text-transform: uppercase;
  letter-spacing: 0.035em;
  margin: 0;
  color: var(--ember);
}
header span {
  font-weight: 600;
  color: var(--forest-soft);
}
header .stale {
  color: var(--ember);
}
p {
  font-size: var(--fs-note);
  color: var(--muted);
  margin: 4px 0 8px;
}
dl {
  margin: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 18px;
}
dl div {
  border-top: 1px solid var(--stroke);
  padding: 5px 0;
}
dt {
  color: #c6c2bc;
}
dd {
  color: var(--paper);
  font-weight: 600;
  margin: 0;
}
</style>
