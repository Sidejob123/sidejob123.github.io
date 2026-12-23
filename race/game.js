// 猫ビー玉レース予想：6匹のうち1着を当てる。当たれば連勝が続き、外れたら終わり。ころがり方は毎回ちがう（物理で計算）。
'use strict';
const NAMES = ['ミケ', 'シロ', 'クロ', 'グレ', 'きなこ', 'チャコ'];
const TITLES = [[5, '猫レースの神'], [3, '予想の達人'], [2, '勘がいい'], [1, 'ビギナーズラック'], [0, '観戦好き']];
const LEN = 2600; // コースの長さ
let R, st = 'idle', streak = 0, tmr;
const S = GameShell({
  id: 'race', titles: TITLES, countdown: false, title: '🔮 猫ビー玉レース予想', best: 'high',
  howto: '6匹の猫ビー玉のうち、<b>1着になる猫をタップ</b>して予想しよう。<br>当たれば次のレースへ。何連勝できる？',
  video: { label: '猫ビー玉レースの動画（YouTube）', url: LINKS.ytNeko },
  onStart: () => { clearTimeout(tmr); streak = 0; setup(); },
});

function setup() {
  const pegs = [];
  for (let y = 260; y < LEN - 200; y += 70) {
    const off = (y / 70) % 2 ? 0 : 30; // 壁ぎわにも必ずピンを置く（まっすぐ落ちる道を作らない）
    for (let x = 30 + off; x <= S.W - 30; x += 60) if (Math.random() < 0.82) pegs.push({ x: x + rnd(-6, 6), y, r: 7 });
  }
  // ときどき斜めの板
  const bars = [];
  for (let y = 500; y < LEN - 300; y += rnd(380, 520)) { const left = Math.random() < 0.5; bars.push({ x1: left ? 20 : S.W - 20, y1: y, x2: left ? S.W * 0.62 : S.W * 0.38, y2: y + 60 }); }
  // 板のまわりのピンは消す（板とピンのすきまに玉がはさまるため）
  const segD = (p, b) => { const ax = b.x2 - b.x1, ay = b.y2 - b.y1, t = Math.max(0, Math.min(1, ((p.x - b.x1) * ax + (p.y - b.y1) * ay) / (ax * ax + ay * ay))); return Math.hypot(p.x - b.x1 - ax * t, p.y - b.y1 - ay * t); };
  for (let i = pegs.length - 1; i >= 0; i--) if (bars.some((b) => segD(pegs[i], b) < 50)) pegs.splice(i, 1);
  const slots = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5); // スタート位置は毎回くじ
  const balls = NAMES.map((n, i) => ({ n, coat: COATS[i], x: 45 + slots[i] * 54, y: 120, vx: 0, vy: 0, r: 17, fin: 0 }));
  R = { pegs, bars, balls, cam: 0, t: 0, pickI: -1, order: [] };
  st = 'pick'; S.hud(streak ? `${streak}連勝中` : '予想しよう', 'タップで1着を選ぶ');
}

S.onTap((x, y) => {
  if (st !== 'pick') return;
  let bi = -1, bd = 40;
  R.balls.forEach((b, i) => { const d = Math.hypot(b.x - x, b.y - R.cam - y); if (d < bd) { bd = d; bi = i; } });
  if (bi < 0 && y > 60 && y < 220) R.balls.forEach((b, i) => { if (Math.abs(b.x - x) < 27) bi = i; }); // 玉の真上・真下をタップしても選べる
  if (bi >= 0) { S.sfx('tap'); R.pickI = bi; st = 'run'; R.t = 0; S.hud(`${NAMES[bi]}を予想`, streak ? `${streak}連勝中` : ''); }
});

function physics(dt) {
  const g = 900;
  for (const b of R.balls) {
    if (b.fin) continue;
    b.vy += g * dt; b.vx *= 0.995;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < 20 + b.r) { b.x = 20 + b.r; b.vx = Math.abs(b.vx) * 0.6; }
    if (b.x > S.W - 20 - b.r) { b.x = S.W - 20 - b.r; b.vx = -Math.abs(b.vx) * 0.6; }
    for (const p of R.pegs) {
      const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy), m = b.r + p.r;
      if (d < m && d > 0) { const nx = dx / d, ny = dy / d; b.x = p.x + nx * m; b.y = p.y + ny * m; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.6 * vn * nx; b.vy -= 1.6 * vn * ny; b.vx += rnd(-25, 25); } }
    }
    for (const s of R.bars) {
      const ax = s.x2 - s.x1, ay = s.y2 - s.y1, L2 = ax * ax + ay * ay;
      const tt = Math.max(0, Math.min(1, ((b.x - s.x1) * ax + (b.y - s.y1) * ay) / L2));
      const px = s.x1 + ax * tt, py = s.y1 + ay * tt, dx = b.x - px, dy = b.y - py, d = Math.hypot(dx, dy);
      if (d < b.r + 4 && d > 0) { const nx = dx / d, ny = dy / d; b.x = px + nx * (b.r + 4); b.y = py + ny * (b.r + 4); const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.3 * vn * nx; b.vy -= 1.3 * vn * ny; } }
    }
    const sp = Math.hypot(b.vx, b.vy); if (sp > 700) { b.vx *= 700 / sp; b.vy *= 700 / sp; }
    // 止まったままの玉は軽くつつく
    if (Math.hypot(b.vx, b.vy) < 30) { b.still = (b.still || 0) + dt; if (b.still > 0.6) { b.vx += rnd(-120, 120); b.vy -= 80; b.still = 0; } } else b.still = 0;
    if (b.y > LEN) { b.fin = ++R.finN || (R.finN = 1); R.order.push(b); }
  }
  // ビー玉どうし
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) {
    const a = R.balls[i], c = R.balls[j]; if (a.fin || c.fin) continue;
    const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), m = a.r + c.r;
    if (d < m && d > 0) { const nx = dx / d, ny = dy / d, o = (m - d) / 2; a.x -= nx * o; a.y -= ny * o; c.x += nx * o; c.y += ny * o; const vr = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny; if (vr < 0) { a.vx += vr * nx; a.vy += vr * ny; c.vx -= vr * nx; c.vy -= vr * ny; } }
  }
}

