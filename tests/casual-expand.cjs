/* 일상컷 확장(2026-11-29 사용자 「일상컷 쪽에는 어떤걸 더 추가하는게 좋을까? … 사건을 추가했더니 좀 더 재밌는 장면들이 많이 나오던데, 이걸 다듬고 더 추가하는것도 좋을거 같아.
   그리고 갈래나 의상, 색상등을 더 늘릴 수 있음 좋을것 같아.」 → 「1~5 다 해줘.」) — 네 공방(pkm · element · sam · city) 같은 검사, 같은 공통 몫.
   node tests/casual-expand.cjs
   1. 사건 종류 열다섯(새 여섯) · 공통 사건 52 · 틀 스물 · 옷 특징 조건(outfit · not_outfit — 공용 모듈 eventOutfitOk)
   2. 새 갈래 여섯(15 ~ 17벌 — 시대 · 장소에서 닿는다 · 옷 특징 기본값 · 새 옷은 start_median) · 얇은 갈래 +5
   3. 옷 결 — 소재 +5 · 핏 +3 · 무늬 축(line color · 민무늬 무게 — 묶음에서 민무늬가 가장 많다 · 무늬 옷엔 축째 없음 · styleText 에 안 실림 · patternText)
   4. 옷 색 — 메탈릭 · 네온 · 더스티 · 딥 다크(구체 색이 있는 공방은 여섯씩, hue 는 hues 안) */
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const ROOT = path.resolve(__dirname, '..'), J = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
require('../lib/casual-tree.js'); require('../lib/casual-tree-v2.js');
const C2 = globalThis.AtelierCasualTreeV2;
const tree = J('data/casual-tree.json'), tree2 = J('data/casual-tree-v2.json'), t = C2.make(tree2, tree);
const ctx = { window: {}, console }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT, 'lib/prompt-spec.js'), 'utf8'), ctx);
const SPEC = ctx.window.AtelierSpec;
const HAN = /[가-힣]/, by = (l, k) => (l || []).find(x => x.key === k);
const NEW_KINDS = ['romance', 'prank', 'craft_fail', 'breakdown', 'seasonal', 'work_moment'];
const COMMON = ['fog_swallow', 'heat_wave', 'ice_slip', 'filling_squirt', 'wet_paint', 'mop_skid', 'reunion_run', 'magic_trick', 'giant_bubble', 'drum_march', 'block_tower', 'arm_wrestle', 'ivy_door', 'drawer_keepsake', 'gate_squeeze', 'laundry_rush', 'surprise_party', 'cap_toss', 'book_doze', 'first_footprints',
  'umbrella_share', 'hand_almost', 'secret_letter', 'flower_offer', 'jacket_drape', 'note_slide', 'sneak_bite', 'hide_peek', 'bucket_ambush', 'tiptoe_sneak', 'snowball_ambush', 'pancake_flip', 'yarn_tangle', 'cake_lean', 'pot_boilover', 'paint_smear',
  'map_fork', 'key_snap', 'heel_stuck', 'chain_off', 'dead_end', 'blossom_branch', 'harvest_basket', 'snow_fair', 'goldfish_scoop', 'leaf_jump', 'kite_tug', 'first_customer', 'stack_peek', 'late_work', 'work_praise', 'break_doze'];
const NEW_TP = ['hide_behind', 'sneak_taste', 'broke_apart', 'craft_mess', 'shy_offer', 'gift_wrap', 'work_show', 'stopped_working'];
const NEW_FAMS = ['streetwear', 'office', 'outdoor', 'party', 'winter_knit', 'gothic'];
const out = {};

