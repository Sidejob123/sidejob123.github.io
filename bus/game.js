// 猫バス駐車場：矢印の方向にしか進めないバスを出して、並んでいる猫と同じ色のバスに乗せる。止める場所がふさがったら終わり。
// 問題は「出す順番」から逆に並べているので、必ず解ける道がある。
'use strict';
const TITLES = [[30, '伝説の配車係'], [20, 'ベテラン車掌'], [12, '駐車場の主'], [6, '交通整理係'], [1, '新人車掌'], [0, '迷子の子猫']];
const COL = ['#ff6b6b', '#4dabf7', '#fcc419', '#51cf66', '#cc5de8', '#ff922b'], DK = ['#c92a2a', '#1864ab', '#e67700', '#2b8a3e', '#862e9c', '#d9480f'], NC = 7, NR = 8, DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
let G = null;
const S = GameShell({
  id: 'bus', titles: TITLES, title: '🚌 猫バス駐車場', best: 'high', countdown: false,
  howto: 'バスをタップすると、<b>矢印の方向</b>へ進みます。前がふさがっていると、ぶつかって❤️が減る！<br>並んでいる猫は、<b>同じ色のバス</b>にだけ乗ります。<br><b>止める場所が全部ふさがって、だれも乗れなくなったら終わり</b>。',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { G = { stage: S.rule ? 1 : PZ.at('bus'), life: S.rule === 'one' ? 1 : 3, plus: 1, fx: [] }; PZ.show(true); load(); },
});
PZ.bar([{ id: 'plus', icon: '🅿️', label: '場所を足す', fn: () => { if (!G || G.busy || !G.plus) return; G.plus--; G.slots.push(null); S.sfx('coin'); bar(); } }, { id: 'redo', icon: '🔄', label: 'やり直す', fn: () => { if (!G || G.busy) return; if (G.life <= 1) { PZ.say('❤️が足りません'); return; } G.life--; restore(); } }, { id: 'end', icon: '🏁', label: 'おわる', fn: () => end('ここまでにした') }]);
const base = () => (S.rule === 'three' ? 3 : 4);
const cells = (c) => Array.from({ length: c.len }, (_, i) => [c.x + (c.d % 2 ? 0 : i), c.y + (c.d % 2 ? i : 0)]);
const occ = (L) => { const m = new Map(); for (const c of L) for (const [x, y] of cells(c)) m.set(x + ',' + y, c); return m; };
// 進む先にいるバス（いなければ null）と、そこまでのマス数
function ahead(c, L) { const m = occ(L.filter((o) => o !== c)), [dx, dy] = DIR[c.d], cs = cells(c), h = c.d === 0 || c.d === 1 ? cs[cs.length - 1] : cs[0]; let [x, y] = h, n = 0; for (;;) { x += dx; y += dy; if (x < 0 || y < 0 || x >= NC || y >= NR) return { hit: null, n }; const o = m.get(x + ',' + y); if (o) return { hit: o, n }; n++; } }
function make(stage) {
  const want = Math.min(21, 4 + Math.floor(stage * 1.3)), kc = Math.min(6, 2 + Math.floor((stage + 1) / 2)), L = []; let g = 0;
  while (L.length < want && g++ < 4000) { const d = Math.floor(Math.random() * 4), len = Math.random() < 0.3 ? 3 : 2, c = { d, len, x: Math.floor(Math.random() * (d % 2 ? NC : NC - len + 1)), y: Math.floor(Math.random() * (d % 2 ? NR - len + 1 : NR)) }; const m = occ(L); if (cells(c).some(([x, y]) => m.has(x + ',' + y))) continue; if (ahead(c, L).hit) continue; L.push(c); }
  L.forEach((c, i) => { c.k = i < kc ? i : Math.floor(Math.random() * kc); c.seat = c.len === 3 ? 5 : 3; }); const ks = PZ.shuffle(L.map((c) => c.k)); L.forEach((c, i) => { c.k = ks[i]; c.id = i; });
  // 出す順＝置いた順の逆。止める場所に何台かためながら、乗る順を決める
  const order = [...L].reverse(), buf = [], q = [], hold = Math.min(base() - 1, 1 + Math.floor(stage / 3)); const board = () => { const k = buf[Math.floor(Math.random() * buf.length)].k, b = buf.find((c) => c.k === k); for (let i = 0; i < b.seat; i++) q.push(k); buf.splice(buf.indexOf(b), 1); };
  for (const c of order) { buf.push(c); while (buf.length > hold) board(); if (buf.length && Math.random() < 0.3) board(); } while (buf.length) board();
  return { L, q, order: order.map((c) => c.id) };
}
function load() { const m = make(G.stage); G.src = m; G.plus = 1; restore(); }
function restore() { Object.assign(G, { L: G.src.L.map((c) => ({ ...c, on: 0, off: 0 })), q: [...G.src.q], total: G.src.q.length, slots: Array(base()).fill(null), move: [], go: [], tick: 0, busy: false, stuck: 0 }); bar(); hud(); }
function hud() { S.hud(`ステージ${G.stage}`, '❤️'.repeat(G.life) + `　あと${G.q.length}匹`); }
function bar() { PZ.set('plus', G.plus ? '場所を足す' : '使った', G.plus > 0); PZ.set('redo', 'やり直す(-❤️)'); PZ.set('end', 'おわる'); }
const CS = () => Math.min(44, (S.H - 330) / NR), GX = () => S.W / 2 - (NC * CS()) / 2, GY = () => S.H - 86 - NR * CS();
const slotP = (i) => { const n = G.slots.length, w = Math.min(70, (S.W - 16) / n); return { x: S.W / 2 + (i - (n - 1) / 2) * w, y: GY() - 48 }; };
const mid = (c) => { const s = CS(); return { x: GX() + (c.x + (c.d % 2 ? 0.5 : c.len / 2)) * s, y: GY() + (c.y + (c.d % 2 ? c.len / 2 : 0.5)) * s }; };
S.onTap((x, y) => { if (!S.playing || !G || G.busy) return; const s = CS(), gx = Math.floor((x - GX()) / s), gy = Math.floor((y - GY()) / s), c = occ(G.L).get(gx + ',' + gy); if (c) tap(c); });
function tap(c) {
  const a = ahead(c, G.L); if (c.bump) return false;
  if (a.hit) { c.bump = { t: 0, n: a.n }; G.life--; S.sfx('bad'); S.buzz(70); hud(); a.hit.sh = 0.3; const p = mid(c); G.fx.push({ x: p.x, y: p.y, s: '💥', t: 0 }); if (G.life <= 0) { G.busy = true; setTimeout(() => end('ぶつけすぎた'), 700); } else PZ.say('前がふさがっている！', 800); return false; }
  const i = G.slots.indexOf(null); if (i < 0) { PZ.say('止める場所がない！', 900); S.sfx('bad'); return false; }
  G.L.splice(G.L.indexOf(c), 1); G.slots[i] = c; const p = mid(c), [dx, dy] = DIR[c.d], s = CS(), out = { x: p.x + dx * (a.n + c.len) * s, y: p.y + dy * (a.n + c.len) * s }; c.way = [p, out, slotP(i)]; c.w = 0; c.slot = i; c.r0 = (c.d * Math.PI) / 2; c.ready = false; S.sfx('jump'); S.buzz(8); G.stuck = 0; return true;
}
function step(dt) {
  G.slots.forEach((c) => { if (c && !c.ready) { c.w += dt * 2.6; if (c.w >= 2) { c.ready = true; S.sfx('tap'); } } });
  G.tick -= dt; if (G.tick <= 0 && G.q.length) { const c = G.slots.filter((b) => b && b.ready && b.k === G.q[0] && b.on < b.seat).sort((a, b) => (a.arr ??= ++G.no || (G.no = 1)) - (b.arr ??= ++G.no))[0]; if (c) { G.q.shift(); c.on++; c.hop = 0.18; G.tick = 0.09; const p = slotP(c.slot); G.fx.push({ hopk: c.k, x0: 40, y0: 112, x: p.x, y: p.y - 10, t: 0 }); FX.sound('coin'); hud(); if (c.on === c.seat) { const i = c.slot; setTimeout(() => { if (G.slots[i] === c) { G.slots[i] = null; c.gx = slotP(i).x; c.gy = slotP(i).y; G.go.push(c); S.sfx('good'); } }, 220); } } }
  if (G.busy) return;
  if (!G.q.length && !G.L.length && G.slots.every((c) => !c)) { G.busy = true; setTimeout(cleared, 500); return; }
  const wait = G.slots.every((c) => c && c.ready && c.on < c.seat && c.k !== G.q[0]); G.stuck = wait ? G.stuck + dt : 0; if (G.stuck > (G.plus ? 2.5 : 0.8)) { if (G.plus && !G.told) { G.told = true; PZ.say('ふさがった！「🅿️場所を足す」を使うか、やり直そう', 2400); } else if (G.stuck > (G.plus ? 9 : 0.8)) { G.busy = true; end('止める場所がふさがった'); } }
}
function cleared() { const st = G.stage; if (!S.rule) PZ.put('bus', st + 1); const stars = (G.life >= (S.rule === 'one' ? 1 : 3) ? 2 : 1) + (G.plus ? 1 : 0); if (st % 3 === 0 && S.rule !== 'one') G.life = Math.min(3, G.life + 1); PZ.clear(st, stars, st % 3 === 0 && S.rule !== 'one' ? '❤️が1つもどった！' : `${G.total}匹が出発した`, () => { G.stage++; G.told = false; load(); }); }
function end(why) { if (!G || !S.playing) return; PZ.show(false); document.getElementById('pzc')?.remove(); const v = G.stage - 1, t = TITLES.find(([n]) => v >= n)[1]; S.over({ score: v, label: `${v}面`, title: t, why, share: `猫バス駐車場🚌 ステージ${v}までクリア！称号「${t}」` }); }

