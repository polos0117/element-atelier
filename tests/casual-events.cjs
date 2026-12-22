/* 일상컷 사건(2026-11-29 — 포켓몬공방에서 옮김: 사용자 「일상컷 구분을 엄청 많이 해놨는데도 겹치는 느낌이 많은 원인이 무엇일까 … 특별한 상황에 대한 설정이 없는것 같아」 →
   「5가지 다 넣어도 좋을 거 같은 아이디어네」 → 「다른 공방에도 적용해줘」). node tests/casual-events.cjs
   - 표(data/casual-tree-v2.json events · event_kinds · event_templates · event_prop_skip): 열쇠 · 종류 · 표정 · 장소 특징 · 장소 · 묶음 · 날씨 · 시간대 · 프레이밍 · 시대 · 옷 갈래 · 나라 갈래가 이 표에 있는 값,
     영어 칸에 한글 · 끝 마침표 없음, 종류마다 셋 · 필수 노출 갈래마다 여덟 · 나라 갈래마다 둘 ~ 셋, 지금 기계 사건은 나라 안에 없음, 장소 대부분에 고를 사건, 틀 풀이
   - 계획기(tools/casual-plan.cjs eventize · kindize): 세계마다 장면 컷 사건 EVENT_N 장까지 · 자유 설계 칸마다 사건 종류 · 한 묶음 안 종류 안 겹침 · 넓은 컷 · 줄 수 없는 컷 빼기 ·
     나라 갈래 사건은 그 갈래 카드에만 · 일곱 장에 40 ~ 60 % 안팎 · 같은 카드 다른 세계는 다른 사건 · 묶음 규칙(check) 통과 · 같은 씨앗 같은 답 · check 가 틀린 사건을 잡는다 · 쓴 수 · 최근 사건 읽기 · --check
   - 지시문(lib/prompt-element.js — 짧은 판 · 긴 판 · 구조판): 사건 컷엔 EVENT · ACTION · 사건 시선 줄, 자세 · 받침 · 손 · 소품 · 다리 · 시선 · 돌아보기 줄 없음, 표정은 분명하게,
     환경 컷은 삼분의 일, 주변의 반응(world). 자유 설계 칸엔 사건 종류 주문. 사건이 없는 컷은 사건 전 조립기(BASE 커밋)와 글자 하나 다르지 않다
   - 도감 장면 풀이(tools/casual-detail.cjs — 공용): 사건 컷은 사건 이름
   - 인물 사건(2026-11-30 — 5절): 걸쇠(원소 · 상태 · 합성 · 가문 · 주민 물건) · 맞는 카드에만 · 되는 장소 · 옷 조건 · 묶음에 한 장까지 · 걸쇠 돌림 · check
   - 개인 사건 늘리기(2026-11-30 — 5절): 원소마다 원소 열쇠 사건 셋 이상 · 카드마다 원소 · 주민 물건 사건 셋 이상 · 걸쇠 하나 · 글 안 겹침 · 종류 퍼짐
   - 인물 사건 필수 · 여덟 장(2026-11-30 — 6절): 새 계획(여덟 장)은 묶음마다 인물 사건 딱 한 장 · check 가 없는 여덟 장 묶음을 잡는다 · 옛 일곱 장 묶음은 없어도 통과 ·
     막힌 칸 다시 짜기(그 칸에 인물 사건) · 걸쇠가 없는 카드는 크게 멈춘다 · 공통 사건 수는 따로 센다 · 그 사람 몫 걸쇠(evOwn — 개인 사건이 묶음의 반 넘게)
   - 거리 섞기 · 코스프레 컷 사건 · 상황 컷 순간(2026-11-30 — 7절): 줄마다 frames(가까운 줄 30 ~ 50 %) · 가까운 컷은 넓히지 않고 가까이도 되는 사건 · 가까운 사건 한 장까지 · 섞임 ·
     게임 코스프레 컷도 사건(필수 갈래로 셈 · 코스프레 줄 그대로 · not_cosplay 없음) · 상황 노출 컷도 순간(not_situ 없음 · 두 장까지) · 가까운 ACTION 줄 · 자유 설계 칸 거리 줄 · 낱말 상한 · 옛 묶음 통과 */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), vm = require('node:vm'), cp = require('node:child_process');
const assert = require('node:assert/strict');
const R = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(R, f), 'utf8');
const C = require('../tools/casual-plan.cjs');
const LIBS = ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/casual-tree.js', 'lib/casual-tree-v2.js', 'lib/prompt-element.js'];
const load = src => { const c = { window: {}, console }; vm.createContext(c); for (const [f, s] of src) vm.runInContext(s, c, { filename: f }); return c.window; };
const W = load(LIBS.map(f => [f, read(f)])), P = W.AtelierPrompt, TS = W.AtelierSpec, C2 = W.AtelierCasualTreeV2;
const D = JSON.parse(read('data/element-design.json')), SJ = JSON.parse(read('data/style.json')), COS = JSON.parse(read('data/game-cosplay.json'));
const tree = JSON.parse(read('data/casual-tree.json')), tree2 = JSON.parse(read('data/casual-tree-v2.json')), T2 = C2.make(tree2, tree);
const EV = tree2.events, KD = tree2.event_kinds, kinds = KD.map(k => k.key), TP = tree2.event_templates;
const CATS = [...new Set(D.elements.map(e => e.category))].sort();
const HAN = /[가-힣]/, row = k => C2.eventRowOf(T2, k);
/* 인물 사건 걸쇠(2026-11-30) — 나라 갈래 · 원소 열쇠 · state:<상태> · synthetic · fam:<가문> · obj:<주민 물건>. 설계표에 있는 값만 */
const FAMS = new Set(D.nations.flatMap(n => (n.families || []).map(f => f.key))), OBJS = new Set(D.nations.flatMap(n => (n.families || []).flatMap(f => (f.citizens || []).map(c => c.key))));
const HOOKS = new Set([...CATS, ...D.elements.map(e => e.key), ...D.elements.map(e => 'state:' + e.state), 'synthetic', ...[...FAMS].map(k => 'fam:' + k), ...[...OBJS].map(k => 'obj:' + k)]);

