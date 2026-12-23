// AIが1000回走らせた競馬（静的サイト）。データは data/races.json（毎日更新）と data/ghost.json（歴代の勝ち馬のラップ）
const NOTE_JRA = 'https://note.com/ready_auk3473';
const NOTE_NAR = 'https://note.com/douga_syousetsu';
const $app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = (x, n) => `${(Math.round((x / n) * 1000) / 10).toFixed(1)}%`;
const md = (d) => `${+d.slice(5, 7)}月${+d.slice(8, 10)}日`;
let RACES = null, GHOST = null;
const load = async (f) => (await fetch(`data/${f}?v=${Date.now() >> 22}`)).json();

function cta(kind, notes = []) {
  const paid = notes.filter((n) => n.paid), free = notes.filter((n) => !n.paid);
  const list = [...paid, ...free].map((n) => `<a href="${esc(n.url)}" target="_blank" rel="noopener">${n.paid ? '【全頭レポート】' : '【note】'}${esc(n.title)}</a>`).join('');
  const home = kind === 'nar' ? NOTE_NAR : NOTE_JRA;
  return `<div class="cta"><b>${kind === 'nar' ? '地方競馬の1000回シミュは毎日noteで' : '全頭の1000回集計レポートはnoteで'}</b>
<p>${kind === 'nar' ? '毎日1レース、出走全頭をAIで1000回走らせた結果を記事にしています。' : 'GIの日は、出走全頭の勝った回数・3着以内の回数・脚質の分かれ方を表にしたレポートを出しています。'}</p>
${list ? `<div class="note-list">${list}</div>` : ''}<a class="btn" href="${home}" target="_blank" rel="noopener">noteを見る</a></div>`;
}
function badge(r) {
  if (!r.check) return r.date >= today() ? '<span class="tag">これから</span>' : '<span class="tag">結果まち</span>';
  if (r.check.aiTopWon) return '<span class="tag hit">AIの1番手が1着</span>';
  if (r.check.aiTopIn3) return '<span class="tag hit">AIの1番手が3着以内</span>';
  return `<span class="tag miss">AIの1番手は外れ（3着以内に${r.check.hitsIn3}頭）</span>`;
}
const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

function home() {
  const hit = RACES.filter((r) => r.check), won = hit.filter((r) => r.check.aiTopIn3).length;
  $app.innerHTML = `<h1>AIがレースを1000回走らせたら？</h1>
<p class="lead">出走馬の過去5走の走り（位置取り・上がり）から、同じレースをAIが1000回走らせた結果です。中央のGIの日と、地方競馬の毎日1レースを載せています。</p>
${hit.length ? `<p class="small">答え合わせ：結果が出た${hit.length}レースのうち、AIの1番手が3着以内に来たのは${won}レース（外れもそのまま載せています）</p>` : ''}
${RACES.map((r) => `<a class="card" href="#/race/${r.id}"><div class="row"><div><span class="tag ${r.kind}">${r.kind === 'jra' ? '中央' : '地方'}</span><span class="tag">${md(r.date)}</span>${badge(r)}</div></div>
<div style="font-size:18px;font-weight:bold;margin-top:6px">${esc(r.name)} <span class="small">${esc(r.course ?? '')} ${r.surface === 'ダ' ? 'ダート' : esc(r.surface ?? '')}${r.distance ?? ''}m・${r.field}頭</span></div>
<div class="top3">${r.table.slice(0, 3).map((h, k) => `<span>${['🥇', '🥈', '🥉'][k]} ${esc(h.name)} ${pct(h.win, r.runs)}</span>`).join('')}</div></a>`).join('')}
${cta('jra')}
<h2>夢の対決もためせます</h2><p class="lead">歴代の有馬記念・ダービー・ジャパンカップ・天皇賞（秋）・皐月賞の勝ち馬を、同じレースで走らせたら？</p><a class="btn" href="#/duel">夢の対決をためす</a>`;
}

