// 断り方の台本メーカー：場面×相手×伝え方 → 断り文3つ。各場面に、実際に出している「断り方の台本帳」note を案内。
'use strict';
const NOTE = 'https://note.com/reibunreibun/n/';
const SCENES = {
  nomikai: { n: '飲み会・忘年会', note: [['n64c19967f5d6', '忘年会・新年会を断りたい。相手別の一言と返事の例文'], ['n7123ba6082f6', '忘年会の誘いをLINEで断るときの一言']],
    what: ['お誘い', '飲み会'], reason: ['その日は先に予定が入っておりまして', '今回は都合がつかず', '最近は夜の予定を控えておりまして'], alt: ['また次の機会にぜひ声をかけてください', '皆さんで楽しんできてください', 'ランチでしたらご一緒させてください'] },
  zangyo: { n: '残業・追加の仕事', note: [['n3e7d45e9c283', '残業を頼まれたとき、関係が壊れない断り方の台本'], ['nd50015428187', '同僚に頼まれごとされて困ったときの断り方']],
    what: ['ご依頼', 'お話'], reason: ['今日は抱えている作業で手いっぱいで', '本日は外せない用事がありまして', 'いまの作業を優先するよう言われておりまして'], alt: ['明日の午前中でしたら対応できます', '◯時までの分でしたらお手伝いできます', '優先順位を一緒に決めていただけると助かります'] },
  again: { n: '一度断ったのにまた頼まれた', note: [['n0ed849bb1627', '一度断ったのに、また頼まれた。角が立たない返し方']],
    what: ['お話', 'お声がけ'], reason: ['前にお伝えしたとおり、状況が変わっておらず', 'やはり今回も難しく', '考えてみたのですが、気持ちは変わらず'], alt: ['ほかの方に当たっていただけると助かります', '状況が変わったら、こちらからご連絡します', 'お力になれずすみません'] },
  nengajo: { n: '年賀状をやめたい', note: [['ne0d69511bd1e', '年賀状をやめたい。失礼なく伝える一言の例文']],
    what: ['年賀状', '年始のごあいさつ'], reason: ['勝手ながら、今年を区切りに年賀状でのごあいさつを控えることにいたしました', 'どなた様にも、年賀状でのごあいさつは今年で最後にさせていただくことにしました'], alt: ['今後はメールやSNSでごあいさつさせてください', 'これからも変わらずよろしくお願いいたします'] },
  taicho: { n: '体調を理由に断る', note: [['n486d3f510123', '体調を理由に断るとき、詳しく言わずに済ませる言い方']],
    what: ['お誘い', 'ご依頼'], reason: ['少し体調を整えたい時期でして', '体調の都合で、しばらく予定を控えておりまして'], alt: ['落ち着いたら、こちらから声をかけます', '元気になったら、ぜひまたお願いします'] },
  kanyu: { n: '勧誘（副業・保険・物を売る）', note: [],
    what: ['お話', 'ご案内'], reason: ['いまは新しく始めるつもりがなく', '家族と決めていることがありまして', 'お金のことは自分で決めないことにしておりまして'], alt: ['今後もご案内は不要です', 'ほかの方にお声がけください', '今回のお話はここまでにさせてください'] },
  okane: { n: 'お金を貸してと言われた', note: [],
    what: ['ご相談', 'お話'], reason: ['お金の貸し借りはしないと決めておりまして', '家計は家族と一緒に管理しているので、私だけでは決められず'], alt: ['ほかのことで力になれることがあれば言ってください', '役所や専門の窓口に相談してみるのも一つです'] },
  kyujitsu: { n: '休日の誘い', note: [],
    what: ['お誘い', '予定'], reason: ['その日は家のことをする日にしていて', '週末は休む日と決めていて', 'ちょっと予定が入っていて'], alt: ['また別の日に行こう', '来月なら行けそう', '楽しんできてね、話聞かせて'] },
  pta: { n: 'PTA・役員・係', note: [],
    what: ['お役目', 'お話'], reason: ['いまは仕事と家のことで時間をとるのが難しく', '今年度は家庭の事情で引き受けられる状況になく'], alt: ['単発のお手伝いでしたら協力させてください', '来年度に改めて考えさせてください'] },
};
// 友人・家族向け（くだけた言い方）。kind：invite=誘い／ask=頼まれごと／talk=話・相談
const CASUAL = {
  nomikai: { kind: 'invite', r: ['その日は先に予定が入ってて', '今回はどうしても都合がつかなくて', '最近は夜の予定を控えてて'], a: ['また次の機会に誘ってね', 'みんなで楽しんできてね', 'ランチなら行けるよ'] },
  zangyo: { kind: 'ask', r: ['今日は自分の分で手いっぱいで', '今日は外せない用事があって', 'いまの作業を先にやるよう言われてて'], a: ['明日の午前ならできるよ', '◯時までの分なら手伝えるよ', 'どれを先にやるか一緒に決めよう'] },
  again: { kind: 'ask', r: ['前に言ったとおり状況が変わってなくて', 'やっぱり今回も難しくて', '考えてみたけど気持ちは変わらなくて'], a: ['ほかの人に当たってみてね', '状況が変わったらこっちから言うね', '力になれなくてごめん'] },
  taicho: { kind: 'invite', r: ['ちょっと体調を整えたい時期で', '体調の都合でしばらく予定を控えてて'], a: ['落ち着いたらこっちから声かけるね', '元気になったら、またよろしく'] },
  kanyu: { kind: 'talk', r: ['いまは新しく始めるつもりがなくて', '家族と決めてることがあって', 'お金のことは自分で決めないことにしてて'], a: ['この話はここまでにさせてね', 'ほかの人に声かけてみて', 'また普通にごはん行こう'] },
  okane: { kind: 'talk', r: ['お金の貸し借りはしないって決めてて', '家計は家族と一緒に管理してて、自分だけでは決められなくて'], a: ['ほかのことで力になれることがあったら言ってね', '役所や相談窓口に聞いてみるのも手だと思う'] },
  kyujitsu: { kind: 'invite', r: ['その日は家のことをする日にしてて', '週末は休む日って決めてて', 'ちょっと予定が入ってて'], a: ['また別の日に行こう', '来月なら行けそう', '楽しんできてね、話聞かせて'] },
  pta: { kind: 'ask', r: ['いまは仕事と家のことで時間がとれなくて', '今年は家の事情で引き受けられなくて'], a: ['単発の手伝いなら協力するね', '来年度にまた考えさせて'] },
};
const C_KIND = {
  invite: { thanks: ['誘ってくれてありがとう！', '声かけてくれてありがとう。', '覚えててくれてうれしい！'], firm: ['ごめん、今回は行けない。', 'ごめんね、今回はパスさせて。', '悪いけど、今回はやめておくね。'], soft: ['すごく行きたいんだけど、', 'ほんとにうれしいんだけど、', '行きたい気持ちはあるんだけど、'], end: '今回は見送らせて。' },
  ask: { thanks: ['声かけてくれてありがとう。', '頼ってくれてありがとう。', '言ってくれてありがとう。'], firm: ['ごめん、これは受けられない。', 'ごめんね、今回は引き受けられない。', '悪いけど、今回は無理なんだ。'], soft: ['力になりたいんだけど、', 'できればやりたいんだけど、', '気持ちはあるんだけど、'], end: '今回はごめんね。' },
  talk: { thanks: ['話してくれてありがとう。', '相談してくれてありがとう。', '声かけてくれてありがとう。'], firm: ['ごめん、それはできない。', 'ごめんね、この話は受けられない。', '悪いけど、それは断らせて。'], soft: ['言いにくいんだけど、', '気持ちはわかるんだけど、', 'ほんとにごめんなんだけど、'], end: '今回はごめんね。' },
};
const RELS = { joshi: '上司', doryo: '同僚', torihiki: '取引先', yujin: '友人', kazoku: '家族・親せき', shiranai: 'あまり知らない人' };
const TONES = { soft: 'やわらかく', firm: 'きっぱり' };
const casual = (r) => r === 'yujin' || r === 'kazoku';
let cur = { scene: 'nomikai', rel: 'joshi', tone: 'soft' };
const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function chips(id, obj, key) {
  $(id).innerHTML = Object.entries(obj).map(([k, v]) => `<button class="chip ${cur[key] === k ? 'on' : ''}" data-k="${k}">${typeof v === 'string' ? v : v.n}</button>`).join('');
  $(id).querySelectorAll('.chip').forEach((b) => (b.onclick = () => { cur[key] = b.dataset.k; render(); }));
}

