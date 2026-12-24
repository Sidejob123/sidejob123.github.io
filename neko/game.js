// 猫タワー（スマホ用）。動画の make-cat-tower.mjs と同じ考え方：ずれ過ぎると落ちる、上の重心が支えからはみ出すと崩れる。
'use strict';
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const $ = (id) => document.getElementById(id);
const W = 360; let H = 640, S = 1;
const GROUND = 70;                       // 画面下から地面まで
const BASE = { x: W / 2, w: 170, h: 26 }; // ざぶとん
const COATS = [
  { b: '#f6a04d', s: '#d9772b' }, { b: '#fafafa', s: '#d6d6d6' }, { b: '#3a3a3a', s: '#222' },
  { b: '#c9c2b8', s: '#8f877c' }, { b: '#f3d9b1', s: '#c9a77a' }, { b: '#9a9a9a', s: '#6f6f6f' },
];
const SIZES = [70, 88, 106];
const TITLES = [[30, '伝説の猫タワー'], [20, 'スカイツリー級'], [15, 'ちゅ〜るに届いた'], [10, '猫タワー建築士'], [6, '鏡もち職人'], [3, 'こたつ猫'], [0, '子猫見習い']];
const MILES = { 5: '鏡もち', 10: '雪だるま', 15: '富士山', 20: 'スカイツリー', 30: '月' };

let stars = 0, glued = 0;
const SLOW_COST = 2, GLUE_COST = 4;
let overTimer, tower, cur, falling, state, t, camY, camT, score, best = +(localStorage.getItem('nekoBest') || 0), msg, over, shake, nextSize;

function resize() {
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  S = cv.width / W; H = cv.height / S;
}
addEventListener('resize', resize);

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const topOf = () => (tower.length ? tower[tower.length - 1] : { ...BASE, y: 0 });
const topY = () => { const tp = topOf(); return tp.y + tp.h; };

function newCat() {
  const w = nextSize ?? pick(SIZES); nextSize = pick(SIZES);
  const lv = tower.length;
  cur = { w, h: 46, coat: pick(COATS), x: W / 2, y: 0, vy: 0, phase: 'swing', ph: Math.random() * 6.28,
    sp: Math.min(3.6, 1.5 + lv * 0.11), amp: Math.min(125, 70 + lv * 4) };
}

function reset() {
  clearTimeout(overTimer); tower = []; falling = []; t = 0; camY = 0; camT = 0; score = 0; msg = null; over = false; shake = 0; nextSize = null; stars = 0; glued = 0;
  state = 'play'; newCat(); updHud();
}

function updHud() {
  document.getElementById('hud').style.visibility = state === 'idle' ? 'hidden' : 'visible';
  $('score').textContent = score;
  $('best').textContent = best ? `じこベスト ${best}段` : '';
  const show = state === 'play';
  $('items').classList.toggle('hide', !show);
  $('stars').textContent = '⭐'.repeat(Math.min(stars, 9)) || '⭐0';
  $('bslow').disabled = stars < SLOW_COST || !cur || cur.phase !== 'swing' || cur.slow;
  $('bglue').disabled = stars < GLUE_COST || tower.length < 2 || glued >= tower.length;
}
// 🐢ゆっくり：いまの猫のゆれを半分に（位置が飛ばないように位相を合わせる）
function useSlow() { if (stars < SLOW_COST || !cur || cur.phase !== 'swing' || cur.slow) return; stars -= SLOW_COST; const ns = cur.sp * 0.45; cur.ph = t * cur.sp + cur.ph - t * ns; cur.sp = ns; cur.slow = true; FX.sound('coin'); say('🐢 ゆっくり', '#1971c2'); updHud(); }
// 🧱かためる：いまの塔を1つのかたまりにして、下のほうは崩れなくする
function useGlue() { if (stars < GLUE_COST || tower.length < 2 || glued >= tower.length) return; stars -= GLUE_COST; glued = tower.length; FX.sound('coin'); FX.buzz(30); say(`🧱 ${glued}段目までかためた！`, '#7048e8'); updHud(); }

function drop() {
  if (state !== 'play' || cur.phase !== 'swing') return;
  cur.phase = 'drop'; cur.vy = 0; FX.sound('tap');
}

function say(text, color) { msg = { text, color: color || '#e8590c', t: 0 }; }

