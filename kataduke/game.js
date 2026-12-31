// おかたづけ：重なった物をタップして棚へ。同じ物が3つそろうと消える。棚がいっぱいになったら終わり。
// 問題は「片づける順番」を先に決めてから物を割りあてるので、必ず解ける道がある。
'use strict';
const TITLES = [[30, '片づけの神さま'], [20, '収納名人'], [12, 'きれい好き'], [6, 'お手伝い上手'], [1, '見習い子猫'], [0, 'ちらかし子猫']];
const IT = ['🧶', '🐟', '🥛', '🎀', '🔔', '🧦', '📦', '🧸', '🥫', '🎾', '🍙', '🌼', '👒', '🍎', '📕', '🥎'], TW = 46, TH = 50;
let G = null;
const S = GameShell({
  id: 'kataduke', titles: TITLES, title: '🧺 おかたづけ', best: 'high', countdown: false,
  howto: '子猫がちらかした部屋を片づけよう。<br>物をタップすると、下の棚に入ります。<b>同じ物が3つ</b>そろうと消える！<br><b>棚がいっぱいになったら終わり</b>。暗い物は、上の物をどけると取れます。',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { G = { stage: S.rule ? 1 : PZ.at('kataduke'), done: 0, t: 90, fx: [], undo: 3, mix: 1, out: 1 }; PZ.show(true); load(); },
});
PZ.bar([{ id: 'undo', icon: '↩️', label: '戻す', fn: undo }, { id: 'out', icon: '📤', label: '3つ出す', fn: out }, { id: 'mix', icon: '🔀', label: 'まぜる', fn: mix }, { id: 'end', icon: '🏁', label: 'おわる', fn: () => end('ここまでにした') }]);
const LIM = () => (S.rule === 'small' ? 6 : 7);
const over = (a, b) => Math.abs(a.x - b.x) < TW - 5 && Math.abs(a.y - b.y) < TH - 5;
const free = (t, L) => !L.some((u) => u !== t && u.on && u.z > t.z && over(u, t));

