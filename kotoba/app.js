// 毎年くる言葉カレンダー：日本語版Wikipediaの閲覧数（2025・2026年）を集計した data.js の KOTOBA を使う
'use strict';
const app = document.getElementById('app'), $ = (id) => document.getElementById(id), DAY = 864e5, T0 = new Date(); T0.setHours(0, 0, 0, 0);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), num = (n) => n.toLocaleString('ja-JP'), get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const md = (d) => `${d.getMonth() + 1}/${d.getDate()}`, W = KOTOBA.map((w) => { const [a, b] = w.pk, off = (p) => { const [, m, d] = p[0].split('-').map(Number); return Date.UTC(2001, m - 1, d) / DAY; }, mid = Math.round((off(a) + off(b)) / 2), t = new Date(mid * DAY), next = new Date(T0.getFullYear(), t.getUTCMonth(), t.getUTCDate()); if (next < T0) next.setFullYear(next.getFullYear() + 1); return { ...w, next, same: Math.abs(off(a) - off(b)) <= 1, v: Math.round((a[1] + b[1]) / 2), up: Math.max(a[2], b[2]), dn: Math.max(a[3], b[3]) }; });
let prep = get('kotoba-prep', 3), mon = T0.getMonth() + 1, tab = location.hash.slice(1), fav = new Set(get('kotoba-fav', [])); if (!['next', 'month', 'rank', 'quiz'].includes(tab)) tab = 'next';
const start = (w) => new Date(w.next.getFullYear(), w.next.getMonth(), w.next.getDate() - w.up - prep), days = (d) => Math.round((d - T0) / DAY);
const card = (w) => { const s = days(start(w)), d = days(w.next); return `<div class="cmp"><span><b style="text-align:left">${esc(w.n)}</b><small>いちばん見られる日：${md(w.next)}${w.same ? '' : 'ごろ'}（${d ? `あと${d}日` : '今日'}）<br>増え始め：${w.up ? `早い年で約${w.up}日前から` : 'ほぼ当日だけ'}</small></span><b>${s > 0 ? `${md(start(w))}に作り始める<small>あと${s}日</small>` : `<span class="neg">${!d ? '今日がいちばん' : d >= w.up ? '今日から作ろう' : 'もう増えている'}</span>${d ? '<small>急げば間に合う</small>' : ''}`}<button class="chip" data-f="${esc(w.n)}" aria-label="${esc(w.n)}をメモ">${fav.has(w.n) ? '★' : '☆'}</button></b></div>`; };
function view() {
  app.innerHTML = `<h1>📈 毎年くる言葉カレンダー</h1><p class="lead">2年分・約700日の閲覧数を集計。<b>毎年同じころに調べられる${W.length}の言葉</b>と、作り始める日が分かります。</p><nav class="tabs" role="tablist">${[['next', 'これからくる'], ['month', '月で見る'], ['rank', 'ランキング'], ['quiz', 'クイズ']].map(([k, n]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</nav><div id="v"></div>`;
  app.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { tab = b.dataset.t; history.replaceState(null, '', '#' + tab); view(); })); ({ next, month, rank, quiz })[tab]();
}
const bind = (re) => app.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { const n = b.dataset.f; fav.has(n) ? fav.delete(n) : fav.add(n); put('kotoba-fav', [...fav]); re(); }));
function next() {
  const L = [...W].sort((a, b) => start(a) - start(b) || a.next - b.next).filter((w) => days(w.next) <= 120), F = W.filter((w) => fav.has(w.n)).sort((a, b) => start(a) - start(b));
  $('v').innerHTML = `<div class="card"><label for="p">記事や動画を作るのに、何日かかる？</label><select id="p">${[0, 1, 2, 3, 5, 7, 10, 14].map((n) => `<option value="${n}" ${n === prep ? 'selected' : ''}>${n ? n + '日' : 'その日に作れる'}</option>`).join('')}</select><p class="sm">「増え始める日」から、作る日数を引いて、作り始める日を出します。</p></div>${F.length ? `<div class="card"><h2>★ メモした言葉</h2>${F.map(card).join('')}</div>` : ''}<div class="card"><h2>作り始める順（4か月先まで）</h2>${L.map(card).join('')}<button class="chip" id="cp" style="margin-top:12px">この一覧をコピー</button></div>`;
  $('p').onchange = (e) => { prep = +e.target.value; put('kotoba-prep', prep); next(); }; bind(next);
  $('cp').onclick = async (e) => { const s = L.map((w) => `${w.n}\t作り始め ${md(days(start(w)) > 0 ? start(w) : T0)}\tいちばん見られる日 ${md(w.next)}`).join('\n'); try { await navigator.clipboard.writeText(s); e.target.textContent = 'コピーしました'; } catch { e.target.textContent = 'コピーできませんでした'; } };
}
function month() {
  const L = W.filter((w) => w.next.getMonth() + 1 === mon).sort((a, b) => a.next.getDate() - b.next.getDate()), mx = Math.max(1, ...L.map((w) => w.v));
  $('v').innerHTML = `<div class="card"><div class="row5" style="grid-template-columns:repeat(6,1fr)">${Array.from({ length: 12 }, (_, i) => `<button class="chip" data-m="${i + 1}" style="${i + 1 === mon ? 'background:var(--acc);color:#fff' : ''}">${i + 1}月</button>`).join('')}</div></div><div class="card"><h2>${mon}月の言葉</h2><div class="bars">${L.map((w) => `<div><span>${w.next.getDate()}日 ${esc(w.n)}</span><i style="width:${Math.max(2, (w.v / mx) * 42)}%"></i><b>${num(w.v)}回</b></div>`).join('')}</div><p class="sm">いちばん見られた1日の回数（2年の平均）。日付は年によって少し動きます。</p></div><div class="card"><h2>作り始める日</h2>${L.map(card).join('')}</div>`;
  app.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mon = +b.dataset.m; month(); })); bind(month);
}
function rank() {
  const row = (L, f) => `<div class="bars">${L.map((w, i) => `<div><span>${i + 1}. ${esc(w.n)}</span><i style="width:${Math.max(2, (f(w)[0] / f(L[0])[0]) * 40)}%"></i><b>${f(w)[1]}</b></div>`).join('')}</div>`, S = (f) => [...W].sort((a, b) => f(b) - f(a)).slice(0, 10);
  $('v').innerHTML = `<div class="card"><h2>1日で、いちばん見られた言葉</h2>${row(S((w) => w.v), (w) => [w.v, num(w.v) + '回'])}</div><div class="card"><h2>早くから調べられる言葉</h2>${row(S((w) => w.up), (w) => [w.up, w.up + '日前から'])}<p class="sm">早めに出しておくと、見てもらえる日が長い題材です。</p></div><div class="card"><h2>ほぼ当日だけの言葉</h2><div class="chips">${W.filter((w) => w.up <= 1).sort((a, b) => b.v - a.v).slice(0, 14).map((w) => `<span class="chip">${esc(w.n)} <b>${num(w.v)}回</b></span>`).join('')}</div><p class="sm">1日おくれると、ほとんど見られません。前の日までに用意する題材です。</p></div>`;
}
let q = null;
function quiz() {
  if (!q) { const a = [...W].sort(() => Math.random() - 0.5), L = []; for (let i = 0; i + 1 < a.length && L.length < 10; i += 2) { const r = Math.max(a[i].v, a[i + 1].v) / Math.min(a[i].v, a[i + 1].v); if (r > 1.25) L.push([a[i], a[i + 1]]); } q = { L, i: 0, ok: 0, a: null }; }
  if (q.i >= q.L.length) { const best = Math.max(q.ok, get('kotoba-best', 0)); put('kotoba-best', best); $('v').innerHTML = `<div class="card"><p class="big">${q.ok}／${q.L.length}</p><p style="text-align:center">最高記録 ${best}問</p><button class="qz" id="again" style="width:100%">もう一度</button></div>`; $('again').onclick = () => { q = null; quiz(); }; return; }
  const P = q.L[q.i], win = P[0].v > P[1].v ? 0 : 1; $('v').innerHTML = `<div class="card"><h2>${q.i + 1}問目：1日で多く見られたのは？</h2><div class="vs" style="gap:8px">${P.map((w, k) => `<button class="qz ${q.a !== null ? (k === win ? 'g' : k === q.a ? 'r' : '') : ''}" data-k="${k}">${esc(w.n)}${q.a !== null ? `<br><small>${num(w.v)}回</small>` : ''}</button>`).join('')}</div>${q.a !== null ? `<p class="msg">${q.a === win ? '正解！' : '残念！'} ${(P[win].v / P[1 - win].v).toFixed(1)}倍の差でした。</p><button class="chip" id="nx">次へ</button>` : ''}</div>`;
  app.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { if (q.a !== null) return; q.a = +b.dataset.k; if (q.a === win) q.ok++; quiz(); })); if ($('nx')) $('nx').onclick = () => { q.i++; q.a = null; quiz(); };
}
view();