function race(id) {
  const r = RACES.find((x) => x.id === id); if (!r) return home();
  const rk = Object.fromEntries((r.result ?? []).map((x) => [x.num, x.rank]));
  const maxW = Math.max(...r.table.map((h) => h.win)), maxI = Math.max(...r.table.map((h) => h.in3));
  $app.innerHTML = `<p><a href="#/">← レース一覧</a></p><span class="tag ${r.kind}">${r.kind === 'jra' ? '中央' : '地方'}</span><span class="tag">${r.date}</span>${badge(r)}
<h1>${esc(r.name)}</h1><p class="lead">${esc(r.course ?? '')} ${r.surface === 'ダ' ? 'ダート' : esc(r.surface ?? '')}${r.distance ?? ''}m・${r.field}頭${r.going ? `・馬場 ${esc(r.going)}` : ''}　AIが${r.runs}回走らせた結果</p>
${r.result ? `<div class="card"><b>実際の結果</b><div class="top3">${r.result.map((x) => `<span>${x.rank}着 ${esc(x.name)}${x.pop ? `（${x.pop}番人気）` : ''}</span>`).join('')}</div></div>` : ''}
${vsAI(r, rk)}
<table><tr><th>AI順</th><th>馬番</th><th>馬名</th><th>勝った回数</th><th></th><th>3着以内</th></tr>
${r.table.map((h, k) => `<tr class="${rk[h.num] ? 'r' + rk[h.num] : ''}"><td>${k + 1}</td><td><span class="num">${h.num}</span></td><td>${esc(h.name)}${rk[h.num] ? ` <b>（${rk[h.num]}着）</b>` : ''}<div class="small">${esc(h.style ?? '')}</div></td>
<td class="n">${h.win}回<br><span class="small">${pct(h.win, r.runs)}</span></td><td><div class="bar"><i style="width:${(h.win / maxW) * 100}%"></i></div><div class="bar b" style="margin-top:4px"><i style="width:${(h.in3 / maxI) * 100}%"></i></div></td><td class="n">${h.in3}回<br><span class="small">${pct(h.in3, r.runs)}</span></td></tr>`).join('')}</table>
<p class="small">黄色の棒＝勝った回数、青の棒＝3着以内の回数。脚質は過去5走の最初のコーナーの位置から機械的に分けたものです。</p>
${cta(r.kind, r.notes)}
<p class="small">出走データ：${r.source ? `<a href="${esc(r.source)}" target="_blank" rel="noopener">netkeiba</a>` : 'netkeiba'}（公開ページ）</p>`;
}

// ───────── あなたの予想 vs AI（お金は使わない。予想はこの端末の中だけに保存）
function vsAI(r, rk) {
  const key = 'pick-' + r.id, mine = localStorage.getItem(key), ai = r.table[0];
  const nm = (n) => r.table.find((h) => String(h.num) === String(n))?.name ?? '';
  if (r.result) {
    if (!mine) return `<div class="card"><b>🆚 あなたの予想 vs AI</b><p class="small">このレースは終わりました。次のレースで、AIより先に1着を予想してみよう（お金は使いません）。</p></div>`;
    const me = rk[mine], a = rk[ai.num], score = (x) => (x ? 4 - x : 0);
    const v = score(me) > score(a) ? '🎉 あなたの勝ち！' : score(me) < score(a) ? 'AIの勝ち…' : '引き分け';
    return `<div class="card"><b>🆚 あなたの予想 vs AI：${v}</b><p>あなた：${esc(nm(mine))}（${me ? me + '着' : '4着以下'}）<br>AIの1番手：${esc(ai.name)}（${a ? a + '着' : '4着以下'}）</p><button class="btn" onclick="shareVs('${r.id}')">結果をシェア</button></div>`;
  }
  return `<div class="card"><b>🆚 あなたの予想 vs AI</b><p class="small">1着になると思う馬をタップ。結果が出たら、AIの1番手（${esc(ai.name)}）と勝負します。お金は使いません。予想はこの端末だけに保存されます。</p>
<div class="picks">${r.table.slice().sort((x, y) => x.num - y.num).map((h) => `<button class="pk ${String(h.num) === mine ? 'on' : ''}" onclick="pickHorse('${r.id}', ${h.num})">${h.num} ${esc(h.name)}</button>`).join('')}</div>
${mine ? `<p>あなたの◎：<b>${esc(nm(mine))}</b>（結果は${esc(r.date)}のレース後にこのページで）</p>` : ''}</div>`;
}
window.pickHorse = (id, n) => { localStorage.setItem('pick-' + id, n); route(); };
window.shareVs = (id) => {
  const r = RACES.find((x) => x.id === id), rk = Object.fromEntries(r.result.map((x) => [x.num, x.rank])), mine = localStorage.getItem('pick-' + id);
  const h = r.table.find((x) => String(x.num) === String(mine));
  shareResult(`${r.name}、AIと予想勝負しました🏇\nわたし：${h?.name}（${rk[mine] ? rk[mine] + '着' : '4着以下'}）／AI：${r.table[0].name}（${rk[r.table[0].num] ? rk[r.table[0].num] + '着' : '4着以下'}）\n※バーチャル（架空）の予想勝負です`, location.href, { big: `わたし ${rk[mine] ? rk[mine] + '着' : '4着以下'} vs AI ${rk[r.table[0].num] ? rk[r.table[0].num] + '着' : '4着以下'}`, sub: `${r.name}（バーチャルの予想勝負）` });
};

