// 全アプリ共通：アプリ一覧・相互リンク・シェア・流入元（?from=）の引き継ぎ。
// 新しいアプリはここの APPS に1行足すと、トップページとほかの全アプリの「ほかのアプリ」に出る。
'use strict';
window.APPS = [
  { id: 'iro', path: 'iro/', emoji: '🧶', name: '毛糸の色分け', desc: '同じ色をかごに集めよう。全部かならず解ける', cat: 'game', isNew: true },
  { id: 'kataduke', path: 'kataduke/', emoji: '🧺', name: 'おかたづけ', desc: '同じ物3つで消える。棚があふれる前に片づけよう', cat: 'game', isNew: true },
  { id: 'bus', path: 'bus/', emoji: '🚌', name: '猫バス駐車場', desc: '矢印どおりにしか進めない。どのバスから出す？', cat: 'game', isNew: true },
  { id: 'shiire', path: 'shiire/', emoji: '📦', name: '仕入れの利益計算', desc: '手数料と送料を引いて、いくら残る？ ノートつき', cat: 'tool', isNew: true },
  { id: 'nedan', path: 'nedan/', emoji: '🗾', name: '街の値段くらべ', desc: '同じ物でも街でこんなにちがう。81の街・約390品目', cat: 'tool', isNew: true },
  { id: 'kotoba', path: 'kotoba/', emoji: '📈', name: '毎年くる言葉カレンダー', desc: '79の言葉と、記事や動画を作り始める日', cat: 'tool', isNew: true },
  { id: 'bouei', path: 'bouei/', emoji: '🧶', name: 'もふもふ防衛隊', desc: '撃って、増やして、合体。猫の部隊で町を守れ', cat: 'game', isNew: true },
  { id: 'mikuji', path: 'mikuji/', emoji: '⛩️', name: '猫みくじ 2027', desc: '1日1回。猫が今日の運勢を教えてくれます', cat: 'neko', isNew: true },
  { id: 'nenmatsu', path: 'nenmatsu/', emoji: '🎍', name: '年末年始 猫タイプ診断', desc: 'お正月、あなたはどんな猫になる？', cat: 'shindan', isNew: true },
  { id: 'irochigai', path: 'irochigai/', emoji: '🔍', name: '色ちがい猫さがし', desc: '1匹だけ色がちがう猫を60秒で何匹見つけられる？', cat: 'game', isNew: true },
  { id: 'nanbiki', path: 'nanbiki/', emoji: '🔢', name: '何匹いた？', desc: '一瞬だけ出る猫を数えよう。犬はかぞえない', cat: 'game', isNew: true },
  { id: 'jump', path: 'jump/', emoji: '🥒', name: '猫ジャンプ', desc: 'きゅうりをよけて、どこまで走れる？', cat: 'game', isNew: true },
  { id: 'furimuku', path: 'furimuku/', emoji: '🙈', name: 'ボス猫がふりむくまで', desc: '見つからずに、ちゅ〜るまで近づけ', cat: 'game', isNew: true },
  { id: 'neko', path: 'neko/', emoji: '🐱', name: '猫タワー', desc: 'ゆれる猫をタップで落として、どこまで積めるか', cat: 'game' },
  { id: 'gate', path: 'gate/', emoji: '🚪', name: '猫が増えるゲート', desc: '左か右か。猫を増やしてボスに勝て', cat: 'game', isNew: true },
  { id: 'race', path: 'race/', emoji: '🐾', name: '猫ビー玉レース', desc: '肉球パンチで応援して1着に。いつ使うかが作戦', cat: 'game', isNew: true },
  { id: 'punch', path: 'punch/', emoji: '🐾', name: '猫パンチ反射神経', desc: '出てきた猫だけタップ。犬はダメ', cat: 'game', isNew: true },
  { id: 'merge', path: 'merge/', emoji: '🧶', name: '子猫を合体', desc: '同じ猫を合わせて大きく。どこまで育つ？', cat: 'game', isNew: true },
  { id: 'nekoshindan', path: 'nekoshindan/', emoji: '🐈', name: 'あなたを猫にたとえると', desc: '6問で分かる、あなたの中の猫', cat: 'shindan', isNew: true },
  { id: 'keiba', path: 'keiba/', emoji: '🏇', name: 'AIが1000回走らせた競馬', desc: 'AIの1000回の結果と、あなたの予想を勝負', cat: 'keiba' },
  { id: 'shindan', path: 'shindan/', emoji: '🧭', name: 'AI副業の向き・不向き診断', desc: '8問で、あなたに合う始め方が分かる', cat: 'shindan' },
  { id: 'ayashii', path: 'ayashii/', emoji: '🚨', name: '怪しい副業チェッカー', desc: '募集文を貼るだけ。危ない言葉に印がつく', cat: 'tool', isNew: true },
  { id: 'kotowari', path: 'kotowari/', emoji: '🙇', name: '断り方の台本メーカー', desc: '場面を選ぶと、角が立たない断り文が出る', cat: 'tool', isNew: true },
  { id: 'keibaquiz', path: 'keibaquiz/', emoji: '⏱️', name: '歴代勝ち馬 どっちが速い？', desc: '有馬記念・ダービーなどの勝ちタイムで10問', cat: 'keiba', isNew: true },
  { id: 'aishigoto', path: 'aishigoto/', emoji: '🤖', name: '仕事、AIに任せられる度', desc: 'ふだんの作業を選ぶと、AIに任せられる割合が出る', cat: 'shindan', isNew: true },
  { id: 'fukusagashi', path: 'fukusagashi/', emoji: '🔎', name: '副業の探し方診断', desc: '5問で、あなたに合う副業の探し方が分かる', cat: 'guide', isNew: true },
  { id: 'jikyu', path: 'jikyu/', emoji: '💴', name: '副業の本当の時給計算', desc: '準備ややり直しの時間までふくめた時給は？', cat: 'guide', isNew: true },
  { id: 'matchshindan', path: 'matchshindan/', emoji: '💞', name: 'マッチングアプリの選び方診断', desc: '人気より目的で選ぶ。5問で分かる', cat: 'guide', isNew: true },
  { id: 'firstmsg', path: 'firstmsg/', emoji: '✉️', name: '最初のメッセージ例文メーカー', desc: '返しやすい1通目を、選ぶだけで作る', cat: 'guide', isNew: true },
  { id: 'jikka', path: 'jikka/', emoji: '🏠', name: '実家のこと、やることの順番', desc: '帰省・入院・介護の相談。状況を選ぶと順番が出る', cat: 'tool', isNew: true },
  { id: 'sumaho', path: 'sumaho/', emoji: '📱', name: 'スマホ困りごと、直す順番', desc: '容量・電池・機種変更・あやしいSMS', cat: 'tool', isNew: true },
];
window.LINKS = {
  ytNeko: 'https://www.youtube.com/@mimi_tama_zizi',
  ytMain: 'https://www.youtube.com/@hukugyou-mania',
  ytKeiba: 'https://www.youtube.com/@つぶみ-c3t',
  noteMain: 'https://note.com/light_tern636',
  noteKeiba: 'https://note.com/ready_auk3473',
  noteChiho: 'https://note.com/douga_syousetsu',
  noteMiwake: 'https://note.com/miwakemiwake',
  noteReibun: 'https://note.com/reibunreibun',
  coconala: 'https://coconala.com/users/5365528',
};

