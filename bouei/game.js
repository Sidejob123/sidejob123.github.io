// もふもふ防衛隊（2026-12-31）：いま人気の遊びを1本に。撃って迎え撃つ＋数字のゲート＋仲間の合体＋3択の強化＋ボス＋ずっと残る強化。
// お金はかからない・くじ引き無し。apps.js・cat.js・play.js・shell.js のあとに読む。
'use strict';
const SV = 'bouei-save', load = () => { try { return { fish: 0, top: 1, up: { cats: 0, pow: 0, rate: 0, fish: 0 }, ...JSON.parse(localStorage.getItem(SV)) }; } catch { return { fish: 0, top: 1, up: { cats: 0, pow: 0, rate: 0, fish: 0 } }; } };
let sv = load(); const save = () => localStorage.setItem(SV, JSON.stringify(sv));
const TITLES = [[30, '伝説の守り神'], [20, '猫の総大将'], [14, '町の英雄'], [9, 'ベテラン隊長'], [5, '頼れる隊長'], [2, '見習い隊長'], [0, '新米隊員']];
const SHOP = [['cats', '🐱', '仲間を増やす', (l) => `はじめの猫 ${5 + l}匹`], ['pow', '🧶', '毛糸を重くする', (l) => `強さ +${l * 12}%`], ['rate', '⚡', '投げるのを速く', (l) => `速さ +${l * 6}%`], ['fish', '🐟', '魚を見つける', (l) => `もらえる魚 +${l * 15}%`]];
const cost = (l) => Math.round(20 * 1.45 ** l);
const SK = { // 3択の強化（各3段階）
  rate: ['⚡', 'はや投げ', '毛糸を投げる速さが上がる'], pow: ['🧶', '大玉', '毛糸が大きく、強くなる'], way: ['🎏', '広がる毛糸', '毛糸の列が1本ふえる'], pierce: ['🏹', 'つきぬけ', '毛糸が敵を1体多く通りぬける'],
  bomb: ['💥', 'はじける毛糸', '当たると、まわりの敵にもひびく'], ice: ['❄️', 'ひんやり', '当たった敵がおそくなる'], kitten: ['🍼', '子猫の応援', 'ステージのはじめに猫がふえる'], paw: ['🐾', '肉球の力', '必殺が早くたまり、強くなる'], gate: ['🚪', 'ゲート名人', 'ゲートの数字が早く上がる'],
};
const EVO = { storm: ['🌪️', '毛糸の嵐', '広がる毛糸＋大玉が最大。両はしにも毛糸が飛ぶ', 'way', 'pow'], hanabi: ['🎆', '花火毛糸', 'はじける毛糸＋はや投げが最大。大きくはじける', 'bomb', 'rate'], blizzard: ['🌨️', '猛吹雪', 'ひんやり＋つきぬけが最大。敵がしばらく止まる', 'ice', 'pierce'] };
const THEME = [{ n: 'お昼の道', sky: ['#8fd3ff', '#e3f7ff'], g: '#a6dd84', g2: '#97d174', r: '#d9c7a8', d: '🌳' }, { n: '夕やけの町', sky: ['#ff9e6b', '#ffe3b0'], g: '#dcbf73', g2: '#d0b164', r: '#c9a98a', d: '🏠' }, { n: '雪の道', sky: ['#a9c9e8', '#f2f8ff'], g: '#f4f9ff', g2: '#e3eefa', r: '#cdd9e6', d: '⛄' }, { n: '桜の道', sky: ['#ffc3d8', '#fff1f6'], g: '#bfe5a0', g2: '#b1da91', r: '#e4cfc0', d: '🌸' }, { n: '星の夜道', sky: ['#1d2a5e', '#5a6bb5'], g: '#3f5f52', g2: '#385649', r: '#6b6f8f', d: '🏮' }];
const BOSS = [['そうじ機大王', 'vac'], ['きゅうり将軍', 'cuke'], ['ドライヤー博士', 'dry'], ['おふろ魔人', 'bath']];
let G = null, mode = 'idle', keys = {}, target = 0;

const S = GameShell({
  id: 'bouei', titles: TITLES, countdown: false, title: '🧶 もふもふ防衛隊', best: 'high', fmt: (v) => `${v}ステージ`,
  howto: '指を<b>左右にすべらせて</b>猫の部隊を動かそう。毛糸は自動で飛ぶよ。<br>🚪 <b>ゲートは撃つと数字が増える</b>。たくさん撃ってから通ろう。<br>📦 箱をこわすと武器。猫が10匹あつまると<b>合体して大きな猫</b>に！<br>最後のボスを追い返せば勝ち。',
  video: { label: '猫の動画チャンネル（YouTube）', url: LINKS.ytNeko },
  onStart: () => { sv = load(); if (window.AUTO) begin(window.AUTO_FROM ?? 1); else home(); },
});
const W = S.W, HZ = 150, base = () => S.H - 128;

