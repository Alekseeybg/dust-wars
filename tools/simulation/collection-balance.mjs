import { difficulties, rulesForDifficulty } from 'data/difficulties';
import { play } from './strategies.mjs';
import { currentHeatExperiment } from './heat-experiment.mjs';

const count = Number(process.argv[2] ?? 64);
const seed = Number(process.argv[3] ?? 91001);
if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(seed))
  throw Error('Expected positive seed count and integer seed');
console.log('difficulty,firstPayment,increase,mode,runs,wins,medianDay,avgMisses');
for (const difficulty of difficulties) {
  const initial = rulesForDifficulty(difficulty);
  const collections = [
    { firstPayment: initial.firstPayment, increase: initial.increase },
    {
      firstPayment: Math.round(difficulty.startingDebt / 100),
      increase: Math.round(difficulty.startingDebt / 200),
    },
    {
      firstPayment: Math.round((difficulty.startingDebt / 100) * 1.5),
      increase: Math.round((difficulty.startingDebt / 200) * 1.5),
    },
  ];
  for (const [index, terms] of collections.entries()) {
    if (index && difficulty.name === 'Casual') continue;
    if (
      index === 1 &&
      terms.firstPayment === initial.firstPayment &&
      terms.increase === initial.increase
    )
      continue;
    for (const mode of ['memory', 'partial', 'basket', 'adaptive', 'partialAdaptive']) {
      const results = Array.from({ length: count }, (_, n) =>
        play(seed + n, mode, { ...initial, ...terms }, 'review', false, currentHeatExperiment(8)),
      );
      const wins = results.filter((r) => r.win);
      const days = wins.map((r) => r.day).sort((a, b) => a - b);
      console.log(
        [
          difficulty.name,
          terms.firstPayment,
          terms.increase,
          mode,
          count,
          wins.length,
          days[Math.floor(days.length / 2)] ?? '',
          (results.reduce((a, r) => a + r.misses, 0) / count).toFixed(2),
        ].join(','),
      );
    }
  }
}
