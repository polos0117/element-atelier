/* 일상컷 트리 버전2 모듈(lib/casual-tree-v2.js). node tests/casual-tree-v2.cjs
   - 검사기(tools/casual-tree-v2.py)와 같은 길: 자세 추천마다 쓸 수 있는 장소가 같다
   - 다시 검사 뒤엔 어느 칸도 걸리지 않는다(랜덤 수천 번) — 두 손 칸 · 보이는 부위 · 다리 칸 · 받침 · 옷 특징 · 시선
   - 프레이밍을 넓혀 맞추지 않는다, 두 손 자세는 다른 손을 잠근다, 버전1 기록은 표로 옮긴다 */
const assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
global.window = global; require('../lib/casual-tree.js'); require('../lib/casual-tree-v2.js');
const C = window.AtelierCasualTreeV2, R = path.join(__dirname, '..');
const t = C.make(JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree-v2.json'), 'utf8')), JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree.json'), 'utf8')));
const py = JSON.parse(require('node:child_process').execFileSync('python3', [path.join(R, 'tools/casual-tree-v2.py'), 'places-all'], { encoding: 'utf8' }));
const seeded = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;

/* 1. 검사기와 같은 길 — 추천 × 장소(그 장소의 시대 · 손 자세가 바라는 특징이 있는 옷 계열) */
/* 옷 특징 — 손 자세가 바라는 것 + 그 추천의 자세에서 되는 소품 동작이 모두 바라는 것(2026-11-25 — 공기매트는 수영복 swimsuit) */
const useFeat = pr => { if (!pr.prop_kind) return []; const us = t.v2.prop_uses.filter(u => u.kind === pr.prop_kind && u.postures.includes(pr.posture) && u.frames.includes(pr.frame)); return us.length && us.every(u => u.outfit && u.outfit === us[0].outfit) ? [us[0].outfit] : []; };
const feat = pr => [pr.right, pr.left].map(k => C.hand(t, k)).filter(h => h && h.outfit).map(h => h.outfit).concat(useFeat(pr), (C.posture(t, pr.posture) || {}).outfit ? [C.posture(t, pr.posture).outfit] : [], (C.leg(t, pr.legs) || {}).outfit ? [C.leg(t, pr.legs).outfit] : []);   /* 다리 특징(2026-11-27 — 발끝에 걸린 하이힐 heels) */
let pairs = 0;
for (const pr of t.v2.presets) {
  for (const pl of C.allPlaces(t)) {
    const era = pl.eras.includes('now') ? 'now' : pl.eras[0], e = C.era(t, era);
    const fam = t.v1.outfits.find(o => e.outfits.includes(o.key) && feat(pr).every(x => C.features(t, o.key, '').includes(x)) && !C.why(t, { era, place: pl.key }, 'ofam', o.key));   /* 그 장소에 설 수 있는 의상 계열만(표 outfit_rules, 2026-11-13) */
    if (!fam) continue;
    pairs++;
    assert.equal(C.presetOk(t, { era, place: pl.key, ofam: fam.key }, pr.key), py[pr.key].includes(pl.key), pr.key + ' @ ' + pl.key);
  }
  assert(py[pr.key].length, pr.key + ' 쓸 장소');
}
assert(pairs > 3000, pairs);