/* 1. 사건 */
{
  const kinds = tree2.event_kinds.map(k => k.key);
  assert.equal(kinds.length, 15, '종류 열다섯'); for (const k of NEW_KINDS) assert(kinds.includes(k), '새 종류 ' + k);
  for (const k of COMMON) assert(by(tree2.events, k), '공통 사건 ' + k);
  for (const k of NEW_KINDS) assert(tree2.events.filter(r => r.kind === k).length >= 5, '새 종류 ' + k + ' 의 사건 다섯 이상');
  assert(tree2.event_templates.length >= 20, '틀 스물'); for (const k of NEW_TP) assert(by(tree2.event_templates, k), '새 틀 ' + k);
  for (const k of NEW_TP) { const tp = by(tree2.event_templates, k); assert(tree2.props.filter(pr => C2.propFits(t, tp, pr)).length >= 2, '틀 ' + k + ' 에 맞는 소품'); }
  /* 그림으로 안 읽히던 사건(소리 · 화면 밖) — 고쳤거나 그 공방 글 */
  for (const k of ['doorbell_rush', 'cue_dash', 'costume_contest', 'window_rush']) { const r = by(tree2.events, k); if (r) assert(!/has just (rung|been called)|something extraordinary|her name has just been called/.test(r.en), '보이는 순간으로 — ' + k); }
  /* 옷 특징 조건 — 돌 틈에 낀 굽은 하이힐 옷만, 전력 질주 · 다이빙에 하이힐 · 맨옷 X */
  const street = C2.allPlaces(t).find(p => (tree2.places[p.key] || []).includes('k_street') && (tree2.places[p.key] || []).includes('sky') && (p.eras || []).includes('now'));
  const heel = by(tree2.events, 'heel_stuck'), c0 = { place: street.key, era: 'now', frame: 'environmental', weather: '', time: '' };
  assert(C2.eventOk(t, { ...c0, ofam: 'evening' }, heel) && !C2.eventOk(t, { ...c0, ofam: 'everyday' }, heel), '돌 틈 굽 — heels 옷만');
  const rx = { ...heel, key: 'x', outfit: null, not_outfit: ['heels'] };
  assert(C2.eventOk(t, { ...c0, ofam: 'everyday' }, rx) && !C2.eventOk(t, { ...c0, ofam: 'evening' }, rx), 'not_outfit — heels 옷 빼고');
  const dive = by(tree2.events, 'dive_commit'); if (dive) assert.deepEqual([].concat(dive.outfit || []), ['swimsuit'], '다이빙은 수영복 특징만');
  out.events = tree2.events.length; out.kinds = kinds.length; out.tp = tree2.event_templates.length;
  out.byKind = kinds.map(k => k + ' ' + tree2.events.filter(r => r.kind === k).length).join(' · ');
}

/* 2. 갈래 · 옷 */
{
  const OF = tree2.outfit_features;
  for (const k of NEW_FAMS) {
    const f = by(tree.outfits, k); assert(f, '새 갈래 ' + k);
    assert(f.ko && HAN.test(f.ko) && f.en && !HAN.test(f.en), k + ' 이름');
    assert(f.items.length >= 15 && f.items.length <= 20, k + ' 옷 ' + f.items.length);
    for (const it of f.items) { assert(it.ko && HAN.test(it.ko) && it.en && !HAN.test(it.en) && it.start_median, k + '.' + it.key + ' 글 · start_median'); for (const x of [...(OF.add[it.key] || []), ...(OF.remove[it.key] || [])]) assert((C2.FEATURES.includes(x) || /^act_/.test(x)), it.key + ' 특징 ' + x); }
    assert(Array.isArray(OF.defaults[k]) && OF.defaults[k].every(x => (C2.FEATURES.includes(x) || /^act_/.test(x))), k + ' 옷 특징 기본값');
    /* 닿는가 — 시대 → 장소 → 갈래 */
    let n = 0; for (const era of C2.choices(t, {}, 'era', null)) for (const pl of C2.choices(t, { era }, 'place', null)) if (C2.choices(t, { era, place: pl }, 'ofam', null).includes(k)) n++;
    assert(n >= 10, k + ' 이 닿는 시대 × 장소 ' + n);
    out[k] = f.items.length + '벌 · ' + n + '곳';
    /* 놀이터(아이들) — 클럽 · 스트리트 · 고딕은 안 간다 */
    if (['party', 'streetwear', 'gothic'].includes(k)) assert(!tree.places.some(p => p.outfits.includes(k) && (tree2.places[p.key] || []).includes('k_kids')), k + ' 놀이터 X');
  }
  const keys = tree.outfits.flatMap(f => f.items.map(i => i.key)), THIN = ['hw_waffle_set', 'ba_waffle_robe', 'ac_tennis_dress', 'ev_one_shoulder', 'sc_grunge', 'ed_balloon_sleeve', 'br_mermaid', 'rt_flapper', 'dt_ribbed_maxi', 'ad_desert', 'dr_toga_one', 'rs_crochet_cover', 'ww_coverall'];
  for (const k of NEW_FAMS.flatMap(f => by(tree.outfits, f).items.map(i => i.key)).concat(THIN)) assert.equal(keys.filter(x => x === k).length, 1, '새 옷 열쇠가 겹친다 ' + k);   /* 옛 표의 겹침(pkm pirate_captain)은 그대로 */
  for (const k of ['hw_waffle_set', 'ba_waffle_robe', 'ac_tennis_dress', 'ev_one_shoulder', 'sc_grunge', 'ed_balloon_sleeve', 'br_mermaid', 'rt_flapper', 'dt_ribbed_maxi', 'ad_desert', 'dr_toga_one', 'rs_crochet_cover', 'ww_coverall']) assert(keys.includes(k), '얇은 갈래 옷 ' + k);
  out.branches = tree.outfits.length; out.items = keys.length;
}

