/* 기질(2026-12-03 — 사용자 「이대로 분배기랑 성향 만들어서 다른 공방에도 같이 적용해줘」, 포켓몬 공방 a949c80 에서 옮김). node tests/prompt-temper.cjs
   data/temper.json · lib/temper.js · tools/temper-table.py 는 pkm · sam · element · city 네 공방 같은 사본 — 이 검사는 포켓몬 공방 tests/prompt-casual-v2.cjs · prompt-engine.cjs 의 기질 검사를 원소 꼴로:
   - 표: 열쇠 · 갈래(사건 종류 열다섯이 다섯 갈래에) · 손 · 장소 종류가 원소 트리 표(data/casual-tree-v2.json)에 있다 · 행마다 글 · 손 수 · 사건 행은 몸만 · 세계컷 행
   - 고르기: 씨앗 · 이끄는 쪽 무게 · 기분 반전 열두에 하나쯤 · 한 묶음 안 되풀이 없음
   - 일상 지시문(lib/prompt-element.js casualDetailsV2 — 짧은 판 · 긴 판): 반응이 손 · 시선 · 표정 줄을 대신(덧붙이지 않는다) · 자유 설계 칸은 Temperament 한 줄 ·
     기질이 없거나 다른 카드 기질이면 글자 하나 안 바뀐다 · 낱말 상한 1450
   - 세계컷(칸 꼴 · 짧은 판 · 긴 꼴): base 의 world.empty 행이 기본 자세에 쥐는 법 · 엷은 표정을 붙이고(턱 말은 그대로 — 2026-12-04) 설계표 기본 표정 줄(행 replaces 의 expr)을 뺀다 · 나머지 글자 그대로 · 고른 자세 · 고른 표정 ·
     GPT 칸 채우기 틀에도 기질 자세 · 기질이 없으면 그대로 · 기질 전에 낱말 상한(칸 꼴 · 긴 꼴 1000, 짧은 판 880) 안이던 세계컷은 기질 뒤에도 안(짧은 자세 → 기질 전 글) */
'use strict';
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/casual-tree.js', 'lib/casual-tree-v2.js', 'lib/temper.js', 'lib/prompt-element.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const T = ctx.window.AtelierSpec, P = ctx.window.AtelierPrompt, C2 = ctx.window.AtelierCasualTreeV2, TM = ctx.window.AtelierTemper;
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const D = rd('data/element-design.json'), S = rd('data/style.json'), tree = rd('data/casual-tree.json'), tree2 = rd('data/casual-tree-v2.json'), t = C2.make(tree2, tree);
const TB = rd('data/temper.json'), CAST = rd('data/temper-cast.json'), COS = rd('data/game-cosplay.json');
const words = s => (String(s).match(/\S+/g) || []).length, LIMIT = 1450;
const block = (p, h) => { const i = p.indexOf(h + ' (chosen):\n'); return i < 0 ? p : p.slice(i, p.indexOf('\n\n', i) < 0 ? undefined : p.indexOf('\n\n', i)); };

