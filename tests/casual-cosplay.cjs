/* 일상컷 코스프레 — 게임 / 애니 · 만화 번갈아 · 재단 스물넷 · 수위 낮춤 · 상징 소품(2026-12-01 사용자 「A안으로 해줘」 · 「성인케릭터는 더 풀어줘」 · 「그래 그렇게 해줘」 ·
   「성인케릭터는 덮는재단 의상쪽의 수위를 기존 성인케릭 재단정도로 높여서도 나오게 해줘」). tools/casual-plan.cjs(쓴 기록 없이 — 그림 저장소를 안 읽는다).
   번갈기(카드 × 세계 · 쓴 기록으로) · 재단 무게(성인 노출 대부분 · 덮는 것 가끔 · 원작 그대로가 가장 잦은 덮는 재단) · 수위 낮춤(덮는 재단만 · 상황 · 도발 표정 · 핀업 없음 · modest 글) ·
   덮는 재단 성인 판(en_adult) · 성인 코스프레 컷 상황 노출 · 상징 소품 줄 · 수영복 버전은 물가에서만 · 옛 기록(source 없음 · 옛 재단) 그대로. node tests/casual-cosplay.cjs */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const R = path.join(__dirname, '..');
const C = require('../tools/casual-plan.cjs');
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx);
const TS = ctx.window.AtelierSpec, SIG = TS.CASUAL.cosplay.signature;
const G = C.COSPLAY, A = C.ANIME, CUTS = G.cuts.map(c => c.key), COVER = [...C.COS_COVER];
const EIGHT = [1, 2, 3, 4, 5, 6, 7, 8];
const lcg = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;

/* 0. 목록 — 재단 스물넷 · 덮는 일곱 · 두 목록 열쇠 안 겹침 · 트리 옷(gc_<재단> · 성인 판 gc_<재단>_adult) */
assert.equal(CUTS.length, 24); assert.equal(COVER.length, 7); assert(COVER.includes('faithful') && COVER.includes('swim'));
assert.deepEqual(A.cuts.map(c => c.key), CUTS, '애니 목록 재단 = 게임 목록 재단');
assert(!A.games.some(w => G.games.some(g => g.key === w.key)), '작품 열쇠는 게임 열쇠와 안 겹친다');
const tree = JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree.json'), 'utf8')), fam = tree.outfits.find(o => o.key === C.COS_FAM);
const tree2 = JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree-v2.json'), 'utf8')), ADD = tree2.outfit_features.add;
for (const k of CUTS) assert(fam.items.some(i => i.key === 'gc_' + k && i.cut === k), '트리 옷 gc_' + k);
for (const k of C.COS_ADULT) assert(fam.items.some(i => i.key === 'gc_' + k + '_adult' && i.cut === k) && (ADD['gc_' + k + '_adult'] || []).includes('allure'), '성인 판 gc_' + k + '_adult(allure)');
for (const k of COVER) assert(!(ADD['gc_' + k] || []).includes('allure'), '덮는 재단 gc_' + k + ' 엔 allure 없음');
for (const k of CUTS.filter(k => !C.COS_COVER.has(k))) assert((ADD['gc_' + k] || []).includes('allure'), '노출 재단 gc_' + k + ' 엔 allure');
assert.deepEqual([...C.COS_ADULT].sort(), ['festival', 'formal', 'sporty', 'street', 'swim', 'winter'], 'en_adult 가 있는 덮는 재단 여섯(원작 그대로는 en 하나)');