/* 2. 다시 검사 뒤엔 걸리는 칸이 없다 */
function valid(sc, where) {
  for (const k of C.ORDER) if (sc[k]) assert.equal(C.why(t, sc, k, sc[k]), null, where + ' ' + k + '=' + sc[k] + ' ' + JSON.stringify(C.why(t, sc, k, sc[k])));
  for (const k of C.REQUIRED) assert(sc[k], where + ' 빈 칸 ' + k);
  if (C.propSides(sc)) assert(sc.use, where + ' 소품 동작');
  else assert(!sc.use, where + ' 손 없는 소품 동작');
  const r = C.hand(t, sc.right), l = C.hand(t, sc.left);
  if ((r && r.both) || (l && l.both)) assert.equal(sc.right, sc.left, where + ' 두 손 자세');
  const u = C.use(t, sc.use);
  if (u) assert.equal(u.hands === 'both', C.propSides(sc) === 2, where + ' 소품 손 수');
  const f = C.frame(t, sc.frame);
  if (!f.legs) assert(!sc.legs, where + ' 안 보이는 다리');
  assert.equal(sc.treeV, 2);
}
const rnd = seeded(7);
for (let i = 0; i < 300; i++) {
  const sc = C.random(t, {}, null, rnd, [], { preset: i % 2 === 0 });
  valid(sc, '랜덤 ' + i);
  if (i % 2 === 0 && sc.preset) assert(C.presetOk(t, sc, sc.preset), '랜덤 추천 ' + sc.preset);
}
/* 칸을 아무 값으로 바꿔도(트리 밖 값 포함) 다시 검사 뒤엔 맞다 */
const r2 = seeded(11);
for (let i = 0; i < 200; i++) {
  let sc = C.random(t, {}, null, r2);
  const k = C.ORDER[Math.floor(r2() * C.ORDER.length)], pool = k === 'place' ? t.v1.places.map(p => p.key) : [].concat(...['hands', 'legs', 'postures', 'supports', 'gaze', 'body', 'prop_uses'].map(n => t.v2[n].map(x => x.key)), Object.keys(t.v2.frames), ['prop', 'nope']);
  sc = C.set(t, sc, k, pool[Math.floor(r2() * pool.length)]);
  valid(sc, '바꾸기 ' + i + ' ' + k);
}

/* 3. 프레이밍을 넓히지 않는다 — 전신 추천에서 클로즈업으로 바꾸면 손 · 다리 칸이 고쳐지고 프레이밍은 그대로 */
const base = { era: 'now', place: 'home_living', ofam: 'everyday' };
let s = C.repair(t, C.applyPreset(t, base, 'side_chair_cross'));
assert(C.presetOk(t, base, 'side_chair_cross'));
s = C.set(t, s, 'frame', 'face_close');
assert.equal(s.frame, 'face_close'); assert.equal(s.legs, ''); assert.notEqual(s.left, 'lap'); assert.equal(s.preset, '');
valid(s, '클로즈업으로');
/* 「화면 밖」 은 가까운 컷만, 가까운 컷엔 뒤쪽 몸 방향 없음 */
assert.equal(C.why(t, s, 'right', 'out'), null);
assert.equal(C.why(t, Object.assign({}, s, { frame: 'full_body' }), 'right', 'out').code, 'close');
assert.equal(C.why(t, s, 'body', 'back').code, 'far');
assert.equal(C.why(t, Object.assign({}, s, { frame: 'full_body' }), 'body', 'back'), null);
assert.equal(C.why(t, s, 'right', 'hip').code, 'zone');

/* 4. 두 손 — 두 손 자세는 다른 손도, 풀면 다른 손을 다시 고른다, 같은 데를 두 손이 쓰지 않는다 */
s = C.repair(t, Object.assign({}, base, { posture: 'stand', support: 'none', frame: 'waist_up' }));
s = C.set(t, s, 'left', 'arms_crossed');
assert.equal(s.right, 'arms_crossed'); assert.equal(s.left, 'arms_crossed');
s = C.set(t, s, 'right', 'hip');
assert.equal(s.right, 'hip'); assert.notEqual(s.left, 'arms_crossed'); valid(s, '두 손 풀기');
assert.equal(C.why(t, s, 'left', 'hip').code, 'same');
assert.equal(C.why(t, Object.assign({}, s, { right: 'shush' }), 'left', 'shush').code, 'same');
assert.equal(C.why(t, Object.assign({}, s, { right: 'out' }), 'left', 'out'), null);
/* 두 손 소품 동작 — 오른손 · 왼손이 다 소품이면 두 손 동작만, 하나면 한 손 동작만 */
s = C.set(t, C.set(t, Object.assign({}, s, { frame: 'waist_up' }), 'right', 'prop'), 'left', 'prop');
assert.equal(C.use(t, s.use).hands, 'both'); valid(s, '두 손 소품');
s = C.set(t, s, 'left', 'hip');
assert.equal(s.right, 'prop'); assert.equal(s.left, 'hip'); assert.equal(C.use(t, s.use).hands, 'one'); valid(s, '한 손 소품');

