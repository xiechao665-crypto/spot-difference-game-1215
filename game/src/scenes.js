// Six hand-drawn procedural scenes. Each painter draws the same picture twice:
// the left panel with an empty flag set, the right panel with every difference
// id switched on, so each listed difference is exactly one visible change.
import { validateLevel } from './logic.js';

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const TAU = Math.PI * 2;
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, fill) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function sky(c, top, mid, bottom) {
  const g = c.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, bottom);
  rect(c, 0, 0, 560, 420, g);
}
function cloud(c, x, y, s, fill = 'rgba(255,255,255,.92)') {
  ell(c, x, y, 42 * s, 17 * s, fill); ell(c, x - 30 * s, y + 5 * s, 28 * s, 13 * s, fill);
  ell(c, x + 32 * s, y + 5 * s, 30 * s, 14 * s, fill); ell(c, x + 2 * s, y - 12 * s, 27 * s, 16 * s, fill);
}
function bird(c, x, y, s, stroke = '#33506b') {
  c.strokeStyle = stroke; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath();
  c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function pine(c, x, y, s, dark = '#1e5c46', light = '#2e7d5b') {
  rect(c, x - 4 * s, y - 18 * s, 8 * s, 20 * s, '#6b4632');
  tri(c, x, y - 96 * s, x - 30 * s, y - 34 * s, x + 30 * s, y - 34 * s, dark);
  tri(c, x, y - 78 * s, x - 36 * s, y - 14 * s, x + 36 * s, y - 14 * s, light);
  tri(c, x, y - 56 * s, x - 40 * s, y + 2 * s, x + 40 * s, y + 2 * s, dark);
}
function roundTree(c, x, y, s, leaf = '#3f9e57', leaf2 = '#57b96b') {
  rect(c, x - 6 * s, y - 52 * s, 12 * s, 54 * s, '#7a4b2d');
  circ(c, x, y - 92 * s, 46 * s, leaf); circ(c, x - 38 * s, y - 66 * s, 32 * s, leaf2);
  circ(c, x + 38 * s, y - 66 * s, 33 * s, leaf); circ(c, x + 4 * s, y - 118 * s, 30 * s, leaf2);
}
function house(c, x, y, w, h, wall, roof, lit = '#ffd873') {
  rect(c, x, y, w, h, wall);
  tri(c, x - 10, y + 4, x + w / 2, y - h * 0.62, x + w + 10, y + 4, roof);
  rrect(c, x + w * 0.38, y + h * 0.42, w * 0.24, h * 0.58, 5, '#5b3a29');
  circ(c, x + w * 0.56, y + h * 0.72, 3, '#ffd873');
  rrect(c, x + w * 0.1, y + h * 0.24, w * 0.2, h * 0.26, 3, Array.isArray(lit) ? lit[0] : lit);
  rrect(c, x + w * 0.7, y + h * 0.24, w * 0.2, h * 0.26, 3, Array.isArray(lit) ? lit[1] : lit);
  line(c, x + w * 0.2, y + h * 0.24, x + w * 0.2, y + h * 0.5, '#8a6a4a', 2);
  line(c, x + w * 0.8, y + h * 0.24, x + w * 0.8, y + h * 0.5, '#8a6a4a', 2);
}
function lantern(c, x, y, r, fill, glow = true) {
  if (glow) circ(c, x, y, r * 2.1, 'rgba(255,190,90,.20)');
  ell(c, x, y, r * 0.82, r, fill);
  c.strokeStyle = 'rgba(120,40,30,.45)'; c.lineWidth = 1.6;
  for (const k of [-0.45, 0, 0.45]) {
    c.beginPath(); c.ellipse(x, y, Math.max(2, r * 0.82 * (1 - Math.abs(k))), r, 0, 0, TAU); c.stroke();
  }
  rect(c, x - r * 0.34, y - r - 4, r * 0.68, 6, '#8a3b2e');
  rect(c, x - r * 0.34, y + r - 2, r * 0.68, 6, '#8a3b2e');
  line(c, x, y + r + 4, x, y + r + 16, '#e8b34b', 3);
}
function cat(c, x, y, s, fur = '#f2a65a', stripe = '#c9742f') {
  ell(c, x, y, 34 * s, 20 * s, fur); // body
  circ(c, x + 30 * s, y - 16 * s, 17 * s, fur); // head
  tri(c, x + 18 * s, y - 28 * s, x + 22 * s, y - 44 * s, x + 30 * s, y - 30 * s, fur);
  tri(c, x + 34 * s, y - 30 * s, x + 44 * s, y - 42 * s, x + 46 * s, y - 26 * s, fur);
  c.strokeStyle = fur; c.lineWidth = 9 * s; c.lineCap = 'round'; c.beginPath();
  c.moveTo(x - 30 * s, y - 4 * s); c.quadraticCurveTo(x - 52 * s, y - 26 * s, x - 40 * s, y - 44 * s); c.stroke();
  for (const dx of [-14, 0, 14]) line(c, x + dx * s, y - 17 * s, x + dx * s, y - 4 * s, stripe, 4 * s);
  circ(c, x + 36 * s, y - 18 * s, 2.6 * s, '#263238');
  line(c, x + 44 * s, y - 10 * s, x + 54 * s, y - 12 * s, '#8a6a4a', 1.6);
  line(c, x + 44 * s, y - 7 * s, x + 54 * s, y - 5 * s, '#8a6a4a', 1.6);
  ell(c, x + 22 * s, y + 17 * s, 13 * s, 6 * s, fur);
  ell(c, x - 18 * s, y + 17 * s, 13 * s, 6 * s, fur);
}
function flowers(c, seed, y0, y1, n, colors) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = 14 + r() * 532; const y = y0 + r() * (y1 - y0); const col = colors[i % colors.length];
    line(c, x, y + 7, x, y, '#2e7d4f', 2);
    for (let p = 0; p < 5; p++) circ(c, x + Math.cos(p * TAU / 5) * 4, y + Math.sin(p * TAU / 5) * 4, 3.4, col);
    circ(c, x, y, 2.6, '#fff3b0');
  }
}
function stars(c, seed, n, ymax = 210) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * 560; const y = r() * ymax; const s = 1 + r() * 2;
    circ(c, x, y, s, `rgba(255,246,200,${0.45 + r() * 0.55})`);
  }
}