/* 1. 번갈기 — 쓴 기록 없이 카드 × 세계: 두 출처 다 · 거의 반반 · 한 카드의 세계끼리 번갈아 · 쓴 기록이 있으면 적은 쪽 */
{ const cards = ['fe', 'fe-steel', 'fe-magnet', 'h', 'h-oil', 'c', 'c-graphite', 'c-oil-oillamp', 'o', 'n', 'si', 'cu'].filter(k => { try { C.cardOf(k); return true; } catch (e) { return false; } });
  const n = { game: 0, anime: 0 };
  for (const k of cards) { const cd = C.cardOf(k), got = cd.worlds.map(w => C.cosSourceFor(k, w, []));
    got.forEach(s => n[s]++);
    for (let i = 1; i < got.length; i++) assert.notEqual(got[i], got[i - 1], k + ' 세계끼리 번갈아 ' + got.join(','));
    /* 앞 세계를 짠 뒤(이번에 짠 줄은 card 가 붙는다) — 다음 세계는 다른 출처 */
    const w0 = cd.worlds[0], s0 = C.cosSourceFor(k, w0, []), row = { card: k, game: s0 === 'anime' ? A.games[0].key : G.games[0].key, character: 'x', cut: 'knit', source: s0 };
    for (const w of cd.worlds) assert.notEqual(C.cosSourceFor(k, w, [row]), s0, k + ' 쓴 기록 — 적은 출처');
    assert.equal(C.cosSourceFor(k, w0, [{ ...row, card: 'other' }]), s0, '다른 카드 기록은 안 센다'); }
  assert(n.game > 0 && n.anime > 0 && Math.abs(n.game - n.anime) <= Math.ceil((n.game + n.anime) * 0.3), '출처 거의 반반 ' + JSON.stringify(n));
  assert.equal(C.cosSourceOf({ game: 'overwatch' }), 'game', '옛 기록(source 없음) = game'); assert.equal(C.cosSourceOf({ game: A.games[0].key }), 'anime');
  assert.equal(C.cosplayRow({ generation: { cosplay: { game: 'overwatch', character: 'Tracer', cut: 'idol' } } }).source, 'game', '옛 그린 기록 그대로 읽힌다'); }

/* 2. 재단 무게 — 성인: 덮는 재단 넷에 하나쯤 · 원작 그대로가 가장 잦은 덮는 재단 / 출처마다 pickCosplay */
{ const r = lcg(11), cnt = {}; for (let i = 0; i < 4000; i++) { const k = C.pickCut(CUTS, r); cnt[k] = (cnt[k] || 0) + 1; }
  const cov = COVER.reduce((s, k) => s + (cnt[k] || 0), 0) / 4000;
  assert(cov > 0.18 && cov < 0.32, '덮는 재단 비율 ' + cov);
  assert(COVER.filter(k => k !== 'faithful').every(k => (cnt.faithful || 0) > (cnt[k] || 0)), '원작 그대로가 가장 잦다 ' + JSON.stringify(cnt));
  for (const src of C.COS_SOURCES) { const rr = lcg(src === 'game' ? 5 : 6); let adult = 0, adultCov = 0;
    for (let i = 0; i < 1500; i++) { const p = C.pickCosplay([], rr, () => true, src); assert.equal(p.source, src); assert.equal(C.cosSourceOf(p), src);
      if (C.cosModest(p)) { assert(C.COS_COVER.has(p.cut), '수위 낮춤은 덮는 재단만 ' + JSON.stringify(p)); continue; }
      adult++; if (C.COS_COVER.has(p.cut)) adultCov++; }
    assert(adultCov / adult > 0.15 && adultCov / adult < 0.35, src + ' 성인 — 노출 재단이 대부분, 덮는 재단 가끔 ' + adultCov + '/' + adult); } }

