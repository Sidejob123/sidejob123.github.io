// 仕入れの利益計算と値段ノート：入れた数字だけで計算（送信なし・記録は端末の中だけ）。
'use strict';
const app = document.getElementById('app'), $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const yen = (n) => (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString('ja-JP') + '円';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
// 送料の目安 [名前, メルカリ, Yahoo!フリマ, ラクマ]（税込・箱や封筒の代金は別）
const SHIP = [['ネコポス（厚さ3cmまで）', 210, 210, 200], ['ゆうパケット', 230, 215, 200], ['宅急便コンパクト（専用箱は別）', 450, 500, 430], ['60サイズ', 750, 750, 650], ['80サイズ', 850, 880, 750], ['100サイズ', 1050, 1080, 1050], ['120サイズ', 1200, 1230, 1200], ['140サイズ', 1450, 1430, 1400], ['160サイズ', 1700, 1730, 1500], ['自分で入れる', 0, 0, 0]];
const SITES = [['メルカリ', 'f0', 10], ['Yahoo!フリマ', 'f1', 5], ['ラクマ', 'f2', 10]];
const D = { name: '', buy: 1500, bship: 0, back: 0, s1: '', s2: '', s3: '', s4: '', s5: '', sell: 3500, ship: 0, own: 0, pack: 50, f0: 10, f1: 5, f2: 10 };
let st = { ...D, ...load('shiire', {}) };
const N = (k) => Math.max(0, +st[k] || 0);
const num = (id, l, s = '') => `<div><label for="${id}">${l}${s ? `<br><small>${s}</small>` : ''}</label><input type="number" inputmode="numeric" min="0" id="${id}" value="${esc(st[id])}"></div>`;
const cost = () => N('buy') * (1 - Math.min(100, N('back')) / 100) + N('bship');
const shipOf = (i) => (+st.ship === SHIP.length - 1 ? N('own') : SHIP[+st.ship][i + 1]);
const profit = (sell, i) => sell - Math.floor(sell * Math.min(100, N(SITES[i][1])) / 100) - shipOf(i) - N('pack') - cost();
const even = (i) => Math.ceil((shipOf(i) + N('pack') + cost()) / (1 - Math.min(99, N(SITES[i][1])) / 100));
const sold = () => ['s1', 's2', 's3', 's4', 's5'].map(N).filter(Boolean).sort((a, b) => a - b);
const mid = (a) => (a.length % 2 ? a[a.length >> 1] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);

function view() {
  app.innerHTML = `<h1>📦 仕入れの利益計算</h1><p class="lead">「3,500円で売れるなら1,500円で買えば2,000円のもうけ」……ではありません。<b>手数料・送料・箱代</b>を引いて、いくら残るかを<b>買う前に</b>出します。</p>
  <div class="card"><h2>① いくらで買う？</h2><label for="name">品物の名前<br><small>ノートに残すとき用（なくても計算できます）</small></label><input type="text" id="name" value="${esc(st.name)}" maxlength="40" placeholder="例：○○のフィギュア">
  <div class="row">${num('buy', '買う値段（円）')}${num('bship', '買うときの送料（円）')}</div>${num('back', '戻ってくるポイント（%）', '使い道があるときだけ入れてください')}</div>
  <div class="card"><h2>② いくらで売れている？</h2><p>フリマで「売り切れ」にしぼって、<b>実際に売れた値段</b>を3〜5個入れてください。出品中の値段は、まだ売れていない希望の値段です。</p>
  <div class="row5">${[1, 2, 3, 4, 5].map((i) => `<input type="number" inputmode="numeric" min="0" id="s${i}" value="${esc(st['s' + i])}" placeholder="${i}個目" aria-label="売れた値段${i}個目">`).join('')}</div><div id="mid"></div>${num('sell', '売る値段（円）')}</div>
  <div class="card"><h2>③ 送り方</h2><label for="ship">大きさ</label><select id="ship">${SHIP.map((s, i) => `<option value="${i}" ${+st.ship === i ? 'selected' : ''}>${s[0]}</option>`).join('')}</select><div id="ownw">${num('own', '送料（円）')}</div>${num('pack', '箱・封筒・緩衝材（円）')}
  <details><summary>手数料の割合を変える</summary><div class="row3">${SITES.map((s) => num(s[1], s[0] + '（%）')).join('')}</div><p class="sm">ラクマは前の月の売れ方で4.5〜10%に変わるとされています。</p></details></div>
  <div class="card out" id="out"></div>
  <button class="btn" id="keep">📒 この品をノートに残す</button>
  <h2>📒 仕入れノート</h2><div id="note"></div>
  <h2>買う前の確認</h2><div class="card chk">${['売れた値段を3個以上見た（出品中の値段ではない）', '同じ物が何個も売れ残っていない', 'チケットは定価より高く売ると違法になる場合がある', '中古品を仕入れて売り続けるなら、古物商の許可が必要', '本物か、買った店や記録で説明できる', '売る場所の「出品してはいけない物」を見た', '売れ残っても困らない金額にした'].map((t, i) => `<label><input type="checkbox" data-c="${i}"> ${t}</label>`).join('')}</div>
  <a class="rec" href="../nedan/"><span class="badge">NEW</span><b>🗾 同じ物でも街でこんなに値段がちがう</b><small>政府の調査から、81の街の値段をくらべます</small></a>
  <a class="rec" href="../jikyu/"><b>💴 副業の本当の時給計算</b><small>探す・撮る・送る時間も入れると、時給はいくら？</small></a>
  <button class="btn sub" id="share">この計算ツールをシェア</button><div id="others"></div>`;
  app.querySelectorAll('.card input:not([type=checkbox]), select').forEach((el) => (el.oninput = () => { st[el.id] = el.value; if (/^s[1-5]$/.test(el.id)) { const a = sold(); if (a.length) { st.sell = Math.round(mid(a)); $('sell').value = st.sell; } } calc(); }));
  $('keep').onclick = keep; $('share').onclick = () => shareResult('買う前に「手数料と送料を引いていくら残るか」が分かる計算ツール📦\n#せどり #フリマ', location.origin + location.pathname);
  renderOthers($('others'), 'shiire', 4); calc(); notes();
}
function calc() {
  save('shiire', st); $('ownw').style.display = +st.ship === SHIP.length - 1 ? '' : 'none';
  const a = sold(); $('mid').innerHTML = a.length ? `<p>売れた値段の<b>真ん中は ${yen(mid(a))}</b>（${yen(a[0])}〜${yen(a.at(-1))}・${a.length}個）${a.length < 3 ? '<br><span class="sm">3個以上あると、たまたまの値段にだまされにくくなります。</span>' : ''}</p>` : '';
  const sell = N('sell'), out = $('out'); if (!sell) { out.innerHTML = '<p>売る値段を入れてください。</p>'; return; }
  const P = SITES.map((s, i) => profit(sell, i)), top = P.indexOf(Math.max(...P)), look = sell - N('buy');
  out.innerHTML = `<div class="tag" style="text-align:center">手もとに残る金額（いちばん多い所）</div><div class="big ${P[top] < 0 ? 'neg' : ''}">${yen(P[top])}</div><p style="text-align:center">${SITES[top][0]}で売れた場合・売値の ${Math.round(P[top] / sell * 100)}%<br><small>「売値−買値」だけだと ${yen(look)} に見えます</small></p>
  <table><tr><th></th>${SITES.map((s) => `<th>${s[0]}</th>`).join('')}</tr>
  <tr><td>手数料</td>${SITES.map((s) => `<td>−${yen(Math.floor(sell * N(s[1]) / 100))}</td>`).join('')}</tr>
  <tr><td>送料</td>${SITES.map((s, i) => `<td>−${yen(shipOf(i))}</td>`).join('')}</tr>
  <tr class="t"><td>残る</td>${P.map((p) => `<td class="${p < 0 ? 'neg' : ''}">${yen(p)}</td>`).join('')}</tr>
  <tr><td>赤字の境目</td>${SITES.map((s, i) => `<td>${yen(even(i))}</td>`).join('')}</tr></table>
  <h3>値下げしたら、いくら残る？</h3><div class="bars">${[0, 5, 10, 15, 20, 30].map((d) => { const v = profit(Math.round(sell * (1 - d / 100)), top), w = Math.min(100, Math.abs(v) / Math.max(1, Math.abs(P[top])) * 100); return `<div><span>${d ? d + '%引き' : 'そのまま'}</span><i class="${v < 0 ? 'n' : ''}" style="width:${w * 0.4}%"></i><b class="${v < 0 ? 'neg' : ''}">${yen(v)}</b></div>`; }).join('')}</div>
  <p class="msg">${P[top] < 0 ? '今の値段だと、売れても赤字になる計算です。' : profit(sell * 0.9, top) < 0 ? '10%の値下げで赤字になります。値下げ交渉が来ると苦しい品です。' : profit(sell * 0.8, top) < 0 ? '10%の値下げまでは残りますが、20%引くと赤字になります。' : '20%値下げしても、手もとに残る計算です。'}</p>`;
}
function keep() {
  const L = load('shiire-note', []), sell = N('sell'); if (!sell) return; const P = SITES.map((s, i) => profit(sell, i)), t = P.indexOf(Math.max(...P));
  L.unshift({ id: Date.now(), d: new Date().toLocaleDateString('ja-JP'), name: st.name || '名前なし', cost: Math.round(cost()), sell, site: SITES[t][0], p: Math.round(P[t]), s: 0, real: null }); save('shiire-note', L.slice(0, 200)); notes(); $('note').scrollIntoView({ behavior: 'smooth' });
}
const ST = ['検討中', '買った', '売れた'];
function notes() {
  const L = load('shiire-note', []), el = $('note'); if (!L.length) { el.innerHTML = '<p class="card">まだありません。「この品をノートに残す」を押すと、ここに並びます。<b>予想と、実際に残った金額の差</b>を残していくと、自分の見る目が分かります。</p>'; return; }
  const got = L.filter((x) => x.s === 1), done = L.filter((x) => x.s === 2 && x.real !== null);
  el.innerHTML = `<div class="card sum"><div><small>手もとの在庫</small><b>${got.length}個・${yen(got.reduce((a, x) => a + x.cost, 0))}</b></div><div><small>売れた品の残り合計</small><b>${yen(done.reduce((a, x) => a + x.real, 0))}</b></div><div><small>予想との差</small><b>${done.length ? yen(done.reduce((a, x) => a + x.real - x.p, 0)) : '—'}</b></div></div>` +
    L.map((x) => `<div class="card it" data-i="${x.id}"><div class="ih"><b>${esc(x.name)}</b><small>${esc(x.d)}</small></div><div>買値など ${yen(x.cost)} → 売値 ${yen(x.sell)}（${esc(x.site)}）<br>予想で残る <b class="${x.p < 0 ? 'neg' : ''}">${yen(x.p)}</b>${x.real !== null ? `　実際 <b class="${x.real < 0 ? 'neg' : ''}">${yen(x.real)}</b>` : ''}</div><div class="ib">${ST.map((s, i) => `<button data-s="${i}" class="${x.s === i ? 'on' : ''}">${s}</button>`).join('')}<button data-del="1" aria-label="${esc(x.name)}を消す">消す</button></div>${x.s === 2 ? `<div class="ir"><input type="number" inputmode="numeric" placeholder="実際に残った金額（円）" value="${x.real ?? ''}" aria-label="実際に残った金額"><button data-ok="1">残す</button></div>` : ''}</div>`).join('') + '<button class="btn sub" id="csv">表計算ソフト用に保存（CSV）</button>';
  el.querySelectorAll('.it').forEach((c) => {
    const id = +c.dataset.i, up = (f) => { const M = load('shiire-note', []), x = M.find((y) => y.id === id); f(x, M); save('shiire-note', M); notes(); };
    c.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => up((x) => { x.s = +b.dataset.s; if (x.s !== 2) x.real = null; })));
    c.querySelector('[data-del]').onclick = (e) => { const b = e.target; if (b.dataset.y) up((x, M) => M.splice(M.indexOf(x), 1)); else { b.dataset.y = 1; b.textContent = '本当に消す'; } };
    const ok = c.querySelector('[data-ok]'); if (ok) ok.onclick = () => { const v = c.querySelector('.ir input').value; if (v !== '') up((x) => { x.real = +v; }); };
  });
  $('csv').onclick = () => { const q = (s) => `"${String(s).replace(/"/g, '""').replace(/^([=+@-])/, "'$1")}"`; const t = '\ufeff日付,品物,かかった金額,売値,売る所,予想,状態,実際\n' + L.map((x) => [x.d, x.name, x.cost, x.sell, x.site, x.p, ST[x.s], x.real ?? ''].map((v) => (typeof v === 'number' ? v : q(v))).join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = 'shiire-note.csv'; a.click(); };
}
view();
