// あなたに合う副業の探し方診断：5問→5タイプ。結果ごとに hukugyou.tech の記事（公開中）へ案内する。収入の約束はしない。
'use strict';
const T = {
  poi: { n: 'すきま時間でコツコツ型', e: '📱', d: 'まとまった時間がとりにくい・まず小さく試したい人向け。スマホでできるポイ活やアンケートから始めると、続くかどうかを試せます。ただし大きな金額にはなりにくいので、「時給」で見ておくのがおすすめ。', first: 'ポイントサイトを1つだけ選んで、1週間ためしてみる', recs: ['poi1', 'poi2', 'chobi'] },
  data: { n: '作業を積み上げる型', e: '⌨️', d: 'パソコンでもくもくと作業するのが苦にならない人向け。データ入力やクラウドソーシングの小さな仕事から始めて、「また頼みたい」と言われる関係を作っていくタイプ。案件の見分け方が大事です。', first: '案件を10件読んで、あやしいものを外す練習をする', recs: ['data', 'crowd', 'tanka'] },
  keiken: { n: '経験を売る型', e: '🗣️', d: '本業の経験や知識を持っていて、人と話すのが苦にならない人向け。インタビュー（取材）副業や、相談を受けるサービスなど、「あなたの話」がお金になる探し方があります。', first: '本業で「人によく聞かれること」を3つ書き出す', recs: ['interview', 'skill', 'tanka'] },
  skill: { n: 'スキルを商品にする型', e: '🛠️', d: 'Excel・資料作り・AIの使い方など、会社で身についたスキルがある人向け。ココナラなどに小さなサービスとして出して、最初の相談をもらうところから。', first: '自分のスキルで「30分でできる手伝い」を1つ決める', recs: ['skill', 'ai2', 'crowd'] },
  hasshin: { n: '育てて増やす型', e: '🌱', d: '時間がかかっても、自分の資産を育てたい人向け。ブログや発信は、すぐにはお金になりませんが、AIを使うと書く手間を減らせます。「ほったらかし」にはならない点だけ注意。', first: '書けそうなテーマを10個書き出してみる', recs: ['blog', 'hottara', 'ai1'] },
};
const QS = [
  ['副業に使える時間は、1週間でどれくらい？', [['ほとんどない（すきま時間だけ）', { poi: 3 }], ['平日1時間くらい', { data: 1, skill: 1, poi: 1 }], ['週末にまとめて', { keiken: 1, skill: 1, hasshin: 1 }], ['けっこうある', { data: 2, hasshin: 2 }]]],
  ['いちばん近いのは？', [['同じ作業をくり返すのが苦じゃない', { data: 3 }], ['人の相談にのるのが好き', { keiken: 3 }], ['仕事で身についたスキルがある', { skill: 3 }], ['文章や発信が好き', { hasshin: 3 }]]],
  ['結果はいつほしい？', [['すぐに小さくても', { poi: 2, data: 1 }], ['数か月かけてもいい', { skill: 1, keiken: 1 }], ['1年かけて育てたい', { hasshin: 3 }], ['まず向いているか知りたい', { poi: 1, keiken: 1 }]]],
  ['パソコンは？', [['スマホだけ', { poi: 3 }], ['少しなら使える', { data: 1, keiken: 1 }], ['仕事でふつうに使う', { skill: 2, data: 1 }], ['得意', { skill: 1, hasshin: 2 }]]],
  ['お客さんとのやりとりは？', [['できればしたくない', { poi: 1, hasshin: 2 }], ['メッセージだけなら', { data: 2, skill: 1 }], ['話すのも平気', { keiken: 3 }], ['やってみたい', { skill: 2, keiken: 1 }]]],
];
const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rec = (k) => BLOG[k] ? `<a class="rec" href="${BLOG[k].u}" target="_blank" rel="noopener"><span class="badge">ブログ</span><b>${esc(BLOG[k].t)}</b></a>` : '';
let ans = [];
function showTop() {
  app.innerHTML = `<h1>🔎 あなたに合う<br>副業の探し方診断</h1><p class="lead">「副業、何から探せばいい？」に5問で答えます。使える時間・得意なこと・人と話すのが好きかで、5つの探し方に分かれます。</p><button class="btn" id="start">診断をはじめる</button>
  ${rec('cmp')}${rec('kinds30')}<div id="others"></div>`;
  document.getElementById('start').onclick = () => { ans = []; q(); };
  renderOthers(document.getElementById('others'), 'fukusagashi', 4);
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
  app.innerHTML = `<div class="card type"><div class="tag">あなたに合う探し方は…</div><div style="font-size:60px">${t.e}</div><div class="name">${t.n}</div></div>
  <div class="card"><p>${esc(t.d)}</p><p><b>最初の一歩：</b>${esc(t.first)}</p></div>
  <h2>まず読む記事</h2>${t.recs.map(rec).join('')}
  <a class="rec" href="../jikyu/"><span class="badge">NEW</span><b>⏱️ 副業の本当の時給計算</b><small>準備や移動の時間もふくめると、時給はいくら？</small></a>
  <div class="card" style="border:2px solid var(--acc);text-align:center;padding:18px 14px;margin:12px 0">
    <p style="font-weight:700;margin:0 0 6px">診断の結果が気になった方へ</p>
    <p style="font-size:14px;color:#555;margin:0 0 12px">ococナラで、あなたの探し方に合った副業の進め方を個別に相談できます</p>
    <a href="${LINKS.coconala}" target="_blank" rel="noopener" style="display:inline-block;padding:10px 22px;background:var(--acc);color:#fff;border-radius:9px;font-weight:700;text-decoration:none;font-size:15px">ococナラで相談を見る</a>
  </div>
  <button class="btn" id="share">結果をシェア</button><button class="btn sub" id="retry">もう一度やる</button><div id="others"></div>`;
  document.getElementById('retry').onclick = () => { history.replaceState(null, '', location.pathname); ans = []; q(); };
  document.getElementById('share').onclick = () => shareResult(`私に合う副業の探し方は「${t.n}」でした${t.e}\n#副業診断`, location.origin + location.pathname + '#r=' + k, { big: t.n, emoji: t.e, sub: 'あなたに合う副業の探し方' });
  renderOthers(document.getElementById('others'), 'fukusagashi', 4);
  scrollTo(0, 0);
}
function route() { const r = new URLSearchParams(location.hash.slice(1)).get('r'); r ? result(r) : showTop(); }
addEventListener('hashchange', route); route();
