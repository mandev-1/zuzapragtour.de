// npm run test:plan
import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAN } from './plan.ts';
import { nextRun, phaseOn, pragueDay, resolve } from './schedule.ts';

const market = (day) => phaseOn(PLAN.christmasMarket.phases, day);

test('moving dates', () => {
  assert.equal(resolve('advent', 2022), '2022-11-27'); // Christmas Day on a Sunday
  assert.equal(resolve('advent-1', 2025), '2025-11-29');
  assert.equal(resolve('advent-1', 2026), '2026-11-28');
  assert.equal(resolve('advent', 2027), '2027-11-28');
  assert.equal(resolve('easter', 2026), '2026-04-05');
  assert.equal(resolve('easter', 2027), '2027-03-28');
  assert.equal(resolve('02-29', 2027), '2027-02-28');
  assert.equal(resolve('02-29', 2028), '2028-02-29');
  assert.throws(() => resolve('soon', 2027));
});

test('the market offer ends before 6 January and returns every year', () => {
  for (const year of [2027, 2028, 2029, 2040]) {
    assert.equal(market(`${year}-01-01`), 'last');
    assert.equal(market(`${year}-01-05`), 'last');
    assert.equal(market(`${year}-01-06`), null);
    assert.equal(market(`${year}-07-01`), null);
    assert.equal(market(`${year}-09-22`), null);
    assert.equal(market(`${year}-09-23`), 'early');
    assert.equal(market(`${year}-10-31`), 'early');
    assert.equal(market(`${year}-11-01`), 'soon');
    assert.equal(market(resolve('advent-2', year)), 'soon');
    assert.equal(market(resolve('advent-1', year)), 'open');
    assert.equal(market(`${year}-12-27`), 'last');
  }
});

test('winter runs over New Year, one-off dates never return', () => {
  const winter = (day) => phaseOn(PLAN.winter.phases, day);
  assert.deepEqual(['2027-11-30', '2027-12-01', '2028-02-29', '2028-03-01'].map(winter), [null, 'on', 'on', null]);
  const once = PLAN.winterHomepage.phases;
  assert.deepEqual(['2027-01-06', '2027-01-07', '2028-01-01'].map((d) => phaseOn(once, d)), ['on', null, null]);
  assert.equal(nextRun(once.on, '2027-01-07'), null);
});

test('days change at midnight in Prague', () => {
  assert.equal(pragueDay(new Date('2027-01-05T22:59:00Z')), '2027-01-05');
  assert.equal(pragueDay(new Date('2027-01-05T23:00:00Z')), '2027-01-06');
});

test('phases of one entry never overlap', () => {
  for (const [name, { phases }] of Object.entries(PLAN)) {
    for (let ms = Date.UTC(2026, 11, 1); ms < Date.UTC(2031, 0, 1); ms += 86_400_000) {
      const day = new Date(ms).toISOString().slice(0, 10);
      const running = Object.values(phases).filter((p) => { const run = nextRun(p, day); return run && run[0] <= day; });
      assert.ok(running.length <= 1, `${name} ${day}`);
    }
  }
});
