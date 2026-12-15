// Twin Lanterns UI: renders both panels, draws found/hint/wrong markers,
// runs the clock, and wires mouse, touch and keyboard input to logic.js.
import { LEVELS, drawScene } from './scenes.js';
import {
  createRun, applyClick, useHint, tick, remainingCount,
  starsFor, formatClock, PICTURE_W, PICTURE_H,
} from './logic.js';

const $ = (id) => document.getElementById(id);
const boards = [
  { canvas: $('board-left'), altered: false },
  { canvas: $('board-right'), altered: true },
];
for (const b of boards) b.ctx = b.canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot'); // start | play | market | end (screenshot staging)
let levelIndex = 0;
let run = null;
let totalScore = 0;
let completed = new Set();
let wrongMarks = []; // {x, y, until}
let hintUntil = 0;
let soundOn = true;
let audio = null;
let lastFrame = performance.now();

function assertBoards() {
  for (const b of boards) {
    if (b.canvas.width !== PICTURE_W || b.canvas.height !== PICTURE_H) {
      throw new Error('picture canvas size drifted from logic coordinates');
    }
  }
}
assertBoards();

function beep(freq, dur = 0.12, type = 'sine', gain = 0.06) {
  if (!soundOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* sound is decoration; never break play */ }
}
const sfx = {
  found: () => { beep(880, 0.12); setTimeout(() => beep(1318, 0.16), 70); },
  wrong: () => beep(160, 0.2, 'square', 0.04),
  hint: () => beep(1174, 0.18, 'triangle'),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, 0.22), i * 110)),
  lose: () => [392, 330, 262].forEach((f, i) => setTimeout(() => beep(f, 0.24, 'triangle'), i * 140)),
};

function level() { return LEVELS[levelIndex]; }

function startLevel(index, keepScore = true) {
  levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  if (!keepScore) { totalScore = 0; completed = new Set(); }
  run = createRun(level(), totalScore);
  wrongMarks = [];
  hintUntil = 0;
  hideCard();
  setMessage(`Level ${levelIndex + 1}: find ${level().differences.length} differences.`);
  render();
}

function setMessage(text) {
  $('message').textContent = text;
  $('status').textContent = text;
}

