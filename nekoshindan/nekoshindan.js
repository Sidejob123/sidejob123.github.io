// あなたを猫にたとえると？：6問→8タイプ。結果はURL（#r=）で共有できる。
'use strict';
const T = {
  kotatsu: { n: 'こたつ猫', coat: 0, mood: 'sleep', tag: 'あったかい場所を知りつくした、くつろぎの達人', d: '無理をしないのが一番の才能。自分が落ち着ける場所とペースを分かっていて、まわりの人までほっとさせます。動くときは動く（ごはんのときだけ）。', good: 'hinata' },
  box: { n: '段ボール猫', coat: 3, mood: 'idle', tag: 'せまい所ほど集中できる、職人気質', d: 'ひとつのことにのめり込むと強いタイプ。広すぎる場所や大人数より、自分の「箱」があると力を出せます。気に入ったものは長く大事にします。', good: 'boss' },
  undokai: { n: '夜の運動会猫', coat: 2, mood: 'angry', tag: '夜になると本気を出す、エネルギーのかたまり', d: 'スイッチが入ったときの行動力はだれにも負けません。昼はおとなしいのに、夜はアイデアがあふれるタイプ。思い立ったら即ダッシュ。', good: 'kouki' },
  boss: { n: 'ボス猫', coat: 5, mood: 'idle', tag: 'いつの間にかみんなをまとめている、親分肌', d: '頼られると断れない、面倒見のいいリーダー。口数は少なくても、いざというときに前に出ます。縄張り（自分の仕事）には責任を持つタイプ。', good: 'amae' },
  amae: { n: '甘えん坊猫', coat: 4, mood: 'happy', tag: 'すぐ心をひらく、愛され上手', d: '人の近くにいるのが好きで、素直に気持ちを出せるのが強み。あなたがいると場がなごみます。たまには一人の時間も大切に。', good: 'boss' },
  tsundere: { n: 'ツンデレ猫', coat: 1, mood: 'idle', tag: 'そっけないのに、実は一番気にかけている', d: '本心はなかなか見せないけれど、ちゃんと見ているタイプ。距離のとり方が上手で、信頼した相手にだけ見せる顔があります。', good: 'hinata' },
  kouki: { n: '好奇心猫', coat: 0, mood: 'happy', tag: '新しいものには、まず鼻を近づける冒険家', d: '「なにこれ？」が原動力。新しいお店・道具・情報にすぐ手を出し、まわりに教えてくれる人。飽きっぽいと言われても、それが才能です。', good: 'undokai' },
  hinata: { n: '日なた猫', coat: 4, mood: 'sleep', tag: 'いつもおだやか、そこにいるだけで平和', d: '争いごとが苦手で、空気をやわらかくするタイプ。小さな幸せを見つけるのが上手。あなたのそばで、みんなが一息つけます。', good: 'tsundere' },
};
const QS = [
  ['休みの日、いちばんしたいことは？', [['家でごろごろ', { kotatsu: 2, hinata: 1 }], ['ひとりで趣味に没頭', { box: 2, tsundere: 1 }], ['気になってた場所へ出かける', { kouki: 2, undokai: 2 }], ['友だちと集まる', { amae: 2, boss: 1 }]]],
  ['いちばん元気な時間帯は？', [['朝', { hinata: 1, boss: 1 }], ['昼すぎ', { kotatsu: 1, amae: 1 }], ['夜', { undokai: 2, box: 1 }], ['ごはんの前', { kotatsu: 1, kouki: 1 }]]],
  ['グループで何かするとき、あなたは？', [['気づいたらまとめ役', { boss: 2 }], ['言われたことをきっちり', { box: 1, hinata: 1 }], ['アイデアを出す', { kouki: 2, undokai: 1 }], ['少し離れて様子見', { tsundere: 2 }]]],
  ['ほめられたときの反応は？', [['すなおにうれしい！', { amae: 2 }], ['「べつに…」と言いつつうれしい', { tsundere: 2 }], ['もっとがんばる', { undokai: 2, boss: 1 }], ['照れて話をそらす', { box: 1, hinata: 1 }]]],
  ['新しいスマホアプリが話題。あなたは？', [['すぐ入れて試す', { kouki: 2 }], ['評判を見てから', { tsundere: 1, box: 1 }], ['だれかが教えてくれるのを待つ', { kotatsu: 1, amae: 1 }], ['べつに要らない', { hinata: 1, kotatsu: 1 }]]],
  ['好きな場所はどれ？', [['こたつ・布団の中', { kotatsu: 2 }], ['せまくて静かな部屋', { box: 2 }], ['日の当たる窓ぎわ', { hinata: 2 }], ['みんなが集まるリビング', { amae: 1, boss: 1 }]]],
];
const app = document.getElementById('app');
let ans = [];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const catCanvas = (k) => { const c = document.createElement('canvas'); c.className = 'cat'; c.width = 360; c.height = 240; drawCat(c.getContext('2d'), 180, 225, 250, 150, COATS[T[k].coat], T[k].mood); return c; };

