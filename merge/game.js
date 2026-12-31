// 子猫を合体：4×4のマスをスワイプ（上下左右）。同じ猫がぶつかると1段大きい猫になる。動けなくなったら終わり。
'use strict';
const LV = [
  ['子猫', { b: '#fff3bf', s: '#ffe066' }], ['ちび猫', { b: '#ffd8a8', s: '#ffa94d' }], ['茶トラ', { b: '#f6a04d', s: '#d9772b' }], ['白猫', { b: '#fafafa', s: '#d6d6d6' }],
  ['黒猫', { b: '#3a3a3a', s: '#222' }], ['サバトラ', { b: '#c9c2b8', s: '#8f877c' }], ['三毛猫', { b: '#fff4e6', s: '#e8590c' }], ['長毛猫', { b: '#e9ecef', s: '#adb5bd' }],
  ['ボス猫', { b: '#b197fc', s: '#7048e8' }], ['王様猫', { b: '#ffd43b', s: '#f08c00' }], ['伝説の猫', { b: '#ff8787', s: '#e03131' }], ['宇宙猫', { b: '#4dabf7', s: '#1864ab' }],
];
let M, st = 'idle';
const S = GameShell({
  id: 'merge', countdown: false, title: '🧶 子猫を合体', best: 'high', fmt: (b) => `${b}点`,
  howto: '画面を<b>上下左右にスワイプ</b>（パソコンは矢印キー）。<br>同じ猫がぶつかると、1つ大きい猫に！<br>どこまで育てられる？',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: start,
});
const N = 4, CELL = 78, GX = (S.W - CELL * N) / 2, GY = 170;

function start() { M = { g: Array.from({ length: N }, () => Array(N).fill(-1)), score: 0, top: 0, anim: [], t: 0, mv: 80, left: 90 }; add(); add(); st = 'play'; hud(); }
function hud() { S.hud(M.score, S.rule === 'limit' ? `のこり ${M.mv}手` : S.rule === 'timer' ? `のこり ${Math.ceil(M.left)}秒` : `いちばん大きい猫：${LV[M.top][0]}`); }
function fin(w) { if (st !== 'play') return; st = 'over'; const sc = M.score; setTimeout(() => S.over({ score: sc, label: `${sc}点`, title: LV[M.top][0], why: `${w}いちばん大きい猫：${LV[M.top][0]}（${M.top + 1}段目）`, share: `子猫を合体で「${LV[M.top][0]}」まで育てました🧶 ${sc}点` }), 600); }
function add() {
  const free = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (M.g[r][c] < 0) free.push([r, c]);
  if (!free.length) return; const [r, c] = pick(free); M.g[r][c] = S.rule === 'mix' ? pick([0, 0, 1, 1, 2, 3]) : Math.random() < 0.88 ? 0 : 1; M.anim.push({ r, c, t: 0, kind: 'new' });
}
function move(dir) { // 0左 1右 2上 3下
  if (st !== 'play') return;
  let moved = false; const merged = [];
  for (let k = 0; k < N; k++) {
    const line = []; for (let i = 0; i < N; i++) { const [r, c] = cell(dir, k, i); if (M.g[r][c] >= 0) line.push(M.g[r][c]); }
    const out = [];
    for (let i = 0; i < line.length; i++) {
      if (i + 1 < line.length && line[i] === line[i + 1] && line[i] < LV.length - 1) { const v = line[i] + 1; out.push(v); M.score += 2 ** (v + 1); M.top = Math.max(M.top, v); merged.push([k, out.length - 1, v]); i++; }
      else out.push(line[i]);
    }
    for (let i = 0; i < N; i++) { const [r, c] = cell(dir, k, i), v = i < out.length ? out[i] : -1; if (M.g[r][c] !== v) moved = true; M.g[r][c] = v; }
  }
  if (!moved) return;
  if (merged.length) { S.sfx(merged.some((m) => m[2] >= 6) ? 'coin' : 'drop'); S.buzz(8); }
  for (const [k, i, v] of merged) { const [r, c] = cell(dir, k, i); M.anim.push({ r, c, t: 0, kind: 'merge', v }); }
  add(); M.mv--; hud();
  if (S.rule === 'limit' && M.mv <= 0) fin('80手で終わり！'); else if (!canMove()) fin('');
}
function cell(dir, k, i) { return dir === 0 ? [k, i] : dir === 1 ? [k, N - 1 - i] : dir === 2 ? [i, k] : [N - 1 - i, k]; }
function canMove() {
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const v = M.g[r][c]; if (v < 0) return true; if (c + 1 < N && M.g[r][c + 1] === v) return true; if (r + 1 < N && M.g[r + 1][c] === v) return true; }
  return false;
}

let sx = null, sy = null;
S.cv.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
S.cv.addEventListener('pointerup', (e) => {
  if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  Math.abs(dx) > Math.abs(dy) ? move(dx < 0 ? 0 : 1) : move(dy < 0 ? 2 : 3);
});
S.cv.style.touchAction = 'none';
addEventListener('keydown', (e) => { const m = { ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3 }[e.key]; if (m !== undefined) { e.preventDefault(); move(m); } });

function draw(dt) {
  const { ctx, W, H } = S;
  ctx.fillStyle = '#fff0f6'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#d6336c'; ctx.beginPath(); ctx.roundRect(GX - 8, GY - 8, CELL * N + 16, CELL * N + 16, 16); ctx.fill();
  if (!M) return;
  if (st === 'play' && S.rule === 'timer') { M.left = Math.max(0, M.left - dt); hud(); if (!M.left) fin('90秒で終わり！'); }
  M.t += dt; for (const a of M.anim) a.t += dt; M.anim = M.anim.filter((a) => a.t < 0.25);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const x = GX + c * CELL, y = GY + r * CELL; ctx.fillStyle = '#ffdeeb'; ctx.beginPath(); ctx.roundRect(x + 3, y + 3, CELL - 6, CELL - 6, 10); ctx.fill();
    const v = M.g[r][c]; if (v < 0) continue;
    const a = M.anim.find((a) => a.r === r && a.c === c), sc = a ? (a.kind === 'new' ? a.t / 0.25 : 1 + Math.sin(a.t / 0.25 * Math.PI) * 0.2) : 1;
    const w = (34 + v * 3.2) * sc;
    drawCat(ctx, x + CELL / 2, y + CELL - 14, w, w * 0.6, LV[v][1], v >= 8 ? 'happy' : 'idle');
    ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#862e9c'; ctx.fillText(LV[v][0], x + CELL / 2, y + CELL - 3);
  }
  // 図鑑
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#862e9c'; ctx.fillText('猫ずかん（合体の順番）', 18, GY + CELL * N + 36);
  LV.forEach(([n, coat], i) => { const x = 30 + (i % 6) * 52, y = GY + CELL * N + 80 + Math.floor(i / 6) * 58; ctx.globalAlpha = i <= M.top ? 1 : 0.25; drawCat(ctx, x, y, 34, 20, coat, 'idle'); ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(i <= M.top ? n : '？', x, y + 14); ctx.globalAlpha = 1; });
}

S.loop((dt) => { draw(dt); if (st === 'idle') S.hud(null); });
