// 副業の本当の時給計算：入れた数字だけで計算（送信なし）。準備・やりとり・やり直しの時間と経費をふくめた時給と、目標金額に必要な時間。
'use strict';
const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rec = (k) => BLOG[k] ? `<a class="rec" href="${BLOG[k].u}" target="_blank" rel="noopener"><span class="badge">ブログ</span><b>${esc(BLOG[k].t)}</b></a>` : '';
const F = [['pay', 'もらった金額（円）', '手数料を引かれる前の金額', 3000], ['fee', '手数料（%）', 'サイトに引かれる割合。なければ0', 20], ['cost', '経費（円）', '交通費・道具・有料ツールなど', 0], ['work', '作業した時間（分）', '', 120], ['prep', '準備・調べもの（分）', '案件さがし・応募・勉強', 30], ['talk', 'やりとり（分）', 'メッセージ・打ち合わせ', 20], ['redo', 'やり直し・修正（分）', '', 15], ['goal', '目標の金額（円・1か月）', '計算用。約束ではありません', 30000]];
const saved = JSON.parse(localStorage.getItem('jikyu') || '{}');
const v = (id) => Math.max(0, +document.getElementById(id).value || 0);
const yen = (n) => Math.round(n).toLocaleString('ja-JP') + '円';
const hm = (m) => (m >= 60 ? `${Math.floor(m / 60)}時間` : '') + (Math.round(m % 60) ? `${Math.round(m % 60)}分` : m >= 60 ? '' : '0分');
function view() {
  app.innerHTML = `<h1>⏱️ 副業の本当の時給計算</h1><p class="lead">「作業時間だけ」で時給を出すと、高く見えがち。<b>準備・やりとり・やり直し</b>の時間と、手数料・経費までふくめた本当の時給を出します。</p>
  <div class="card">${F.map(([id, l, s, d]) => `${id === 'work' ? '<div class="row">' : ''}${id === 'goal' ? '</div>' : ''}<div><label for="${id}">${l}${s ? `<br><small>${s}</small>` : ''}</label><input type="number" inputmode="numeric" id="${id}" value="${saved[id] ?? d}" min="0"></div>`).join('')}</div>
  <div class="card" id="out"></div>
  <h2>時給で見ると分かること（ブログ）</h2>${rec('poi2')}${rec('jikan')}${rec('tanka')}${rec('crowd')}
  <a class="rec" href="../fukusagashi/"><span class="badge">NEW</span><b>🔎 あなたに合う副業の探し方診断</b><small>5問で、探し方と最初に読む記事が分かります</small></a>
  <button class="btn sub" id="share">この計算ツールをシェア</button><div id="others"></div>`;
  app.querySelectorAll('input').forEach((el) => (el.oninput = calc));
  document.getElementById('share').onclick = () => shareResult('準備ややり直しの時間までふくめて、副業の「本当の時給」を計算できるツール⏱️\n#副業', location.origin + location.pathname);
  renderOthers(document.getElementById('others'), 'jikyu', 4);
  calc();
}
function calc() {
  const o = Object.fromEntries(F.map(([id]) => [id, v(id)])); localStorage.setItem('jikyu', JSON.stringify(o));
  const net = o.pay * (1 - Math.min(100, o.fee) / 100) - o.cost, all = o.work + o.prep + o.talk + o.redo;
  const out = document.getElementById('out');
  if (!o.work || !o.pay) { out.innerHTML = '<p>金額と作業時間を入れてください。</p>'; return; }
  const look = o.pay / (o.work / 60), real = all ? net / (all / 60) : 0, drop = look > 0 ? Math.round((1 - real / look) * 100) : 0;
  const per = net > 0 ? o.goal / net : 0, need = per * all;
  out.innerHTML = `<div class="tag" style="text-align:center">本当の時給</div><div class="big">${real > 0 ? yen(real) : '赤字'}</div>
  <div class="cmp"><span>作業時間だけで見た時給</span><b>${yen(look)}</b></div>
  <div class="cmp"><span>手もとに残る金額</span><b>${yen(net)}</b></div>
  <div class="cmp"><span>ぜんぶの時間</span><b>${hm(all)}</b></div>
  ${drop > 0 ? `<p>見かけより <b>${drop}%</b> 下がっています。いちばん時間を使っているのは「${[['準備・調べもの', o.prep], ['やりとり', o.talk], ['やり直し', o.redo]].sort((a, b) => b[1] - a[1])[0][0]}」。ここを減らせると時給が上がります。</p>` : ''}
  ${o.goal && net > 0 ? `<p>同じやり方で目標の ${yen(o.goal)} にするには、<b>${Math.ceil(per)}回</b>・合計 <b>${hm(need)}</b>（平日20日なら1日 <b>${hm(need / 20)}</b>）かかる計算です。</p>` : ''}`;
}
view();