// ---------------- Level 1: Harbor Dawn ----------------
function paintHarbor(c, f) {
  sky(c, '#7ec8e8', '#bfe6f2', '#ffe3b3');
  circ(c, 468, 70, 52, 'rgba(255,214,120,.35)');
  circ(c, 468, 70, 34, f.has('sun') ? '#ff7d9c' : '#ffb84d');
  cloud(c, 110, 62, 1); cloud(c, 300, 44, 0.75); cloud(c, 205, 108, 0.6, 'rgba(255,255,255,.8)');
  bird(c, 250, 92, 1); bird(c, 292, 118, 0.8);
  if (!f.has('gull')) bird(c, 356, 78, 1.15);
  // distant hills + shore houses
  ell(c, 60, 252, 190, 62, '#7fb08a'); ell(c, 520, 258, 180, 56, '#6da37e');
  house(c, 28, 196, 74, 58, '#fff2d8', '#c65b4e', [f.has('window') ? '#7d8aa0' : '#ffd873', '#ffd873']);
  house(c, 112, 210, 58, 46, '#ffe0d1', '#8a5aa8');
  roundTree(c, 196, 258, 0.72);
  // lighthouse
  const lh = f.has('lighthouse') ? '#7d5ba6' : '#2a9d8f';
  rect(c, 488, 150, 40, 112, '#fdfdf8');
  rect(c, 488, 172, 40, 20, lh); rect(c, 488, 212, 40, 20, lh);
  rect(c, 482, 132, 52, 18, '#37474f');
  rrect(c, 498, 106, 20, 28, 4, '#ffd873');
  tri(c, 492, 108, 508, 84, 524, 108, '#c65b4e');
  rrect(c, 500, 232, 16, 30, 6, '#5b3a29');
  // sea
  const sea = c.createLinearGradient(0, 262, 0, 420);
  sea.addColorStop(0, '#3d9db8'); sea.addColorStop(1, '#1d6f8e');
  rect(c, 0, 262, 560, 158, sea);
  ell(c, 468, 292, 46, 7, 'rgba(255,200,110,.55)');
  ell(c, 468, 316, 34, 6, 'rgba(255,200,110,.4)');
  ell(c, 468, 342, 24, 5, 'rgba(255,200,110,.3)');
  const r = rng(11);
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2.4; c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = r() * 540; const y = 276 + r() * 132; const w = 16 + r() * 30;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 5, x + w, y); c.stroke();
  }
  // sailboat
  line(c, 238, 176, 238, 306, '#6b4632', 5);
  tri(c, 246, 186, 246, 292, 318, 292, '#ffffff');
  tri(c, 230, 198, 230, 292, 172, 292, '#fff6e3');
  if (!f.has('sailStripe')) {
    c.save(); c.beginPath(); c.moveTo(246, 186); c.lineTo(246, 292); c.lineTo(318, 292); c.closePath(); c.clip();
    rect(c, 246, 238, 80, 17, '#e4572e'); c.restore();
  }
  if (!f.has('flag')) tri(c, 238, 176, 238, 192, 268, 184, '#e4572e');
  else tri(c, 238, 176, 238, 192, 268, 184, '#2a9d8f');
  c.fillStyle = f.has('hull') ? '#7d5ba6' : '#c65b4e';
  c.beginPath(); c.moveTo(158, 300); c.lineTo(332, 300); c.lineTo(306, 336); c.lineTo(186, 336); c.closePath(); c.fill();
  rect(c, 158, 300, 174, 9, '#8a3b2e');
  circ(c, 212, 318, 8, '#fff2d8'); circ(c, 246, 318, 8, '#fff2d8'); circ(c, 280, 318, 8, '#fff2d8');
  ell(c, 246, 352, 92, 8, 'rgba(255,255,255,.35)');
  // buoy + crates on dock
  circ(c, 392, 356, 17, f.has('buoy') ? '#ffd23f' : '#e4572e');
  rect(c, 375, 350, 34, 9, '#ffffff');
  circ(c, 392, 334, 6, '#37474f');
  rect(c, 0, 384, 150, 36, '#8a6544');
  for (let x = 8; x < 150; x += 30) line(c, x, 384, x, 420, '#6f4e33', 3);
  rrect(c, 22, 344, 44, 42, 4, '#b07d4f'); line(c, 22, 344, 66, 386, '#8a5f38', 4); line(c, 66, 344, 22, 386, '#8a5f38', 4);
  rrect(c, 72, 356, 36, 30, 4, '#c98f5a');
  circ(c, 44, 332, 13, '#e8b34b'); circ(c, 66, 336, 11, '#f2c14e');
}