/* ── 표 ── */
const B = Object.keys(TB.base), SE = Object.keys(TB.second), FAM = Object.keys(TB.families), EXS = Object.keys(tree2.expressions);
assert.equal(B.length, 12, 'base 열두'); assert.equal(SE.length, 15, 'second 열다섯');
assert.deepEqual(B, ['shy', 'bold', 'calm', 'cheerful', 'haughty', 'gentle', 'mischievous', 'curious', 'drowsy', 'fiery', 'aloof', 'earnest'], 'base 열쇠');
assert.deepEqual(SE, ['glutton', 'elegant', 'defiant', 'sulky', 'nimble', 'wary', 'bravado', 'frugal', 'charming', 'tenacious', 'clumsy', 'tidy', 'collector', 'timid', 'caring'], 'second 열쇠');
for (const k of B.concat(SE)) { const v = TB.base[k] || TB.second[k]; assert(/[가-힣]/.test(v.ko) && v.word && !/[가-힣]/.test(v.word + v.photo), '낱말 ' + k); }
assert.deepEqual(FAM.filter(f => TB.families[f].kinds).flatMap(f => TB.families[f].kinds).sort(), tree2.event_kinds.map(k => k.key).sort(), '사건 종류 열다섯이 다섯 갈래에 하나씩(원소 표)');
assert(TB.hands.v.concat(TB.hands.idle).every(h => tree2.hands.some(x => x.key === h)), '손 열쇠(원소 표)');
assert(TB.places.familiar.concat(TB.places.stranger).every(k => Object.values(tree2.places).some(l => Array.isArray(l) && l.includes(k))), '장소 종류 열쇠(원소 표)');
TB.strip.forEach(x => new RegExp(x, 'gi'));
const ids = new Set(), TAGS = ['stand', 'sit', 'lie', 'float', 'upright', 'rest', 'surface', 'lean', 'close', 'profile', 'back', 'both', 'v', 'event', 'busy', 'mouth', 'quiet', 'perp', 'person', 'crowd', 'work', 'hold', 'face_hand'];
assert(TB.rate && TB.rate.casual === 0.7 && !Object.keys(TB.rate.by_situation || {}).length, '반응 몫 0.7 · 자리마다 따로 없음(사용자 「70%로 하고 카메라 앞 컷은 늘 안나와도 될 것 같아」)');
for (const r of TB.rows) {
  const w = '기질 행 ' + r.id;
  assert(!ids.has(r.id), w + ' 겹침'); ids.add(r.id);
  assert(TB.base[r.trait] || TB.second[r.trait], w + ' 기질');
  assert(FAM.includes(r.sit) || ['accent', 'gap', 'ev', 'any', 'face'].includes(r.sit), w + ' 자리');
  (r.needs || []).concat(r.forbid || []).forEach(x => assert(TAGS.includes(x), w + ' 꼴 열쇠 ' + x));   /* 2판 — needs · forbid 는 cutTags 의 꼴만 */
  assert(!r.expr || EXS.includes(r.expr), w + ' 표정 ' + r.expr + '(원소 표)');
  assert(/[가-힣]/.test(r.ko) && !/[가-힣]/.test(r.en) && !/\b(but|yet)\b/i.test(r.en) && !/[.]$/.test(r.en), w + ' 글(but · yet 없음)');
  if (/^world\./.test(r.sit)) { assert(r.en.includes('{held}') && r.grip && r.replaces.includes('pose'), w + ' 세계컷'); continue; }
  const ph = (r.en.includes('{hand}') ? 1 : 0) + (r.en.includes('{other}') ? 1 : 0);
  assert(ph === r.hands || (r.hands === 2 && ph === 0 && /\bboth (hands|arms)\b/.test(r.en)), w + ' 손 수 ' + r.hands);
  if (!r.hands) assert(!/\b(hands?|arms?|fists?|fingers?|fingertips?|palms?|wrists?|thumbs?|forearms?|knuckles|elbows?)\b/.test(r.en), w + ' 몸만 된 행에 손 말');
  if (r.sit === 'camera' && r.keepV) assert(/V sign/.test(r.en) && r.en.includes('two fingers clearly up') && (r.needs || []).includes('v'), w + ' 브이');
  if (r.sit === 'camera' && !r.keepV) assert(!/V sign/.test(r.en), w + ' 브이 없는 카메라 행(렌즈를 보는 컷)');
  if (/^ev(\.|$)/.test(r.sit)) assert.equal(r.hands, 0, w + ' 사건 행은 몸만(손은 사건 줄 몫)');
}
for (const b of B) for (const f of FAM) assert(TB.rows.some(r => r.trait === b && r.sit === f), 'base × 자리 ' + b + ' ' + f);
for (const b of B) for (const f of ['stranger', 'familiar']) assert(TB.rows.some(r => r.trait === b && r.sit === f && !r.hands) && TB.rows.some(r => r.trait === b && r.sit === f && r.hands), '몸 행 · 손 행 ' + b + ' ' + f);
for (const k of SE) assert(TB.rows.some(r => r.trait === k && r.sit === 'accent'), '덧손 ' + k);
/* 원소 기질(data/temper-cast.json — 계획기 카드 열쇠)이 표 낱말이고 카드가 다 있다 */
const cards = P.cards(D);
assert.equal(JSON.stringify(Object.keys(CAST).sort()), JSON.stringify([...cards].sort()), '기질 카드 = 조립부 카드');
TM.use({ table: TB, cast: CAST });
{ /* 어깨로 얼굴 가리기 + 볼에 손(2026-12-03 사용자 「셀레늄 스팀펑크일상1번은 어깨랑 얼굴이랑 팔이 엉켜서 이상하게 나왔어」) — 손이 얼굴에 가는 컷엔 어깨 반응이 안 온다 */
  const fh = TM.cutTags({ posture: 'stand', frame: 'face_close', body: 'front_3q', head: 'tilt', right: 'cheek', left: 'out' }, { tree2 }), byId = id => TB.rows.find(r => r.id === id);
  assert(fh.includes('face_hand'), '볼에 손 → face_hand ' + fh);
  ['shy.camera.3', 'shy.camera.4', 'aloof.camera.3', 'drowsy.camera.4'].forEach(id => assert(!TM.fits(byId(id), fh), id + ' — 손이 얼굴에 있는 컷엔 어깨 반응 없음'));
  assert(!TM.cutTags({ posture: 'stand', frame: 'face_close', right: 'natural', left: 'out' }, { tree2 }).includes('face_hand'), '손이 얼굴에 없으면 face_hand 없음');
}
for (const k of cards) assert(TM.castOf(k) && TM.castOf(k).base === CAST[k].base, '기질 ' + k);

