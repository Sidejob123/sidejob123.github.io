// 歴代勝ち馬 どっちが速い？：同じレースの勝ち馬2頭の勝ちタイム（netkeibaの記録）を比べる10問。答えのあと、夢の対決でその2頭を走らせられる。
'use strict';
const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TITLES = [[10, '競馬博士'], [8, '記録マニア'], [6, 'なかなかの通'], [4, 'ふつうのファン'], [0, 'これから覚える人']];
let R, Q = [], i = 0, score = 0;
function make() {
  const keys = Object.keys(R); Q = []; const used = new Set();
  while (Q.length < 10) {
    const k = keys[Math.floor(Math.random() * keys.length)], rows = R[k].rows;
    const a = rows[Math.floor(Math.random() * rows.length)], b = rows[Math.floor(Math.random() * rows.length)];
    const id = k + [a.year, b.year].sort().join('-');
    if (a.year === b.year || a.time === b.time || used.has(id)) continue; used.add(id);
    Q.push({ k, a, b });
  }
}
function showTop() {
  app.innerHTML = `<h1>🏇 歴代勝ち馬<br>どっちが速い？クイズ</h1><p class="lead">同じレースを勝った2頭。<b>勝ちタイムが速かったのはどっち？</b> 実際の記録で10問。有馬記念・日本ダービー・ジャパンカップ・天皇賞（秋）・皐月賞から出ます。</p>
  <button class="btn" id="start">クイズをはじめる</button><div id="others"></div>`;
  document.getElementById('start').onclick = () => { make(); i = 0; score = 0; q(); };
  renderOthers(document.getElementById('others'), 'keibaquiz', 4);
}
function card(h, cls, show) { return `<button class="h ${cls}" data-y="${h.year}"><small>${h.year}年</small><b>${esc(h.winner)}</b><small>馬場：${esc(h.going ?? '')}</small>${show ? `<span class="tm">${esc(h.timeStr)}</span>` : ''}</button>`; }
function q(pickY) {
  const { k, a, b } = Q[i], race = R[k], ans = pickY !== undefined, fast = a.time < b.time ? a : b;
  if (ans && pickY === fast.year) score++;
  app.innerHTML = `<div class="bar"><i style="width:${((i + (ans ? 1 : 0)) / Q.length) * 100}%"></i></div>
  <div class="card"><div class="qno">第${i + 1}問 / ${Q.length}　正解 ${score}</div>
  <p class="race">${esc(race.name)}<small>${esc(race.course)} ${esc(race.surface)}${race.dist}m</small></p>
  <p style="text-align:center;font-weight:bold">勝ちタイムが速かったのは？</p>
  <div class="vs">${[a, b].map((h) => card(h, ans ? (h === fast ? 'win' : 'lose') + (h.year === pickY ? ' mine' : '') : '', ans)).join('')}</div>
  ${ans ? `<p style="text-align:center;font-size:18px;font-weight:900;color:${pickY === fast.year ? '#2b8a3e' : '#e03131'}">${pickY === fast.year ? '⭕ 正解！' : '❌ ざんねん'}　差は${Math.abs(a.time - b.time).toFixed(1)}秒</p>
  <a class="btn sub" href="../keiba/#/duel?r=${k}&a=${a.year}&b=${b.year}&run=1">▶ この2頭を同じレースで走らせてみる</a>
  <button class="btn" id="next">${i + 1 < Q.length ? '次の問題へ' : '結果を見る'}</button>` : ''}</div>`;
  if (!ans) app.querySelectorAll('.h').forEach((el) => (el.onclick = () => q(+el.dataset.y)));
  else document.getElementById('next').onclick = () => { i++; i < Q.length ? q() : done(); };
  scrollTo(0, 0);
}
function done() {
  const t = TITLES.find(([n]) => score >= n)[1];
  app.innerHTML = `<div class="card type"><div class="tag">結果</div><div class="name" style="font-size:44px">${score} / 10</div><div class="tag">称号：${t}</div></div>
  <button class="btn" id="share">結果をシェア</button><button class="btn sub" id="retry">もう一度（問題は毎回かわります）</button>
  <a class="rec" href="../keiba/"><b>🏇 AIが1000回走らせた競馬</b><small>今週のレースのAIシミュレーションと、あなたの予想 vs AI（バーチャル）</small></a>
  <a class="rec" href="${LINKS.noteKeiba}" target="_blank" rel="noopener"><span class="badge">note</span><b>GIの日の1000回シミュレーション全頭レポート</b><small>勝った回数・3着以内の回数・脚質の分かれ方</small></a>
  <a class="rec" href="${LINKS.ytKeiba}" target="_blank" rel="noopener"><span class="badge yt">YouTube</span><b>競馬の動画（歴代勝ち馬トーナメント・夢の対決）</b></a><div id="others"></div>`;
  document.getElementById('retry').onclick = () => { make(); i = 0; score = 0; q(); };
  document.getElementById('share').onclick = () => shareResult(`歴代勝ち馬「どっちが速い？」クイズ、${score}/10でした🏇（${t}）\n#競馬クイズ`, undefined, { big: `${score} / 10問`, sub: '称号：' + t });
  renderOthers(document.getElementById('others'), 'keibaquiz', 4);
}
fetch('../keiba/data/ghost.json').then((r) => r.json()).then((j) => { R = j.races; showTop(); }).catch(() => (app.innerHTML = '<p>読み込めませんでした。時間をおいて開き直してください。</p>'));