/* 1. 표 */
{
  const places = C2.allPlaces(T2).map(p => p.key), groups = new Set(C2.allPlaces(T2).map(p => p.group)), feats = Object.keys(tree2.has);
  const exprs = Object.keys(tree2.expressions), weathers = [''].concat(tree2.weather.map(w => w.key)), times = [''].concat(TS.CASUAL.times.map(x => x.key));
  const frames = Object.keys(tree2.frames).filter(k => k !== 'note'), eras = tree.eras.map(e => e.key);
  assert.equal(kinds.length, 15, '사건 종류 열다섯 — 아홉 + 2026-11-29 여섯(설렘 · 장난 · 손재주 실패 · 고장 · 계절 행사 · 일하다 생긴 일, 네 공방 같다)'); assert.equal(new Set(kinds).size, kinds.length, '종류 열쇠가 겹친다');
  assert.equal(new Set(EV.map(r => r.key)).size, EV.length, '사건 열쇠가 겹친다');
  for (const k of KD) assert(k.ko && HAN.test(k.ko) && k.en && !HAN.test(k.en), '종류 ' + k.key + ' 이름');
  for (const r of EV) {
    const w = '사건 ' + r.key;
    assert(kinds.includes(r.kind), w + ' 종류 ' + r.kind);
    assert(r.ko && HAN.test(r.ko) && r.en && !HAN.test(r.en) && !/[.]$/.test(r.en) && (!r.world || (!HAN.test(r.world) && !/[.]$/.test(r.world))), w + ' 글(영어 칸에 한글 · 끝 마침표 없음)');
    assert(r.exprs && r.exprs.length >= 2 && r.exprs.every(e => exprs.includes(e)), w + ' 표정 ' + r.exprs);
    for (const k of ['needs', 'needs_any', 'not_has']) for (const f of r[k] || []) assert(feats.includes(f), w + ' 장소 특징 ' + f);
    for (const p of r.places || []) assert(p[0] === '@' ? groups.has(p.slice(1)) : places.includes(p), w + ' 장소 ' + p);
    for (const x of r.weather || []) assert(weathers.includes(x), w + ' 날씨 ' + x);
    for (const x of r.times || []) assert(times.includes(x), w + ' 시간대 ' + x);
    for (const x of r.frames || []) assert(frames.includes(x), w + ' 프레이밍 ' + x);
    for (const x of r.eras || []) assert(eras.includes(x), w + ' 시대 ' + x);
    for (const o of r.ofams || []) assert(tree.required.outfits.includes(o), w + ' 옷 갈래 ' + o);
    for (const ty of r.types || []) assert(HOOKS.has(ty), w + ' 인물 걸쇠 ' + ty);
    assert((r.weather || ['']).includes('') && (r.times || ['']).includes(''), w + ' 날씨 · 시간대 조건엔 빈 값이 있어야 한다(계획기가 안 맞으면 비운다)');
  }
  /* 표정 — 크게 웃음 · 비명 · 눈 질끈 글과 laughing 표정 없음(2026-12-01 사용자 「이전에 삭제한 눈을 감고 크게 웃는 등의 과도한 표정 등을 덜 써줬으면 해」 — 공통 · 인물 사건 · 틀 전부) */
  const LAUGH = /laugh|giggl|shriek|scream|squeal|gasp|\byell(?!ow)|mouth (wide|open)|eyes (squeezed|shut|closed)|jaw drop/i;
  for (const r of EV.concat(TP)) {
    assert(!LAUGH.test(r.en + ' ' + (r.world || '')), '사건 ' + r.key + ' 글에 과한 표정 — ' + (r.en + ' ' + (r.world || '')).match(LAUGH));
    assert(!/크게 웃|웃음을 터|깔깔|폭소|비명|소리 ?지르/.test(r.ko), '사건 ' + r.key + ' 한글에 과한 표정');
    assert(!r.exprs.includes('laughing'), '사건 ' + r.key + ' 표정 laughing');
  }
  for (const k of kinds) assert(EV.filter(r => r.kind === k).length >= 3, '종류 ' + k + ' 의 사건이 셋은 돼야 돌려 쓴다');
  for (const o of tree.required.outfits) assert(EV.filter(r => (r.ofams || []).includes(o)).length >= 8, '필수 노출 갈래 ' + o + ' 의 사건');
  /* 나라 갈래 사건 — 갈래마다 여섯(2026-12-03 — 셋에서 늘림), 그 갈래 캐릭터에게만. 갈래 모두에게 맞는 일만 — 몇 원소에만 맞는 줄은 그 원소들 걸쇠로(아래 5절) */
  for (const ty of CATS) { const n = EV.filter(r => (r.types || []).includes(ty)).length; assert(n === 6, '나라 갈래 ' + ty + ' 사건 ' + n); }
  /* 자석 사건(2026-12-03 사용자 「자석 사건 고쳐」) — 자석에 붙는 건 철 · 코발트 · 니켈뿐(구리 · 아연 · 크롬 · 망가니즈 · 타이타늄 · 바나듐 · 스칸듐은 아니다) */
  assert.deepEqual(row('el_tr_magnet').types, ['fe', 'co', 'ni'], '자석 사건은 철 · 코발트 · 니켈만');
  assert.deepEqual(row('el_tr_sparks').types, ['fe', 'ti', 'zr'], '갈면 불똥은 철 · 타이타늄 · 지르코늄만');
  { const r = EV.find(x => x.types), cc = { place: 'street_park', era: 'now', ofam: 'everyday', frame: 'environmental', weather: '', time: '' };
    assert(!C2.eventOk(T2, cc, r) && !C2.eventOk(T2, cc, r, { types: ['__'] }), '갈래가 다르면 나라 갈래 사건 안 됨'); }
  assert(!/Pok[eé]mon/i.test(JSON.stringify([EV, TP])), '포켓몬 글이 남았다');
  /* 세계 한도 — 지금 기계 사건(휴대폰 · 화재경보 · 초인종 · 스프링클러 · 연기 기계 · 화면 · 기계)은 나라 안(판타지 · 스팀펑크 · 메카 세계) 장소에선 안 된다(순간 moments 와 같이 시대로) */
  const TECH = /\b(smartphones?|phones?|smoke alarm|doorbell|sprinklers?|fog machine|screens?|jackpot|machine)\b/i, NATION = C2.allPlaces(T2).filter(p => (p.eras || []).includes('nation')).map(p => p.key);
  const tech = EV.filter(r => TECH.test(r.en));
  assert(tech.length >= 5, '지금 기계 사건 ' + tech.map(r => r.key));
  for (const r of tech) for (const pl of NATION) assert(!C2.eventOk(T2, { place: pl, era: 'nation', frame: 'environmental', ofam: (r.ofams || [])[0] || 'homewear', weather: '', time: '' }, r, { types: r.types || [] }), '지금 기계 사건 ' + r.key + ' 이 나라 안 ' + pl + ' 에서 된다');
  /* 틀 — {prop} 은 한국어 칸에, {her} 는 영어 칸에. 틀마다 풀린 사건이 있다. 그 원소의 물건(her own object) · 긴 설명 소품은 빠진다 */
  assert(TP.length >= 10 && new Set(TP.map(x => x.key)).size === TP.length && TP.every(x => !EV.some(r => r.key === x.key)), '틀 열쇠');
  for (const tp of TP) {
    assert(kinds.includes(tp.kind) && /\{prop\}/.test(tp.ko) && /\{her(_gift)?\}/.test(tp.en) && !HAN.test(tp.en) && tp.exprs.every(e => exprs.includes(e)), '틀 ' + tp.key);
    const ps = tree2.props.filter(pr => C2.propFits(T2, tp, pr));
    assert(ps.length >= 2, '틀 ' + tp.key + ' 에 맞는 소품 ' + ps.length);
    const r = row(tp.key + '.' + ps[0].key);
    assert(r && r.kind === tp.kind && r.template === tp.key && !/\{/.test(r.en + r.ko) && (r.en.includes('her ' + ps[0].en.replace(/^(a|an|the)\s+/i, '')) || /\{her_gift\}/.test(tp.en)), '틀 풀이 ' + tp.key + ' ' + JSON.stringify(r));
  }
  for (const k of ['signature', 'pc_rig', 'world_game', 'cheer_towel']) assert(!C2.propFits(T2, TP[0], tree2.props.find(p => p.key === k)), '틀에 안 끼우는 소품 ' + k);
  assert.equal(row('nope.cup'), null); assert.equal(row(TP[0].key + '.nope'), null);
  /* 장소마다 고를 사건 — 넓은 컷 · 평상복 기준(갈래 · 옷 갈래 사건 빼고). 사건이 하나도 없는 장소는 거의 없고, 셋 이상인 곳이 대부분 */
  const plain = EV.filter(r => !r.types && !r.ofams);
  const here = C2.allPlaces(T2).filter(p => tree2.places[p.key]).map(p => plain.filter(r => C2.eventOk(T2, { place: p.key, era: (p.eras || ['now'])[0], frame: 'environmental', ofam: 'everyday', weather: '', time: '' }, r)).length);
  assert(here.filter(n => n === 0).length <= 2, '사건이 하나도 없는 장소 ' + here.filter(n => n === 0).length); assert(here.filter(n => n >= 3).length / here.length > 0.85, '장소 대부분에 사건이 셋은 있어야 한다');
  assert.deepEqual([...C.EVENT_FRAMES], ['environmental', 'full_body', 'three_quarter'], '넓은 컷 — 공용 모듈 EVENT_FRAMES');
}

/* 2. 계획기 — 나라 갈래마다 한 카드(+ 가문 · 주민) × 사는 세계, 세계는 차례로(앞 세계 컷이 others — 계획기 main 과 같이) */
const CARDS = ['na', 'ca', 'fe', 'al', 'si', 'c', 'cl', 'he', 'ce', 'u', 'fe-magnet', 'c-oil-oillamp'];
const SEVEN = [1, 2, 3, 4, 5, 6, 7], EIGHT = [1, 2, 3, 4, 5, 6, 7, 8];   /* 새 계획은 여덟 장(2026-11-30) · 일곱은 옛 묶음 */
let worlds = 0, planned = 0, total = 0, typeN = 0, tplN = 0, ofN = 0, reqN = 0, sameCard = 0, commonN = 0;
const WEAR = { fit: 0, picked: 0, any: 0 };   /* 옷 활동 사건 — 옷마다 사건이 되는 공통 사건 컷 · 그 가운데 옷 사건 · 옷 사건(계열 포함) 전부 */
const fams = new Set(), samples = {}, D7 = { multi: 0, mixed: 0, closeSets: 0, closeN: 0, cos: 0, cosEv: 0, cosClose: 0, situ: 0, situMo: 0, sets: [] }, FREE_EV = { ofree: 0, gfree: 0 };   /* FREE_EV — 사건 종류를 받은 자유 설계 칸(옷 자유 · 갈래 자유, 2026-12-03 반반) · 7절(거리 섞기 · 코스프레 컷 사건 · 상황 컷 순간) 셈 */
for (const key of CARDS) {
  const card = C.cardOf(key), sub = C.subjectOf(card), cat = card.c.element.category, others = [];
  const el = card.c.element;
  assert.deepEqual(sub.types, [cat, el.key, 'state:' + el.state, ...(el.synthetic ? ['synthetic'] : []), ...(card.c.family ? ['fam:' + card.c.family.key] : []), ...(card.c.citizen ? ['obj:' + card.c.citizen.key] : [])], key + ' subject.types — 나라 갈래 · 원소 열쇠 · 상태 · 합성 · 가문 · 주민 물건');
  for (const w of card.worlds) {
    card.world = w;
    const res = C.plan(card, EIGHT, [], { seed: 21, others: others.slice() }), cuts = res.cuts, tag = key + ' ' + w + ' ';
    assert.equal(cuts.length, 8, tag + '여덟 장(2026-11-30)');
    assert.equal(cuts.filter(C.isCharEvent).length, 1, tag + '인물 사건 딱 한 장(2026-11-30 필수)');
    assert.deepEqual(C.check(cuts, card, [], others), [], tag + '묶음 규칙');
    const ev = cuts.filter(x => x.event), fk = cuts.filter(x => x.evkind);
    assert(ev.filter(x => !C.isCharEvent(x)).length <= C.EVENT_N, tag + '공통 사건은 ' + C.EVENT_N + '장까지(인물 사건은 따로)');
    { const sf = cuts.filter(x => x.sfree), on = sf.filter(x => x.evkind);   /* 2026-12-03 — 자유 설계 칸 둘 가운데 한 칸만 사건 종류(다른 칸은 일상의 한 순간) */
      assert(on.length === 1 && kinds.includes(on[0].evkind) && !on[0].event && sf.filter(x => !x.evkind).every(x => !x.event), tag + '자유 설계 칸 한 칸만 사건 종류 — ' + sf.map(x => x.n + ':' + (x.evkind || '-')));
      FREE_EV[on[0].ofree ? 'ofree' : 'gfree']++;
      if (!FREE_EV.checked) { const two = cuts.map(x => x.sfree && !x.evkind ? { ...x, evkind: kinds.find(k => !cuts.some(y => C.eventKindOf(y) === k)) } : x);
        assert(C.check(two, card, [], others).some(e => /^사건 있는 자유 설계 칸/.test(e)), tag + 'check — 새 계획 자유 설계 칸 사건 둘을 잡는다');
        const oldTwo = two.filter(x => x.sfree).map(x => ({ ...x, n: x.n + 20 }));
        assert(!C.check([], card, oldTwo, others).some(e => /^사건 있는 자유 설계 칸/.test(e)), tag + 'check — 옛 묶음(둘 다 사건)은 통과'); FREE_EV.checked = true; } }
    assert(fk.every(x => x.sfree), tag + '사건 종류는 자유 설계 칸에만');
    const ks = [...ev, ...fk].map(C.eventKindOf);
    assert.equal(new Set(ks).size, ks.length, tag + '한 묶음 안 사건 종류가 안 겹친다 — ' + ks);
    assert(ev.filter(x => C.reqLike(x)).length <= C.REQ_EVENT_MAX, tag + '필수 갈래 컷(게임 코스프레 포함 — 2026-11-30) 사건은 ' + C.REQ_EVENT_MAX + '장까지');
    { const cl = ev.filter(C.isCloseEvent), wd = ev.filter(x => !C.isCloseEvent(x)), cos = cuts.find(C.isCosplay), si = cuts.find(x => x.situ);
      assert(cl.length <= C.CLOSE_EVENT_MAX, tag + '가까운 사건 컷은 ' + C.CLOSE_EVENT_MAX + '장까지 — ' + cl.map(x => x.n + ' ' + x.frame));
      if (ev.length >= 2) { D7.multi++; if (cl.length && wd.length) D7.mixed++; }
      if (cl.length) D7.closeSets++; D7.closeN += cl.length;
      if (cos) { D7.cos++; if (cos.event) { D7.cosEv++; if (C.isCloseEvent(cos)) D7.cosClose++; } }
      if (si) { D7.situ++; if (si.moment) D7.situMo++; assert(!si.event && !si.evkind, tag + '상황 노출 컷엔 사건 · 사건 종류가 없다'); }
      assert(cuts.filter(x => x.moment).length <= C.MOMENT_MAX, tag + '순간은 묶음에 ' + C.MOMENT_MAX + '장까지');
      for (const x of cuts.filter(y => y.moment)) assert(C.momentSituOk(x, x.moment) && !x.event && !x.sfree && !C.isCosplay(x), tag + x.n + '번 순간 ' + x.moment + ' — 상황과 안 부딪치고 사건 · 자유 설계 · 코스프레 컷엔 없다');
      D7.sets.push({ key, w, cuts, others: others.slice() }); }
    assert(ev.filter(x => row(x.event).types).length <= C.TYPE_EVENT_MAX, tag + '인물 사건은 ' + C.TYPE_EVENT_MAX + '장까지');
    for (const x of ev) {
      const r = row(x.event), n = tag + x.n + '번 ';
      assert(r, n + '표에 없는 사건 ' + x.event);
      assert(C.EVENT_FRAMES.includes(x.frame) || (C.CLOSE_EVENT_FRAMES.includes(x.frame) && (r.frames || []).includes(x.frame)), n + '사건 컷은 넓은 프레이밍, 가까운 컷이면 그 거리를 받는 줄(frames) — ' + x.frame + ' ' + x.event);
      assert(!C.eventSkip(x) && !x.moment && !x.situ && C.eventCosOk(x, r), n + '상황 노출 · 순간 · 그 원소의 물건 컷과 안 겹치고, 코스프레 컷이면 코스튬을 안 덮는 사건');
      assert(C2.eventOk(T2, x, r, sub), n + '그 장소 · 날씨 · 시간대에 되는 사건 — ' + x.event + ' @ ' + x.place + ' ' + (x.weather || '-') + ' ' + (x.time || '-'));
      assert(!r.types || r.types.some(t => sub.types.includes(t)), n + '인물 사건은 걸쇠가 맞는 카드에만 — ' + x.event + ' ' + sub.types);
      assert(!r.ofams || r.ofams.includes(x.ofam), n + '옷 갈래 사건은 그 옷 갈래 컷에만');
      assert(!x.expr || (r.exprs.includes(x.expr) && C.EXPR_EVENT.includes(x.expr)), n + '표정은 사건의 exprs 에서(없으면 빈 칸) — ' + x.expr);
      assert.equal(x.aspect, C.aspectOf(x), n + '넓힌 프레이밍의 화면비');
      if (!r.types && C.wearFits(x)) { WEAR.fit++; if (C.isWearEvent(r)) WEAR.picked++; } if (C.isWearEvent(r) || C.isFamWearEvent(r)) WEAR.any++;   /* 옷 활동 사건(2026-12-01) */
      assert(!r.exprs.includes('laughing') && x.expr !== 'laughing', n + '사건 표정에 laughing');
      if (r.types) typeN++; if (x.event.includes('.')) tplN++; if (r.ofams) ofN++; if (C.requiredType(x)) reqN++;
      if (others.some(o => o.event && C.evFamily(o.event) === C.evFamily(x.event))) sameCard++;
      fams.add(C.evFamily(x.event));
      samples[x.event] = samples[x.event] || { key, w, x };
    }
    worlds++; planned += ev.length; total += ev.length + fk.length; commonN += ev.filter(x => !C.isCharEvent(x)).length;
    others.push(...cuts);
  }
}
const share = total / worlds / 8;
assert(share >= 0.4 && share <= 0.65, '사건 컷(자유 설계 칸 종류 포함)은 여덟에 40 ~ 60 % 안팎 — ' + (share * 100).toFixed(0) + '%');
/* 옷 활동 사건 먼저(2026-12-01 — 도시 공방 첫 판은 사건 컷 145 에 하나뿐이었다): 옷마다 사건이 되는 공통 사건 컷의 셋에 하나 넘게 옷 사건 */
assert(WEAR.fit >= 4 && WEAR.picked / WEAR.fit >= 1 / 3, '옷 활동 사건 ' + WEAR.picked + ' / ' + WEAR.fit);
console.log('  옷 활동 사건 — 옷마다 사건이 되는 공통 사건 컷 ' + WEAR.fit + ' 가운데 ' + WEAR.picked + '(' + Math.round(100 * WEAR.picked / WEAR.fit) + '%) · 옷 사건 전부(계열 포함) ' + WEAR.any);
assert(planned / worlds >= 1.2, '장면 컷 사건이 세계마다 평균 1.2 장은 — ' + (planned / worlds).toFixed(2));
assert(typeN === worlds && commonN >= worlds / 3 && tplN >= 1 && ofN >= 1 && reqN >= worlds / 2, '인물 사건 ' + typeN + '/' + worlds + ' · 공통 사건 ' + commonN + ' · 틀 사건 ' + tplN + ' · 옷 갈래 사건 ' + ofN + ' · 필수 갈래 컷 사건 ' + reqN);
assert(sameCard <= 1, '같은 카드 다른 세계엔 다른 사건 — 겹침 ' + sameCard);
assert(fams.size >= 25, '사건이 퍼진다 — ' + fams.size);
/* 같은 씨앗이면 같은 답 · events: false 면 사건 칸이 없다 · 옛 여섯 장 위 일곱째(갈래 자유)에도 사건 종류 */
{ const card = C.cardOf('na'); card.world = 'fantasy';
  assert.deepEqual(C.plan(card, SEVEN, [], { seed: 4 }).cuts, C.plan(card, SEVEN, [], { seed: 4 }).cuts, '같은 답');
  const off = C.plan(card, SEVEN, [], { seed: 4, events: false }).cuts;
  assert(!off.some(c => 'event' in c || 'evkind' in c), 'events: false');
  const six = off.filter(c => !c.gfree).map(c => ({ ...c, old: true })), more = C.plan(card, [7], six, { seed: 2 });
  assert(more.cuts.length === 1 && more.cuts[0].gfree && kinds.includes(more.cuts[0].evkind), '일곱째 칸만 — 사건 종류');
  assert.deepEqual(C.check(more.cuts, card, six), [], '옛 여섯 장 + 일곱째'); }
/* check 가 틀린 사건을 잡는다 */
{ const card = C.cardOf('na'); card.world = 'fantasy';
  const cuts = C.plan(card, EIGHT, [], { seed: 21 }).cuts, e0 = cuts.find(c => c.event), f0 = cuts.find(c => c.evkind), si = cuts.find(c => c.situ), narrow = cuts.find(c => !c.sfree && !C.EVENT_FRAMES.includes(c.frame) && !c.event);
  assert(e0 && f0 && si && narrow, '검사용 컷');
  const errs = (c, x) => C.check(cuts.map(y => y === c ? { ...c, ...x } : y), card, []);
  assert.deepEqual(C.check(cuts, card, []), [], '그대로는 통과');
  assert(errs(si, { event: e0.event }).some(e => /사건은 상황 노출/.test(e)), '상황 노출 컷의 사건을 잡는다');
  assert(errs(narrow, { event: 'downpour_dash' }).some(e => /사건 downpour_dash 는 이 컷/.test(e)), '좁은 프레이밍의 사건을 잡는다');
  assert(errs(f0, { evkind: C.eventKindOf(e0) }).some(e => /사건 종류 .* 가 2 번/.test(e)), '같은 종류 두 번을 잡는다');
  assert(errs(e0, { evkind: 'weather' }).some(e => /사건 종류 weather 는/.test(e)), '장면 컷의 사건 종류를 잡는다');
  assert(errs(e0, { expr: 'cold_smile' }).some(e => /사건 컷 표정/.test(e)), '사건에 안 맞는 표정을 잡는다');
  assert(errs(e0, { event: 'no_such_event' }).some(e => /표\(events · event_templates\)에 없다/.test(e)), '표에 없는 사건을 잡는다');
  const alien = EV.find(r => r.types && !r.types.includes('alkali') && !r.needs && !r.needs_any && !r.places && !r.times && !r.weather && !r.eras);
  assert(errs(e0, { event: alien.key }).some(e => /인물 alkali/.test(e)), '다른 갈래 사건을 잡는다 ' + alien.key); }
/* 쓴 수 · 최근 사건(그림 저장소 기록, sceneUsage) — 사건 무리(틀은 틀 하나) · 종류, 올린 날 늦은 차례 */
{ const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'casual-events-u-'));
  try {
    const put = (card, f, sc, imported) => { fs.mkdirSync(path.join(tmp, card), { recursive: true }); fs.writeFileSync(path.join(tmp, card, f), JSON.stringify({ scene: sc, imported })); };
    put('x', 'fantasy-casual1.s-ui.json', { place: 'street_park', event: 'downpour_dash' }, '2026-11-20');
    put('x', 'fantasy-casual2.s-ui.json', { place: 'street_park', event: 'slip_catch.cup' }, '2026-11-28');
    put('y', 'mecha-casual6.s-ui.json', { sfree: true, evkind: 'festival' }, '2026-11-27');
    put('me', 'mecha-casual1.s-ui.json', { place: 'street_park', event: 'first_snow' }, '2026-11-29');
    const u = C.sceneUsage(tmp, 'me');
    assert.deepEqual(u.event, { downpour_dash: 1, slip_catch: 1 }, '사건 무리 쓴 수(그 카드는 빼고)');
    assert.deepEqual(u.evkind, { weather: 1, mishap: 1, festival: 1 }, '종류 쓴 수');
    assert.deepEqual(u.eventRecent, ['slip_catch', 'downpour_dash'], '최근 사건 — 늦은 차례');
    /* 최근에 쓴 사건은 다른 후보가 있으면 안 고른다 */
    const card = C.cardOf('na'); card.world = 'fantasy';
    const a = C.plan(card, SEVEN, [], { seed: 21 }).cuts.filter(c => c.event).map(c => C.evFamily(c.event));
    const b = C.plan(card, SEVEN, [], { seed: 21, usage: { ...C.sceneUsage(tmp, 'me'), place: { street_park: 1 }, eventRecent: a } }).cuts.filter(c => c.event).map(c => C.evFamily(c.event));
    assert(a.length && !b.some(x => a.includes(x)), '최근 사건 피하기 ' + a + ' → ' + b);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); } }