function land() {
  const tp = topOf(), off = cur.x - tp.x, lim = (cur.w + tp.w) / 2 * 0.82;
  if (Math.abs(off) > lim) { // 落ちた
    falling.push({ ...cur, y: topY(), vx: Math.sign(off) * rnd(60, 110), vy: 120, rot: 0, vr: Math.sign(off) * rnd(2, 4) });
    cur = null; FX.sound('bad'); FX.buzz(150); return finish('猫がすべり落ちた…');
  }
  let perfect = false;
  if (Math.abs(off) < 4) { cur.x = tp.x; perfect = true; }
  tower.push({ w: cur.w, h: cur.h, coat: cur.coat, x: cur.x, y: topY(), squash: 1 });
  // 重心チェック：段 j の上に乗っている全部の重心が、段 j の幅からはみ出したら崩れる
  const n = tower.length;
  for (let j = Math.max(-1, glued - 1); j < n - 1; j++) {
    const sup = j < 0 ? BASE : tower[j];
    let m = 0, mx = 0;
    for (let k = j + 1; k < n; k++) { m += tower[k].w; mx += tower[k].w * tower[k].x; }
    if (Math.abs(mx / m - sup.x) > sup.w / 2 * 0.92) {
      const dir = Math.sign(mx / m - sup.x) || 1;
      for (let k = j + 1; k < n; k++) { const c = tower[k]; falling.push({ ...c, vx: dir * rnd(40, 120) * (1 + (k - j) * 0.15), vy: rnd(0, 60), rot: 0, vr: dir * rnd(1, 3.5) }); }
      tower.length = j + 1; score = tower.length; updHud(); cur = null; shake = 0.5; FX.sound('bad'); FX.buzz(150);
      return finish(`${j + 2}段目から上が崩れた…`);
    }
  }
  const nice = Math.abs(off) < 12; if (nice) stars = Math.min(9, stars + 1);
  score = n; shake = perfect ? 0.15 : 0.08; FX.sound(MILES[n] ? 'fanfare' : perfect ? 'coin' : 'drop'); FX.buzz(perfect ? 25 : 10); if (MILES[n]) FX.confetti(60);
  if (MILES[n]) say(`${n}段！ ${MILES[n]}の高さ`, '#7048e8');
  else if (perfect) say('ぴったり！ ⭐+1', '#2b8a3e');
  else if (nice) say('ナイス！ ⭐+1', '#2b8a3e');
  else if (Math.abs(off) > lim * 0.7) say(pick(['あぶない！', 'グラグラ…！']), '#e03131');
  newCat(); updHud();
}

function finish(why) {
  state = 'falling'; over = true;
  const newBest = score > best; if (newBest) { best = score; localStorage.setItem('nekoBest', best); }
  overTimer = setTimeout(() => {
    state = 'over';
    $('why').textContent = why; $('final').textContent = score;
    $('title').textContent = '称号：' + TITLES.find(([n]) => score >= n)[1];
    $('bestline').textContent = newBest ? '🎉 じこベスト更新！' : `じこベスト ${best}段`;
    $('over').classList.remove('hide'); updHud(); if (newBest && score > 1) { FX.sound('fanfare'); FX.confetti(); } else FX.sound('over');
  }, 1500);
}

// ---------- 描画 ----------
const sy = (wy) => H - GROUND - (wy - camY); // 世界のy（上が+）→画面のy

