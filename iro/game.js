// 毛糸の色分け：かごの上の毛糸を動かして、1つのかごを1色にそろえる。問題は出す前に必ず解けるか確かめている。
'use strict';
const TITLES = [[40, '毛糸の神さま'], [25, 'あみもの名人'], [15, '色分けじょうず'], [7, 'かごの整理係'], [1, '毛糸で遊ぶ子猫'], [0, 'からまった子猫']];
const COL = ['#ff6b6b', '#4dabf7', '#ffd43b', '#51cf66', '#cc5de8', '#ff922b', '#f783ac', '#20c997', '#a07855', '#868e96'], MARK = ['♥', '●', '★', '▲', '◆', '■', '✿', '＋', '〓', '✕'];
const CAP = 4; let G = null;
const S = GameShell({
  id: 'iro', titles: TITLES, title: '🧶 毛糸の色分け', best: 'high', countdown: false,
  howto: 'かごをタップして選び、動かす先をタップ。<b>同じ色の上か、空のかご</b>に動かせます。<br>1つのかごが1色になれば完成！<br>どの問題も<b>必ず解けます</b>。先を読んで動かそう。',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { G = { stage: S.rule ? 1 : PZ.at('iro'), first: true, done: 0, t: 90, fx: [] }; PZ.show(true); load(); },
});
PZ.bar([{ id: 'undo', icon: '↩️', label: '戻す', fn: undo }, { id: 'add', icon: '🧺', label: 'かごを足す', fn: addTube }, { id: 'redo', icon: '🔄', label: 'やり直す', fn: () => { if (!G || G.busy) return; G.tubes = G.init.map((t) => [...t]); G.hist = []; G.added = false; G.sel = -1; G.retry++; layout(); bar(); } }, { id: 'end', icon: '🏁', label: 'おわる', fn: end }]);

