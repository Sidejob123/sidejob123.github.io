// 猫が増えるゲート：左右をタップでレーンを選び、ゲートで猫を増やして、最後のボスより多ければ次のステージへ。
'use strict';
const BOSSES = [{ n: '番犬', e: '🐕' }, { n: 'そうじ機', e: '🤖' }, { n: 'お風呂', e: '🛁' }, { n: 'きゅうり', e: '🥒' }, { n: '大型犬', e: '🐕‍🦺' }, { n: '動物病院', e: '🏥' }];
const TITLES = [[10, '猫の大将軍'], [7, '猫の軍師'], [5, '猫の隊長'], [3, '猫の班長'], [1, '新米の猫使い'], [0, '迷子の猫']];
let G, st;
const S = GameShell({
  id: 'gate', titles: TITLES, countdown: false, title: '🚪 猫が増えるゲート', best: 'high',
  howto: '画面の<b>左か右をタップ</b>して、通るゲートを選ぼう。<br>猫を増やして、最後のボスより多ければ勝ち！',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => start(1, 5),
});
const LX = [S.W * 0.27, S.W * 0.73], AY = 520;

function mkOp(stage, good) {
  const k = 1 + (stage - 1) * 0.35;
  if (good) return pick([['+', Math.round(rnd(5, 18) * k)], ['+', Math.round(rnd(8, 25) * k)], ['×', 2], ['×', pick([2, 3])]]);
  return pick([['-', Math.round(rnd(4, 15) * k)], ['÷', 2], ['-', Math.round(rnd(8, 20) * k)], ['+', Math.round(rnd(1, 4))]]);
}
const apply = ([o, v], n) => Math.max(0, Math.floor(o === '+' ? n + v : o === '-' ? n - v : o === '×' ? n * v : n / v));

function start(stage, count) {
  const rows = [];
  let best = count;
  const nRows = Math.min(10, 5 + stage);
  for (let i = 0; i < nRows; i++) {
    const g = mkOp(stage, true), b = mkOp(stage, Math.random() < 0.25);
    const row = Math.random() < 0.5 ? [g, b] : [b, g];
    rows.push({ ops: row, y: -80 - i * 230, done: false });
    best = Math.max(apply(row[0], best), apply(row[1], best));
  }
  const boss = BOSSES[(stage - 1) % BOSSES.length];
  const hp = Math.max(count + 5, Math.round(best * rnd(0.5, 0.72) / 5) * 5);
  G = { stage, count, shown: count, lane: 0, ax: LX[0], rows, boss: { ...boss, hp, shown: hp, y: rows[rows.length - 1].y - 300 }, speed: 210 + stage * 12, pop: [], t: 0 };
  st = 'run'; S.hud(count, `ステージ ${stage}`);
}

S.onTap((x) => { if (st === 'run') G.lane = x < S.W / 2 ? 0 : 1; });
addEventListener('keydown', (e) => { if (st !== 'run') return; if (e.key === 'ArrowLeft') G.lane = 0; if (e.key === 'ArrowRight') G.lane = 1; });

function step(dt) {
  G.t += dt;
  G.ax += (LX[G.lane] - G.ax) * Math.min(1, dt * 12);
  if (st === 'run') {
    for (const r of G.rows) {
      r.y += G.speed * dt;
      if (!r.done && r.y >= AY - 30) {
        r.done = true; const op = r.ops[G.lane], before = G.count; G.count = apply(op, G.count);
        G.pop.push({ text: `${op[0]}${op[1]}`, good: G.count > before, t: 0, x: LX[G.lane] });
        if (G.count <= 0) return end('猫がいなくなった…');
      }
    }
    G.boss.y += G.speed * dt;
    if (G.boss.y >= AY - 210) { st = 'fight'; G.ft = 0; }
  } else if (st === 'fight') {
    G.ft += dt;
    const rate = Math.max(G.count, G.boss.hp) / 1.6; // 1.6秒くらいで決着
    const d = Math.min(rate * dt, G.count, G.boss.hp);
    G.count -= d; G.boss.hp -= d;
    if (G.boss.hp <= 0.001 || G.count <= 0.001) {
      if (G.count > 0.5) { st = 'win'; G.wt = 0; S.sfx('fanfare'); S.buzz(30); G.count = Math.round(G.count); }
      else return end(`${G.boss.n}に負けた…`);
    }
  } else if (st === 'win') {
    G.wt += dt; if (G.wt > 1.3) start(G.stage + 1, Math.max(5, Math.round(G.count)));
  }
  G.shown += (G.count - G.shown) * Math.min(1, dt * 10);
  S.hud(Math.round(G.shown), `ステージ ${G.stage}`);
}