/* 5. 장소 받침 · 옷 특징 · 시대 소품 */
assert.equal(C.why(t, { era: 'now', place: 'home_living', posture: 'stand' }, 'posture', 'soak').code, 'place');
const wall = t.v1.places.find(p => C.placeHas(t, p.key).includes('wall')).key, nowall = t.v1.places.find(p => !C.placeHas(t, p.key).includes('wall')).key;
assert.equal(C.why(t, { place: wall }, 'posture', 'lean_wall'), null);
assert.equal(C.why(t, { place: nowall }, 'posture', 'lean_wall').code, 'place');
const pk = { era: 'now', place: 'home_living', ofam: 'everyday', item: 'jeans_tee', posture: 'stand', frame: 'waist_up' };
assert.equal(C.why(t, pk, 'right', 'pocket'), null);
assert.equal(C.why(t, Object.assign({}, pk, { ofam: 'bath', item: '' }), 'right', 'pocket').code, 'outfit');
assert(C.features(t, 'everyday', 'linen_dress').indexOf('pocket') < 0, '빼기');
const phone = C.prop(t, 'phone'), at = C.expand(t, phone.places)[0];
assert(C.propAt(t, phone, at, 'now')); assert(!C.propAt(t, phone, at, 'fantasy'));
/* 시선 — 소품이 없으면 「소품」 시선이 없고, 시선을 정하는 소품 동작은 그 시선만 */
assert.equal(C.why(t, pk, 'gaze', 'at_prop').code, 'noprop');
const fix = t.v2.prop_uses.find(u => u.gaze);
assert.equal(C.why(t, Object.assign({}, pk, { use: fix.key }), 'gaze', fix.gaze), null);
assert.equal(C.why(t, Object.assign({}, pk, { use: fix.key }), 'gaze', fix.gaze === 'camera' ? 'down' : 'camera').code, 'use');
/* 어색한 조합은 거르지 않고 표시만 */
/* 2026-11-13 — 누가 봐도 안 맞는 조합(웨딩드레스로 목욕, 수영복으로 작업 현장 …)은 이제 표 outfit_rules 가 막는다. 그 밖의 어색한 조합은 여전히 표시만 — 막히지 않은 것 하나로 본다 */
const awHit = t.v2.awkward.flatMap(r => C.expand(t, r.places).map(pl => ({ r, pl }))).find(x => C.place(t, x.pl) && C.place(t, x.pl).eras.includes('now') && !C.why(t, { era: 'now', place: x.pl }, 'ofam', x.r.outfits[0]));
const aw = awHit.r, awPlace = awHit.pl;
assert.equal((C.why(t, { era: 'now', place: 'site_mine' in t.v2.places ? 'site_mine' : 'street_office' }, 'ofam', 'swimwear') || {}).code, 'place', '수영복은 물가 · 무대만');
assert(C.awkward(t, aw.outfits[0], awPlace).length);
assert.equal(C.why(t, { era: 'now', place: awPlace }, 'ofam', aw.outfits[0]), null);
/* 렌즈는 프레이밍에 따라 */
assert.equal(C.lens(t, 'face_close'), 'portrait85'); assert.equal(C.lens(t, 'full_body'), 'documentary35');

/* 6. 해방(🔓) 칸은 고치지 않는다 */
s = C.repair(t, Object.assign({}, pk, { right: 'hip', left: 'down', frame: 'face_close', unlocked: ['right'] }));
assert.equal(s.right, 'hip'); valid(Object.assign({}, s, { right: 'out' }), '해방 뒤');

/* 7. 랜덤 — 잠근 칸은 둔다, 씨앗이 같으면 같은 장면 */
const lk = C.random(t, { era: 'now', place: 'home_bedroom', frame: 'chest_up' }, null, seeded(3), ['era', 'place', 'frame']);
assert.equal(lk.place, 'home_bedroom'); assert.equal(lk.frame, 'chest_up'); valid(lk, '잠금');
assert.deepEqual(C.random(t, {}, null, seeded(5)), C.random(t, {}, null, seeded(5)));