function make(stage) {
  const lim = LIM(), sets = Math.min(28, 4 + Math.floor(stage * 1.6)), kinds = Math.min(IT.length, 4 + Math.floor(stage * 0.8)), n = sets * 3;
  const top = 118, bot = S.H - 215, cols = 7, rows = Math.max(5, Math.floor((bot - top) / (TH - 2))), L = [];
  // 下の段から置く。上の段ほど真ん中に寄せ、半分ずらして重ねる
  const layers = Math.min(6, 2 + Math.floor(stage / 3)); let z = 0, left = n;
  while (left > 0) {
    const off = z % 2 ? 0.5 : 0, cells = []; const sh = Math.min(2, Math.floor(z / 2)) * 0.5;
    for (let r = sh + off; r <= rows - 1 - sh; r++) for (let c = sh + off; c <= cols - 1 - sh; c++) cells.push([c, r]);
    PZ.shuffle(cells); const want = Math.min(left, cells.length, Math.max(6, Math.ceil(n / layers)));
    for (let i = 0; i < want; i++) L.push({ x: S.W / 2 + (cells[i][0] - (cols - 1) / 2) * (TW + 2), y: top + TH / 2 + cells[i][1] * (TH - 2), z, on: true }); left -= want; z++;
  }
  // 片づける順番を決めて、棚があふれないように種類を割りあてる
  const rest = [...L], open = []; let tray = 0, bag = []; for (let i = 0; i < sets; i++) bag.push(i % kinds); PZ.shuffle(bag); const pick2 = PZ.shuffle([...IT.keys()]).slice(0, kinds), p = Math.min(0.75, 0.35 + stage * 0.025), sol = [];
  while (rest.length) {
    const f = rest.filter((t) => free(t, L)), t = f[Math.floor(Math.random() * f.length)];
    if (bag.length && (!open.length || (tray <= lim - 3 && Math.random() < p))) { const k = bag.pop(); t.k = pick2[k]; open.push({ k: t.k, n: 1 }); tray++; }
    else { const o = open.reduce((a, b) => (b.n > a.n || (b.n === a.n && Math.random() < 0.5) ? b : a)); t.k = o.k; o.n++; tray++; if (o.n === 3) { open.splice(open.indexOf(o), 1); tray -= 3; } }
    t.on = false; sol.push(t); rest.splice(rest.indexOf(t), 1);
  }
  L.forEach((t, i) => { t.on = true; t.id = i; t.a = -i * 0.012; }); return { L, sol };
}
function load() { const { L, sol } = make(G.stage); Object.assign(G, { L, sol, tray: [], hist: [], busy: false, took: 0 }); G.useAt = G.undo + G.mix + G.out; bar(); hud(); }
function hud() { const n = G.L.filter((t) => t.on).length; S.hud(`ステージ${G.stage}`, (S.rule === 'timer' ? `のこり ${Math.ceil(G.t)}秒・` : '') + `あと${n}個`); }
function bar() { PZ.set('undo', `戻す ${G.undo}`, G.undo > 0 && G.hist.length > 0); PZ.set('out', G.out ? '3つ出す' : '使った', G.out > 0 && G.tray.length > 0); PZ.set('mix', G.mix ? 'まぜる' : '使った', G.mix > 0); PZ.set('end', 'おわる'); }
const slotX = (i) => S.W / 2 + (i - (LIM() - 1) / 2) * Math.min(48, (S.W - 20) / LIM()), slotY = () => S.H - 128;
function take(t) {
  t.on = false; t.fx = t.x; t.fy = t.y; t.t = 0; G.took++;
  let i = G.tray.findLastIndex((u) => u.k === t.k); i = i < 0 ? G.tray.length : i + 1; G.tray.splice(i, 0, t); S.sfx('tap'); S.buzz(6); G.hist.push(t);
  const same = G.tray.filter((u) => u.k === t.k);
  if (same.length === 3) { G.tray = G.tray.filter((u) => u.k !== t.k); G.hist = G.hist.filter((u) => u.k !== t.k); const at = i; G.gone = [...(G.gone || []), { L: same, t: 0, i: at }]; setTimeout(() => { S.sfx('good'); S.buzz(14); for (let q = 0; q < 16; q++) G.fx.push({ x: slotX(Math.max(0, at - 1)), y: slotY(), vx: rnd(-120, 120), vy: rnd(-220, -40), t: 0 }); }, 240); }
  bar(); hud();
  if (!G.L.some((u) => u.on) && !G.tray.length) { G.busy = true; setTimeout(cleared, 750); }
  else if (G.tray.length >= LIM()) { G.busy = true; setTimeout(() => end('棚がいっぱいになった'), 700); }
}
S.onTap((x, y) => { if (!S.playing || !G || G.busy) return; const c = G.L.filter((t) => t.on && Math.abs(t.x - x) < TW / 2 + 2 && Math.abs(t.y - y) < TH / 2 + 2).sort((a, b) => b.z - a.z)[0]; if (!c) return; if (free(c, G.L)) take(c); else { c.shake = 0.3; S.sfx('bad'); } });
function undo() { if (!G || G.busy || !G.undo || !G.hist.length) return; const t = G.hist.pop(); G.tray.splice(G.tray.indexOf(t), 1); t.on = true; t.a = 1; G.undo--; S.sfx('jump'); bar(); hud(); }
function out() { if (!G || G.busy || !G.out || !G.tray.length) return; G.out--; const m = G.tray.splice(0, 3); m.forEach((t, i) => { t.on = true; t.x = S.W / 2 + (i - 1) * 56; t.y = S.H - 190; t.z = 99; t.a = 1; }); G.hist = G.hist.filter((t) => !m.includes(t)); S.sfx('jump'); bar(); hud(); }
function mix() { if (!G || G.busy || !G.mix) return; G.mix--; const L = G.L.filter((t) => t.on), k = L.map((t) => t.k).sort((a, b) => { const c = (q) => G.tray.some((u) => u.k === q) ? 0 : 1; return c(a) - c(b) || Math.random() - 0.5; }); const F = L.filter((t) => free(t, G.L)), R = L.filter((t) => !F.includes(t)); const f1 = k.splice(0, Math.min(F.length, k.length)); PZ.shuffle(f1); PZ.shuffle(k); F.forEach((t, i) => (t.k = f1[i])); R.forEach((t, i) => (t.k = k[i])); L.forEach((t) => (t.a = -Math.random() * 0.2)); S.sfx('coin'); bar(); }
function cleared() {
  const st = G.stage, used = G.useAt - G.undo - G.mix - G.out; G.done++; if (!S.rule) PZ.put('kataduke', st + 1); if (st % 3 === 0) { G.undo = Math.min(5, G.undo + 1); G.mix = 1; G.out = 1; }
  if (S.rule === 'timer') { G.stage++; load(); S.sfx('fanfare'); return; }
  PZ.clear(st, used === 0 ? 3 : used < 3 ? 2 : 1, st % 3 === 0 ? 'お助けが元にもどった！' : `${G.took}個を片づけた`, () => { G.stage++; load(); });
}
function end(why) { if (!G || !S.playing) return; PZ.show(false); document.getElementById('pzc')?.remove(); const v = S.rule === 'timer' ? G.done : G.stage - 1, t = TITLES.find(([n]) => v >= n)[1]; S.over({ score: v, label: `${v}面`, title: t, why, share: `おかたづけ🧺 ステージ${v}までクリア！称号「${t}」` }); }