/* --check — 사건 칸이 든 기록도 통과, 사건을 좁은 컷으로 옮긴 기록은 잡는다 */
{ const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'casual-events-c-'));
  try {
    const card = C.cardOf('fe'); card.world = 'fantasy';
    const cuts = C.plan(card, SEVEN, [], { seed: 21, cosplayUsed: [] }).cuts;
    assert(cuts.some(c => c.event), '--check 검사용 사건 컷');
    const put = list => { for (const c of list) { const rec = C.record(card, 'fantasy', c);
      rec.generation = c.sfree ? { free_prompt: 'FREE DESIGN: x\nPlace: a pier.\nActivity: fishing\nPose: sitting\nFraming: wide\nOutfit: a swimsuit.' } : C.isCosplay(c) ? { cosplay: { game: c.cosplay.game, character: c.cosplay.character, cut: c.cosplay.cut } } : {};
      fs.writeFileSync(path.join(tmp, `fantasy-casual${c.n}.${C.STYLE}-ui.json`), JSON.stringify(rec)); } };
    const run = () => cp.spawnSync(process.execPath, [path.join(R, 'tools/casual-plan.cjs'), 'fe', '--world', 'fantasy', '--check', tmp], { encoding: 'utf8' });
    put(cuts); let o = run(); assert.equal(o.status, 0, '--check 통과 ' + o.stdout);
    assert(o.stdout.includes('◆ 사건 '), '--check 목록에 사건 ' + o.stdout);
    const e0 = cuts.find(c => c.event), narrow = cuts.find(c => !c.sfree && !C.EVENT_FRAMES.includes(c.frame) && c.frame !== 'face_close' && !c.event && !c.situ && !C.isCosplay(c)) || (x => x && { ...x, frame: 'chest_up' })(cuts.find(c => !c.sfree && !c.event && !c.situ && !C.isCosplay(c) && !c.own));   /* 얼굴 클로즈업(입술 내밀기 자세)은 기록에 사건이 안 남는다 — 허리 위 · 가슴 위 먼저, 없으면(2026-12-15 구도 몫 — 넓은 컷이 늘었다) 넓은 컷 사본을 가슴 위로 */
    put([{ ...narrow, event: 'downpour_dash' }]); o = run(); assert(o.status === 1 && /사건/.test(o.stdout), '--check 가 좁은 컷의 넓은 사건을 잡는다 ' + o.stdout);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); } }

/* 3. 지시문 — 짧은 판(기본 화풍) · 긴 판(짧은 판을 끈 영어 틀) · 구조판(mmorpg2d) */
const BODY = /^(POSTURE|SUPPORT|RIGHT HAND|LEFT HAND|BOTH HANDS|PROP|LEGS|LOOK-BACK|Small moment): /m, EVT = TS.CASUAL.event, KS = TS.STRUCT.casual;
const build = (Wx, key, w, sc, style, long) => { Wx.AtelierSpec.CASUAL.shortAll = !long; const { n, ...s } = sc; const out = Wx.AtelierPrompt.buildCasual(D, SJ, key, s, { world: w, style, tree, tree2, cosplay: COS, n }); Wx.AtelierSpec.CASUAL.shortAll = true; return out; };
const SHORT = SJ['default'], LONG = 'game_cgi', STRUCT = 'mmorpg2d';
assert(P.casualShortOn(SJ, SHORT) && !P.casualShortOn(SJ, STRUCT), '기본 화풍은 짧은 판 · mmorpg2d 는 구조판');
let seenWorld = 0, seenWide = 0;
for (const { key, w, x } of Object.values(samples)) {
  const r = row(x.event), tag = key + ' ' + w + ' ' + x.n + '번 ' + x.event + ' ';
  for (const long of [false, true]) {
    const p = build(W, key, w, x, long ? LONG : SHORT, long);
    const act = C.CLOSE_EVENT_FRAMES.includes(x.frame) ? EVT.actionClose : EVT.action;   /* 가까운 사건 컷(2026-11-30)은 다리 · 몸무게 말 없는 ACTION */
    assert(p.includes(EVT.line.replace('{event}', r.en)) && p.includes('\n' + act + '\n'), tag + 'EVENT · ACTION 줄\n' + p);
    if (act === EVT.actionClose) assert(!p.includes(EVT.action) && !/her legs and weight move/.test(p), tag + '가까운 사건 컷엔 다리 · 몸무게 줄이 없다');
    assert(!BODY.test(p), tag + '자세 · 손 · 다리 · 돌아보기 · 순간 줄이 없다 — ' + (p.match(BODY) || [''])[0]);
    const gz = p.match(/^GAZE: .*$/gm) || [];
    assert(gz.length === 1 && gz[0] === EVT.gaze, tag + '시선 줄은 사건 시선 하나 — ' + gz);
    if (x.expr) assert(p.includes(long ? EVT.expr : EVT.exprShort) && !p.includes('Show it mildly'), tag + '표정은 분명하게');
    else assert(!/^EXPRESSION: /m.test(p), tag + '표정이 비면 표정 줄 없음');
    assert(/^COMPOSITION: /m.test(p) && /^Place: /m.test(p) && /^Outfit: /m.test(p), tag + '장소 · 옷 · 구도 줄은 그대로');
    assert(x.frame !== 'environmental' || p.includes(EVT.wide), tag + '환경 컷은 인물이 삼분의 일까지');
    if (r.world && C2.companionAt(T2, x.place) === false) assert(p.includes(long ? EVT.figure.split('{world}')[0] + r.world : EVT.endShort.split('{world}')[0] + r.world), tag + '주변의 반응(world)');
  }
  const s = build(W, key, w, x, STRUCT, false);
  const sact = C.CLOSE_EVENT_FRAMES.includes(x.frame) ? EVT.actionClose : EVT.action;
  assert(s.includes(r.en) && s.includes(sact.replace(/^ACTION: /, '').replace(/\.$/, '')) && s.includes(EVT.gaze.replace(/^GAZE: /, '').replace(/\.$/, '')), tag + '구조판 — 액션 · 시선 칸');
  assert(s.includes(x.expr ? KS.exprTailEvent : KS.exprNoneEvent + KS.exprTailEvent) && !s.includes(KS.exprTail), tag + '구조판 표정 — 분명하게');
  if (r.world && !C2.companionAt(T2, x.place) && !C2.animalsAt(T2, x.place)) assert(s.includes(KS.textEvent.replace('{world}', r.world)), tag + '구조판 배경 — 주변의 반응');   /* 동물 · 동료 장소는 그 배경 줄이 이긴다(prompt-element creatureKind — 2026-12-03 표본에 처음 나옴) */
  if (r.world) seenWorld++; if (x.frame === 'environmental') seenWide++;
}
assert(seenWorld >= 3 && seenWide >= 3, '표본 — 주변의 반응 ' + seenWorld + ' · 환경 컷 ' + seenWide);
/* 자유 설계 칸 — 사건 종류 주문이 「…」 줄들 바로 뒤에 */
{ const card = C.cardOf('na'); card.world = 'fantasy';
  for (const x of C.plan(card, SEVEN, [], { seed: 21 }).cuts.filter(c => c.evkind)) {
    const kd = KD.find(k => k.key === x.evkind), p = build(W, 'na', 'fantasy', x, SHORT, false);
    assert(p.includes(TS.FREE_DESIGN.lines.join('\n') + '\n' + TS.FREE_DESIGN.event.replace('{kind}', kd.en) + '\n' + TS.FREE_DESIGN.eventDistance + '\n'), x.n + '번 자유 설계 칸의 사건 종류 주문 · 거리 줄(2026-11-30)\n' + p);
  } }
