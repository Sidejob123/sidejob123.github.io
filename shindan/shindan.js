// AI副業の向き・不向き診断。紹介先は実際に出している note 記事・ココナラ出品・YouTube だけ（2026-12-23 時点の posted-log・coconala-listing-specs から）。
'use strict';
const YT_MAIN = 'https://www.youtube.com/@hukugyou-mania';
const CC_PROFILE = 'https://coconala.com/users/5365528';

const TYPES = {
  jido: {
    emoji: '🤖', name: '仕事まるごと自動化タイプ', tag: '会社の作業を、AIで減らすのが向いています',
    text: 'ふだんパソコンで同じような作業をしていて、そこを楽にしたい人です。いきなり副業で売るより、まず自分の仕事でAIを使いこなすほうが近道になりやすいタイプ。使いこなせたこと自体が、あとで「教える」「代わりにやる」という形の副業の材料になります。',
    steps: ['毎日くり返している作業を3つ書き出す', 'そのうち1つをChatGPTやCopilotに手伝わせてみる', 'うまくいった手順をメモに残す（あとで人に教えられる形にする）'],
    recs: [
      { k: 'pay', label: 'note 980円', title: 'Copilotを200人の会社員に広めた担当者のFAQ集：社内で一番よく聞かれる9問と、私の実際の答え', url: 'https://note.com/light_tern636/n/n9ec6827b3d1b' },
      { k: 'pay', label: 'note 980円', title: 'カスタムGPTで作っていたボットをClaudeで作り直す：移行チェックリスト（有料版）', url: 'https://note.com/light_tern636/n/n8beabc15cc2f' },
      { k: 'cc', label: 'ココナラ', title: 'ChatGPTとCopilotを60分で教えます', url: 'https://coconala.com/services/4209036' },
    ],
  },
  excel: {
    emoji: '📊', name: '表計算の自動化タイプ', tag: 'Excel・スプレッドシートの手作業を減らすのが向いています',
    text: '表の転記、集計、コピー＆貼り付けに時間を取られている人です。Power Automate や GAS（Googleのスプレッドシートを動かす仕組み）は、一度組めば毎日の手間が減るので効果が見えやすい分野。困っている人が多いので、できるようになると頼まれる側にも回れます。',
    steps: ['毎週やっている表の作業を1つ選ぶ', '「どこから・どこへ・何を」写しているかを書き出す', 'AIに「この作業をGASで自動にしたい」と相談して、小さく試す'],
    recs: [
      { k: 'pay', label: 'note 100円', title: '【点検は3か所】Power Automate × Excel 転記フローが動かない時の手順', url: 'https://note.com/light_tern636/n/n10e8f3f9f62b' },
      { k: 'pay', label: 'note 500円', title: 'Windowsタスクスケジューラで自動化を組む時の地味な落とし穴', url: 'https://note.com/light_tern636/n/ncc5841175dea' },
      { k: 'cc', label: 'ココナラ', title: 'GASでスプレッドシート作業を自動化します', url: 'https://coconala.com/services/4467322' },
    ],
  },
  hasshin: {
    emoji: '✍️', name: '発信コツコツタイプ', tag: 'ブログ・note・SNSで発信を育てるのが向いています',
    text: '文章を書くのが苦にならず、少しずつ積み上げられる人です。発信は結果が出るまで時間がかかりますが、AIに下書きや整理を手伝わせると続けやすくなります。いきなり有料にせず、無料で読まれる記事を増やしてから有料を足す順番がおすすめです。',
    steps: ['書けるテーマを3つ決める（仕事・趣味・失敗談など）', 'AIに見出しを作らせて、中身は自分の体験で書く', '週1本を1か月続けて、どの記事が読まれたか見る'],
    recs: [
      { k: 'pay', label: 'note 500円', title: 'noteで有料記事を書く時、無料パートと有料パートの分け方', url: 'https://note.com/light_tern636/n/n82426268d1c6' },
      { k: 'pay', label: 'note 500円', title: 'Amebaブログで発信を始めてから気づいたプラットフォームごとの違い', url: 'https://note.com/light_tern636/n/n05191cf69978' },
      { k: 'cc', label: 'ココナラ', title: 'Claudeでブログ・SNS投稿を自動化します', url: 'https://coconala.com/services/3686985' },
    ],
  },
  skill: {
    emoji: '🛒', name: 'スキル販売タイプ', tag: 'できることを、ココナラなどで売るのが向いています',
    text: 'お客さんとのやりとりが苦にならず、自分の得意を形にできる人です。スキル販売は始めやすい一方で、出品しただけでは売れない時期もあります。売れた理由・売れなくなった理由を数字で見ていくのが続けるコツです。',
    steps: ['人に頼まれたことがある作業を書き出す', '「誰の・どんな困りごとを・どれくらいで」解決するか1行で書く', '似た出品を5つ見て、自分ならではの点を1つ決める'],
    recs: [
      { k: 'pay', label: 'note 500円', title: 'ココナラで売れない。平均2万円で14件売れたあと0件になったので、記録を全部数え直した', url: 'https://note.com/quick_harte2469/n/nfaae43c61510' },
      { k: 'cc', label: 'ココナラ', title: '出品の一覧（実際に出しているもの）', url: CC_PROFILE },
    ],
  },
  shincho: {
    emoji: '🔍', name: '慎重スタートタイプ', tag: 'まず「怪しい話」を見分けるところからが向いています',
    text: 'まだ時間やお金をかける前の段階で、失敗したくない気持ちが強い人です。副業の世界には、申し込む前に確かめたほうがいい話も多くあります。最初は見分け方を身につけて、0円でできることから小さく試すのがおすすめです。',
    steps: ['「簡単に稼げる」「今だけ」という言葉が出たら一度止まる', '申し込む前に、販売ページの確認チェック表で見る', 'まずは0円でできる作業（AIを使った自分の作業の効率化など）から試す'],
    recs: [
      { k: 'free', label: 'note 無料', title: '副業の申し込みボタンを押す前に見る、販売ページの確認チェック表', url: 'https://note.com/miwakemiwake/n/n87f7ef45cbe9' },
      { k: 'free', label: 'note 無料', title: 'SNSのDMで来た副業の勧誘、確認する3つのポイント（チェック表つき）', url: 'https://note.com/miwakemiwake/n/ne741726290a0' },
      { k: 'pay', label: 'note 300円', title: '【データ入力】今日の新着18件を読んだら、本当に入力の仕事は9件だけだった', url: 'https://note.com/quick_harte2469/n/na2b8727a3fa0' },
    ],
  },
};
const ORDER = ['jido', 'excel', 'hasshin', 'skill', 'shincho'];

