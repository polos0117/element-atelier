'use strict';
/* GPT 설계 몫(tools/gpt-deal.cjs · data/gpt-deal.json, 2026-12-28) — 도시 · 원소 공방이 같은 사본을 쓴다.
   모든 카드 × 세계에서 두 안의 몫이 다 차고 안 겹치며, 몫대로 채운 글이 채우기 검사 · 몫 검사를 통과하고, 한 값에 안 몰린다. 실행: node tests/gpt-deal.cjs */
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const R = path.join(__dirname, '..'), city = fs.existsSync(path.join(R, 'lib/prompt-city.js')), ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/casual-tree.js', 'lib/casual-tree-v2.js', city ? 'lib/prompt-city.js' : 'lib/prompt-element.js']) if (fs.existsSync(path.join(R, f))) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx, { filename: f });
ctx.window.AtelierTemper = require(path.join(R, 'lib/temper.js'));
const P = ctx.window.AtelierPrompt, T = ctx.window.AtelierSpec, read = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const D = read(city ? 'data/city-design.json' : 'data/element-design.json'), S = read('data/style.json'), G = require('../tools/gpt-deal.cjs'), env = { P, D, T }, DT = G.DT;

/* 표 — 열쇠가 다 있는 낱말이다 */
for (const [k, l] of Object.entries(DT.no)) for (const x of l) assert(((T.VOCAB_EN[k] || {})[x] || (T.FACE_DESIGN[k] || {})[x]) != null || k === 'face_shape' && x === 'baby_face', 'no.' + k + ' 에 없는 열쇠 ' + x);
for (const ax of ['where', 'how', 'mood', 'hand', 'touch']) assert(DT[ax].length >= DT.pick[ax] * 3 && DT[ax].every(x => x.key && x.ko && x.en && !/[가-힣]/.test(x.en)), ax + ' 칸');

/* 몫대로 채운 글 */
function filled(key, world, d, L) {
  const by = Object.fromEntries(L.sils.map(x => [x.en, x.key])), lab = Object.fromEntries(L.slots), sil = d.sil[0] || '', rows = d.detail.filter(r => !r.not.includes(by[sil])), b = rows.find(r => r.part !== rows[0].part);
  const V = { HAIRSTYLE: d.hair[0] + ' with ' + d.bangs[0], 'HAIR COLOUR': d.hcol[0], BUILD: d.body[0], 'COSTUME SILHOUETTE': sil, 'COSTUME DETAILS': rows[0].en + '; ' + b.en, 'SKIN TONE': L.face.skin_tone[0], 'EYE COLOUR': d.eye_color[0] };
  for (const k in d.face) V[lab[k]] = d.face[k];
  return 'SUMMARY: ' + d.g + '\n' + P.worldFillTemplate(D, S, key, world, { style: S.default, variant: 1 }).replace(/\[([A-Z ]+): …\]/g, (_, k) => V[k]).replace('Design idea: …', 'Design idea: a lattice of ribs across the back, ' + d.g + '.').replace(/^(Costume variation): …$/m, '$1: another build ' + d.g).replace(/^(Stance and hands|Setting detail): …$\n?/mg, '');
}
const cards = P.cards(D), n = {}; let i = 0, full = 0, two = 0;
for (const key of cards) for (const world of P.worldsOf(D, key)) {
  const ds = G.deal(env, key, world); if (!ds) continue; const id = key + ' ' + world, L = P.worldFillLists(D, key, world);
  assert.equal(ds.length, 2, id);
  for (const d of ds) {
    two++;
    assert(d.hair.length === DT.pick.hair && d.bangs.length === DT.pick.bangs && d.body.length === DT.pick.body && d.eye_color.length === DT.pick.eye_color && d.hcol.length >= 1, id + ' 몫이 덜 찼다');
    assert(d.sil.length === Math.min(DT.pick.sil, Math.floor(L.sils.length / 2)), id + ' 실루엣 몫');
    for (const k of [...G.MUST, ...G.EXTRA]) { assert(L.face[k].includes(d.face[k]) || d.face[k] === L.plain[k], id + ' ' + k); (n[k] = n[k] || {})[d.face[k]] = (n[k][d.face[k]] || 0) + 1; }
    for (const k of ['eyes', 'brows']) for (const x of DT.no[k]) assert.notEqual(d.face[k], T.VOCAB_EN[k][x].replace(/\.$/, ''), id + ' 안 주기로 한 ' + k + ' ' + x);
  }
  for (const ax of ['hair', 'body', 'sil', 'bangs']) assert(!ds[0][ax].some(x => ds[1][ax].includes(x)), id + ' 두 안의 ' + ax + ' 가 겹친다');
  for (const k of G.MUST) assert.notEqual(ds[0].face[k], ds[1].face[k], id + ' 두 안의 ' + k + ' 가 같다');
  if (i++ % 7) continue;   /* 채운 글은 일곱에 하나 */
  const t = ds.map(d => filled(key, world, d, L)), o = { style: S.default, variant: 1 }, pk = t.map(x => P.worldFillPicks(D, S, key, world, x, o));
  t.forEach((x, g) => {
    assert.deepEqual(Array.from(P.worldFillErrors(D, S, key, world, x, city ? o : Object.assign({ design: g + 1 }, o), t[1 - g])), [], id + ' 채우기 검사 gpt' + (g + 1));
    assert.deepEqual(G.miss(env, key, world, pk[g], pk[1 - g], g + 1), [], id + ' 몫 검사'); full++;
  });
  assert(G.miss(env, key, world, pk[1], null, 1).length > 3, id + ' 남의 몫을 쓰면 걸린다');
  assert(G.miss(env, key, world, pk[0], pk[0]).some(x => /같은 몫/.test(x)), id + ' 두 안이 같은 몫이면 걸린다');
  const b = P.buildWorldFree(D, S, key, world, Object.assign({ dealt: G.brief(env, key, world) }, o));
  assert(/Design 1 \(-gpt1\)/.test(b) && /Design 2 \(-gpt2\)/.test(b) && !/undefined|\{\w+\}/.test(b) && b.length < P.buildWorldFree(D, S, key, world, o).length, id + ' 주문서');
}
const cap = { impression: 0.12, face_shape: 0.34, eyes: 0.25, brows: 0.34, nose: 0.3, lips: 0.3 };
for (const k in cap) { const v = Object.values(n[k]), top = Math.max(...v) / v.reduce((a, b) => a + b, 0); assert(top < cap[k], k + ' 한 값에 몰렸다 ' + top.toFixed(2)); }
console.log('GPT 설계 몫 통과 — 안 ' + two + ' · 채운 글 ' + full);
