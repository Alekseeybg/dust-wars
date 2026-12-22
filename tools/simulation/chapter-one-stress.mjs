import { difficulties, rulesForDifficulty } from 'data/difficulties';
import { play } from './strategies.mjs';
import { currentHeatExperiment } from './heat-experiment.mjs';

const count = Number(process.argv[2] ?? 48);
const firstSeed = Number(process.argv[3] ?? 81001);
if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(firstSeed)) {
  throw Error('Expected positive seed count and integer seed');
}
const cases = [
  ['memory', 'memory', 'review', false],
  ['memory-bank', 'memory', 'review', true],
  ['partial', 'partial', 'review', false],
  ['partial-bank', 'partial', 'review', true],
  ['late-payoff-bank', 'longMemory', 'review', true],
  ['immediate-collections', 'memory', 'immediate', false],
  ['miss-collections', 'memory', 'ignore', false],
  ['early-overpayment', 'broke', 'review', false],
  ['bad-early-trades', 'mistakes', 'review', false],
  ['two-districts', 'pair', 'review', false],
  ['small-orders', 'cautious', 'review', false],
  ['random', 'shuffle', 'review', false],
];
console.log(
  'difficulty,scenario,runs,wins,medianWinDay,avgMisses,jobRuns,healthLosses,avgStops,bankInterest',
);
for (const difficulty of difficulties) {
  for (const [label, mode, collection, banking] of cases) {
    const rows = Array.from({ length: count }, (_, n) =>
      play(
        firstSeed + n,
        mode,
        rulesForDifficulty(difficulty),
        collection,
        banking,
        currentHeatExperiment(8),
        { captureState: true },
      ),
    );
    const wins = rows.filter((r) => r.win);
    const winDays = wins.map((r) => r.day).sort((a, b) => a - b);
    const average = (key) => (rows.reduce((sum, r) => sum + (r[key] ?? 0), 0) / count).toFixed(2);
    console.log(
      [
        difficulty.name,
        label,
        count,
        wins.length,
        winDays[Math.floor(winDays.length / 2)] ?? '',
        average('misses'),
        rows.filter((r) => r.state.events.some((e) => e.type === 'job')).length,
        rows.filter((r) => r.state.events.some((e) => e.type === 'healthLost')).length,
        average('stops'),
        average('interest'),
      ].join(','),
    );
  }
}
