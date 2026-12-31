// 何匹いた？：猫が一瞬だけ出る。何匹いたか4択で答える。犬・ぬいぐるみはかぞえない。まちがえても❤️3つまで。4問連続正解で🔍ヒント。
'use strict';
const TITLES = [[22, '瞬間記憶の天才'], [15, 'カウントの達人'], [9, 'いい目をしてる'], [4, 'ふつうの人'], [0, 'まばたきした？']];
let G, st = 'idle';
const S = GameShell({
  id: 'nanbiki', titles: TITLES, title: '🔢 何匹いた？', best: 'high',
  howto: '猫が<b>一瞬だけ</b>出てきます。何匹いたか当ててね。<br>🐶犬はかぞえない！ <br>まちがえても❤️3つまでOK。<b>4問つづけて正解で🔍ヒント</b>（答えを2つ消せる）。使いどころが作戦！',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { G = { lv: 0, fx: [], life: 3, hint: 0, streak: 0 }; round(); },
});
function round() {
  const lv = G.lv, bk = S.rule === 'black', fl = S.rule === 'flash', n = Math.min(bk ? 9 : fl ? 8 : 14, (bk ? 1 : 3) + Math.floor(lv * (bk || fl ? 0.4 : 0.8)) + Math.floor(Math.random() * 3)), wh = COATS.filter((_, k) => k !== 2);
  const dogs = bk ? Math.min(8, 3 + Math.floor(lv / 2)) : lv >= 2 ? Math.floor(Math.random() * Math.min(4, 1 + lv / 3)) : 0;
  const items = [], ok = (x, y) => items.every((it) => Math.hypot(it.x - x, it.y - y) > 52);
  for (let k = 0; k < n + dogs; k++) { let x, y, tries = 0; do { x = rnd(45, S.W - 45); y = rnd(200, 600); } while (!ok(x, y) && ++tries < 60); items.push({ x, y, dog: !bk && k >= n, coat: bk ? (k < n ? COATS[2] : pick(wh)) : pick(COATS), s: rnd(0.75, 1.15), vx: S.rule === 'move' ? rnd(-34, 34) : 0, vy: S.rule === 'move' ? rnd(-34, 34) : 0 }); }
  const show = fl ? 0.6 : Math.max(0.7, 1.8 - lv * 0.08);
  const ch = new Set([n]); while (ch.size < 4) { const d = n + pick([-3, -2, -1, 1, 2, 3]); if (d > 0) ch.add(d); }
  G.q = { n, items, show, t: 0, choices: [...ch].sort((a, b) => a - b), pick: null };
  st = 'count'; G.ready = 1.0; hud();
}
function hud() { S.hud(G.lv, '❤️'.repeat(G.life) + '🤍'.repeat(3 - G.life) + (G.hint ? `　🔍×${G.hint}` : ''));
}
S.onTap((x, y) => {
  if (st !== 'answer') return;
  // 🔍ヒント：まちがいを2つ消す
  if (G.hint > 0 && !G.q.cut && y > 700 && y < 756 && Math.abs(x - S.W / 2) < 110) { G.hint--; const wrong = G.q.choices.filter((c) => c !== G.q.n).sort(() => Math.random() - 0.5); G.q.cut = wrong.slice(0, 2); S.sfx('coin'); hud(); return; }
  const i = G.q.choices.findIndex((_, k) => Math.abs(x - (15 + (k % 2) * 175 + 80)) < 80 && Math.abs(y - (560 + Math.floor(k / 2) * 80)) < 32);
  if (i < 0 || G.q.cut?.includes(G.q.choices[i])) return;
  G.q.pick = G.q.choices[i]; st = 'reveal'; G.rt = 0;
  if (G.q.pick === G.q.n) { G.lv++; G.streak++; if (G.streak % 4 === 0) { G.hint++; G.q.bonus = true; } S.sfx('good'); S.buzz(12); } else { G.life--; G.streak = 0; S.sfx('bad'); S.buzz(80); }
  hud();
});
function draw(dt) {
  const { ctx, W, H } = S;
  ctx.fillStyle = '#e6fcf5'; ctx.fillRect(0, 0, W, H);
  if (!G) { for (let i = 0; i < 6; i++) drawCat(ctx, 60 + (i % 3) * 120, 300 + Math.floor(i / 3) * 90, 70, 42, COATS[i]); return; }
  const q = G.q;
  if (st === 'count') {
    if (G.ready > 0) { G.ready -= dt; textOut(ctx, G.ready > 0.5 ? 'よーい…' : S.rule === 'black' ? '黒猫だけ！' : 'みて！', W / 2, 380, 40, '#0ca678'); return; }
    q.t += dt;
    for (const it of q.items) { it.x += it.vx * dt; it.y += it.vy * dt; if (it.dog) { ctx.font = `${50 * it.s}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('🐶', it.x, it.y + 16); } else drawCat(ctx, it.x, it.y + 20, 66 * it.s, 40 * it.s, it.coat); }
    ctx.fillStyle = '#c3fae8'; ctx.fillRect(15, 150, (W - 30) * Math.max(0, 1 - q.t / q.show), 8);
    if (q.t >= q.show) st = 'answer';
  }
  if (st === 'answer' || st === 'reveal') {
    textOut(ctx, S.rule === 'black' ? '黒猫は何匹いた？' : '猫は何匹いた？', W / 2, 300, 32, '#087f5b');
    textOut(ctx, S.rule === 'black' ? '（ほかの色はかぞえない）' : '（犬はかぞえない）', W / 2, 340, 18, '#495057');
    q.choices.forEach((c, k) => {
      const x = 15 + (k % 2) * 175, y = 528 + Math.floor(k / 2) * 80;
      const good = st === 'reveal' && c === q.n, bad = st === 'reveal' && c === q.pick && c !== q.n, cut = q.cut?.includes(c) && !good;
      ctx.globalAlpha = cut ? 0.25 : 1;
      ctx.fillStyle = good ? '#40c057' : bad ? '#fa5252' : '#fff'; ctx.strokeStyle = '#087f5b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(x, y, 160, 64, 14); ctx.fill(); ctx.stroke();
      textOut(ctx, `${c}匹`, x + 80, y + 44, 30, good || bad ? '#fff' : '#087f5b', good || bad ? '#0005' : '#fff');
      ctx.globalAlpha = 1;
    });
    if (st === 'answer' && G.hint > 0 && !q.cut) { ctx.fillStyle = '#fff3bf'; ctx.strokeStyle = '#f08c00'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(W / 2 - 110, 702, 220, 52, 26); ctx.fill(); ctx.stroke(); textOut(ctx, `🔍 ヒントを使う（のこり${G.hint}）`, W / 2, 736, 18, '#e8590c'); }
    if (st === 'answer' && !G.hint) textOut(ctx, `あと${4 - (G.streak % 4)}問つづけて正解で 🔍ヒント`, W / 2, 730, 15, '#868e96');
  }
  if (st === 'reveal') {
    G.rt += dt;
    for (const it of q.items) { // さっきの絵を小さく見せる
      const x = W / 2 + (it.x - W / 2) * 0.62, y = 388 + (it.y - 200) * 0.32;
      if (it.dog) { ctx.font = `${26 * it.s}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('🐶', x, y + 8); } else drawCat(ctx, x, y + 10, 36 * it.s, 22 * it.s, it.coat);
    }
    const ok = q.pick === q.n;
    textOut(ctx, ok ? (q.bonus ? '正解！ 🔍ヒント+1' : '正解！') : `ざんねん… 正解は${q.n}匹${G.life ? `（❤️のこり${G.life}）` : ''}`, W / 2, 230, ok ? 30 : 24, ok ? '#2b8a3e' : '#e03131');
    if (G.rt > 1.4) { if (ok || G.life > 0) round(); else { st = 'over'; const sc = G.lv; S.over({ score: sc, label: `${sc}問正解`, title: TITLES.find(([n]) => sc >= n)[1], why: `❤️がなくなりました。最後の問題：猫は${q.n}匹（あなたは${q.pick}匹）<br><small>4問つづけて正解すると🔍ヒント。むずかしい問題までとっておくのが作戦</small>`, share: `「何匹いた？」で${sc}問正解🔢 一瞬で数えられる？` }); } }
  }
}
S.loop((dt) => { draw(dt); if (st === 'idle') S.hud(null); });