// ---------------- Level 2: Garden Tea ----------------
function paintGarden(c, f) {
  sky(c, '#8fd3f4', '#cdeffd', '#fef9d8');
  circ(c, 74, 66, 30, '#ffd23f'); circ(c, 74, 66, 46, 'rgba(255,210,63,.3)');
  cloud(c, 250, 56, 0.9); cloud(c, 452, 84, 0.7);
  bird(c, 360, 60, 0.9);
  ell(c, 90, 300, 260, 120, '#8ed081'); ell(c, 500, 310, 260, 120, '#79c26e');
  rect(c, 0, 300, 560, 120, '#6fbf5e');
  // fence
  for (let x = 6; x < 560; x += 42) {
    rrect(c, x, 238, 20, 74, 7, '#fdf6e9');
  }
  rect(c, 0, 256, 560, 9, '#f3e5c8'); rect(c, 0, 286, 560, 9, '#f3e5c8');
  // big tree with apples + swing
  roundTree(c, 104, 316, 1.25);
  const apples = [[66, 196], [118, 176], [146, 222], [88, 240], [132, 262]];
  apples.forEach(([x, y], i) => {
    if (f.has('apple') && i === 1) return;
    circ(c, x, y, 9, '#e4572e'); line(c, x, y - 9, x + 3, y - 15, '#5b3a29', 2.4);
  });
  line(c, 150, 232, 196, 300, '#8a6a4a', 3); line(c, 226, 232, 226, 300, '#8a6a4a', 3);
  rrect(c, 188, 298, 48, 10, 4, f.has('swing') ? '#7d5ba6' : '#b07d4f');
  // house corner
  house(c, 428, 168, 104, 92, '#fff2d8', '#c65b4e');
  // tea table
  ell(c, 330, 372, 108, 16, 'rgba(0,0,0,.14)');
  rect(c, 322, 322, 16, 52, '#8a6544');
  ell(c, 330, 322, 96, 20, '#ffffff');
  ell(c, 330, 318, 96, 20, '#fdf6e9');
  // umbrella
  line(c, 330, 318, 330, 196, '#8a6544', 5);
  const umb = f.has('umbrella') ? '#2a9d8f' : '#ef6f9c';
  c.fillStyle = umb; c.beginPath(); c.moveTo(216, 222);
  c.quadraticCurveTo(330, 140, 444, 222);
  for (let i = 0; i < 6; i++) c.quadraticCurveTo(444 - i * 38 - 19, 206, 444 - (i + 1) * 38, 222);
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.beginPath(); c.moveTo(292, 196); c.quadraticCurveTo(330, 158, 368, 196);
  c.quadraticCurveTo(349, 208, 330, 196); c.quadraticCurveTo(311, 208, 292, 196); c.fill();
  circ(c, 330, 168, 7, '#ffd23f');
  // teapot + cups + cake
  ell(c, 292, 300, 27, 20, f.has('teapot') ? '#7d5ba6' : '#e4572e');
  tri(c, 268, 296, 248, 286, 270, 308, f.has('teapot') ? '#7d5ba6' : '#e4572e');
  c.strokeStyle = '#8a3b2e'; c.lineWidth = 5; c.beginPath(); c.arc(320, 300, 13, -1.1, 1.1); c.stroke();
  circ(c, 292, 280, 7, '#8a3b2e');
  for (const x of [344, 386]) {
    rrect(c, x - 14, 302, 28, 15, 5, '#ffffff'); ell(c, x, 303, 14, 4, '#b07d4f');
  }
  if (!f.has('cup')) { rrect(c, 410 - 14, 306, 28, 15, 5, '#ffffff'); ell(c, 410, 307, 14, 4, '#b07d4f'); }
  rrect(c, 352, 282, 44, 10, 4, '#f7c8d8'); rrect(c, 358, 268, 32, 15, 4, '#fff2d8');
  circ(c, 374, 262, 7, '#e4572e');
  // cat + watering can + flowers
  cat(c, 452, 372, 0.95, f.has('cat') ? '#9aa5b1' : '#f2a65a', f.has('cat') ? '#6b7684' : '#c9742f');
  rrect(c, 150, 362, 40, 34, 7, '#2a9d8f');
  tri(c, 150, 370, 122, 352, 152, 386, '#2a9d8f');
  c.strokeStyle = '#2a9d8f'; c.lineWidth = 6; c.beginPath(); c.arc(170, 360, 17, Math.PI, TAU); c.stroke();
  flowers(c, 23, 330, 408, 34, ['#ef6f9c', '#ffd23f', '#ffffff', '#b388eb']);
}