/* ── 고르기 ── */
TM.use({ table: TB, cast: {} });
{ const cast = { base: 'cheerful', second: 'glutton' };
  const once = seed => TM.pickReaction({ cast, situation: 'familiar', rng: TM.rng(seed) });
  assert.equal(JSON.stringify(once('a')), JSON.stringify(once('a')), '씨앗이 같으면 같은 반응');
  const share = (sit, k) => { let sec = 0, gap = 0; for (let i = 0; i < 4000; i++) { const r = TM.pickReaction({ cast: { base: 'calm', second: k }, situation: sit, rng: TM.rng(sit + i) }); if (r.lead === 'second') sec++; if (r.gap) gap++; } return [sec / 4000, gap / 4000]; };
  const [sc0, g0] = share('camera', 'shy'), [sf0] = share('familiar', 'shy'), [ss0] = share('stranger', 'shy');
  assert(Math.abs(sc0 - 0.5) < 0.04, 'camera 반반 ' + sc0); assert(Math.abs(sf0 - 0.6 * (1 - 1 / 12)) < 0.05, 'familiar 둘째 0.6 ' + sf0); assert(Math.abs(ss0 - 0.1 * (1 - 1 / 12)) < 0.03, 'stranger 둘째 0.1 ' + ss0);
  const [, gf] = share('familiar', 'shy'); assert(gf > 0.05 && gf < 0.12, '기분 반전 열두에 하나쯤 ' + gf); assert.equal(g0, 0, 'camera 는 기분 반전 없음');
  assert(!TM.pickReaction({ cast, situation: 'event:mishap', rng: TM.rng('e'), free: 0 }).hands, '사건 컷은 손 없는 행');
  const used = [], got = []; for (let i = 0; i < 3; i++) { const r = TM.pickReaction({ cast: { base: 'calm', second: '' }, situation: 'stranger', rng: TM.rng('u' + i), used }); used.push(...r.ids); got.push(r.row.id); }
  assert.equal(new Set(got).size, 3, '한 묶음 안 되풀이 없음 ' + got); }