/* 8. 버전1 기록 — 표시하고, 다시 고르면 옮긴다 */
const old = { era: 'now', place: 'water_pool', act: 'swim', ofam: 'swimwear', frame: 'chest_up', pose: '', orient: 'front', lens: 'portrait85' };
assert(C.isV1(old)); assert(!C.isV1({ treeV: 2, act: 'x' }));
let n = C.fromV1(t, old);
assert.equal(n.posture, 'swim'); assert.equal(n.treeV, 2); assert.equal(n.frame, 'chest_up'); assert.equal(n.body, 'front'); assert(!('act' in n) && !('lens' in n));
valid(n, '버전1 헤엄');
n = C.fromV1(t, { era: 'now', place: wall, act: (t.v1.activities.find(a => a.family === 'stand') || {}).key, ofam: 'everyday', frame: 'full_body', pose: 'leaning_wall', orient: 'over_shoulder' });
assert.equal(n.posture, 'lean_wall'); assert.equal(n.head, 'over_shoulder'); assert.equal(n.body, 'rear_3q'); valid(n, '버전1 벽');
n = C.fromV1(t, { era: 'now', place: 'home_living', act: 'read_book', ofam: 'everyday', frame: 'waist_up', pose: 'arms_crossed' });
assert.equal(n.right, 'arms_crossed'); assert.equal(n.left, 'arms_crossed'); valid(n, '버전1 팔짱');
n = C.fromV1(t, { cat: 'everyday', ex: '' });
assert(n.place && n.treeV === 2 && !('cat' in n)); valid(n, '아주 예전 갈래');
for (const row of Object.values(t.v2.legacy.orients)) for (const [k, v] of Object.entries(row)) assert.equal(C.why(t, { frame: 'full_body', place: 'street_park' }, k, v), null, k + ' ' + v);   /* 시선은 장소 특징을 본다(2026-11-13) — 하늘이 보이는 공원에서 */

/* 9. 고정 사례 — 규칙에 없던 충돌을 「이 조합은 빠져야 한다」 로 못 박는다(game 검토 2026-10-30). 랜덤 시험은 why() 가 맞다고 보는 것만 보므로 따로.
   game 의 알아볼 거리(signature · signature_hold) 사례는 뺐다 — 원소 표엔 알아볼 거리 소품이 없다 */
const fx = (x) => Object.assign({ era: 'now', place: 'home_living', ofam: 'everyday', posture: 'stand', support: 'none', frame: 'full_body', body: 'front', head: 'with_body', camera: 'eye', right: 'down', left: 'down' }, x);
// 무릎 꿇기 + 책상다리 — 다리 세부는 그 자세에서만
assert.equal(C.why(t, fx({ place: 'home_bedroom', posture: 'kneel', support: 'none' }), 'legs', 'cross_legged').code, 'posture');
assert.equal(C.why(t, fx({ place: 'home_bedroom', posture: 'sit_floor', support: 'none' }), 'legs', 'cross_legged'), null);
// 족욕탕 + 평영 · 몸 담그기 — 물의 쓰임(발만 · 담그기 · 헤엄)
assert.equal(C.why(t, fx({ place: 'spa_footbath' }), 'posture', 'swim').code, 'place');
assert.equal(C.why(t, fx({ place: 'spa_footbath' }), 'posture', 'soak').code, 'place');
assert.equal(C.why(t, fx({ place: 'spa_onsen' }), 'posture', 'swim').code, 'place', '온천에서 헤엄 X');
assert.equal(C.why(t, fx({ place: 'water_pool' }), 'posture', 'swim'), null);
assert.equal(C.why(t, fx({ place: 'spa_footbath', posture: 'sit_edge', support: 'hip_edge' }), 'legs', 'feet_in_water'), null, '족욕은 발을 물에');
// 두 팔뚝으로 받치기 + 머리 뒤 · 손 흔들기 — 받침이 팔을 쓴다
const prone = fx({ place: 'home_bedroom', posture: 'lie_front', support: 'front_floor' });
for (const k of ['behind_head', 'wave', 'thumbs_up']) assert(C.why(t, prone, 'right', k), '엎드려 두 팔뚝으로 받치면 ' + k + ' 없음');
assert.equal(C.why(t, prone, 'right', 'behind_head').code, 'support');
assert.equal(C.why(t, prone, 'right', 'chin_both'), null);
// 입술에 검지 + 잔을 입에 — 입 주변 공간
const sip = fx({ frame: 'chest_up', posture: 'sit_chair', support: 'none', right: 'prop', left: 'shush' });
assert(!C.uses(t, sip, 1).some(u => u.space === 'mouth'), '입술에 검지면 입에 대는 동작이 없다');
assert(C.uses(t, Object.assign({}, sip, { left: 'cheek' }), 1).some(u => u.key === 'cup_sip'), '볼에 손이면 잔을 입에');
// 등 돌림 + 머리는 몸과 같이 + 카메라 응시 — 얼굴이 안 보인다
assert.equal(C.why(t, fx({ body: 'back' }), 'gaze', 'camera').code, 'back');
assert.equal(C.why(t, fx({ body: 'rear_3q' }), 'gaze', 'camera').code, 'back');
assert.equal(C.why(t, fx({ body: 'rear_3q', head: 'over_shoulder' }), 'gaze', 'camera'), null, '어깨 너머로 돌리면 카메라를 본다');
assert.equal(C.why(t, fx({ body: 'back' }), 'gaze', 'horizon'), null);
// 옷 직접 쓰기 — 고른 옷(청바지 + 티)의 주머니로 검사하지 않는다
const dress = fx({ item: 'jeans_tee', outfit: 'a strapless satin dress with no pockets' });
assert.equal(C.why(t, dress, 'right', 'pocket').code, 'outfit');
assert.equal(C.why(t, Object.assign({}, dress, { ofeat: ['pocket'] }), 'right', 'pocket'), null, '특징을 표시하면');
assert.equal(C.why(t, fx({ item: 'jeans_tee' }), 'right', 'pocket'), null);
assert.notEqual(C.repair(t, Object.assign({}, dress, { right: 'pocket' })).right, 'pocket', '다시 검사가 주머니 손을 고친다');
// 소품 동작과 손 자세는 같은 공간을 쓰지 않는다 — 카드(game 자리)는 없이, 랜덤 수백 번
/* 손에 드는 그 원소의 물건(signature) — 2026-10-30 사용자 「일상컷에서 손에 드는 소품까지」. 카드가 signature_hold 를 주면 들고, 없으면(검사기 견주기) 된다고 본다 */
assert.equal(t.v2.props.filter(p => p.signature).length, 1, '그 원소의 물건 소품 하나');
assert.equal(t.v2.prop_uses.filter(u => u.prop === 'signature').length, 5, '들기 · 얼굴 옆 · 두 손 · 옆에 내려 들기(뒤쪽 몸 방향용, 2026-11-13) · 두 손으로 일하기(직업컷만 — sig_work, 2026-12-15)');
assert(C.signatureHold(null, { prop: '' }), '카드 없이 부르면 된다고 본다(검사기 견주기)');
assert(C.signatureHold({ signature: ['x'], signature_hold: [0] }, { prop: '' }) && !C.signatureHold({ signature: [], signature_hold: [] }, { prop: '' }), '카드의 signature_hold 가 정한다');
for (let i = 0; i < 300; i++) {
  const sc = C.random(t, {}, null, seeded(i + 1)), u = C.use(t, sc.use);
  if (u && u.space) assert(![sc.right, sc.left].some(k => (C.hand(t, k) || {}).space === u.space), i + ' 입 공간 겹침');
}