/* 3. 수위 낮춤 — 남은 캐릭터가 그 하나뿐이면 덮는 재단만 · 계획 컷은 상황 · 도발 표정 · 핀업(allure) · 성인 판 옷 없음 · 지시문 modest 글 */
const full = g => (g.many ? g.characters.map(x => x.name) : [g.character]).flatMap(name => CUTS.map(cut => ({ game: g.key, character: name, cut })));
const only = (list, gameKey, keep) => list.games.flatMap(g => g.key !== gameKey ? full(g) : g.characters.filter(c => c.name !== keep).map(c => ({ game: g.key, character: c.name, cut: 'knit' })));
const MOD = [['game', G, 'fate_grand_order', 'Tohsaka Rin'], ['anime', A, ...(w => [w.key, w.characters.find(c => c.modest).name])(A.games.find(w => w.characters.some(c => c.modest)))]];
for (const [src, list, gk, name] of MOD) {
  const used = only(list, gk, name);
  for (let i = 0; i < 12; i++) { const p = C.pickCosplay(used, () => (i + 0.5) / 12, () => true, src); assert(p.game === gk && p.character === name && C.cosModest(p) && C.COS_COVER.has(p.cut), src + ' 수위 낮춤 재단 ' + JSON.stringify(p)); }
  for (const key of ['fe', 'h-oil', 'c-graphite']) { const cd = C.cardOf(key);
    for (const w of cd.worlds) for (const seed of [1]) { cd.world = w;
      const res = C.plan(cd, EIGHT, [], { seed, cosplayUsed: used, cosSource: src }), c = res.cuts.find(C.isCosplay);
      assert(c && c.cosplay.character === name && C.cosModest(c.cosplay), key + ' ' + w + ' 수위 낮춤 캐릭터');
      assert(C.COS_COVER.has(c.cosplay.cut) && c.item === 'gc_' + c.cosplay.cut && !c.situ && !['lip_bite', 'heavy_lidded', 'knowing_smirk'].includes(c.expr), key + ' ' + w + ' 수위 낮춤 컷 ' + JSON.stringify(c));
      assert.deepEqual(C.check(res.cuts, cd, []), [], key + ' ' + w + ' 묶음 규칙');
      if (c.cosplay.cut === 'swim') assert(/^water_|^waterpark_|^pool_/.test(c.place), '수영복 버전은 물가 ' + c.place);
      const p = C.record(cd, w, c).prompt, ol = p.match(/^Outfit: .*$/m)[0];
      assert(ol.includes(list.modest_text) && ol.includes(list.text.modest.split(' {character}')[0]) && !/; right now — /.test(ol) && !ol.includes('most revealing version'), key + ' 수위 낮춤 Outfit 줄 ' + ol.slice(0, 160));
      assert(p.includes(ol + '\n' + SIG.replace('{character}', name) + '\n'), '수위 낮춤도 상징 소품 줄');
      assert(!p.includes('glamorous adult outfit'), '수위 낮춤 — 「glamorous adult outfit」 없음'); } }
  /* 규칙이 잡는다 — 상황 · 도발 표정 · 노출 재단 · 성인 판 옷 */
  const cd = C.cardOf('fe'); cd.world = cd.worlds[0];
  const res = C.plan(cd, EIGHT, [], { seed: 1, cosplayUsed: used, cosSource: src }), c = res.cuts.find(C.isCosplay), rest = res.cuts.filter(x => x !== c);
  const errs = x => C.check([{ ...c, ...x }], cd, rest).filter(e => /수위 낮춤|못 입는다/.test(e));
  assert(errs({ situ: 'wind' }).length && errs({ expr: 'lip_bite' }).length && errs({ item: 'gc_latex', cosplay: { ...c.cosplay, cut: 'latex' } }).length, src + ' 수위 낮춤 규칙');
  if (C.COS_ADULT.has(c.cosplay.cut)) assert(errs({ item: 'gc_' + c.cosplay.cut + '_adult' }).length, '수위 낮춤에 성인 판 옷');
}

/* 4. 덮는 재단 성인 판 — 성인 + 일상 버전은 en_adult 글, 수위 낮춤 + 일상 버전은 en 글(2026-12-01) */
{ const cd = C.cardOf('fe'); cd.world = cd.worlds[0];
  const base = C.plan(cd, EIGHT, [], { seed: 4 }).cuts.find(C.isCosplay), street = G.cuts.find(c => c.key === 'street');
  const adult = { ...base, situ: undefined, item: 'gc_street_adult', cosplay: { game: 'fate_grand_order', character: 'Jeanne d\'Arc', cut: 'street', round: 1, source: 'game' } };
  const modest = { ...base, situ: undefined, item: 'gc_street', cosplay: { game: 'fate_grand_order', character: 'Tohsaka Rin', cut: 'street', round: 1, source: 'game' } };
  assert.equal(C.cosItemOf(adult.cosplay), 'gc_street_adult'); assert.equal(C.cosItemOf(modest.cosplay), 'gc_street'); assert.equal(C.cosItemOf({ game: 'overwatch', character: 'Tracer', cut: 'faithful' }), 'gc_faithful', '원작 그대로는 성인 판이 없다');
  {
    const pa = C.record(cd, cd.world, adult).prompt, pm = C.record(cd, cd.world, modest).prompt;
    assert(pa.includes(street.en_adult) && !pa.includes(street.en), '성인 + 일상 버전 → en_adult');
    assert(pm.includes(street.en) && !pm.includes(street.en_adult), '수위 낮춤 + 일상 버전 → en'); }
  /* 성인 캐릭터 덮는 재단 옷은 성인 판이어야 — 규칙 */
  assert(C.check([{ ...adult, item: 'gc_street' }], cd, []).some(e => /성인 판/.test(e)), '성인 캐릭터의 덮는 재단은 성인 판 옷'); }