function scripts() {
  const s = SCENES[cur.scene], c = casual(cur.rel), firm = cur.tone === 'firm', to = RELS[cur.rel];
  const out = [];
  for (let i = 0; i < 3; i++) {
    const reason = s.reason[i % s.reason.length], alt = s.alt[i % s.alt.length], what = s.what[i % s.what.length];
    let t;
    if (cur.scene === 'nengajo') {
      t = c ? `いつも年賀状ありがとう。\n${reason.replace('いたしました', 'したよ').replace('させていただくことにしました', 'にすることにしたよ')}。\n${alt.replace('させてください', 'するね').replace('お願いいたします', 'よろしくね')}。`
        : `いつも温かい年賀状をありがとうございます。\n${reason}。\n${alt}。`;
    } else if (c) {
      const cs = CASUAL[cur.scene], k = C_KIND[cs.kind], r = cs.r[i % cs.r.length], a = cs.a[i % cs.a.length];
      t = firm ? `${k.thanks[i]}\n${k.firm[i]}${r}。\n${a}。` : `${k.thanks[i]}\n${k.soft[i]}${r}、${k.end}\n${a}。`;
    } else {
      const head = cur.rel === 'torihiki' ? ['いつもお世話になっております。', 'お声がけいただき、ありがとうございます。', 'ご連絡ありがとうございます。'][i] : CASUAL[cur.scene]?.kind === 'talk' ? ['お話ありがとうございます。', 'ご連絡ありがとうございます。', 'ご丁寧にありがとうございます。'][i] : [`${what}ありがとうございます。`, `声をかけていただいて、うれしいです。`, `お気づかいありがとうございます。`][i];
      const no = firm ? ['申し訳ありませんが、今回はお受けできません。', '大変恐縮ですが、お断りさせてください。', 'せっかくですが、今回は辞退いたします。'][i] : (CASUAL[cur.scene]?.kind === 'talk' ? ['申し訳ないのですが、', 'せっかくのお話なのですが、', '大変心苦しいのですが、'] : ['ぜひと思ったのですが、', 'ありがたいお話なのですが、', '大変心苦しいのですが、'])[i];
      t = firm ? `${head}\n${reason}、${no}\n${alt}。` : `${head}\n${no}${reason}、今回は見送らせてください。\n${alt}。`;
    }
    out.push(t);
  }
  return out;
}

