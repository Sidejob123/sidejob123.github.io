// 【2026-12-31】ゲームをくり返し遊べるようにする共通の仕組み。
// ①今日の特別ルール（毎日かわる・8本それぞれ3種類） ②今日のお題3つ ③肉球をためて猫をむかえる（猫ずかん。むかえた猫で遊べる）
// お金はかからない・くじ引き無し。記録は端末の中だけ（localStorage）。apps.js・cat.js のあと、shell.js の前に読む。
'use strict';
(function () {
  const D = new Date(Date.now() + 9 * 3600e3), day = D.toISOString().slice(0, 10), dn = Math.floor(D.getTime() / 864e5); // 日本時間の日付
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const RULES = {
    jump: [['moon', '月の上', 'ふわふわ高く飛べる。そのぶん下りるのがおそい'], ['night', '夜道', '近くしか見えない'], ['fish', '魚まつり', '魚がいっぱい。でも走るのが速い']],
    race: [['moon', '月の上', 'ゆっくり落ちる。パンチの向きが大事'], ['bounce', 'スーパーボール', 'ピンではね返りやすい'], ['brawl', 'パンチ合戦', 'パンチ6回。ライバルも3回多い']],
    gate: [['hide', 'かくれ数字', 'ゲートの数字が、近づくまで見えない'], ['fast', '全力ダッシュ', '進む速さが1.6倍'], ['army', '大軍団', '猫60匹から始まる。かけ算と引き算が大きい']],
    merge: [['limit', '80手だけ', '80回動かしたら終わり。どれだけ点をとれる？'], ['timer', '90秒だけ', '90秒で終わり。迷わず動かそう'], ['mix', 'まぜこぜ', '大きい猫も落ちてくる。場所を空けておこう']],
    nanbiki: [['black', '黒猫だけ', '数えるのは黒猫だけ'], ['move', '動く猫', '猫がうろうろする'], ['flash', '一瞬だけ', '見えるのは0.6秒。そのかわり数は少なめ']],
    irochigai: [['one', '1ミスで終わり', 'まちがえたら終わり。時間は90秒'], ['spin', 'ぐるぐる', '猫がくるくる回る'], ['blink', 'チカチカ', '猫が見えたり消えたりする']],
    furimuku: [['nobox', '箱なし', 'かくれる箱が無い。そのかわり時間が長い'], ['restless', 'そわそわボス', 'ボスが何度もふりむく。見ている時間は短い'], ['dash', '猛ダッシュ', '子猫が2倍速い。時間は半分']],
    punch: [['hard', 'かたい猫', '猫は2回たたく'], ['dark', 'まっくら', '光る目だけ見える。黄色い目が猫、白い丸は犬'], ['dogs', '犬だらけ', '犬が半分。猫は3点']],
  };
  RULES.bouei = [['rush', '大ラッシュ', '敵が2倍。魚も多め'], ['tiny', '少数精鋭', '猫は10匹まで。そのかわり1匹の力が5倍'], ['fog', '霧の朝', '遠くが見えない。近づいてから決めよう']];
  RULES.iro = [['hide', 'かくれ毛糸', '下の毛糸の色が見えない'], ['tight', '空のかご1つ', '5面まで、空のかごが1つしかない'], ['timer', '90秒だけ', '90秒で何面そろえられる？']];
  RULES.kataduke = [['small', 'せまい棚', '棚に置けるのは6個まで'], ['night', '暗い部屋', '下にある物が何か見えない'], ['timer', '90秒だけ', '90秒で何面片づけられる？']];
  RULES.bus = [['three', '3台まで', '止める場所が3つしかない'], ['fog', '霧の行列', '並んでいる猫が3匹先までしか見えない'], ['one', '一発勝負', '1回ぶつけたら終わり']];
  const CATS = [ // [番号, 名前, 体, しま, 頭の飾り, 必要な肉球]
    ['cha', '茶トラ', '#f6a04d', '#d9772b', '', 0], ['shiro', 'シロ', '#fafafa', '#d6d6d6', '', 10], ['kuro', 'クロ', '#3a3a3a', '#222', '', 15], ['saba', 'サバ', '#c9c2b8', '#8f877c', '', 20],
    ['ribon', 'リボンのモモ', '#ffd6e0', '#ff9fb5', '🎀', 30], ['boushi', '帽子のジル', '#9a9a9a', '#6f6f6f', '🎩', 40], ['hana', '花かざりのハナ', '#fff3bf', '#ffd43b', '🌼', 50], ['mikan', 'みかんのせ', '#fafafa', '#ffa94d', '🍊', 60],
    ['yuki', '雪だるまのユキ', '#e7f5ff', '#a5d8ff', '⛄', 75], ['sakura', 'さくらのチヨ', '#ffe3ec', '#faa2c1', '🌸', 90], ['sushi', 'すし職人のギン', '#dee2e6', '#adb5bd', '🍣', 110], ['oni', '青い猫のソラ', '#a5d8ff', '#4dabf7', '☁️', 130],
    ['mori', '森のリーフ', '#c0eb75', '#82c91e', '🍀', 150], ['yoru', '夜空のルナ', '#5c5fbf', '#364fc7', '🌙', 180], ['hoshi', '星のステラ', '#ffe066', '#fab005', '⭐', 210], ['ou', '王様のレオ', '#ffd43b', '#f08c00', '👑', 260],
  ];
  const coatOf = (id) => { const c = CATS.find((x) => x[0] === id) ?? CATS[0]; return { b: c[2], s: c[3], acc: c[4] }; };
  // 飾りつきの猫を描けるようにする
  const plain = window.drawCat; window.drawCat = function (ctx, x, yb, w, h, coat, mood, rot = 0) { plain(ctx, x, yb, w, h, coat, mood, rot); if (coat?.acc && w > 24) { ctx.save(); ctx.translate(x, yb); ctx.rotate(rot); ctx.font = `${Math.round(w * 0.38)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText(coat.acc, 0, -h * 0.98); ctx.restore(); } };

  const nameOf = (id) => (window.APPS ?? []).find((a) => a.id === id)?.name ?? id, ids = Object.keys(RULES);
  // 今日のお題：日付だけで決まる（同じ日はみんな同じ）
  const GOAL = { jump: [300, 'm走る'], race: [1, '勝する'], gate: [3, 'ステージ進む'], merge: [600, '点とる'], nanbiki: [6, '問正解する'], irochigai: [12, '問正解する'], furimuku: [3, 'ステージ進む'], punch: [40, '点とる'], bouei: [2, 'ステージ守る'], iro: [2, '面そろえる'], kataduke: [2, '面片づける'], bus: [2, '面クリアする'] };
  const N = ids.length, a = ids[dn % N], b = ids[(dn * 4 + 5) % N] === a ? ids[(dn + 1) % N] : ids[(dn * 4 + 5) % N];
  const TODAY = [{ id: a, t: `「${nameOf(a)}」で${GOAL[a][0]}${GOAL[a][1]}`, ok: (g, s) => g === a && s >= GOAL[a][0] }, { id: b, t: `「${nameOf(b)}」を今日の特別ルールで1回遊ぶ`, ok: (g, s, r) => g === b && !!r }, { id: null, t: 'ちがうゲームを3つ遊ぶ', ok: () => new Set(state().played).size >= 3 }];
  function state() { let s = get('play', null); if (!s) s = { paw: 0, own: ['cha'], use: 'cha', days: 0, last: '' }; if (s.day !== day) { s.day = day; s.done = []; s.played = []; } return s; }

  const css = document.createElement('style'); css.textContent = `.pl{background:#fff;border:3px solid #6b4423;border-radius:16px;padding:12px;margin:12px 0;text-align:left;color:#3b2a1a;font-size:14px;line-height:1.6}
.pl h3{margin:0 0 6px;font-size:16px;display:flex;justify-content:space-between;align-items:center;gap:8px}.pl ul{margin:0;padding:0;list-style:none}.pl li{padding:3px 0}.pl li.ok{color:#2b8a3e;font-weight:900}.pl li a{color:inherit}
.plb{display:inline-block;margin-top:8px;padding:9px 14px;border-radius:12px;border:2px solid #6b4423;background:#fff3bf;color:#6b4423;font-weight:900;font-size:14px;font-family:inherit;cursor:pointer}
#plz{position:fixed;inset:0;background:rgba(59,42,26,.7);z-index:60;display:flex;align-items:center;justify-content:center;padding:12px}#plz>div{background:#fffaf2;border:4px solid #6b4423;border-radius:20px;width:100%;max-width:460px;max-height:92%;overflow-y:auto;padding:14px;text-align:center;color:#3b2a1a}
.plg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}.plg button{border:2px solid #c9a77a;background:#fff;border-radius:12px;padding:4px 2px 6px;font-family:inherit;font-size:11px;font-weight:900;color:#3b2a1a;cursor:pointer;min-height:96px}.plg button.use{background:#fff3bf;border-color:#f08c00}.plg button.no canvas{filter:brightness(0) opacity(.25)}.plg canvas{width:64px;height:56px}
.plr{margin:8px 0;padding:8px;border-radius:12px;background:#e7f5ff;font-size:14px;font-weight:900;color:#1864ab}.plr div{padding:2px 0}`; document.head.appendChild(css);

  function zukan(onClose) {
    const el = document.createElement('div'); el.id = 'plz'; document.body.appendChild(el); const close = () => { el.remove(); onClose?.(); };
    let msg = 'むかえた猫をタップすると、その猫で遊べます';
    const draw = () => { const s = state(); el.innerHTML = `<div><b style="font-size:20px">🐱 猫ずかん ${s.own.length}/${CATS.length}</b><div>もっている肉球 <b>🐾${s.paw}</b></div><div style="font-size:12px;color:#8a6a4a;min-height:18px" role="status">${msg}</div><div class="plg"></div><button class="gb plb" style="font-size:16px">とじる</button></div>`;
      for (const c of CATS) { const own = s.own.includes(c[0]), btn = document.createElement('button'); btn.className = own ? (s.use === c[0] ? 'use' : '') : 'no'; btn.innerHTML = `<canvas width="128" height="112"></canvas><br>${own ? c[1] : `🐾${c[5]}`}`; const x = btn.firstChild.getContext('2d'); x.scale(2, 2); drawCat(x, 32, 50, 46, 28, coatOf(c[0]), 'idle');
        btn.setAttribute('aria-label', own ? `${c[1]}で遊ぶ` : `${c[1]}を肉球${c[5]}でむかえる`);
        btn.onclick = () => { const n = state(); if (own) { n.use = c[0]; msg = `${c[1]}で遊びます`; } else if (n.paw >= c[5]) { n.paw -= c[5]; n.own.push(c[0]); n.use = c[0]; msg = `${c[1]}をむかえました！`; window.FX?.sound('fanfare'); window.FX?.confetti(60); } else msg = `${c[1]}まで、あと🐾${c[5] - n.paw}`; set('play', n); draw(); }; el.querySelector('.plg').appendChild(btn); }
      el.querySelector('.plb').onclick = close; };
    el.onclick = (e) => { if (e.target === el) close(); }; draw();
  }

  window.PLAY = {
    ruleOf(id) { const r = RULES[id]; if (!r) return null; const [k, n, d] = r[(dn + ids.indexOf(id)) % r.length]; return { k, n, d }; },
    RULES, coat: () => coatOf(state().use), zukan,
    // 1回遊び終わったとき。rank＝称号の段（0が一番下）。もらった肉球とお題の達成を返す
    finish(id, score, rule, rank) {
      const s = state(), out = []; s.played.push(id); set('play', s); let g = 1 + rank * 2; if (rule) g *= 2; out.push(`肉球 +${g}${rule ? '（特別ルールで2倍）' : ''}`);
      TODAY.forEach((m, i) => { if (!s.done.includes(i) && m.ok(id, score, rule)) { s.done.push(i); g += 10; out.push(`お題クリア！ +10`); if (s.done.length === 3) { s.days = s.last === new Date(D.getTime() - 864e5).toISOString().slice(0, 10) ? s.days + 1 : 1; s.last = day; const x = Math.min(30, 5 + s.days * 5); g += x; out.push(`3つ全部クリア！ ${s.days}日目 +${x}`); } } });
      s.paw += g; set('play', s); const next = CATS.filter((c) => !s.own.includes(c[0]))[0]; if (next) out.push(s.paw >= next[5] ? `「${next[1]}」をむかえられます` : `「${next[1]}」まで あと🐾${next[5] - s.paw}`); return { html: out.map((x) => `<div>${x}</div>`).join(''), paw: s.paw };
    },
    // 今日のお題と肉球の箱（トップページと、各ゲームのはじめの画面に出す）
    card(el, base = '../') { const s = state(), pt = (id) => window.APPS?.find((x) => x.id === id)?.path ?? ''; el.innerHTML = `<div class="pl"><h3><span>今日のお題 ${s.done.length}/3</span><span>🐾${s.paw}</span></h3><ul>${TODAY.map((m, i) => `<li class="${s.done.includes(i) ? 'ok' : ''}">${s.done.includes(i) ? '✅' : '⬜'} ${m.id ? `<a href="${base}${pt(m.id)}">${m.t}</a>` : m.t}</li>`).join('')}</ul><button class="plb" type="button">🐱 猫ずかん（${s.own.length}/${CATS.length}）</button></div>`; el.querySelector('.plb').onclick = () => zukan(() => PLAY.card(el, base)); },
  };
})();