/* 10. 시범(MGS 일상컷, 2026-10-30) 고정 사례 — 옆모습 몸 + 머리 옆으로 돌림, 들여다보는 동작의 시선 */
assert.equal(C.why(t, fx({ body: 'side' }), 'head', 'turn_side').code, 'body', '옆모습 몸에 머리 옆으로 돌림 X');
assert.equal(C.why(t, fx({ body: 'front' }), 'head', 'turn_side'), null);
const scope = fx({ era: 'now', place: 'night_rooftop', frame: 'waist_up', right: 'prop', left: 'prop', use: 'scope_look' });
assert.equal(C.why(t, scope, 'gaze', 'into_prop'), null, '망원경은 들여다본다');
assert.equal(C.why(t, scope, 'gaze', 'at_prop').code, 'use', '망원경에 「든 것을 바라본다」 X');
assert.equal(C.why(t, fx({ right: 'prop', left: 'down', frame: 'waist_up', use: 'cup_hold' }), 'gaze', 'into_prop').code, 'noprop', '잔은 들여다보지 않는다');
assert(!C.uses(t, Object.assign({}, scope, { gaze: 'into_prop', left: 'down' }), 1).length, '들여다보기 시선이면 한 손 동작은 없다');

/* 11. 손 칸 AUTO · 자연스럽게, 해방 칸(사용자 2026-10-30) */
let au = C.repair(t, fx({ frame: 'waist_up', right: 'hip', left: '' }));
assert.equal(au.left, '', 'AUTO 손은 다시 검사가 채우지 않는다');
assert.equal(C.why(t, fx({ frame: 'face_close' }), 'right', 'natural'), null, '자연스럽게는 어느 컷이든');
assert.equal(C.why(t, fx({ right: 'natural' }), 'left', 'natural'), null, '두 손 다 자연스럽게');
au = C.repair(t, fx({ frame: 'waist_up', right: '', left: 'arms_crossed' }));
assert.equal(au.right, 'arms_crossed', '왼손만 두 손 자세를 고르면 오른손도');
au = C.repair(t, fx({ place: 'home_living', posture: 'swim', support: 'none', frame: 'chest_up', unlocked: ['posture'] }));
assert.equal(au.posture, 'swim', '해방한 칸은 고치지 않는다');
assert.equal(au.support, 'water', '뒤 칸은 해방한 값을 기준으로 — 장소에 물이 없어도 헤엄의 받침');
assert(au.unlocked.includes('support'), '그 칸도 해방으로 단다');
const back2 = C.repair(t, Object.assign({}, au, { posture: 'stand', unlocked: au.unlocked.filter(k => k !== 'posture') }));
assert(!(back2.unlocked || []).includes('support') && back2.support === 'none', '앞 칸을 되돌리면 따라 해방된 칸도 풀린다');
assert.equal(C.repair(t, fx({ place: 'home_living', posture: 'swim', support: 'none', frame: 'chest_up' })).posture !== 'swim', true, '해방하지 않으면 고친다');