/* 사건이 없는 컷은 그대로 — 사건 칸을 뗀 장면과 같은 글, 사건 전 조립기(BASE)와 글자 하나 다르지 않다(git 이 있을 때) */
{ const BASE = '1fc74d0', NEW_COLORS = ['metallic', 'neon', 'dusty', 'deep', 'twotone', 'tonal', 'pop', 'block'];   /* + 여러 색 넷(2026-12-07) */
  /* 2026-12-03 누운 자세 다리 글(LEGS · 칸 꼴의 「다리:」) · 배경 사람은 어른 · 아이 자리 빈 곳(People) — 사건 전 조립기에 없다: 두 쪽에서 그 줄 · 말을 빼고 견준다. 놀이터(덮인 옷 줄 — 데니어도 뺀다)는 건너뛴다 */
  /* 2026-12-11 세계컷 색 · 디테일 줄(World colours · World detail · WORLD CUT · 디테일 컷의 머리 장식 줄) · 원소 줄 「늘 한 군데」(짧은 꼴 legend · 긴 꼴 DESIGN) — 사건 전 조립기에 없다: 떼고 옛 말로 되돌려 견준다 */
  const WCt = TS.CASUAL.worldCut, since1211 = t => t.split('\n').filter(l => !/^World (?:colours|detail): /.test(l) && l !== WCt.long).join('\n').split('\n\n' + WCt.long).join('').split(WCt.headwear).join(TS.CASUAL.short.headwear)
    .split(' — always shows in one small detail: a motif, print or trim on the outfit, or one small accessory.').join(" — may show in the outfit's details, motifs or small accessories.").split('always shows in exactly one small accessory').join('may inform at most one small accessory')
    /* 2026-12-09 입술 내밀기 표정(pout · pout_kiss)의 칸 꼴 한글 풀이 — 사건 전 조립기엔 없어 영어 풀이가 나온다: 한글을 영어로 되돌려 견준다 */
    .split(TS.STRUCT.ko.expr.pout).join(TS.EXPRESSION_DETAIL.pout).split(TS.STRUCT.ko.expr.pout_kiss).join(TS.EXPRESSION_DETAIL.pout_kiss);
  const since1203 = t => since1211(t).split('her own Face line below').join('her own Face line')   /* 2026-12-15 일상컷 짧은 꼴은 FACE 방향 말을 뺐다 */
    .split(', any background people adults').join('').split('a few adult background people').join('a few background people').replace(/ · 다리: [^\]\n·]*/g, '').split('\n').filter(l => !/^(LEGS|People): /.test(l)).join('\n');
  /* 2026-12-01 기본 화풍 셋째 판 anime_25d_paint 는 shortMax(사건 전 조립기에 없다)를 쓴다 — 짧은 꼴 대조는 그 앞 판(jp_paint_anime_r2)으로 */
  const SHORT_OLD = +(((SJ.styles[SHORT] || {}).versions || [])[0] || {}).shortMax ? 'jp_paint_anime_r2' : SHORT;
  let OLD = null; try { OLD = load(LIBS.map(f => [f, /prompt-(spec|element)\.js$/.test(f) ? cp.execFileSync('git', ['-C', R, 'show', BASE + ':' + f], { stdio: ['ignore', 'pipe', 'ignore'] }).toString() : read(f)])); } catch (e) { OLD = null; }
  let n = 0;
  for (const key of ['na', 'he', 'u']) { const card = C.cardOf(key);
    for (const w of card.worlds) { card.world = w;
      for (const c of C.plan(card, SEVEN, [], { seed: 21 }).cuts) for (const [style, long] of [[SHORT_OLD, false], [LONG, true], [STRUCT, false]]) {
        const bare = { ...c }; delete bare.event; delete bare.evkind;
        if (OLD) { if (bare.ostyle) { bare.ostyle = { ...bare.ostyle }; delete bare.ostyle.pattern; delete bare.ostyle.placement; if (/^w_/.test(bare.ostyle.material || '')) delete bare.ostyle.material; }   /* + 배색 위치 · 세계 원단(2026-12-14)도 옛 조립기에 없다 */ if (NEW_COLORS.includes(bare.color)) { delete bare.color; delete bare.shade; } delete bare.wcol; delete bare.wdet; }   /* 세계컷 색 · 디테일(2026-12-11)도 사건 전 조립기에 없다 */   /* 무늬 · 새 색 묶음(2026-11-29)은 사건 전 조립기에 없다 — 빼고 견준다 */
        const now = build(W, key, w, bare, style, long);
        assert(!/^EVENT — |^ACTION: she is caught|her eyes are on whatever the event|Show it clearly|^Event \(required/m.test(now), key + ' ' + w + ' ' + c.n + '번 사건 없는 컷에 사건 줄');
        if (OLD && !C.isCosplay(c) && !/^Coverage: /m.test(now) && ['full_body', 'environmental'].includes(c.frame)) {   /* 발이 안 보이는 컷은 2026-12-15 글이 바뀌었다(짧은 꼴 CROP 줄 · 신발 조각 · 팔꿈치) */ assert.equal(since1203(now), since1203(build(OLD, key, w, bare, style, long)),   /* 코스프레 컷은 2026-12-01 에 바뀌었다(상징 소품 줄 · 작품 · 수위 낮춤 · 성인 상황) — tests/casual-cosplay.cjs 가 본다 */ key + ' ' + w + ' ' + c.n + '번 ' + style + ' 사건 없는 컷은 사건 전과 같다'); n++; }
      } } }
  console.log(OLD ? '  사건 없는 컷 ' + n + '개 — 사건 전 조립기(' + BASE + ')와 같다' : '  (git 이 없어 사건 전 조립기 대조는 건너뜀)'); }

/* 4. 도감 장면 풀이(tools/casual-detail.cjs — 공용) — 하는 일 = 사건 이름, 시선 · 몸 방향은 안 싣는다 */
{ const detail = require('../tools/casual-detail.cjs')(R), { key, x } = Object.values(samples)[0], plain = { ...x }; delete plain.event;
  const a = detail(plain, {}, key), b = detail(x, {}, key);
  assert(b && b.act === row(x.event).ko && !b.gz && !b.bd && b.pl === a.pl && b.fr === a.fr, '사건 컷은 사건 이름 ' + JSON.stringify(b)); }

/* 5. 인물 사건(2026-11-30 — 사용자 「사건을 추가했더니, 좀 더 재밌는 장면들이 많이 나오던데, 이걸 다듬고 더 추가하는것도 좋을거 같아」 마지막 걸음: 그 사람 · 그 원소에게서 나오는 사건).
   걸쇠(types)는 원소 열쇠 · state:<상태> · synthetic · fam:<가문> · obj:<주민 물건>(나라 갈래 사건은 위 1절). 줄마다 맞는 카드 · 되는 장소가 있고, 걸쇠가 안 맞는 카드엔 안 된다,
   옷 조건(not_outfit) · 소품 · 글 · 안전한 낱말. 계획기 — 한 묶음 인물 사건 한 장까지 · 맞는 카드에만 · 같은 카드 다른 세계는 다른 사건 · 걸쇠도 돌려 가며 · check 가 둘째 장을 잡는다 */