const QS = [
  ['副業に使えそうな時間は？', [['平日の夜に30分くらい', { shincho: 1, jido: 1 }], ['週末にまとめて', { hasshin: 1, skill: 1 }], ['毎日1〜2時間', { hasshin: 2, skill: 1 }], ['まだ分からない', { shincho: 2 }]]],
  ['今の仕事でのパソコンの使い方は？', [['毎日Excelやスプレッドシートを触る', { excel: 2 }], ['メール・チャット・資料作りが中心', { jido: 2 }], ['デザインや文章を作る', { skill: 2, hasshin: 1 }], ['ほとんど使わない', { shincho: 1, hasshin: 1 }]]],
  ['ChatGPTなどのAIは？', [['ほぼ毎日使っている', { jido: 1, skill: 1 }], ['たまに使う', { hasshin: 1, excel: 1 }], ['ほとんど使ったことがない', { shincho: 2 }], ['会社では禁止・制限されている', { excel: 1, jido: 1 }]]],
  ['いちばんやりたいことは？', [['今の作業を楽にしたい', { jido: 2, excel: 1 }], ['自分の発信を育てたい', { hasshin: 2 }], ['できることを売ってみたい', { skill: 2 }], ['まず怪しい話に引っかからないようにしたい', { shincho: 3 }]]],
  ['文章を書くのは？', [['好き', { hasshin: 2 }], ['苦にはならない', { skill: 1, hasshin: 1 }], ['苦手', { excel: 1, jido: 1 }], ['ほとんど書いたことがない', { shincho: 1, excel: 1 }]]],
  ['人とのやりとりは？', [['お客さんと直接やりとりしてもいい', { skill: 2 }], ['社内の人ならいい', { jido: 2 }], ['できれば避けたい', { hasshin: 1, excel: 1 }], ['ちょっと不安', { shincho: 1, hasshin: 1 }]]],
  ['いちばん気になる言葉は？', [['自動化', { jido: 1, excel: 2 }], ['ブログ・SNS', { hasshin: 2 }], ['スキル販売', { skill: 2 }], ['怪しい副業', { shincho: 2 }]]],
  ['最初にかけてもいいお金は？', [['0円で始めたい', { shincho: 1, hasshin: 1 }], ['数千円まで', { excel: 1, skill: 1 }], ['1万円くらいまで', { jido: 1, skill: 1 }]]],
];