/* 12. 확장(사용자 2026-10-30) — 새 장소 · 작업대 · 새 동작의 받침 · 소품 연도 · 안경 · 계절 날씨 */
assert(C.place(t, 'library_reading') && C.expand(t, ['@travel']).includes('train_sleeper'), '새 장소는 버전2 표에서');
assert(!t.v1.places.some(p => p.key === 'library_reading'), '버전1 표는 그대로');
const lib = fx({ era: 'now', place: 'library_reading', posture: 'sit_chair', support: 'none', frame: 'waist_up', right: 'prop', left: 'prop' });
assert(C.uses(t, lib, 2).some(u => u.key === 'book_turn'), '열람실 탁자 위 책장 넘기기');
assert(!C.uses(t, Object.assign({}, lib, { place: 'street_park', posture: 'stand' }), 2).some(u => u.key === 'book_turn'), '탁자 없는 공원엔 없다');
assert.equal(C.why(t, fx({ place: 'bakery_kitchen' }), 'posture', 'lean_counter'), null, '작업대에 몸 숙이기');
assert.equal(C.why(t, fx({ place: 'street_park' }), 'posture', 'lean_counter').code, 'place', '받칠 데가 없으면 없다');
const bake = fx({ era: 'now', place: 'bakery_kitchen', posture: 'lean_counter', support: 'none', frame: 'waist_up', right: 'prop', left: 'prop' });
assert(C.uses(t, bake, 2).some(u => u.key === 'bowl_mix'), '반죽 섞기');
assert(!t.v2.props.some(p => 'since' in p) && !t.v1.places.some(p => 'since' in p), '출시 연도(since)를 쓰는 소품 · 장소가 없다');
assert.equal(C.why(t, fx({ frame: 'chest_up' }), 'right', 'glasses_adjust').code, 'outfit', '안경을 안 쓰면 안경 고쳐 쓰기 없음');
assert.equal(C.why(t, fx({ frame: 'chest_up', ofeat: ['glasses'] }), 'right', 'glasses_adjust'), null, '안경 표시');
assert(C.weatherAwkward(t, 'snow', 'swimwear', '').length && !C.weatherAwkward(t, 'rain', 'swimwear', '').length && C.weatherAwkward(t, 'summer', 'active', 'ski_set').length, '날씨 ⚠');
assert.equal(C.why(t, fx({}), 'weather', 'snow'), null); assert.equal(C.why(t, fx({}), 'weather', 'hail').code, 'unknown');
assert.equal(C.why(t, fx({ posture: 'kneel', place: 'home_bedroom' }), 'legs', 'ankles_crossed').code, 'family', '무릎 꿇기엔 발목 교차 없음');
const brush = fx({ frame: 'chest_up', right: 'prop', left: 'hair_tuck', place: 'backstage_dressing' });
assert(!C.uses(t, brush, 1).some(u => u.key === 'brush_hair'), '머리 넘기는 손이 있으면 빗질 X(머리 주변 공간)');

