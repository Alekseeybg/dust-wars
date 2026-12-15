import { mkdirSync, writeFileSync } from 'node:fs';
import { play, modes } from './strategies.mjs';

const [count = 64, debt, deadline] = process.argv.slice(2).map(Number);
const policy = process.env.POLICY ?? 'review';
if (!['ignore', 'review', 'immediate'].includes(policy)) throw Error('Invalid collection policy');
if (!Number.isSafeInteger(count) || count < 1) throw Error('Expected positive seed count');
const dir = '.tmp/simulation';
mkdirSync(dir, { recursive: true });
const summary = ['debt,deadline,policy,mode,runs,wins,winPercent'];
for (const startingDebt of debt === undefined ? [10000, 15000, 20000, 25000] : [debt]) {
  for (const days of deadline === undefined ? [30, 45, 60, 75, 90] : [deadline]) {
    const rows = ['seed,mode,win,day,misses,visits,cash,debt'];
    for (const mode of modes) {
      let wins = 0;
      for (let n = 0; n < count; n++) {
        const result = play(13001 + n, mode, { startingDebt, deadline: days }, policy);
        rows.push(Object.values(result).join(','));
        wins += result.win;
      }
      summary.push(
        [startingDebt, days, policy, mode, count, wins, ((100 * wins) / count).toFixed(2)].join(
          ',',
        ),
      );
    }
    writeFileSync(
      dir + '/' + policy + '-' + startingDebt + '-' + days + '.csv',
      rows.join('\n') + '\n',
    );
    console.log(startingDebt, days, rows.length - 1, 'campaigns');
  }
}
writeFileSync(dir + '/summary-' + policy + '.csv', summary.join('\n') + '\n');