/* ---------- 画面（ボタンの板） ---------- */
const css = document.createElement('style'); css.textContent = `#bp{z-index:11;padding:14px 12px}#bp h1{font-size:23px}.bg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.bg button,.b3 button{border:3px solid #6b4423;border-radius:14px;background:#fff;font-family:inherit;color:#3b2a1a;padding:8px 6px;font-weight:900;font-size:14px;cursor:pointer;line-height:1.35;min-height:44px}.bg button small,.b3 button small{display:block;font-size:12px;font-weight:bold;color:#7a5c3e}.bg button i{font-style:normal;color:#c2410c}.bg button:disabled{opacity:.5}
.b3{display:grid;gap:9px;margin:10px 0}.b3 button{display:grid;grid-template-columns:52px 1fr;align-items:center;text-align:left;font-size:18px;padding:10px;box-shadow:0 4px 0 #6b4423}.b3 button>span{font-size:34px;text-align:center}.b3 button.evo{background:linear-gradient(135deg,#fff3bf,#ffd8a8);border-color:#e8590c}.b3 em{font-style:normal;color:#e8590c;font-size:14px}
#paw{position:absolute;right:12px;bottom:14px;width:78px;height:78px;border-radius:50%;border:4px solid #6b4423;font-size:34px;z-index:9;cursor:pointer;background:#fff;padding:0;line-height:1}#paw.ok{animation:gpulse .7s infinite;box-shadow:0 0 0 6px #ffd43b99}`; document.head.appendChild(css);
const gw = document.getElementById('gw'), panel = document.createElement('div'); panel.id = 'bp'; panel.className = 'gp hide'; gw.appendChild(panel);
const paw = document.createElement('button'); paw.id = 'paw'; paw.className = 'hide'; paw.textContent = '🐾'; paw.setAttribute('aria-label', '必殺・巨大肉球'); gw.appendChild(paw); paw.onclick = () => special();
function home() {
  mode = 'home'; paw.classList.add('hide'); const cps = []; for (let s = 1; s <= sv.top; s += 5) cps.push(s); const from = cps.slice(-3).reverse();
  panel.innerHTML = `<h1>出発のじゅんび</h1><div style="font-weight:900">もっている魚 🐟${sv.fish}</div><div class="bg">${SHOP.map(([k, e, n, f]) => { const l = sv.up[k], c = cost(l); return `<button data-k="${k}" ${sv.fish < c || l >= 20 ? 'disabled' : ''}>${e} ${n}<small>${f(l)}${l >= 20 ? '（最大）' : ` → ${f(l + 1).replace(/^\D+/, (m) => (m.includes('+') ? '+' : ''))}`}</small><i>${l >= 20 ? '' : `🐟${c}`}</i></button>`; }).join('')}</div>${from.map((s, i) => `<button class="gb ${i === 0 ? 'm' : ''}" data-s="${s}">${s === 1 ? 'ステージ1から出発 ▶' : `ステージ${s}から出発 ▶`}</button>`).join('')}<p class="gs">魚は、たたかうたびにもらえます。強化はずっと残ります。</p>`;
  panel.classList.remove('hide');
  panel.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { const k = b.dataset.k, c = cost(sv.up[k]); if (sv.fish < c) return; sv.fish -= c; sv.up[k]++; save(); S.sfx('good'); home(); }));
  panel.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => begin(+b.dataset.s)));
}
function choices() {
  const out = [], pool = Object.keys(SK).filter((k) => (G.sk[k] ?? 0) < 3);
  for (const [k, e] of Object.entries(EVO)) if (!G.evo[k] && G.sk[e[3]] === 3 && G.sk[e[4]] === 3) out.push([k, true]);
  while (out.length < 3 && pool.length) out.push([pool.splice(Math.floor(Math.random() * pool.length), 1)[0], false]); return out.slice(0, 3);
}
function takeSkill([k, evo]) { if (evo) G.evo[k] = 1; else G.sk[k] = (G.sk[k] ?? 0) + 1; }
function chooseSkill(done) {
  const c = choices(); if (!c.length) return done(); if (window.AUTO) { takeSkill(c[Math.floor(Math.random() * c.length)]); return done(); }
  mode = 'pick'; panel.innerHTML = `<h1>ステージ${G.stage} クリア！</h1><div>強化を1つ選ぼう</div><div class="b3">${c.map(([k, e], i) => { const d = e ? EVO[k] : SK[k], l = G.sk[k] ?? 0; const hint = e ? '' : Object.values(EVO).find((x) => x[3] === k || x[4] === k); return `<button data-i="${i}" class="${e ? 'evo' : ''}"><span>${d[0]}</span><div>${d[1]} <em>${e ? '進化！' : '★'.repeat(l + 1) + '☆'.repeat(2 - l)}</em><small>${d[2]}${hint ? `<br>「${SK[hint[3] === k ? hint[4] : hint[3]][1]}」とそろえて★3にすると進化` : ''}</small></div></button>`; }).join('')}</div>`;
  panel.classList.remove('hide'); panel.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { takeSkill(c[+b.dataset.i]); S.sfx('good'); panel.classList.add('hide'); done(); }));
}