function end(why) {
  st = 'over'; const sc = G.stage - 1;
  setTimeout(() => S.over({ score: sc, label: `${sc}ステージ`, title: TITLES.find(([n]) => sc >= n)[1], why, share: `猫が増えるゲートで${sc}ステージ突破しました🐱` }), 900);
}

function draw() {
  const { ctx, W, H } = S;
  // 道
  ctx.fillStyle = '#b2f2bb'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff4e6'; ctx.fillRect(20, 0, W - 40, H);
  ctx.strokeStyle = '#ffd8a8'; ctx.lineWidth = 4; ctx.setLineDash([24, 18]); ctx.lineDashOffset = -(G.t * G.speed) % 42;
  ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
  // ゲート
  for (const r of G.rows) {
    if (r.y < -80 || r.y > H + 40) continue;
    r.ops.forEach((op, i) => {
      const good = op[0] === '+' || op[0] === '×', x = LX[i];
      ctx.globalAlpha = r.done ? 0.25 : 0.85;
      ctx.fillStyle = good ? '#4dabf7' : '#ff6b6b'; ctx.beginPath(); ctx.roundRect(x - 74, r.y - 30, 148, 60, 12); ctx.fill();
      ctx.globalAlpha = 1; textOut(ctx, `${op[0]}${op[1]}`, x, r.y + 13, 34, '#fff', good ? '#1864ab' : '#c92a2a');
    });
  }
  // ボス
  const b = G.boss;
  if (b.y > -260) {
    ctx.font = '110px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(b.e, W / 2, b.y + 120);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(W / 2 - 90, b.y + 140, 180, 44, 10); ctx.fill();
    textOut(ctx, `${b.n} ${Math.ceil(b.hp)}`, W / 2, b.y + 172, 26, '#c92a2a');
  }
  // 猫の軍団（数に応じて並べる。最大24匹を描く）
  const n = Math.max(0, Math.round(G.shown)), show = Math.min(24, n), cx = st === 'fight' || st === 'win' ? W / 2 : G.ax;
  for (let i = 0; i < show; i++) {
    const row = Math.floor(i / 6), col = i % 6, ww = 34;
    const x = cx + (col - 2.5) * 22 + (row % 2) * 8, y = AY + 40 + row * 16 + Math.sin(G.t * 10 + i) * 2;
    drawCat(ctx, x, y, ww, 20, COATS[i % COATS.length], st === 'fight' ? 'angry' : st === 'win' ? 'happy' : 'idle');
  }
  if (n) textOut(ctx, `${n}匹`, cx, AY - 4, 30, '#e8590c');
  for (const p of G.pop) { p.t += 1 / 60; if (p.t < 0.9) { ctx.globalAlpha = 1 - p.t; textOut(ctx, p.text, p.x, AY - 50 - p.t * 60, 30, p.good ? '#1971c2' : '#e03131'); ctx.globalAlpha = 1; } }
  if (st === 'fight') textOut(ctx, 'たたかえ！', W / 2, 90, 40, '#e03131');
  if (st === 'win') textOut(ctx, `勝った！ つぎはステージ${G.stage + 1}`, W / 2, 110, 28, '#2b8a3e');
  if (st === 'run' && G.stage === 1 && G.t < 3) textOut(ctx, '👈 左右をタップ 👉', W / 2, H - 20, 22, '#6b4423');
}

G = null; st = 'idle';
S.loop((dt) => {
  if (!G) { S.ctx.fillStyle = '#fff4e6'; S.ctx.fillRect(0, 0, S.W, S.H); for (let i = 0; i < 12; i++) drawCat(S.ctx, 60 + (i % 4) * 80, 470 + Math.floor(i / 4) * 40, 40, 24, COATS[i % 6], 'idle'); S.hud(null); return; }
  if (st !== 'over') step(dt); draw();
});