(function () {
  const here = location.pathname.replace(/\/index\.html$/, '/');
  const root = (() => { const m = here.match(/^(.*\/)[^/]+\/$/); return document.currentScript?.dataset.root || (m ? m[1] : '/'); })();
  // 流入元：?from=yt-neko などを覚えておき、ほかのアプリへ移っても引き継ぐ（あとで数えるとき用）
  const q = new URLSearchParams(location.search);
  if (q.get('from')) sessionStorage.setItem('from', q.get('from'));
  window.APP_ROOT = root;
  window.appUrl = (a) => root + a.path + (sessionStorage.getItem('from') ? `?from=${encodeURIComponent(sessionStorage.getItem('from'))}` : '');

  // 「ほかのアプリ」：今いるアプリ以外を、同じ種類を先に出す
  window.renderOthers = function (el, currentId, max = 6) {
    if (!el) return;
    const cur = APPS.find((a) => a.id === currentId);
    const list = APPS.filter((a) => a.id !== currentId).sort((a, b) => (b.cat === cur?.cat) - (a.cat === cur?.cat) || (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)).slice(0, max);
    el.innerHTML = `<div class="oa-h">ほかのアプリ（登録なし・無料）</div>` + list.map((a) => `<a class="oa" href="${appUrl(a)}"><span class="oa-e">${a.emoji}</span><span><b>${a.name}</b><small>${a.desc}</small></span></a>`).join('') + `<a class="oa all" href="${root}">ぜんぶ見る →</a>`;
  };

  // シェア：スマホは共有メニュー、PCはコピー
  window.shareResult = async function (text, url) {
    url = url || location.origin + location.pathname;
    countEvent('share');
    try { if (navigator.share) { await navigator.share({ text, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); toastMsg('コピーしました。SNSに貼り付けてね'); } catch { prompt('コピーしてください', `${text}\n${url}`); }
  };
  window.toastMsg = function (s) {
    let el = document.getElementById('oa-toast');
    if (!el) { el = document.createElement('div'); el.id = 'oa-toast'; document.body.appendChild(el); }
    el.textContent = s; el.className = 'show'; clearTimeout(el._t); el._t = setTimeout(() => (el.className = ''), 1900);
  };

  // アクセスを数える（GoatCounter・Cookieなし）。公開先（sidejob123.github.io）でだけ動く。
  // 数える名前は GC_CODE。登録した名前が違ったらここ1か所を直す。
  const GC_CODE = 'sidejob123-apps';
  const from = sessionStorage.getItem('from');
  window.goatcounter = { path: (p) => p.replace(/\?.*$/, '') + (from ? `?from=${from}` : '') }; // どこから来たか（?from=yt-型名 など）を残す
  if (location.hostname === 'sidejob123.github.io') {
    const gc = document.createElement('script'); gc.async = true; gc.src = 'https://gc.zgo.at/count.js';
    gc.dataset.goatcounter = `https://${GC_CODE}.goatcounter.com/count`; document.head.appendChild(gc);
  }
  // 出来事（シェア・外へのリンク）も数える。名前は「share-アプリ名」「out-行き先」
  const appId = (here.match(/^\/([^/]+)\//) || [, 'top'])[1];
  window.countEvent = (name) => { try { window.goatcounter?.count?.({ path: `${name}-${appId}`, title: name, event: true }); } catch {} };
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="http"]'); if (!a || a.host === location.host) return;
    const h = a.host.includes('note.com') ? 'note' : a.host.includes('youtube') ? 'youtube' : a.host.includes('coconala') ? 'coconala' : a.host;
    countEvent('out-' + h);
  }, true);

  const css = document.createElement('style');
  css.textContent = `.oa-h{font-weight:bold;font-size:14px;margin:18px 0 6px;color:inherit;opacity:.8}
.oa{display:flex;gap:10px;align-items:center;padding:10px 12px;margin:6px 0;border-radius:12px;background:#fff;border:1px solid #e5e7eb;color:#1f2937;text-decoration:none;text-align:left}
.oa-e{font-size:26px}.oa b{display:block;font-size:14px}.oa small{color:#6b7280;font-size:12px}
.oa.all{justify-content:center;font-weight:bold;font-size:13px;color:#4f46e5}
#oa-toast{position:fixed;left:50%;bottom:30px;transform:translateX(-50%);background:#111827;color:#fff;padding:10px 16px;border-radius:20px;font-size:14px;opacity:0;pointer-events:none;transition:opacity .2s;z-index:99}
#oa-toast.show{opacity:1}`;
  document.head.appendChild(css);
})();

// ===== 演出（音・振動・紙吹雪・結果発表）と、結果を画像にしてシェア =====
(function () {
  // 音：ブラウザの中で作る短い音。右上のボタンで消せる（この端末に保存）
  let ac = null;
  const on = () => localStorage.getItem('snd') !== 'off';
  const tone = (f, t0, d, type = 'sine', vol = 0.12, f2) => {
    const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d);
    g.gain.setValueAtTime(vol, s); g.gain.exponentialRampToValueAtTime(0.001, s + d);
    o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + 0.02);
  };
  const SND = {
    tap: () => tone(660, 0, 0.06, 'triangle', 0.06),
    good: () => { tone(880, 0, 0.09, 'triangle'); tone(1320, 0.07, 0.12, 'triangle'); },
    bad: () => tone(220, 0, 0.25, 'sawtooth', 0.07, 110),
    coin: () => { tone(988, 0, 0.07, 'square', 0.05); tone(1319, 0.06, 0.18, 'square', 0.05); },
    jump: () => tone(400, 0, 0.15, 'triangle', 0.08, 800),
    drop: () => tone(300, 0, 0.12, 'sine', 0.12, 120),
    over: () => { tone(523, 0, 0.18, 'triangle'); tone(392, 0.16, 0.18, 'triangle'); tone(262, 0.32, 0.35, 'triangle'); },
    fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, i === 3 ? 0.45 : 0.12, 'triangle', 0.1)),
    drum: () => { for (let i = 0; i < 10; i++) tone(140 + i * 8, i * 0.09, 0.07, 'square', 0.03); },
  };
  window.FX = {
    sound(name) { if (!on()) return; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); SND[name]?.(); } catch {} },
    buzz(ms = 20) { try { if (on()) navigator.vibrate?.(ms); } catch {} },
    soundOn: on,
    toggleSound() { localStorage.setItem('snd', on() ? 'off' : 'on'); document.querySelectorAll('.fx-snd').forEach((b) => (b.textContent = on() ? '🔊' : '🔇')); if (on()) FX.sound('good'); },
    confetti(n = 90) {
      const c = document.createElement('canvas'); c.className = 'fx-conf'; document.body.appendChild(c);
      const d = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * d; c.height = innerHeight * d; const x = c.getContext('2d'); x.scale(d, d);
      const col = ['#ff922b', '#fcc419', '#51cf66', '#339af0', '#f06595', '#845ef7'];
      const P = Array.from({ length: n }, () => ({ x: innerWidth / 2 + (Math.random() - 0.5) * 80, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 11 - 4, r: Math.random() * 6, c: col[Math.floor(Math.random() * 6)], s: 5 + Math.random() * 6 }));
      let t = 0; const f = () => { t++; x.clearRect(0, 0, innerWidth, innerHeight); for (const p of P) { p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += 0.15; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); } t < 150 ? requestAnimationFrame(f) : c.remove(); }; f();
    },
    countUp(el, to, fmt = (v) => v) { const n = parseFloat(String(to).replace(/[^\d.]/g, '')); if (!isFinite(n) || n === 0) { el.textContent = fmt(to); return; } const t0 = performance.now(), dur = Math.min(900, 250 + n * 25); const f = (now) => { const k = Math.min(1, (now - t0) / dur); el.textContent = k < 1 ? String(to).replace(/[\d.]+/, Math.round(n * (1 - (1 - k) ** 3))) : String(to); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); },
    // 結果発表：少しためてから出す（診断用）
    suspense(fn, label = '診断中') {
      const el = document.createElement('div'); el.className = 'fx-sus'; el.innerHTML = `<div><div class="fx-sus-e">🐾</div><b>${label}<span class="fx-dots"></span></b></div>`; document.body.appendChild(el);
      FX.sound('drum'); setTimeout(() => { el.remove(); fn(); FX.sound('fanfare'); FX.buzz(40); FX.confetti(70); }, 1100);
    },
  };
  // ボタンを押したときの小さな音（診断・ツール）
  document.addEventListener('click', (e) => { if (e.target.closest?.('button, .opt, .chip')) FX.sound('tap'); }, true);
  // 音のオン・オフボタン（右上）
  addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('button'); b.className = 'fx-snd'; b.setAttribute('aria-label', '音のオン・オフ'); b.textContent = on() ? '🔊' : '🔇';
    b.onclick = (e) => { e.stopPropagation(); FX.toggleSound(); }; document.body.appendChild(b);
  });
  // このアプリを遊んだ記録（トップの「遊んだ」印に使う）
  try { const id = (location.pathname.match(/^\/([^/]+)\//) || [])[1]; if (id && APPS.some((a) => a.id === id)) { const p = JSON.parse(localStorage.getItem('played') || '{}'); p[id] = Date.now(); localStorage.setItem('played', JSON.stringify(p)); } } catch {}
  // ホーム画面に追加できるように
  for (const [rel, href] of [['manifest', APP_ROOT + 'manifest.webmanifest'], ['apple-touch-icon', APP_ROOT + 'icon-180.png'], ['icon', APP_ROOT + 'icon-192.png']]) { if (!document.querySelector(`link[rel="${rel}"]`)) { const l = document.createElement('link'); l.rel = rel; l.href = href; document.head.appendChild(l); } }

  // ===== 結果カード（画像）を作ってシェア =====
  const wrap = (x, s, maxW) => { const out = []; let line = ''; for (const ch of s) { if (ch === '\n') { out.push(line); line = ''; continue; } if (x.measureText(line + ch).width > maxW) { out.push(line); line = ch; } else line += ch; } if (line) out.push(line); return out; };
  window.makeCard = function ({ app, emoji, big, sub, color = '#ff922b', color2 }) {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1080; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 1080, 1080); g.addColorStop(0, color); g.addColorStop(1, color2 || '#1f2937'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
    x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc((i * 211) % 1080, (i * 337) % 1080, 40 + (i % 4) * 30, 0, 7); x.fill(); }
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(70, 150, 940, 760, 48); x.fill();
    const F = '"BIZ UDPGothic","Hiragino Sans","Noto Sans JP",sans-serif'; x.textAlign = 'center';
    x.fillStyle = '#fff'; x.font = `900 46px ${F}`; x.fillText(app, 540, 105);
    x.font = `130px ${F}`; x.fillText(emoji || '🐱', 540, 320);
    x.fillStyle = color2 || color; let fs = [...big].length <= 6 ? 180 : [...big].length <= 10 ? 120 : 96; x.font = `900 ${fs}px ${F}`; let L = wrap(x, big, 860); while ((L.length > 2 || x.measureText(L[0]).width > 860) && fs > 52) { fs -= 8; x.font = `900 ${fs}px ${F}`; L = wrap(x, big, 860); }
    L = L.slice(0, 3); const y0 = 380 + fs * 0.9; L.forEach((l, i) => x.fillText(l, 540, y0 + i * (fs + 12)));
    if (sub) { x.fillStyle = '#374151'; x.font = `bold 44px ${F}`; wrap(x, sub, 820).slice(0, 2).forEach((l, i) => x.fillText(l, 540, y0 + (L.length - 1) * (fs + 12) + 80 + i * 56)); }
    x.fillStyle = color; x.font = `900 40px ${F}`; x.fillText('あなたもやってみて 👉', 540, 870);
    x.fillStyle = '#fff'; x.font = `bold 38px ${F}`; x.fillText('sidejob123.github.io', 540, 1000); x.font = `bold 28px ${F}`; x.fillText('登録なし・無料のアプリ集', 540, 1045);
    return c;
  };
  const shareSheet = (text, url, card) => {
    const old = document.getElementById('fx-sheet'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'fx-sheet';
    const cv = makeCard(card), img = cv.toDataURL('image/png');
    const t = encodeURIComponent(text), u = encodeURIComponent(url);
    el.innerHTML = `<div class="fx-sh"><button class="fx-x" aria-label="とじる">×</button><b>結果をシェア</b><img src="${img}" alt="結果の画像">
<div class="fx-g"><button data-a="img">📷 画像つきで送る</button><a href="https://twitter.com/intent/tweet?text=${t}&url=${u}" target="_blank" rel="noopener">𝕏 ポスト</a><a href="https://social-plugins.line.me/lineit/share?url=${u}&text=${t}" target="_blank" rel="noopener">LINE</a><button data-a="copy">🔗 コピー</button><a href="${img}" download="result.png">⬇ 画像を保存</a></div></div>`;
    document.body.appendChild(el);
    el.onclick = (e) => { if (e.target === el || e.target.classList.contains('fx-x')) el.remove(); };
    el.querySelector('[data-a=copy]').onclick = async () => { try { await navigator.clipboard.writeText(`${text}\n${url}`); toastMsg('コピーしました'); } catch { prompt('コピーしてください', `${text}\n${url}`); } };
    el.querySelector('[data-a=img]').onclick = () => cv.toBlob(async (b) => {
      const f = new File([b], 'result.png', { type: 'image/png' });
      try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text: `${text}\n${url}` }); return; } if (navigator.share) { await navigator.share({ text, url }); return; } } catch { return; }
      toastMsg('この端末では画像の共有ができません。「画像を保存」を使ってね');
    });
    el.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => countEvent('share-' + (a.textContent.includes('LINE') ? 'line' : a.textContent.includes('ポスト') ? 'x' : 'save'))));
  };
  // shareResult(text, url, card) の card があれば画像つきのシートを出す。なければ、そのアプリの名前と文から自動で作る
  const plain = window.shareResult;
  window.shareResult = function (text, url, card) {
    url = url || location.origin + location.pathname;
    const id = (location.pathname.match(/^\/([^/]+)\//) || [])[1], a = APPS.find((x) => x.id === id);
    const CC = { game: ['#ff922b', '#e8590c'], neko: ['#ff922b', '#e8590c'], shindan: ['#845ef7', '#5f3dc4'], keiba: ['#1e3a8a', '#0b1220'], tool: ['#15aabf', '#0b7285'], guide: ['#f06595', '#a61e4d'] }[a?.cat] || ['#ff922b', '#1f2937'];
    if (!card) return plain(text, url);
    countEvent('share');
    shareSheet(text, url, Object.assign({ app: a?.name || document.title, emoji: a?.emoji, big: text.split('\n')[0].replace(/#\S+/g, '').trim(), color: CC[0], color2: CC[1] }, card || {}));
  };

  const css = document.createElement('style');
  css.textContent = `.fx-snd{position:fixed;top:8px;right:8px;z-index:60;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.85);box-shadow:0 2px 6px rgba(0,0,0,.15);font-size:18px;cursor:pointer}
.fx-conf{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:80}
.fx-sus{position:fixed;inset:0;z-index:90;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center;text-align:center;font-size:22px;animation:fxin .2s}
.fx-sus-e{font-size:64px;animation:fxbounce .5s infinite alternate}
.fx-dots::after{content:'';animation:fxdots 1s steps(4) infinite}
@keyframes fxdots{0%{content:''}25%{content:'.'}50%{content:'..'}75%{content:'...'}}
@keyframes fxbounce{from{transform:translateY(0) rotate(-8deg)}to{transform:translateY(-14px) rotate(8deg)}}
@keyframes fxin{from{opacity:0}to{opacity:1}}
@keyframes fxpop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}
#fx-sheet{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;animation:fxin .15s}
.fx-sh{position:relative;width:100%;max-width:480px;background:#fff;border-radius:20px 20px 0 0;padding:16px 16px 24px;text-align:center;color:#1f2937;font-family:"BIZ UDPGothic","Hiragino Sans","Noto Sans JP",sans-serif;max-height:92vh;overflow:auto}
.fx-sh img{display:block;width:72%;max-width:300px;margin:10px auto;border-radius:14px;box-shadow:0 4px 14px rgba(0,0,0,.2)}
.fx-x{position:absolute;right:10px;top:8px;border:0;background:none;font-size:26px;cursor:pointer;color:#6b7280}
.fx-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.fx-g>*{display:block;padding:12px 6px;border-radius:12px;border:2px solid #e5e7eb;background:#fff;font:bold 15px inherit;font-family:inherit;color:#1f2937;text-decoration:none;cursor:pointer}
.fx-g>[data-a=img]{grid-column:1/3;background:#1f2937;color:#fff;border-color:#1f2937}`;
  document.head.appendChild(css);
})();