// ---------------- Level 3: Mountain Cabin ----------------
function paintCabin(c, f) {
  sky(c, '#a8d8f0', '#dff3fb', '#fff3d6');
  circ(c, 496, 62, 27, '#ffd23f');
  cloud(c, 120, 58, 0.85); cloud(c, 330, 42, 0.65);
  // peaks
  tri(c, -20, 300, 150, 78, 320, 300, '#7d9bb8');
  tri(c, 110, 118, 150, 78, 192, 118, '#ffffff');
  tri(c, 110, 118, 132, 104, 150, 120, 168, 104, '#eef6fb');
  tri(c, 190, 300, 380, 58, 570, 300, '#6b8cae');
  tri(c, 336, 104, 380, 58, 426, 104, '#ffffff');
  if (!f.has('snowcap')) tri(c, 352, 140, 380, 108, 410, 140, '#ffffff');
  tri(c, 60, 300, 230, 150, 400, 300, '#8fb0c9');
  // meadow + lake
  rect(c, 0, 296, 560, 124, '#79b473');
  ell(c, 400, 372, 168, 44, '#5db6d6');
  ell(c, 400, 364, 140, 34, '#79c8e4');
  const r = rng(31);
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2.4;
  for (let i = 0; i < 14; i++) {
    const x = 270 + r() * 250; const y = 344 + r() * 52;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 22 + r() * 26, y); c.stroke();
  }
  // cabin
  rect(c, 92, 252, 168, 104, '#a9744f');
  for (let y = 266; y < 352; y += 16) line(c, 92, y, 260, y, '#8a5a3a', 3);
  tri(c, 74, 256, 176, 182, 278, 256, f.has('roof') ? '#2a7d8f' : '#8a4b3a');
  rect(c, 222, 196, 26, 44, '#9aa5b1');
  if (!f.has('smoke')) {
    circ(c, 238, 178, 13, 'rgba(255,255,255,.9)'); circ(c, 252, 156, 17, 'rgba(255,255,255,.8)');
    circ(c, 272, 130, 21, 'rgba(255,255,255,.65)');
  }
  rrect(c, 156, 286, 42, 70, 6, '#5b3a29');
  circ(c, 188, 322, 4, '#ffd873');
  rrect(c, 108, 278, 34, 34, 4, f.has('cabinWindow') ? '#546e7a' : '#ffd873');
  line(c, 125, 278, 125, 312, '#8a6a4a', 3); line(c, 108, 295, 142, 295, '#8a6a4a', 3);
  rrect(c, 212, 278, 34, 34, 4, '#ffd873');
  line(c, 229, 278, 229, 312, '#8a6a4a', 3);
  // wood pile + axe stump
  for (let i = 0; i < 6; i++) {
    const x = 282 + (i % 3) * 24; const y = 340 - Math.floor(i / 3) * 22;
    circ(c, x, y, 11, '#c98f5a'); circ(c, x, y, 6, '#e8c39a');
  }
  // pines
  pine(c, 52, 356, 1.15); pine(c, 316, 330, 0.85); pine(c, 520, 340, 1.0);
  if (!f.has('pine')) pine(c, 448, 322, 0.7);
  // deer
  const dx = 118; const dy = 392;
  ell(c, dx, dy, 34, 19, '#b07d4f');
  line(c, dx + 26, dy - 10, dx + 42, dy - 34, '#b07d4f', 13);
  ell(c, dx + 50, dy - 38, 15, 10, '#c98f5a');
  circ(c, dx + 54, dy - 40, 3, '#263238'); circ(c, dx + 63, dy - 34, 3.4, '#5b3a29');
  if (!f.has('antler')) {
    line(c, dx + 42, dy - 46, dx + 34, dy - 66, '#8a6544', 4);
    line(c, dx + 38, dy - 56, dx + 26, dy - 60, '#8a6544', 3);
    line(c, dx + 50, dy - 48, dx + 48, dy - 70, '#8a6544', 4);
    line(c, dx + 49, dy - 60, dx + 60, dy - 66, '#8a6544', 3);
  }
  for (const lx of [-22, -10, 16, 26]) line(c, dx + lx, dy + 14, dx + lx, dy + 30, '#8a5a3a', 6);
  circ(c, dx - 8, dy - 6, 5, '#fff2d8'); circ(c, dx + 10, dy + 2, 4, '#fff2d8');
  // boat on lake + duck
  c.fillStyle = f.has('canoe') ? '#e4572e' : '#2a9d8f';
  c.beginPath(); c.moveTo(330, 384); c.lineTo(438, 384); c.lineTo(416, 402); c.lineTo(352, 402); c.closePath(); c.fill();
  line(c, 392, 382, 420, 356, '#8a6544', 5); ell(c, 424, 352, 10, 6, '#b07d4f');
  ell(c, 486, 398, 17, 10, '#ffffff'); circ(c, 500, 388, 8, '#ffffff');
  tri(c, 506, 388, 518, 392, 506, 396, '#f2a65a');
  flowers(c, 37, 356, 412, 20, ['#ffffff', '#ffd23f', '#ef6f9c']);
}

