// 猫が増えるゲート：左右をタップでレーンを選び、ゲートで猫を増やして、最後のボスより多ければ次のステージへ。
'use strict';
const BOSSES = [{ n: '番犬', e: '🐕' }, { n: 'そうじ機', e: '🤖' }, { n: 'お風呂', e: '🛁' }, { n: 'きゅうり', e: '🥒' }, { n: '大型犬', e: '🐕‍🦺' }, { n: '動物病院', e: '🏥' }];
const TITLES = [[10, '猫の大将軍'], [7, '猫の軍師'], [5, '猫の隊長'], [3, '猫の班長'], [1, '新米の猫使い'], [0, '迷子の猫']];
let G, st, items = { shield: 0, power: 0, snack: 0 }, shop = null;
const S = GameShell({
  id: 'gate', titles: TITLES, countdown: false, title: '🚪 猫が増えるゲート', best: 'high',
  howto: '画面の<b>左か右をタップ</b>して、通るゲートを選ぼう。<br>上に出ている<b>ボスの数</b>より多くなれば勝ち！<br>「+15」と「×2」はどっちが得？ 今の猫の数で答えが変わるよ。<br>勝つたびに<b>アイテムを1つ選べる</b>。',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { items = { shield: 0, power: 0, snack: 0 }; start(1, S.rule === 'army' ? 60 : 5); },
});
const LX = [S.W * 0.27, S.W * 0.73], AY = 520;

function mkRow(stage) {
  const k = (1 + (stage - 1) * 0.35) * (S.rule === 'army' ? 5 : 1), r = Math.random();
  const plus = () => ['+', Math.round(rnd(6, 22) * k)], mul = () => ['×', stage > 3 && Math.random() < 0.3 ? 3 : 2];
  const minus = () => ['-', Math.round(rnd(5, 16) * k)], div = () => ['÷', 2];
  if (r < 0.55) return [plus(), mul()];            // 足し算とかけ算：今の数でどっちが得か変わる
  if (r < 0.7) return [plus(), plus()];            // 大きいほうを選ぶ
  if (r < 0.88 || stage < 3) return stage < 2 ? [plus(), mul()] : [pick([plus, mul])(), pick([minus, div])()]; // 良いか悪いか（ステージ1は出さない）
  return [minus(), div()];                          // どっちも悪い：ましなほうを選ぶ
}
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
    const row = mkRow(stage); if (Math.random() < 0.5) row.reverse();
    rows.push({ ops: row, y: -80 - i * 250, done: false });
  }
  // いちばん上手に選んだときの数（全部の道を調べる）。ボスはその8〜9割にする＝考えて選ばないと勝てない
  let opts = [count];
  for (const r of rows) opts = opts.flatMap((n) => r.ops.map((op) => apply(op, n))).sort((a, b) => b - a).slice(0, 256);
  best = opts[0];
  const boss = BOSSES[(stage - 1) % BOSSES.length];
  const f = Math.min(0.95, 0.38 + stage * 0.045);
  const hp = Math.max(count + 3, Math.floor(best * rnd(f - 0.04, f)));
  G = { stage, count, shown: count, lane: 0, ax: LX[0], rows, boss: { ...boss, hp, shown: hp, y: rows[rows.length - 1].y - 300 }, speed: (150 + stage * 8) * (S.rule === 'fast' ? 1.6 : 1), pop: [], t: 0 };
  st = 'run'; hud();
}

S.onTap((x, y) => {
  if (st === 'run') G.lane = x < S.W / 2 ? 0 : 1;
  else if (st === 'shop' && shop) { const i = shop.cards.findIndex((c, j) => y > shopY(j) && y < shopY(j) + 92); if (i >= 0) takeItem(shop.cards[i]); }
});
const ITEMS = {
  shield: { e: '🛡', n: 'まもり', d: '赤いゲートを1回ふせぐ' },
  power: { e: '✨', n: 'パワーアップ', d: '次の「×2」が「×3」になる（1回）' },
  snack: { e: '🐟', n: 'おやつ', d: 'ボス戦で猫の力が1.3倍（1回）' },
  call: { e: '📣', n: 'なかま呼び', d: 'いますぐ猫が +' },
};
const shopY = (j) => 250 + j * 104;
function hud() { const it = (items.shield ? ' 🛡' + items.shield : '') + (items.power ? ' ✨' + items.power : '') + (items.snack ? ' 🐟' + items.snack : ''); S.hud(Math.round(G.shown), `ステージ${G.stage}・ボス${G.boss.n} ${Math.ceil(G.boss.hp)}匹${it}`); }
function openShop() {
  const keys = Object.keys(ITEMS).sort(() => Math.random() - 0.5).slice(0, 3);
  shop = { cards: keys, add: 8 + G.stage * 6 }; st = 'shop'; S.sfx('coin');
}
function takeItem(k) {
  S.sfx('good'); S.buzz(15);
  const next = Math.max(5, Math.round(G.count)) + (k === 'call' ? shop.add : 0);
  if (k !== 'call') items[k]++;
  shop = null; start(G.stage + 1, next);
}
addEventListener('keydown', (e) => { if (st !== 'run') return; if (e.key === 'ArrowLeft') G.lane = 0; if (e.key === 'ArrowRight') G.lane = 1; });