// ───────── 夢の対決（歴代の勝ち馬のラップを走破タイムに合わせて伸び縮みさせ、同じレースを走らせる）
function mk(RC, year) {
  const r = RC.rows.find((x) => x.year === year), D = RC.dist;
  const n = r.laps.length, first = D - 200 * (n - 1), f = r.time / r.laps.reduce((a, b) => a + b, 0);
  const mdist = [0], ct = [0]; r.laps.forEach((l, j) => { mdist.push(j === 0 ? first : mdist.at(-1) + 200); ct.push(ct.at(-1) + l * f); });
  return { year, name: r.winner, time: r.time, timeStr: r.timeStr, going: r.going, md: mdist, ct, lastV: 200 / (r.laps.at(-1) * f), D };
}
function pos(h, t) { if (t <= 0) return 0; if (t >= h.time) return h.D + (t - h.time) * h.lastV; let j = 1; while (h.ct[j] < t) j++; return h.md[j - 1] + (h.md[j] - h.md[j - 1]) * (t - h.ct[j - 1]) / (h.ct[j] - h.ct[j - 1]); }
function bashin(m) { if (m < 0.05) return '同着'; if (m < 0.2) return 'ハナ差'; if (m < 0.45) return 'アタマ差'; if (m < 0.8) return 'クビ差'; const b = m / 2.4; if (b < 0.62) return '半馬身'; if (b < 0.87) return '3/4馬身'; if (b > 10) return '大差'; const r = Math.round(b * 2) / 2; return `${Math.floor(r)}馬身${r % 1 ? '半' : ''}`; }
const RNAME = { arima: '有馬記念', derby: '日本ダービー', jc: 'ジャパンカップ', akiten: '天皇賞（秋）', satsuki: '皐月賞' };
let anim = null;
function duel(q) {
  const keys = Object.keys(GHOST.races), rk = keys.includes(q.r) ? q.r : 'arima', RC = GHOST.races[rk];
  const years = RC.rows.map((x) => x.year);
  const a = years.includes(+q.a) ? +q.a : years[3] ?? years[0], b = years.includes(+q.b) && +q.b !== a ? +q.b : years.find((y) => y !== a);
  const opt = (sel) => RC.rows.map((x) => `<option value="${x.year}" ${x.year === sel ? 'selected' : ''}>${x.year}年 ${esc(x.winner)}（${x.timeStr}）</option>`).join('');
  $app.innerHTML = `<h1>夢の対決</h1><p class="lead">歴代の勝ち馬2頭が、同じレースを走ったら？その年のラップを、勝ち馬の走破タイムに合わせて計算した架空のレースです。</p>
<select id="r">${keys.map((k) => `<option value="${k}" ${k === rk ? 'selected' : ''}>${RNAME[k] ?? GHOST.races[k].name}（${GHOST.races[k].course}${GHOST.races[k].surface}${GHOST.races[k].dist}m）</option>`).join('')}</select>
<div class="duel-pick" style="margin-top:10px"><div><label>赤の馬</label><select id="a">${opt(a)}</select></div><div><label>青の馬</label><select id="b">${opt(b)}</select></div></div>
<p style="margin-top:12px"><button class="btn" id="go">スタート</button><button class="btn sub" id="share">この対決のリンクをコピー</button></p>
<canvas id="cv" width="800" height="380"></canvas><div class="meter" id="meter"></div><div class="result-box" id="res"></div>
${cta('jra')}
<p class="small">勝つのは本当の走破タイムが速い馬です。途中の前後は、その年のレースの流れ（ラップ）で入れ替わります。馬場の違い・展開・相手関係は考えていません。データ：netkeiba</p>`;
  const go = () => { location.hash = `#/duel?r=${document.getElementById('r').value}&a=${document.getElementById('a').value}&b=${document.getElementById('b').value}&run=1`; };
  document.getElementById('r').onchange = () => { location.hash = `#/duel?r=${document.getElementById('r').value}`; };
  document.getElementById('go').onclick = go;
  document.getElementById('share').onclick = async () => { const u = `${location.origin}${location.pathname}#/duel?r=${rk}&a=${document.getElementById('a').value}&b=${document.getElementById('b').value}`; try { await navigator.clipboard.writeText(u); document.getElementById('share').textContent = 'コピーしました'; } catch { prompt('このリンクをコピー', u); } };
  drawRace(RC, mk(RC, a), mk(RC, b), !!q.run);
}
function horse(c, x, y, s, ph, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 46, 50, 7, 0, 0, 7); c.fill();
  c.strokeStyle = '#2b1a0e'; c.lineWidth = 7; c.lineCap = 'round';
  for (const [bx, a] of [[-26, ph + 2.6], [24, ph + 0.4], [-18, ph], [30, ph + 3]]) { const ax = bx + Math.sin(a) * 20; c.beginPath(); c.moveTo(bx, 6); c.lineTo((bx + ax) / 2 + 3, 24); c.lineTo(ax, 40); c.stroke(); }
  c.fillStyle = '#5a3218'; c.beginPath(); c.ellipse(0, 0, 44, 18, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(28, -8); c.lineTo(52, -36); c.lineTo(64, -32); c.lineTo(44, -2); c.fill();
  c.beginPath(); c.ellipse(64, -34, 15, 8, 0.45, 0, 7); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(-6, -16); c.lineTo(12, -38); c.lineTo(28, -33); c.lineTo(10, -13); c.fill();
  c.beginPath(); c.arc(28, -43, 9, 0, 7); c.fill();
  c.restore();
}
function drawRace(RC, A, B, run) {
  if (anim) cancelAnimationFrame(anim);
  const cv = document.getElementById('cv'), c = cv.getContext('2d'), W = cv.width, H = cv.height, D = RC.dist;
  const win = A.time <= B.time ? A : B, lose = win === A ? B : A, tWin = win.time, gapGoal = D - pos(lose, tWin);
  const meter = document.getElementById('meter'), res = document.getElementById('res');
  const nm = (h) => (A.name === B.name ? `${h.year}年の${h.name}` : h.name);
  let t = 0, last = null, done = false;
  const frame = (now) => {
    if (run && last != null && !done) { const dt = Math.min(0.25, (now - last) / 1000), left = D - Math.max(pos(A, t), pos(B, t)); t += dt * (left > 600 ? tWin / 6 : left > 200 ? 7 : left > 30 ? 3.2 : 0.8); if (t >= tWin + 1) { t = tWin + 1; done = true; } }
    last = now;
    const pa = pos(A, t), pb = pos(B, t), mid = (pa + pb) / 2, gap = Math.abs(pa - pb), PX = Math.max(8, Math.min(60, 420 / (gap + 4))), wx = (m) => W / 2 + (m - mid - 0.8) * PX;
    c.fillStyle = '#1c5e30'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#237238'; for (let m = Math.floor((mid - W / PX) / 4) * 4; m < mid + W / PX; m += 4) if (((m / 4) % 2 + 2) % 2 === 0) c.fillRect(wx(m), 80, 4 * PX, H - 80);
    c.fillStyle = '#0f1d3a'; c.fillRect(0, 0, W, 80); c.fillStyle = '#fff'; c.fillRect(0, 74, W, 6);
    const gx = wx(D); if (gx > -10 && gx < W + 10) { c.fillStyle = '#fff'; c.fillRect(gx - 4, 74, 8, H); c.font = 'bold 22px sans-serif'; c.fillStyle = '#c00'; c.fillText('GOAL', gx - 28, 60); }
    const ph = now / 50;
    [[A, pa, 170, '#e11d48'], [B, pb, 300, '#2563eb']].forEach(([h, p, y, col], k) => { const x = wx(p - 1.2); horse(c, x, y, 1.25, run && t > 0 && t < h.time + 1 ? ph + k * 1.7 : 0, col); c.font = 'bold 20px sans-serif'; const lb = nm(h), w = c.measureText(lb).width + 16; c.fillStyle = col; c.fillRect(x - 70 - w, y - 70, w, 30); c.fillStyle = '#fff'; c.fillText(lb, x - 62 - w, y - 48); });
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(10, 10, 190, 46); c.fillStyle = '#fff'; c.font = 'bold 24px sans-serif'; const left = Math.max(0, D - Math.max(pa, pb)); c.fillText(left > 0 ? `残り ${Math.ceil(left / 10) * 10}m` : 'ゴール', 22, 42);
    meter.textContent = !run ? '「スタート」を押すと走ります' : gap < 0.3 ? '並んでいる！' : `${nm(pa > pb ? A : B)} が ${bashin(gap)} リード`;
    if (done) res.innerHTML = `勝ったのは <b>${esc(nm(win))}</b><br>${bashin(gapGoal)}差（${(Math.round((lose.time - win.time) * 10) / 10).toFixed(1)}秒）<br><span class="small">${win.year}年 ${win.timeStr}（${win.going}）／ ${lose.year}年 ${lose.timeStr}（${lose.going}）</span>`;
    else res.innerHTML = '';
    if (!done) anim = requestAnimationFrame(frame);
  };
  anim = requestAnimationFrame(frame);
}

