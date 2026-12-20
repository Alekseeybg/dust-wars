import { computed } from 'vue';
import { locale } from './locale';

const numbers = computed(() => new Intl.NumberFormat(locale.value));
export const number = (value: number) => numbers.value.format(value);
const percentages = computed(
  () =>
    new Intl.NumberFormat(locale.value, {
      style: 'percent',
      signDisplay: 'exceptZero',
      maximumFractionDigits: 1,
    }),
);
export const percentage = (value: number) => percentages.value.format(value);
const probabilities = computed(
  () => new Intl.NumberFormat(locale.value, { style: 'percent', maximumFractionDigits: 1 }),
);
export const probability = (percent: number) => probabilities.value.format(percent / 100);
const distances = computed(
  () => new Intl.NumberFormat(locale.value, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
);
export const distance = (value: number) => distances.value.format(value);
// The campaign currency stays USD. Keep the short dollar sign even on Bulgarian keyboards.
export const money = (value: number) => '$' + numbers.value.format(Math.round(value));
export const compactMoney = (value: number) => '$' + Math.round(value);
