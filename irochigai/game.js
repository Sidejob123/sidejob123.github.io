// 色ちがい猫さがし：たくさんの猫の中に1匹だけ色が少しちがう猫がいる。60秒で何問とけるか。まちがえると3秒へる。
'use strict';
const TITLES = [[30, '神の目'], [22, '猫鑑定士'], [15, '目がいい'], [9, 'ふつうの目'], [0, 'のんびり屋']];
const HUES = [[30, 80, 62], [210, 25, 70], [0, 0, 55], [40, 60, 80], [280, 30, 72], [160, 30, 65], [15, 70, 55], [190, 45, 60]];
let G, st = 'idle';
const S = GameShell({
  id: 'irochigai', titles: TITLES, title: '🔍 色ちがい猫さがし', best: 'high',
  howto: 'たくさんの猫の中に、<b>1匹だけ色がちがう猫</b>がいます。見つけてタップ！<br>60秒で何問とける？ まちがえると3秒へります。',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { G = { lv: 0, time: 60, fx: [], t: 0 }; st = 'play'; next(); },
});
const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
function next() {
  const lv = G.lv, n = Math.min(8, 2 + Math.floor((lv + 1) / 2)); // 2×2 → 8×8
  const [h, s, l] = pick(HUES), diff = Math.max(3, 22 - lv * 0.8); // ちがいはだんだん小さく
  const up = Math.random() < 0.5 ? 1 : -1;
  G.q = { n, odd: Math.floor(Math.random() * n * n), base: { b: hsl(h, s, l), s: hsl(h, s, l - 15) }, odd2: { b: hsl(h, s, l + up * diff), s: hsl(h, s, l - 15 + up * diff) } };
  S.hud(G.lv, `残り ${Math.ceil(G.time)}秒`);
}
const board = () => { const size = S.W - 30, x0 = 15, y0 = 150; return { size, x0, y0, cell: size / G.q.n }; };
S.onTap((x, y) => {
  if (st !== 'play') return;
  const { x0, y0, cell } = board(), c = Math.floor((x - x0) / cell), r = Math.floor((y - y0) / cell);
  if (c < 0 || r < 0 || c >= G.q.n || r >= G.q.n) return;
  if (r * G.q.n + c === G.q.odd) { S.sfx('good'); S.buzz(12); G.lv++; G.fx.push({ x, y, s: '正解！', c: '#2b8a3e', t: 0 }); next(); }
  else { S.sfx('bad'); S.buzz(80); G.time -= 3; G.fx.push({ x, y, s: '−3秒', c: '#e03131', t: 0 }); G.shake = 0.3; }
});
function draw(dt) {
  const { ctx, W, H } = S;
  ctx.fillStyle = '#f8f9fa'; ctx.fillRect(0, 0, W, H);
  if (!G) { for (let i = 0; i < 9; i++) drawCat(ctx, 70 + (i % 3) * 110, 260 + Math.floor(i / 3) * 90, 80, 48, i === 4 ? { b: hsl(30, 80, 70), s: hsl(30, 80, 55) } : { b: hsl(30, 80, 62), s: hsl(30, 80, 47) }); return; }
  if (st === 'play') { G.time -= dt; if (G.time <= 0) { G.time = 0; end(); } S.hud(G.lv, `残り ${Math.ceil(G.time)}秒`); }
  const { size, x0, y0, cell } = board(), n = G.q.n;
  ctx.save(); if (G.shake > 0) { G.shake -= dt; ctx.translate(rnd(-4, 4), 0); }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x0 - 5, y0 - 5, size + 10, size + 10, 12); ctx.fill();
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n), c = i % n, cx = x0 + c * cell + cell / 2, yb = y0 + r * cell + cell * 0.82;
    const hit = st === 'over' && i === G.q.odd;
    if (hit) { ctx.strokeStyle = '#e03131'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, y0 + r * cell + cell / 2, cell * 0.48, 0, 7); ctx.stroke(); }
    drawCat(ctx, cx, yb, cell * 0.78, cell * 0.48, i === G.q.odd ? G.q.odd2 : G.q.base, 'idle');
  }
  ctx.restore();
  // 時間の棒
  ctx.fillStyle = '#e9ecef'; ctx.fillRect(15, 120, W - 30, 10); ctx.fillStyle = G.time < 10 ? '#fa5252' : '#4dabf7'; ctx.fillRect(15, 120, (W - 30) * G.time / 60, 10);
  for (const f of G.fx) f.t += dt; G.fx = G.fx.filter((f) => f.t < 0.7);
  for (const f of G.fx) { ctx.globalAlpha = 1 - f.t / 0.7; textOut(ctx, f.s, f.x, f.y - f.t * 40, 26, f.c); ctx.globalAlpha = 1; }
  if (st === 'play' && G.lv === 0) textOut(ctx, '色がちがう猫をタップ！', W / 2, y0 + size + 50, 22, '#495057');
}
function end() {
  st = 'over'; const sc = G.lv;
  setTimeout(() => S.over({ score: sc, label: `${sc}問`, title: TITLES.find(([n]) => sc >= n)[1], why: '時間切れ！（赤い丸が答え）', share: `色ちがい猫さがしで${sc}問正解しました🔍 あなたは何問いける？` }), 1200);
}
S.loop((dt) => { draw(dt); if (st === 'idle') S.hud(null); });