const tail = (t) => t[t.length - 1], run = (t) => { let n = 0; for (let i = t.length - 1; i >= 0 && t[i] === tail(t); i--) n++; return n; };
const full = (t) => t.length === CAP && t.every((c) => c === t[0]), solved = (T) => T.every((t) => !t.length || full(t));
const can = (a, b) => a.length && b.length < CAP && !full(a) && (!b.length || tail(a) === tail(b));
// 解けるか（深さ優先・同じ形は1回だけ見る）。解けたら手順を返す
function solve(T0, max = 40000) {
  const seen = new Set(); let n = 0; const path = [];
  const go = (T) => {
    if (solved(T)) return true; if (++n > max) return false;
    const k = T.map((t) => t.join('')).sort().join('|'); if (seen.has(k)) return false; seen.add(k);
    const mv = [];
    for (let a = 0; a < T.length; a++) for (let b = 0, emp = false; b < T.length; b++) { if (a === b || !can(T[a], T[b])) continue; if (!T[b].length) { if (emp || run(T[a]) === T[a].length) continue; emp = true; } mv.push([a, b, T[b].length ? run(T[a]) + T[b].length : 0]); }
    mv.sort((x, y) => y[2] - x[2]);
    for (const [a, b] of mv) { const U = T.map((t) => [...t]); let m = Math.min(run(U[a]), CAP - U[b].length); while (m--) U[b].push(U[a].pop()); path.push([a, b]); if (go(U)) return true; path.pop(); if (n > max) return false; }
    return false;
  };
  return go(T0.map((t) => [...t])) ? path : null;
}
function make(stage, emp) {
  const k = Math.min(9, 3 + Math.floor((stage - 1) / 2.5)); let T, p, g = 0;
  do { const b = PZ.shuffle(Array.from({ length: k * CAP }, (_, i) => Math.floor(i / CAP))); T = Array.from({ length: k }, (_, i) => b.slice(i * CAP, i * CAP + CAP)); for (let i = 0; i < emp; i++) T.push([]); if (++g > 25) emp = 2; } while (T.some(full) || !(p = solve(T)));
  return { T, par: p.length };
}
function load() {
  const { T, par } = make(G.stage, S.rule === 'tight' && G.stage < 6 ? 1 : 2);
  Object.assign(G, { tubes: T, init: T.map((t) => [...t]), hist: [], sel: -1, moves: 0, undo: 5, added: false, retry: 0, fly: [], cats: {}, par, busy: false, seen: new Set() }); layout(); bar(); hud();
}
function hud() { S.hud(`ステージ${G.stage}`, S.rule === 'timer' ? `のこり ${Math.ceil(G.t)}秒` : `${G.moves}手`); }
function bar() { PZ.set('undo', `戻す ${G.undo}`, G.undo > 0 && G.hist.length > 0); PZ.set('add', G.added ? '足した' : 'かごを足す', !G.added); PZ.set('redo', 'やり直す'); PZ.set('end', 'おわる'); }
function layout() {
  const n = G.tubes.length, rows = n > 5 ? 2 : 1, per = Math.ceil(n / rows), r = Math.min(24, (S.W - 16) / per / 2 - 7, ((S.H - 190) / rows - 60) / (CAP * 2)), h = r * 2 * CAP + 14; G.r = r; G.th = h;
  const y0 = Math.max(112, (S.H - 80) / 2 - (rows * (h + 46)) / 2 + 40);
  G.pos = G.tubes.map((_, i) => { const row = Math.floor(i / per), c = i % per, cnt = Math.min(per, n - row * per), w = (S.W - 16) / cnt; const g = Math.min(w, r * 2 + 30); return { x: S.W / 2 + (c - (cnt - 1) / 2) * g, y: y0 + row * (h + 46) }; });
}
const ballY = (i, k) => G.pos[i].y + G.th - 8 - G.r - k * G.r * 2;
S.onTap((x, y) => {
  if (!S.playing || !G || G.busy) return;
  const i = G.pos.findIndex((p) => Math.abs(x - p.x) < G.r + 12 && y > p.y - 34 && y < p.y + G.th + 14); if (i < 0) { G.sel = -1; return; }
  const T = G.tubes;
  if (G.sel < 0) { if (T[i].length && !full(T[i])) { G.sel = i; S.sfx('tap'); } return; }
  if (G.sel === i) { G.sel = -1; return; }
  if (!can(T[G.sel], T[i])) { if (T[i].length && !full(T[i])) { G.sel = i; S.sfx('tap'); } else { S.sfx('bad'); G.sel = -1; } return; }
  move(G.sel, i); G.sel = -1;
});
function move(a, b) {
  const T = G.tubes, m = Math.min(run(T[a]), CAP - T[b].length); G.hist.push(T.map((t) => [...t])); G.moves++;
  for (let j = 0; j < m; j++) { const c = T[a].pop(); T[b].push(c); G.fly.push({ c, b, k: T[b].length - 1, x0: G.pos[a].x, y0: ballY(a, T[a].length) - 30, t: -j * 0.07 }); }
  S.sfx('jump'); S.buzz(8);
  if (full(T[b])) setTimeout(() => { S.sfx('good'); burst(G.pos[b].x, G.pos[b].y, COL[T[b]?.[0]] ?? '#fff'); }, 330);
  bar(); hud();
  if (solved(T)) { G.busy = true; setTimeout(cleared, 800); }
  else if (!T.some((p, i) => T.some((q, j) => i !== j && can(p, q) && !(q.length === 0 && run(p) === p.length)))) setTimeout(() => PZ.say('もう動かせません。<br>「戻す」か「やり直す」で考え直そう', 2200), 500);
}
function burst(x, y, c) { for (let i = 0; i < 14; i++) G.fx.push({ x, y, vx: rnd(-90, 90), vy: rnd(-170, -40), t: 0, c }); }
function undo() { if (!G || G.busy || !G.undo || !G.hist.length) return; G.tubes = G.hist.pop(); G.undo--; G.sel = -1; G.fly = []; if (G.tubes.length !== G.pos.length) { G.added = false; layout(); } S.sfx('tap'); bar(); }
function addTube() { if (!G || G.busy || G.added) return; G.hist = []; G.tubes.push([]); G.added = true; G.sel = -1; layout(); bar(); }
function cleared() {
  const stars = G.added ? 1 : G.retry || G.undo < 3 ? 2 : 3; G.done++; const st = G.stage; if (!S.rule) PZ.put('iro', st + 1);
  if (S.rule === 'timer') { G.stage++; S.sfx('fanfare'); load(); return; }
  PZ.clear(st, stars, `${G.moves}手でそろえた${stars === 3 ? '。おみごと！' : ''}`, () => { G.stage++; load(); });
}
function end() { if (!G || !S.playing) return; PZ.show(false); document.getElementById('pzc')?.remove(); const v = S.rule === 'timer' ? G.done : G.stage - 1, t = TITLES.find(([n]) => v >= n)[1]; G.sel = -1; S.over({ score: v, label: `${v}面`, title: t, why: v ? `ステージ${v}までそろえた` : 'まだ1つもそろっていない', share: `毛糸の色分け🧶 ステージ${v}までクリア！称号「${t}」` }); }