// ---------------- Level 4: Night Market ----------------
function paintMarket(c, f) {
  sky(c, '#1d2a52', '#33477d', '#5b4a7d');
  stars(c, 41, 90);
  circ(c, 486, 64, 30, '#fdf6d8');
  if (!f.has('moon')) circ(c, 472, 56, 26, '#33477d');
  // rooftops silhouette
  rect(c, 0, 150, 120, 160, '#26335c'); rect(c, 440, 140, 120, 170, '#26335c');
  tri(c, -10, 152, 60, 108, 130, 152, '#1a2447'); tri(c, 430, 142, 500, 98, 570, 142, '#1a2447');
  for (const [x, y] of [[26, 186], [66, 216], [466, 182], [506, 222], [30, 252], [510, 262]]) {
    rrect(c, x, y, 20, 26, 3, '#ffd873');
  }
  rect(c, 0, 330, 560, 90, '#3a3358');
  ell(c, 280, 392, 300, 34, '#463d68');
  // lantern strings
  const cols = ['#ff6b6b', '#ffd23f', '#ff9f68', '#ef6f9c', '#6bcbef'];
  for (let row = 0; row < 2; row++) {
    const y0 = 96 + row * 58;
    c.strokeStyle = 'rgba(20,16,40,.8)'; c.lineWidth = 2.6; c.beginPath();
    c.moveTo(-6, y0 - 26); c.quadraticCurveTo(280, y0 + 34, 566, y0 - 26); c.stroke();
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const x = -6 + t * 572;
      const y = (1 - t) * (1 - t) * (y0 - 26) + 2 * (1 - t) * t * (y0 + 34) + t * t * (y0 - 26);
      if (f.has('lantern') && row === 0 && i === 3) continue;
      const col = f.has('lanternColor') && row === 1 && i === 2 ? '#7be495' : cols[(i + row * 2) % cols.length];
      lantern(c, x, y + 20, 17, col);
    }
  }
  // stalls
  function stall(x, awning, sign) {
    rect(c, x, 252, 150, 92, '#6b4a35');
    rect(c, x + 8, 262, 134, 52, '#8a6544');
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i % 2 ? '#ffffff' : awning;
      c.beginPath();
      c.moveTo(x - 8 + i * 34, 252); c.lineTo(x + 8 + i * 34, 214);
      c.lineTo(x + 42 + i * 34, 214); c.lineTo(x + 26 + i * 34, 252);
      c.quadraticCurveTo(x + 9 + i * 34, 262, x - 8 + i * 34, 252); c.fill();
    }
    rrect(c, x + 38, 222, 74, 30, 6, '#fdf6e9');
    c.fillStyle = '#8a3b2e'; c.font = 'bold 19px Georgia, serif';
    c.textAlign = 'center'; c.fillText(sign, x + 75, 244);
    rect(c, x - 4, 314, 158, 12, '#a9744f');
  }
  stall(36, f.has('awning') ? '#2a9d8f' : '#e4572e', 'TEA');
  stall(374, '#7d5ba6', 'CAKE');
  // goods: teapots left, cakes right
  for (let i = 0; i < 3; i++) {
    ell(c, 74 + i * 42, 296, 16, 12, ['#2a9d8f', '#ffd23f', '#ef6f9c'][i]);
    circ(c, 74 + i * 42, 283, 5, '#8a3b2e');
  }
  for (let i = 0; i < 3; i++) {
    rrect(c, 404 + i * 44, 288, 34, 22, 4, ['#f7c8d8', '#fff2d8', '#cdeac0'][i]);
    circ(c, 421 + i * 44, 284, 6, '#e4572e');
  }
  if (!f.has('cake')) { rrect(c, 448, 262, 34, 22, 4, '#f7c8d8'); circ(c, 465, 258, 6, '#e4572e'); }
  // centre cart with crates + cat
  rrect(c, 228, 300, 104, 44, 6, '#8a6544');
  circ(c, 248, 352, 15, '#37474f'); circ(c, 312, 352, 15, '#37474f');
  circ(c, 248, 352, 6, '#9aa5b1'); circ(c, 312, 352, 6, '#9aa5b1');
  rrect(c, 236, 262, 42, 40, 4, '#b07d4f'); rrect(c, 284, 262, 42, 40, 4, '#c98f5a');
  for (let i = 0; i < 4; i++) circ(c, 246 + i * 11, 258, 8, '#ff9f68');
  for (let i = 0; i < 4; i++) circ(c, 294 + i * 11, 258, 8, f.has('fruit') ? '#7be495' : '#e4572e');
  cat(c, 280, 396, 0.8, '#f2a65a');
  if (!f.has('sign')) {
    rrect(c, 196, 196, 44, 58, 6, '#e4572e');
    c.fillStyle = '#fff2d8'; c.font = 'bold 26px Georgia, serif'; c.textAlign = 'center';
    c.fillText('福', 218, 234);
  }
  lantern(c, 150, 356, 20, '#ffd23f'); lantern(c, 412, 356, 20, '#ff6b6b');
}