const app = document.getElementById('app');
let ans = [];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function showTop() {
  app.innerHTML = `
    <h1>AI副業の<br>向き・不向き診断</h1>
    <p class="lead">8つの質問に答えると、あなたに合う「AIの使い方・副業の始め方」が分かります。登録なし・1分で終わります。</p>
    <div class="card">
      <p>こんな人に：</p>
      <ul class="steps"><li>AIで副業って聞くけど、何から始めればいいか分からない</li><li>怪しい話には引っかかりたくない</li><li>今の仕事をもっと楽にしたい</li></ul>
    </div>
    <button class="btn" id="start">診断をはじめる</button>`;
  document.getElementById('start').onclick = () => { ans = []; q(); };
}

function q() {
  const i = ans.length, [text, opts] = QS[i];
  app.innerHTML = `
    <div class="bar"><i style="width:${(i / QS.length) * 100}%"></i></div>
    <div class="card">
      <div class="qno">質問 ${i + 1} / ${QS.length}</div>
      <div class="q">${esc(text)}</div>
      ${opts.map((o, k) => `<button class="opt" data-k="${k}">${esc(o[0])}</button>`).join('')}
      ${i ? '<button class="back" id="back">← ひとつ前にもどる</button>' : ''}
    </div>`;
  app.querySelectorAll('.opt').forEach((b) => (b.onclick = () => { if (ans.length >= QS.length) return; ans.push(+b.dataset.k); ans.length === QS.length ? done() : q(); }));
  const bk = document.getElementById('back'); if (bk) bk.onclick = () => { ans.pop(); q(); };
  scrollTo(0, 0);
}

function done() {
  const sc = Object.fromEntries(ORDER.map((k) => [k, 0]));
  ans.forEach((k, i) => { for (const [t, v] of Object.entries(QS[i][1][k][1])) sc[t] += v; });
  const best = ORDER.reduce((a, b) => (sc[b] > sc[a] ? b : a), ORDER[0]);
  FX.suspense(() => (location.hash = `r=${best}&s=${ORDER.map((k) => sc[k]).join('.')}`));
}

function result(key, scores) {
  const T = TYPES[key]; if (!T) return showTop();
  const mx = Math.max(1, ...scores);
  app.innerHTML = `
    <div class="card type">
      <div class="tag">あなたは…</div>
      <div class="emoji">${T.emoji}</div>
      <div class="name">${esc(T.name)}</div>
      <div class="tag">${esc(T.tag)}</div>
    </div>
    ${scores.length === 5 ? `<div class="card"><div class="mini">${ORDER.map((k, i) => `<div><i style="height:${8 + (scores[i] / mx) * 48}px;${k === key ? '' : 'opacity:.35'}"></i>${TYPES[k].emoji}</div>`).join('')}</div></div>` : ''}
    <div class="card"><p>${esc(T.text)}</p>
      <h2>まずやること</h2><ol class="steps">${T.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
    <h2>このタイプにおすすめ</h2>
    ${T.recs.map((r) => `<a class="rec" href="${r.url}" target="_blank" rel="noopener"><span class="badge ${r.k === 'pay' ? 'pay' : r.k === 'cc' ? 'cc' : ''}">${esc(r.label)}</span><b>${esc(r.title)}</b></a>`).join('')}
    <a class="rec" href="${YT_MAIN}" target="_blank" rel="noopener"><span class="badge yt">YouTube</span><b>AIに副業を任せてみた記録（動画）</b><small>うまくいったこと・事故ったことをそのまま出しています</small></a>
    <div class="card" style="border:2px solid var(--acc);text-align:center;padding:18px 14px;margin:12px 0">
      <p style="font-weight:700;margin:0 0 6px">診断の結果が気になった方へ</p>
      <p style="font-size:14px;color:#555;margin:0 0 12px">ococナラで、このタイプに合った進め方を個別に相談できます</p>
      <a href="${CC_PROFILE}" target="_blank" rel="noopener" style="display:inline-block;padding:10px 22px;background:var(--acc);color:#fff;border-radius:9px;font-weight:700;text-decoration:none;font-size:15px">ococナラで相談を見る</a>
    </div>
    <button class="btn" id="share">結果をシェア</button>
    <button class="btn sub" id="retry">もう一度診断する</button>
    <div id="others"></div>`;
  renderOthers(document.getElementById('others'), 'shindan', 4);
  document.getElementById('retry').onclick = () => { history.replaceState(null, '', location.pathname); ans = []; q(); };
  document.getElementById('share').onclick = async () => {
    const text = `AI副業の向き・不向き診断で「${T.name}」でした`, url = location.href.split('#')[0] + `#r=${key}`;
    shareResult(text + '\n#AI副業診断', url, { big: T.name, sub: 'AI副業の向き・不向き診断' });
  };
  scrollTo(0, 0);
}

function route() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (p.get('r')) result(p.get('r'), (p.get('s') || '').split('.').filter(Boolean).map(Number));
  else showTop();
}
addEventListener('hashchange', route);
route();