function render() {
  chips('scene', SCENES, 'scene'); chips('rel', RELS, 'rel'); chips('tone', TONES, 'tone');
  const list = scripts(), s = SCENES[cur.scene];
  $('out').innerHTML = `<h2>${esc(s.n)}／${RELS[cur.rel]}へ／${TONES[cur.tone]}</h2>` + list.map((t, i) => `<div class="script"><span class="h">台本 ${i + 1}</span>${esc(t)}<br><button class="copy" data-i="${i}">コピー</button></div>`).join('');
  $('out').querySelectorAll('.copy').forEach((b) => (b.onclick = async () => { try { await navigator.clipboard.writeText(list[+b.dataset.i]); toastMsg('コピーしました'); } catch { prompt('コピーしてください', list[+b.dataset.i]); } }));
  $('more').innerHTML = `<div class="card"><h2 style="margin-top:0">もっとくわしい台本（note・無料）</h2>${s.note.map(([id, t]) => `<a class="rec" href="${NOTE}${id}" target="_blank" rel="noopener"><span class="badge">note</span><b>${esc(t)}</b></a>`).join('')}<a class="rec" href="${LINKS.noteReibun}" target="_blank" rel="noopener"><span class="badge">note</span><b>言いにくいことの台本帳（ほかの場面の台本）</b><small>お詫び・催促・お願いなど</small></a><button class="btn sub" id="share">このツールを人に教える</button></div>`;
  $('share').onclick = () => shareResult('場面と相手を選ぶだけで、角が立ちにくい断り文が3つ出るツール🙇\n#断り方');
}
render();
renderOthers($('others'), 'kotowari', 4);