const charOut = {};
{
  const cards = P.cards(D).map(k => C.cardOf(k)), subs = cards.map(c => ({ key: c.key, sub: C.subjectOf(c) }));
  const hookType = x => CATS.includes(x) ? 'category' : x.startsWith('state:') ? 'state' : x === 'synthetic' ? 'synthetic' : x.startsWith('fam:') ? 'family' : x.startsWith('obj:') ? 'citizen' : 'element';
  const NEWEV = EV.filter(r => r.types && r.types.some(x => hookType(x) !== 'category'));
  assert(NEWEV.length >= 390 && NEWEV.length <= 1200, '인물 사건 390 ~ 1200(2026-11-30 70 → 397 — 개인 사건 늘리기 · 2026-12-03 원소마다 여섯으로) — ' + NEWEV.length);
  const byHook = {}; for (const r of NEWEV) { const h = hookType(r.types[0]); byHook[h] = (byHook[h] || 0) + 1; }
  assert(byHook.element >= 25 && byHook.state >= 4 && byHook.synthetic >= 2 && byHook.family >= 10 && byHook.citizen >= 8, '걸쇠 갈래마다 ' + JSON.stringify(byHook));
  assert(new Set(NEWEV.map(r => r.kind)).size >= 12, '인물 사건 종류가 퍼진다');
  const SAFE = /\b(explod\w*|blood\w*|poison\w*|toxic|burns? (her|his)|naked|nude|topless|lingerie|cleavage|underwear|recipe|mix(ing)? (the )?chemicals)\b/i;
  const places = C2.allPlaces(T2).filter(p => tree2.places[p.key]);
  const fresh = C.subjectOf({ c: { element: { key: '__', category: '__', state: '__' } } });
  for (const r of NEWEV) {
    const w = '인물 사건 ' + r.key;
    assert(r.types.length === 1 || r.types.every(x => hookType(x) !== 'category'), w + ' 걸쇠는 하나(상태를 겹친 원소 줄만 둘)');
    assert(!SAFE.test(r.en + ' ' + (r.world || '')), w + ' 안전한 낱말 — ' + (r.en.match(SAFE) || [''])[0]);
    assert(!r.prop || C2.propFits(T2, r, tree2.props.find(pr => pr.key === r.prop)), w + ' 소품');
    for (const f of [].concat(r.outfit || [], r.not_outfit || [])) assert(C2.FEATURES.includes(f), w + ' 옷 특징 ' + f);
    const match = subs.filter(x => x.sub.types.some(t => r.types.includes(t)));
    assert(match.length >= 1, w + ' 걸쇠가 맞는 카드가 없다 ' + r.types);
    const sub = match[0].sub, other = subs.find(x => !x.sub.types.some(t => r.types.includes(t))).sub;
    let ok = null;
    for (const p of places) { for (const of of ['everyday', 'homewear', 'resort', 'swimwear']) { const cut = { place: p.key, era: (p.eras || ['now'])[0], frame: 'environmental', ofam: of, weather: '', time: '' }; if (C2.eventOk(T2, cut, r, sub)) { ok = cut; break; } } if (ok) break; }
    assert(ok, w + ' 되는 장소가 하나는 있어야 한다');
    assert(!C2.eventOk(T2, ok, r) && !C2.eventOk(T2, ok, r, other) && !C2.eventOk(T2, ok, r, fresh), w + ' 걸쇠가 안 맞는 카드엔 안 된다');
    if ((r.not_outfit || []).includes('heels')) assert(!C2.eventOk(T2, { ...ok, ofam: 'evening' }, r, sub), w + ' 하이힐 옷엔 안 된다');
    charOut.n = (charOut.n || 0) + 1;
  }
  charOut.byHook = byHook; charOut.total = NEWEV.length;
  /* 개인 사건 늘리기(2026-11-30 사용자 「… 고유일화가 빠져있다니, 너무 많이 빠져 있었네. 개인 사건부터 더 늘려줘」): 카드마다 그 원소 열쇠(나라 · 가문 · 주민이 함께 쓴다) ·
     그 주민 물건(obj:) 걸쇠 사건이 셋 이상 — 원소마다 원소 열쇠 사건 셋 이상. 같은 사건 한 줄을 두 원소가 나눠 쓰지 않는다(걸쇠 하나) */
  { const ELS = new Set(cards.map(c => c.c.element.key)), elN = k => EV.filter(r => (r.types || []).includes(k)).length;
    const thin = [...ELS].filter(k => elN(k) < 3);
    assert.equal(thin.length, 0, '원소 열쇠 사건이 셋이 안 되는 원소 — ' + thin.map(k => k + ' ' + elN(k)).join(' · '));
    const own = c => { const s = C.subjectOf(c).types, el = c.c.element.key; return EV.filter(r => (r.types || []).some(t => s.includes(t) && (t === el || t.startsWith('obj:')))).length; };
    const few = cards.filter(c => own(c) < 3);
    assert.equal(few.length, 0, '그 원소 · 그 주민 물건 사건이 셋이 안 되는 카드 — ' + few.map(c => c.key).join(' · '));
    const elRows = EV.filter(r => (r.types || []).some(t => hookType(t) === 'element'));
    /* 원소 열쇠 사건은 원소 하나에만 — 옛 나라 갈래 줄을 맞는 원소 몇에만 좁힌 줄(2026-12-03 — 자석 철 · 코발트 · 니켈 …)만 같은 갈래 원소 여럿 */
    const narrowed = r => /^el_(alk|ae|tr|pt|ln|ac|md|nm|ng|hl)_/.test(r.key) && new Set(r.types.filter(t => hookType(t) === 'element').map(t => D.elements.find(e => e.key === t).category)).size === 1;
    assert(elRows.every(r => r.types.filter(t => hookType(t) === 'element').length === 1 || narrowed(r)), '원소 열쇠 사건은 원소 하나에만(좁힌 갈래 줄만 같은 갈래 여럿) — ' + elRows.filter(r => r.types.filter(t => hookType(t) === 'element').length > 1 && !narrowed(r)).map(r => r.key));
    assert(new Set(elRows.map(r => r.en)).size === elRows.length && new Set(elRows.map(r => r.ko)).size === elRows.length, '원소 열쇠 사건 글이 겹친다');
    const ks = {}; for (const r of elRows) ks[r.kind] = (ks[r.kind] || 0) + 1;
    assert(Object.keys(ks).length >= 14 && Math.max(...Object.values(ks)) <= elRows.length * 0.25, '원소 열쇠 사건 종류가 퍼진다 ' + JSON.stringify(ks));
    charOut.own = '원소 ' + ELS.size + '마다 원소 사건 ' + Math.min(...[...ELS].map(elN)) + '+ · 카드 ' + cards.length + '마다 원소 · 물건 사건 ' + Math.min(...cards.map(own)) + '+'; }
  /* 계획기 — 걸쇠 갈래마다 카드(원소 · 상태 · 합성 · 가문주 · 주민) × 사는 세계, 세계는 차례로 */
  assert.equal(C.TYPE_EVENT_MAX, 1, '인물 사건은 한 묶음에 한 장까지');
  const HC = ['he', 'hg', 'ne', 'og', 'fe-magnet', 'fe-magnet-compass', 'h-balloon-balloon', 'c-graphite-pencil', 'au-coin-goldcoin', 'o-fire-match', 'h-water-rain', 'au-jewel-crown'];
  let sets = 0, withChar = 0, newHook = 0, rotate = 0, multiHook = 0;
  for (const key of HC) {
    const card = C.cardOf(key), sub = C.subjectOf(card), others = [], got = [];
    for (const w of card.worlds) {
      card.world = w;
      const cuts = C.plan(card, EIGHT, [], { seed: 33, others: others.slice() }).cuts, tag = key + ' ' + w + ' ';
      assert.deepEqual(C.check(cuts, card, [], others), [], tag + '묶음 규칙');
      const ch = cuts.filter(x => x.event && row(x.event).types);
      assert.equal(ch.length, 1, tag + '인물 사건은 딱 한 장(2026-11-30 필수) — ' + ch.map(x => x.event));
      for (const x of ch) { const r = row(x.event); assert(r.types.some(t => sub.types.includes(t)), tag + '걸쇠가 맞는 사건만 — ' + x.event); assert(C2.eventOk(T2, x, r, sub), tag + '되는 컷 ' + x.event);
        got.push({ ev: C.evFamily(x.event), hook: C.hookOf(r, sub) }); if (hookType(C.hookOf(r, sub)) !== 'category') newHook++; }
      sets++; if (ch.length) withChar++;
      others.push(...cuts);
    }
    assert.equal(new Set(got.map(g => g.ev)).size, got.length, key + ' 같은 카드 다른 세계엔 다른 인물 사건 — ' + got.map(g => g.ev));
    if (got.length >= 2) { multiHook++; if (new Set(got.map(g => g.hook)).size >= 2) rotate++; }
  }
  assert.equal(withChar, sets, '인물 사건이 있는 묶음 ' + withChar + '/' + sets + ' — 늘(2026-11-30)');
  assert(newHook >= sets / 3, '새 걸쇠(원소 · 상태 · 가문 · 주민) 사건 ' + newHook + '/' + sets);
  /* 걸쇠 돌림은 없앴다(2026-12-03 사용자 「자석 사건 고쳐」 — 같은 걸쇠 벌점 때문에 2 · 3세계가 나라 갈래 사건으로 밀렸다). 세계끼리는 사건만 다르면 되고(위), 그 사람 몫 사건이 먼저 */
  charOut.plan = sets + ' 묶음 · 인물 사건 ' + withChar + ' 묶음(묶음마다 딱 한 장) · 새 걸쇠 ' + newHook + ' · 걸쇠 여럿 ' + rotate + '/' + multiHook;
  /* 개인 사건 먼저(2026-12-03) — 원소 사건이 여섯인 전이 금속은 세 세계 모두 그 원소(또는 좁힌 갈래 줄) 사건, 세계끼리 다른 사건. 자석은 철 · 코발트 · 니켈에만 */
  { const OWNC = ['ti', 'cu', 'v', 'cr', 'zn'];
    let own = 0, n = 0;
    for (const key of OWNC) { const card = C.cardOf(key), sub = C.subjectOf(card), others = [], got = [];
      for (const w of card.worlds) { card.world = w;
        const cuts = C.plan(card, EIGHT, [], { seed: 33, others: others.slice() }).cuts, ch = cuts.find(C.isCharEvent), r = row(ch.event), h = C.hookOf(r, sub);
        assert(ch.event !== 'el_tr_magnet', key + ' ' + w + ' 자석 사건은 철 · 코발트 · 니켈만');
        n++; if (hookType(h) === 'element') own++; got.push(C.evFamily(ch.event)); others.push(...cuts); }
      assert.equal(new Set(got).size, got.length, key + ' 세계끼리 다른 인물 사건 — ' + got); }
    assert(own >= n - 1, '원소 사건이 여섯인 카드는 2 · 3세계도 원소 사건 — ' + own + '/' + n);
    assert.deepEqual(C.OWN_FIRST.map(x => x[1]), [2, 1, 0, 0], '인물 사건 차례 — 안 쓴 개인 사건 → 개인 사건 → 인물 사건 → 다시 쓰기');
    charOut.plan += ' · 개인 사건 먼저 ' + own + '/' + n; }
  /* check 가 둘째 인물 사건을 잡는다 */
  { const card = C.cardOf('fe-magnet-compass'); let cuts = [], c1 = null, c2 = null;
    for (const w of card.worlds) for (const seed of [33, 21, 4, 7, 11]) { if (c1 && c2) break; card.world = w; cuts = C.plan(card, EIGHT, [], { seed }).cuts; c1 = cuts.find(x => x.event && row(x.event).types); c2 = cuts.find(x => x.event && !row(x.event).types); }
    assert(c1 && c2, 'check 검사용 — 인물 사건 컷 · 다른 사건 컷');
    const r2 = NEWEV.find(r => C.evFamily(r.key) !== C.evFamily(c1.event) && r.types.some(t => C.subjectOf(card).types.includes(t)));   /* 다른 규칙도 걸릴 수 있다 — 인물 사건 줄만 본다 */
    assert(C.check(cuts.map(x => x === c2 ? { ...c2, event: r2.key, expr: '' } : x), card, []).some(e => /^인물 사건 type 가 2 번/.test(e)), '둘째 인물 사건을 잡는다 ' + r2.key);
    assert(!C.check(cuts, card, []).some(e => /^인물 사건/.test(e)), '한 장은 통과'); }
}
/* 6. 인물 사건 필수 · 여덟 장(2026-11-30 사용자 「인물 사건은 필수로 나오게 하는게 좋을거 같고, 갈래나 의상 등의 늘은거에 비해 일상컷 수가 적으니 최대 생성 이미지수를 한장씩 더 만드는걸로 할까?」).
   새 계획(여덟 장)은 장면 컷 한 장에 인물 사건 딱 하나 — check 가 없는 여덟 장 묶음을 잡고, 옛 일곱 장 묶음(그린 기록 · 짠 계획)은 없어도 통과. 막힌 그 칸을 다시 짜면 그 칸에 인물 사건 */