function ball(ctx, x, y, r, c, hid) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = hid ? '#adb5bd' : COL[c]; ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, 7); ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.stroke();
  ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = r * 0.1; for (const o of [-0.7, -0.25, 0.2]) { ctx.beginPath(); ctx.arc(r * 0.9, r * (o * 1.2 + 0.9), r * 1.25, Math.PI * 0.95, Math.PI * 1.5); ctx.stroke(); } ctx.strokeStyle = 'rgba(0,0,0,.13)'; for (const o of [0, 0.4]) { ctx.beginPath(); ctx.arc(-r * 0.9, r * (o + 0.5), r * 1.2, -Math.PI * 0.5, 0.3); ctx.stroke(); }
  ctx.restore(); ctx.font = `900 ${r * 0.8}px sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; const m = hid ? '？' : MARK[c]; ctx.strokeText(m, x, y + r * 0.28); ctx.fillText(m, x, y + r * 0.28);
}
S.loop((dt) => {
  const { ctx, W, H } = S, g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ffe8cc'); g.addColorStop(1, '#ffd8a8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc((i * 97) % W, (i * 151) % H, 14 + (i % 3) * 8, 0, 7); ctx.fill(); }
  if (!G) { for (let i = 0; i < 9; i++) ball(ctx, 50 + (i % 5) * 65, H * 0.82 + Math.floor(i / 5) * 55, 24, i); drawCat(ctx, W / 2, H * 0.17, 110, 66, S.coat(), 'happy'); return; }
  if (S.rule === 'timer' && S.playing) { G.t -= dt; hud(); if (G.t <= 0) { G.t = 0; end(); } }
  G.now = (G.now || 0) + dt;
  G.tubes.forEach((t, i) => {
    const p = G.pos[i], r = G.r, w = r * 2 + 10, sel = G.sel === i, ok = full(t) && !G.fly.some((f) => f.b === i);
    ctx.fillStyle = ok ? '#fff3bf' : 'rgba(255,255,255,.72)'; ctx.strokeStyle = sel ? '#e8590c' : ok ? '#f08c00' : '#a0713f'; ctx.lineWidth = sel ? 4 : 3; ctx.beginPath(); ctx.roundRect(p.x - w / 2, p.y, w, G.th, [8, 8, 20, 20]); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,113,63,.35)'; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(p.x - w / 2 + 3, p.y + (G.th * k) / 4); ctx.lineTo(p.x + w / 2 - 3, p.y + (G.th * k) / 4); ctx.stroke(); }
    const flying = G.fly.filter((f) => f.b === i).length, up = sel ? run(t) : 0;
    for (let k = 0; k < t.length - flying; k++) { const hid = S.rule === 'hide' && k < t.length - run(t) && !ok; ball(ctx, p.x, ballY(i, k) - (k >= t.length - up ? 14 + Math.sin(G.now * 7) * 3 : 0), r, t[k], hid); }
    if (ok) { const c = (G.cats[i] = Math.min(1, (G.cats[i] || 0) + dt * 4)); drawCat(ctx, p.x, p.y + 5, w * 0.95, w * 0.56 * PZ.ease(c), COATS[t[0] % COATS.length], 'happy'); } else G.cats[i] = 0;
  });
  G.fly = G.fly.filter((f) => { f.t += dt / 0.28; const e = PZ.ease(Math.max(0, f.t)), x1 = G.pos[f.b].x, y1 = ballY(f.b, f.k), x = f.x0 + (x1 - f.x0) * e, y = f.y0 + (y1 - f.y0) * e - Math.sin(e * Math.PI) * 60; ball(ctx, x, y, G.r, f.c); return f.t < 1; });
  G.fx = G.fx.filter((q) => { q.t += dt; q.vy += 380 * dt; q.x += q.vx * dt; q.y += q.vy * dt; ctx.globalAlpha = Math.max(0, 1 - q.t); ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x, q.y, 4, 0, 7); ctx.fill(); ctx.globalAlpha = 1; return q.t < 1; });
});
window.TEST = { get G() { return G; }, solve: () => solve(G.tubes), move, S, make };
