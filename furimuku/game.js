// ボス猫がふりむくまで：画面を押している間だけ子猫が進む。ボス猫がふりむいた時に動いていたらアウト。ちゅ〜るまでたどり着けばステージクリア。
'use strict';
const TITLES = [[20, '伝説の忍び猫'], [12, '忍者子猫'], [7, 'しのび足の名人'], [3, 'ドキドキ子猫'], [0, 'すぐ見つかる子猫']];
const TOP = 230, BOT = 640;
let G, st = 'idle', holding = false;
const S = GameShell({
  id: 'furimuku', titles: TITLES, title: '🙈 ボス猫がふりむくまで', best: 'high',
  howto: '画面を<b>押している間だけ</b>子猫が進みます。<br>ボス猫が<b>ふりむいた時に動いていたらアウト</b>。耳がピクッとしたら指をはなそう！<br>ちゅ〜るまでたどり着けばクリア。',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { G = { stage: 1, t: 0 }; stage(); },
});
function stage() {
  Object.assign(G, { y: BOT, boss: 'away', bt: rnd(1.5, 3), warn: 0, look: 0, caught: false, coat: pick(COATS), fake: 0 });
  st = 'play'; S.hud(`ステージ ${G.stage}`, '押して進む・はなして止まる');
}
const press = (on) => (e) => { if (st !== 'play') return; e.preventDefault(); holding = on; };
S.cv.addEventListener('pointerdown', press(true)); S.cv.addEventListener('pointerup', press(false)); S.cv.addEventListener('pointercancel', press(false)); S.cv.addEventListener('pointerleave', press(false));
addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); if (st === 'play') holding = true; } });
addEventListener('keyup', (e) => { if (e.code === 'Space') holding = false; });

function step(dt) {
  G.t += dt; const lv = G.stage;
  const speed = Math.min(110, 62 + lv * 4);
  if (holding && !G.caught) G.y -= speed * dt;
  if (G.boss === 'away') {
    G.bt -= dt;
    if (G.bt <= 0) {
      // 耳ピクッ（予告）。ステージが進むと予告が短く、ときどきフェイント
      if (lv >= 3 && Math.random() < 0.25 && !G.fake) { G.fake = 1; G.bt = rnd(0.6, 1.2); G.twitch = 0.35; }
      else { G.boss = 'warn'; G.warn = rnd(0.12, Math.max(0.26, 0.75 - lv * 0.05)); G.fake = 0; }
    }
  } else if (G.boss === 'warn') {
    G.warn -= dt; if (G.warn <= 0) { G.boss = 'look'; G.look = rnd(0.9, 1.8); G.grace = 0.1; }
  } else if (G.boss === 'look') {
    G.grace -= dt;
    if (holding && G.grace <= 0) { G.caught = true; st = 'caught'; G.ct = 0; S.sfx('bad'); S.buzz(150); return; }
    G.look -= dt; if (G.look <= 0) { G.boss = 'away'; G.bt = rnd(Math.max(0.7, 2.6 - lv * 0.15), Math.max(1.4, 4 - lv * 0.2)); }
  }
  if (G.twitch > 0) G.twitch -= dt;
  if (G.y <= TOP + 70) { st = 'clear'; G.ct = 0; holding = false; S.sfx('coin'); S.buzz(20); }
}

function bossDraw(ctx, x, yb) {
  const w = 170, h = 100, coat = { b: '#5c5f66', s: '#373a40' };
  if (G && G.boss === 'look') { drawCat(ctx, x, yb, w, h, coat, 'angry'); return; }
  // うしろ姿
  ctx.save(); ctx.translate(x, yb);
  const tw = (G && (G.boss === 'warn' || G.twitch > 0)) ? Math.sin(performance.now() / 30) * 0.25 : 0;
  ctx.fillStyle = coat.b; ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 3;
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * w * 0.25, -h); ctx.rotate(s * tw); ctx.beginPath(); ctx.moveTo(s * w * 0.07, 12); ctx.lineTo(-s * w * 0.03, -30); ctx.lineTo(-s * w * 0.14, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, [h * 0.55, h * 0.55, 20, 20]); ctx.fill(); ctx.stroke();
  ctx.fillStyle = coat.s; for (const dx of [-0.25, 0, 0.25]) { ctx.beginPath(); ctx.ellipse(dx * w, -h * 0.55, 8, 26, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = coat.s; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -8); ctx.quadraticCurveTo(40, 30, 10, 50); ctx.stroke();
  ctx.restore();
  if (G && (G.boss === 'warn' || G.twitch > 0)) textOut(ctx, 'ピクッ', x + 100, yb - 110, 22, '#e03131');
}
function draw(dt) {
  const { ctx, W, H } = S;
  ctx.fillStyle = '#fff9db'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#ffec99'; ctx.beginPath(); ctx.moveTo(W / 2 - 40, TOP + 40); ctx.lineTo(W / 2 + 40, TOP + 40); ctx.lineTo(W / 2 + 120, H); ctx.lineTo(W / 2 - 120, H); ctx.fill();
  ctx.font = '40px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🍥', W / 2, TOP + 40); textOut(ctx, 'ちゅ〜る', W / 2, TOP + 62, 14, '#e8590c');
  bossDraw(ctx, W / 2, TOP - 10);
  if (!G) { drawCat(ctx, W / 2, BOT, 56, 34, COATS[0]); return; }
  if (G.boss === 'look') { ctx.fillStyle = '#fa525222'; ctx.fillRect(0, 0, W, H); }
  const wob = holding && st === 'play' ? Math.sin(G.t * 25) * 3 : 0;
  drawCat(ctx, W / 2 + wob, G.y, 56, 34, G.coat, st === 'caught' ? 'scared' : st === 'clear' ? 'happy' : 'idle');
  const prog = (BOT - G.y) / (BOT - TOP - 70);
  ctx.fillStyle = '#e9ecef'; ctx.fillRect(W - 24, TOP + 70, 10, BOT - TOP - 70); ctx.fillStyle = '#fab005'; ctx.fillRect(W - 24, G.y, 10, BOT - G.y);
  if (st === 'play') textOut(ctx, G.boss === 'look' ? 'うごくな…！' : holding ? 'そろり…そろり…' : '押して進む', W / 2, H - 40, 22, G.boss === 'look' ? '#e03131' : '#6b4423');
  if (st === 'caught') { G.ct += dt; textOut(ctx, 'みーつけた！', W / 2, 400, 40, '#e03131'); if (G.ct > 1.2) { st = 'over'; const sc = G.stage - 1; S.over({ score: sc, label: `${sc}ステージ`, title: TITLES.find(([n]) => sc >= n)[1], why: `ステージ${G.stage}で、あと${Math.round((1 - prog) * 100)}%のところで見つかった`, share: `「ボス猫がふりむくまで」で${sc}ステージ突破🙈 ちゅ〜るまであと少しだった…` }); } }
  if (st === 'clear') { G.ct += dt; textOut(ctx, 'ちゅ〜るゲット！', W / 2, 400, 36, '#2b8a3e'); if (G.ct > 1.2) { G.stage++; stage(); } }
}
S.loop((dt) => { if (st === 'play') step(dt); draw(dt); if (st === 'idle') S.hud(null); });