/* ---------- 進行 ---------- */
function begin(stage) {
  panel.classList.add('hide'); target = 0; const r = S.rule;
  G = { stage: stage - 1, from: stage, rule: r, sk: {}, evo: {}, x: 0, n: 5, ents: [], shots: [], fx: [], nums: [], fish: 0, kills: 0, gauge: 0, shake: 0, weapon: null, wt: 0, t: 0, scroll: 0, volley: 0 };
  for (let i = 1; i < stage; i++) if (i % 5 !== 0 || i < 5) { const c = choices(); if (c.length) takeSkill(c[Math.floor(Math.random() * c.length)]); } // 途中から始めるときは、それまでの強化を先にもらう
  next();
}
function next() {
  G.stage++; const s = G.stage; G.th = THEME[Math.floor((s - 1) / 2) % THEME.length]; G.ents = []; G.shots = []; G.st = 0; G.boss = null; G.weapon = null; G.wt = 0; G.lane = null; G.won = false;
  G.n = 5 + sv.up.cats + (G.sk.kitten ?? 0) * 6 + Math.floor((s - 1) * 1.5); cap(); G.hp = (window.TB ?? 2.6) * (window.TG ?? 1.4) ** (s - 1) * (1 + s * 0.25) * ([0, 0.42, 0.55, 0.75][s] ?? 1);
  const q = []; let t = 0.4; const add = (k, gap) => { q.push([t, k]); t += gap; };
  add('gate', 2.6); add('horde', 3); if (s > 1) add('crate', 2.4); add('gate', 2.6); add('horde', 3); add(s > 2 ? 'elite' : 'horde', 2.6); add('gate', 2.6); add('horde', 2.6); if (s % 2 === 0) add('crate', 2.2); add('mix', 3); add('gate', 2.8); add('boss', 0); G.q = q; G.total = t;
  mode = 'run'; paw.classList.remove('hide'); say(`ステージ ${s}`, G.th.n);
}
const cap = () => { if (G.rule === 'tiny') G.n = Math.min(10, G.n); G.n = Math.min(9999, Math.max(0, Math.round(G.n))); };
const say = (a, b = '') => { G.say = { a, b, t: 1.7 }; };
const power = () => (1 + sv.up.pow * 0.12) * (1 + (G.sk.pow ?? 0) * 0.4) * (G.weapon === 'big' ? 2 : 1) * (G.rule === 'tiny' ? 5 : 1);
const rate = () => 3.2 * (1 + sv.up.rate * 0.06) * (1 + (G.sk.rate ?? 0) * 0.28) * (G.weapon === 'fast' ? 1.8 : 1);
const ways = () => 1 + (G.sk.way ?? 0) + (G.weapon === 'wide' ? 2 : 0) + (G.evo.storm ? 2 : 0);
function gateVal() { const s = G.stage, r = Math.random(); if (r < 0.12) return { op: '×', v: 2 }; if (r < 0.38) return { op: '+', v: -Math.floor(rnd(4, 8 + s)) }; return { op: '+', v: Math.floor(rnd(1, 5 + s * 0.7)) }; }
function spawn(k) {
  const s = G.stage, mul = G.rule === 'rush' ? 2 : 1, E = (t, x, z, hp, r, sp, bite) => G.ents.push({ t, x, z, hp, max: hp, r, sp, bite, hit: 0, slow: 0, w: Math.random() * 6 });
  if (k === 'gate') { const a = gateVal(); let b = gateVal(); if (a.op === '×' && b.op === '×') b = { op: '+', v: 5 }; if (s === 1 && G.st < 1) { a.op = b.op = '+'; a.v = 3; b.v = 1; } G.ents.push({ t: 'gate', x: -0.5, z: 1, ...a, r: 0.48, hit: 0, sp: 0.15 }, { t: 'gate', x: 0.5, z: 1, ...b, r: 0.48, hit: 0, sp: 0.15 }); }
  if (k === 'horde' || k === 'mix') { const n = Math.min(26, Math.round((6 + s * 1.3) * mul)); for (let i = 0; i < n; i++) E('cuke', rnd(-0.85, 0.85), 1 + rnd(0, 0.34), G.hp * 1.3, 0.1, rnd(0.15, 0.19), 1); }
  if (k === 'mix') for (let i = 0; i < Math.min(5, 1 + Math.floor(s / 2)) * mul; i++) E('robo', rnd(-0.7, 0.7), 1.1 + rnd(0, 0.3), G.hp * 7, 0.17, 0.13, 3);
  if (k === 'elite') for (let i = 0; i < (s > 7 ? 2 : 1) * mul; i++) E('spray', i % 2 ? 0.5 : rnd(-0.5, 0.3), 1 + i * 0.12, G.hp * 28, 0.24, 0.105, 7);
  if (k === 'crate') { const ks = ['wide', 'fast', 'big'], a = pick(ks), b = pick(ks.filter((x) => x !== a)); for (const [x, w] of [[-0.55, a], [0.55, b]]) G.ents.push({ t: 'crate', x, z: 1, hp: G.hp * 13, max: G.hp * 13, r: 0.26, sp: 0.13, bite: 3, hit: 0, w: 0, weapon: w }); }
  if (k === 'boss') { const b = BOSS[(s - 1) % BOSS.length], big = s % 5 === 0; G.boss = { t: 'boss', kind: b[1], name: (big ? '特大 ' : '') + b[0], x: 0, z: 1.05, hp: G.hp * (big ? 200 : 125), r: big ? 0.46 : 0.38, sp: 0.05, hit: 0, w: 0, slow: 0, atk: 2.4 }; G.boss.max = G.boss.hp; G.ents.push(G.boss); say(G.boss.name, 'があらわれた！'); S.sfx('drum'); }
}
const pop = (x, z, c, n = 6, sp = 60) => { const p = pr(x, z); for (let i = 0; i < n && G.fx.length < 160; i++) { const a = rnd(0, 7); G.fx.push({ x: p.x, y: p.y - 14 * p.s, vx: Math.cos(a) * rnd(0.3, 1) * sp, vy: Math.sin(a) * sp * rnd(0.3, 1) - 40, t: rnd(0.3, 0.6), c, r: rnd(2, 5) }); } };
const num = (x, z, s, c = '#fff', size = 16) => { if (G.nums.length > 26) return; const p = pr(x, z); G.nums.push({ x: p.x, y: p.y - 40 * p.s, s, c, t: 0.7, size }); };
function hurt(e, d, chain = true) {
  if (e.dead) return; e.hp -= d; e.hit = 0.09;
  if (G.sk.ice && e.t !== 'crate') e.slow = Math.max(e.slow ?? 0, 0.4 + G.sk.ice * 0.3); if (G.evo.blizzard && Math.random() < 0.05 && e.t !== 'boss') e.stop = 0.9;
  if (e.hp <= 0) {
    e.dead = true; G.shake = Math.max(G.shake, e.t === 'cuke' ? 0.05 : 0.2); pop(e.x, e.z, { cuke: '#69db7c', robo: '#74c0fc', spray: '#ffa8a8', crate: '#e0a458', boss: '#ffd43b' }[e.t], e.t === 'cuke' ? 5 : 16, e.t === 'cuke' ? 60 : 130);
    if (e.t === 'crate') { G.weapon = e.weapon; G.wt = 9; say({ wide: '🎏 3列の毛糸', fast: '⚡ 超はや投げ', big: '🧶 特大の毛糸' }[e.weapon], '9秒だけパワーアップ！'); S.sfx('good'); }
    else { G.kills++; const f = { cuke: 0.1, robo: 0.5, spray: 1.5, boss: 6 + G.stage * 2 }[e.t]; G.fish += f * (1 + sv.up.fish * 0.15) * (G.rule === 'rush' ? 1.3 : 1); G.gauge = Math.min(100, G.gauge + { cuke: 1.5, robo: 5, spray: 12, boss: 0 }[e.t] * (1 + (G.sk.paw ?? 0) * 0.3)); }
    if (e.t === 'boss') win();
  }
  if (chain && G.sk.bomb) { const R = (0.13 + G.sk.bomb * 0.04) * (G.evo.hanabi ? 1.8 : 1), dd = d * (0.2 + G.sk.bomb * 0.12); if (Math.random() < 0.3) pop(e.x, e.z, '#ff922b', 3, 90); for (const o of G.ents) if (o !== e && !o.dead && o.hp && Math.abs(o.x - e.x) < R && Math.abs(o.z - e.z) < R * 0.6) hurt(o, dd, false); }
}
function special() { if (mode !== 'run' || G.gauge < 100) return; G.gauge = 0; G.big = 0.9; S.sfx('drum'); S.buzz([40, 30, 80]); setTimeout(() => { if (!G || mode !== 'run') return; G.shake = 0.6; for (const e of [...G.ents]) if (e.hp && !e.dead) { if (e.t !== 'crate' || e.z < 0.6) { hurt(e, G.n * power() * 14 * (1 + (G.sk.paw ?? 0) * 0.35) + G.hp * 6, false); if (e.t !== 'boss') e.z += 0.12; } } }, 420); }
function lose(n, x) { if (G.won) return; n = Math.ceil(G.rule === 'tiny' ? n / 3 : n); G.n -= n; G.shake = Math.max(G.shake, 0.25); num(x, 0.02, `−${n}`, '#ff6b6b', 26); S.buzz(25); if (G.n <= 0) { G.n = 0; end(); } }
function pass(e) {
  if (e.used) return; const o = G.ents.find((g) => g.t === 'gate' && g !== e && Math.abs(g.z - e.z) < 0.02), use = (G.x < 0) === (e.x < 0) ? e : o; for (const g of [e, o]) if (g) g.used = g.dead = true; if (!use) return;
  const b = G.n; G.n = use.op === '×' ? G.n * use.v : G.n + use.v; cap(); const d = G.n - b; if (d >= 0) { S.sfx('good'); pop(G.x, 0, '#ffd43b', 20, 140); num(G.x, 0.03, `${d >= 0 ? '+' : ''}${d}匹`, '#fff', 30); } else { num(G.x, 0.03, `${d}匹`, '#ff6b6b', 30); S.buzz(40); }
  if (Math.floor(G.n / 10) > Math.floor(b / 10) && d > 0) G.merge = 0.7; if (G.n <= 0) end();
}
function win() { G.won = true; G.lane = null; G.fish += Math.min(30, G.n * 0.15); mode = 'won'; paw.classList.add('hide'); S.sfx('fanfare'); FX.confetti(60); say('追い返した！', `猫${G.n}匹が無事`); if (G.stage + 1 > sv.top) { sv.top = G.stage + 1; } save(); setTimeout(() => chooseSkill(next), window.AUTO ? 10 : 1500); }
function end() {
  if (mode === 'over') return; mode = 'over'; paw.classList.add('hide'); const got = Math.max(3, Math.round(G.fish)); sv.fish += got; save(); const c = G.stage - 1;
  const why = G.boss && !G.boss.dead ? `${G.boss.name}に追いつめられた（残り${Math.ceil(G.boss.hp / G.boss.max * 100)}%）` : `ステージ${G.stage}で猫がいなくなった`;
  setTimeout(() => S.over({ score: c, label: `${c}ステージ`, title: TITLES.find(([n]) => c >= n)[1], why: `${why}<br><b>🐟${got}</b> もらった（合計${sv.fish}）。強化してもう一度！`, share: `もふもふ防衛隊でステージ${c}まで守った！（追い返した敵 ${G.kills}体）` }), window.AUTO ? 0 : 900);
}

