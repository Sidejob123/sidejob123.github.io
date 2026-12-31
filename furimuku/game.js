// ボス猫がふりむくまで：画面を押している間だけ子猫が進む。ボス猫がふりむいた時に動いていたらアウト。ちゅ〜るまでたどり着けばステージクリア。
// 作戦：道の📦ダンボールの中にいる間は、動いていても見つからない（箱から箱へ走る）。❤️3つ。見つかると❤️-1で1つ前の箱へもどる。
'use strict';
const TITLES = [[20, '伝説の忍び猫'], [12, '忍者子猫'], [7, 'しのび足の名人'], [3, 'ドキドキ子猫'], [0, 'すぐ見つかる子猫']];
const TOP = 230, BOT = 640;
let G, st = 'idle', holding = false;
const S = GameShell({
  id: 'furimuku', titles: TITLES, title: '🙈 ボス猫がふりむくまで', best: 'high',
  howto: '画面を<b>押している間だけ</b>子猫が進みます。<br>ボス猫が<b>ふりむいた時に動いていたらアウト</b>。耳がピクッとしたら指をはなそう！<br>ちゅ〜るまでたどり着けばクリア。<br>⏰<b>時間内にたどり着こう</b>。📦<b>ダンボールの中なら動いても見つからない</b>。箱から箱へ、いつ走るかが作戦！<br>見つかっても❤️3つまでOK（1つ前の箱にもどる）。',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { G = { stage: 1, t: 0, life: 3 }; stage(); },
});
function stage() {
  // ダンボール：ステージが進むと少なくなる
  const nb = S.rule === 'nobox' ? 0 : Math.max(1, 3 - Math.floor((G.stage - 1) / 4)), boxes = [], span = BOT - TOP - 150;
  for (let i = 0; i < nb; i++) boxes.push(Math.round(BOT - 70 - span * (i + 0.5 + rnd(-0.2, 0.2)) / nb));
  Object.assign(G, { y: BOT, boss: 'away', bt: rnd(1.5, 3), warn: 0, look: 0, caught: false, coat: S.coat(), fake: 0, boxes, limit: Math.max(6.5, 11 - G.stage * 0.35) * ({ nobox: 1.5, restless: 1.3, dash: 0.55 }[S.rule] ?? 1), left: 0 });
  G.left = G.limit;
  st = 'play'; hud();
}
const inBox = () => G.boxes.some((b) => Math.abs(G.y - b) < 30);
function hud() { S.hud(`ステージ ${G.stage}`, '❤️'.repeat(G.life) + '🤍'.repeat(3 - G.life) + (S.rule === 'nobox' ? '　かくれる箱なし' : '　📦の中は安全'));
}
const press = (on) => (e) => { if (st !== 'play') return; e.preventDefault(); holding = on; };
S.cv.addEventListener('pointerdown', press(true)); S.cv.addEventListener('pointerup', press(false)); S.cv.addEventListener('pointercancel', press(false)); S.cv.addEventListener('pointerleave', press(false));
addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); if (st === 'play') holding = true; } });
addEventListener('keyup', (e) => { if (e.code === 'Space') holding = false; });

