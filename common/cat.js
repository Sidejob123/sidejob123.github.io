// 共通の猫の絵と小道具（COATS・drawCat・rnd・pick・textOut）。
'use strict';
(function () {
  window.COATS = [
    { b: '#f6a04d', s: '#d9772b' }, { b: '#fafafa', s: '#d6d6d6' }, { b: '#3a3a3a', s: '#222' },
    { b: '#c9c2b8', s: '#8f877c' }, { b: '#f3d9b1', s: '#c9a77a' }, { b: '#9a9a9a', s: '#6f6f6f' },
  ];
  // 香箱座りの猫。(x, yb)＝下の中央。mood: idle/happy/scared/angry/sleep
  window.drawCat = function (ctx, x, yb, w, h, coat, mood = 'idle', rot = 0) {
    ctx.save(); ctx.translate(x, yb); ctx.rotate(rot);
    const L = -w / 2, T = -h;
    ctx.strokeStyle = coat.s; ctx.lineWidth = Math.max(3, w * 0.08); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(w / 2 - 6, -h * 0.22); ctx.quadraticCurveTo(w / 2 + w * 0.16, -h * 0.3, w / 2 + w * 0.09, -h * 0.65); ctx.stroke();
    ctx.fillStyle = coat.b; ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = Math.max(1.5, w * 0.028);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * w * 0.32, T + h * 0.13); ctx.lineTo(s * w * 0.22, T - h * 0.28); ctx.lineTo(s * w * 0.08, T + h * 0.09); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.beginPath(); ctx.roundRect(L, T, w, h, [h * 0.55, h * 0.55, h * 0.26, h * 0.26]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = coat.s; for (const dx of [-0.18, 0, 0.18]) { ctx.beginPath(); ctx.ellipse(dx * w, T + h * 0.09, w * 0.04, h * 0.15, 0, 0, 7); ctx.fill(); }
    const ey = T + h * 0.45, ex = w * 0.15, k = w / 88;
    ctx.strokeStyle = ctx.fillStyle = '#2b1d10'; ctx.lineWidth = 2.5 * k;
    if (mood === 'scared') for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * ex + s * 4 * k, ey - 4 * k); ctx.lineTo(s * ex - s * 4 * k, ey); ctx.lineTo(s * ex + s * 4 * k, ey + 4 * k); ctx.stroke(); }
    else if (mood === 'happy') for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * ex, ey + 2 * k, 4.5 * k, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else if (mood === 'sleep') for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * ex, ey - 2 * k, 4.5 * k, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); }
    else if (mood === 'angry') for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * ex, ey, 3.2 * k, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(s * (ex + 6 * k), ey - 8 * k); ctx.lineTo(s * (ex - 5 * k), ey - 4 * k); ctx.stroke(); }
    else for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * ex, ey, 3.2 * k, 0, 7); ctx.fill(); }
    ctx.lineWidth = 1.8 * k; ctx.beginPath(); ctx.arc(-3 * k, ey + 8 * k, 3 * k, 0, Math.PI); ctx.arc(3 * k, ey + 8 * k, 3 * k, 0, Math.PI); ctx.stroke();
    ctx.fillStyle = '#ff8fab88'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * (ex + 9 * k), ey + 6 * k, 5 * k, 3 * k, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  };
  window.rnd = (a, b) => a + Math.random() * (b - a);
  window.pick = (a) => a[Math.floor(Math.random() * a.length)];
  window.textOut = function (ctx, s, x, y, size, color, stroke = '#fff') {
    ctx.font = `900 ${size}px sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = size / 5; ctx.strokeStyle = stroke; ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y);
  };
})();
