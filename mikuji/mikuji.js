// 猫みくじ：1日1回。端末ごとの種と日付で決まる（同じ日に何回開いても同じ結果）。
'use strict';
const $ = (id) => document.getElementById(id);
const LUCK = [['大吉', 16], ['中吉', 22], ['小吉', 20], ['吉', 22], ['末吉', 14], ['凶', 6]];
const MSG = {
  大吉: ['日なたのいちばんいい場所が、今日はあなたのものです。', 'やりたかったことに手を出すなら今日。猫も背中を押しています（肉球で）。', '思わぬところから、うれしい知らせが届きそう。'],
  中吉: ['あせらず、まずは伸びをひとつ。それから動けば、だいたいうまくいきます。', 'いつもの道に、小さな発見がありそう。', '人に親切にすると、あとで3倍になって返ってきます（猫の恩返し）。'],
  小吉: ['欲ばらず、ちょうどいいところで満足するのが吉。', '午後からツキが回ってきます。午前はゆっくりで大丈夫。', '気になっていた片付けをひとつ。運がすっきり入ってきます。'],
  吉: ['いつも通りが一番。ごはんをしっかり食べましょう。', '話しかけられたら、少しだけ長めにこたえてみて。', 'あたたかい場所で休むほど、明日の運が上がります。'],
  末吉: ['今日は助走の日。あとからじわじわ良くなります。', '急がば回れ。猫もまっすぐには歩きません。', '小さな「できた」を3つ集めると、流れが変わります。'],
  凶: ['今日はこたつから出ないのが正解かも。猫がそう言っています。', 'つまずいても大丈夫。猫は何度でも高い所へ挑みます。', '凶を引いたあなたは、むしろ運を使っていない。明日に取っておきましょう。'],
};
const CATS = [['茶トラ', 0], ['白猫', 1], ['黒猫', 2], ['サバトラ', 3], ['クリーム猫', 4], ['グレー猫', 5]];
const WORK = ['集中力は猫が獲物をねらうときくらい高め', '休憩をこまめに。猫は1日14時間ねます', '後回しにしていた1件を片付けると吉', 'メールは短めに。猫のあいさつくらいで十分', 'ひとりで抱えず、だれかに甘えてみて', '新しいことを1つ試すと、いい流れに'];
const PLAY = ['段ボール箱のような、せまくて落ち着く場所', '窓の外をながめる時間をつくって', '動画を1本だけ（1本だけ…）', '散歩でいつもと反対の道へ', 'おいしいものを少しだけぜいたく', '昔の写真を見返すと元気が出そう'];
const SLEEP = ['今日は早寝で運気アップ', '昼寝15分が効きます', '毛布をもう1枚', '寝る前のスマホは猫に没収されたつもりで', 'あたたかい飲み物を飲んでから', '丸くなって寝ると、いい夢が見られそう'];
const ITEM = ['ちゅ〜る', '毛糸玉', '段ボール箱', 'こたつ', '日なた', '猫じゃらし', 'ふかふかのクッション', '鈴', '肉球スタンプ', 'みかん（猫はにおいが苦手なので遠くで）'];

// 端末ごとの種（はじめて開いたときに作る）
let seed = localStorage.getItem('mikujiSeed'); if (!seed) { seed = String(Math.floor(Math.random() * 1e9)); localStorage.setItem('mikujiSeed', seed); }
const now = new Date(), ymd = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
function rng(s) { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
const r = rng(seed + ymd), pk = (a) => a[Math.floor(r() * a.length)];
let x = r() * 100, luck; for (const [n, w] of LUCK) { if ((x -= w) < 0) { luck = n; break; } } luck = luck || '吉';
const res = { luck, msg: pk(MSG[luck]), cat: pk(CATS), work: pk(WORK), play: pk(PLAY), sleep: pk(SLEEP), item: pk(ITEM) };

$('date').textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
function show(anim) {
  $('pdate').textContent = `${now.getMonth() + 1}月${now.getDate()}日の運勢`;
  $('luck').textContent = res.luck; $('msg').textContent = res.msg;
  $('lcat').textContent = res.cat[0]; $('work').textContent = res.work; $('play').textContent = res.play; $('sleep').textContent = res.sleep; $('item').textContent = res.item;
  const c = $('cat').getContext('2d'); c.clearRect(0, 0, 280, 200);
  drawCat(c, 140, 185, 200, 120, COATS[res.cat[1]], res.luck === '凶' ? 'sleep' : res.luck === '大吉' ? 'happy' : 'idle');
  $('paper').style.display = 'block'; $('draw').textContent = 'もう一度見る';
  $('again').textContent = '次のおみくじは明日ひけます';
  if (anim) $('paper').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
$('draw').onclick = () => {
  if (localStorage.getItem('mikujiDay') === ymd) return show(true);
  $('box').classList.add('shake'); $('draw').disabled = true;
  setTimeout(() => { $('box').classList.remove('shake'); $('draw').disabled = false; localStorage.setItem('mikujiDay', ymd); show(true); }, 1000);
};
$('box').onclick = () => $('draw').click();
$('share').onclick = () => shareResult(`今日の猫みくじは【${res.luck}】でした⛩️🐱\nラッキー猫：${res.cat[0]}／ラッキー：${res.item}\n#猫みくじ`, undefined, { big: res.luck, sub: `ラッキー猫：${res.cat[0]}／${res.item}` });
if (localStorage.getItem('mikujiDay') === ymd) show(false);
renderOthers($('others'), 'mikuji', 4);
