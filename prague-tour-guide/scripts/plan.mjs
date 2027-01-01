// Calendar of the website (src/plan/plan.ts): npm run plan, or npm run plan -- 2027-12-01
import { PLAN } from '../src/plan/plan.ts';
import { nextRun, pragueDay } from '../src/plan/schedule.ts';

const day = process.argv[2] ?? pragueDay(new Date());
if (!/^\d{4}-\d\d-\d\d$/.test(day)) throw new Error('Datum piš jako 2027-12-01.');
console.log(`Plán webu k ${day}\n`);
for (const [name, { about, phases }] of Object.entries(PLAN)) {
  console.log(`${name}: ${about}`);
  const runs = Object.entries(phases).map(([phase, range]) => ({ phase, run: nextRun(range, day) }));
  runs.sort((a, b) => (a.run?.[0] ?? '9').localeCompare(b.run?.[0] ?? '9'));
  for (const { phase, run } of runs) {
    console.log(run ? `  ${run[0] <= day ? '●' : '○'} ${phase.padEnd(6)} ${run[0]} až ${run[1]}` : `  – ${phase.padEnd(6)} už skončilo`);
  }
  console.log('');
}