/* ── 일상 지시문 — 기질 없으면 그대로 · 있으면 REACTION 이 손 · 시선 · 표정을 대신 ── */
const SHORT = S['default'], LONG = 'game_cgi';
const build = (key, w, sc, long) => { T.CASUAL.shortAll = !long; const out = P.buildCasual(D, S, key, sc, { world: w, style: long ? LONG : SHORT, tree, tree2, cosplay: COS, n: 1 }); T.CASUAL.shortAll = true; return out; };
let s2 = 21; const rnd2 = () => (s2 = (s2 * 1103515245 + 12345) % 2147483648) / 2147483648;
const castAll = {}; cards.forEach((k, i) => { castAll[k] = { base: B[i % 12], second: i % 3 ? SE[i % 15] : B[(i + 5) % 12] }; });
let tmN = 0, camN = 0, both = 0, free = 0, most = [0, ''];
for (let i = 0; i < 200; i++) {
  const key = cards[(i * 7) % cards.length], c = P.card(D, key), w = P.worldsOf(D, key)[i % P.worldsOf(D, key).length], g = P.casualCard(c, tree2, w);
  let sc = C2.random(t, {}, g, rnd2, [], { preset: i % 2 === 0 });
  if (i % 4 === 0) sc = C2.repair(t, Object.assign({}, sc, { right: 'v_sign' }), g);
  if (i % 9 === 0) sc = { treeV: 2, sfree: true, ofree: true, recent: ['a test place — standing'] };
  else sc.expr = EXS[i % EXS.length];
  const long = i % 3 === 0;
  TM.use({ cast: {} });
  const before = build(key, w, sc, long);
  TM.use({ cast: castAll });
  const cut = Object.assign({}, sc); TM.assignCuts({ cast: TM.castOf(key), cuts: [cut], seed: 'v2|' + i, tree2 });
  const sc1 = Object.assign({}, sc, { temper: cut.temper, reaction: cut.reaction, expr: cut.expr });
  const after = build(key, w, sc1, long), where = '기질 ' + i + ' ' + key + ' ' + w + (long ? ' 긴 판' : '');
  assert(words(after) <= Math.max(LIMIT, words(before)), where + ' 낱말 ' + words(after) + ' (전 ' + words(before) + ')');   /* 무작위 장면 긴 판은 전에도 상한을 넘는 것이 있다 — 그보다 늘지 않는다 */
  if (words(after) > most[0]) most = [words(after), where];
  TM.use({ cast: {} });
  assert.equal(build(key, w, sc1, long), build(key, w, Object.assign({}, sc, { expr: cut.expr }), long), where + ' — 기질이 없으면 계획에 반응이 있어도 그대로');
  TM.use({ cast: { [key]: { base: cut.temper ? (cut.temper.base === 'shy' ? 'bold' : 'shy') : 'shy', second: 'tidy' } } });
  assert.equal(build(key, w, sc1, long), build(key, w, Object.assign({}, sc, { expr: cut.expr }), long), where + ' — 기질이 바뀌면(다른 카드 · 옛 계획) 그대로');
  TM.use({ cast: castAll });
  if (sc.sfree) {
    const pair = TM.pairLine(TM.castOf(key));
    assert(after.includes('\n' + pair + '\n') && !after.includes('REACTION:') && after.replace('\n' + pair, '') === before, where + ' 자유 설계 칸 기질 한 줄(나머지 그대로)\n' + after); free++; continue; }
  if (!cut.reaction) { assert.equal(after, build(key, w, Object.assign({}, sc, { expr: cut.expr }), long), where + ' 반응 없는 컷(뒷모습)'); continue; }
  const sb = long ? block(after, 'SCENE') : after;
  assert.equal((sb.match(/^REACTION: .+\. Her face shape and features stay exactly as in the attached image\.$/mg) || []).length, 1, where + ' REACTION 줄 하나\n' + sb);
  assert(!/^GAZE: /m.test(sb) && !/^EXPRESSION: /m.test(sb) && !after.includes('\nTemperament: '), where + ' 시선 · 표정 줄(과 표정 꼬리)은 반응이 대신');
  assert(!/\{hand\}|\{other\}|\{held\}/.test(after), where + ' 손 자리');
  const R = TM.forScene(cut, key), Dd = TM.dropSides(R, sc, false, t.v2), sc2 = C2.repair(t, Object.assign({}, sc), g);
  for (const side of Dd.drop) assert(!sb.includes(side.toUpperCase() + ' HAND: '), where + ' 대신한 손 줄 ' + side);
  for (const side of ['right', 'left']) if (!Dd.drop.includes(side) && C2.hand(t, sc2[side]) && sc2.right !== sc2.left) assert(sb.includes(side.toUpperCase() + ' HAND: '), where + ' 남은 손 줄 ' + side);
  if (Dd.drop.length && !Dd.close) assert(/(Her (right|left) arm|Each arm) is one unbroken arm from shoulder to hand/.test(sb), where + ' 팔 한 줄');
  /* 덧붙이지 않는다 — 반응 줄을 빼면 손 · 시선 · 표정 줄이 빠진 옛 글과 같은 줄들 */
  const left = after.split('\n').filter(l => !/^REACTION: /.test(l));
  assert(left.every(l => before.split('\n').includes(l)), where + ' 반응 말고 새 줄이 없다');
  if (cut.reaction.sit === 'camera') { camN++; if (R.keepV) assert(/V sign[^.]*two fingers clearly up/.test(sb), where + ' 브이 그대로'); else ['right', 'left'].filter(k => TB.hands.v.includes(sc[k])).forEach(k => assert(sb.includes(k.toUpperCase() + ' HAND: '), where + ' 브이 손 줄 그대로(브이를 다시 짓지 않는 행)')); }
  assert(TM.fits(R.row, TM.cutTags(sc, { tree2, situation: TM.situationOf(sc, { tree2 }) })), where + ' 반응 행이 컷의 꼴과 맞다(' + R.row.id + ')');
  if (Dd.drop.length === 2) both++;
  tmN++;
}
assert(tmN >= 80 && camN >= 10 && free >= 10 && both >= 3, '기질 견본 — 반응 ' + tmN + ' · camera ' + camN + ' · 두 손 ' + both + ' · 자유 ' + free);

