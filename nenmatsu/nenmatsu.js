// 年末年始の過ごし方 猫タイプ診断：6問→6タイプ。結果は #r= で共有できる。
'use strict';
const T = {
  kotatsu: { n: 'こたつ寝正月猫', coat: 0, mood: 'sleep', tag: 'こたつから半径1mで三が日を終える', d: '一年がんばったあなたに必要なのは、何もしない時間。みかん・テレビ・うたた寝のループこそ最高のぜいたくです。ただし、こたつで寝落ちはほどほどに。', act: '箱根駅伝をこたつで見届ける' },
  kisei: { n: '帰省おもてなし猫', coat: 4, mood: 'happy', tag: '実家でかわいがられ、ごちそうを食べまくる', d: '帰る場所があること、待っている人がいることを大事にするタイプ。親戚の集まりでは自然と話の輪の中心に。帰りの荷物はおみやげでいっぱい。', act: '家族の写真を1枚とっておく' },
  hatsumode: { n: '初詣いちばん乗り猫', coat: 1, mood: 'idle', tag: '新しい年のスタートダッシュは誰にも負けない', d: '区切りを大切にする、計画上手なタイプ。初詣・初日の出・今年の目標、ぜんぶ元日に済ませたい。おみくじは大吉が出るまで…とは言わないけれど、気にはなる。', act: '今年やりたいことを3つだけ書く' },
  osouji: { n: '大掃除で本気出す猫', coat: 3, mood: 'angry', tag: '年末だけ、なぜか片付けの鬼になる', d: 'スイッチが入ると止まらないタイプ。換気扇もサッシも、気づけばピカピカ。きれいな部屋で迎える新年は格別です。終わったあとの達成感でお昼寝確定。', act: '引き出しを1つだけ空にしてみる' },
  hatsuuri: { n: '初売りハンター猫', coat: 2, mood: 'happy', tag: '福袋と初売りに燃える、狩りの達人', d: '情報収集と行動力のかたまり。どの店が何時に開くか、もう調べてあるはず。ただし勢いで買いすぎないよう、先に予算だけ決めておくのが吉。', act: '買う前に「本当に使う？」と1回きく' },
  maipace: { n: 'いつも通りマイペース猫', coat: 5, mood: 'idle', tag: '年末年始もふだんと同じ時間に起きて寝る', d: '行事に流されず、自分のリズムを守れるタイプ。人が多い所はさけて、のんびり散歩や読書。休み明けにいちばん元気なのは、きっとあなたです。', act: '人の少ない朝に散歩する' },
};
const QS = [
  ['12月31日の夜、どこにいる？', [['こたつの中', { kotatsu: 2 }], ['実家', { kisei: 2 }], ['初詣の行列', { hatsumode: 2 }], ['いつもの部屋で、いつも通り', { maipace: 2 }]]],
  ['年末の大掃除は？', [['本気でやる', { osouji: 2 }], ['見える所だけ', { maipace: 1, kisei: 1 }], ['しない（来年の自分にまかせる）', { kotatsu: 2 }], ['買い替えたくなる', { hatsuuri: 2 }]]],
  ['お正月にいちばん楽しみなのは？', [['ごちそう', { kisei: 2, kotatsu: 1 }], ['福袋・初売り', { hatsuuri: 2 }], ['初日の出・初詣', { hatsumode: 2 }], ['ひたすら寝ること', { kotatsu: 2 }]]],
  ['おみくじで凶が出たら？', [['もう一回ひく', { hatsuuri: 1, hatsumode: 1 }], ['結んで忘れる', { maipace: 2 }], ['ちょっと落ちこむ', { kisei: 1, kotatsu: 1 }], ['気合いで運を上げる', { osouji: 2 }]]],
  ['休み中の朝は？', [['いつもの時間に起きる', { maipace: 2, osouji: 1 }], ['昼まで寝る', { kotatsu: 2 }], ['早起きしてお出かけ', { hatsumode: 1, hatsuuri: 2 }], ['家族に起こされる', { kisei: 2 }]]],
  ['休み明け、どんな状態でいたい？', [['部屋も心もすっきり', { osouji: 2 }], ['目標が決まっている', { hatsumode: 2 }], ['しっかり休めた', { kotatsu: 1, maipace: 1 }], ['いい買い物ができた', { hatsuuri: 1, kisei: 1 }]]],
];
const app = document.getElementById('app');
let ans = [];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const catCanvas = (k) => { const c = document.createElement('canvas'); c.className = 'cat'; c.width = 360; c.height = 240; drawCat(c.getContext('2d'), 180, 225, 250, 150, COATS[T[k].coat], T[k].mood); return c; };
function showTop() {
  app.innerHTML = `<h1>🎍 年末年始の過ごし方<br>猫タイプ診断</h1><p class="lead">年末年始、あなたはどんな猫になる？ 6問で分かります。全部で6タイプ。</p><button class="btn" id="start">診断をはじめる</button><div id="others"></div>`;
  document.getElementById('start').onclick = () => { ans = []; q(); };
  renderOthers(document.getElementById('others'), 'nenmatsu', 4);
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
  app.innerHTML = `<div class="card type"><div class="tag">年末年始のあなたは…</div><div id="cv"></div><div class="name">${t.n}</div><div class="tag">${esc(t.tag)}</div></div>
  <div class="card"><p>${esc(t.d)}</p><p><b>このお休みのおすすめ：</b>${esc(t.act)}</p></div>
  <button class="btn" id="share">結果をシェア</button><button class="btn sub" id="retry">もう一度やる</button>
  <a class="rec" href="../mikuji/"><span class="badge">NEW</span><b>⛩️ 猫みくじ 2027</b><small>今日の運勢を猫が教えてくれます</small></a>
  <a class="rec" href="${LINKS.ytNeko}" target="_blank" rel="noopener"><span class="badge yt">YouTube</span><b>猫の動画チャンネル</b><small>猫タワー・猫ビー玉レースなど</small></a><div id="others"></div>`;
  document.getElementById('cv').append(catCanvas(k));
  document.getElementById('retry').onclick = () => { history.replaceState(null, '', location.pathname); ans = []; q(); };
  document.getElementById('share').onclick = () => shareResult(`私の年末年始は「${t.n}」でした🎍🐱\n${t.tag}\n#年末年始診断`, location.origin + location.pathname + '#r=' + k, { big: t.n, sub: t.tag });
  renderOthers(document.getElementById('others'), 'nenmatsu', 4);
  scrollTo(0, 0);
}
function route() { const r = new URLSearchParams(location.hash.slice(1)).get('r'); r ? result(r) : showTop(); }
addEventListener('hashchange', route); route();