function tile(ctx, x, y, k, dark, s = 1, hid) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = dark ? '#a98f6d' : '#c9a77a'; ctx.beginPath(); ctx.roundRect(-TW / 2, -TH / 2 + 4, TW, TH - 2, 10); ctx.fill();
  ctx.fillStyle = dark ? '#d8cbb8' : '#fffdf8'; ctx.strokeStyle = dark ? '#8d7657' : '#8a5a2b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-TW / 2, -TH / 2, TW, TH - 5, 10); ctx.fill(); ctx.stroke();
  ctx.font = '27px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#6b4423'; if (dark) ctx.globalAlpha = 0.55; ctx.fillText(hid ? '？' : IT[k], 0, -1); ctx.restore(); ctx.textBaseline = 'alphabetic';
}
S.loop((dt) => {
  const { ctx, W, H } = S; ctx.fillStyle = '#e3f2e1'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#d3e8d0'; for (let i = 0; i < 12; i++) if (i % 2) ctx.fillRect(i * 30, 0, 30, H * 0.62); ctx.fillStyle = '#e0c39a'; ctx.fillRect(0, H * 0.62, W, H); ctx.strokeStyle = '#cfae80'; ctx.lineWidth = 2; for (let y = H * 0.62; y < H; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  if (!G) { IT.slice(0, 7).forEach((_, i) => tile(ctx, 36 + i * 48, H * 0.87 + (i % 2) * 12, i)); drawCat(ctx, W / 2, H * 0.15, 100, 60, S.coat(), 'happy'); return; }
  if (S.rule === 'timer' && S.playing) { G.t -= dt; hud(); if (G.t <= 0) { G.t = 0; end('時間ぎれ'); } }
  for (const t of [...G.L].sort((a, b) => a.z - b.z || a.y - b.y)) { if (!t.on) continue; t.a = Math.min(1, t.a + dt * 3.2); if (t.a <= 0) continue; const f = free(t, G.L); let x = t.x; if (t.shake > 0) { t.shake -= dt; x += Math.sin(t.shake * 60) * 4; } tile(ctx, x, t.y - (1 - PZ.ease(t.a)) * 60, t.k, !f, 1, S.rule === 'night' && !f); }
  // 棚
  const n = LIM(), sy = slotY(), sw = slotX(1) - slotX(0), danger = G.tray.length >= n - 2; ctx.fillStyle = danger ? '#ffa8a8' : '#b98b56'; ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(slotX(0) - sw / 2 - 2, sy - 32, sw * n + 4, 64, 12); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.roundRect(slotX(i) - sw / 2 + 3, sy - 27, sw - 6, 54, 8); ctx.fill(); }
  const s = Math.min(1, (sw - 2) / TW); G.tray.forEach((t, i) => { t.t = Math.min(1, t.t + dt * 4.5); const e = PZ.ease(t.t); t.sx = t.sx === undefined || t.t < 1 ? slotX(i) : t.sx + (slotX(i) - t.sx) * Math.min(1, dt * 14); tile(ctx, t.fx + (t.sx - t.fx) * e, t.fy + (sy - t.fy) * e - Math.sin(e * Math.PI) * 26, t.k, false, 1 + (s - 1) * e); });
  G.gone = (G.gone || []).filter((g) => { g.t += dt; g.L.forEach((t, j) => { t.t = Math.min(1, t.t + dt * 4.5); const e = PZ.ease(t.t), x1 = slotX(Math.max(0, g.i - 2) + j); tile(ctx, t.fx + (x1 - t.fx) * e, t.fy + (sy - t.fy) * e, t.k, false, g.t > 0.24 ? Math.max(0, 1.15 - (g.t - 0.24) * 6) : 1); }); return g.t < 0.42; });
  G.fx = G.fx.filter((q) => { q.t += dt; q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; ctx.globalAlpha = Math.max(0, 1 - q.t * 1.4); textOut(ctx, '★', q.x, q.y, 14, '#ffd43b', '#f08c00'); ctx.globalAlpha = 1; return q.t < 0.7; });
  drawCat(ctx, 44, H * 0.62 < 0 ? 0 : 108, 54, 32, S.coat(), danger ? 'scared' : 'idle');
});
window.TEST = { get G() { return G; }, take, make, free, LIM, S };