// ---------------- Level 5: Library Cat ----------------
function paintLibrary(c, f) {
  rect(c, 0, 0, 560, 420, '#f3e2c7');
  rect(c, 0, 330, 560, 90, '#b07d4f');
  for (let x = 0; x < 560; x += 70) line(c, x, 330, x - 30, 420, '#96683f', 3);
  // window with night sky
  rrect(c, 396, 36, 128, 176, 10, '#33477d');
  stars(c, 53, 26, 200);
  circ(c, 486, 76, 20, '#fdf6d8'); circ(c, 476, 70, 17, '#33477d');
  line(c, 460, 36, 460, 212, '#8a6544', 8); line(c, 396, 124, 524, 124, '#8a6544', 8);
  c.strokeStyle = '#8a6544'; c.lineWidth = 10; c.strokeRect(396, 36, 128, 176);
  tri(c, 396, 36, 428, 36, 408, 150, '#c65b4e'); tri(c, 524, 36, 492, 36, 512, 150, '#c65b4e');
  // bookshelves
  const bookCols = ['#c65b4e', '#2a9d8f', '#e8b34b', '#7d5ba6', '#4a7fb5', '#ef6f9c', '#57b96b'];
  function shelf(x, y, w, seed) {
    rect(c, x, y, w, 10, '#8a6544');
    const r = rng(seed);
    let bx = x + 4;
    let i = 0;
    while (bx < x + w - 16) {
      const bw = 13 + r() * 10; const bh = 44 + r() * 18;
      let col = bookCols[Math.floor(r() * bookCols.length)];
      if (f.has('book') && seed === 61 && i === 4) col = '#263238';
      rrect(c, bx, y - bh, bw, bh, 2, col);
      rect(c, bx + 2, y - bh + 7, bw - 4, 4, 'rgba(255,255,255,.65)');
      bx += bw + 3; i++;
    }
  }
  rect(c, 24, 44, 330, 252, '#a9744f');
  rect(c, 34, 54, 310, 232, '#8a5a3a');
  shelf(40, 128, 298, 61); shelf(40, 206, 298, 67); shelf(40, 284, 298, 71);
  // clock
  circ(c, 190, 84, 0, '#fff'); // (anchor kept for layout parity)
  circ(c, 386, 262, 30, '#fdf6e9');
  c.strokeStyle = '#8a6544'; c.lineWidth = 6; c.beginPath(); c.arc(386, 262, 30, 0, TAU); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12;
    line(c, 386 + Math.cos(a) * 23, 262 + Math.sin(a) * 23, 386 + Math.cos(a) * 27, 262 + Math.sin(a) * 27, '#8a6544', 2.4);
  }
  line(c, 386, 262, 386, 242, '#37474f', 4);
  line(c, 386, 262, f.has('clock') ? 368 : 402, f.has('clock') ? 272 : 270, '#37474f', 4);
  circ(c, 386, 262, 4, '#c65b4e');
  // armchair + lamp
  rrect(c, 76, 286, 118, 78, 18, f.has('chair') ? '#2a7d8f' : '#a84a5e');
  rrect(c, 62, 306, 34, 58, 14, f.has('chair') ? '#2a7d8f' : '#a84a5e');
  rrect(c, 174, 306, 34, 58, 14, f.has('chair') ? '#2a7d8f' : '#a84a5e');
  rrect(c, 92, 318, 86, 34, 12, f.has('chair') ? '#3598ad' : '#bf6176');
  rrect(c, 108, 292, 54, 40, 10, '#f7c8d8');
  line(c, 246, 364, 246, 268, '#37474f', 6);
  ell(c, 246, 368, 26, 7, '#37474f');
  tri(c, 216, 272, 276, 272, 260, 226, f.has('lamp') ? '#9aa5b1' : '#ffd873');
  if (!f.has('lamp')) circ(c, 246, 262, 44, 'rgba(255,216,115,.28)');
  // rug + cat + open book + globe + plant
  ell(c, 372, 382, 150, 34, '#c65b4e'); ell(c, 372, 382, 122, 26, '#e8b34b'); ell(c, 372, 382, 92, 19, '#fdf6e9');
  cat(c, 352, 374, 1.0, '#f2a65a');
  c.fillStyle = '#ffffff';
  c.beginPath(); c.moveTo(448, 388); c.quadraticCurveTo(470, 376, 492, 388);
  c.lineTo(492, 404); c.quadraticCurveTo(470, 394, 448, 404); c.closePath(); c.fill();
  line(c, 470, 382, 470, 398, '#c9b8a3', 2.4);
  if (!f.has('globe')) {
    circ(c, 516, 322, 27, '#6bcbef');
    ell(c, 506, 312, 12, 8, '#57b96b'); ell(c, 526, 330, 10, 7, '#57b96b'); ell(c, 512, 336, 8, 5, '#8ed081');
    c.strokeStyle = '#8a6544'; c.lineWidth = 4; c.beginPath(); c.arc(516, 322, 30, 0.4, 2.6); c.stroke();
    line(c, 516, 352, 516, 366, '#8a6544', 6); ell(c, 516, 368, 20, 6, '#8a6544');
  }
  rrect(c, 286, 330, 34, 38, 5, '#c65b4e');
  for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) {
    c.strokeStyle = '#2e7d4f'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath();
    c.moveTo(303, 332); c.quadraticCurveTo(303 + Math.sin(a) * 26, 306, 303 + Math.sin(a) * 40, 292 + Math.abs(a) * 26); c.stroke();
  }
  if (!f.has('plantFlower')) circ(c, 303, 288, 8, '#ef6f9c');
}

