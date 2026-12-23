// 「状況を選ぶ → やることの順番（チェックできる）→ くわしいnote」の共通の仕組み。ページ側で window.CL = { id, title, lead, notePrefix, noteHome, scenes:{key:{n, steps:[...], notes:[[id,title],...], extra?:[[url,label]]}} } を決めてから読む。
'use strict';
(function () {
  const C = window.CL, app = document.getElementById('app');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const key = (s) => `cl-${C.id}-${s}`;
  function showTop() {
    app.innerHTML = `<h1>${C.title}</h1><p class="lead">${C.lead}</p><div class="card"><div class="lbl" style="font-weight:bold;margin-bottom:6px">いまの状況は？</div>${Object.entries(C.scenes).map(([k, s]) => `<button class="opt" data-k="${k}">${esc(s.n)}</button>`).join('')}</div><div id="others"></div>`;
    app.querySelectorAll('.opt').forEach((b) => (b.onclick = () => (location.hash = 's=' + b.dataset.k)));
    renderOthers(document.getElementById('others'), C.id, 4);
  }
  function scene(k) {
    const s = C.scenes[k]; if (!s) return showTop();
    const done = new Set(JSON.parse(localStorage.getItem(key(k)) || '[]'));
    app.innerHTML = `<p><a href="#" id="back">← 状況を選びなおす</a></p><h1 style="font-size:21px">${esc(s.n)}</h1>
    <div class="card"><h2 style="margin-top:0">やることの順番</h2><p class="small" style="color:var(--sub);font-size:12px">終わったらタップでチェック（この端末に保存）</p>
    ${s.steps.map((t, i) => `<button class="opt cl ${done.has(i) ? 'on' : ''}" data-i="${i}" style="display:flex;gap:10px;align-items:flex-start"><span style="flex:0 0 24px;height:24px;border-radius:50%;border:2px solid var(--acc);display:flex;align-items:center;justify-content:center;font-weight:bold;${done.has(i) ? 'background:var(--acc);color:#fff' : 'color:var(--acc)'}">${done.has(i) ? '✓' : i + 1}</span><span ${done.has(i) ? 'style="text-decoration:line-through;color:var(--sub)"' : ''}>${esc(t)}</span></button>`).join('')}</div>
    <h2>くわしい手順・台本（note・無料）</h2>
    ${s.notes.map(([id, t]) => `<a class="rec" href="${C.notePrefix}${id}" target="_blank" rel="noopener"><span class="badge">note</span><b>${esc(t)}</b></a>`).join('')}
    ${(s.extra || []).map(([u, t]) => `<a class="rec" href="${u}"><b>${esc(t)}</b></a>`).join('')}
    <a class="rec" href="${C.noteHome}" target="_blank" rel="noopener"><span class="badge">note</span><b>ほかの手順も見る</b></a>
    <button class="btn sub" id="share">このページを家族・知り合いに送る</button><div id="others"></div>`;
    document.getElementById('back').onclick = (e) => { e.preventDefault(); history.replaceState(null, '', location.pathname); showTop(); };
    app.querySelectorAll('.cl').forEach((b) => (b.onclick = () => { const i = +b.dataset.i; done.has(i) ? done.delete(i) : done.add(i); localStorage.setItem(key(k), JSON.stringify([...done])); scene(k); }));
    document.getElementById('share').onclick = () => shareResult(`「${s.n}」のときにやることの順番です`, location.origin + location.pathname + '#s=' + k);
    renderOthers(document.getElementById('others'), C.id, 4);
  }
  function route() { const s = new URLSearchParams(location.hash.slice(1)).get('s'); s ? scene(s) : showTop(); }
  addEventListener('hashchange', route); route();
})();