/* ---------- 毎フレーム ---------- */
function step(dt) {
  G.t += dt; if (G.say && (G.say.t -= dt) <= 0) G.say = null; G.shake = Math.max(0, G.shake - dt); if (G.big > 0) G.big -= dt; if (G.merge > 0) G.merge -= dt;
  for (const f of G.fx) { f.t -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 260 * dt; } G.fx = G.fx.filter((f) => f.t > 0); for (const n of G.nums) { n.t -= dt; n.y -= 45 * dt; } G.nums = G.nums.filter((n) => n.t > 0);
  if (keys.ArrowLeft) target -= 1.9 * dt; if (keys.ArrowRight) target += 1.9 * dt; target = Math.max(-0.85, Math.min(0.85, target)); G.x += (target - G.x) * Math.min(1, dt * 13);
  if (mode !== 'run') { G.scroll += dt * 0.25; return; }
  G.st += dt; if (!G.boss) G.scroll += dt * 0.25; if (G.wt > 0 && (G.wt -= dt) <= 0) G.weapon = null;
  while (G.q.length && G.st >= G.q[0][0]) spawn(G.q.shift()[1]);
  // 投げる
  G.volley -= dt; if (G.volley <= 0) { G.volley += 1 / rate(); const w = ways(), d = G.n * power() * (w === 1 ? 1 : 1.25 / w ** 0.62); for (let i = 0; i < w; i++) { const o = (i - (w - 1) / 2) * 0.17; G.shots.push({ x: G.x + o * 0.5, vx: o * 0.55, z: 0.03, d, p: (G.sk.pierce ?? 0), h: null }); } }
  for (const s of G.shots) { const z0 = s.z; s.z += 1.1 * dt; s.x += s.vx * 0.75 * dt; if (s.z > 1.06 || Math.abs(s.x) > 1.05) { s.dead = true; continue; }
    let best = null; for (const e of G.ents) { if (e.dead || s.h?.includes(e) || Math.abs(e.x - s.x) > e.r || e.z < z0 - 0.03 || e.z > s.z + 0.02) continue; if (!best || e.z < best.z) best = e; }
    if (best) { if (best.t === 'gate') { s.dead = true; best.hit = 0.09; if (best.op === '+') { best.f = (best.f ?? 0) + (0.42 + (G.sk.gate ?? 0) * 0.2) * (s.d > 0 ? 1 : 0) / Math.sqrt(ways()); while (best.f >= 1) { best.f--; best.v++; if (best.v === 0) best.v = 1; } } } else { hurt(best, s.d); if (s.p-- > 0) (s.h ??= []).push(best); else s.dead = true; } } }
  G.shots = G.shots.filter((s) => !s.dead);
  for (const e of G.ents) { if (e.dead) continue; e.hit = Math.max(0, e.hit - dt); e.w += dt * 8; if (e.slow > 0) e.slow -= dt; if (e.stop > 0) { e.stop -= dt; continue; } let sp = e.sp * (G.rule === 'rush' ? 1.05 : 1) * (e.slow > 0 ? 0.62 : 1); if (e.slow > 0 && e.t === 'boss') sp = e.sp * 0.85;
    if (e.t === 'boss') { e.x = Math.sin(G.t * 0.7) * 0.35; e.z = Math.max(0.1, e.z - (e.z > 0.75 ? 0.22 : e.sp) * dt); if (e.z <= 0.11) { e.bt = (e.bt ?? 0) - dt; if (e.bt <= 0) { e.bt = 0.9; lose(Math.max(2, G.n * 0.3), G.x); if (mode !== 'run') return; } }
      e.atk -= dt; if (e.atk <= 0 && !G.lane) { const c = Math.max(-1, Math.min(1, Math.round(G.x / 0.6))); G.lane = { c, t: 1.05 }; e.atk = Math.max(1.7, 3 - G.stage * 0.05); } continue; }
    e.z -= sp * dt; if (e.t === 'gate') { if (e.z <= 0) pass(e); if (mode !== 'run') return; continue; }
    if (e.t === 'crate') { if (e.z <= 0) { e.dead = true; if (Math.abs(e.x - G.x) < 0.4) lose(e.bite, e.x); if (mode !== 'run') return; } continue; }
    if (e.z < 0.5) e.x += Math.sign(G.x - e.x) * Math.min(Math.abs(G.x - e.x), 0.32 * dt); if (e.z <= 0) { e.dead = true; pop(e.x, 0, '#ff8787', 8, 90); lose(e.bite, e.x); if (mode !== 'run') return; } }
  if (G.lane) { G.lane.t -= dt; if (G.lane.t <= 0) { const c = G.lane.c * 0.6; pop(c, 0, '#69db7c', 24, 170); G.shake = 0.3; if (Math.abs(G.x - c) < 0.32) lose(Math.max(2, G.n * 0.16), G.x); G.lane = null; if (mode !== 'run') return; } }
  G.ents = G.ents.filter((e) => !e.dead);
}

