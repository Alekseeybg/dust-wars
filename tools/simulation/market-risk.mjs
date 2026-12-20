import { difficulties } from 'data/difficulties';
import { DRUGS } from 'data/drugs';
import { play } from './strategies.mjs';
import { currentHeatExperiment } from './heat-experiment.mjs';

const count = Number(process.argv[2] ?? 48);
const firstSeed = Number(process.argv[3] ?? 52001);
if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(firstSeed)) {
  throw Error('Expected a positive seed count and integer seed');
}
const products = DRUGS.map((drug) => drug.id);
const premium = ['heroin', 'fentanyl'];
const groups = {
  all: products,
  premium,
  other: products.filter((id) => !premium.includes(id)),
};
const scenarios = [
  ...Object.entries(groups).map(([name, products]) => ({
    name,
    products,
    strategy: 'memory',
    banking: false,
    coolAt: 8,
  })),
  {
    name: 'other-news',
    products: groups.other,
    strategy: 'memory',
    banking: false,
    coolAt: 8,
    readNews: true,
  },
  { name: 'all-news', products, strategy: 'memory', banking: false, coolAt: 8, readNews: true },
  {
    name: 'repeated-premium',
    products: premium,
    strategy: 'memory',
    banking: false,
    coolAt: Infinity,
    tour: ['harlem', 'manhattan', 'jersey'],
  },
  {
    name: 'repeated-all',
    products,
    strategy: 'memory',
    banking: false,
    coolAt: Infinity,
    tour: ['harlem', 'manhattan', 'jersey'],
  },
  { name: 'mixed-bank', products, strategy: 'basket', banking: true, coolAt: 8 },
  { name: 'cautious-bank', products, strategy: 'cautious', banking: true, coolAt: 8 },
];
console.log(
  'Difficulty,Policy,Count,Wins,WinPct,MedianWinDay,AvgPeakHeat,AvgLieLow,ArrestPct,PremiumShare',
);
for (const difficulty of difficulties) {
  const rules = { startingDebt: difficulty.startingDebt, deadline: difficulty.deadline };
  for (const scenario of scenarios) {
    const results = Array.from({ length: count }, (_, index) =>
      play(
        firstSeed + index,
        scenario.strategy,
        rules,
        'review',
        scenario.banking,
        currentHeatExperiment(scenario.coolAt),
        scenario,
      ),
    );
    const wins = results.filter((result) => result.win);
    const days = wins.map((result) => result.day).sort((a, b) => a - b);
    const average = (key) => results.reduce((sum, result) => sum + result[key], 0) / count;
    const median = days.length ? days[Math.floor(days.length / 2)] : 0;
    console.log(
      [
        difficulty.name,
        scenario.name,
        count,
        wins.length,
        ((wins.length / count) * 100).toFixed(1),
        median,
        average('peakHeat').toFixed(2),
        average('coolDays').toFixed(2),
        ((results.filter((result) => result.arrests > 0).length / count) * 100).toFixed(1),
        (average('purchaseGrams')
          ? (average('premiumGrams') / average('purchaseGrams')) * 100
          : 0
        ).toFixed(1),
      ].join(','),
    );
  }
}