function step(dt) {
  G.t += dt; const lv = G.stage;
  const speed = Math.min(110, 62 + lv * 4) * (S.rule === 'dash' ? 2 : 1), re = S.rule === 'restless' ? 0.42 : 1;
  if (holding && !G.caught) G.y -= speed * dt;
  if (G.boss === 'away') {
    G.bt -= dt;
    if (G.bt <= 0) {
      // 耳ピクッ（予告）。ステージが進むと予告が短く、ときどきフェイント
      if (lv >= 3 && Math.random() < 0.25 && !G.fake) { G.fake = 1; G.bt = rnd(0.6, 1.2); G.twitch = 0.35; }
      else { G.boss = 'warn'; G.warn = rnd(0.12, Math.max(0.26, 0.75 - lv * 0.05)); G.fake = 0; }
    }
  } else if (G.boss === 'warn') {
    G.warn -= dt; if (G.warn <= 0) { G.boss = 'look'; G.look = rnd(0.9, 1.8) * re; G.grace = 0.1; }
  } else if (G.boss === 'look') {
    G.grace -= dt;
    if (holding && G.grace <= 0 && !inBox()) { G.caught = true; st = 'caught'; G.ct = 0; S.sfx('bad'); S.buzz(150); return; }
    G.look -= dt; if (G.look <= 0) { G.boss = 'away'; G.bt = rnd(Math.max(0.7, 2.6 - lv * 0.15), Math.max(1.4, 4 - lv * 0.2)) * re; }
  }
  if (G.twitch > 0) G.twitch -= dt;
  G.left -= dt;
  if (G.left <= 0) { G.caught = true; G.timeup = true; st = 'caught'; G.ct = 0; S.sfx('bad'); S.buzz(150); return; }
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
  if (st === 'play' || st === 'caught') { ctx.fillStyle = '#e9ecef'; ctx.fillRect(20, TOP - 150, W - 40, 8); ctx.fillStyle = G.left < 3 ? '#fa5252' : '#40c057'; ctx.fillRect(20, TOP - 150, (W - 40) * Math.max(0, G.left) / G.limit, 8); textOut(ctx, `⏰ ${Math.ceil(Math.max(0, G.left))}`, 40, TOP - 158, 14, '#495057'); }
  for (const b of G.boxes) { const on = Math.abs(G.y - b) < 30; ctx.fillStyle = on ? '#e9b872' : '#d4a373'; ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(W / 2 - 46, b - 30, 92, 40, 6); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(W / 2 - 46, b - 30); ctx.lineTo(W / 2 - 60, b - 44); ctx.moveTo(W / 2 + 46, b - 30); ctx.lineTo(W / 2 + 60, b - 44); ctx.stroke(); }
  const wob = holding && st === 'play' ? Math.sin(G.t * 25) * 3 : 0;
  drawCat(ctx, W / 2 + wob, G.y, 56, 34, G.coat, st === 'caught' ? 'scared' : st === 'clear' ? 'happy' : 'idle');
  if (st === 'play' && inBox()) { ctx.fillStyle = '#d4a373'; ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(W / 2 - 46, G.y - 18, 92, 26, 6); ctx.fill(); ctx.stroke(); textOut(ctx, 'かくれ中', W / 2 + 80, G.y - 20, 14, '#2b8a3e'); }
  const prog = (BOT - G.y) / (BOT - TOP - 70);
  ctx.fillStyle = '#e9ecef'; ctx.fillRect(W - 24, TOP + 70, 10, BOT - TOP - 70); ctx.fillStyle = '#fab005'; ctx.fillRect(W - 24, G.y, 10, BOT - G.y);
  if (st === 'play') textOut(ctx, G.boss === 'look' ? (inBox() ? '箱の中だから平気！' : 'うごくな…！') : holding ? 'そろり…そろり…' : '押して進む', W / 2, H - 40, 22, G.boss === 'look' ? '#e03131' : '#6b4423');
  if (st === 'caught') { G.ct += dt; textOut(ctx, G.timeup ? 'ボスが起きちゃった！' : 'みーつけた！', W / 2, 400, G.timeup ? 30 : 40, '#e03131'); if (G.life > 1) textOut(ctx, '❤️-1 箱にもどる', W / 2, 445, 22, '#e03131'); if (G.ct > 1.2 && G.life > 1) { G.life--; const back = G.boxes.filter((b) => b > G.y + 24).sort((a, b) => a - b)[0] ?? BOT; Object.assign(G, { y: back, caught: false, timeup: false, boss: 'away', bt: rnd(1.2, 2.2), left: G.limit }); holding = false; st = 'play'; hud(); }
    else if (G.ct > 1.2) { st = 'over'; const sc = G.stage - 1; S.over({ score: sc, label: `${sc}ステージ`, title: TITLES.find(([n]) => sc >= n)[1], why: `ステージ${G.stage}で、あと${Math.round((1 - prog) * 100)}%のところで見つかった`, share: `「ボス猫がふりむくまで」で${sc}ステージ突破🙈 ちゅ〜るまであと少しだった…` }); } }
  if (st === 'clear') { G.ct += dt; textOut(ctx, 'ちゅ〜るゲット！', W / 2, 400, 36, '#2b8a3e'); if (G.ct > 1.2) { G.stage++; stage(); } }
}
S.loop((dt) => { if (st === 'play') step(dt); draw(dt); if (st === 'idle') S.hud(null); });