/* ---------- 絵 ---------- */
const pr = (x, z) => { const s = 1 / (1 + Math.max(-0.12, z) * 4.6), k = (s - 1 / 5.6) / (1 - 1 / 5.6); return { x: W / 2 + x * 166 * s, y: HZ + (base() - HZ) * k, s }; };
const cache = {}; function spr(key, w, h, fn) { let c = cache[key]; if (!c) { c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const x = c.getContext('2d'); x.scale(2, 2); x.translate(w / 2, h); x.lineJoin = x.lineCap = 'round'; fn(x); cache[key] = c; c._w = w; c._h = h; } return c; }
const put = (c, x, y, k, rot = 0, sq = 1) => { const { ctx } = S; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(k, k * sq); ctx.drawImage(c, -c._w / 2, -c._h, c._w, c._h); ctx.restore(); };
const face = (x, y, k, mad) => (c) => { c.fillStyle = '#2b1d10'; c.strokeStyle = '#2b1d10'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 9 * k, y, 3.4 * k, 4.4 * k, 0, 0, 7); c.fill(); if (mad) { c.lineWidth = 2.6 * k; c.beginPath(); c.moveTo(x + s * 15 * k, y - 11 * k); c.lineTo(x + s * 4 * k, y - 6 * k); c.stroke(); } } c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 9 * k + 1.2 * k, y - 1.5 * k, 1.3 * k, 0, 7); c.fill(); } c.lineWidth = 2.4 * k; c.beginPath(); if (mad) c.arc(x, y + 13 * k, 5 * k, Math.PI * 1.15, Math.PI * 1.85); else c.arc(x, y + 6 * k, 4 * k, 0.2, Math.PI - 0.2); c.stroke(); };
const blob = (c, f, x, y, w, h, r, lw = 3) => { c.fillStyle = f; c.strokeStyle = '#3b2a1a'; c.lineWidth = lw; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.stroke(); };
const DRAW = {
  cuke: [50, 66, (c) => { c.save(); c.rotate(0.12); blob(c, '#5fc86a', -14, -58, 28, 56, 14); c.fillStyle = '#3f9e4c'; for (const [a, b] of [[-6, -48], [6, -20], [-7, -12], [8, -44]]) { c.beginPath(); c.arc(a, b, 2.2, 0, 7); c.fill(); } c.fillStyle = '#ffe066'; c.beginPath(); c.arc(0, -60, 5, 0, 7); c.fill(); c.stroke(); face(0, -34, 0.72, true)(c); c.restore(); }],
  robo: [88, 62, (c) => { blob(c, '#e9f2fb', -40, -46, 80, 38, 19, 3.5); blob(c, '#4dabf7', -40, -26, 80, 16, 8, 3); c.fillStyle = '#495057'; for (const x of [-22, 22]) { c.beginPath(); c.arc(x, -6, 7, 0, 7); c.fill(); } c.fillStyle = '#ff6b6b'; c.beginPath(); c.arc(0, -52, 5, 0, 7); c.fill(); c.stroke(); face(0, -36, 0.8, true)(c); }],
  spray: [100, 140, (c) => { blob(c, '#ff8fab', -34, -92, 68, 90, 22, 4); blob(c, '#fff', -28, -56, 56, 34, 10, 3); blob(c, '#fff', -14, -118, 28, 28, 6, 4); blob(c, '#ff6b8b', -40, -132, 56, 18, 8, 4); c.fillStyle = '#74c0fc'; for (const [a, b, r] of [[-46, -112, 4], [-44, -128, 3]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); } face(0, -76, 1.15, true)(c); c.font = '900 17px sans-serif'; c.fillStyle = '#ff6b8b'; c.textAlign = 'center'; c.fillText('シュッ', 0, -33); }],
  crate: [92, 84, (c) => { blob(c, '#e0a458', -40, -72, 80, 70, 8, 4); c.strokeStyle = '#a86f2d'; c.lineWidth = 5; c.strokeRect(-32, -64, 64, 54); }],
  vac: [210, 230, (c) => { c.strokeStyle = '#3b2a1a'; c.lineWidth = 22; c.beginPath(); c.moveTo(60, -120); c.quadraticCurveTo(108, -190, 70, -206); c.stroke(); c.strokeStyle = '#868e96'; c.lineWidth = 14; c.stroke(); blob(c, '#ff6b6b', -86, -170, 160, 140, 62, 6); blob(c, '#ffa8a8', -66, -156, 120, 36, 18, 0.1); c.fillStyle = '#343a40'; for (const x of [-52, 40]) { c.beginPath(); c.arc(x, -20, 20, 0, 7); c.fill(); c.fillStyle = '#ced4da'; c.beginPath(); c.arc(x, -20, 8, 0, 7); c.fill(); c.fillStyle = '#343a40'; } face(-6, -98, 2.5, true)(c); }],
  cuke2: [180, 230, (c) => { blob(c, '#4fb85c', -54, -200, 108, 196, 52, 6); c.fillStyle = '#37903f'; for (const [a, b] of [[-30, -160], [28, -50], [-34, -40], [34, -150], [0, -24]]) { c.beginPath(); c.arc(a, b, 6, 0, 7); c.fill(); } blob(c, '#ffd43b', -44, -226, 88, 30, 8, 5); c.fillStyle = '#e03131'; c.beginPath(); c.arc(0, -211, 8, 0, 7); c.fill(); face(0, -120, 2.3, true)(c); }],
  dry: [220, 220, (c) => { blob(c, '#9775fa', -22, -96, 46, 94, 18, 6); blob(c, '#b197fc', -80, -190, 150, 106, 50, 6); blob(c, '#ffe066', 62, -176, 36, 78, 10, 6); c.strokeStyle = '#ffd43b'; c.lineWidth = 6; for (const y of [-160, -137, -114]) { c.beginPath(); c.moveTo(-88, y); c.lineTo(-104, y); c.stroke(); } face(-12, -138, 2.2, true)(c); }],
  bath: [230, 200, (c) => { blob(c, '#e7f5ff', -100, -120, 200, 100, 44, 6); c.fillStyle = '#74c0fc'; c.beginPath(); c.ellipse(0, -118, 92, 20, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; for (const [a, b, r] of [[-50, -136, 22], [-14, -148, 28], [28, -138, 24], [58, -130, 16]]) { c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); c.lineWidth = 3; c.stroke(); } face(0, -76, 2.3, true)(c); }],
}; DRAW.cuke1 = DRAW.cuke;
const sprite = (k) => spr(k, ...DRAW[k]);
const catS = (coat, big) => spr(`cat${coat.b}${coat.acc ?? ''}${big}`, 70, 74, (c) => { drawCat(c, 0, -3, 50, 38, coat, big > 1 ? 'happy' : 'idle'); if (big > 1) { c.font = '18px sans-serif'; c.textAlign = 'center'; c.fillText(big > 2 ? '👑' : '🎀', 0, -48); } });
function gate(e) {
  const { ctx } = S, a = pr(e.x - 0.47, e.z), b = pr(e.x + 0.47, e.z), h = 105 * a.s, w = b.x - a.x, good = e.op === '×' || e.v > 0, col = good ? (e.op === '×' ? '#7950f2' : '#1c7ed6') : '#e03131';
  ctx.globalAlpha = e.hit > 0 ? 0.85 : 0.62; ctx.fillStyle = col; ctx.fillRect(a.x, a.y - h, w, h); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.fillRect(a.x, a.y - h, w, 6 * a.s); ctx.fillRect(a.x - 2 * a.s, a.y - h, 7 * a.s, h); ctx.fillRect(b.x - 5 * a.s, a.y - h, 7 * a.s, h);
  textOut(ctx, e.op === '×' ? `×${e.v}` : `${e.v > 0 ? '+' : '−'}${Math.abs(e.v)}`, a.x + w / 2, a.y - h * 0.36 - (e.hit > 0 ? 2 : 0), Math.max(9, 50 * a.s), '#fff', good ? '#0b3d75' : '#7a1010');
}
function enemy(e) {
  const { ctx } = S, p = pr(e.x, e.z), k = p.s * (e.t === 'boss' ? 1.35 * (e.r > 0.4 ? 1.22 : 1) : e.t === 'cuke' ? 1.2 : e.t === 'crate' ? 1.05 : 1.25), bob = Math.abs(Math.sin(e.w)) * 5 * p.s;
  ctx.fillStyle = 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 166 * p.s * e.r * 0.85, 9 * p.s + 1, 0, 0, 7); ctx.fill();
  const key = e.t === 'boss' ? (e.kind === 'cuke' ? 'cuke2' : e.kind) : e.t, c = sprite(key); put(c, p.x, p.y - (e.t === 'crate' ? 0 : bob), k * (e.hit > 0 ? 1.07 : 1), e.t === 'crate' ? 0 : Math.sin(e.w * 0.5) * 0.05, e.hit > 0 ? 0.94 : 1);
  if (e.slow > 0 || e.stop > 0) { ctx.font = `${Math.max(8, 20 * p.s)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('❄️', p.x, p.y - c._h * k * 0.95); }
  if (e.t === 'crate') { ctx.font = `${Math.max(8, 30 * p.s)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText({ wide: '🎏', fast: '⚡', big: '🧶' }[e.weapon], p.x, p.y - 26 * p.s); }
  if (e.t !== 'cuke' && e.t !== 'boss') { const bw = 74 * p.s, y = p.y - c._h * k - 8 * p.s; ctx.fillStyle = '#3b2a1a'; ctx.fillRect(p.x - bw / 2 - 1, y - 1, bw + 2, 7 * p.s + 2); ctx.fillStyle = e.t === 'crate' ? '#fab005' : '#ff6b6b'; ctx.fillRect(p.x - bw / 2, y, bw * Math.max(0, e.hp / e.max), 7 * p.s); }
}
function squad() {
  const { ctx } = S, c = S.coat(), L = []; let h = Math.floor(G.n / 100), m = Math.floor((G.n % 100) / 10), s = G.n % 10; if (h > 6) h = 6;
  for (let i = 0; i < h; i++) L.push(3); for (let i = 0; i < m; i++) L.push(2); for (let i = 0; i < s; i++) L.push(1);
  const p0 = pr(G.x, 0), rows = []; let cur = [], wd = 0; for (const t of L) { const w = [0, 27, 42, 64][t]; if (wd + w > 132 && cur.length) { rows.push([cur, wd]); cur = []; wd = 0; } cur.push(t); wd += w; } if (cur.length) rows.push([cur, wd]);
  let y = p0.y + 2; const pos = []; for (const [r, w] of rows) { let x = p0.x - w / 2; for (const t of r) { const q = [0, 27, 42, 64][t]; pos.push([x + q / 2, y, t]); x += q; } y += Math.max(...r.map((t) => [0, 17, 24, 34][t])); }
  ctx.fillStyle = 'rgba(0,0,0,.13)'; for (const [x, yy, t] of pos) { ctx.beginPath(); ctx.ellipse(x, yy, [0, 12, 19, 29][t], 4, 0, 0, 7); ctx.fill(); }
  pos.forEach(([x, yy, t], i) => { const hop = Math.abs(Math.sin(G.t * 11 + i * 1.3)) * 4, k = [0, 0.52, 0.82, 1.25][t] * (G.merge > 0 && t > 1 ? 1 + Math.sin(G.merge * 9) * 0.18 : 1); put(catS(i % 4 === 0 || t > 1 ? c : COATS[i % 6], t), x, yy - hop, k, (target - G.x) * 0.25); });
  textOut(ctx, `🐱${G.n}`, p0.x, p0.y - (G.n >= 100 ? 92 : G.n >= 10 ? 66 : 44), 22, '#e8590c');
}
function draw() {
  const { ctx } = S, H = S.H, th = G.th; ctx.save(); if (G.shake > 0) ctx.translate(rnd(-1, 1) * G.shake * 14, rnd(-1, 1) * G.shake * 14);
  const g = ctx.createLinearGradient(0, 0, 0, HZ + 20); g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, HZ + 40);
  ctx.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, r] of [[60, 96, 15], [78, 90, 20], [100, 97, 15], [270, 116, 12], [286, 110, 17], [304, 117, 12]]) { ctx.beginPath(); ctx.arc((x + G.t * 3) % (W + 60) - 20, y, r, 0, 7); ctx.fill(); }
  ctx.fillStyle = th.g; ctx.fillRect(-20, HZ, W + 40, H - HZ + 20);
  for (let i = 0; i < 12; i++) { const z = ((i / 12 - G.scroll * 0.6) % 1 + 1) % 1, a = pr(0, z), b = pr(0, Math.max(-0.12, z - 0.04)); ctx.fillStyle = th.g2; ctx.fillRect(-20, a.y, W + 40, b.y - a.y); }
  const a = pr(-1.08, 1), b = pr(1.08, 1), c = pr(1.08, -0.12), d = pr(-1.08, -0.12); ctx.fillStyle = th.r; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(c.x, H + 20); ctx.lineTo(d.x, H + 20); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 4; for (const s of [-1, 1]) { const u = pr(s * 1.04, 1), v = pr(s * 1.04, -0.12); ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(v.x, v.y); ctx.lineTo(v.x, H + 20); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 9; i++) { const z = ((i / 9 - G.scroll) % 1 + 1) % 1, u = pr(0, z), v = pr(0, Math.max(-0.12, z - 0.035)); ctx.fillRect(u.x - 3 * u.s, u.y, 6 * u.s, v.y - u.y); }
  if (G.lane) { const x = G.lane.c * 0.6, p1 = pr(x - 0.3, 1), p2 = pr(x + 0.3, 1), p3 = pr(x + 0.3, -0.1), p4 = pr(x - 0.3, -0.1); ctx.fillStyle = `rgba(224,49,49,${0.28 + 0.2 * Math.sin(G.t * 26)})`; ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y); ctx.fill(); const q = pr(x, 0), k = Math.max(0, G.lane.t); put(sprite('cuke'), q.x, q.y - k * 420, 1.3, k * 6); textOut(ctx, '⚠ よけて！', q.x, q.y - 110, 20, '#e03131'); }
  const deco = []; for (let i = 0; i < 7; i++) deco.push({ deco: 1, i, z: ((i / 7 - G.scroll) % 1 + 1) % 1 }); const list = [...G.ents.filter((e) => !e.dead), ...deco, ...G.shots.map((s) => ({ shot: s, z: s.z }))].sort((p, q) => q.z - p.z);
  for (const e of list) { if (e.deco) { for (const s of [-1, 1]) { const p = pr(s * (1.42 + (e.i % 2) * 0.25), e.z); ctx.font = `${Math.max(4, 62 * p.s)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(th.d, p.x, p.y); } } else if (e.shot) { const p = pr(e.shot.x, e.z), r = (11 + (G.sk.pow ?? 0) * 2 + (G.weapon === 'big' ? 5 : 0)) * p.s + 1; ctx.fillStyle = G.evo.hanabi ? '#ffa94d' : G.evo.blizzard ? '#a5d8ff' : ['#ff8787', '#ffd43b', '#69db7c', '#74c0fc'][Math.floor(e.shot.x * 7 + 14) % 4]; ctx.beginPath(); ctx.arc(p.x, p.y - 24 * p.s, r, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(p.x, p.y - 24 * p.s, r * 0.55, 0.3, 3.4); ctx.stroke(); } else if (e.t === 'gate') gate(e); else enemy(e); }
  if (G.rule === 'fog') { const f = ctx.createLinearGradient(0, HZ, 0, HZ + 190); f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(0.6, 'rgba(255,255,255,.92)'); f.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = f; ctx.fillRect(-20, HZ - 30, W + 40, 220); }
  squad();
  if (G.big > 0) { const k = 1 - G.big / 0.9, y = k < 0.5 ? -160 + k * 2 * 480 : 320; ctx.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1; ctx.fillStyle = '#ffd8a8'; ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(W / 2, y, 120, 104, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.ellipse(W / 2, y + 26, 50, 40, 0, 0, 7); ctx.fill(); for (const [x, yy] of [[-68, -20], [-26, -56], [26, -56], [68, -20]]) { ctx.beginPath(); ctx.ellipse(W / 2 + x, y + yy, 19, 23, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
  for (const f of G.fx) { ctx.globalAlpha = Math.min(1, f.t * 3); ctx.fillStyle = f.c; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; for (const n of G.nums) textOut(ctx, n.s, n.x, n.y, n.size, n.c, '#3b2a1a');
  ctx.restore();
  // 上の表示：進み具合 or ボスの体力
  const bx = 56, bw = W - 112, bo = G.boss && !G.boss.dead; ctx.fillStyle = '#3b2a1a'; ctx.beginPath(); ctx.roundRect(bx - 2, 46, bw + 4, 16, 8); ctx.fill(); ctx.fillStyle = bo ? '#fa5252' : '#69db7c'; ctx.beginPath(); ctx.roundRect(bx, 48, Math.max(8, bw * (bo ? Math.max(0, G.boss.hp / G.boss.max) : Math.min(1, G.st / G.total))), 12, 6); ctx.fill();
  textOut(ctx, bo ? G.boss.name : `ステージ ${G.stage}`, W / 2, 38, 19, '#fff', '#3b2a1a'); textOut(ctx, `🐟${Math.floor(G.fish)}`, 42, 84, 15, '#fff', '#3b2a1a'); if (G.weapon) textOut(ctx, `${{ wide: '🎏', fast: '⚡', big: '🧶' }[G.weapon]} ${Math.ceil(G.wt)}秒`, W - 48, 84, 15, '#fff', '#3b2a1a');
  if (G.say) { const k = Math.min(1, (1.7 - G.say.t) * 7); textOut(ctx, G.say.a, W / 2, 205, 32 * k + 1, '#fff', '#c2410c'); if (G.say.b) textOut(ctx, G.say.b, W / 2, 234, 17, '#fff', '#3b2a1a'); }
  if (G.stage === 1 && G.from === 1 && G.st < 4.5 && mode === 'run') textOut(ctx, G.st < 2.2 ? '👈 すべらせて動かす 👉' : '青いゲートを撃とう！', W / 2, H - 22, 19, '#fff', '#3b2a1a');
  paw.style.background = `conic-gradient(#ffd43b ${G.gauge * 3.6}deg,#fff 0)`; paw.classList.toggle('ok', G.gauge >= 100);
}

/* ---------- 指の動き ---------- */
let last = null; const cv = S.cv; cv.style.touchAction = 'none'; const wx = (e) => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; };
cv.addEventListener('pointerdown', (e) => { last = wx(e); try { cv.setPointerCapture(e.pointerId); } catch {} }); cv.addEventListener('pointermove', (e) => { if (last === null || S.paused) return; const x = wx(e); target = Math.max(-0.85, Math.min(0.85, target + (x - last) / 118)); last = x; }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => (last = null));
addEventListener('keydown', (e) => { keys[e.key] = true; if (e.key === ' ' && mode === 'run') { e.preventDefault(); special(); } }); addEventListener('keyup', (e) => (keys[e.key] = false));

/* ---------- 自動で遊ぶ（難しさを確かめる用。window.AUTO のときだけ） ---------- */
window.bot = (skill = 1) => { if (mode !== 'run') return; if (G.gauge >= 100) special(); let t = null; const near = G.ents.filter((e) => !e.dead && e.z < 0.75).sort((a, b) => a.z - b.z); const gs = near.filter((e) => e.t === 'gate'), foe = near.find((e) => e.t !== 'gate' && e.t !== 'crate'); const sc = (g) => (g.op === '×' ? G.n * (g.v - 1) : g.v + g.z * 14);
  if (gs.length && (!foe || foe.z > gs[0].z || gs[0].z < 0.15)) t = gs.slice(0, 2).sort((a, b) => sc(b) - sc(a))[0].x; else if (foe) t = foe.x; else if (near[0]) t = near[0].x; if (G.boss && !G.boss.dead) t = G.boss.x; if (G.lane) { const c = G.lane.c * 0.6; if (Math.abs((t ?? G.x) - c) < 0.36) t = c > 0.1 ? c - 0.45 : c + 0.45; } if (t !== null && Math.random() < skill) target = Math.max(-0.85, Math.min(0.85, t)); };
window.sim = (sec, skill = 1) => { for (let i = 0; i < sec * 30 && mode !== 'over'; i++) { if (i % 6 === 0) window.bot(skill); if (mode === 'run' || mode === 'won') step(1 / 30); } return { mode, stage: G.stage, n: G.n, fish: Math.round(G.fish), st: +G.st.toFixed(1), kills: G.kills }; };
window.dbg = () => ({ G, sv, get mode() { return mode; } });

S.loop((dt) => { const { ctx } = S; if (!G || mode === 'home' || mode === 'idle') { const g = ctx.createLinearGradient(0, 0, 0, S.H); g.addColorStop(0, '#8fd3ff'); g.addColorStop(1, '#fff4e6'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, S.H); for (let i = 0; i < 12; i++) put(catS(COATS[i % 6], 1 + (i % 5 === 0)), 40 + (i % 4) * 94, S.H - 90 + Math.floor(i / 4) * 36, 0.9); S.hud(null); return; } S.hud(null); step(dt); draw(); });
