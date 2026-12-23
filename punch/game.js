// 猫パンチ反射神経：9つの穴から出てくる猫だけをタップ。犬をタップしたら終わり、猫を3回逃しても終わり。だんだん速くなる。
'use strict';
const TITLES = [[60, '神の肉球'], [40, '猫パンチ名人'], [25, '反射神経○'], [12, 'ふつうの猫好き'], [0, 'のんびり屋']];
let P, st = 'idle';
const S = GameShell({
  id: 'punch', titles: TITLES, title: '🐾 猫パンチ反射神経', best: 'high',
  howto: '穴から出てきた<b>猫だけタップ</b>！<br>🐶犬をタップしたらアウト。猫を3回逃してもアウト。',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: start,
});
const HOLES = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) HOLES.push({ x: 70 + c * 110, y: 250 + r * 130 });

function start() { P = { score: 0, miss: 0, t: 0, next: 0.6, pops: [], fx: [] }; st = 'play'; hud(); }
function hud() { S.hud(P.score, '❤️'.repeat(3 - P.miss) + '🤍'.repeat(P.miss)); }
const speed = () => Math.max(0.36, 1.25 - P.score * 0.016); // 出ている時間

function step(dt) {
  P.t += dt; P.next -= dt;
  if (P.next <= 0) {
    const free = HOLES.map((h, i) => i).filter((i) => !P.pops.some((p) => p.i === i));
    if (free.length) {
      const dogRate = Math.min(0.35, 0.12 + P.score * 0.006);
      const kind = Math.random() < dogRate ? 'dog' : Math.random() < 0.08 ? 'gold' : 'cat';
      P.pops.push({ i: pick(free), kind, coat: pick(COATS), t: 0, life: speed() * (kind === 'gold' ? 0.7 : 1), hit: false });
    }
    P.next = Math.max(0.28, 0.85 - P.score * 0.012) * rnd(0.7, 1.2);
    if (P.score > 15 && Math.random() < 0.3) P.next *= 0.4; // 2匹同時
  }
  for (const p of P.pops) p.t += dt;
  for (const p of P.pops.filter((p) => !p.hit && p.t > p.life)) {
    if (p.kind !== 'dog') { P.miss++; S.sfx('bad'); S.buzz(60); P.fx.push({ x: HOLES[p.i].x, y: HOLES[p.i].y - 60, s: 'にげた…', c: '#868e96', t: 0 }); hud(); if (P.miss >= 3) return end('猫を3回逃した…'); }
  }
  P.pops = P.pops.filter((p) => (p.hit ? p.t < p.hitT + 0.25 : p.t <= p.life));
}

S.onTap((x, y) => {
  if (st !== 'play') return;
  const p = P.pops.find((p) => !p.hit && Math.hypot(HOLES[p.i].x - x, HOLES[p.i].y - 25 - y) < 58);
  if (!p) return;
  p.hit = true; p.hitT = p.t;
  if (p.kind === 'dog') { S.sfx('bad'); S.buzz(150); P.fx.push({ x, y: y - 40, s: 'ワン！', c: '#e03131', t: 0 }); return end('犬をタップしてしまった…'); }
  const add = p.kind === 'gold' ? 5 : 1; S.sfx(add > 1 ? 'coin' : 'good'); S.buzz(10); P.score += add; hud();
  P.fx.push({ x, y: y - 40, s: add > 1 ? '+5 金の猫！' : pick(['ニャ！', '+1', 'ぽふっ']), c: add > 1 ? '#f59f00' : '#e8590c', t: 0 });
});

function end(why) {
  st = 'over'; const sc = P.score;
  setTimeout(() => S.over({ score: sc, label: `${sc}匹`, title: TITLES.find(([n]) => sc >= n)[1], why, share: `猫パンチ反射神経で${sc}匹タップしました🐾` }), 700);
}

function draw() {
  const { ctx, W, H } = S;
  ctx.fillStyle = '#d3f9d8'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#b2f2bb'; for (let i = 0; i < 30; i++) ctx.fillRect((i * 67) % W, (i * 131) % H, 4, 10);
  for (const [i, h] of HOLES.entries()) {
    ctx.fillStyle = '#5c3d2e'; ctx.beginPath(); ctx.ellipse(h.x, h.y, 48, 16, 0, 0, 7); ctx.fill();
    const p = P && P.pops.find((p) => p.i === i);
    if (p) {
      const up = p.hit ? Math.max(0, 1 - (p.t - p.hitT) * 4) : Math.min(1, p.t * 8, (p.life - p.t) * 8);
      ctx.save(); ctx.beginPath(); ctx.rect(h.x - 60, h.y - 100, 120, 100); ctx.clip();
      const yb = h.y + 50 - up * 50;
      if (p.kind === 'dog') { ctx.font = '62px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🐶', h.x, yb - 4); }
      else drawCat(ctx, h.x, yb, 78, 48, p.kind === 'gold' ? { b: '#ffd43b', s: '#f59f00' } : p.coat, p.hit ? 'happy' : 'idle');
      ctx.restore();
    }
    ctx.fillStyle = '#8d6e4f'; ctx.beginPath(); ctx.ellipse(h.x, h.y + 2, 50, 10, 0, 0, Math.PI); ctx.fill();
  }
  if (P) P.fx = P.fx.filter((f) => f.t < 0.7);
  if (P) for (const f of P.fx) { f.t += 1 / 60; if (f.t < 0.7) { ctx.globalAlpha = 1 - f.t / 0.7; textOut(ctx, f.s, f.x, f.y - f.t * 40, 24, f.c); ctx.globalAlpha = 1; } }
  if (P && st === 'play' && P.t < 2.5) textOut(ctx, '猫だけタップ！ 犬はダメ', W / 2, 150, 24, '#2b8a3e');
}

S.loop((dt) => { if (st === 'play') step(dt); draw(); if (st === 'idle') S.hud(null); });