function drawMarkers(ctx, now) {
  const lv = level();
  for (const d of lv.differences) {
    if (!run.found.has(d.id)) continue;
    ctx.save();
    ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 + 5, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  if (run.hintId && now < hintUntil) {
    const d = lv.differences.find((x) => x.id === run.hintId);
    if (d) {
      const pulse = 1 + 0.16 * Math.sin(now / 160);
      ctx.save();
      ctx.strokeStyle = '#7d5ba6'; ctx.lineWidth = 4; ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  for (const m of wrongMarks) {
    if (now > m.until) continue;
    ctx.save();
    ctx.strokeStyle = '#c62828'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    const s = 13;
    ctx.beginPath();
    ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
    ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
    ctx.stroke();
    ctx.restore();
  }
}

function render(now = performance.now()) {
  const lv = level();
  for (const b of boards) {
    drawScene(b.ctx, lv, b.altered);
    drawMarkers(b.ctx, now);
  }
  const remaining = remainingCount(lv, run);
  $('hud-remaining').textContent = String(remaining);
  $('hud-time').textContent = formatClock(run.timeLeft);
  $('stat-time').classList.toggle('low', run.timeLeft <= 20 && run.status === 'playing');
  $('hud-score').textContent = String(run.score);
  $('hud-streak').textContent = `×${run.streak}`;
  $('level-name').textContent = `Level ${levelIndex + 1} · ${lv.title}`;
  $('level-sub').textContent = lv.subtitle;
  $('found-left').textContent = `Found ${run.found.size} of ${lv.differences.length}`;
  $('found-right').textContent = `${remaining} remaining`;
  $('progress-fill').style.width = `${(run.found.size / lv.differences.length) * 100}%`;
  $('btn-hint').textContent = `Hint (${run.hintsLeft})`;
  $('btn-hint').disabled = run.hintsLeft <= 0 || run.status !== 'playing';
  $('btn-pause').textContent = run.status === 'paused' ? 'Resume' : 'Pause';
  const dots = $('level-dots');
  dots.replaceChildren(...LEVELS.map((l, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dot' + (i === levelIndex ? ' active' : completed.has(i) ? ' done' : '');
    btn.textContent = completed.has(i) && i !== levelIndex ? '✓' : String(i + 1);
    btn.title = l.title;
    btn.setAttribute('aria-label', `Play level ${i + 1}: ${l.title}`);
    btn.addEventListener('click', () => startLevel(i));
    return btn;
  }));
}

function showCard({ title, body, stars = 0, score = '', buttons }) {
  $('card-title').textContent = title;
  $('card-body').innerHTML = body;
  $('card-stars').textContent = stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
  $('card-score').textContent = score;
  $('card-buttons').replaceChildren(...buttons.map(({ label, primary, onClick }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'action' + (primary ? ' primary' : '');
    btn.textContent = label;
    btn.addEventListener('click', onClick);
    return btn;
  }));
  $('overlay').classList.add('show');
}
function hideCard() { $('overlay').classList.remove('show'); }

function showStart() {
  showCard({
    title: 'Twin Lanterns',
    body: `Six hand-drawn scenes, each shown twice — with a handful of quiet changes.
      <ul class="rules">
        <li>Click a difference on <b>either</b> picture to ring it on both.</li>
        <li>Wrong clicks cost <b>5 seconds</b>. Streaks earn bonus points.</li>
        <li>Three hints per level; finishing fast earns a time bonus.</li>
      </ul>`,
    buttons: [{ label: 'Start finding', primary: true, onClick: () => startLevel(0, false) }],
  });
}

function onWin() {
  completed.add(levelIndex);
  totalScore = run.score;
  sfx.win();
  const stars = starsFor(level(), run);
  const last = levelIndex === LEVELS.length - 1;
  const ev = run.lastEvent;
  showCard({
    title: last ? 'Every lantern lit!' : `${level().title} complete!`,
    stars,
    body: `All ${level().differences.length} differences found with ${formatClock(run.timeLeft)} to spare
      (time bonus +${ev.timeBonus}). Mistakes: ${run.mistakes}. Best streak: ×${run.bestStreak}.`,
    score: `Score ${run.score}`,
    buttons: last
      ? [{ label: 'Play again from level 1', primary: true, onClick: () => startLevel(0, false) },
         { label: 'Replay this level', onClick: () => startLevel(levelIndex) }]
      : [{ label: `Next: ${LEVELS[levelIndex + 1].title}`, primary: true, onClick: () => startLevel(levelIndex + 1) },
         { label: 'Replay this level', onClick: () => startLevel(levelIndex) }],
  });
}

function onLose() {
  sfx.lose();
  const remaining = remainingCount(level(), run);
  showCard({
    title: 'Out of time',
    body: `${remaining} difference${remaining === 1 ? '' : 's'} still hiding in ${level().title}.
      The rings you found stay found in your score — try the scene once more.`,
    score: `Score ${run.score}`,
    buttons: [
      { label: 'Try again', primary: true, onClick: () => startLevel(levelIndex) },
      { label: 'Back to level 1', onClick: () => startLevel(0, false) },
    ],
  });
}

function handleClick(board, event) {
  if (!run || run.status !== 'playing') return;
  const rect = board.canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * PICTURE_W;
  const y = (event.clientY - rect.top) / rect.height * PICTURE_H;
  const ev = applyClick(level(), run, x, y);
  if (ev.type === 'found') {
    sfx.found();
    const d = level().differences.find((z) => z.id === ev.id);
    setMessage(`Found it — ${d.label.toLowerCase()}. +${ev.gained} · ${ev.remaining} remaining.`);
  } else if (ev.type === 'won') {
    setMessage('That was the last one!');
    render();
    onWin();
    return;
  } else if (ev.type === 'wrong') {
    sfx.wrong();
    wrongMarks.push({ x, y, until: performance.now() + 900 });
    setMessage(`Not a difference — minus ${ev.penaltySeconds} seconds.`);
    if (run.status === 'lost') { render(); onLose(); return; }
  } else if (ev.type === 'already') {
    setMessage('Already ringed — keep looking.');
  }
  render();
}
for (const b of boards) b.canvas.addEventListener('pointerdown', (e) => handleClick(b, e));

function doHint() {
  const pick = useHint(level(), run);
  if (!pick) { setMessage('No hints left on this level.'); return; }
  hintUntil = performance.now() + 2600;
  sfx.hint();
  setMessage('A violet ring pulses around one difference…');
  render();
}
function togglePause() {
  if (run.status === 'playing') {
    run.status = 'paused';
    showCard({
      title: 'Paused',
      body: 'The pictures are covered while the clock rests.',
      buttons: [{ label: 'Resume', primary: true, onClick: togglePause }],
    });
  } else if (run.status === 'paused') {
    run.status = 'playing';
    hideCard();
  }
  render();
}
$('btn-hint').addEventListener('click', doHint);
$('btn-pause').addEventListener('click', togglePause);
$('btn-restart').addEventListener('click', () => startLevel(levelIndex));
$('btn-sound').addEventListener('click', () => {
  soundOn = !soundOn;
  $('btn-sound').textContent = soundOn ? 'Sound: on' : 'Sound: off';
});
document.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') doHint();
  else if (k === 'p' || k === 'escape') togglePause();
  else if (k === 'r') startLevel(levelIndex);
  else if (/^[1-6]$/.test(k)) startLevel(Number(k) - 1);
});

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (run && !shotMode) {
    const before = run.status;
    tick(run, dt);
    if (before === 'playing' && run.status === 'lost') { render(now); onLose(); }
    else if (run.status === 'playing' || wrongMarks.some((m) => now < m.until)
      || (run.hintId && now < hintUntil)) render(now);
  }
  requestAnimationFrame(frame);
}

// Screenshot staging: deterministic, honest renders of real game states.
function stageShot() {
  if (shotMode === 'start') {
    startLevel(0, false);
    showStart();
  } else if (shotMode === 'play') {
    startLevel(0, false);
    for (const d of level().differences.slice(0, 3)) applyClick(level(), run, d.x, d.y);
    run.timeLeft = 83;
    setMessage('Found it — a cottage window goes dark. 5 remaining.');
    render();
  } else if (shotMode === 'market') {
    completed = new Set([0, 1, 2]);
    startLevel(3);
    totalScore = 2150; run.score = 2150;
    for (const d of level().differences.slice(0, 2)) applyClick(level(), run, d.x, d.y);
    run.timeLeft = 96;
    setMessage('Found it — a lantern goes missing. 5 remaining.');
    render();
  } else if (shotMode === 'end') {
    completed = new Set([0, 1, 2, 3, 4]);
    startLevel(5);
    run.score = 6425;
    for (const d of level().differences) applyClick(level(), run, d.x, d.y);
    render();
    onWin();
  } else if (params.has('level')) {
    startLevel(Number(params.get('level')) - 1 || 0, false);
  } else {
    startLevel(0, false);
    showStart();
  }
}
stageShot();
requestAnimationFrame(frame);

// Exposed for automated checks; harmless in play.
window.__twinLanterns = { LEVELS, getRun: () => run, startLevel, applyClick };