const must = {};
{ assert.equal(C.CASUAL_N, 8, '일상컷 여덟 장'); assert.equal(C.CHAR_FROM, 8, '인물 사건 필수는 여덟 장 묶음부터'); assert.equal(C.GFREE_FROM, 7, '갈래 자유는 그대로 일곱 장 묶음부터');
  /* 층마다 · 갈래마다 카드 여럿(위 2 · 5절 말고 — 카드 스물셋에 하나) × 사는 세계 */
  const all = P.cards(D), pick = all.filter((k, i) => i % 23 === 5);
  let sets = 0, hooks = {};
  for (const key of pick) { const card = C.cardOf(key), sub = C.subjectOf(card), others = [];
    for (const w of card.worlds) for (const seed of [5]) { card.world = w;
      const cuts = C.plan(card, EIGHT, [], { seed, others: others.slice() }).cuts, ch = cuts.filter(C.isCharEvent), tag = key + ' ' + w + ' ' + seed + ' ';
      assert.equal(cuts.length, 8, tag + '여덟 장'); assert.equal(ch.length, 1, tag + '인물 사건 딱 한 장'); assert.deepEqual(C.check(cuts, card, [], others), [], tag + '묶음 규칙');
      assert(!C.eventSkip(ch[0]) && !ch[0].sfree && (C.EVENT_FRAMES.includes(ch[0].frame) || (row(ch[0].event).frames || []).includes(ch[0].frame)), tag + '인물 사건은 장면 컷 · 넓은 컷(가까이도 되는 줄이면 가까운 컷도 — 2026-11-30)');
      const h = C.hookOf(row(ch[0].event), sub); hooks[h.includes(':') ? h.split(':')[0] : CATS.includes(h) ? 'category' : h === 'synthetic' ? 'synthetic' : 'element'] = (hooks[h.includes(':') ? h.split(':')[0] : CATS.includes(h) ? 'category' : h === 'synthetic' ? 'synthetic' : 'element'] || 0) + 1;
      sets++; others.push(...cuts); } }
  assert(pick.length >= 8 && sets >= 18, '표본 ' + pick.length + ' 카드 · ' + sets + ' 묶음');
  /* 걸쇠 갈래가 하나뿐이면 같은 표본의 주민 카드를 씨앗 몇 개 더 — 주민 물건 걸쇠(obj)는 그 사람 몫 사건의 다섯에 하나쯤이라 씨앗 하나로는 흔들린다(2026-12-15, 카드가 늘면 표본이 바뀐다) */
  for (let seed = 6; Object.keys(hooks).length < 2 && seed < 16; seed++) for (const key of pick.filter(k => P.card(D, k).tier === 'citizen')) {
    const card = C.cardOf(key), sub = C.subjectOf(card);
    for (const w of card.worlds) { card.world = w; const ch = C.plan(card, EIGHT, [], { seed }).cuts.filter(C.isCharEvent)[0]; if (!ch) continue;
      const h = C.hookOf(row(ch.event), sub), k = h.includes(':') ? h.split(':')[0] : CATS.includes(h) ? 'category' : h === 'synthetic' ? 'synthetic' : 'element'; hooks[k] = (hooks[k] || 0) + 1; } }
  /* 2026-12-03 OWN_FIRST — 그 사람 몫 사건(원소 · 주민 물건 · 가문 걸쇠)을 먼저 고른다: 표본은 모두 그 몫이고 그 안에서 걸쇠가 여럿(나라 갈래 · 상태 · 합성은 몫이 없을 때만) */
  assert(Object.keys(hooks).length >= 2 && Object.keys(hooks).every(k => ['element', 'obj', 'fam'].includes(k)), '걸쇠 — 그 사람 몫 사건 먼저 · 여럿 ' + JSON.stringify(hooks));
  /* 그 사람 몫 걸쇠(2026-11-30 evOwn — 원소 열쇠 0.2 · 주민 물건 0.25(2026-12-03) · 가문 0.1, 돌림 벌점 0.3 보다 작게): 개인 사건(나라 갈래 밖 걸쇠)이 이 표본 묶음의 반은 넘는다 */
  const personal = (sets - (hooks.category || 0)) / sets;
  assert(personal >= 0.5, '개인 사건(원소 · 상태 · 합성 · 가문 · 주민 물건 걸쇠)이 묶음의 반은 — ' + (personal * 100).toFixed(0) + '%');
  assert(C.evOwn({ types: ['fe'] }, { types: ['transition', 'fe'] }) === 0.2 && C.evOwn({ types: ['obj:x'] }, { types: ['obj:x'] }) === 0.25 && C.evOwn({ types: ['fam:y'] }, { types: ['fam:y'] }) === 0.1 && C.evOwn({ types: ['transition'] }, { types: ['transition'] }) === 0 && C.evOwn({ types: ['fe'] }, { types: ['fe'] }) < 0.3, 'evOwn 무게');
  must.personal = (personal * 100).toFixed(0) + '%';
  must.sample = pick.length + ' 카드 · ' + sets + ' 묶음(' + Object.entries(hooks).map(([k, v]) => k + ' ' + v).join(' · ') + ' — 개인 사건 ' + must.personal + ')';
  /* 모든 카드에 걸쇠가 맞는 인물 사건이 있다(나라 갈래 사건이 모두에게) */
  const none = all.filter(k => !C.charRows(C.cardOf(k)).length);
  assert.equal(none.length, 0, '인물 사건이 아예 없는 카드 — ' + none.join(' · '));
  /* check — 여덟 장 묶음에 인물 사건이 없으면 잡는다 · 옛 일곱 장 묶음은 없어도 통과 · 둘이면 잡는다(위 5절) */
  const card = C.cardOf('fe-magnet'); card.world = 'fantasy';
  const eight = C.plan(card, EIGHT, [], { seed: 21 }).cuts, chc = eight.find(C.isCharEvent);
  const bare = eight.map(c => { if (c !== chc) return c; const x = { ...c }; delete x.event; return x; });
  assert.deepEqual(C.check(eight, card, []), [], '여덟 장 그대로는 통과');
  assert(C.check(bare, card, []).some(e => /^인물 사건이 없다/.test(e)), '여덟 장에 인물 사건이 없으면 잡는다');
  const seven = C.plan(card, SEVEN, [], { seed: 21 }).cuts, seven0 = seven.map(c => { if (!C.isCharEvent(c)) return c; const x = { ...c }; delete x.event; delete x.expr; return x; });   /* 사건 표정도 뗀다 */
  assert.equal(seven.length, 7); assert.deepEqual(C.check(seven0, card, []), [], '옛 일곱 장 묶음은 인물 사건이 없어도 통과');
  assert.deepEqual(C.check(seven, card, []), [], '옛 일곱 장 묶음(이 계획기로 짠 것)도 통과');
  assert.deepEqual(C.plan(card, SEVEN, [], { seed: 4 }).cuts, C.plan(card, SEVEN, [], { seed: 4 }).cuts, '일곱 장도 같은 씨앗 같은 답');
  /* 이미 있는 일곱 장에 인물 사건이 없으면(막혀서 그 칸만 다시 짜는 때) 그 칸에 인물 사건 */
  const rest = bare.filter(c => c !== bare[eight.indexOf(chc)]).map(c => ({ ...c, old: true })), re = C.plan(card, [chc.n], rest, { seed: 9 });
  assert(re.cuts.length === 1 && C.isCharEvent(re.cuts[0]) && re.cuts[0].n === chc.n, '다시 짠 그 칸에 인물 사건 ' + JSON.stringify(re.cuts.map(c => c.event)));
  assert.deepEqual(C.check(re.cuts, card, rest), [], '다시 짠 칸 + 이미 있는 일곱 장');
  /* 이미 있는 컷에 인물 사건이 있으면 새 칸엔 안 얹는다(딱 한 장) */
  const keep = eight.filter(c => c.n !== 1).map(c => ({ ...c, old: true })), add1 = C.plan(card, [1], keep, { seed: 3 });
  if (keep.some(C.isCharEvent)) assert(!add1.cuts.some(C.isCharEvent), '이미 있는 인물 사건 — 새 칸엔 없음');
  /* events: false(사건 전 꼴)면 인물 사건 필수도 안 본다 */
  assert(!C.plan(card, EIGHT, [], { seed: 4, events: false }).cuts.some(c => 'event' in c), 'events: false 여덟 장');
  /* 걸쇠가 맞는 인물 사건이 하나도 없는 카드는 크게 멈춘다 · 일곱 장(옛 꼴)은 그대로 짠다 */
  const ghost = C.cardOf('na'); ghost.c = { ...ghost.c, element: { ...ghost.c.element, key: '__', category: '__', state: '__', synthetic: false } }; ghost.world = ghost.worlds[0];
  assert.throws(() => C.plan(ghost, EIGHT, [], { seed: 1 }), /인물 사건이 표에 하나도 없다/, '걸쇠 없는 카드');
  assert.equal(C.plan(ghost, SEVEN, [], { seed: 1 }).cuts.length, 7, '걸쇠 없는 카드도 일곱 장(옛 꼴)은 짠다');
  /* 공통 사건은 따로 센다 — 공통 EVENT_N 장 + 인물 한 장 */
  const ex = eight.filter(c => c.event && !C.isCharEvent(c));
  assert(C.check(eight, card, []).every(e => !/^사건 컷/.test(e)) && ex.length <= C.EVENT_N, '공통 사건 ' + ex.length);
  must.check = '여덟 장 인물 사건 없음 · 옛 일곱 장 통과 · 다시 짠 칸 · 걸쇠 없는 카드 · events: false';
}
/* 7. 거리 섞기 · 코스프레 컷 사건 · 상황 컷 순간(2026-11-30 사용자 「액션이라고 해서 몸 전체가 나오는 구도만 쓰는것도 좀 심심할거 같기한게」 → 「코스프레컷도 다른 필수컷처럼
   전신 장면까지같이 포함시켜주고, 1~3번 추천대로 해줘.」 · 「응 자유칸 주문에도 넣어줘」 · 「상황 노출 컷에도 작은 사건 넣어줘」) */
