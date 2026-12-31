// 猫ゲーム共通の画面（はじめ・カウントダウン・一時停止・結果・シェア・動画への案内・ほかのアプリ）。apps.js・cat.js のあとに読む。
// opts: { id, title, howto, video:{label,url}, onStart(), best:'high'|'low', fmt(b), titles:[[点, 称号],...], countdown:false }
'use strict';
(function () {
  const css = document.createElement('style');
  css.textContent = `*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;background:#fde7c8;font-family:"BIZ UDPGothic","Hiragino Sans","Noto Sans JP",sans-serif;color:#3b2a1a;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#gw{position:relative;width:100%;height:100%;max-width:480px;margin:0 auto;overflow:hidden}
#gw canvas{display:block;width:100%;height:100%}
#ghud{position:absolute;top:10px;left:50px;right:50px;text-align:center;pointer-events:none;font-weight:900;font-size:40px;color:#fff;-webkit-text-stroke:2px #6b4423;paint-order:stroke}
#ghud small{display:block;font-size:13px;-webkit-text-stroke:0;color:#6b4423}
.gp{position:absolute;left:5%;right:5%;top:50%;transform:translateY(-50%);max-height:94%;overflow-y:auto;background:#fffaf2;border:4px solid #6b4423;border-radius:22px;padding:20px 16px;text-align:center;box-shadow:0 8px 0 #6b4423;z-index:10;animation:gpop .35s ease-out}
@keyframes gpop{0%{opacity:0;transform:translateY(-44%) scale(.9)}100%{opacity:1;transform:translateY(-50%) scale(1)}}
.gp h1{margin:0 0 6px;font-size:28px}.gp h2{margin:0;font-size:56px;color:#e8590c;line-height:1.15}
.gp p{margin:8px 0;line-height:1.6}.gs{font-size:12px;color:#8a6a4a}.gt{font-size:19px;font-weight:900}
.gb{display:block;width:100%;margin:10px 0 0;padding:13px;font-size:18px;font-weight:900;border-radius:14px;border:3px solid #6b4423;background:#fff;color:#6b4423;font-family:inherit;cursor:pointer;box-shadow:0 4px 0 #6b4423;transition:transform .08s}
.gb:active{transform:translateY(3px);box-shadow:0 1px 0 #6b4423}
.gb.m{background:#ff922b;color:#fff;font-size:22px;animation:gpulse 1.4s ease-in-out infinite}
@keyframes gpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
.gl{display:block;margin:10px 0 0;padding:10px;border-radius:12px;background:#ffe3e3;color:#c92a2a;font-weight:bold;font-size:14px;text-decoration:none}
.grec{display:flex;justify-content:center;gap:14px;margin:6px 0 2px;font-size:13px;color:#6b4423}.grec b{font-size:16px}
.gnext{font-size:13px;background:#fff3bf;border-radius:10px;padding:6px 8px;margin:8px 0;color:#6b4423}
.gnew{display:inline-block;background:#e03131;color:#fff;font-weight:900;padding:4px 12px;border-radius:20px;font-size:15px;animation:gstamp .5s cubic-bezier(.2,1.8,.4,1)}
@keyframes gstamp{0%{transform:scale(3) rotate(-15deg);opacity:0}100%{transform:scale(1) rotate(-4deg);opacity:1}}
.ghist{display:flex;align-items:flex-end;justify-content:center;gap:3px;height:44px;margin:8px auto 0;max-width:240px}.ghist i{flex:1;max-width:18px;background:#ffc078;border-radius:3px 3px 0 0;min-height:3px}.ghist i.now{background:#e8590c}
#gcount{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:110px;font-weight:900;color:#fff;-webkit-text-stroke:4px #6b4423;paint-order:stroke;pointer-events:none;z-index:12}
#gcount span{animation:gcnt .42s ease-out}@keyframes gcnt{0%{transform:scale(2.2);opacity:0}40%{opacity:1}100%{transform:scale(1)}}
#gpause{position:absolute;inset:0;z-index:15;background:rgba(59,42,26,.6);display:flex;align-items:center;justify-content:center;color:#fff;font-size:24px;font-weight:900;text-align:center}
.hide{display:none!important}`;
  document.head.appendChild(css);

  window.GameShell = function (opts) {
    const P = window.PLAY, rq = new URLSearchParams(location.search).get('rule'), RU = P?.RULES[opts.id]?.find((r) => r[0] === rq), today = RU ? { k: RU[0], n: RU[1], d: RU[2] } : P?.ruleOf(opts.id);
    let rule = null; const suf = () => (rule ? '~' + rule : ''), K = () => 'best-' + opts.id + suf(), HK = () => 'hist-' + opts.id + suf();
    const fmt = (v) => (opts.fmt ? opts.fmt(v) : `${v}${localStorage.getItem('unit-' + opts.id) || ''}`);
    const bestNow = () => (localStorage.getItem(K()) === null ? null : +localStorage.getItem(K()));
    const titleOf = (v) => opts.titles?.find(([n]) => v >= n)?.[1];
    const wrap = document.createElement('div'); wrap.id = 'gw';
    const b0 = bestNow();
    wrap.innerHTML = `<canvas id="gc"></canvas><div id="ghud"></div><div id="gcount" class="hide"></div>
<div id="gpause" class="hide"><div>⏸ 一時停止中<br><small style="font-size:15px">タップでつづける</small></div></div>
<div id="gstart" class="gp"><h1>${opts.title}</h1><p>${opts.howto}</p>
${b0 !== null ? `<div class="grec"><span>じこベスト <b>${fmt(b0)}</b></span>${titleOf(b0) ? `<span>称号 <b>${titleOf(b0)}</b></span>` : ''}</div>` : ''}
<button class="gb m" id="ggo">あそぶ ▶</button>${today ? `<button class="gb" id="grule" style="background:#5f3dc4;color:#fff">⚡ 今日の特別ルール「${today.n}」<small style="display:block;font-size:12px;font-weight:bold">${today.d}・肉球2倍</small></button>` : ''}<div id="gcard"></div><p class="gs">登録なし・無料。右上の🔊で音を消せます</p></div>
<div id="gover" class="gp hide"><p class="gs" id="gwhy"></p><div id="gnew"></div><h2 id="gscore"></h2><p class="gt" id="gtitle"></p><div id="gnext"></div><p class="gs" id="gbest"></p><div id="gplay" class="plr"></div><div class="ghist" id="ghist"></div>
<button class="gb m" id="gagain">もう一回 ▶</button>${today ? '<button class="gb" id="gother"></button><button class="gb" id="gzukan">🐱 猫ずかん</button>' : ''}<button class="gb" id="gshare">結果をシェア 📷</button>
${opts.video ? `<a class="gl" href="${opts.video.url}" target="_blank" rel="noopener">▶ ${opts.video.label}</a>` : ''}<div id="gothers"></div></div>`;
    document.body.appendChild(wrap);
    const $ = (id) => document.getElementById(id);
    const cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d');
    const S = { cv, ctx, W: 360, H: 640, scale: 1, playing: false, paused: false, rule: null, coat: () => P?.coat() ?? pick(COATS) };
    const resize = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); S.scale = cv.width / S.W; S.H = cv.height / S.scale; };
    addEventListener('resize', resize); resize();
    S.begin = () => ctx.setTransform(S.scale, 0, 0, S.scale, 0, 0);
    S.hud = (big, small) => { $('ghud').innerHTML = big === null ? '' : `${big}${small ? `<small>${small}</small>` : ''}`; };
    S.best = bestNow;
    S.sfx = (n) => FX.sound(n); S.buzz = (ms) => FX.buzz(ms);
    let share = { text: '', card: null };
    S.over = ({ score, label, title, why, share: text }) => {
      S.playing = false;
      const b = bestNow(), better = b === null || (opts.best === 'low' ? score < b : score > b);
      if (better) localStorage.setItem(K(), score);
      const hist = JSON.parse(localStorage.getItem(HK()) || '[]'); hist.push(score); while (hist.length > 10) hist.shift(); localStorage.setItem(HK(), JSON.stringify(hist));
      if (P) { const ti = opts.titles?.findIndex(([n]) => score >= n) ?? -1, rank = opts.titles ? (ti < 0 ? 0 : opts.titles.length - 1 - ti) : Math.max(0, Math.min(4, Math.floor(Math.log2(Math.max(1, score) / 150)))); $('gplay').innerHTML = P.finish(opts.id, score, rule, rank).html; }
      if (today) $('gother').textContent = rule ? 'ふつうのルールで遊ぶ' : `⚡ 特別ルール「${today.n}」で遊ぶ`;
      const lbl = String(label ?? score);
      const u = lbl.replace(/^[\d,.\s]+/, '').replace(/連続$/, ''); if (/^[\d,.]/.test(lbl) && u.length <= 5) localStorage.setItem('unit-' + opts.id, u);
      $('gwhy').innerHTML = (rule ? `⚡特別ルール「${today.n}」<br>` : '') + (why || '');
      FX.countUp($('gscore'), lbl);
      $('gtitle').textContent = title ? '称号：' + title : '';
      $('gnew').innerHTML = better && b !== null ? '<span class="gnew">じこベスト更新！</span>' : '';
      $('gbest').textContent = !better && b !== null ? `じこベスト ${fmt(b)}` : b === null ? 'はじめての記録！' : '';
      // 次の称号まで
      const T = opts.titles; let nx = '';
      if (T && opts.best !== 'low') { const up = [...T].reverse().find(([n]) => n > score); if (up) { const unit = lbl.replace(/^[\d,.\s]+/, '') || ''; nx = `次の称号「${up[1]}」まで あと${up[0] - score}${unit.replace(/連続$/, '')}`; } else nx = '最高の称号です！🏆'; }
      $('gnext').innerHTML = nx ? `<div class="gnext">${nx}</div>` : '';
      // これまでの記録（最近10回）
      const mx = Math.max(1, ...hist.map(Number));
      $('ghist').innerHTML = hist.length > 1 ? hist.map((v, i) => `<i class="${i === hist.length - 1 ? 'now' : ''}" style="height:${Math.max(4, (v / mx) * 100)}%" title="${v}"></i>`).join('') : '';
      share = { text: text || `${opts.title.replace(/<[^>]+>/g, '')}：${lbl}`, card: { big: lbl, sub: title ? `称号：${title}` : '' } };
      $('gover').classList.remove('hide');
      if (better && b !== null) { FX.sound('fanfare'); FX.confetti(); FX.buzz([30, 40, 30]); } else { FX.sound('over'); FX.buzz(60); }
    };
    const go = () => {
      S.rule = rule;
      $('gstart').classList.add('hide'); $('gover').classList.add('hide');
      if (opts.countdown === false) { S.playing = true; opts.onStart(); return; }
      const c = $('gcount'); c.classList.remove('hide'); let n = 3;
      const tick = () => { if (n > 0) { c.innerHTML = `<span>${n}</span>`; FX.sound('tap'); n--; setTimeout(tick, 420); } else { c.innerHTML = '<span style="font-size:72px">スタート！</span>'; FX.sound('good'); setTimeout(() => c.classList.add('hide'), 380); S.playing = true; opts.onStart(); } };
      tick();
    };
    $('ggo').onclick = () => { rule = null; go(); }; $('gagain').onclick = go;
    if (today) { $('grule').onclick = () => { rule = today.k; go(); }; $('gother').onclick = () => { rule = rule ? null : today.k; go(); }; $('gzukan').onclick = () => P.zukan(); }
    P?.card($('gcard'));
    $('gshare').onclick = () => shareResult(share.text + ' #猫ゲーム', undefined, share.card);
    addEventListener('keydown', (e) => { if (e.key === 'Enter') { if (!$('gstart').classList.contains('hide')) go(); else if (!$('gover').classList.contains('hide')) go(); } });
    renderOthers($('gothers'), opts.id, 4);
    // 一時停止：別のアプリに切りかえたら止める
    document.addEventListener('visibilitychange', () => { if (document.hidden && S.playing) { S.paused = true; $('gpause').classList.remove('hide'); } });
    $('gpause').onclick = () => { S.paused = false; $('gpause').classList.add('hide'); };
    // 入力：画面のどこでも
    S.onTap = (fn) => cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (S.paused) return; const r = cv.getBoundingClientRect(); fn((e.clientX - r.left) / r.width * S.W, (e.clientY - r.top) / r.height * S.H, e); });
    // ループ（一時停止中は進めない）
    S.loop = (fn) => { let last = 0; const f = (now) => { const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (!S.paused) { S.begin(); fn(dt); } requestAnimationFrame(f); }; requestAnimationFrame(f); };
    return S;
  };
})();
