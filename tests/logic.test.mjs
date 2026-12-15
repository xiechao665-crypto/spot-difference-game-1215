// Automated checks for Twin Lanterns rules and level data. Run: node tests/logic.test.mjs
import assert from 'node:assert/strict';
import { LEVELS } from '../game/src/scenes.js';
import {
  createRun, applyClick, useHint, tick, remainingCount, hitDifference, starsFor, formatClock,
} from '../game/src/logic.js';

let passed = 0;
function check(name, fn) { fn(); passed++; console.log(`ok - ${name}`); }

check('six levels, each with 7-8 in-bounds differences', () => {
  assert.equal(LEVELS.length, 6);
  for (const lv of LEVELS) {
    assert.ok(lv.differences.length >= 7 && lv.differences.length <= 8, lv.id);
    assert.equal(typeof lv.paint, 'function');
  }
});

check('clicking a difference centre finds it on both panels (shared coordinates)', () => {
  for (const lv of LEVELS) {
    const run = createRun(lv);
    const d = lv.differences[0];
    const ev = applyClick(lv, run, d.x, d.y);
    assert.equal(ev.type, 'found');
    assert.equal(remainingCount(lv, run), lv.differences.length - 1);
    assert.ok(run.score > 0);
  }
});

check('clicking empty sky is a wrong click with time and score penalty', () => {
  const lv = LEVELS[0];
  const run = createRun(lv);
  applyClick(lv, run, lv.differences[0].x, lv.differences[0].y);
  const before = { t: run.timeLeft, s: run.score };
  // (20, 400) is dock/sea corner far from every harbor difference ring.
  assert.equal(hitDifference(lv, run, 20, 400), null);
  const ev = applyClick(lv, run, 20, 400);
  assert.equal(ev.type, 'wrong');
  assert.equal(run.timeLeft, before.t - 5);
  assert.ok(run.score < before.s);
  assert.equal(run.streak, 0);
});

check('re-clicking a found difference is free (already)', () => {
  const lv = LEVELS[1];
  const run = createRun(lv);
  const d = lv.differences[2];
  applyClick(lv, run, d.x, d.y);
  const t = run.timeLeft;
  assert.equal(applyClick(lv, run, d.x, d.y).type, 'already');
  assert.equal(run.timeLeft, t);
  assert.equal(run.mistakes, 0);
});

check('finding every difference wins with a time bonus and stars', () => {
  for (const lv of LEVELS) {
    const run = createRun(lv);
    let ev;
    for (const d of lv.differences) ev = applyClick(lv, run, d.x, d.y);
    assert.equal(ev.type, 'won', lv.id);
    assert.equal(run.status, 'won');
    assert.ok(ev.timeBonus > 0);
    assert.equal(starsFor(lv, run), 3);
    assert.equal(applyClick(lv, run, 10, 10).type, 'ignored');
  }
});

check('clock running out loses; pause freezes the clock', () => {
  const run = createRun(LEVELS[0]);
  tick(run, LEVELS[0].seconds + 1);
  assert.equal(run.status, 'lost');
  const run2 = createRun(LEVELS[0]);
  run2.status = 'paused';
  tick(run2, 30);
  assert.equal(run2.timeLeft, LEVELS[0].seconds);
});

check('hints are limited to three and point at an unfound difference', () => {
  const lv = LEVELS[3];
  const run = createRun(lv);
  for (let i = 0; i < 3; i++) {
    const pick = useHint(lv, run);
    assert.ok(pick && !run.found.has(pick.id));
    applyClick(lv, run, pick.x, pick.y);
  }
  assert.equal(useHint(lv, run), null);
});

check('streak bonus grows with consecutive finds', () => {
  const lv = LEVELS[0];
  const run = createRun(lv);
  const a = applyClick(lv, run, lv.differences[0].x, lv.differences[0].y);
  const b = applyClick(lv, run, lv.differences[1].x, lv.differences[1].y);
  assert.ok(b.gained > a.gained);
  assert.equal(run.bestStreak, 2);
});

check('formatClock renders m:ss', () => {
  assert.equal(formatClock(83), '1:23');
  assert.equal(formatClock(0), '0:00');
  assert.equal(formatClock(600), '10:00');
});

console.log(`\n${passed} checks passed, 0 failed`);