/* 13. 원소 몫(2026-10-30) — 시대 넷, 현장 · 나라 안 장소와 받침, 원소 소품. 출시 연도 길(year · since)은 비어도 모듈이 멀쩡하다 */
assert.deepEqual(t.v1.eras.map(e => e.key), ['now', 'site', 'nation', 'fantasy']);
assert.equal(C.why(t, fx({ era: 'now' }), 'place', 'nation_room').code, 'era', '나라 안은 나라 안 시대에만');
assert.equal(C.why(t, fx({ era: 'site' }), 'place', 'site_lab'), null); assert.equal(C.why(t, fx({ era: 'site' }), 'place', 'home_living').code, 'era');
assert.equal(C.why(t, fx({ era: 'now' }), 'place', 'site_lab'), null, '현장은 지금 현실에도');
assert.equal(C.why(t, fx({ era: 'release' }), 'place', 'home_living').code, 'era', '없는 시대(release)는 걸리기만 하고 깨지지 않는다');
const lab = fx({ era: 'site', place: 'site_lab', posture: 'lean_counter', support: 'none', frame: 'waist_up', right: 'prop', left: 'prop' });
assert(C.uses(t, lab, 2).some(u => u.key === 'tube_rack') && C.uses(t, lab, 2).some(u => u.key === 'flask_pour'), '실험실 작업대 — 시험관 거치대 · 플라스크 따르기');
assert(!C.uses(t, Object.assign({}, lab, { place: 'street_park', posture: 'stand' }), 2).some(u => /^(tube|flask)_/.test(u.key)), '공원엔 시험관 · 플라스크가 없다');
assert(C.uses(t, Object.assign({}, lab, { place: 'site_furnace' }), 2).some(u => u.key === 'hammer_strike') && !C.uses(t, Object.assign({}, lab, { place: 'site_mine', posture: 'stand' }), 2).some(u => u.key === 'hammer_strike'), '망치질은 작업대가 있는 용광로에서, 갱도엔 작업대가 없다');
assert(C.uses(t, Object.assign({}, lab, { place: 'site_mine', posture: 'stand', left: 'down', frame: 'full_body' }), 1).some(u => u.key === 'hammer_side'), '갱도에선 망치를 옆에 든다(허리 아래 손 — 전신 컷)');
assert(C.propAt(t, C.prop(t, 'salt_jar'), 'site_saltpan', 'site') && C.propAt(t, C.prop(t, 'salt_jar'), 'nation_inn', 'nation') && !C.propAt(t, C.prop(t, 'phone'), 'nation_room', 'nation'), '소금 항아리는 염전 · 나라의 여관에, 휴대폰은 나라 안에 없다');
assert.equal(C.why(t, fx({ place: 'site_saltpan' }), 'posture', 'soak').code, 'place', '염전엔 발 담글 물만');
assert.equal(C.why(t, fx({ place: 'site_saltpan', posture: 'sit_edge', support: 'hip_edge' }), 'legs', 'feet_in_water'), null, '염전 턱에 걸터앉아 발 담그기');
assert.equal(C.why(t, fx({ place: 'nation_bath' }), 'posture', 'soak'), null, '나라의 목욕탕엔 몸 담글 물(game 의 그 세계의 노천탕 받침 그대로 — 헤엄칠 물은 없다)');
assert.equal(C.why(t, fx({ place: 'nation_bath' }), 'posture', 'swim').code, 'place');
assert.equal(C.why(t, fx({ place: 'site_control' }), 'posture', 'lean_rail'), null, '제어실 난간');
const glass = fx({ era: 'site', place: 'site_mint', frame: 'chest_up', right: 'prop', left: 'down', use: 'glass_look' });
assert.equal(C.why(t, glass, 'gaze', 'into_prop'), null, '돋보기는 들여다본다');
for (const k of ['site_lab', 'site_furnace', 'site_mine', 'site_saltpan', 'site_refinery', 'site_control', 'site_mint', 'site_observatory', 'site_hydrogen', 'site_kiln', 'nation_room', 'nation_market', 'nation_field', 'nation_square', 'nation_bath', 'nation_roof', 'nation_inn'])
  assert(C.place(t, k) && C.placeHas(t, k).length && C.presets(t, { era: C.place(t, k).eras[0], place: k, ofam: 'everyday' }).length, k + ' 받침 · 쓸 수 있는 추천');