function showTop() {
  app.innerHTML = `<h1>あなたを猫にたとえると？</h1><p class="lead">6つの質問で、あなたの中の猫が分かります。全部で8タイプ。</p><div class="card" id="cats" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center;font-size:11px"></div><button class="btn" id="start">診断をはじめる</button><div id="others"></div>`;
  for (const k of Object.keys(T)) { const d = document.createElement('div'); const c = catCanvas(k); c.style.width = '70px'; c.style.height = '46px'; d.append(c, T[k].n); document.getElementById('cats').append(d); }
  document.getElementById('start').onclick = () => { ans = []; q(); };
  renderOthers(document.getElementById('others'), 'nekoshindan', 4);
}
function q() {
  const i = ans.length, [text, opts] = QS[i];
  app.innerHTML = `<div class="bar"><i style="width:${(i / QS.length) * 100}%"></i></div><div class="card"><div class="qno">質問 ${i + 1} / ${QS.length}</div><div class="q">${esc(text)}</div>${opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join('')}${i ? '<button class="back" id="back">← ひとつ前にもどる</button>' : ''}</div>`;
  app.querySelectorAll('.opt').forEach((b) => (b.onclick = () => { if (ans.length >= QS.length) return; ans.push(+b.dataset.k); ans.length === QS.length ? done() : q(); }));
  const bk = document.getElementById('back'); if (bk) bk.onclick = () => { ans.pop(); q(); };
  scrollTo(0, 0);
}
function done() {
  const sc = Object.fromEntries(Object.keys(T).map((k) => [k, 0]));
  ans.forEach((k, i) => { for (const [t, v] of Object.entries(QS[i][1][k][1])) sc[t] += v; });
  const mx = Math.max(...Object.values(sc)), top = Object.keys(T).filter((k) => sc[k] === mx), best = top[Math.floor(Math.random() * top.length)];
  FX.suspense(() => (location.hash = 'r=' + best));
}
function result(k) {
  const t = T[k]; if (!t) return showTop();
  app.innerHTML = `<div class="card type"><div class="tag">あなたを猫にたとえると…</div><div id="cv"></div><div class="name">${t.n}</div><div class="tag">${esc(t.tag)}</div></div>
  <div class="card"><p>${esc(t.d)}</p><p><b>相性のいい猫：</b>${T[t.good].n}</p></div>
  <button class="btn" id="share">結果をシェア</button><button class="btn sub" id="retry">もう一度やる</button>
  <a class="rec" href="${LINKS.ytNeko}" target="_blank" rel="noopener"><span class="badge yt">YouTube</span><b>いろんな猫が出てくる動画チャンネル</b><small>猫タワー・猫ビー玉レースなど</small></a>
  <div id="others"></div>`;
  document.getElementById('cv').append(catCanvas(k));
  document.getElementById('retry').onclick = () => { history.replaceState(null, '', location.pathname); ans = []; q(); };
  document.getElementById('share').onclick = () => shareResult(`私を猫にたとえると「${t.n}」でした🐈\n${t.tag}\n#猫診断`, location.origin + location.pathname + '#r=' + k, { big: t.n, sub: t.tag });
  renderOthers(document.getElementById('others'), 'nekoshindan', 4);
  scrollTo(0, 0);
}
function route() { const r = new URLSearchParams(location.hash.slice(1)).get('r'); r ? result(r) : showTop(); }
addEventListener('hashchange', route); route();
