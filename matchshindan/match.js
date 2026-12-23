// マッチングアプリの選び方診断：5問→4タイプ（目的別の選び方）。特定アプリをこちらで推さず、使い比べを書いた mens-esthe.website の記事へ案内する。
'use strict';
const T = {
  konkatsu: { n: '結婚を見すえて「目的」で選ぶタイプ', e: '💍', d: '遊びではなく、将来を考えられる相手を探したい人。年齢層や人の多さより先に、「その場に結婚を考えている人が多いか」で選ぶと、話が早くなります。プロフィールは盛るより、伝えたいことを絞るのが近道。', tips: ['プロフィールに「どんな暮らしをしたいか」を1行入れる', '最初の数往復で、おたがいの目的が合っているか確かめる'], recs: ['m85', 'm98', 'm127'] },
  hanashi: { n: 'まず「話せる相手」から始めるタイプ', e: '💬', d: 'いきなり会うより、まずはメッセージで気の合う人を見つけたい人。人の多いアプリから始めて、会話の続け方を身につけると、どこでも使えます。返信が来ないときは、文面の「返しやすさ」を見直してみて。', tips: ['最初のメッセージは相手のプロフィールの1つにふれる', '質問は1つだけ。答えやすいものにする'], recs: ['m149', 'm92', 'm131'] },
  shinsa: { n: '落ち着いた出会いを選ぶタイプ', e: '🍷', d: '人の多さより、雰囲気や相手の真剣さを大事にしたい人。審査があるアプリや、利用者の層がはっきりしたアプリが合いやすいです。そのぶん、プロフィールは背伸びせず、正直に書くほうが読まれます。', tips: ['プロフィールの背伸びを1つずつ削る', '仕事欄はぼかして、趣味欄を細かく書く'], recs: ['m55', 'm61', 'm146'] },
  pace: { n: '自分のペースを守るタイプ', e: '🌙', d: '忙しい・疲れやすい・通知に追われたくない人。アプリを1〜2つにしぼって、返信する時間を決めて使うと続きます。「しんどい」と感じたら、やめる前に使い方を変えてみて。', tips: ['通知をオフにして、見る時間を決める', '同時に使うアプリは多くても2つまで'], recs: ['m134', 'm98', 'm82'] },
};
const QS = [
  ['いちばん近い目的は？', [['結婚を考えられる相手を探したい', { konkatsu: 3 }], ['まず話せる相手がほしい', { hanashi: 3 }], ['落ち着いた大人の出会いがいい', { shinsa: 3 }], ['気が向いたときに、ゆるく', { pace: 3 }]]],
  ['アプリに使える時間は？', [['毎日少しずつ', { hanashi: 1, konkatsu: 1 }], ['週末だけ', { pace: 2 }], ['けっこうある', { hanashi: 2 }], ['仕事が忙しくて読めない', { pace: 1, shinsa: 1 }]]],
  ['相手を選ぶとき、いちばん見るのは？', [['結婚への考え方', { konkatsu: 3 }], ['話が合いそうか', { hanashi: 2 }], ['雰囲気・ふるまい', { shinsa: 3 }], ['生活リズムが合うか', { pace: 2 }]]],
  ['メッセージのやりとりは？', [['得意なほう', { hanashi: 2 }], ['苦手で続かない', { hanashi: 1, pace: 1 }], ['早く会って話したい', { konkatsu: 1, shinsa: 1 }], ['ゆっくり返したい', { pace: 2 }]]],
  ['人が多いアプリと、少なくても落ち着いたアプリなら？', [['人が多いほうがいい', { hanashi: 2, konkatsu: 1 }], ['少なくても落ち着いたほう', { shinsa: 2 }], ['目的が合う人が多いほう', { konkatsu: 2 }], ['どちらでもいい', { pace: 1 }]]],
];
const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rec = (k) => BLOG[k] ? `<a class="rec" href="${BLOG[k].u}" target="_blank" rel="noopener"><span class="badge">ブログ</span><b>${esc(BLOG[k].t)}</b></a>` : '';
let ans = [];
function showTop() {
  app.innerHTML = `<h1>💞 マッチングアプリの<br>選び方診断</h1><p class="lead">アプリは「人気」より「目的」で選ぶと、話が早くなります。5問で、あなたに合う選び方と使い方が分かります。</p><button class="btn" id="start">診断をはじめる</button><div id="others"></div>`;
  document.getElementById('start').onclick = () => { ans = []; q(); };
  renderOthers(document.getElementById('others'), 'matchshindan', 4);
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
  const mx = Math.max(...Object.values(sc)), top = Object.keys(T).filter((k) => sc[k] === mx);
  FX.suspense(() => (location.hash = 'r=' + top[Math.floor(Math.random() * top.length)]));
}
function result(k) {
  const t = T[k]; if (!t) return showTop();
  app.innerHTML = `<div class="card type"><div class="tag">あなたは…</div><div style="font-size:60px">${t.e}</div><div class="name">${t.n}</div></div>
  <div class="card"><p>${esc(t.d)}</p><h2 style="margin-top:8px">使い方のコツ</h2><ul>${t.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <h2>アプリを使い比べた記事</h2>${t.recs.map(rec).join('')}${rec('m112')}
  <a class="rec" href="../firstmsg/"><span class="badge">NEW</span><b>✉️ 最初のメッセージ例文メーカー</b><small>相手のプロフィールから、返しやすい1通目を作ります</small></a>
  <button class="btn" id="share">結果をシェア</button><button class="btn sub" id="retry">もう一度やる</button><div id="others"></div>`;
  document.getElementById('retry').onclick = () => { history.replaceState(null, '', location.pathname); ans = []; q(); };
  document.getElementById('share').onclick = () => shareResult(`マッチングアプリの選び方診断、私は「${t.n}」でした${t.e}`, location.origin + location.pathname + '#r=' + k, { big: t.n, emoji: t.e, sub: 'マッチングアプリの選び方診断' });
  renderOthers(document.getElementById('others'), 'matchshindan', 4);
  scrollTo(0, 0);
}
function route() { const r = new URLSearchParams(location.hash.slice(1)).get('r'); r ? result(r) : showTop(); }
addEventListener('hashchange', route); route();
