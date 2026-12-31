// 街ごとの値段くらべ：小売物価統計調査（総務省）の公表値を加工して表示。data.js の NEDAN を使う。
'use strict';
const app = document.getElementById('app'), $ = (id) => document.getElementById(id), { C, I, V, month } = NEDAN;
const yen = (n) => Math.round(n).toLocaleString('ja-JP') + '円', esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const med = (a) => { a = a.filter(Boolean).sort((x, y) => x - y); return a[a.length >> 1]; };
I.forEach((x) => { x.m = med(x.p); const v = x.p.filter(Boolean); x.lo = Math.min(...v); x.hi = Math.max(...v); x.r = x.hi / x.lo; });
let city = Math.max(0, C.indexOf(localStorage.getItem('nedan-city') ?? '東京都区部')), other = Math.max(0, C.indexOf('大阪市')), item = Math.max(0, I.findIndex((x) => /ラーメン/.test(x.n) && x.r > 1.2)), tab = location.hash.slice(1) || 'item';
const TABS = [['item', '品物で見る'], ['city', '街で見る'], ['quiz', 'クイズ'], ['yasai', '野菜の買いどき']];
const opt = (a, s) => a.map((x, i) => `<option value="${i}" ${i === s ? 'selected' : ''}>${esc(x)}</option>`).join('');
function view() {
  app.innerHTML = `<h1>🗾 同じ物でも、街でこんなに値段がちがう</h1><p class="lead">総務省が全国${C.length}の街で調べた、<b>${I.length}品目の実際の値段</b>（${month}）。</p><nav class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</nav><div id="b"></div>
  <a class="rec" href="../shiire/"><span class="badge">NEW</span><b>📦 仕入れの利益計算</b><small>手数料と送料を引いて、いくら残るか</small></a><button class="btn sub" id="share">このアプリをシェア</button><div id="others"></div>`;
  app.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { tab = b.dataset.t; history.replaceState(null, '', '#' + tab); view(); }));
  $('share').onclick = () => shareResult('同じ物でも街でこんなに値段がちがう🗾 自分の街は高い？安い？\n#物価', location.origin + location.pathname);
  renderOthers($('others'), 'nedan', 4);
  ({ item: vItem, city: vCity, quiz: vQuiz, yasai: vYasai }[tab] || vItem)();
}
function vItem() {
  $('b').innerHTML = `<div class="card"><label for="q">品物をさがす</label><input type="text" id="q" placeholder="例：豆腐、家賃、すし"><select id="it" aria-label="品物">${opt(I.map((x) => x.n), item)}</select><label for="mc">あなたの街</label><select id="mc">${opt(C, city)}</select></div><div class="card" id="o"></div>
  <h2>差が大きい品物</h2><div class="chips">${I.map((x, i) => [x.r, i]).sort((a, b) => b[0] - a[0]).slice(0, 14).map(([r, i]) => `<button class="chip" data-i="${i}">${esc(I[i].n.replace(/\(.*/, ''))} <b>${r.toFixed(1)}倍</b></button>`).join('')}</div>`;
  $('q').oninput = () => { const q = $('q').value.trim(), h = I.map((x, i) => [x, i]).filter(([x]) => x.n.includes(q)); $('it').innerHTML = h.map(([x, i]) => `<option value="${i}">${esc(x.n)}</option>`).join('') || '<option value="">見つかりません</option>'; if (h.length) { item = h[0][1]; draw(); } };
  $('it').onchange = () => { if ($('it').value !== '') { item = +$('it').value; draw(); } };
  $('mc').onchange = () => { city = +$('mc').value; localStorage.setItem('nedan-city', C[city]); draw(); };
  app.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { item = +b.dataset.i; $('q').value = ''; $('it').innerHTML = opt(I.map((x) => x.n), item); draw(); scrollTo({ top: 0, behavior: 'smooth' }); }));
  draw();
}
function draw() {
  const x = I[item], L = x.p.map((p, i) => [p, i]).filter(([p]) => p).sort((a, b) => a[0] - b[0]), me = L.findIndex(([, i]) => i === city), n = L.length;
  const at = (k) => [...L[k], k], show = [0, 1, 2, 3, 4].map(at);
  if (me >= 5 && me < n - 5) show.push(null, at(me));
  show.push(null, ...[5, 4, 3, 2, 1].map((k) => at(n - k)));
  $('o').innerHTML = `<h3>${esc(x.n)}<small>（${esc(x.u)}）</small></h3><div class="big">${x.r.toFixed(1)}倍の差</div><p style="text-align:center">全国の真ん中は <b>${yen(x.m)}</b>${me >= 0 ? `<br>${C[city]}は <b>${yen(L[me][0])}</b>（安い方から ${me + 1}番目／${n}）` : `<br>${C[city]}は、この品物を調べていません`}</p><div class="bars">${show.map((e) => (e ? `<div class="${e[1] === city ? 'me' : ''}"><span>${e[2] + 1}. ${C[e[1]]}</span><i style="width:${Math.max(2, e[0] / x.hi * 38)}%"></i><b>${yen(e[0])}</b></div>` : '<div class="dot">⋮</div>')).join('')}</div><p class="sm">店や商品の種類は、街によって同じでない場合があります。1か月分の調査です。</p>`;
}
function vCity() {
  $('b').innerHTML = `<div class="card"><div class="row"><div><label for="c1">街A</label><select id="c1">${opt(C, city)}</select></div><div><label for="c2">くらべる街B</label><select id="c2">${opt(C, other)}</select></div></div></div><div id="o2"></div>`;
  const go = () => {
    if (city === other) { $('o2').innerHTML = '<p class="card">ちがう街を選んでください。</p>'; return; }
    const B = I.map((x) => ({ x, a: x.p[city], b: x.p[other] })).filter((e) => e.a && e.b), aw = B.filter((e) => e.a < e.b).length, bw = B.filter((e) => e.a > e.b).length;
    const d = B.map((e) => ({ ...e, r: e.a / e.b })).sort((p, q) => p.r - q.r), z = I.map((x) => ({ x, r: x.p[city] / x.m })).filter((e) => e.r > 0).sort((p, q) => p.r - q.r);
    const row = (e) => `<div class="cmp"><span>${esc(e.x.n)}</span><b>${yen(e.a)} ／ ${yen(e.b)}</b></div>`, r2 = (e) => `<div class="cmp"><span>${esc(e.x.n)}</span><b>${yen(e.x.p[city])}<small>真ん中 ${yen(e.x.m)}</small></b></div>`;
    $('o2').innerHTML = `<div class="card"><h3>${C[city]} と ${C[other]}</h3><div class="vs"><div><b>${aw}</b><small>${C[city]}が安い</small></div><div><b>${bw}</b><small>${C[other]}が安い</small></div></div><p class="sm">両方で調べた${B.length}品目の数です。</p><h3>${C[city]}が安い（左が${C[city]}）</h3>${d.slice(0, 6).map(row).join('')}<h3>${C[other]}が安い（左が${C[city]}）</h3>${d.slice(-6).reverse().map(row).join('')}</div><div class="card"><h3>全国とくらべて ${C[city]}で安い物</h3>${z.slice(0, 7).map(r2).join('')}<h3>${C[city]}で高い物</h3>${z.slice(-7).reverse().map(r2).join('')}</div>`;
  };
  $('c1').onchange = () => { city = +$('c1').value; localStorage.setItem('nedan-city', C[city]); go(); };
  $('c2').onchange = () => { other = +$('c2').value; go(); }; go();
}
function vQuiz() {
  let n = 0, ok = 0;
  const next = () => {
    if (n >= 10) {
      const t = ok >= 9 ? '物価の達人' : ok >= 7 ? '買い物じょうず' : ok >= 4 ? 'ふつうの旅人' : '値札を見ない人';
      $('b').innerHTML = `<div class="card" style="text-align:center"><div class="big">${ok}/10問</div><p>称号：<b>${t}</b></p><button class="btn" id="re">もう一回</button><button class="btn sub" id="s2">結果をシェア</button></div>`;
      $('re').onclick = vQuiz; $('s2').onclick = () => shareResult(`街の値段クイズ ${ok}/10問正解！\n#物価クイズ`, location.origin + location.pathname, { big: `${ok}/10問`, sub: '称号：' + t }); return;
    }
    let x, a, b, g = 0; const R = (k) => Math.floor(Math.random() * k);
    do { x = I[R(I.length)]; a = R(C.length); b = R(C.length); } while (++g < 5000 && (a === b || !x.p[a] || !x.p[b] || Math.max(x.p[a], x.p[b]) / Math.min(x.p[a], x.p[b]) < 1.35 || x.n.length > 26));
    n++; const lo = Math.min(x.p[a], x.p[b]);
    $('b').innerHTML = `<div class="card" style="text-align:center"><p class="tag">${n}問目／10　正解 ${ok}</p><h3>${esc(x.n)}<small>（${esc(x.u)}）</small></h3><p><b>安いのはどっちの街？</b></p><div class="row"><button class="qz">${C[a]}</button><button class="qz">${C[b]}</button></div><div id="an" role="status"></div></div>`;
    const Q = [...app.querySelectorAll('.qz')];
    Q.forEach((q, k) => (q.onclick = () => {
      const win = x.p[[a, b][k]] === lo; if (win) ok++; FX.sound(win ? 'good' : 'bad');
      Q.forEach((e, i) => { const c = [a, b][i]; e.disabled = true; e.innerHTML = `${C[c]}<br><b>${yen(x.p[c])}</b>`; e.classList.add(x.p[c] === lo ? 'g' : 'r'); });
      $('an').innerHTML = `<p><b>${win ? '⭕ 正解！' : '❌ ざんねん'}</b>　差は${yen(Math.abs(x.p[a] - x.p[b]))}</p><button class="btn" id="nx">${n >= 10 ? '結果を見る' : 'つぎへ'}</button>`; $('nx').onclick = next;
    }));
  }; next();
}
function vYasai() {
  const m = new Date().getMonth() + 1;
  const now = V.items.map((v) => { const c = v.m.find((e) => e[0] === m); if (!c) return ''; const all = v.m.map((e) => e[1]).sort((a, b) => a - b), k = all.indexOf(c[1]) + 1; return `<div class="cmp"><span>${v.n}</span><b>${k <= Math.ceil(all.length / 3) ? '🟢 安い時期' : k > all.length * 2 / 3 ? '🔴 高い時期' : '🟡 ふつう'}<small>1kg ${yen(c[1])}</small></b></div>`; }).join('');
  $('b').innerHTML = `<p>農林水産省が毎週調べている店頭価格（${V.from}〜${V.to}・${V.n}週分）から、<b>月ごとの真ん中の値段</b>を出しました。</p><div class="card"><h3>今月（${m}月）</h3>${now}</div>${V.items.map((v) => { const p = v.m.map((e) => e[1]), hi = Math.max(...p), lo = Math.min(...p); return `<div class="card"><h3>${v.n}<small>　安いのは${v.m.find((e) => e[1] === lo)[0]}月・高いのは${v.m.find((e) => e[1] === hi)[0]}月</small></h3><div class="cal">${Array.from({ length: 12 }, (_, i) => { const e = v.m.find((q) => q[0] === i + 1); return `<div class="${e?.[1] === lo ? 'lo' : e?.[1] === hi ? 'hi' : ''}"><em>${e ? e[1] : '–'}</em><i style="height:${e ? e[1] / hi * 56 : 2}px"></i><small>${i + 1}月</small></div>`; }).join('')}</div></div>`; }).join('')}<p class="sm">「–」は調べていない月です。約5年半分なので、天気などで変わる年があります。</p>`;
}
view();
