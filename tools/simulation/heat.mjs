import { mkdirSync, writeFileSync } from 'node:fs';
import { difficulties, rulesForDifficulty } from 'data/difficulties';
import { hashSeed } from 'utils/rng';
import { play } from './strategies.mjs';
import { heatExperiment, legacyHeatExperiment } from './heat-experiment.mjs';

const count = Number(process.argv[2] ?? 32);
const firstSeed = Number(process.argv[3] ?? 13001);
const selection = process.argv[4] ?? 'grid';
if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(firstSeed))
  throw Error('Expected positive seed count and integer seed');
const defaultModes = ['memory', 'basket', 'Medium', 'cautious', 'partial'];
const modes = process.argv[5]?.split(',') ?? defaultModes;
const profiles = {
  baseline: null,
  'cap1-time-only': { dailyCap: 1, coolAt: 8, police: false },
  'cap1-cool6': { dailyCap: 1, coolAt: 6 },
  'cap1-cool8': { dailyCap: 1, coolAt: 8 },
  'cap1-reckless': { dailyCap: 1, coolAt: Infinity },
  'cap2-cool8': { dailyCap: 2, coolAt: 8 },
  'cap2-reckless': { dailyCap: 2, coolAt: Infinity },
  'cap1-cool8-relief4': { dailyCap: 1, coolAt: 8, cooldown: 4 },
  'cap1-cool8-half-police': { dailyCap: 1, coolAt: 8, policeScale: 0.5 },
  'cap1-cool8-scrutiny': { dailyCap: 1, coolAt: 8, scrutiny: true },
  'cap1-cool8-relief4-scrutiny': { dailyCap: 1, coolAt: 8, cooldown: 4, scrutiny: true },
  'cap1-cool8-arrest3days': { dailyCap: 1, coolAt: 8, custodyLength: 3 },
  'volume80-cool8': { dailyCap: 1, coolAt: 8, tradeVolumePerPoint: 80 },
  'volume80-relief4': { dailyCap: 1, coolAt: 8, tradeVolumePerPoint: 80, cooldown: 4 },
  'volume120-cool8': { dailyCap: 1, coolAt: 8, tradeVolumePerPoint: 120 },
  'volume120-relief4': { dailyCap: 1, coolAt: 8, tradeVolumePerPoint: 120, cooldown: 4 },
  'decay3-cool8': { dailyCap: 1, coolAt: 8, passiveDecayEvery: 3 },
  'decay3-relief4': { dailyCap: 1, coolAt: 8, cooldown: 4, passiveDecayEvery: 3 },
  'cap1-relief5': { dailyCap: 1, coolAt: 8, cooldown: 5 },
  'volume80-decay3': { dailyCap: 1, coolAt: 8, tradeVolumePerPoint: 80, passiveDecayEvery: 3 },
  'volume80-decay3-relief4': {
    dailyCap: 1,
    coolAt: 8,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 3,
    cooldown: 4,
  },
  'volume80-decay2': { dailyCap: 1, coolAt: 8, tradeVolumePerPoint: 80, passiveDecayEvery: 2 },
  'volume80-decay2-scrutiny': {
    dailyCap: 1,
    coolAt: 8,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 2,
    scrutiny: true,
  },
  'volume80-decay3-scrutiny': {
    dailyCap: 1,
    coolAt: 8,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 3,
    scrutiny: true,
  },
  'volume80-decay2-reckless': {
    dailyCap: 1,
    coolAt: Infinity,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 2,
  },
  'volume80-decay3-reckless': {
    dailyCap: 1,
    coolAt: Infinity,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 3,
  },
  'volume80-decay2-reckless-custody3': {
    dailyCap: 1,
    coolAt: Infinity,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 2,
    custodyLength: 3,
  },
  'volume40-decay2': { dailyCap: 1, coolAt: 8, passiveDecayEvery: 2 },
  'volume80-decay2-lower-seizure': {
    dailyCap: 1,
    coolAt: 8,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 2,
    reducedSeizure: true,
  },
  'volume80-decay2-lower-seizure-scrutiny': {
    dailyCap: 1,
    coolAt: 8,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 2,
    reducedSeizure: true,
    scrutiny: true,
  },
  'volume80-decay2-lower-stops': {
    dailyCap: 1,
    coolAt: 8,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 2,
    policeScale: 0.5,
  },
  'volume80-decay2-lower-stops-scrutiny': {
    dailyCap: 1,
    coolAt: 8,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 2,
    policeScale: 0.5,
    scrutiny: true,
  },
  'volume80-decay2-lower-stops-reckless': {
    dailyCap: 1,
    coolAt: Infinity,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 2,
    policeScale: 0.5,
  },
  'volume80-decay2-lower-stops-reckless-custody3': {
    dailyCap: 1,
    coolAt: Infinity,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 2,
    policeScale: 0.5,
    custodyLength: 3,
  },
  'volume80-decay2-lower-stops-reckless-scrutiny': {
    dailyCap: 1,
    coolAt: Infinity,
    tradeVolumePerPoint: 80,
    passiveDecayEvery: 2,
    policeScale: 0.5,
    scrutiny: true,
  },
};
const selected = selection === 'grid' ? Object.keys(profiles).slice(0, 9) : selection.split(',');
for (const name of selected)
  if (!Object.hasOwn(profiles, name)) throw Error('Unknown profile ' + name);