// ---------------- Level 6: Snow Village ----------------
function paintSnow(c, f) {
  sky(c, '#2c3e6e', '#4a5f96', '#8fa8cc');
  stars(c, 83, 70, 180);
  circ(c, 76, 66, 28, '#fdf6d8'); circ(c, 64, 58, 24, '#2c3e6e');
  ell(c, 80, 330, 300, 110, '#eaf2fb'); ell(c, 500, 340, 300, 110, '#dfeaf8');
  rect(c, 0, 330, 560, 90, '#f4f9ff');
  // houses
  house(c, 150, 208, 112, 92, '#ffe0d1', '#8a4b3a');
  tri(c, 140, 212, 206, 150, 272, 212, '#ffffff');
  house(c, 330, 196, 126, 104, '#fff2d8', '#5b7fa6');
  tri(c, 320, 200, 393, 132, 466, 200, '#ffffff');
  rect(c, 414, 150, 22, 40, '#9aa5b1');
  if (!f.has('smokeSnow')) {
    circ(c, 428, 134, 12, 'rgba(255,255,255,.9)'); circ(c, 444, 114, 16, 'rgba(255,255,255,.75)');
  }
  wreath(c, 393, 252, f.has('wreath'));
  function wreath(c2, x, y, changed) {
    circ(c2, x, y, 15, '#2e7d4f'); circ(c2, x, y, 9, '#5b3a29');
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      circ(c2, x + Math.cos(a) * 12, y + Math.sin(a) * 12, 3.2, changed ? '#ffd23f' : '#e4572e');
    }
  }
  // pines with snow
  for (const [x, y, s] of [[66, 330, 1.2], [512, 336, 1.1], [292, 322, 0.8]]) {
    pine(c, x, y, s, '#245c48', '#2e7d5b');
    tri(c, x, y - 96 * s, x - 16 * s, y - 66 * s, x + 16 * s, y - 66 * s, 'rgba(255,255,255,.85)');
  }
  // decorated tree
  pine(c, 118, 392, 1.05, '#1e6b4a', '#2e8d5f');
  const bulbCols = ['#ff6b6b', '#ffd23f', '#6bcbef', '#ef6f9c'];
  const bulbs = [[104, 336], [130, 330], [96, 362], [140, 358], [116, 376], [88, 382], [146, 384]];
  bulbs.forEach(([x, y], i) => {
    if (f.has('bulb') && i === 3) return;
    circ(c, x, y, 6, bulbCols[i % 4]); circ(c, x, y, 11, 'rgba(255,220,130,.25)');
  });
  star(c, 118, 288, 13, f.has('treeStar') ? '#ef6f9c' : '#ffd23f');
  function star(c2, x, y, r, fill) {
    c2.fillStyle = fill; c2.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const rr = i % 2 ? r * 0.45 : r;
      const px = x + Math.cos(a) * rr; const py = y + Math.sin(a) * rr;
      if (i === 0) c2.moveTo(px, py); else c2.lineTo(px, py);
    }
    c2.closePath(); c2.fill();
  }
  // snowman
  circ(c, 452, 378, 34, '#ffffff'); circ(c, 452, 328, 24, '#ffffff'); circ(c, 452, 292, 17, '#ffffff');
  circ(c, 446, 288, 2.8, '#263238'); circ(c, 458, 288, 2.8, '#263238');
  tri(c, 452, 292, 452, 298, 476, 295, '#f28c28');
  rrect(c, 434, 262, 36, 10, 4, '#37474f'); rect(c, 440, 238, 24, 26, '#37474f');
  rect(c, 440, 254, 24, 8, f.has('hatBand') ? '#2a9d8f' : '#e4572e');
  line(c, 430, 322, 398, 298, '#8a6544', 5); line(c, 474, 322, 504, 300, '#8a6544', 5);
  circ(c, 452, 324, 4, '#37474f'); circ(c, 452, 340, 4, '#37474f');
  if (!f.has('scarf')) {
    rrect(c, 434, 304, 36, 11, 5, '#e4572e');
    rrect(c, 458, 312, 12, 30, 5, '#e4572e');
  }
  // sled + gifts + lamp post
  line(c, 196, 402, 292, 402, '#8a6544', 5);
  c.strokeStyle = '#8a6544'; c.lineWidth = 5; c.beginPath(); c.arc(292, 394, 9, -0.4, Math.PI * 0.9); c.stroke();
  rrect(c, 206, 378, 76, 12, 5, f.has('sled') ? '#7d5ba6' : '#c65b4e');
  rrect(c, 222, 348, 34, 32, 4, '#2a9d8f'); rect(c, 236, 348, 6, 32, '#ffd23f'); rect(c, 222, 360, 34, 6, '#ffd23f');
  rrect(c, 262, 358, 26, 22, 4, '#ef6f9c'); rect(c, 272, 358, 5, 22, '#ffffff');
  line(c, 330, 404, 330, 318, '#37474f', 6);
  lantern(c, 330, 302, 15, '#ffd873');
  // falling snow (same both sides)
  const r = rng(97);
  for (let i = 0; i < 70; i++) circ(c, r() * 560, r() * 420, 1.6 + r() * 2.4, 'rgba(255,255,255,.85)');
}