// バス（右向きで描いて回す）。前に猫の耳
function busArt(ctx, x, y, rot, len, k, on, seat, s, arrow) {
  const w = len * s - 6, h = s - 8; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 1, -h / 2 + 4, w, h, 10); ctx.fill();
  ctx.fillStyle = COL[k]; ctx.strokeStyle = DK[k]; ctx.lineWidth = 2.5; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(w / 2 - 12, q * (h / 2 - 2)); ctx.lineTo(w / 2 - 3, q * (h / 2 + 5)); ctx.lineTo(w / 2 - 2, q * (h / 2 - 8)); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, [9, 14, 14, 9]); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e7f5ff'; ctx.beginPath(); ctx.roundRect(w / 2 - 14, -h / 2 + 5, 7, h - 10, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 5, -h / 2 + 4, w - 26, h - 8, 6); ctx.fill();
  if (arrow) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2 + 13, 0); ctx.lineTo(w / 2 - 25, 0); ctx.moveTo(w / 2 - 33, -7); ctx.lineTo(w / 2 - 25, 0); ctx.lineTo(w / 2 - 33, 7); ctx.stroke(); }
  else for (let i = 0; i < seat; i++) { const sx = -w / 2 + 11 + (i * (w - 32)) / Math.max(1, seat - 1), sy = 0; ctx.fillStyle = i < on ? '#fff' : 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.arc(sx, sy, 5, 0, 7); ctx.fill(); }
  ctx.restore();
}
const head = (ctx, x, y, r, k) => { ctx.fillStyle = COL[k]; ctx.strokeStyle = DK[k]; ctx.lineWidth = 1.8; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + q * r * 0.9, y - r * 0.2); ctx.lineTo(x + q * r * 0.8, y - r * 1.25); ctx.lineTo(x + q * r * 0.15, y - r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2b1d10'; for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(x + q * r * 0.36, y - r * 0.05, r * 0.13, 0, 7); ctx.fill(); } };
S.loop((dt) => {
  const { ctx, W, H } = S; ctx.fillStyle = '#c3e8c8'; ctx.fillRect(0, 0, W, H); if (!G) { for (let i = 0; i < 6; i++) busArt(ctx, 70 + (i % 3) * 110, H * 0.86 + Math.floor(i / 3) * 48, 0, 2, i, 0, 3, 44, true); drawCat(ctx, W / 2, H * 0.15, 100, 60, S.coat(), 'happy'); return; }
  if (S.playing) step(dt); const s = CS(), gx = GX(), gy = GY(); G.now = (G.now || 0) + dt;
  ctx.fillStyle = '#868e96'; ctx.fillRect(0, gy - 88, W, 78); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(0, gy - 84); ctx.lineTo(W, gy - 84); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#adb5bd'; ctx.beginPath(); ctx.roundRect(gx - 7, gy - 7, NC * s + 14, NR * s + 14, 12); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; for (let i = 1; i < NC; i++) { ctx.beginPath(); ctx.moveTo(gx + i * s, gy); ctx.lineTo(gx + i * s, gy + NR * s); ctx.stroke(); } for (let i = 1; i < NR; i++) { ctx.beginPath(); ctx.moveTo(gx, gy + i * s); ctx.lineTo(gx + NC * s, gy + i * s); ctx.stroke(); }
  G.slots.forEach((c, i) => { const p = slotP(i); ctx.fillStyle = '#f1f3f5'; ctx.strokeStyle = c && c.ready && G.stuck > 0.3 ? '#e03131' : '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(p.x - 32, p.y - 30, 64, 60, 8); ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke(); if (!c) { ctx.font = '900 22px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillText('P', p.x, p.y + 8); } });
  for (const c of G.L) { const p = mid(c); let ox = 0, oy = 0; if (c.sh > 0) { c.sh -= dt; ox = Math.sin(c.sh * 70) * 3; } if (c.bump) { c.bump.t += dt * 4; const e = Math.sin(Math.min(1, c.bump.t) * Math.PI) * (c.bump.n * s + 5), [dx, dy] = DIR[c.d]; ox += dx * e; oy += dy * e; if (c.bump.t >= 1) c.bump = null; } busArt(ctx, p.x + ox, p.y + oy, (c.d * Math.PI) / 2, c.len, c.k, 0, c.seat, s, true); }
  // 並んでいる猫
  const show = S.rule === 'fog' ? 3 : 18, n = Math.min(show, G.q.length); for (let i = n - 1; i >= 0; i--) { const row = Math.floor(i / 9), c = row ? 8 - (i % 9) : i % 9; head(ctx, 26 + c * 38, 112 + row * 34 + Math.sin(G.now * 5 + i) * 1.2, i ? 12 : 15, G.q[i]); } if (G.q.length > n) { ctx.font = '900 13px sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = '#2b8a3e'; ctx.fillText(`＋${G.q.length - n}匹`, W - 12, 86); }
  G.slots.forEach((c, i) => { if (!c) return; const q = slotP(i); if (c.ready) { if (c.hop > 0) c.hop -= dt; busArt(ctx, q.x, q.y - (c.hop > 0 ? 4 : 0), 0, 1.45, c.k, c.on, c.seat, 42, false); return; } const a = Math.min(1, Math.floor(c.w)), t = PZ.ease(c.w - a), P = c.way[a], Q = a ? q : c.way[1]; busArt(ctx, P.x + (Q.x - P.x) * t, P.y + (Q.y - P.y) * t, a ? c.r0 * (1 - t) : c.r0, a ? c.len + (1.45 - c.len) * t : c.len, c.k, 0, c.seat, a ? s + (42 - s) * t : s, !a); });
  G.go = G.go.filter((c) => { c.gv = (c.gv || 40) + dt * 900; c.gx += c.gv * dt; busArt(ctx, c.gx, c.gy, 0, 1.45, c.k, c.on, c.seat, 42, false); return c.gx < W + 60; });
  G.fx = G.fx.filter((q) => { q.t += dt; if (q.s) { ctx.font = '34px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(q.s, q.x, q.y - q.t * 30); return q.t < 0.5; } const e = Math.min(1, q.t / 0.24); head(ctx, q.x0 + (q.x - q.x0) * e, q.y0 + (q.y - q.y0) * e - Math.sin(e * Math.PI) * 24, 10, q.hopk); return e < 1; });
});
window.TEST = { get G() { return G; }, tap, make, ahead, S };