function average(items, key) {
  return items.reduce((sum, item) => sum + (item[key] ?? 0), 0) / items.length;
}
function median(items, key) {
  if (!items.length) return '';
  const sorted = items.map((item) => item[key]).sort((a, b) => a - b);
  return (
    (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.ceil((sorted.length - 1) / 2)]) / 2
  );
}
const metrics = [
  'coolDays',
  'stops',
  'arrests',
  'custodyDays',
  'seizedCost',
  'highDays',
  'criticalDays',
  'scrutinyReviews',
  'depositScrutiny',
  'balanceScrutiny',
  'custodyMisses',
  'misses',
  'tradeHeat',
  'peakHeat',
];
const output = [
  [
    'difficulty',
    'profile',
    'strategy',
    'runs',
    'wins',
    'winPercent',
    'medianWinDay',
    'arrestedPercent',
    ...metrics.map((key) => 'mean_' + key),
  ],
];
function summarize(difficulty, profile, strategy, results) {
  const wins = results.filter((result) => result.win);
  return [
    difficulty,
    profile,
    strategy,
    results.length,
    wins.length,
    ((wins.length / results.length) * 100).toFixed(1),
    median(wins, 'day'),
    ((results.filter((result) => result.arrests > 0).length / results.length) * 100).toFixed(1),
    ...metrics.map((key) => average(results, key).toFixed(2)),
  ];
}
for (const difficulty of difficulties) {
  const { name } = difficulty;
  for (const profile of selected) {
    const all = [];
    for (const mode of modes) {
      const results = [];
      for (let n = 0; n < count; n++) {
        const options = profiles[profile];
        results.push(
          play(
            firstSeed + n,
            mode,
            rulesForDifficulty(difficulty),
            'review',
            true,
            options ? heatExperiment(options) : legacyHeatExperiment(),
          ),
        );
      }
      all.push(...results);
      output.push(summarize(name, profile, mode, results));
    }
    const row = summarize(name, profile, 'all', all);
    output.push(row);
    console.log(row.join(','));
  }
}
mkdirSync('.tmp/simulation', { recursive: true });
writeFileSync(
  '.tmp/simulation/heat-' +
    firstSeed +
    '-' +
    count +
    '-' +
    (selection === 'grid' && modes === defaultModes
      ? 'grid'
      : hashSeed(selection, modes.join(',')).toString(16)) +
    '.csv',
  output.map((row) => row.join(',')).join('\n') + '\n',
);