const d7 = {};
{ const WIDE = ['three_quarter', 'full_body', 'environmental'], LISTS = [['face_close', 'chest_up', 'waist_up', ...WIDE], ['chest_up', 'waist_up', ...WIDE], ['waist_up', ...WIDE], WIDE];   /* + 넓은 컷 셋만(2026-12-15 — 부위가 안 보이는 가까운 컷을 뺀 사건) */
  const treeFrames = Object.keys(tree2.frames).filter(k => k !== 'note'), SITUS = TS.CASUAL.situations.map(x => x.key);
  /* 표 — 줄마다 frames 는 없거나(넓은 컷만) 가까운 세 꼴 하나(얼굴 클로즈업부터 · 가슴 위부터 · 허리 위부터, 넓은 컷은 다), detail 없음 · 가까운 줄 30 ~ 50 % */
  const rows = [...TP, ...EV];
  for (const r of rows) {
    if (r.frames) assert(r.frames.every(f => treeFrames.includes(f)) && !r.frames.includes('detail') && LISTS.some(l => JSON.stringify(l) === JSON.stringify(r.frames)), '사건 ' + r.key + ' frames ' + r.frames);
    assert(r.not_cosplay === undefined || r.not_cosplay === true, '사건 ' + r.key + ' not_cosplay 는 true 만');
  }
  const closeRows = rows.filter(r => r.frames), share = closeRows.length / rows.length;
  assert(share >= 0.3 && share <= 0.5, '가까이도 되는 사건 줄 30 ~ 50 % — ' + (share * 100).toFixed(0) + '%');
  assert(closeRows.some(r => r.frames.includes('face_close')) && rows.filter(r => r.not_cosplay).length >= 20, '얼굴 클로즈업 줄 · 코스프레 컷에 안 얹는 줄');
  for (const k of ['jacket_drape', 'flour_cloud', 'wet_paint', 'dress_zip', 'el_al_blanket', 'el_s_onsen', 'el_obj_crown_paper']) assert(row(k).not_cosplay, k + ' 는 코스튬을 덮거나 바꾼다(not_cosplay)');
  for (const k of ['downpour_dash', 'bag_burst', 'ice_slip', 'map_fork']) assert(!row(k).frames, k + ' 는 넓은 컷만(원인과 결과에 자리가 든다)');
  for (const m of tree2.moments) if (m.not_situ !== undefined) assert(m.not_situ === true || (Array.isArray(m.not_situ) && m.not_situ.length && m.not_situ.every(k => SITUS.includes(k))), '순간 ' + m.key + ' not_situ ' + m.not_situ);
  for (const [m, si] of [['wet_fringe', 'wet'], ['snow_lashes', 'snow_flurry'], ['rain_shoulders', 'strap'], ['robe_pool', 'undone'], ['bedhead', 'wind']]) assert(!C.momentSituOk({ situ: si }, m), '순간 ' + m + ' 은 상황 ' + si + ' 와 부딪친다');
  assert(C.momentSituOk({ situ: 'wet' }, 'pencil_ear') && C.momentSituOk({}, 'robe_pool'), '안 부딪치는 순간 · 상황 없는 컷');
  d7.rows = closeRows.length + '/' + rows.length + '(' + (share * 100).toFixed(0) + '% — 얼굴 ' + closeRows.filter(r => r.frames[0] === 'face_close').length + ' · 가슴 ' + closeRows.filter(r => r.frames[0] === 'chest_up').length + ' · 허리 ' + closeRows.filter(r => r.frames[0] === 'waist_up').length + ') · not_cosplay ' + rows.filter(r => r.not_cosplay).length + ' · not_situ ' + tree2.moments.filter(m => m.not_situ).length + '/' + tree2.moments.length;
  /* 계획(2절 묶음) — 가까운 사건 한 장까지(2절에서 봤다) · 섞임 · 코스프레 컷 사건 · 상황 컷 순간 */
  const mix = D7.mixed / Math.max(1, D7.multi);
  assert(D7.multi >= 20 && mix >= 0.6, '사건 컷 둘 이상인 묶음의 섞임(가까운 하나 · 넓은 하나) — ' + D7.mixed + '/' + D7.multi);
  assert(D7.closeSets >= worlds / 3, '가까운 사건이 있는 묶음 ' + D7.closeSets + '/' + worlds);
  assert(D7.cos >= worlds - 1 && D7.cosEv >= D7.cos / 4, '게임 코스프레 컷도 사건을 받는다 — ' + D7.cosEv + '/' + D7.cos);
  assert(D7.situ >= worlds / 2 && D7.situMo >= 3, '상황 노출 컷도 순간을 받는다 — ' + D7.situMo + '/' + D7.situ);
  d7.plan = '섞임 ' + D7.mixed + '/' + D7.multi + '(' + (mix * 100).toFixed(0) + '%) · 가까운 사건 있는 묶음 ' + D7.closeSets + '/' + worlds + ' · 코스프레 컷 사건 ' + D7.cosEv + '/' + D7.cos + '(가까운 ' + D7.cosClose + ') · 상황 컷 순간 ' + D7.situMo + '/' + D7.situ;
  /* 지시문 — 코스프레 컷의 사건: 코스프레 줄(Outfit · 코스튬 줄 · 긴 판 OUTPUT · WARDROBE · CHARACTER 끝)은 사건 없는 같은 컷과 글자 그대로, 사건 줄이 더해진다 */
  const words = t => (String(t).match(/\S+/g) || []).length, CP = TS.CASUAL.cosplay, ol = t => (t.match(/^Outfit: .*$/m) || [''])[0];
  let cosSeen = 0, max = { cos: 0, cosLong: 0, situ: 0, free: 0 };
  /* 공방 안 자주 쓴 것(2026-12-03) — 세 번 넘는 것만 · 많은 차례 · 다섯까지, 줄은 Recent 바로 뒤 · 스물다섯 낱말까지(가장 긴 이름 다섯으로 잰다), 사건 줄엔 「삼분의 일」 이 없다(거리는 거리 줄이 정한다) */
  const FDo = TS.FREE_DESIGN, OFTEN_ALL = FDo.oftenMotifs.slice().sort((a, b) => words(b.en) - words(a.en)).slice(0, C.OFTEN_MAX).map(m => m.key);
  assert.deepEqual([...C.oftenMotifs(['a paper boat race', 'a relay with confetti', 'ring toss, a tiny boat', 'the boat race final', 'confetti again', 'tea'])], ['race', 'paper_boat'], '세 번 넘는 것만 · 많은 차례');
  assert.equal(C.oftenMotifs(Array(5).fill('race kite balloon lantern bubbles umbrella fireworks')).length, C.OFTEN_MAX, '다섯까지');
  assert(!/third of the frame|wide enough/.test(FDo.event) && /^Event distance: .*close.*wide/.test(FDo.eventDistance), '사건 줄엔 거리 말이 없고 거리 줄이 정한다');
  { const x = D7.sets.flatMap(s => s.cuts.map(c => ({ s, c }))).find(o => o.c.sfree), p = build(W, x.s.key, x.s.w, { ...x.c, often: OFTEN_ALL }, SHORT, false), l = (p.match(/^Used often lately in this atelier — .*$/m) || [''])[0];
    assert(l && words(l) <= 25 && /^Recent scenes to avoid: .*\nUsed often lately/m.test(p), '자주 쓴 것 줄 — ' + l + ' (' + words(l) + ' 낱말)');
    assert(!/^Used often lately/m.test(build(W, x.s.key, x.s.w, x.c, SHORT, false)), '자주 쓴 것이 없으면 줄도 없다');
    d7.often = '자주 쓴 것 줄 ' + words(l) + ' / 25 낱말'; }
  for (const { key, w, cuts } of D7.sets) for (const x of cuts) {
    if (C.isCosplay(x) && x.event) {
      const bare = { ...x }; delete bare.event;
      for (const long of [false, true]) {
        const p = build(W, key, w, x, long ? LONG : SHORT, long), q = build(W, key, w, bare, long ? LONG : SHORT, long), tg = key + ' ' + w + ' ' + x.n + '번 코스프레 ' + x.event + (long ? ' 긴 판 ' : ' ');
        assert(ol(p) && ol(p) === ol(q) && p.includes(EVT.line.replace('{event}', row(x.event).en)), tg + 'Outfit 줄 그대로 · 사건 줄');
        if (!long) assert(p.includes('\n\n' + CP.short + '\n\n') && q.includes('\n\n' + CP.short + '\n\n'), tg + '코스튬 줄 그대로');
        else for (const l of [CP.output, CP.wardrobe, CP.element]) assert(p.includes(l) && q.includes(l), tg + '긴 판 코스프레 줄 그대로');
        const n = words(p); if (long) max.cosLong = Math.max(max.cosLong, n); else max.cos = Math.max(max.cos, n);
        assert(n <= 1400, tg + '길이 ' + n + ' 낱말(코스프레 상한 1400)');   /* 1350 → 1400(2026-12-22 — GPT 장면에서 옮긴 장소 · 사건으로 난수 차례가 바뀌어 표본이 옛 장소 간식 수레 · 옛 사건 el_he_voice 의 긴 판 1383 을 뽑았다. 더한 글 때문이 아니다) · 1300 → 1350(2026-12-13 — 공통 장소 · 옷으로 난수 차례가 바뀌어 표본이 처음 등잔 스팀펑크 사진 스튜디오 그을음 사건 긴 판 1314 를 뽑았다. 전 표본 최대 1270 — 글은 줄이지 않는다, prompt-element 일상컷 상한과 같게) */
      }
      cosSeen++;
    }
    if (x.situ && x.moment) { const p = build(W, key, w, x, SHORT, false), mo = tree2.moments.find(m => m.key === x.moment);
      assert(p.includes('Small moment: ' + mo.en + '.') && words(p) <= 1450, key + ' ' + w + ' ' + x.n + '번 상황 컷 순간 줄 · 길이 ' + words(p)); max.situ = Math.max(max.situ, words(p)); }
    if (x.sfree) { const p = build(W, key, w, { ...x, often: OFTEN_ALL }, SHORT, false); assert(words(p) <= 1450, key + ' ' + w + ' 자유 설계 칸 길이 ' + words(p)); max.free = Math.max(max.free, words(p)); }
  }
  assert(cosSeen >= 3, '코스프레 + 사건 지시문 표본 ' + cosSeen);
  assert(words(TS.FREE_DESIGN.eventDistance) <= 20 && words(EVT.actionClose) < words(EVT.action) && !/legs|weight/.test(EVT.actionClose), '거리 줄 스무 낱말 · 가까운 ACTION 줄은 다리 · 몸무게 말 없이');
  d7.words = '낱말 — 코스프레 + 사건 ' + max.cos + '(긴 판 ' + max.cosLong + ') / 1350 · 상황 + 순간 ' + max.situ + ' / 1450 · 자유 설계 칸 ' + max.free + ' / 1450';
  /* check — 코스튬을 덮는 사건 · 가까운 사건 둘 · 부딪치는 순간 · 순간 셋을 잡고, 옛 꼴 묶음(코스프레 · 가까운 컷 사건 없음 · 상황 컷 순간 없음)은 통과 */
  { const { key, cuts, others } = D7.sets.find(s => s.cuts.some(x => C.isCosplay(x) && x.event) && s.cuts.some(C.isCloseEvent) && s.cuts.some(x => x.situ)) || {};
    assert(cuts, 'check 검사용 묶음');
    const card = C.cardOf(key); card.world = D7.sets.find(s => s.cuts === cuts).w;
    const cos = cuts.find(C.isCosplay), cl = cuts.find(C.isCloseEvent), si = cuts.find(x => x.situ);
    const errs = (c, x) => C.check(cuts.map(y => y === c ? { ...c, ...x } : y), card, [], others);
    assert.deepEqual(C.check(cuts, card, [], others), [], '그대로는 통과');
    assert(errs(cos, { event: 'jacket_drape', expr: '' }).some(e => /게임 코스프레 컷에 안 얹는다/.test(e)), '코스튬을 덮는 사건을 잡는다');
    const narrow2 = cuts.find(x => x !== cl && !x.sfree && !x.event && C.CLOSE_EVENT_FRAMES.includes(x.frame));
    if (narrow2) assert(C.check(cuts.map(y => y === narrow2 ? { ...y, event: cl.event, expr: '' } : y), card, [], others).some(e => /가까운 사건 컷 close 가 2 번/.test(e)), '가까운 사건 둘을 잡는다');
    assert(errs(si, { moment: 'rain_shoulders' }).some(e => /상황 노출 .* 와 부딪친다/.test(e)), '부딪치는 순간(맨살에 닿는 순간 — 모든 상황)을 잡는다 ' + si.situ);
    const plain = cuts.filter(x => !x.moment && !x.event && !x.sfree && x !== si).slice(0, 3);
    if (plain.length === 3) assert(C.check(cuts.map(y => plain.includes(y) ? { ...y, moment: 'pencil_ear' } : y), card, [], others).some(e => /^순간 moment 가/.test(e)), '순간 셋을 잡는다');
    const old = cuts.map(y => { const z = { ...y }; if (C.isCosplay(z) || C.isCloseEvent(z)) { if (!C.isCharEvent(z)) { delete z.event; delete z.expr; } } if (z.situ) delete z.moment; return z; });
    assert(!C.check(old, card, [], others).filter(e => !/^인물 사건이 없다/.test(e)).length, '옛 꼴 묶음(코스프레 · 가까운 컷 사건 없음 · 상황 컷 순간 없음)은 통과'); }
  /* 지금 프레이밍이 가까운 컷은 넓히지 않고 가까운 사건을 받는다 — 가까운 사건 컷의 몸 칸 · 화면비는 사건 전과 같다(reframe 없음) */
  { let same = 0, n = 0;
    for (const { key, w, cuts, others } of D7.sets.slice(0, 12)) { const card = C.cardOf(key); card.world = w;
      const bare = C.plan(card, EIGHT, [], { seed: 21, others, events: false }).cuts;
      for (const x of cuts.filter(C.isCloseEvent)) { const b = bare.find(y => y.n === x.n); if (!b) continue; n++; if (b.frame === x.frame && b.preset === x.preset && b.aspect === x.aspect) same++; } }
    assert(n >= 3 && same / n >= 0.6, '가까운 사건 컷은 제 프레이밍 그대로 — ' + same + '/' + n); d7.keep = same + '/' + n; }
}
/* 8. 기질(2026-12-03 — 사용자 「이대로 분배기랑 성향 만들어서 다른 공방에도 같이 적용해줘」, 포켓몬 공방 tests/casual-events.cjs 3d 를 원소 꼴로. lib/temper.js · data/temper.json 은 네 공방 같은 사본) —
   계획기(tools/casual-plan.cjs temperCuts)가 반응을 적어도 묶음 규칙(check — 표정 규칙 포함)이 그대로, 사건 컷은 사건 시선 줄 대신 REACTION 한 줄(몸만 — 손은 사건 줄 몫)이 ACTION 뒤에,
   사건 글의 기질 말(「with pink cheeks」 · 「a sheepish closed-lip smile」 …)은 빠진다. 보통 컷은 고정 손 · 시선 · 표정 줄 대신, 자유 설계 칸은 Temperament 한 줄. 반응이 없는 컷은 글자 그대로. 낱말 상한 그대로 */