/* 5. 성인 코스프레 컷 — 상황 노출을 받는다 · 핀업 자세(allure) · 상징 소품 줄 · 주인공 하나 게임도 */
{ let situ = 0, adults = 0;
  for (const key of ['fe', 'fe-magnet', 'h-oil', 'c-graphite', 'c-oil-oillamp']) { const cd = C.cardOf(key);
    for (const w of cd.worlds) for (const seed of [1, 2]) { cd.world = w;
      const res = C.plan(cd, EIGHT, [], { seed }), c = res.cuts.find(C.isCosplay);
      assert.deepEqual(C.check(res.cuts, cd, []), [], key + ' ' + w + ' 묶음 규칙');
      assert(C.cosCutOk(c.cosplay.cut, c.place), key + ' ' + w + ' 재단 · 장소 ' + c.cosplay.cut + ' ' + c.place);
      if (C.cosModest(c.cosplay)) continue;
      adults++; if (c.situ) situ++;
      const p = C.record(cd, w, c).prompt;
      assert(p.includes('\n' + SIG.replace('{character}', c.cosplay.character) + '\n'), key + ' 상징 소품 줄'); } }
  assert(situ >= 1, '성인 코스프레 컷도 상황 노출을 받는다 ' + situ + '/' + adults); }
{ const cd = C.cardOf('fe'); cd.world = cd.worlds[0];
  const base = C.plan(cd, EIGHT, [], { seed: 4 }).cuts.find(C.isCosplay);
  const mario = { ...base, situ: undefined, item: 'gc_knit', cosplay: { game: 'super_mario_bros', character: 'Mario', cut: 'knit', round: 1, source: 'game' } };
  const p = C.record(cd, cd.world, mario).prompt;
  assert(p.includes("\nSignature: whatever the cut, keep Mario's") && p.includes(G.games.find(g => g.key === 'super_mario_bros').outfit), '주인공 하나 게임 — 옷 글이 있어도 상징 소품 줄');
  const ani = { ...base, situ: undefined, item: 'gc_knit', cosplay: { game: A.games[0].key, character: A.games[0].characters[0].name, cut: 'knit', round: 1, source: 'anime' } };
  const pa = C.record(cd, cd.world, ani).prompt;
  assert(pa.includes(' from ' + A.games[0].en) && pa.includes('anime or manga character') && !pa.includes('game character'), '작품 코스프레 지시문');
  /* 고른 표가 핀업 자세를 받는다 — 노출 재단 옷 특징에 allure */
  const sf = it => ADD[it] || [];
  assert(sf('gc_bikini').includes('allure') && sf('gc_bikini').includes('swimsuit')); }

/* 6. 수영복 버전은 물가에서만 · 물가엔 수영복 재단만 */
assert(C.cosCutOk('swim', 'water_pool') && !C.cosCutOk('swim', 'home_bedroom') && C.cosCutOk('bikini', 'home_bedroom') && !C.cosCutOk('corset', 'water_pool') && C.cosCutOk('micro_bikini', 'water_beach'));
assert(C.cosplayPaths('swim').length && C.cosplayPaths('swim').every(x => /^water_|waterpark|pool/.test(x.place)), '수영복 버전 길은 물가만 ' + C.cosplayPaths('swim').map(x => x.place));
{ const cd = C.cardOf('fe'); cd.world = cd.worlds[0]; const c = C.plan(cd, EIGHT, [], { seed: 4 }).cuts.find(C.isCosplay);
  assert(C.check([{ ...c, situ: undefined, place: 'home_bedroom', item: 'gc_swim_adult', cosplay: { game: 'overwatch', character: 'Tracer', cut: 'swim', round: 1 } }], cd, []).some(e => /물가\(수영장 · 해변\)에서만/.test(e)), '침실의 수영복 버전을 잡는다'); }

/* 7. 옛 계획 — 옛 재단 열하나 · source 없음 그대로 통과(옛 knit 칸) */
{ const cd = C.cardOf('fe'); cd.world = cd.worlds[0]; const res = C.plan(cd, EIGHT, [], { seed: 4 }), c = res.cuts.find(C.isCosplay), rest = res.cuts.filter(x => x !== c);
  const old = { ...c, situ: undefined, item: 'gc_knit', cosplay: { game: 'overwatch', character: 'Tracer', cut: 'knit', round: 1 } };
  assert.deepEqual(C.check([old], cd, rest).filter(e => /코스프레|재단|수위|출처/.test(e)), [], '옛 칸(source 없음 · 옛 재단)'); }

console.log('PASS 일상컷 코스프레 — 재단 스물넷 · 트리 옷(성인 판) · 출처 번갈기(세계끼리 · 쓴 기록 · 반반) · 재단 무게(덮는 것 넷에 하나 · 원작 그대로 먼저) · 수위 낮춤(덮는 재단 · 상황 · 도발 · 성인 판 없음 · modest 글) · en_adult · 성인 상황 노출 · 상징 소품 줄 · 작품 지시문 · 수영복 버전 물가 · 옛 칸');
