// あなたの仕事、AIに任せられる度チェック：ふだんの作業を選ぶ → AIに手伝わせやすい作業の割合と、明日から試せる使い方。
// 「奪われる」ではなく「任せて楽になる」に寄せる。紹介先は実際に出している note・ココナラ・YouTube。
'use strict';
// [作業, AIに手伝わせやすさ(0〜1), 明日から試せること]
const TASKS = [
  ['メールや連絡の文面を書く', 0.8, '用件を箇条書きで渡して「ていねいな文面にして」と頼む。送る前に自分で読む'],
  ['会議のメモ・議事録をまとめる', 0.8, 'メモをそのまま貼って「決まったこと・宿題・期限」に分けてもらう'],
  ['資料・企画書をつくる', 0.6, '最初の骨組み（見出し）だけ作らせて、中身は自分の言葉で埋める'],
  ['Excel・スプレッドシートで集計する', 0.6, '「この表で◯◯を出す式を教えて」と聞く。マクロ・GASは小さく試す'],
  ['表から表へ転記・コピペする', 0.7, '同じ作業を毎週しているなら、自動化（Power Automate・GAS）の候補'],
  ['調べものをする', 0.5, 'AIで下調べ→大事な所は公式サイトで確かめる、の二段で'],
  ['文章の誤字・言い回しをチェックする', 0.8, '「誤字と、わかりにくい所だけ指摘して」と頼む（全部書き直させない）'],
  ['マニュアル・手順書をつくる', 0.7, '作業を口で説明して録音→文字にして、手順書の形に整えてもらう'],
  ['お客さん・人と話す、接客する', 0.15, '話す前の準備（想定問答）と、あとのお礼文だけAIに手伝わせる'],
  ['体を動かす作業・現場の仕事', 0.05, '報告書や日報の文面だけAIに手伝わせる'],
  ['人に相談される・部下を見る', 0.15, '面談メモの整理や、伝え方の下書きに使う'],
  ['最終的に判断・承認する', 0.1, '判断材料の整理（よい点・心配な点の表）を作らせる。決めるのは人'],
];
const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let on = new Set();
function showTop() {
  app.innerHTML = `<h1>あなたの仕事、<br>AIに任せられる度チェック</h1><p class="lead">ふだんの仕事で<b>よくやっている作業</b>を、いくつでも選んでください（1分）。</p>
  <div id="tasks">${TASKS.map((t, i) => `<button class="task ${on.has(i) ? 'on' : ''}" data-i="${i}"><span class="ck">${on.has(i) ? '✓' : ''}</span>${esc(t[0])}</button>`).join('')}</div>
  <button class="btn" id="go">結果を見る</button><div id="others"></div>`;
  app.querySelectorAll('.task').forEach((b) => (b.onclick = () => { const i = +b.dataset.i; on.has(i) ? on.delete(i) : on.add(i); b.classList.toggle('on'); b.querySelector('.ck').textContent = on.has(i) ? '✓' : ''; }));
  document.getElementById('go').onclick = () => { if (!on.size) return toastMsg('1つ以上えらんでね'); FX.suspense(() => (location.hash = 'r=' + [...on].join('.')), '集計中'); };
  renderOthers(document.getElementById('others'), 'aishigoto', 4);
}
function result(sel) {
  const picked = sel.filter((i) => TASKS[i]); if (!picked.length) return showTop();
  const pct = Math.round(picked.reduce((a, i) => a + TASKS[i][1], 0) / picked.length * 100);
  const lv = pct >= 60 ? ['AIに任せ上手になれるタイプ', 'ふだんの作業の多くが、AIに下書きや整理を任せやすい種類です。使い方を覚えると、毎日の時間がいちばん変わりやすいタイプ。'] : pct >= 35 ? ['半分AI・半分人タイプ', 'AIに任せやすい作業と、人がやるべき作業がまざっています。任せやすい所だけAIに回すと、人にしかできない仕事に時間を使えます。'] : ['人の力が主役タイプ', '人と話す・体を動かす・決める仕事が中心で、AIに置きかわりにくいタイプ。報告書や連絡文など「まわりの作業」だけAIに手伝わせるのがおすすめ。'];
  const tips = picked.sort((a, b) => TASKS[b][1] - TASKS[a][1]).slice(0, 4);
  app.innerHTML = `<div class="card" style="text-align:center"><div class="tag">AIに手伝わせやすい作業の割合</div><div class="big">${pct}%</div><div class="name" style="font-size:20px;color:var(--acc);font-weight:900">${lv[0]}</div></div>
  <div class="card"><p>${lv[1]}</p><h2>明日から試せること</h2>${tips.map((i) => `<div class="tip"><b>${esc(TASKS[i][0])}</b>${esc(TASKS[i][2])}</div>`).join('')}</div>
  <h2>くわしい使い方</h2>
  <a class="rec" href="https://note.com/light_tern636/n/n9ec6827b3d1b" target="_blank" rel="noopener"><span class="badge pay">note 980円</span><b>Copilotを200人の会社員に広めた担当者のFAQ集：社内で一番よく聞かれる9問と、私の実際の答え</b></a>
  <a class="rec" href="https://note.com/light_tern636/n/n10e8f3f9f62b" target="_blank" rel="noopener"><span class="badge pay">note 100円</span><b>【点検は3か所】Power Automate × Excel 転記フローが動かない時の手順</b></a>
  <a class="rec" href="https://coconala.com/services/4209036" target="_blank" rel="noopener"><span class="badge cc">ココナラ</span><b>ChatGPTとCopilotを60分で教えます</b></a>
  <a class="rec" href="${LINKS.ytMain}" target="_blank" rel="noopener"><span class="badge yt">YouTube</span><b>AIに副業を任せてみた記録（動画）</b><small>任せてうまくいったこと・事故ったことをそのまま</small></a>
  <div class="card" style="border:2px solid var(--acc);text-align:center;padding:18px 14px;margin:12px 0">
    <p style="font-weight:700;margin:0 0 6px">診断の結果が気になった方へ</p>
    <p style="font-size:14px;color:#555;margin:0 0 12px">ococナラで、AIの使い方を個別に相談できます</p>
    <a href="https://coconala.com/services/4209036" target="_blank" rel="noopener" style="display:inline-block;padding:10px 22px;background:var(--acc);color:#fff;border-radius:9px;font-weight:700;text-decoration:none;font-size:15px">ococナラで相談を見る</a>
  </div>
  <button class="btn" id="share">結果をシェア</button><button class="btn sub" id="retry">選び直す</button><div id="others"></div>`;
  document.getElementById('retry').onclick = () => { on = new Set(picked); history.replaceState(null, '', location.pathname); showTop(); };
  document.getElementById('share').onclick = () => shareResult(`私の仕事、AIに任せられる度は${pct}%でした🤖（${lv[0]}）\n#AI活用`, location.origin + location.pathname, { big: `${pct}%`, sub: `AIに任せられる度：${lv[0]}` });
  renderOthers(document.getElementById('others'), 'aishigoto', 4);
  scrollTo(0, 0);
}
function route() { const r = new URLSearchParams(location.hash.slice(1)).get('r'); r ? result(r.split('.').map(Number)) : showTop(); }
addEventListener('hashchange', route); route();