function about() {
  $app.innerHTML = `<h1>しくみ</h1>
<h2>1000回走らせる計算</h2><p>出走馬それぞれの過去5走から、最初のコーナーの位置（逃げ・先行・差し・追込）と上がりの速さを数字にします。そこへ毎回少しずつ違う「ゆらぎ」を足して、同じレースを1000回走らせ、勝った回数と3着以内に入った回数を数えます。</p>
<h2>夢の対決</h2><p>各年の勝ち馬のラップ（先頭のハロンタイム）を、その馬の走破タイムに合わせて伸び縮みさせ、同じ距離を走らせています。勝つのは本当の走破タイムが速い馬です。</p>
<h2>大事なこと</h2><p>どちらも架空（バーチャル）の計算です。当たる保証はありません。外れたレースも消さずに載せています。馬券を買うかどうかは、ご自身で決めてください（20歳未満は買えません）。</p>
<p>データ：netkeiba（公開ページ）／毎日自動で更新しています。</p>${cta('jra')}`;
}

async function route() {
  const h = location.hash || '#/', [p, qs] = h.slice(1).split('?'), q = Object.fromEntries(new URLSearchParams(qs ?? ''));
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${p.split('/').slice(0, 2).join('/')}`));
  try {
    if (p.startsWith('/duel')) { GHOST ??= await load('ghost.json'); duel(q); }
    else if (p.startsWith('/about')) about();
    else { RACES ??= (await load('races.json')).races; p.startsWith('/race/') ? race(p.slice(6)) : home(); }
  } catch (e) { $app.innerHTML = `<p>読み込めませんでした。時間をおいて開き直してください。</p>`; }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();
