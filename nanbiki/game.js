// 何匹いた？：猫が一瞬だけ出る。何匹いたか4択で答える。犬・ぬいぐるみはかぞえない。まちがえたら終わり。
'use strict';
const TITLES = [[15, '瞬間記憶の天才'], [10, 'カウントの達人'], [6, 'いい目をしてる'], [3, 'ふつうの人'], [0, 'まばたきした？']];
let G, st = 'idle';
const S = GameShell({
  id: 'nanbiki', titles: TITLES, title: '🔢 何匹いた？', best: 'high',
  howto: '猫が<b>一瞬だけ</b>出てきます。何匹いたか当ててね。<br>🐶犬はかぞえない！ まちがえたら終わり。',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { G = { lv: 0, fx: [] }; round(); },
});
function round() {
  const lv = G.lv, n = Math.min(14, 3 + Math.floor(lv * 0.8) + Math.floor(Math.random() * 3));
  const dogs = lv >= 2 ? Math.floor(Math.random() * Math.min(4, 1 + lv / 3)) : 0;
  const items = [], ok = (x, y) => items.every((it) => Math.hypot(it.x - x, it.y - y) > 52);
  for (let k = 0; k < n + dogs; k++) { let x, y, tries = 0; do { x = rnd(45, S.W - 45); y = rnd(200, 600); } while (!ok(x, y) && ++tries < 60); items.push({ x, y, dog: k >= n, coat: pick(COATS), s: rnd(0.75, 1.15) }); }
  const show = Math.max(0.7, 1.8 - lv * 0.08);
  const ch = new Set([n]); while (ch.size < 4) { const d = n + pick([-3, -2, -1, 1, 2, 3]); if (d > 0) ch.add(d); }
  G.q = { n, items, show, t: 0, choices: [...ch].sort((a, b) => a - b), pick: null };
  st = 'count'; G.ready = 1.0; S.hud(G.lv, '連続正解');
}
S.onTap((x, y) => {
  if (st !== 'answer') return;
  const i = G.q.choices.findIndex((_, k) => Math.abs(x - (15 + (k % 2) * 175 + 80)) < 80 && Math.abs(y - (560 + Math.floor(k / 2) * 80)) < 32);
  if (i < 0) return;
  G.q.pick = G.q.choices[i]; st = 'reveal'; G.rt = 0;
  if (G.q.pick === G.q.n) { G.lv++; S.sfx('good'); S.buzz(12); } else { S.sfx('bad'); S.buzz(80); }
});
function draw(dt) {
  const { ctx, W, H } = S;
  ctx.fillStyle = '#e6fcf5'; ctx.fillRect(0, 0, W, H);
  if (!G) { for (let i = 0; i < 6; i++) drawCat(ctx, 60 + (i % 3) * 120, 300 + Math.floor(i / 3) * 90, 70, 42, COATS[i]); return; }
  const q = G.q;
  if (st === 'count') {
    if (G.ready > 0) { G.ready -= dt; textOut(ctx, G.ready > 0.5 ? 'よーい…' : 'みて！', W / 2, 380, 40, '#0ca678'); return; }
    q.t += dt;
    for (const it of q.items) { if (it.dog) { ctx.font = `${50 * it.s}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('🐶', it.x, it.y + 16); } else drawCat(ctx, it.x, it.y + 20, 66 * it.s, 40 * it.s, it.coat); }
    ctx.fillStyle = '#c3fae8'; ctx.fillRect(15, 150, (W - 30) * Math.max(0, 1 - q.t / q.show), 8);
    if (q.t >= q.show) st = 'answer';
  }
  if (st === 'answer' || st === 'reveal') {
    textOut(ctx, '猫は何匹いた？', W / 2, 300, 32, '#087f5b');
    textOut(ctx, '（犬はかぞえない）', W / 2, 340, 18, '#495057');
    q.choices.forEach((c, k) => {
      const x = 15 + (k % 2) * 175, y = 528 + Math.floor(k / 2) * 80;
      const good = st === 'reveal' && c === q.n, bad = st === 'reveal' && c === q.pick && c !== q.n;
      ctx.fillStyle = good ? '#40c057' : bad ? '#fa5252' : '#fff'; ctx.strokeStyle = '#087f5b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(x, y, 160, 64, 14); ctx.fill(); ctx.stroke();
      textOut(ctx, `${c}匹`, x + 80, y + 44, 30, good || bad ? '#fff' : '#087f5b', good || bad ? '#0005' : '#fff');
    });
  }
  if (st === 'reveal') {
    G.rt += dt;
    for (const it of q.items) { // さっきの絵を小さく見せる
      const x = W / 2 + (it.x - W / 2) * 0.62, y = 388 + (it.y - 200) * 0.32;
      if (it.dog) { ctx.font = `${26 * it.s}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('🐶', x, y + 8); } else drawCat(ctx, x, y + 10, 36 * it.s, 22 * it.s, it.coat);
    }
    const ok = q.pick === q.n;
    textOut(ctx, ok ? '正解！' : `ざんねん… 正解は${q.n}匹`, W / 2, 230, 30, ok ? '#2b8a3e' : '#e03131');
    if (G.rt > 1.4) { if (ok) round(); else { st = 'over'; const sc = G.lv; S.over({ score: sc, label: `${sc}問連続`, title: TITLES.find(([n]) => sc >= n)[1], why: `最後の問題：猫は${q.n}匹（あなたは${q.pick}匹）`, share: `「何匹いた？」で${sc}問連続正解🔢 一瞬で数えられる？` }); } }
  }
}
S.loop((dt) => { draw(dt); if (st === 'idle') S.hud(null); });
