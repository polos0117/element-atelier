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
     막힌 칸 다시 짜기(그 칸에 인물 사건) · 걸쇠가 없는 카드는 크게 멈춘다 · 공통 사건 수는 따로 센다 */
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
  for (const k of kinds) assert(EV.filter(r => r.kind === k).length >= 3, '종류 ' + k + ' 의 사건이 셋은 돼야 돌려 쓴다');
  for (const o of tree.required.outfits) assert(EV.filter(r => (r.ofams || []).includes(o)).length >= 8, '필수 노출 갈래 ' + o + ' 의 사건');
  /* 나라 갈래 사건 — 갈래마다 둘 ~ 셋, 그 갈래 캐릭터에게만 */
  for (const ty of CATS) { const n = EV.filter(r => (r.types || []).includes(ty)).length; assert(n >= 2 && n <= 3, '나라 갈래 ' + ty + ' 사건 ' + n); }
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
const fams = new Set(), samples = {};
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
    assert(cuts.filter(x => x.sfree).every(x => x.evkind && kinds.includes(x.evkind) && !x.event), tag + '자유 설계 칸마다 사건 종류');
    assert(fk.every(x => x.sfree), tag + '사건 종류는 자유 설계 칸에만');
    const ks = [...ev, ...fk].map(C.eventKindOf);
    assert.equal(new Set(ks).size, ks.length, tag + '한 묶음 안 사건 종류가 안 겹친다 — ' + ks);
    assert(ev.filter(x => C.requiredType(x)).length <= C.REQ_EVENT_MAX, tag + '필수 갈래 컷 사건은 ' + C.REQ_EVENT_MAX + '장까지');
    assert(ev.filter(x => row(x.event).types).length <= C.TYPE_EVENT_MAX, tag + '인물 사건은 ' + C.TYPE_EVENT_MAX + '장까지');
    for (const x of ev) {
      const r = row(x.event), n = tag + x.n + '번 ';
      assert(r, n + '표에 없는 사건 ' + x.event);
      assert(C.EVENT_FRAMES.includes(x.frame), n + '사건 컷은 넓은 프레이밍 — ' + x.frame);
      assert(!C.eventSkip(x) && !x.moment && !x.situ && !C.isCosplay(x), n + '상황 노출 · 코스프레 · 순간 · 그 원소의 물건 컷과 안 겹친다');
      assert(C2.eventOk(T2, x, r, sub), n + '그 장소 · 날씨 · 시간대에 되는 사건 — ' + x.event + ' @ ' + x.place + ' ' + (x.weather || '-') + ' ' + (x.time || '-'));
      assert(!r.types || r.types.some(t => sub.types.includes(t)), n + '인물 사건은 걸쇠가 맞는 카드에만 — ' + x.event + ' ' + sub.types);
      assert(!r.ofams || r.ofams.includes(x.ofam), n + '옷 갈래 사건은 그 옷 갈래 컷에만');
      assert(!x.expr || (r.exprs.includes(x.expr) && C.EXPR_EVENT.includes(x.expr)), n + '표정은 사건의 exprs 에서(없으면 빈 칸) — ' + x.expr);
      assert.equal(x.aspect, C.aspectOf(x), n + '넓힌 프레이밍의 화면비');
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
    const e0 = cuts.find(c => c.event), narrow = cuts.find(c => !c.sfree && !C.EVENT_FRAMES.includes(c.frame) && !c.event && !c.situ && !C.isCosplay(c));
    put([{ ...narrow, event: e0.event }]); o = run(); assert(o.status === 1 && /사건/.test(o.stdout), '--check 가 좁은 컷의 사건을 잡는다 ' + o.stdout);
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
    assert(p.includes(EVT.line.replace('{event}', r.en)) && p.includes('\n' + EVT.action + '\n'), tag + 'EVENT · ACTION 줄\n' + p);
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
  assert(s.includes(r.en) && s.includes(EVT.action.replace(/^ACTION: /, '').replace(/\.$/, '')) && s.includes(EVT.gaze.replace(/^GAZE: /, '').replace(/\.$/, '')), tag + '구조판 — 액션 · 시선 칸');
  assert(s.includes(x.expr ? KS.exprTailEvent : KS.exprNoneEvent + KS.exprTailEvent) && !s.includes(KS.exprTail), tag + '구조판 표정 — 분명하게');
  if (r.world) assert(s.includes(KS.textEvent.replace('{world}', r.world)), tag + '구조판 배경 — 주변의 반응');
  if (r.world) seenWorld++; if (x.frame === 'environmental') seenWide++;
}
assert(seenWorld >= 3 && seenWide >= 3, '표본 — 주변의 반응 ' + seenWorld + ' · 환경 컷 ' + seenWide);
/* 자유 설계 칸 — 사건 종류 주문이 「…」 줄들 바로 뒤에 */
{ const card = C.cardOf('na'); card.world = 'fantasy';
  for (const x of C.plan(card, SEVEN, [], { seed: 21 }).cuts.filter(c => c.evkind)) {
    const kd = KD.find(k => k.key === x.evkind), p = build(W, 'na', 'fantasy', x, SHORT, false);
    assert(p.includes(TS.FREE_DESIGN.lines.join('\n') + '\n' + TS.FREE_DESIGN.event.replace('{kind}', kd.en) + '\n'), x.n + '번 자유 설계 칸의 사건 종류 주문\n' + p);
  } }