/* 3. 옷 결 · 무늬 */
{
  // Legacy styling policy remains reproducible for stored records. New finishes have separate cross-atelier tests.
  const t = C2.make({ ...tree2, outfit_variations: undefined }, tree);
  const S = tree2.outfit_style, A = S.axes;
  for (const k of ['washed_denim', 'crushed_velvet', 'sequin', 'vinyl', 'faux_fur']) assert(by(A.material.options, k), '소재 ' + k);
  for (const k of ['oversized_cropped', 'bodycon', 'relaxed_wide']) assert(by(A.fit.options, k), '핏 ' + k);
  const P = A.pattern; assert(P && P.line === 'color' && S.order.includes('pattern'), '무늬 축(line color)');
  const plain = by(P.options, 'plain'); assert(plain && plain.en === '' && plain.weight > 1 && !plain.fams, '민무늬 — 글 없음 · 무게');
  for (const o of P.options) assert(o.ko && HAN.test(o.ko) && !HAN.test(o.en), '무늬 ' + o.key);
  assert(P.options.length >= 10, '무늬 ' + P.options.length);
  /* 무늬 옷(줄무늬 · 꽃무늬 · 레이스 …)엔 축째 없음, 코스프레 · 무대엔 민무늬뿐 */
  const fam = f => by(tree.outfits, f), itemOf = (f, rx) => (fam(f) || { items: [] }).items.find(i => rx.test(i.en));
  const st = itemOf('swimwear', /\b(striped|stripes|floral|print)\b/); if (st) assert.equal(C2.styleOpts(t, { ofam: 'swimwear', item: st.key, frame: 'full_body' }, 'pattern').length, 0, '무늬 수영복엔 무늬 없음 — ' + st.key);
  const co = fam('costume').items.find(i => !new RegExp(P.clash, 'i').test(i.en + ' ' + fam('costume').en));
  if (co) assert.deepEqual(C2.styleOpts(t, { ofam: 'costume', item: co.key, frame: 'full_body' }, 'pattern').map(o => o.key), ['plain'], '무대 의상엔 민무늬만');
  /* 묶음 — 민무늬가 가장 많고 무늬도 여럿, styleText 엔 안 실림, patternText 는 글 */
  let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const sc = [], items = tree.outfits.filter(f => ['everyday', 'resort', 'office', 'streetwear', 'winter_knit', 'homewear', 'retro', 'party'].includes(f.key)).flatMap(f => f.items.map(i => ({ ofam: f.key, item: i.key, frame: 'full_body' })));
  for (let i = 0; i < 400; i++) sc.push({ ...items[Math.floor(rnd() * items.length)] });
  C2.spreadStyles(t, sc, rnd, []);
  const cnt = {}; sc.forEach(s => { const k = (s.ostyle || {}).pattern || '-'; cnt[k] = (cnt[k] || 0) + 1; });
  const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  assert.equal(top, 'plain', '민무늬가 가장 많다 ' + JSON.stringify(cnt));
  assert(cnt.plain / sc.length > 0.3 && Object.keys(cnt).filter(k => k !== 'plain' && k !== '-').length >= 6, '무늬 퍼짐 ' + JSON.stringify(cnt));
  const pat = sc.find(s => s.ostyle && s.ostyle.pattern && s.ostyle.pattern !== 'plain');
  assert(!C2.styleText(t, pat).includes(by(P.options, pat.ostyle.pattern).en), 'styleText 에 무늬 없음');
  assert.equal(C2.patternText(t, pat), by(P.options, pat.ostyle.pattern).en, 'patternText');
  assert.equal(C2.patternText(t, pat, 'pattern'), '', '색 묶음이 무늬면 없음');
  assert.equal(C2.patternText(t, { ...pat, ostyle: { pattern: 'plain' } }), '', '민무늬는 글 없음');
  out.pattern = Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(' · ');
  out.material = A.material.options.length; out.fit = A.fit.options.length;
}

/* 4. 옷 색 */
{
  const list = SPEC.OUTFIT_COLORS || (SPEC.CASUAL || {}).colors, hues = (SPEC.CASUAL || {}).hues || ['pink', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'brown', 'black', 'white', 'grey'];
  for (const k of ['metallic', 'neon', 'dusty', 'deep']) {
    const c = by(list, k); assert(c && HAN.test(c.ko) && !HAN.test(c.en), '색 ' + k);
    if (list.some(x => x.shades && x.shades.length)) assert(c.shades.length === 6 && c.shades.every(s => s.key && HAN.test(s.ko) && !HAN.test(s.en) && hues.includes(s.hue)), '구체 색 ' + k);
  }
  const ks = list.flatMap(c => (c.shades || []).map(s => s.key)); assert.equal(new Set(ks).size, ks.length, '구체 색 열쇠 겹침');
  out.colors = list.length;
}

console.log('PASS 일상컷 확장: 사건 ' + out.events + '(종류 ' + out.kinds + ' — ' + out.byKind + ') · 틀 ' + out.tp + ' · 갈래 ' + out.branches + '(옷 ' + out.items + ' — ' + NEW_FAMS.map(k => k + ' ' + out[k]).join(' · ') + ') · 소재 ' + out.material + ' · 핏 ' + out.fit + ' · 무늬(400컷) ' + out.pattern + ' · 색 묶음 ' + out.colors);