function step(dt) {
  G.t += dt;
  G.ax += (LX[G.lane] - G.ax) * Math.min(1, dt * 12);
  if (st === 'run') {
    for (const r of G.rows) {
      r.y += G.speed * dt;
      if (!r.done && r.y >= AY - 30) {
        r.done = true; let op = r.ops[G.lane]; const before = G.count, bad = op[0] === '-' || op[0] === '÷';
        if (bad && items.shield) { items.shield--; G.pop.push({ text: '🛡まもった！', good: true, t: 0, x: LX[G.lane] }); S.sfx('coin'); hud(); continue; }
        if (op[0] === '×' && items.power) { items.power--; op = ['×', op[1] + 1]; }
        G.count = apply(op, G.count); S.sfx(G.count > before ? 'good' : 'bad');
        G.pop.push({ text: `${op[0]}${op[1]}`, good: G.count > before, t: 0, x: LX[G.lane] });
        if (G.count <= 0) return end('猫がいなくなった…');
      }
    }
    G.boss.y += G.speed * dt;
    if (G.boss.y >= AY - 210) { st = 'fight'; G.ft = 0; if (items.snack) { items.snack--; G.count = Math.round(G.count * 1.3); G.pop.push({ text: '🐟おやつで1.3倍！', good: true, t: 0, x: W2() }); } }
  } else if (st === 'fight') {
    G.ft += dt;
    const rate = Math.max(G.count, G.boss.hp) / 1.6; // 1.6秒くらいで決着
    const d = Math.min(rate * dt, G.count, G.boss.hp);
    G.count -= d; G.boss.hp -= d;
    if (G.boss.hp <= 0.001 || G.count <= 0.001) {
      if (G.count > 0.5) { st = 'win'; G.wt = 0; S.sfx('fanfare'); S.buzz(30); G.count = Math.round(G.count); }
      else return end(`${G.boss.n}に負けた…<br><small>ヒント：猫が多いときは「×2」、少ないときは「+」が得。赤いゲートは🛡でふせげる</small>`);
    }
  } else if (st === 'win') {
    G.wt += dt; if (G.wt > 1.3) openShop();
  }
  G.shown += (G.count - G.shown) * Math.min(1, dt * 10);
  if (st !== 'shop') hud();
}
const W2 = () => S.W / 2;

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
      const good = op[0] === '+' || op[0] === '×', x = LX[i], hid = S.rule === 'hide' && r.y < 215;
      ctx.globalAlpha = r.done ? 0.25 : 0.85;
      ctx.fillStyle = hid ? '#9775fa' : good ? '#4dabf7' : '#ff6b6b'; ctx.beginPath(); ctx.roundRect(x - 74, r.y - 30, 148, 60, 12); ctx.fill();
      ctx.globalAlpha = 1; textOut(ctx, hid ? '？' : `${op[0]}${op[1]}`, x, r.y + 13, 34, '#fff', hid ? '#5f3dc4' : good ? '#1864ab' : '#c92a2a');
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
  if (st === 'run') { ctx.fillStyle = '#fffc'; ctx.beginPath(); ctx.roundRect(W / 2 - 120, 92, 240, 40, 12); ctx.fill(); textOut(ctx, `めざせ ${G.boss.e} ${Math.ceil(G.boss.hp)}匹より多く`, W / 2, 121, 20, '#c92a2a'); }
  if (st === 'shop' && shop) {
    ctx.fillStyle = '#0008'; ctx.fillRect(0, 0, W, H);
    textOut(ctx, `ステージ${G.stage} クリア！`, W / 2, 170, 32, '#ffd43b');
    textOut(ctx, 'アイテムを1つえらぼう', W / 2, 215, 22, '#fff');
    shop.cards.forEach((k, j) => {
      const it = ITEMS[k], y = shopY(j);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(24, y, W - 48, 92, 16); ctx.fill();
      ctx.font = '40px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(it.e, 64, y + 60);
      ctx.textAlign = 'left'; ctx.fillStyle = '#1f2937'; ctx.font = 'bold 20px sans-serif'; ctx.fillText(it.n, 100, y + 38);
      ctx.font = '14px sans-serif'; ctx.fillStyle = '#495057'; ctx.fillText(k === 'call' ? it.d + shop.add + '匹' : it.d, 100, y + 64);
    });
    ctx.textAlign = 'center';
  }
  if (st === 'run' && G.stage === 1 && G.t < 3) textOut(ctx, '👈 左右をタップ 👉', W / 2, H - 20, 22, '#6b4423');
}

G = null; st = 'idle';
S.loop((dt) => {
  if (!G) { S.ctx.fillStyle = '#fff4e6'; S.ctx.fillRect(0, 0, S.W, S.H); for (let i = 0; i < 12; i++) drawCat(S.ctx, 60 + (i % 4) * 80, 470 + Math.floor(i / 4) * 40, 40, 24, COATS[i % 6], 'idle'); S.hud(null); return; }
  if (st !== 'over') step(dt); draw();
});