const r13 = seeded(13);
for (let i = 0; i < 300; i++) valid(C.random(t, { era: i % 2 ? 'site' : 'nation' }, null, r13, ['era']), '원소 시대 랜덤 ' + i);

/* 화면비(2026-11-23, 표 aspect_rules · aspectFor) — 눕는 자세 · 환경 컷 3:2, 허리 위 · 3/4 1:1, 나머지 2:3, 자유 설계 · 게임 코스프레 2:3 */
assert.equal(C.aspectFor(t, { posture: 'lie_front', frame: 'waist_up' }), '3:2', '엎드림은 허리 위여도 3:2');
assert.equal(C.aspectFor(t, { posture: 'recline', frame: 'full_body' }), '3:2'); assert.equal(C.aspectFor(t, { posture: 'lie_side', frame: 'chest_up' }), '3:2');
assert.equal(C.aspectFor(t, { posture: 'stand', frame: 'environmental' }), '3:2');
assert.equal(C.aspectFor(t, { posture: 'sit_chair', frame: 'waist_up' }), '1:1'); assert.equal(C.aspectFor(t, { posture: 'stand', frame: 'three_quarter' }), '1:1');
for (const f of ['full_body', 'chest_up', 'face_close', 'detail']) assert.equal(C.aspectFor(t, { posture: 'stand', frame: f }), '2:3', f);
assert.equal(C.aspectFor(t, { posture: 'sit_floor', frame: 'full_body' }), '2:3', '앉은 전신');
assert.equal(C.aspectFor(t, { sfree: true, ofree: true }), '2:3'); assert.equal(C.aspectFor(t, { posture: 'lie_side', frame: 'environmental', sfree: true }), '2:3', '자유 설계 칸');
assert.equal(C.aspectFor(t, { ofam: 'game_cosplay', posture: 'recline', frame: 'three_quarter' }), '2:3', '게임 코스프레');
assert.equal(C.aspectFor(t, {}), '2:3');
assert.deepEqual(C.aspectSize(t, '3:2'), [1536, 1024]); assert.deepEqual(C.aspectSize(t, '1:1'), [1024, 1024]); assert.deepEqual(C.aspectSize(t, '2:3'), [1024, 1536]); assert.deepEqual(C.aspectSize(t, '16:9'), [1024, 1536]);


/* 놀이터(장소 특징 k_kids, 2026-11-25 사용자 — 아이들이 배경에 나올 수 있다): 덮인 옷 계열(평상복 · 운동복 · 레트로)만, 상황 노출 없음, 가슴 사이 물건 동작 없음 · 한 장까지 무리(once_groups)는 표에 있는 열쇠만 */
{ const pg = C.allPlaces(t).find(p => p.key === 'playground'); assert(pg && C.placeHas(t, 'playground').includes('k_kids'), '놀이터 k_kids');
  const era = pg.eras[0];
  for (const o of t.v1.outfits) assert.equal(!C.why(t, { era, place: 'playground' }, 'ofam', o.key), ['everyday', 'active', 'retro'].includes(o.key) && C.era(t, era).outfits.includes(o.key), '놀이터 옷 계열 ' + o.key);
  for (const u of t.v2.prop_uses.filter(u => u.outfit === 'cleavage')) assert((u.not_has || []).includes('k_kids'), u.key + ' 놀이터에선 안 된다');
  const R0 = seeded(2511);
  for (let i = 0; i < 300; i++) { const sc = C.random(t, { era, place: 'playground' }, null, R0, ['era', 'place']); assert(['everyday', 'active', 'retro'].includes(sc.ofam), '놀이터 랜덤 옷 ' + sc.ofam); const u = C.use(t, sc.use); assert(!(u && u.outfit === 'cleavage'), '놀이터 랜덤 동작 ' + sc.use); }
  assert(!C.situOk(t, { place: 'playground' }, { key: 'x' }), '놀이터 상황 노출 없음');
  const G = t.v2.once_groups || {}; for (const k in G) { for (const u of G[k].uses || []) assert(C.use(t, u), k + ' 동작 ' + u); for (const h of G[k].hands || []) assert(C.hand(t, h), k + ' 손 ' + h); for (const po of G[k].postures || []) assert(C.posture(t, po), k + ' 자세 ' + po); } }

console.log('casual-tree-v2 모듈 ok — 추천×장소', pairs, '· 랜덤 300 · 바꾸기 200 · 현장 · 나라 안 · 원소 소품 · 화면비');