function step(dt) {
  if (st === 'run') {
    R.t += dt;
    for (let k = 0; k < 4; k++) physics(dt / 4);
    const lead = Math.max(...R.balls.filter((b) => !b.fin).map((b) => b.y), R.order.length ? LEN : 0);
    R.cam += (Math.min(LEN - S.H + 150, lead - S.H * 0.55) - R.cam) * Math.min(1, dt * 5);
    if (R.order.length && !R.firstT) R.firstT = R.t;
    if (R.firstT && R.t - R.firstT > 1.0 || R.t > 40) result();
  }
}

function result() {
  st = 'result';
  const win = R.order[0] || R.balls.slice().sort((a, b) => b.y - a.y)[0];
  const hit = R.balls.indexOf(win) === R.pickI;
  R.msg = hit ? `🎯 的中！ 1着は${win.n}` : `ざんねん… 1着は${win.n}`;
  if (hit) { streak++; S.sfx('fanfare'); S.buzz(30); FX.confetti(50); tmr = setTimeout(setup, 1800); }
  else tmr = setTimeout(() => S.over({ score: streak, label: `${streak}連勝`, title: TITLES.find(([n]) => streak >= n)[1], why: `予想は${NAMES[R.pickI]}、1着は${win.n}でした`, share: `猫ビー玉レース予想で${streak}連勝しました🔮（6匹から1着当て）` }), 1600);
}

function draw() {
  const { ctx, W, H } = S, cam = R.cam;
  ctx.fillStyle = '#e7f5ff'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#a5d8ff'; ctx.fillRect(0, 0, 20, H); ctx.fillRect(W - 20, 0, 20, H);
  ctx.fillStyle = '#495057';
  for (const p of R.pegs) { const y = p.y - cam; if (y > -10 && y < H + 10) { ctx.beginPath(); ctx.arc(p.x, y, p.r, 0, 7); ctx.fill(); } }
  ctx.strokeStyle = '#7048e8'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (const s of R.bars) { if (s.y2 - cam > -20 && s.y1 - cam < H + 20) { ctx.beginPath(); ctx.moveTo(s.x1, s.y1 - cam); ctx.lineTo(s.x2, s.y2 - cam); ctx.stroke(); } }
  const fy = LEN - cam; if (fy < H + 20) { for (let x = 20; x < W - 20; x += 20) { ctx.fillStyle = ((x / 20) % 2) ? '#000' : '#fff'; ctx.fillRect(x, fy, 20, 14); } textOut(ctx, 'ゴール', W / 2, fy + 50, 26, '#e03131'); }
  R.balls.forEach((b, i) => {
    const y = Math.min(b.y, LEN + 40 + b.fin * 4) - cam;
    if (i === R.pickI) { ctx.strokeStyle = '#f59f00'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(b.x, y, b.r + 6, 0, 7); ctx.stroke(); }
    ctx.fillStyle = b.coat.b; ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, y, b.r, 0, 7); ctx.fill(); ctx.stroke();
    drawCat(ctx, b.x, y + b.r * 0.55, b.r * 1.5, b.r * 1.05, b.coat, st === 'run' ? (b.fin ? 'happy' : 'scared') : 'idle', b.vx * 0.002);
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#1f2937'; ctx.fillText(b.n, b.x, y - b.r - 8);
  });
  if (st === 'pick') { textOut(ctx, '👆 1着になる猫をタップ', W / 2, 250, 24, '#e8590c'); textOut(ctx, streak ? `いま ${streak}連勝中！` : '6匹から1匹', W / 2, 290, 20, '#495057'); }
  if (st === 'run') { const ord = R.balls.slice().sort((a, b) => (a.fin || 99) - (b.fin || 99) || b.y - a.y); ctx.fillStyle = '#fffd'; ctx.beginPath(); ctx.roundRect(8, H - 44, W - 16, 36, 10); ctx.fill(); ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#1f2937'; ctx.fillText('いまの順番：' + ord.slice(0, 4).map((b) => b.n).join(' → '), 18, H - 20); }
  if (st === 'result' && R.msg) textOut(ctx, R.msg, W / 2, H * 0.4, 30, R.msg.startsWith('🎯') ? '#2b8a3e' : '#e03131');
}

S.loop((dt) => {
  if (!R) { setupIdle(); }
  step(dt); draw();
});
function setupIdle() { setup(); st = 'idle'; S.hud(null); }
