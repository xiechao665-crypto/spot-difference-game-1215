// Pure game rules for Twin Lanterns: no DOM, no canvas, fully testable in Node.
// A level is { id, title, seconds, differences: [{ id, x, y, r, label }] } where
// x/y/r live in the shared 560x420 picture coordinate space of both panels.

export const PICTURE_W = 560;
export const PICTURE_H = 420;
export const WRONG_TIME_PENALTY = 5;
export const WRONG_SCORE_PENALTY = 60;
export const FIND_SCORE = 200;
export const HINT_SCORE_COST = 40;

export function validateLevel(level) {
  if (!level || typeof level.id !== 'string' || !Array.isArray(level.differences)) {
    throw new TypeError('level needs an id and a differences array');
  }
  const seen = new Set();
  for (const d of level.differences) {
    if (seen.has(d.id)) throw new Error(`duplicate difference id ${d.id} in ${level.id}`);
    seen.add(d.id);
    if (!(d.x >= 0 && d.x <= PICTURE_W && d.y >= 0 && d.y <= PICTURE_H)) {
      throw new Error(`difference ${d.id} in ${level.id} is outside the picture`);
    }
    if (!(d.r >= 14 && d.r <= 64)) throw new Error(`difference ${d.id} radius out of range`);
  }
  if (level.differences.length < 5) throw new Error(`level ${level.id} needs at least 5 differences`);
  return level;
}

export function createRun(level, carriedScore = 0) {
  validateLevel(level);
  return {
    levelId: level.id,
    found: new Set(),
    mistakes: 0,
    hintsLeft: 3,
    hintId: null,
    streak: 0,
    bestStreak: 0,
    score: carriedScore,
    levelScore: 0,
    timeLeft: level.seconds,
    status: 'playing', // playing | won | lost | paused
    lastEvent: null,
  };
}

export function remainingCount(level, run) {
  return level.differences.length - run.found.size;
}

// Nearest unfound difference whose ring contains the point, or null.
export function hitDifference(level, run, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of level.differences) {
    if (run.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

export function alreadyFoundAt(level, run, x, y) {
  return level.differences.some(
    (d) => run.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r,
  );
}

// Apply one click in picture coordinates. Returns an event describing the outcome.
export function applyClick(level, run, x, y) {
  if (run.status !== 'playing') return { type: 'ignored', reason: run.status };
  if (x < 0 || x > PICTURE_W || y < 0 || y > PICTURE_H) return { type: 'ignored', reason: 'outside' };
  const hit = hitDifference(level, run, x, y);
  if (hit) {
    run.found.add(hit.id);
    run.streak += 1;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const streakBonus = (run.streak - 1) * 25;
    const gained = FIND_SCORE + streakBonus;
    run.score += gained;
    run.levelScore += gained;
    if (run.hintId === hit.id) run.hintId = null;
    const done = remainingCount(level, run) === 0;
    if (done) {
      const timeBonus = Math.ceil(run.timeLeft) * 10;
      run.score += timeBonus;
      run.levelScore += timeBonus;
      run.status = 'won';
      run.lastEvent = { type: 'won', id: hit.id, gained, timeBonus };
    } else {
      run.lastEvent = { type: 'found', id: hit.id, gained, remaining: remainingCount(level, run) };
    }
    return run.lastEvent;
  }
  if (alreadyFoundAt(level, run, x, y)) {
    run.lastEvent = { type: 'already', x, y };
    return run.lastEvent;
  }
  run.mistakes += 1;
  run.streak = 0;
  run.timeLeft = Math.max(0, run.timeLeft - WRONG_TIME_PENALTY);
  const lost = Math.min(WRONG_SCORE_PENALTY, run.levelScore);
  run.score -= lost;
  run.levelScore -= lost;
  if (run.timeLeft <= 0) run.status = 'lost';
  run.lastEvent = { type: 'wrong', x, y, penaltySeconds: WRONG_TIME_PENALTY };
  return run.lastEvent;
}

export function useHint(level, run) {
  if (run.status !== 'playing' || run.hintsLeft <= 0) return null;
  const unfound = level.differences.filter((d) => !run.found.has(d.id));
  if (unfound.length === 0) return null;
  // Hint the difference nearest the picture centre: helpful, never the only one left hidden in a corner.
  const pick = unfound.slice().sort(
    (a, b) => Math.hypot(a.x - PICTURE_W / 2, a.y - PICTURE_H / 2)
      - Math.hypot(b.x - PICTURE_W / 2, b.y - PICTURE_H / 2),
  )[0];
  run.hintsLeft -= 1;
  run.hintId = pick.id;
  const cost = Math.min(HINT_SCORE_COST, run.levelScore);
  run.score -= cost;
  run.levelScore -= cost;
  run.lastEvent = { type: 'hint', id: pick.id };
  return pick;
}

export function tick(run, dtSeconds) {
  if (run.status !== 'playing') return run.status;
  run.timeLeft = Math.max(0, run.timeLeft - dtSeconds);
  if (run.timeLeft <= 0) run.status = 'lost';
  return run.status;
}

export function starsFor(level, run) {
  if (run.status !== 'won') return 0;
  if (run.mistakes === 0 && run.hintsLeft === 3) return 3;
  if (run.mistakes <= 2) return 2;
  return 1;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
