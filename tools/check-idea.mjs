// 企画の候補が、過去の作品と重なっていないかを調べる（候補ごとに使う）
//   node tools/check-idea.mjs --motif "題材" --title "仮の題名" --idea "企画の説明（何をして、何が面白いか）"
// 題材 = ゲームのもとになった実在の遊び・道具・行事・スポーツ・仕事・生き物など（例: だるま落とし、金魚すくい、カーリング）。
//        実在のものをもとにしていなければ「なし」。表記が何通りかあるものは「金魚すくい、きんぎょすくい」のように並べる。
// 企画の説明は、何をして何が面白いかを40文字以上で書く（短いと近さを正しく測れない）。
// 1行目に STATUS=ok（作ってよい）/ STATUS=ng（作れない。別の候補を考える）を出す。
//   ng になるのは、(1) 同じ題材の作品がすでにある、(2) 企画の文章が過去の作品と近すぎる、のどちらか。
import { parseArgs, findOverlaps, noMotif, IDEA_TOO_CLOSE } from './lib.mjs';

const a = parseArgs();
const motif = typeof a.motif === 'string' ? a.motif : '';
const text = [a.title, a.idea].filter((x) => typeof x === 'string').join(' ');
if (!motif || !text.trim() || String(a.idea || '').length < 40) {
  console.error('使い方: node tools/check-idea.mjs --motif "題材（無ければ なし。表記違いは、で並べる）" --title "仮の題名" --idea "企画の説明（40文字以上）"');
  process.exit(1);
}
const r = findOverlaps({ motif, text });
const ng = r.sameMotif.length > 0 || r.tooClose.length > 0;
console.log(ng ? 'STATUS=ng' : 'STATUS=ok');
if (r.sameMotif.length) console.log(`同じ題材「${motif}」の作品がすでにあります（${r.sameMotif.length}本）: ${r.sameMotif.slice(0, 8).map((g) => `${g.title}（${g.id}）`).join('、')}\n→ この題材では作らない。名前や見た目、操作を変えても同じ題材なら同じ扱い。`);
if (r.tooClose.length) console.log(`企画が過去の作品と近すぎます（近さ ${IDEA_TOO_CLOSE} 以上）: ${r.tooClose.map((g) => `${g.title}（${g.id}、${g.score.toFixed(2)}）`).join('、')}`);
const near = r.close.filter((x) => !r.tooClose.includes(x));
if (near.length) console.log(`近い作品（参考。遊びの核が同じなら作らない）: ${near.map((g) => `${g.title}（${g.id}、${g.score.toFixed(2)}）`).join('、')}`);
if (!ng) console.log(noMotif(motif) ? '題材なし（オリジナル）として確認しました。' : `題材「${motif}」の作品はまだありません。`);