/* ── 세계컷(2026-12-03) — 새 인물(원소 세계컷은 늘 빈손): base 의 world.empty 행이 기본 자세에 쥐는 법 · 엷은 표정을 붙이고 기본 표정 줄을 뺀다(2026-12-04부터 턱 말 · 몸 자세는 그대로). 나머지 글자 그대로 ── */
let tmW = 0, wMax = 0, wFit = 0, wOver = 0;
const EXK = Object.keys(T.EXPRESSION_DETAIL)[0];
{ const WS = T.WORLD_SHORT, CHIN = 'her head level, chin neither raised nor tucked — ';
  assert(WS.composition.includes(CHIN) && T.OUTPUT.includes('{pose}') && T.POSE_DEFAULT && WS.pose, '세계컷 고정 줄(턱 · 기본 자세)');
  const tail = TB.lines.world.split('{en}')[1], SNs = Object.assign({}, S, { worldSections: false });
  TM.use({ table: TB, cast: {} });
  const names = ['mg', 'k', 'fe', 'fe-steel', 'fe-steel-sword', 'og', 'au', 'c-graphite'], before = {};
  for (const n of names) for (const w of P.worldsOf(D, n)) before[n + w] = [P.build(D, S, n, w, {}), P.build(D, SNs, n, w, {}), P.build(D, S, n, w, { _long: true }), P.worldFillTemplate(D, S, n, w, { style: S.default }), P.build(D, S, n, w, { shot: { pose: 'stride' } })];
  for (const [i, n] of names.entries()) {
    const base = TB.rows.filter(r => r.sit === 'world.empty')[i * 5 % 12].trait;
    TM.use({ cast: { [n]: { base, second: 'tidy' } } });
    const r = TM.worldFor(n, 'empty'), pose = TM.worldPose(r, 'empty', false, null, false, WS.pose), bare = pose.slice(0, pose.length - tail.length), pl = TM.worldPose(r, 'empty', false, null, false, T.POSE_DEFAULT).slice(0, -tail.length), Long = pl.charAt(0).toUpperCase() + pl.slice(1) + ';';
    assert(bare.startsWith(WS.pose + ', her open hand') && Long.startsWith('Standing, card-ready pose, her open hand'), n + ' 몸 자세는 기질 전 기본 자세 그대로(2026-12-04)');
    assert.equal(JSON.stringify(TM.worldFor(n, 'empty')), JSON.stringify(r), n + ' 세계컷 반응은 카드마다 늘 같다');
    assert.equal(r.row.trait, base, n + ' 세계컷은 base');
    assert(pose.endsWith(tail) && bare.includes(r.row.grip) && !/\{held\}/.test(bare) && bare.includes('her open hand'), n + ' 빈손 · 쥐는 법');
    for (const w of P.worldsOf(D, n)) {
      const [b0, b1, b2, b3, b4] = before[n + w], F = { _tform: 0 }, a = P.build(D, S, n, w, F), sh = P.build(D, SNs, n, w, F), lg = P.build(D, S, n, w, { _long: true }), id = n + ' ' + w + ' 세계컷 기질';
      assert(/^Expression: /m.test(b0) && / Expression: /.test(b1) && /^EXPRESSION: /m.test(b2), id + ' 기질 전에는 기본 표정 줄');
      assert(a.includes(CHIN) && !a.includes('Pose: ' + WS.pose + '.') && a.includes('\nPose: ' + bare + '.\n') && !/^Expression: /m.test(a), id + ' 칸 꼴 — 턱 줄 그대로 · 기본 자세에 쥐는 법 · 표정 · 표정 줄 대신\n' + a);
      assert.equal(a, b0.replace('Pose: ' + WS.pose + '.', 'Pose: ' + bare + '.').replace(/^Expression: .*\n/m, ''), id + ' 칸 꼴 나머지 글자 그대로');
      assert.equal(sh, b1.replace('Pose: ' + WS.pose + '.', 'Pose: ' + bare + '.').replace(/ Expression: [^\n]*/, ''), id + ' 짧은 판 나머지 글자 그대로');
      assert.equal(lg, b2.replace(T.POSE_DEFAULT, Long).replace(/^EXPRESSION: .*\n/m, ''), id + ' 긴 꼴 OUTPUT 자세 자리만 · 표정 줄 빠짐');
      for (const [SS, x, bx, cap] of [[S, a, b0, 1000], [SNs, sh, b1, 880]]) {   /* 상한 맞추기 — 기질 전에 안이면 기질 뒤에도 안 */
        const y = P.build(D, SS, n, w, {}), wc = t => t.split(/\s+/).length;
        if (wc(x) < cap || wc(bx) >= cap) assert.equal(y, x, id + ' 상한 안 — 통째 자세'); else { assert(wc(y) < cap, id + ' 상한 ' + cap + ' — ' + wc(y)); wFit++; } }
      assert(words(a) <= words(b0) + 15, id + ' 낱말 ' + words(a) + ' / ' + words(b0));
      wMax = Math.max(wMax, words(a) - words(b0));
      const g = P.worldFillTemplate(D, S, n, w, { style: S.default });   /* GPT 설계도 기질 자세(2026-12-03 사용자 「원소공방도? 이상한데 포즈가 다르던데」 — 다른 세 공방과 같이) */
      assert(g !== b3 && !g.includes('Pose: ' + WS.pose + '.') && /\nPose: standing/.test(g), id + ' — GPT 칸 채우기 틀에도 기질 자세');
      assert.equal(P.build(D, S, n, w, { shot: { pose: 'stride' } }), b4, id + ' — 고른 자세는 그대로');
      assert(/^Expression: /m.test(P.build(D, S, n, w, { shot: { expr: EXK } })), id + ' — 고른 표정은 그대로');
      TM.use({ cast: { '없는카드': { base, second: 'tidy' } } });
      assert.equal(P.build(D, S, n, w, {}), b0, n + ' 기질 없는 카드는 그대로');
      TM.use({ cast: { [n]: { base, second: 'tidy' } } });
      tmW++;
    }
  }
  /* 모든 카드 × 세계 — 실제 캐릭터 기질로 기질 전 상한 안이던 세계컷이 넘지 않는다(2026-12-03 — 처음 옮길 때 칸 꼴 열 장이 1000 을 넘었다) */
  /* 칸 꼴은 쓰는 화풍(은퇴 안 한 것) 모두 · 짧은 판은 기본 화풍. 긴 꼴은 칸 꼴 · 짧은 판의 재료(_long)라 홀로 나가지 않는다 */
  const wc = t => t.split(/\s+/).length, live = Object.keys(S.styles).filter(k => !S.styles[k].retired && P.worldSectionsOn(S, k));
  assert(live.length >= 5 && live.includes(S.default), '쓰는 화풍 — 칸 꼴 ' + live.join(' · '));
  for (const key of cards) for (const w of P.worldsOf(D, key)) for (const [SS, o, cap] of live.map(st => [S, { style: st }, P.worldCap(S, st)]).concat([[SNs, {}, 880]])) {
    TM.use({ cast: {} }); const was = wc(P.build(D, SS, key, w, o)); TM.use({ cast: CAST }); const now = wc(P.build(D, SS, key, w, o));
    assert(!(was < cap && now >= cap), key + ' ' + w + ' 기질이 상한 ' + cap + ' 을 넘긴다 ' + was + ' → ' + now); if (was >= cap) wOver++; }
  TM.use({ table: null, cast: null });
  assert.equal(P.build(D, S, 'mg', 'fantasy', {}), before.mgfantasy[0], '표가 없으면 그대로');
  TM.use({ table: TB, cast: CAST });
}
console.log(`PASS 기질: 표 ${TB.rows.length}행 · base ${B.length} · second ${SE.length} · 원소 카드 ${cards.length} · 일상 반응 ${tmN}(camera ${camN} · 두 손 ${both} · 자유 ${free}) · 가장 긴 것 ${most[0]}낱말(${most[1]}) / ${LIMIT} · 세계컷 ${tmW}(낱말 +${wMax}까지 · 짧은 자세 ${wFit}) · 새로 상한 넘는 세계컷 0(기질 전부터 넘던 것 ${wOver})`);
