// 最初のメッセージ例文メーカー：話題・キーワード・口調から「あいさつ＋相手のプロフィールにふれる＋自分のことを1行＋答えやすい質問1つ」の1通目を作る。入力は送信しない。
'use strict';
const TOP = {
  shumi: { n: '趣味', ph: '例：カフェめぐり', ref: ['プロフィールの「{k}」が気になって、メッセージしました。', '{k}がお好きと書いてあって、思わずメッセージしました。'], me: ['私も最近、{k}に少しハマっています', '{k}、前から気になっていました'], q: ['よく行くお気に入りはありますか？', '始めたきっかけは何だったんですか？', '休みの日はどんなふうに楽しんでいますか？'] },
  food: { n: '食べもの', ph: '例：ラーメン', ref: ['{k}がお好きと書いてあって、メッセージしました。', 'プロフィールの{k}の話が気になって、メッセージしました。'], me: ['私も{k}には目がないです', '私も{k}が好きで、休みの日によく食べに行きます'], q: ['最近おいしかったお店はありますか？', '好きなのはどんな味ですか？', '作るのと食べに行くの、どちらが多いですか？'] },
  travel: { n: '旅行', ph: '例：沖縄', ref: ['{k}の写真、すてきですね！', '{k}に行かれたんですね。写真を見てメッセージしました。'], me: ['私もいつか行ってみたいと思っていました', '私も旅行が好きで、去年は近場をよく回っていました'], q: ['いちばんよかった場所はどこでしたか？', '次に行ってみたい所はありますか？', '旅行はのんびり派ですか、予定ぎっしり派ですか？'] },
  work: { n: '仕事', ph: '例：デザインの仕事', ref: ['{k}をされているんですね。プロフィールを見てメッセージしました。', 'お仕事が{k}と書いてあって、気になってメッセージしました。'], me: ['私はまったく別の仕事なので、どんな毎日なのか気になりました', '私も近い仕事をしているので、勝手に親近感がわきました'], q: ['お仕事でいちばん楽しいのはどんな時ですか？', 'お休みの日はどう過ごすことが多いですか？'] },
  photo: { n: '写真の雰囲気', ph: '例：海', ref: ['{k}の写真、とてもいい雰囲気ですね！', 'プロフィールの{k}の写真が気になって、メッセージしました。'], me: ['見ていてこちらまで楽しくなりました', 'ああいう場所、私も好きです'], q: ['あれはどこで撮ったんですか？', '写真を撮るのはお好きなんですか？'] },
  media: { n: '映画・音楽・本', ph: '例：映画', ref: ['{k}がお好きと書いてあって、メッセージしました。', 'プロフィールの{k}の話が気になって、メッセージしました。'], me: ['私も休みの日はよく{k}にふれています', '私も{k}が好きで、おすすめを探しているところでした'], q: ['最近よかったものはありますか？', '何度もくり返し見たり聴いたりしているものはありますか？'] },
  sport: { n: 'スポーツ・体を動かす', ph: '例：ランニング', ref: ['{k}をされているんですね！', 'プロフィールの{k}が目にとまって、メッセージしました。'], me: ['私も運動不足なので、見習いたいです', '私も少しだけ{k}をしています'], q: ['どれくらいのペースでやっているんですか？', '始めてどれくらいですか？'] },
  pet: { n: '動物', ph: '例：猫', ref: ['{k}の写真、かわいすぎて見入ってしまいました。', '{k}がお好きなんですね！'], me: ['私も{k}が大好きです', '実家で{k}を飼っていたので、なつかしくなりました'], q: ['お名前は何ていうんですか？', 'いっしょに暮らしてどれくらいですか？'] },
};
const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rec = (k) => BLOG[k] ? `<a class="rec" href="${BLOG[k].u}" target="_blank" rel="noopener"><span class="badge">ブログ</span><b>${esc(BLOG[k].t)}</b></a>` : '';
const pk = (a) => a[Math.floor(Math.random() * a.length)];
let st = { t: 'shumi', k: '', tone: 'polite' };
function make() {
  const tp = TOP[st.t], k = st.k.trim() || tp.ph.replace('例：', ''), f = (s) => s.replaceAll('{k}', k);
  const hi = st.tone === 'polite' ? pk(['はじめまして！マッチありがとうございます。', 'はじめまして、マッチありがとうございます😊']) : pk(['はじめまして！マッチありがとうございます😊', 'マッチありがとうございます！']);
  let q = pk(tp.q);
  if (st.tone === 'casual') q = q.replace(/はありますか？/, 'ってある？').replace(/ていますか？/, 'てる？').replace(/ますか？/, 'る？').replace(/んですか？/, 'の？').replace(/でしたか？/, 'だった？').replace(/ですか？/, '？').replace(/多いる？/, '多い？');
  return `${hi}\n${f(pk(tp.ref))}\n${f(pk(tp.me))}。\n${q}`;
}
function view() {
  app.innerHTML = `<h1>✉️ 最初のメッセージ<br>例文メーカー</h1><p class="lead">返信が来やすい1通目は「相手のプロフィールにふれる＋自分のことを1行＋答えやすい質問を1つ」。選ぶだけで例文を作ります。</p>
  <div class="card"><div class="lbl">相手のプロフィールで気になったのは？</div><div class="chips">${Object.entries(TOP).map(([k, t]) => `<button class="chip ${st.t === k ? 'on' : ''}" data-t="${k}">${t.n}</button>`).join('')}</div>
  <div class="lbl">具体的には？（なくてもOK）</div><input type="text" id="kw" maxlength="20" placeholder="${TOP[st.t].ph}" value="${esc(st.k)}">
  <div class="lbl">口調</div><div class="chips"><button class="chip ${st.tone === 'polite' ? 'on' : ''}" data-tone="polite">ていねい</button><button class="chip ${st.tone === 'casual' ? 'on' : ''}" data-tone="casual">少しくだけて</button></div></div>
  <div class="msg" id="msg"></div>
  <button class="btn" id="again">ほかの例文にする</button><button class="btn sub" id="copy">コピーする</button>
  <div class="card"><h2 style="margin-top:0">送る前にチェック</h2><ul><li>長すぎない？（スマホで3〜4行が目安）</li><li>質問は1つだけ？（質問ぜめにしない）</li><li>いきなり「会いませんか」「LINE教えて」はまだ早い</li><li>相手の名前やプロフィールの言葉を、自分の言葉に直した？</li></ul></div>
  <h2>返信が来ないときに読む記事</h2>${rec('m149')}${rec('m58')}${rec('m92')}${rec('m131')}${rec('m112')}
  <a class="rec" href="../matchshindan/"><span class="badge">NEW</span><b>💞 マッチングアプリの選び方診断</b><small>5問で、目的に合う選び方が分かります</small></a>
  <a class="rec" href="../kotowari/"><b>🙇 断り方の台本メーカー</b><small>誘いを角を立てずに断る文面も作れます</small></a>
  <div id="others"></div>`;
  const out = () => (document.getElementById('msg').textContent = make());
  app.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { st.t = b.dataset.t; st.k = ''; view(); }));
  app.querySelectorAll('[data-tone]').forEach((b) => (b.onclick = () => { st.tone = b.dataset.tone; st.k = document.getElementById('kw').value; view(); }));
  document.getElementById('kw').oninput = (e) => { st.k = e.target.value; out(); };
  document.getElementById('again').onclick = out;
  document.getElementById('copy').onclick = async () => { try { await navigator.clipboard.writeText(document.getElementById('msg').textContent); toastMsg('コピーしました。自分の言葉に直してから送ってね'); } catch { toastMsg('コピーできませんでした'); } };
  renderOthers(document.getElementById('others'), 'firstmsg', 4);
  out();
}
view();