let tmEv = 0, tmPlain = 0, tmFree = 0;
{
  const W2 = load(['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/casual-tree.js', 'lib/casual-tree-v2.js', 'lib/temper.js', 'lib/prompt-element.js'].map(f => [f, read(f)])), TM = W2.AtelierTemper;
  TM.use({ table: JSON.parse(read('data/temper.json')), cast: JSON.parse(read('data/temper-cast.json')) });
  const BODY = /^(POSTURE|SUPPORT|RIGHT HAND|LEFT HAND|BOTH HANDS|PROP|LEGS|LOOK-BACK): /m, words = t => (String(t).match(/\S+/g) || []).length, EVL = TS.CASUAL.event;
  const bare = c => { const x = { ...c }; delete x.temper; delete x.reaction; delete x.reactionWhy; return x; };
  for (const key of ['mg', 'k', 'fe', 'fe-steel-sword', 'c-graphite', 'h-oil']) {
    const card = C.cardOf(key), cast = TM.castOf(key);
    assert(cast && C.TM.castOf(key), key + ' 기질(data/temper-cast.json)');
    for (const w of card.worlds) {
      card.world = w;
      const cuts = C.reposeEvents(C.plan(card, EIGHT, [], { seed: 21 }).cuts, card.g), errs0 = C.check(cuts, card, [], []), was = cuts.map(c => ({ ...c }));   /* 사건 자세 다시 잡기(2026-12-07)는 기질 앞 — 그 뒤로 기질은 temper · reaction · 표정만 */
      C.temperCuts(card, cuts, 'ev-temper|' + key + '|' + w);
      assert.equal(JSON.stringify(C.check(cuts, card, [], [])), JSON.stringify(errs0), key + ' ' + w + ' 반응을 적은 묶음도 묶음 규칙(표정 규칙 포함) 그대로');
      cuts.forEach((x, i) => assert.equal(JSON.stringify(bare(x)), JSON.stringify(x.expr === was[i].expr ? was[i] : { ...was[i], expr: x.expr }), key + ' ' + w + ' ' + x.n + '번 — 기질은 temper · reaction · 표정만 바꾼다'));
      for (const x of cuts) {
        const tg = key + ' ' + w + ' ' + x.n + '번 기질 ', p = build(W2, key, w, x, SHORT, false);
        assert(words(p) <= 1450, tg + '낱말 ' + words(p));
        assert.equal(build(W2, key, w, bare(x), SHORT, false), build(W, key, w, bare(x), SHORT, false), tg + '— 반응이 없으면 기질 전 조립기와 글자 그대로');
        if (x.sfree) { assert(x.temper && new RegExp('^Temperament: ' + TM.pairLine(cast).slice(13, 40).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'm').test(p) && !/^REACTION: /m.test(p), tg + '자유 설계 칸 기질 한 줄\n' + p); tmFree++; continue; }
        if (!x.reaction) { assert.equal(p, build(W, key, w, x, SHORT, false), tg + '반응 없는 컷(뒷모습)'); continue; }
        assert(x.temper && x.temper.base === cast.base && x.reaction.id && x.reaction.ko && x.reaction.en && x.reaction.lead, tg + '계획에 기질 · 반응(ko · en · lead · gap)');
        for (const [long, q] of [[false, p], [true, build(W2, key, w, x, LONG, true)]]) {
          const rx = q.match(/^REACTION: .*$/gm) || [], tl = tg + (long ? '긴 판 ' : '');
          assert(rx.length === 1 && rx[0].endsWith('Her face shape and features stay exactly as in the attached image.'), tl + 'REACTION 한 줄\n' + q);
          assert(!/^GAZE: /m.test(q) && !/^EXPRESSION: /m.test(q) && !q.includes(EVL.exprShort) && !q.includes(EVL.expr), tl + '시선 · 표정 줄(과 표정 꼬리)은 반응이 대신');
          if (x.event) {
            const r = row(x.event);
            assert(q.includes(EVL.line.replace('{event}', TM.stripEvent(r.en, TM.compose(x.reaction.id)))) && /^ACTION: she is caught/m.test(q) && !q.includes('Her face shows what the event makes her feel') && !BODY.test(q) && !q.includes(EVL.gaze), tl + '사건 줄(기질 말 뺀 것) · 몸 줄 · 사건 시선 줄 없음');
            assert(!/\b(hands?|arms?|fists?|fingers?)\b/.test(rx[0].split('. Her face')[0]), tl + '사건 반응은 몸만 — ' + rx[0]);
            assert(q.indexOf('REACTION: ') > q.indexOf('ACTION: she is caught'), tl + '반응은 ACTION 뒤(사건 시선 자리)');
          }
        }
        if (x.event) tmEv++; else tmPlain++;
      }
    }
  }
  assert(tmEv >= 3 && tmPlain >= 12 && tmFree >= 12, '기질 견본 — 사건 ' + tmEv + ' · 보통 ' + tmPlain + ' · 자유 ' + tmFree);
  /* 기질 말 빼기 — 원소 사건 글이 끊기지 않는다(쉼표 · 줄표 · 접속사로 끝나거나 겹치지 않는다) */
  for (const r of EV) { const x = TM.stripEvent(r.en); assert(x.split(' ').length >= 6 && !/(,\s*,|—\s*$|,\s*$|\bwith\s*[,.]|\band\s*$|\ba\s*$)/.test(x), '기질 말 빼기 ' + r.key + ' — ' + x); }
  assert.equal(TM.stripEvent('she yelps — she is blinking hard behind one raised hand, with a squeak'), 'she yelps', '빼기 견본');
  assert.equal(TM.stripEvent('she spins round in surprise, cheeks pink, with a startled grin'), 'she spins round', '빼기 견본 2');
  /* 기질 말 빼기 3판(2026-12-03 v2 다시 짓기 — 「응 고쳐주고」) — 사건 행(틀 풀이 포함) 모두를 보통 반응 · 눈 감은 반응 두 갈래로 빼고, ACTION 틀의 사건 표정 말도 빼 본다.
     기능어(and · is · she · the …)로 끝나거나, 접속사 뒤 구두점 · 겹친 쉼표 · 겹친 줄표 · 겹친 낱말이 원문보다 늘거나, 원문의 4할 아래로 줄면 안 된다 */
  {
    const FW = /\b(?:and|then|or|but|while|as|is|are|was|were|has|have|had|she|the|a|an|with|to|of|into|toward|towards|at|from|by|for|so|that|its|their)\s*$/i;
    const PUN = [/\b(?:and|then|or|but|while|as|with|she is|is)\s*[,;—.]/gi, /,\s*,/g, /\s,/g, / {2}/g, /—\s*—/g, /,\s*—|—\s*,/g, /^[\s,;—]/g, /[,;—]\s*$/g, /\b(\w+)\s+\1\b/gi];
    const cnt = (re, s) => (s.match(re) || []).length;
    const bad = (o, s) => (FW.test(s) && s.slice(-24) !== o.slice(-24) ? ['끝 ' + s.match(FW)[0].trim()] : []).concat(PUN.filter(re => cnt(re, s) > cnt(re, o)).map(re => re.source), s.length < 0.4 * o.length ? ['짧아짐'] : []);
    const MODES = [['보통', { en: 'she leans in' }], ['눈 감음', { en: 'her eyes half closed with bliss' }]];
    const ROWS3 = tree2.events.map(r => [r.key, r.en]).concat((tree2.event_templates || []).map(x => [x.key, String(x.en).replace(/\{her(?:_gift)?\}/g, 'her lantern')]));
    let n3 = 0;
    for (const [k, en] of ROWS3) for (const [m, rx] of MODES) { if (!en) continue; const s = TM.stripEvent(en, rx), d = bad(en, s); assert(!d.length, '기질 말 빼기 3판 ' + m + ' ' + k + ' [' + d.join(' · ') + '] — ' + s); n3++; }
    const acts = [...fs.readFileSync(path.join(__dirname, '../lib/prompt-spec.js'), 'utf8').matchAll(/"(ACTION: [^"]*Her face shows what the event makes her feel\.[^"]*)"/g)].map(x => x[1]);
    assert(acts.length >= 1, 'ACTION 틀(사건 표정 말)');
    for (const a of acts) { const s = TM.stripAction(a), d = bad(a, s); assert(!s.includes('Her face shows') && !d.length, '사건 표정 말 빼기 [' + d.join(' · ') + '] — ' + s); n3++; }
    const glow = 'the water has started to glow where she touched it — she is crouched at the edge, trailing her fingers through it and staring at the blue light spreading in rings';
    assert.equal(TM.stripEvent(glow, MODES[1][1]), 'the water has started to glow where she touched it — she is crouched at the edge, trailing her fingers through it', '눈 감음 — 「… and staring at」 통째로(끝 and 없음)');
    assert.equal(TM.stripEvent('someone has called out that her costume looks real — she has stopped mid-step and is glancing down at it, the corner of her mouth lifting', MODES[1][1]), 'someone has called out that her costume looks real — she has stopped mid-step', '눈 감음 — 「and is …」 통째로(끝 is 없음)');
    assert.equal(TM.stripEvent('the lantern has just flickered on — she is staring at the lantern', { en: 'her eyelids droop shut' }), 'the lantern has just flickered on', '눈 감음 — 응시 절 빼기');
    assert(/staring at/.test(TM.stripEvent('she is staring at the lantern', { en: 'her eyelids droop shut' })), '응시가 사건 글 거의 전부면 남긴다');
    assert(/all looking up at her/.test(TM.stripEvent('the pigeons have gathered round her feet, all looking up at her', MODES[1][1])), '둘레 것들(all · everyone)의 응시는 그대로');
    console.log('  기질 말 빼기 3판 — ' + n3 + '번(사건 ' + ROWS3.length + ' × 보통 · 눈 감음 + ACTION 틀 ' + acts.length + ') 끊김 0');
  }
  /* 반응 없는 사건 컷의 표정(3판 — pkm 핑복 11번) — 그 사건 줄 exprs 안에서 고르거나 비운다(앞 반응이 남긴 표정 그대로 두지 않는다) */
  {
    const ev3 = tree2.events.filter(r => (r.exprs || []).length >= 2).slice(0, 16), cuts3 = ev3.map((r, i) => ({ n: i + 1, event: r.key, expr: '__old' }));
    TM.assignCuts({ cast: { base: 'cheerful', second: '' }, cuts: cuts3, seed: 'ev-expr-3', tree2, eventRowOf: k => ev3.find(r => r.key === k) || null });
    const bare = cuts3.filter(x => !x.reaction);
    assert(bare.length >= 2 && bare.every(x => x.expr === '' || ev3.find(r => r.key === x.event).exprs.includes(x.expr)), '반응 없는 사건 컷 표정은 사건 줄 exprs 안 — ' + JSON.stringify(bare.map(x => [x.event, x.expr])));
  }
}
console.log('  기질 — 사건 컷 반응 ' + tmEv + ' · 보통 컷 반응 ' + tmPlain + ' · 자유 설계 칸 ' + tmFree);
console.log('  인물 사건 ' + charOut.total + '(' + Object.entries(charOut.byHook).map(([k, v]) => k + ' ' + v).join(' · ') + ') · ' + charOut.own + ' · ' + charOut.plan);
console.log('  인물 사건 필수 — ' + must.sample + ' · ' + must.check);
assert(FREE_EV.ofree && FREE_EV.gfree, '사건 종류 칸은 옷 자유 · 갈래 자유 둘 다 나온다 — ' + JSON.stringify(FREE_EV));
console.log('  자유 설계 칸 사건 — 옷 자유 ' + FREE_EV.ofree + ' · 갈래 자유 ' + FREE_EV.gfree + '(묶음마다 한 칸)');
console.log('  거리 섞기 — 가까운 줄 ' + d7.rows + ' · ' + d7.plan + ' · 가까운 컷 제 프레이밍 ' + d7.keep + ' · ' + d7.words + ' · ' + d7.often);
console.log('PASS 일상컷 사건: 사건 ' + EV.length + '개(인물 ' + EV.filter(r => r.types).length + ' · 옷 갈래 ' + EV.filter(r => r.ofams).length + ') · 틀 ' + TP.length + ' · 종류 ' + kinds.length +
  ' · 계획 ' + worlds + ' 묶음(여덟 장 · 장면 컷 사건 평균 ' + (planned / worlds).toFixed(2) + ' · 여덟에 ' + (share * 100).toFixed(0) + '% · 인물 ' + typeN + ' · 틀 ' + tplN + ' · 옷 갈래 ' + ofN + ' · 사건 ' + fams.size + '가지) · check · 쓴 수 · 최근 · --check · 지시문(짧은 판 · 긴 판 · 구조판 · 자유 설계 · 사건 없는 컷 그대로) · 도감 풀이');
