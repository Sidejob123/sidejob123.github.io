// 色ちがい猫さがし：1匹だけ色がちがう猫を探す。60秒で何問とけるか。まちがえると3秒へる。
// 作戦：2.5秒以内に3問つづけて当てると+5秒（あせるとミスで−3秒）。5問ごとに🔍虫めがね（答えのある4分の1だけ残す）。
'use strict';
const TITLES = [[30, '神の目'], [22, '猫鑑定士'], [15, '目がいい'], [9, 'ふつうの目'], [0, 'のんびり屋']];
const HUES = [[30, 80, 62], [210, 25, 70], [0, 0, 55], [40, 60, 80], [280, 30, 72], [160, 30, 65], [15, 70, 55], [190, 45, 60]];
let G, st = 'idle';
const S = GameShell({
  id: 'irochigai', titles: TITLES, title: '🔍 色ちがい猫さがし', best: 'high',
  howto: 'たくさんの猫の中に、<b>1匹だけ色がちがう猫</b>がいます。見つけてタップ！<br>60秒で何問とける？ まちがえると3秒へります。<br>🔥<b>すばやく3問つづけて当てると+5秒</b>。<br>🔍5問ごとに<b>虫めがね</b>（さがす所を4分の1にできる）。むずかしくなってから使うのが作戦！',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { G = { lv: 0, time: S.rule === 'one' ? 90 : 60, max: S.rule === 'one' ? 90 : 60, fx: [], t: 0, fast: 0, glass: 0 }; st = 'play'; next(); },
});
const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
function next() {
  const lv = G.lv, n = Math.min(8, 2 + Math.floor((lv + 1) / 2)); // 2×2 → 8×8
  const [h, s, l] = pick(HUES), diff = Math.max(3, 22 - lv * 0.8); // ちがいはだんだん小さく
  const up = Math.random() < 0.5 ? 1 : -1;
  G.qt = 0;
  G.q = { n, odd: Math.floor(Math.random() * n * n), base: { b: hsl(h, s, l), s: hsl(h, s, l - 15) }, odd2: { b: hsl(h, s, l + up * diff), s: hsl(h, s, l - 15 + up * diff) } };
  hud();
}
function hud() { S.hud(G.lv, `残り ${Math.ceil(G.time)}秒　🔥${G.fast}/3${G.glass ? `　🔍×${G.glass}` : ''}`); }
const zoneOf = (i, n) => (Math.floor(i / n) < n / 2 ? 0 : 2) + (i % n < n / 2 ? 0 : 1);
const glassBtn = () => { const { size, y0 } = board(); return { x: S.W / 2 - 100, y: y0 + size + 22, w: 200, h: 50 }; };
const board = () => { const size = S.W - 30, x0 = 15, y0 = 150; return { size, x0, y0, cell: size / G.q.n }; };
S.onTap((x, y) => {
  if (st !== 'play') return;
  const gb = glassBtn();
  if (G.glass > 0 && G.q.n >= 4 && G.q.zone == null && x > gb.x && x < gb.x + gb.w && y > gb.y && y < gb.y + gb.h) { G.glass--; G.q.zone = zoneOf(G.q.odd, G.q.n); S.sfx('coin'); hud(); return; }
  const { x0, y0, cell } = board(), c = Math.floor((x - x0) / cell), r = Math.floor((y - y0) / cell);
  if (c < 0 || r < 0 || c >= G.q.n || r >= G.q.n) return;
  if (r * G.q.n + c === G.q.odd) {
    S.sfx('good'); S.buzz(12); G.lv++; G.fast = G.qt < 2.5 ? G.fast + 1 : 0;
    let msg = '正解！';
    if (G.fast >= 3) { G.fast = 0; G.time = Math.min(G.max, G.time + 5); msg = '🔥+5秒！'; S.sfx('coin'); }
    if (G.lv % 5 === 0) { G.glass++; msg += ' 🔍+1'; }
    G.fx.push({ x, y, s: msg, c: '#2b8a3e', t: 0 }); next();
  } else { S.sfx('bad'); S.buzz(80); G.time -= 3; G.fast = 0; G.fx.push({ x, y, s: '−3秒', c: '#e03131', t: 0 }); G.shake = 0.3; hud(); if (S.rule === 'one') end(); }
});
function draw(dt) {
  const { ctx, W, H } = S;
  ctx.fillStyle = '#f8f9fa'; ctx.fillRect(0, 0, W, H);
  if (!G) { for (let i = 0; i < 9; i++) drawCat(ctx, 70 + (i % 3) * 110, 260 + Math.floor(i / 3) * 90, 80, 48, i === 4 ? { b: hsl(30, 80, 70), s: hsl(30, 80, 55) } : { b: hsl(30, 80, 62), s: hsl(30, 80, 47) }); return; }
  if (st === 'play') { G.time -= dt; G.qt += dt; if (G.time <= 0) { G.time = 0; end(); } hud(); }
  const { size, x0, y0, cell } = board(), n = G.q.n;
  ctx.save(); if (G.shake > 0) { G.shake -= dt; ctx.translate(rnd(-4, 4), 0); }
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x0 - 5, y0 - 5, size + 10, size + 10, 12); ctx.fill();
  for (let i = 0; i < n * n; i++) {
    const r = Math.floor(i / n), c = i % n, cx = x0 + c * cell + cell / 2, yb = y0 + r * cell + cell * 0.82;
    const hit = st === 'over' && i === G.q.odd;
    if (hit) { ctx.strokeStyle = '#e03131'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, y0 + r * cell + cell / 2, cell * 0.48, 0, 7); ctx.stroke(); }
    if (G.q.zone != null && zoneOf(i, n) !== G.q.zone) ctx.globalAlpha = 0.12;
    if (S.rule === 'blink' && st === 'play') ctx.globalAlpha *= Math.sin(G.qt * 2.6 + i * 1.9) > -0.25 ? 1 : 0;
    ctx.save(); if (S.rule === 'spin' && st === 'play') { const my = yb - cell * 0.24; ctx.translate(cx, my); ctx.rotate(G.qt * 1.8 * (i % 2 ? 1 : -1)); ctx.translate(-cx, -my); }
    drawCat(ctx, cx, yb, cell * 0.78, cell * 0.48, i === G.q.odd ? G.q.odd2 : G.q.base, 'idle'); ctx.restore();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // 時間の棒
  ctx.fillStyle = '#e9ecef'; ctx.fillRect(15, 120, W - 30, 10); ctx.fillStyle = G.time < 10 ? '#fa5252' : '#4dabf7'; ctx.fillRect(15, 120, (W - 30) * G.time / G.max, 10);
  for (const f of G.fx) f.t += dt; G.fx = G.fx.filter((f) => f.t < 0.7);
  for (const f of G.fx) { ctx.globalAlpha = 1 - f.t / 0.7; textOut(ctx, f.s, f.x, f.y - f.t * 40, 26, f.c); ctx.globalAlpha = 1; }
  if (st === 'play' && G.lv === 0) textOut(ctx, '色がちがう猫をタップ！', W / 2, y0 + size + 50, 22, '#495057');
  if (st === 'play' && G.glass > 0 && G.q.n >= 4 && G.q.zone == null) { const b = glassBtn(); ctx.fillStyle = '#fff3bf'; ctx.strokeStyle = '#f08c00'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 25); ctx.fill(); ctx.stroke(); textOut(ctx, `🔍 虫めがね（のこり${G.glass}）`, W / 2, b.y + 33, 18, '#e8590c'); }
  if (st === 'play' && G.lv > 0) { const left = Math.max(0, 2.5 - G.qt); ctx.fillStyle = left > 0 ? '#ff922b' : '#dee2e6'; ctx.fillRect(15, 136, (W - 30) * left / 2.5, 5); }
}
function end() {
  if (st !== 'play') return; st = 'over'; const sc = G.lv;
  setTimeout(() => S.over({ score: sc, label: `${sc}問`, title: TITLES.find(([n]) => sc >= n)[1], why: (G.time > 0 ? 'まちがえた！' : '時間切れ！') + '（赤い丸が答え）<br><small>コツ：すばやく3問つづけて当てると+5秒。🔍はマスが多くなってから使おう</small>', share: `色ちがい猫さがしで${sc}問正解しました🔍 あなたは何問いける？` }), 1200);
}
S.loop((dt) => { draw(dt); if (st === 'idle') S.hud(null); });
