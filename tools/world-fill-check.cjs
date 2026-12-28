#!/usr/bin/env node
/* 세계컷 GPT 설계 칸 채우기 검사(2026-11-18 사용자 「세계컷은 gpt한테 너무 위임하면 안되겠다」 → 「응 이대로 진행해줘」).
   설계 주문(lib/prompt-element.js buildWorldFree)의 우리 1안 지시문에서 표시한 칸([HAIRSTYLE: …] · [HAIR COLOUR: …] · [COSTUME SILHOUETTE: …] · [BUILD: …](우리 체형 목록 글 그대로) · 얼굴 칸(우리 것 뺀 목록 글 그대로, 두 장도 칸마다 다르게 — 2026-11-19) 또는 Costume variation(주민) · Design idea · Stance and hands · Setting detail)과
   얼굴 · 표정 줄만 바뀌었는지, 헤어스타일이 우리와 다른지, 실루엣이 목록 글 그대로인지, 첫 줄이 SUMMARY 인지 본다. 틀리면 1.

   다른 세계 GPT 설계(2026-11-27 「3가지 세계에서 겹치지 않게」 → 「얼굴 조합만 다르게」) — 채운 글과 같은 폴더(--prior-dir 이면 거기)의 <세계>-gpt1.txt · <세계>.<화풍>-gpt1.txt 꼴과
   헤어스타일 · 실루엣이 같거나 얼굴 칸 넷 이상 같으면 틀린다.

   2026-11-29 세계컷 여섯 장(우리 1안 ×2 · 2안 ×2 · GPT 1 · 2) — 우리 1안 · 2안 둘 다와 다르게(B6): 목록이 둘의 값을 다 빼고, 헤어스타일은 둘 다와, [HAIR COLOUR: …](팔레트 안 목록 — B7),
   [BUILD: …](우리 것 말고 — B9), 얼굴 칸 열하나(광대 · 눈 간격 · 눈매 디테일 — B8, 수수한 값도 된다 · 피부 · 눈 색은 우리 것도 된다). 사는 세계 전부의 우리 1안 · 2안과도
   헤어스타일 · 실루엣이 같거나 얼굴 칸 넷 이상 같으면 틀린다(설계표에서 바로 — 파일 없이).

   2026-11-29 세계컷 확장 — [COSTUME DETAILS: …](의상 디테일 목록 글 그대로 둘 · 다른 부위 · 우리 1안 · 2안과 같은 짝 아님 · 고른 실루엣과 부딪치지 않음 · 두 설계가 같은 짝 아님 · 주민은 마감 부위만).

   node tools/world-fill-check.cjs <카드> <세계> <채운 글> [--style <화풍>] [--other <다른 GPT 설계 글>] [--prior-dir <폴더>] [--design 1|2]
   2026-12-28 부터 주문서의 「Shares」 — 안마다 받은 몫(얼굴 칸 · 눈 색 · 머리 · 체형 · 실루엣 · 디테일)도 본다 */
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/casual-tree.js', 'lib/casual-tree-v2.js', 'lib/prompt-element.js']) vm.runInContext(read(f), ctx);
ctx.window.AtelierTemper = require(path.join(ROOT, 'lib', 'temper.js'));   /* 기질(2026-12-28) — 주문서(prompt-pack)와 같은 틀로 견준다. 빠져 있어 기질이 붙은 카드는 자세 · 표정 줄이 늘 어긋났다 */
const P = ctx.window.AtelierPrompt, D = JSON.parse(read('data/element-design.json')), S = JSON.parse(read('data/style.json'));
const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
const [card, world, file] = a.filter((x, i) => !x.startsWith('--') && !(i > 0 && a[i - 1].startsWith('--')));
if (!card || !world || !file) { console.error('node tools/world-fill-check.cjs <카드> <세계> <채운 글> [--style <화풍>] [--other <글>] [--prior-dir <폴더>]'); process.exit(2); }
const prior = require('./gpt-prior.cjs').priorFrom(opt('--prior-dir') || path.dirname(path.resolve(file)), P.worldsOf(D, card), world);
const design = +(opt('--design') || (/-gpt([12])\.txt$/.exec(file) || [])[1] || 0);   /* 설계 1 · 2(2026-12-10 — 머리색은 1안 · 2안 색, 파일 이름 -gpt1 · -gpt2 에서) */
const text = fs.readFileSync(file, 'utf8'), other = opt('--other') ? fs.readFileSync(opt('--other'), 'utf8') : null, o1 = { style: opt('--style') || S.default, prior, design };
const errs = Array.from(P.worldFillErrors(D, S, card, world, text, o1, other));
/* 안마다 받은 몫(2026-12-28, tools/gpt-deal.cjs) — 틀이 맞을 때 몫도 견준다 */
const picks = t => P.worldFillPicks(D, S, card, world, t, o1);
errs.push(...require('./gpt-deal.cjs').miss({ P, D, T: ctx.window.AtelierSpec }, card, world, picks(text), other ? picks(other) : null, design));
if (errs.length) { console.log('✗ ' + errs.join('\n✗ ')); process.exit(1); }
console.log('통과 — 칸만 채웠다');