export const LEVELS = [
  {
    id: 'harbor', title: 'Harbor Dawn', subtitle: 'Sailboats, a lighthouse and one very smug gull',
    seconds: 120, paint: paintHarbor,
    differences: [
      { id: 'sun', x: 468, y: 70, r: 40, label: 'The sun turns rose-pink' },
      { id: 'gull', x: 356, y: 78, r: 30, label: 'A gull flies away' },
      { id: 'window', x: 43, y: 218, r: 26, label: 'A cottage window goes dark' },
      { id: 'lighthouse', x: 508, y: 196, r: 38, label: 'Lighthouse stripes change colour' },
      { id: 'sailStripe', x: 280, y: 246, r: 36, label: 'The sail loses its red stripe' },
      { id: 'flag', x: 252, y: 184, r: 26, label: 'The mast flag changes colour' },
      { id: 'hull', x: 246, y: 318, r: 40, label: 'The boat hull changes colour' },
      { id: 'buoy', x: 392, y: 352, r: 30, label: 'The buoy turns yellow' },
    ],
  },
  {
    id: 'garden', title: 'Garden Tea', subtitle: 'Tea, cake and a cat who owns the garden',
    seconds: 120, paint: paintGarden,
    differences: [
      { id: 'apple', x: 118, y: 176, r: 28, label: 'An apple vanishes from the tree' },
      { id: 'swing', x: 212, y: 302, r: 30, label: 'The swing seat changes colour' },
      { id: 'umbrella', x: 330, y: 190, r: 44, label: 'The parasol changes colour' },
      { id: 'teapot', x: 292, y: 298, r: 34, label: 'The teapot changes colour' },
      { id: 'cup', x: 410, y: 312, r: 26, label: 'A teacup disappears' },
      { id: 'cat', x: 452, y: 366, r: 40, label: 'The cat turns grey' },
      { id: 'window', x: 452, y: 196, r: 30, label: 'placeholder-never-used' },
    ].filter((d) => d.id !== 'window').concat([
      { id: 'cakeCherry', x: 374, y: 274, r: 28, label: 'The cake is re-iced' },
    ]),
  },
  {
    id: 'cabin', title: 'Mountain Cabin', subtitle: 'A lake, a deer and chimney smoke',
    seconds: 135, paint: paintCabin,
    differences: [
      { id: 'snowcap', x: 380, y: 126, r: 36, label: 'A snow patch melts off the peak' },
      { id: 'roof', x: 176, y: 216, r: 42, label: 'The cabin roof changes colour' },
      { id: 'smoke', x: 252, y: 152, r: 34, label: 'The chimney smoke stops' },
      { id: 'cabinWindow', x: 125, y: 295, r: 30, label: 'A cabin window goes dark' },
      { id: 'pine', x: 448, y: 282, r: 36, label: 'A pine tree disappears' },
      { id: 'antler', x: 150, y: 336, r: 34, label: 'The deer loses its antlers' },
      { id: 'canoe', x: 384, y: 392, r: 40, label: 'The canoe changes colour' },
    ],
  },
  {
    id: 'market', title: 'Night Market', subtitle: 'Lanterns, tea stalls and midnight cake',
    seconds: 135, paint: paintMarket,
    differences: [
      { id: 'moon', x: 486, y: 64, r: 38, label: 'The crescent moon fills in' },
      { id: 'lantern', x: 280, y: 128, r: 32, label: 'A lantern goes missing' },
      { id: 'lanternColor', x: 198, y: 176, r: 32, label: 'A lantern changes colour' },
      { id: 'awning', x: 110, y: 232, r: 42, label: 'The tea stall awning changes colour' },
      { id: 'cake', x: 465, y: 272, r: 30, label: 'A cake vanishes from the stall' },
      { id: 'fruit', x: 310, y: 258, r: 32, label: 'The apples turn green' },
      { id: 'sign', x: 218, y: 225, r: 36, label: 'The red sign disappears' },
    ],
  },
  {
    id: 'library', title: 'Library Cat', subtitle: 'Books, a ticking clock and a reading cat',
    seconds: 135, paint: paintLibrary,
    differences: [
      { id: 'book', x: 150, y: 92, r: 38, label: 'One book turns black' },
      { id: 'clock', x: 392, y: 262, r: 36, label: 'The clock hands move' },
      { id: 'chair', x: 135, y: 326, r: 44, label: 'The armchair changes colour' },
      { id: 'lamp', x: 246, y: 248, r: 36, label: 'The lamp goes out' },
      { id: 'globe', x: 516, y: 324, r: 38, label: 'The globe disappears' },
      { id: 'plantFlower', x: 303, y: 292, r: 28, label: 'The plant loses its flower' },
      { id: 'catTail', x: 312, y: 348, r: 30, label: 'placeholder-never-used' },
    ].filter((d) => d.id !== 'catTail').concat([
      { id: 'windowMoon', x: 486, y: 76, r: 30, label: 'The moon outside changes' },
    ]),
  },
  {
    id: 'snow', title: 'Snow Village', subtitle: 'A snowman, gifts and falling snow',
    seconds: 135, paint: paintSnow,
    differences: [
      { id: 'smokeSnow', x: 436, y: 124, r: 34, label: 'The chimney smoke stops' },
      { id: 'wreath', x: 393, y: 252, r: 30, label: 'The wreath berries change colour' },
      { id: 'bulb', x: 140, y: 358, r: 28, label: 'A tree bulb goes out' },
      { id: 'treeStar', x: 118, y: 288, r: 28, label: 'The tree star changes colour' },
      { id: 'hatBand', x: 452, y: 252, r: 30, label: 'The snowman hat band changes colour' },
      { id: 'scarf', x: 452, y: 316, r: 34, label: 'The snowman loses his scarf' },
      { id: 'sled', x: 244, y: 384, r: 38, label: 'The sled changes colour' },
    ],
  },
];

// Two painters need their extra flags wired in (garden cake, library moon).
const gardenPaint = LEVELS[1].paint;
LEVELS[1].paint = (c, f) => {
  gardenPaint(c, f);
  if (f.has('cakeCherry')) { circ(c, 374, 262, 9, '#7be495'); circ(c, 362, 270, 6, '#ef6f9c'); circ(c, 386, 270, 6, '#ef6f9c'); }
};
const libraryPaint = LEVELS[4].paint;
LEVELS[4].paint = (c, f) => {
  libraryPaint(c, f);
  if (f.has('windowMoon')) { circ(c, 486, 76, 20, '#fdf6d8'); circ(c, 496, 70, 17, '#33477d'); }
};

for (const level of LEVELS) validateLevel(level);

export function drawScene(ctx, level, altered) {
  ctx.save();
  ctx.clearRect(0, 0, 560, 420);
  level.paint(ctx, altered ? new Set(level.differences.map((d) => d.id)) : new Set());
  ctx.restore();
}
