// パズル3本（毛糸の色分け・おかたづけ・猫バス駐車場）の共通部品：下のボタン列・ステージクリアの紙・進んだステージの記録。shell.js のあとに読む。
'use strict';
(function () {
  const css = document.createElement('style');
  css.textContent = `#pzb{position:absolute;left:8px;right:8px;bottom:max(10px,env(safe-area-inset-bottom));display:flex;gap:6px;z-index:5}
#pzb button{flex:1;padding:8px 2px;border:3px solid #6b4423;border-radius:14px;background:#fff;color:#6b4423;font-family:inherit;font-weight:900;font-size:12px;line-height:1.3;box-shadow:0 3px 0 #6b4423;cursor:pointer}
#pzb button:active{transform:translateY(2px);box-shadow:0 1px 0 #6b4423}#pzb button:disabled{opacity:.4}#pzb em{display:block;font-style:normal;font-size:20px;line-height:1.1}
#pzc{position:absolute;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;background:rgba(59,42,26,.35)}
#pzc>div{background:#fffaf2;border:4px solid #6b4423;border-radius:22px;box-shadow:0 8px 0 #6b4423;padding:18px;width:80%;text-align:center;animation:pzp .35s cubic-bezier(.2,1.6,.4,1)}
#pzc h2{margin:0;font-size:30px;color:#e8590c}#pzc .st{font-size:40px;letter-spacing:4px}#pzc .st i{font-style:normal;display:inline-block;animation:pzs .5s backwards cubic-bezier(.2,1.8,.4,1)}#pzc p{margin:6px 0;font-weight:bold}
@keyframes pzp{0%{transform:scale(.6);opacity:0}100%{transform:scale(1);opacity:1}}@keyframes pzs{0%{transform:scale(3) rotate(-40deg);opacity:0}100%{transform:none;opacity:1}}
#pzm{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);z-index:7;background:#3b2a1aee;color:#fff;font-weight:900;padding:12px 18px;border-radius:14px;font-size:16px;text-align:center;pointer-events:none;width:max-content;max-width:84%}`;
  document.head.appendChild(css);
  const gw = () => document.getElementById('gw');
  window.PZ = {
    // list: [{id, icon, label, fn}]
    bar(list) { const el = document.createElement('div'); el.id = 'pzb'; el.className = 'hide'; for (const b of list) { const x = document.createElement('button'); x.type = 'button'; x.id = 'pz-' + b.id; x.innerHTML = `<em>${b.icon}</em><span>${b.label}</span>`; x.onclick = (e) => { e.stopPropagation(); b.fn(); }; el.appendChild(x); } gw().appendChild(el); },
    show(v) { document.getElementById('pzb').classList.toggle('hide', !v); },
    set(id, label, on = true) { const b = document.getElementById('pz-' + id); b.querySelector('span').textContent = label; b.disabled = !on; },
    say(t, ms = 1500) { document.getElementById('pzm')?.remove(); const m = document.createElement('div'); m.id = 'pzm'; m.setAttribute('role', 'status'); m.innerHTML = t; gw().appendChild(m); setTimeout(() => m.remove(), ms); },
    clear(stage, stars, note, next) { const el = document.createElement('div'); el.id = 'pzc'; el.innerHTML = `<div><h2>ステージ${stage} クリア！</h2><div class="st">${[0, 1, 2].map((i) => `<i style="animation-delay:${0.15 + i * 0.18}s">${i < stars ? '⭐' : '☆'}</i>`).join('')}</div><p>${note}</p><button class="gb m" type="button">つぎへ ▶</button></div>`; gw().appendChild(el); FX.sound('fanfare'); FX.confetti(50); FX.buzz(30); el.querySelector('button').onclick = () => { el.remove(); next(); }; },
    // 進んだところ（ふつうのルールだけ残す）
    at(id) { return Math.max(1, +(localStorage.getItem('stage-' + id) || 1)); }, put(id, n) { if (n > PZ.at(id)) localStorage.setItem('stage-' + id, n); },
    shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    ease: (t) => 1 - (1 - Math.min(1, t)) ** 3,
  };
})();
