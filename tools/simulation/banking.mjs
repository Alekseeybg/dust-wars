import { CONFIG } from 'data/config';
import { difficulties, rulesForDifficulty } from 'data/difficulties';
import { play } from './strategies.mjs';
import { legacyHeatExperiment } from './heat-experiment.mjs';

const count = Number(process.argv[2] ?? 32);
if (!Number.isSafeInteger(count) || count < 1) throw Error('Expected positive seed count');
const modes = ['memory', 'basket', 'cautious'];
const originalRate = CONFIG.BANK_WEEKLY_INTEREST_PERCENT;

console.log('Preset,Policy,Campaigns,Wins,Unlocks,Mean unlock day,Mean interest');
try {
  for (const difficulty of difficulties) {
    const { name } = difficulty;
    for (const rate of [null, 1, 2, 3]) {
      CONFIG.BANK_WEEKLY_INTEREST_PERCENT = rate ?? originalRate;
      const results = [];
      for (const mode of modes)
        for (let n = 0; n < count; n++)
          results.push(
            play(
              13001 + n,
              mode,
              rulesForDifficulty(difficulty),
              'review',
              rate !== null,
              legacyHeatExperiment(),
            ),
          );
      const unlocked = results.filter((result) => result.unlockDay);
      const mean = (items, select) =>
        items.length
          ? (items.reduce((sum, item) => sum + select(item), 0) / items.length).toFixed(1)
          : '—';
      console.log(
        [
          name,
          rate === null ? 'No banking' : rate + '%',
          results.length,
          results.reduce((sum, result) => sum + result.win, 0),
          rate === null ? '—' : unlocked.length,
          mean(unlocked, (result) => result.unlockDay),
          mean(unlocked, (result) => result.interest),
        ].join(','),
      );
    }
  }
} finally {
  CONFIG.BANK_WEEKLY_INTEREST_PERCENT = originalRate;
}
