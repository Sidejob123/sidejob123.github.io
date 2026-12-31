// 猫ジャンプ：走る猫をタップでジャンプ（空中でもう1回できる）。きゅうり・そうじ機・お風呂をよける。だんだん速くなる。
'use strict';
const TITLES = [[1500, '伝説のジャンプ猫'], [800, '忍者猫'], [400, 'すばしっこい猫'], [150, 'ふつうの猫'], [0, 'こたつ猫']];
const OBS = [{ e: '🥒', w: 34, h: 30 }, { e: '🥒', w: 34, h: 30 }, { e: '🤖', w: 50, h: 46 }, { e: '🛁', w: 64, h: 44 }, { e: '💧', w: 30, h: 34, fly: true }];
const GY = 560;
let G, st = 'idle';
const S = GameShell({
  id: 'jump', titles: TITLES, title: '🐈 猫ジャンプ', best: 'high', fmt: (b) => `${b}m`,
  howto: '<b>タップでジャンプ</b>（空中でもう1回できる）。<br>きゅうり🥒・そうじ機🤖・お風呂🛁をよけて、どこまで走れる？<br><b>🐟を3匹とるとバリア🛡</b>（1回ぶつかっても平気・2つまで）。高い所の魚をねらうか、安全にいくか…が作戦！',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { G = { x: 80, y: 0, vy: 0, jumps: 0, dist: 0, sp: 260, obs: [], next: 1.2, t: 0, coat: S.coat(), fish: [], fishN: 0, shield: 0, inv: 0 }; st = 'play'; },
});
S.onTap(() => { if (st === 'play' && G.jumps < 2) { S.sfx('jump'); G.vy = G.jumps ? 560 : 640; G.jumps++; } });
addEventListener('keydown', (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); if (st === 'play' && G.jumps < 2) { G.vy = G.jumps ? 560 : 640; G.jumps++; } } });
function step(dt) {
  G.t += dt; G.sp = Math.min(620, (S.rule === 'fish' ? 340 : 260) + G.t * 9); G.dist += G.sp * dt / 40;
  G.vy -= (S.rule === 'moon' ? 950 : 1900) * dt; G.y += G.vy * dt; if (G.y <= 0) { G.y = 0; G.vy = 0; G.jumps = 0; }
  G.next -= dt;
  if (G.next <= 0) {
    const o = pick(OBS.filter((o) => !o.fly || G.t > 12));
    G.obs.push({ ...o, x: S.W + 40, y: o.fly ? rnd(70, 110) : 0 });
    if (G.t > 20 && Math.random() < 0.25) G.obs.push({ ...OBS[0], x: S.W + 40 + 46, y: 0 }); // 2本つづき
    G.next = Math.max(0.55, 1.5 - G.t * 0.02) * rnd(0.8, 1.4) * (S.rule === 'moon' ? 1.6 : 1);
    if (Math.random() < (S.rule === 'fish' ? 1 : 0.35)) for (let k = 0; k < (S.rule === 'fish' ? 2 : 1); k++) G.fish.push({ x: S.W + 120 + k * 60, y: rnd(60, S.rule === 'moon' ? 260 : 160) });
  }
  for (const o of G.obs) o.x -= G.sp * dt; G.obs = G.obs.filter((o) => o.x > -80);
  for (const f of G.fish) f.x -= G.sp * dt; G.fish = G.fish.filter((f) => f.x > -40 && !f.got);
  // あたり判定（少しゆるめ）
  const cx = G.x, cy = G.y + 18;
  if (G.inv > 0) G.inv -= dt;
  for (const o of G.obs) if (G.inv <= 0 && Math.abs(o.x - cx) < (o.w + 50) / 2 - 10 && Math.abs(o.y + o.h / 2 - cy) < (o.h + 34) / 2 - 8) {
    if (G.shield > 0) { G.shield--; G.inv = 1.0; o.x = -200; S.sfx('drop'); S.buzz(40); G.pop = { t: 0, s: '🛡バリアでセーフ！' }; continue; }
    return end(o);
  }
  for (const f of G.fish) if (Math.abs(f.x - cx) < 34 && Math.abs(f.y - cy) < 34) { f.got = true; S.sfx('coin'); G.dist += 20; G.fishN++; if (G.fishN % 3 === 0 && G.shield < 2) { G.shield++; S.sfx('good'); G.pop = { t: 0, s: '🛡バリアゲット！' }; } else G.pop = { t: 0 }; }
}
function end(o) {
  st = 'over'; S.sfx('bad'); S.buzz(120); const sc = Math.floor(G.dist);
  setTimeout(() => S.over({ score: sc, label: `${sc}m`, title: TITLES.find(([n]) => sc >= n)[1], why: `${o.e}にぶつかった！`, share: `猫ジャンプで${sc}m走りました🐈 きゅうりに負けた…` }), 700);
}
function draw() {
  const { ctx, W, H } = S;
  const k = Math.min(1, (G?.t ?? 0) / 90);
  const sky = ctx.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, `hsl(${200 - k * 170},70%,${80 - k * 25}%)`); sky.addColorStop(1, '#fff4e6'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const off = (G?.dist ?? 0) * 40;
  ctx.fillStyle = '#ffffffaa'; for (let i = 0; i < 4; i++) { const x = ((i * 140 - off * 0.2) % (W + 100) + W + 100) % (W + 100) - 50; ctx.beginPath(); ctx.arc(x, 120 + i * 40, 22, 0, 7); ctx.arc(x + 26, 112 + i * 40, 26, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#c08552'; ctx.fillRect(0, GY, W, H - GY); ctx.fillStyle = '#a86f3f'; for (let x = -((off) % 40); x < W; x += 40) ctx.fillRect(x, GY, 3, 14);
  if (!G) { drawCat(ctx, 120, GY, 70, 42, COATS[0], 'happy'); ctx.font = '34px sans-serif'; ctx.fillText('🥒', 260, GY - 4); return; }
  for (const f of G.fish) { ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🐟', f.x, GY - f.y + 10); }
  for (const o of G.obs) { ctx.font = `${o.h + 6}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(o.e, o.x, GY - o.y - 2); }
  const run = st === 'play' && G.y === 0 ? Math.sin(G.t * 22) * 3 : 0;
  if (G.shield > 0) { ctx.strokeStyle = G.shield > 1 ? '#7048e8' : '#4dabf7'; ctx.lineWidth = 4; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(G.x, GY - G.y + run - 20, 44, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  if (G.inv > 0 && Math.floor(G.inv * 10) % 2) ctx.globalAlpha = 0.4;
  drawCat(ctx, G.x, GY - G.y + run, 64, 38, G.coat, st === 'over' ? 'scared' : G.y > 0 ? 'happy' : 'idle', G.y > 0 ? -0.15 : 0);
  if (S.rule === 'night') { const y = GY - G.y - 20, r = ctx.createRadialGradient(G.x + 60, y, 90, G.x + 60, y, 210); r.addColorStop(0, 'rgba(12,16,40,0)'); r.addColorStop(1, 'rgba(12,16,40,.97)'); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H); }
  if (G.pop && G.pop.t < 0.6) { G.pop.t += 1 / 60; ctx.globalAlpha = 1; textOut(ctx, G.pop.s || '+20m 🐟', Math.min(S.W - 90, G.x + 60), GY - G.y - 70 - G.pop.t * 30, 20, '#1971c2'); }
  ctx.globalAlpha = 1;
  S.hud(`${Math.floor(G.dist)}m`, `🐟${G.fishN % 3}/3 でバリア　${'🛡'.repeat(G.shield)}`);
  if (G.t < 2.5 && st === 'play') textOut(ctx, '👆 タップでジャンプ', W / 2, 300, 24, '#6b4423');
}
S.loop((dt) => { if (st === 'play') step(dt); draw(); if (st === 'idle') S.hud(null); });