function sky() {
  const hgt = camY / 46; // 何段ぶん上を見ているか
  const k = Math.min(1, hgt / 25);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  const lerpC = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const top = lerpC([150, 210, 255], [20, 24, 70]), bot = lerpC([253, 231, 200], [120, 80, 160]);
  g.addColorStop(0, `rgb(${top})`); g.addColorStop(1, `rgb(${bot})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (k > 0.4) { ctx.fillStyle = `rgba(255,255,255,${(k - 0.4) * 1.5})`; for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = ((i * 53 + camY * 0.2) % H); ctx.fillRect(x, y, 2, 2); } }
  // 雲
  ctx.fillStyle = `rgba(255,255,255,${0.7 - k * 0.5})`;
  for (let i = 0; i < 5; i++) { const y = ((i * 260 - camY * 0.5) % (H + 200) + H + 200) % (H + 200) - 100, x = (i * 131 + 40) % (W - 60); cloud(x, y); }
}
function cloud(x, y) { ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.arc(x + 22, y - 8, 22, 0, 7); ctx.arc(x + 46, y, 17, 0, 7); ctx.fill(); }

function ground() {
  const gy = sy(0);
  ctx.fillStyle = '#c08552'; ctx.fillRect(0, gy, W, H - gy + 10);
  ctx.fillStyle = '#a86f3f'; for (let x = 0; x < W; x += 40) ctx.fillRect(x, gy, 2, H);
  // ざぶとん
  rr(BASE.x - BASE.w / 2, gy - BASE.h, BASE.w, BASE.h, 12, '#e64980', '#a61e4d');
  ctx.fillStyle = '#f783ac'; ctx.beginPath(); ctx.arc(BASE.x, gy - BASE.h / 2, 4, 0, 7); ctx.fill();
}

function milestones() {
  ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
  for (const [n, name] of Object.entries(MILES)) {
    const y = sy(BASE.h + n * 46);
    if (y < -20 || y > H) continue;
    ctx.strokeStyle = 'rgba(112,72,232,.45)'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#5f3dc4'; ctx.fillText(`${n}段 ${name}`, 6, y - 5);
  }
}

function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.lineWidth = 3; ctx.strokeStyle = stroke; ctx.stroke(); }
}

// 香箱座りの猫。(x, yBottom) は画面座標、mood: idle/drop/happy/scared
function cat(x, yb, w, h, coat, mood, rot = 0, squash = 1) {
  ctx.save(); ctx.translate(x, yb); ctx.rotate(rot); ctx.scale(1 / squash, squash);
  const L = -w / 2, T = -h;
  // しっぽ
  ctx.strokeStyle = coat.s; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(w / 2 - 6, -10); ctx.quadraticCurveTo(w / 2 + 14, -14, w / 2 + 8, -30); ctx.stroke();
  // 耳
  ctx.fillStyle = coat.b; ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 2.5;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * w * 0.32, T + 6); ctx.lineTo(s * w * 0.22, T - 13); ctx.lineTo(s * w * 0.08, T + 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  // からだ
  ctx.beginPath(); ctx.roundRect(L, T, w, h, [h * 0.55, h * 0.55, 12, 12]); ctx.fillStyle = coat.b; ctx.fill(); ctx.stroke();
  // しま
  ctx.fillStyle = coat.s; for (const dx of [-0.18, 0, 0.18]) { ctx.beginPath(); ctx.ellipse(dx * w, T + 4, 3.5, 7, 0, 0, 7); ctx.fill(); }
  // 前足
  ctx.fillStyle = '#fff8'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * w * 0.18, -4, w * 0.1, 5, 0, 0, 7); ctx.fill(); }
  // 顔
  const ey = T + h * 0.45, ex = Math.min(13, w * 0.15);
  ctx.strokeStyle = ctx.fillStyle = '#2b1d10'; ctx.lineWidth = 2.5;
  if (mood === 'drop' || mood === 'scared') {
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * ex + s * 4, ey - 4); ctx.lineTo(s * ex - s * 4, ey); ctx.lineTo(s * ex + s * 4, ey + 4); ctx.stroke(); } // ＞ ＜
  } else if (mood === 'happy') {
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * ex, ey + 2, 4.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  } else {
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * ex, ey, 3.2, 0, 7); ctx.fill(); }
  }
  // 口 ω
  ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(-3, ey + 8, 3, 0, Math.PI); ctx.arc(3, ey + 8, 3, 0, Math.PI); ctx.stroke();
  // ほっぺ
  ctx.fillStyle = '#ff8fab88'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * (ex + 9), ey + 6, 5, 3, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

function crane(x, y) {
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, -10); ctx.lineTo(x, y - 50); ctx.stroke();
  ctx.fillStyle = '#6b4423'; ctx.beginPath(); ctx.arc(x, y - 50, 5, 0, 7); ctx.fill();
}

function glueMark() { if (!glued || !tower[glued - 1]) return; const tp = tower[glued - 1]; ctx.strokeStyle = '#7048e8'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(tp.x - tp.w / 2 - 8, sy(tp.y + tp.h) - 2); ctx.lineTo(tp.x + tp.w / 2 + 8, sy(tp.y + tp.h) - 2); ctx.stroke(); ctx.setLineDash([]); }
function frame(dt) {
  t += dt;
  // カメラ：一番上が画面の45%あたりに来るように
  camT = Math.max(0, topY() - (H - GROUND) * 0.42);
  camY += (camT - camY) * Math.min(1, dt * 4);
  if (cur) {
    const hangY = topY() + 175;
    if (cur.phase === 'swing') { cur.x = W / 2 + Math.sin(t * cur.sp + cur.ph) * cur.amp; cur.y = hangY; }
    else { cur.vy += 1900 * dt; cur.y -= cur.vy * dt; if (cur.y <= topY()) { cur.y = topY(); land(); } }
  }
  for (const f of falling) { f.vy -= 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; } // y は上が+
  for (const c of tower) c.squash += (1 - c.squash) * Math.min(1, dt * 10);
  if (shake > 0) shake = Math.max(0, shake - dt);
  if (msg) msg.t += dt;

  ctx.setTransform(S, 0, 0, S, 0, 0);
  sky();
  ctx.save();
  if (shake > 0) ctx.translate(rnd(-1, 1) * shake * 10, 0);
  ground(); milestones();
  // 塔（上の段ほど少しゆれる）
  let imb = 0; if (tower.length) { const tp = tower[tower.length - 1]; imb = Math.min(1, Math.abs(tp.x - BASE.x) / 90); }
  tower.forEach((c, i) => {
    const sway = Math.sin(t * 2.4) * i * 0.35 * (0.3 + imb);
    cat(c.x + sway, sy(c.y), c.w, c.h, c.coat, i === tower.length - 1 && state === 'play' ? 'happy' : 'idle', 0, c.squash);
  });
  glueMark();
  for (const f of falling) cat(f.x, sy(f.y), f.w, f.h, f.coat, 'scared', f.rot);
  if (cur) {
    if (cur.phase === 'swing') crane(cur.x, sy(cur.y + cur.h));
    cat(cur.x, sy(cur.y), cur.w, cur.h, cur.coat, cur.phase === 'drop' ? 'drop' : 'idle');
  }
  ctx.restore();
  // つぎの猫
  if (state === 'play' && nextSize) {
    ctx.fillStyle = '#fffaf2cc'; ctx.beginPath(); ctx.roundRect(W - 92, 14, 80, 48, 10); ctx.fill();
    ctx.fillStyle = '#6b4423'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('つぎ', W - 52, 28);
    ctx.fillText(nextSize === 70 ? '小さい猫' : nextSize === 88 ? 'ふつうの猫' : '大きい猫', W - 52, 50);
  }
  if (msg && msg.t < 1.1) {
    const a = Math.min(1, (1.1 - msg.t) * 3), y = H * 0.3 - msg.t * 20;
    ctx.globalAlpha = a; ctx.font = '900 30px sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.strokeText(msg.text, W / 2, y); ctx.fillStyle = msg.color; ctx.fillText(msg.text, W / 2, y);
    ctx.globalAlpha = 1;
  }
  if (state === 'play' && score === 0 && cur && cur.phase === 'swing') {
    ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.fillText('👆 画面のどこでもタップで落とす', W / 2, H - GROUND + 42);
  }
}

let last = 0;
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  if (state !== 'idle') frame(dt); else frameIdle(dt);
  requestAnimationFrame(loop);
}
function frameIdle(dt) { // スタート画面の後ろ
  if (!tower) { tower = [0, 1, 2].map((i) => ({ w: SIZES[(i + 1) % 3], h: 46, coat: COATS[i], x: W / 2 + (i - 1) * 8, y: BASE.h + i * 46, squash: 1 })); falling = []; t = 0; camY = 0; score = 0; cur = null; }
  t += dt; ctx.setTransform(S, 0, 0, S, 0, 0); sky(); ground();
  tower.forEach((c, i) => cat(c.x + Math.sin(t * 2 + i) * 2, sy(c.y), c.w, c.h, c.coat, 'idle'));
}

cv.addEventListener('pointerdown', (e) => { e.preventDefault(); drop(); updHud(); });
$('bslow').addEventListener('click', useSlow); $('bglue').addEventListener('click', useGlue);
addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); drop(); } });
$('go').onclick = () => { $('start').classList.add('hide'); tower = null; reset(); };
$('again').onclick = () => { $('over').classList.add('hide'); reset(); };
$('share').onclick = async () => {
  const text = `猫タワーで${score}段つみました🐱（${TITLES.find(([n]) => score >= n)[1]}）`, url = location.href.split('#')[0];
  shareResult(text + ' #猫ゲーム', url, { big: `${score}段`, sub: '称号：' + TITLES.find(([n]) => score >= n)[1] });
};
function toast(s) { const el = $('toast'); el.textContent = s; el.classList.remove('hide'); setTimeout(() => el.classList.add('hide'), 1800); }

state = 'idle'; resize(); updHud(); requestAnimationFrame(loop);