/* 사건이 없는 컷은 그대로 — 사건 칸을 뗀 장면과 같은 글, 사건 전 조립기(BASE)와 글자 하나 다르지 않다(git 이 있을 때) */
{ const BASE = '1fc74d0', NEW_COLORS = ['metallic', 'neon', 'dusty', 'deep'];
  let OLD = null; try { OLD = load(LIBS.map(f => [f, /prompt-(spec|element)\.js$/.test(f) ? cp.execFileSync('git', ['-C', R, 'show', BASE + ':' + f], { stdio: ['ignore', 'pipe', 'ignore'] }).toString() : read(f)])); } catch (e) { OLD = null; }
  let n = 0;
  for (const key of ['na', 'he', 'u']) { const card = C.cardOf(key);
    for (const w of card.worlds) { card.world = w;
      for (const c of C.plan(card, SEVEN, [], { seed: 21 }).cuts) for (const [style, long] of [[SHORT, false], [LONG, true], [STRUCT, false]]) {
        const bare = { ...c }; delete bare.event; delete bare.evkind;
        if (OLD) { if (bare.ostyle) { bare.ostyle = { ...bare.ostyle }; delete bare.ostyle.pattern; } if (NEW_COLORS.includes(bare.color)) { delete bare.color; delete bare.shade; } }   /* 무늬 · 새 색 묶음(2026-11-29)은 사건 전 조립기에 없다 — 빼고 견준다 */
        const now = build(W, key, w, bare, style, long);
        assert(!/^EVENT — |^ACTION: she is caught|her eyes are on whatever the event|Show it clearly|^Event \(required/m.test(now), key + ' ' + w + ' ' + c.n + '번 사건 없는 컷에 사건 줄');
        if (OLD) { assert.equal(now, build(OLD, key, w, bare, style, long), key + ' ' + w + ' ' + c.n + '번 ' + style + ' 사건 없는 컷은 사건 전과 같다'); n++; }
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
  assert(NEWEV.length >= 390 && NEWEV.length <= 460, '인물 사건 390 ~ 460(2026-11-30 70 → 397 — 개인 사건 늘리기) — ' + NEWEV.length);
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
    assert(elRows.every(r => r.types.filter(t => hookType(t) === 'element').length === 1), '원소 열쇠 사건은 원소 하나에만');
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
  assert(rotate >= multiHook * 0.6, '걸쇠를 돌려 가며 — ' + rotate + '/' + multiHook);
  charOut.plan = sets + ' 묶음 · 인물 사건 ' + withChar + ' 묶음(묶음마다 딱 한 장) · 새 걸쇠 ' + newHook + ' · 걸쇠 돌림 ' + rotate + '/' + multiHook;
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
      assert(!C.eventSkip(ch[0]) && !ch[0].sfree && C.EVENT_FRAMES.includes(ch[0].frame), tag + '인물 사건은 장면 컷 · 넓은 컷');
      const h = C.hookOf(row(ch[0].event), sub); hooks[h.includes(':') ? h.split(':')[0] : CATS.includes(h) ? 'category' : h === 'synthetic' ? 'synthetic' : 'element'] = (hooks[h.includes(':') ? h.split(':')[0] : CATS.includes(h) ? 'category' : h === 'synthetic' ? 'synthetic' : 'element'] || 0) + 1;
      sets++; others.push(...cuts); } }
  assert(pick.length >= 8 && sets >= 18, '표본 ' + pick.length + ' 카드 · ' + sets + ' 묶음');
  assert(Object.keys(hooks).length >= 3, '걸쇠가 여럿 — ' + JSON.stringify(hooks));
  must.sample = pick.length + ' 카드 · ' + sets + ' 묶음(' + Object.entries(hooks).map(([k, v]) => k + ' ' + v).join(' · ') + ')';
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
console.log('  인물 사건 ' + charOut.total + '(' + Object.entries(charOut.byHook).map(([k, v]) => k + ' ' + v).join(' · ') + ') · ' + charOut.own + ' · ' + charOut.plan);
console.log('  인물 사건 필수 — ' + must.sample + ' · ' + must.check);
console.log('PASS 일상컷 사건: 사건 ' + EV.length + '개(인물 ' + EV.filter(r => r.types).length + ' · 옷 갈래 ' + EV.filter(r => r.ofams).length + ') · 틀 ' + TP.length + ' · 종류 ' + kinds.length +
  ' · 계획 ' + worlds + ' 묶음(여덟 장 · 장면 컷 사건 평균 ' + (planned / worlds).toFixed(2) + ' · 여덟에 ' + (share * 100).toFixed(0) + '% · 인물 ' + typeN + ' · 틀 ' + tplN + ' · 옷 갈래 ' + ofN + ' · 사건 ' + fams.size + '가지) · check · 쓴 수 · 최근 · --check · 지시문(짧은 판 · 긴 판 · 구조판 · 자유 설계 · 사건 없는 컷 그대로) · 도감 풀이');
