/* 지시문 조립 — 모든 카드 × 사는 세계가 지어지고, 뼈대 줄이 다 있고, 현대 세계는 없다.
   Run: node tests/prompt-element.cjs */
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/prompt-element.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const P = ctx.window.AtelierPrompt, T = ctx.window.AtelierSpec;
const D = JSON.parse(fs.readFileSync('data/element-design.json', 'utf8')), SN = JSON.parse(fs.readFileSync('data/style.json', 'utf8'));
/* 영어 틀 검사는 옛 화풍 판으로(2026-11-04 기본이 구조판 semireal 이 됐다) — 구조판 검사는 파일 끝에서 SN 으로 */
/* 옛 꼴(긴 줄 지시문) 검사 — 짧은 판(2026-11-09)은 끈 사본으로. 짧은 판은 파일 끝에서 따로 본다 */
const LONG = (() => { const x = JSON.parse(JSON.stringify(SN)); x.worldShort = false; for (const st of Object.values(x.styles)) for (const v of st.versions) { v.casualShort = false; v.worldShort = false; } return x; })();
const S = Object.assign({}, LONG, { default: 'game_keyart' });

const worlds = D.vocab.worlds, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);   // vm 쪽 배열은 원형이 달라 deepEqual 이 못 견준다
assert(same(worlds, T.WORLDS.map(w => w.key)), '표의 세계와 설계표의 세계가 같다');
assert(!worlds.includes('modern') && !worlds.includes('now'), '현대 세계는 없다 — 일상컷이 맡는다');

const cards = P.cards(D);
assert(cards.length >= 40, '카드 수 ' + cards.length);
let n = 0, byTier = { root: 0, lord: 0, citizen: 0 };
for (const key of cards) {
  const c = P.card(D, key); assert(c, key + ' 를 못 읽는다'); byTier[c.tier]++;
  const ws = P.worldsOf(D, key); assert(ws.length >= 1, key + ' 는 사는 세계가 없다');
  if (c.tier !== 'citizen') assert(same(ws, worlds), key + ' 근본·가문주는 세 세계 다');
  for (const w of ws) {
    const t = P.build(D, S, key, w, {});
    assert(t.length > 900 && t.length < 5600, key + ' ' + w + ' 길이 ' + t.length);   // 외형 줄(나이·실루엣·얼굴·노출)이 더해져 길어졌다(2026-10-30) · 얼굴 설계 · 기본 표정(2026-11-01) · 화풍 v3 문장 · FACE 끝 한 마디(2026-11-02) · 5100 → 5400(2026-11-16 근본 스물넷 더(3) — 이트륨 스팀펑크 5177자, 글은 줄이지 않고 상한을 올린다) · 5400 → 5600(2026-12-14 — 12-07 세계컷 실루엣 서른여섯 · 2안 색 구성으로 이터븀 스팀펑크 5504자, 같은 방침)
    assert(t.startsWith('CONCEPT: '), key + ' ' + w + ' CONCEPT 첫 줄');
    assert(t.includes("except her element's own chemical symbol (" + c.element.symbol + ') and atomic number (' + c.element.number + ')') && !t.includes('no text, no lettering, no numbers'), key + ' ' + w + ' 기호 · 원자 번호만 허용(2026-10-31)');
    for (const line of ['ELEMENT TRAITS of ', 'AGE: ', 'SILHOUETTE: ', 'FACE — she must read as her own person', 'WORLD — ', 'STYLE: ', 'EXPOSURE (bold)', 'OUTPUT: ', 'BODY: ', 'ONE FIGURE ONLY', 'ANATOMY: ']) assert(t.includes(line), key + ' ' + w + ' 에 ' + line + ' 가 없다');
    /* 외형 줄은 설계표 look(나라 ← 가문) 의 어휘 — 가문이 덮어쓴 머리색이 실리고, 직접 고른 것은 없으니 IDENTITY 가 없다 */
    const dz = P.lookOf(c, w), silLine = t.split('\n').find(l => l.startsWith('SILHOUETTE: ')), faceLine = t.split('\n').find(l => l.startsWith('FACE'));
    assert(silLine.includes(T.VOCAB_EN.hair_color[dz.silhouette.hair_color]) && silLine.includes(T.VOCAB_EN.body[dz.silhouette.body] + ' build') && silLine.includes(T.VOCAB_EN.hair[dz.silhouette.hair]), key + ' ' + w + ' 실루엣 줄 ' + silLine);
    /* 화풍 판의 얼굴 낱말(v3 — 2026-11-02)이 있으면 그 글로 바뀌어 실린다 */
    const FW = (S.styles[S.default].versions.find(v => v.v === S.styles[S.default].current) || {}).face || {}, fw = (k, v) => FW[k + '.' + v];
    for (const k of Object.keys(T.FACE_PARAM)) assert(faceLine.includes(fw(k, dz.face[k]) || T.VOCAB_EN[k][dz.face[k]]), key + ' ' + w + ' 얼굴 줄에 ' + k);
    /* 얼굴 설계(2026-11-01 — 얼굴 느낌이 비슷하게 나왔다) — 나이감 · 인상 · 피부 · 눈 크기 · 눈꼬리 · 표식이 실리고, 기본 표정 · 앞머리도. 모두에게 같던 「soft full cheeks · soft smile」 은 없다 */
    const FD = T.FACE_DESIGN;
    assert(t.includes(FD.age[dz.face.age]) && faceLine.startsWith(FD.head.split(':')[0]) && faceLine.includes('first impression — ' + (fw('impression', dz.face.impression) || FD.impression[dz.face.impression])), key + ' ' + w + ' 나이감 · 인상');
    for (const k of ['skin_tone', 'eye_size', 'eye_tilt', 'mark']) assert(faceLine.includes(fw(k, dz.face[k]) || FD[k][dz.face[k]]), key + ' ' + w + ' 얼굴 줄에 ' + k);
    assert(t.includes(T.EXPR_HEAD + (((S.styles[S.default].versions.find(v => v.v === S.styles[S.default].current) || {}).expr || {})[dz.face.expr] || T.EXPRESSION_DETAIL[dz.face.expr]) + '.') && silLine.includes(' with ' + FD.bangs[dz.silhouette.bangs]), key + ' ' + w + ' 기본 표정 · 앞머리');
    assert(!t.includes('soft full cheeks') && !t.includes('controlled anime facial design'), key + ' ' + w + ' 얼굴을 하나로 만들던 말');
    assert(!t.includes('IDENTITY ('), key + ' ' + w + ' 고른 외형이 없으면 IDENTITY 가 없다');
    const order = ['HOUSE TRAITS', 'AGE: ', 'SILHOUETTE: ', 'FACE — ', 'WORLD — ', 'STYLE: ', 'EXPOSURE (', 'OUTPUT: '].map(x => t.indexOf(x)).filter(i => i >= 0);
    assert(same(order, order.slice().sort((a, b) => a - b)), key + ' ' + w + ' 외형 줄 차례');
    /* 과감 노출은 세계마다 — 판타지·스팀펑크는 제 문장(코르셋 없이), 메카는 메카 전용 문장(2026-11-11 — 전엔 공용 겉옷 문장). 세계 옷 뼈대가 서로 다르다(2026-10-30 — 둘이 같은 코르셋 옷으로 나왔다) */
    /* 주민은 물건이 먼저(2026-10-31) — 세계 옷 뼈대 대신 citizenTail · 주민 과감(옷 뼈대 말 없이) · 메카는 물건이 설계를 이끈다 */
    const cit = c.tier === 'citizen';
    if (cit && w !== 'mecha') assert(t.includes('COSTUME (citizen, ' + w + '): her object leads') && t.includes(P.chestCut(T.CITIZEN_EXPOSURE_BOLD, P.chestOf(c, w))) && !t.includes('pauldron') && !t.includes('high-necked blouse') && !/corset-like/.test(t), key + ' ' + w + ' 주민 옷·과감');
    else if (w === 'fantasy') assert(t.includes('between pauldron and bracer') && t.includes('COSTUME (fantasy)') && t.includes('No corset, no bustle') && !/corset-like/.test(t), key + ' 판타지 옷·과감');
    else if (w === 'steampunk') assert(t.includes('bare forearms, and bare legs above the boots or through a high slit where the silhouette allows') && !/riding trousers|muted palette|hazy gaslight/.test(t) && t.includes('COSTUME (steampunk)') && t.includes('an open-front stand-collar blouse') && !t.includes('high-necked blouse') && !/corset-like/.test(t), key + ' 스팀펑크 옷·과감');   /* 과감 노출이면 높은 깃 대신 앞트임 스탠드 깃(2026-12-15 지시문 검토 E001) */
    else assert(t.includes('her mecha frame is cut open by design in only these places') && !t.includes('her outer layer (coat, cloak, robe or armor)') && t.includes(T.CITIZEN_MECHA) === cit, key + ' 메카 과감은 메카 전용 문장(주민도 — 2026-11-11 감사 E6) · 주민은 물건이 설계를 이끈다');
    if (w !== 'mecha') assert(/LIGHT: .*unless TIME & WEATHER says otherwise/.test(t), key + ' ' + w + ' 기본 빛');
    assert(t.includes(c.element.en), key + ' 원소 이름');
    if (c.family) assert(t.includes('HOUSE TRAITS of ' + c.family.en), key + ' 가문 성질');
    if (c.tier === 'citizen') {
      assert(t.includes(c.citizen.object.en.trim()), key + ' 물건 설명');
      if (c.citizen.wear) assert(t.includes('WEARS it'), key + ' 입는 물건'); else assert(t.includes('does NOT hold'), key + ' 들지 않는다');
    }
    if (w === 'mecha') assert(t.includes('MECHA DESIGN:') && /solid armor/.test(t), key + ' 메카 설계 문장');
    else assert(!t.includes('MECHA DESIGN'), key + ' ' + w + ' 에 메카 문장');
    assert(!/[가-힣]/.test(t.replace(/\([^)]*\)/g, '')), key + ' ' + w + ' 지시문에 한국어(괄호 밖)');
    n++;
  }
  /* 파일 이름 — IMAGE_RULES 3절 */
  assert.equal(P.fileName(key, 'mecha', 'game_keyart'), key + '_mecha_game_keyart_f.webp');
  assert.equal(P.fileName(key, 'fantasy', 'game_keyart', 3), key + '_fantasy_game_keyart_f_casual3.webp');
}
assert(byTier.root >= 5 && byTier.lord >= 8 && byTier.citizen >= 20, JSON.stringify(byTier));

/* 외형 칸 — 직접 고른 항목이 설계 묶음을 이기고 IDENTITY 에 실린다 · 끄기 · 노출 · 나이 · 직접 입력 · 모르는 열쇠 버림 */
{
  const dz = P.lookOf(P.card(D, 'fe-rust'));
  assert.equal(dz.silhouette.hair_color, 'rust_orange'); assert.equal(dz.face.eye_color, 'grey_brown');   /* rust_amber → grey_brown(2026-12-02 눈 색 노란 계열 줄이기 — 그린 카드 1안 눈 색 칸만 풀어 다시 고름) */
  /* 가문주 · 주민은 근본을 따라가지 않고 제 물질 · 물건에서 떠오르는 외형(사용자 2026-11-01 「각자 그 물질이나 물건을 생각했을 때 떠오르는 이미지로」) —
     설계표에 적은 칸이 그대로 지시문 값이 된다. 체형은 글래머러스한 쪽이 많고(「hourglass, voluptuous 등 글래머러스한 몸매가 더 많았으면」) 한쪽으로 몰리지 않는다 */
  {
    const GLAM = ['curvy', 'hourglass', 'voluptuous', 'busty_slender', 'curvy_athletic', 'tall_curvy', 'strong_curvy', 'petite_curvy', 'pear_curvy', 'willowy_curvy', 'petite_voluptuous', 'lean_toned', 'athletic_hourglass', 'soft_plush', 'long_legged_curvy', 'muscular_curvy', 'wasp_waist', 'top_heavy_slim'], bodies = {};   /* 도구의 ALT_GLAM(tools/element-design.py)과 같은 목록 — 2026-12-21, 옛 다섯은 늘어난 체형(petite_curvy · pear_curvy …)을 못 셌다 */
    for (const g of GLAM) assert(T.VOCAB_EN.body[g], g + ' 체형이 어휘에 없다');
    for (const k of P.cards(D)) {
      const c = P.card(D, k); if (c.tier === 'root') continue;
      const own = c.tier === 'lord' ? c.family.look : c.citizen.look, l0 = P.lookOf(c);
      bodies[l0.silhouette.body] = (bodies[l0.silhouette.body] || 0) + 1;
      for (const [g, a] of [['silhouette', 'body'], ['silhouette', 'hair_color'], ['face', 'brows'], ['face', 'nose'], ['face', 'lips']]) assert.equal(l0[g][a], own[g][a], k + ' ' + a + ' 는 설계표 값');
      assert.equal(l0.face.eye_color, c.family.look.face.eye_color, k + ' 눈 색은 가문(핏줄)');
      const ws = P.worldsOf(D, k), sig = l => [l.silhouette.hair, l.face.face_shape, l.face.eyes].join('/');
      for (const w of ws) {
        if ((own.pick || {})[w] === 2) continue;   /* 2안을 고른 주민(2026-12 — 유리 물병)은 2안 값이 나온다 — 여기서는 1안만 견준다 */
        const l = P.lookOf(c, w), ow = own.worlds[w];
        assert.equal(sig(l), [ow.silhouette.hair, ow.face.face_shape, ow.face.eyes].join('/'), k + ' ' + w + ' 머리 · 얼굴형 · 눈은 설계표의 그 세계 값');
        if (w === 'steampunk') assert.notEqual(l.silhouette.hair, 'updo_bun', k + ' 스팀펑크 올림머리');
      }
      assert.equal(new Set(ws.map(w => sig(P.lookOf(c, w)))).size, ws.length, k + ' 세계끼리 다른 사람');
    }
    const most = Math.max(...Object.values(bodies)), all = Object.values(bodies).reduce((x, y) => x + y, 0), glam = GLAM.reduce((x, g) => x + (bodies[g] || 0), 0);
    assert(glam > all / 2 && most <= all * 0.3 && Object.keys(bodies).length >= 6, '체형 ' + JSON.stringify(bodies));
    assert.notEqual(P.lookOf(P.card(D, 'fe-steel')).silhouette.body, P.lookOf(P.card(D, 'fe')).silhouette.body, '가문주 체형이 근본과 다르다');
  }
  /* 설계표에 안 적은 칸만 대비로 돌린다 — 가문주는 근본과, 주민은 가문주 · 근본과 다르게 */
  {
    const D2 = JSON.parse(JSON.stringify(D)), fe = D2.nations.find(n => n.key === 'fe'), rust = fe.families.find(f => f.key === 'rust'), armor = rust.citizens.find(c => c.key === 'armor');
    rust.look = { face: { eye_color: rust.look.face.eye_color }, silhouette: { hair_color: rust.look.silhouette.hair_color } }; armor.look = { silhouette: { hair_color: armor.look.silhouette.hair_color } };
    for (const w of worlds) {
      const r = P.lookOf(P.card(D2, 'fe'), w), l = P.lookOf(P.card(D2, 'fe-rust'), w), c = P.lookOf(P.card(D2, 'fe-rust-armor'), w);
      for (const [g, a] of [['silhouette', 'body'], ['silhouette', 'hair'], ['face', 'face_shape'], ['face', 'eyes'], ['face', 'brows'], ['face', 'nose'], ['face', 'lips']]) {
        assert.notEqual(l[g][a], r[g][a], 'fe-rust ' + w + ' ' + a + ' 대비 돌림이 근본과 같다');
        assert(c[g][a] !== l[g][a] && c[g][a] !== r[g][a], 'fe-rust-armor ' + w + ' ' + a + ' 대비 돌림');
      }
      if (w === 'steampunk') assert(l.silhouette.hair !== 'updo_bun' && c.silhouette.hair !== 'updo_bun', '스팀펑크 대비 돌림에 올림머리 없음');
    }
  }
  assert(same(P.lookOf(P.card(D, 'fe-rust-armor'), 'mecha'), P.lookOf(P.card(D, 'fe-rust-armor'), 'mecha')), '같은 값이 늘 같다');
  /* 세계마다 다른 사람 — 나라마다 세 세계의 (머리·얼굴형·눈) 이 서로 다르고, 색·체형은 같다. 가문의 세계 값이 나라의 세계 값을 이긴다 */
  for (const n of D.nations) {
    const sig = w => { const l = P.lookOf(P.card(D, n.key), w); return [l.silhouette.hair, l.face.face_shape, l.face.eyes].join('/'); };
    assert.equal(new Set(worlds.map(sig)).size, 3, n.key + ' 세 세계가 다른 사람 ' + worlds.map(sig));
    /* 색 · 체형 공통은 1안끼리 — 고른 안(look.pick)이 2안인 세계는 2안 색 · 체형을 쓴다(2026-11-29 우리 2안 · 세계마다 고름) */
    const col = w => { const l = P.lookFor(D, n.key, w, 1); return [l.silhouette.hair_color, l.face.eye_color, l.silhouette.body].join('/'); };
    assert.equal(new Set(worlds.map(col)).size, 1, n.key + ' 1안 색·체형은 공통 ' + worlds.map(col));
  }
  const steelW = P.card(D, 'fe-steel').family.look.worlds;
  assert.equal(P.lookOf(P.card(D, 'fe-steel'), 'fantasy').silhouette.hair, steelW.fantasy.silhouette.hair); assert.equal(P.lookOf(P.card(D, 'fe-steel'), 'mecha').silhouette.hair, steelW.mecha.silhouette.hair);
  assert(P.build(D, S, 'fe', 'steampunk', {}).includes(T.VOCAB_EN.hair.updo_bun) && !P.build(D, S, 'fe', 'steampunk', {}).includes(T.VOCAB_EN.hair.braids), '지시문이 그 세계의 머리');
  assert.equal(P.record(D, S, 'fe-steel', 'fantasy', {}).design.silhouette.hair, steelW.fantasy.silhouette.hair, '기록의 design 은 그 세계 값');
  const t1 = P.build(D, S, 'fe-rust', 'fantasy', { look: { params: { 'hair color': 'silver', 'eye shape': 'sharp', 'apparent age': '30s', 'body type': '__custom__', 'body type_custom': 'wiry and tall', zzz: 'x' } } });
  const sil1 = t1.split('\n').find(l => l.startsWith('SILHOUETTE: ')), face1 = t1.split('\n').find(l => l.startsWith('FACE'));
  const dzF = P.lookOf(P.card(D, 'fe-rust'), 'fantasy');
  assert(!sil1.includes('rust-orange hair') && !sil1.includes(' build') && sil1.includes(T.VOCAB_EN.hair[dzF.silhouette.hair]), '머리색·체형을 고르면 실루엣에서 빠진다 ' + sil1);
  assert(!face1.includes(T.VOCAB_EN.eyes[dzF.face.eyes]) && face1.includes(T.VOCAB_EN.face_shape[dzF.face.face_shape]), '눈을 고르면 얼굴 줄에서 빠진다 ' + face1);
  assert(t1.includes('AGE: a woman in her thirties'), '나이');
  assert(t1.includes('IDENTITY (chosen details override the automatic look)\nhair color: silver') && t1.includes('eye shape: sharp — ') && t1.includes('body type: wiry and tall') && t1.includes('body scope: ') && !t1.includes('zzz') && !t1.includes('apparent age:'), 'IDENTITY 목록 ' + t1.split('IDENTITY')[1]);
  const t2 = P.build(D, S, 'fe-rust', 'mecha', { look: { faceDesignOn: false, silhouetteOn: false, exposure: '' } });
  assert(!/^SILHOUETTE: /m.test(t2) && !t2.includes('FACE') && !t2.includes('EXPOSURE') && !t2.includes('EXPRESSION: ') && t2.includes('AGE: in her twenties'), '끄면 빠진다(얼굴 설계 · 기본 표정도), 노출 비우면 안 싣는다');
  assert(P.build(D, S, 'fe', 'mecha', { look: { exposure: 'low' } }).includes('EXPOSURE (low): a mostly covered version of the costume WORLD describes'), '노출 적게');
  assert(P.build(D, S, 'fe', 'mecha', { look: { exposure: 'nope' } }).includes('EXPOSURE (bold)'), '모르는 노출은 기본');
  const nl = P.normLook({ params: { 'hair color': 'silver', bogus: 'x', 'hair color_custom': '' }, exposure: 'moderate', faceDesignOn: false });
  assert(same(nl, { params: { 'hair color': 'silver' }, faceDesignOn: false, silhouetteOn: true, exposure: 'moderate' }), '외형 칸 바로잡기 ' + JSON.stringify(nl));
  const rec = P.record(D, S, 'fe-rust', 'fantasy', { look: { params: { 'hair color': 'silver' } } });
  assert.equal(rec.look.params['hair color'], 'silver'); assert.equal(rec.design.silhouette.hair_color, 'rust_orange'); assert.equal(rec.look.exposure, 'bold', '기록에 외형 칸과 설계 look');
}
/* 장면·시간대·자세·표정(opts.shot) — 설계표 scenes(나라마다 세계마다 둘 이상), 비우면 세계 글의 장소·카드 자세, 모르는 열쇠는 비운다 */
{
  for (const n of D.nations) for (const w of worlds) assert(P.scenesOf(P.card(D, n.key), w).length >= 2, n.key + ' ' + w + ' 장면 변주');
  assert(same(P.scenesOf(P.card(D, 'fe-steel-sword'), 'mecha'), P.scenesOf(P.card(D, 'fe'), 'mecha')), '가문이 세계 글을 안 덮어썼으면 나라의 장면');
  const base = P.build(D, S, 'fe', 'fantasy', {});
  assert(base.includes(T.POSE_DEFAULT) && !base.includes('SETTING (this card)') && !base.includes('TIME & WEATHER: ') && base.includes('EXPRESSION: ' + T.EXPRESSION_DETAIL[P.lookOf(P.card(D, 'fe')).face.expr] + '.'), '비우면 카드 자세, 장면·시간대 줄 없음, 표정은 설계표 기본 표정(2026-11-01)');
  const sc = P.scenesOf(P.card(D, 'fe'), 'fantasy')[1], shot = { scene: sc.key, time: 'night', pose: 'stride', expr: 'confident', zzz: 1 };
  const t3 = P.build(D, S, 'fe', 'fantasy', { shot });
  assert(t3.includes('SETTING (this card): ' + sc.en + '.') && t3.includes(T.WORLD_TIMES.find(r => r.key === 'night').en) && t3.includes(T.WORLD_POSES.find(r => r.key === 'stride').en) && !t3.includes(T.POSE_DEFAULT) && t3.includes('EXPRESSION: ' + T.EXPRESSION_DETAIL.confident + '.'), '장면·시간대·자세·표정 줄 ' + t3.slice(-900));
  const order3 = ['WORLD — ', 'SETTING (this card)', 'TIME & WEATHER: ', 'STYLE: ', 'OUTPUT: ', 'EXPRESSION: ', 'BODY: '].map(x => t3.indexOf(x)); assert(same(order3, order3.slice().sort((a, b) => a - b)), '줄 차례 ' + order3);
  assert(same(P.normShot(D, 'fe', 'mecha', shot), { scene: '', time: 'night', pose: 'stride', expr: 'confident', frame: '' }), '다른 세계의 장면 열쇠는 비운다');
  assert(same(P.normShot(D, 'fe', 'fantasy', { scene: 'nope', time: 'x', pose: 'y', expr: 'z', frame: 'nope' }), { scene: '', time: '', pose: '', expr: '', frame: '' }), '모르는 열쇠는 비운다');
  assert.equal(P.record(D, S, 'fe', 'fantasy', { shot }).shot.scene, sc.key, '기록에 shot');
}
/* 덧붙임이 실린다 · 기록 꼴 */
const t = P.build(D, S, 'fe-steel-sword', 'fantasy', { notes: { scene: 'a windy ridge', outfit: 'red sash', custom: 'low angle' } });
assert(t.includes('SCENE NOTE: a windy ridge') && t.includes('OUTFIT NOTE: red sash') && t.includes('EXTRA: low angle'));
const r = P.record(D, S, 'og', 'steampunk', {});
assert.equal(r.atelier, 'element'); assert.equal(r.tier, 'root'); assert.equal(r.file, 'og_steampunk_' + S.default + '_f.webp'); assert.equal(r.styleVersion, S.styles[S.default].current); assert.equal(r.prompt, P.build(D, S, 'og', 'steampunk', {}));
/* 같은 물질 다른 나라 — 수소의 물과 산소의 물은 다른 지시문 */
assert.notEqual(P.build(D, S, 'h-water', 'fantasy', {}), P.build(D, S, 'o-water', 'fantasy', {}));
/* 없는 열쇠·없는 세계 */
assert.equal(P.card(D, 'xx'), null); assert.equal(P.card(D, 'fe-nope'), null); assert.equal(P.card(D, 'fe-steel-sword-x'), null);
assert.equal(P.build(D, S, 'fe', 'modern', {}), '');
/* 화풍 v3(2026-11-02 「원소 공방 화풍이 2d 식으로 나오는 경우가」) — 문장이 바뀌고, 귀여운 얼굴 낱말은 v3 에서만 바꿔 적는다. v2 로 돌리면 옛 지시문 그대로.
   v4d(2026-11-03 「지금은 3d 쪽 실사로 많이 치우친 것 같아」) — 기록 판(2026-11-04 기본은 v2 로 되돌림). 선은 아주 가늘게 눈 · 눈썹 · 입술에만, 형태는 칠, 에어브러시 · 3D 렌더 · 반실사 아님. v3 얼굴 고침은 남기고 실사 쪽 낱말 둘을 바꾼다 */
{
  const GK = S.styles.game_keyart, ver = k => GK.versions.find(v => v.v === k), v3 = ver('v3'), v2 = ver('v2'), v4d = ver('v4d');
  const at = k => { const X = JSON.parse(JSON.stringify(S)); X.styles.game_keyart.current = k; return X; }, S3 = at('v3'), S2 = at('v2');
  assert(v3.text.includes('Not flat cel-shaded 2D anime') && !v3.text.includes('clean linework') && !v3.text.includes('cel-to-soft'), 'v3 문장');
  const t3 = P.build(D, S3, 'o-blood-cell', 'mecha', { style: 'game_keyart' }), f3 = t3.split('\n').find(l => l.startsWith('FACE'));
  assert(t3.includes('STYLE: ' + v3.text) && f3.includes(v3.face['impression.cute']) && f3.includes(v3.face['eye_size.large']) && f3.includes(v3.face['nose.small_button']) && f3.includes(v3.face['mark.blush']), '적혈구 v3 얼굴 낱말 ' + f3);
  assert(!f3.includes('a cute, bright-eyed sweetness') && !f3.includes('rosy flushed cheeks'), '옛 낱말은 빠진다');
  const t2 = P.build(D, S2, 'o-blood-cell', 'mecha', { style: 'game_keyart' });
  assert(t2.includes('STYLE: ' + v2.text) && t2.includes('a cute, bright-eyed sweetness') && t2.includes('a small button nose with a rounded tip') && t2.includes('rosy flushed cheeks'), 'v2 는 옛 지시문 그대로');
  /* v3b — 놀람을 낮추고 FACE 끝에 한 마디(같은 날 「2번은 넣어주고」) */
  const m3 = P.build(D, S3, 'o-fire-match', 'mecha', { style: 'game_keyart' });
  assert(m3.includes(v3.expr.surprised) && !m3.includes('mouth open in a small round shape') && m3.split('\n').find(l => l.startsWith('FACE')).includes(v3.face_tail), '성냥 v3 놀람 · FACE 끝');
  assert(P.build(D, S2, 'o-fire-match', 'mecha', { style: 'game_keyart' }).includes('lightly raised brows, lips slightly parted'), 'v2 놀람은 공통 표정 표(core v1, 2026-11-11 — 전엔 원소 옛 글 「mouth open in a small round shape」)');
  const c3 = P.build(D, S3, 'na', 'fantasy', { style: 'game_keyart' });
  assert(c3.includes(v3.face['eyes.round_large']) && !c3.includes('large round eyes'), '나트륨 둥근 큰 눈');
  /* v2 — 기본 판(2026-11-04 「v2 로 바꿔줘」 — v3 · v4d 가 세션 · API 어디서도 v2 만큼 맞지 않았다) */
  assert.equal(GK.current, 'v2');
  assert(v2.readopted && v2.readopted.startsWith('2026-11-04'), 'v2 로 되돌린 까닭');
  const h2 = P.build(D, S, 'he', 'fantasy', { style: 'game_keyart' });
  assert(h2.includes('STYLE: ' + v2.text) && !h2.includes(v4d.text), '헬륨 기본 = v2 문장');
  /* v4d — 기록 판(돌려 보면 그 판의 지시문) */
  const S4 = at('v4d');
  assert(v4d.text.includes('very fine, thin linework') && v4d.text.includes('not airbrushed') && v4d.text.includes('without outlines') && v4d.text.includes('not semi-realistic') && !v4d.text.includes('volumetric'), 'v4d 문장');
  const h = P.build(D, S4, 'he', 'fantasy', { style: 'game_keyart' }), fh = h.split('\n').find(l => l.startsWith('FACE'));
  assert(h.includes('STYLE: ' + v4d.text) && !h.includes('realistically proportioned') && !h.includes('glossy nude lips') && fh.includes(v4d.face_tail) && !v4d.face_tail.includes('semi-realistic'), '헬륨 v4d ' + fh);
  const m4 = P.build(D, S4, 'o-fire-match', 'mecha', { style: 'game_keyart' }), b4 = P.build(D, S4, 'o-blood-cell', 'mecha', { style: 'game_keyart' });
  assert(m4.includes(v4d.expr.surprised) && b4.includes(v4d.face['impression.cute']) && !b4.includes('rosy flushed cheeks'), 'v3 얼굴 고침은 v4d 에도');
}
console.log('PASS 지시문: 카드 ' + cards.length + ' · 지시문 ' + n + ' · 근본 ' + byTier.root + ' 가문주 ' + byTier.lord + ' 주민 ' + byTier.citizen + ' · 뼈대 줄 · 외형(나이·실루엣·얼굴·노출 — 설계표 look, 직접 고른 것이 이김, IDENTITY) · 장면·시간대·자세·표정 · 입는 물건 · 메카 설계 · 덧붙임 · 기록 · 파일 이름');

/* ══ 일상컷(트리 버전2) ══ 공용 모듈·표는 이 저장소 것을 먼저, 아직 없으면 game-atelier 것으로(알림을 찍는다) */
const GAME = '../game-atelier/';
const pick = f => fs.existsSync(f) ? f : GAME + f;
const borrowed = ['lib/casual-tree.js', 'lib/casual-tree-v2.js', 'data/casual-tree.json', 'data/casual-tree-v2.json'].filter(f => !fs.existsSync(f));
if (borrowed.length) console.log('  (알림) 아직 없어 game-atelier 것을 빌렸다: ' + borrowed.join(', '));
for (const f of ['lib/casual-tree.js', 'lib/casual-tree-v2.js']) vm.runInContext(fs.readFileSync(pick(f), 'utf8'), ctx);
const C2 = ctx.window.AtelierCasualTreeV2, C1 = ctx.window.AtelierCasualTree;
const tree = JSON.parse(fs.readFileSync(pick('data/casual-tree.json'), 'utf8')), tree2 = JSON.parse(fs.readFileSync(pick('data/casual-tree-v2.json'), 'utf8'));
const ownTables = !borrowed.includes('data/casual-tree.json');
/* 참고 그림의 세계 — 근본·가문주는 판타지로, 주민(검)은 메카로. 일상컷은 그 세계 그림의 그 사람(사용자 2026-10-30) */
const t2 = C2.make(tree2, tree), opts = { world: 'fantasy', tree, tree2 }, CL = T.CASUAL, cur = S.styles[S.default].versions.find(v => v.v === S.styles[S.default].current);
const words = s => (String(s).match(/\S+/g) || []).length;
const eras = tree.eras.map(e => e.key);
if (ownTables) assert(same(eras, ['now', 'site', 'nation', 'fantasy']), '원소 트리의 시대 넷 ' + eras);
/* 시대마다 그 시대에 나오는 장소 하나 — 표에서 읽는다(열쇠를 박지 않는다) */
const placeOf = era => (tree.places.find(p => p.eras.includes(era) && !C1.screens(tree, p.key)) || tree.places.find(p => p.eras.includes(era))).key;
const famOf = era => tree.eras.find(e => e.key === era).outfits[0];
const base = era => ({ treeV: 2, era, place: placeOf(era), ofam: famOf(era) });
/* 지시문 공통 검사 — 뼈대 줄, 고정값, 첨부 그림(그 세계 그림) 말, 한국어 없음(괄호 밖), 게임 말 없음(화풍 문장은 뺀다 — 「game key art」) */
const GAME_WORDS = /\b(game|games|gaming|arcade|game console|games console)\b/i;   // 「console of dials」(제어실)은 게임 말이 아니다
const WORLD_EN = { fantasy: 'Fantasy', steampunk: 'Steampunk', mecha: 'Mecha' };
/* 카드가 안 사는 세계면(물병은 판타지에 없다) 사는 첫 세계를 참고 그림으로 */
const wOf = key => P.worldsOf(D, key).includes(opts.world) ? opts.world : P.worldsOf(D, key)[0], optsFor = key => ({ ...opts, world: wOf(key) });
const checkCasual = (key, sc, txt, label, world) => {
  const c = P.card(D, key), scene = (txt.split('SCENE (chosen):\n')[1] || '').split('\n\n')[0], wk = world || wOf(key);
  assert(txt.startsWith('INPUT: the attached image is the approved character — her ' + WORLD_EN[wk] + ' card; keep her.'), label + ' 첨부 그림은 그 세계 그림');
  assert(txt.includes('CHARACTER: the same woman as the attached image — ') && txt.includes('Keep her face, eye and hair colors'), label + ' 첨부의 그 여자');
  assert(txt.includes('WARDROBE: change her clothes completely. From the attached image take only her face, hair and body') && txt.includes('ANGLE: the attached image fixes who she is'), label + ' 옷·각도 줄이 첨부를 말한다');
  assert(!/natural human's/.test(txt), label + ' 피부·머리·눈은 첨부 그대로');
  /* 일상컷 얼굴 · 화풍은 첨부 그림에 맡긴다(2026-11-03) — 판의 casual 문장 · 나이 줄 대신 「첨부 그림 그대로」 · FACE 줄, 표정은 얼굴 안에서만 */
  assert(txt.includes("STYLE: keep the attached image's rendering exactly") && !txt.includes(cur.casual) && !txt.includes('STYLE: ' + cur.text), label + ' 화풍은 첨부 그림 그대로');
  assert(txt.includes('FACE: exactly the face of the attached image') && !txt.includes(CL.age) && !txt.includes('soft full cheeks') && !txt.includes('soft smile'), label + ' 얼굴은 첨부 그림 그대로');
  assert(!/EXPRESSION: /.test(txt) || /EXPRESSION: [^\n]*Show it mildly, only with her brows, eyelids and mouth corners/.test(txt), label + ' 표정은 얼굴 안에서만');
  assert(txt.includes('FRAME: a vertical 2:3 (1024×1536) image.'), label + ' FRAME 2:3');
  assert(/overall_intensity: strong — /.test(txt) && /skin_exposure: bold — /.test(txt), label + ' 고정값 두 축');
  /* 그 원소의 기호 · 원자 번호만 읽혀도 된다(사용자 2026-10-31) — ONE MAIN FIGURE 줄이 그 둘을 채워 싣는다 */
  const fig = CL.figure.replace('{symbol}', c.element.symbol).replace('{number}', c.element.number);
  assert(fig.includes('(' + c.element.symbol + ') and atomic number (' + c.element.number + ')') && !/No text, no lettering, no numbers/.test(txt), label + ' 기호 · 원자 번호만 허용');
  const figC = CL.figureCompanion && CL.figureCompanion.replace('{symbol}', c.element.symbol).replace('{number}', c.element.number);   /* 동물 동반 장소(말 타기 · 돌봄 — creatureKind companion)는 한 사람 + 동물 줄(2026-11-25 랜덤 표본이 처음 걸렸다) */
  assert(txt.includes(fig) || (figC && txt.includes(figC)), label + ' 에 ONE MAIN FIGURE 줄(또는 동물 동반 줄)이 없다');
  for (const line of [CL.output, CL.angle, CL.body, CL.hands, 'SCENE (chosen):\n']) assert(txt.includes(line), label + ' 에 ' + line.slice(0, 20) + ' 가 없다');
  assert(scene.includes('POSTURE: ') && scene.includes('COMPOSITION: ') && /^(RIGHT|LEFT|BOTH) HANDS?: /m.test(scene) || !(sc.right || sc.left), label + ' 자세·구도·손 줄');
  assert(txt.includes(c.element.en), label + ' 나라 이름 ' + c.element.en);
  if (c.tier === 'citizen') assert(txt.includes(c.citizen.object.en.trim()) && txt.includes('a citizen of the ' + c.element.en + ' Nation'), label + ' 주민의 물건');
  if (c.tier === 'lord') assert(txt.includes('the personification of ' + c.family.en + ', of the ' + c.element.en + ' Nation'), label + ' 가문주');
  if (c.tier === 'root') assert(txt.includes('the personification of ' + c.element.en + ' (' + c.element.symbol + ')'), label + ' 근본');
  assert(!/[가-힣]/.test(txt.replace(/\([^)]*\)/g, '')), label + ' 한국어(괄호 밖)');
  const noStyle = txt.split('\n\n').filter(l => !l.startsWith('STYLE: ')).join('\n\n');
  /* 게임하는 자리 · 동작(오락실 · PC방 · e스포츠 · 보드게임 카페 2026-11-23, 게임기 · PC 게임 2026-11-25 사용자 「아 게임기나 pc로 게임하는 장면도」)은 게임 말이 장면 글이다 */
  const gameScene = /arcade|pc_bang|esports|boardgame/.test(sc.place || '') || /^(handheld_|pad_play|pc_)/.test(sc.use || '');
  if ((ownTables || !sc.random) && !gameScene) assert(!GAME_WORDS.test(noStyle), label + ' 게임 말 — ' + (noStyle.match(GAME_WORDS) || [])[0]);
  assert(words(txt) <= 1450, label + ' 길이 ' + words(txt) + ' 낱말');   /* … → 1400(2026-11-26 — 배경 인물을 같은 장면 안에 · 동물 금지 풀기) → 1450(같은 날 세계 장면 — 장소 · 순간 글) · 1200 → 1250(2026-11-07 — 일상컷 얼굴 길이 문장이 더해졌다) → 1300(2026-11-15 체형 FIGURE 줄 — 글은 줄이지 않고 상한을 올린다) → 1350(2026-11-25 — 동물 동반 장소 1310, 뒷모습 · 돌아보기 줄) */
  const close = T.CLOSE_FRAMES.includes(sc.frame);
  assert.equal(txt.includes('CROP: '), close, label + ' 가까운 컷만 CROP');
  assert.equal(txt.includes(CL.anatomyClose), close, label + ' 가까운 컷 몸 줄');
};

/* 1. 다 고른 장면 — 카드 다섯 × 시대 넷 */
const CARDS = ['fe', 'fe-steel', 'fe-steel-sword', 'h-water-bottle', 'og'];
const full = { posture: 'stand', support: 'none', frame: 'waist_up', body: 'front_3q', head: 'with_body', camera: 'eye', right: 'hip', left: 'natural', gaze: 'camera', expr: 'soft_smile',
  scene: 'late afternoon, warm light', custom: 'a thin iron ring on a chain', axes: { overall_intensity: 'strong', skin_exposure: 'bold' }, aspect: '2:3' };
let nc = 0; const eraLines = {};
for (const key of CARDS) for (const era of eras) {
  const sc = { ...base(era), ...full }, txt = P.buildCasual(D, S, key, sc, optsFor(key));
  checkCasual(key, sc, txt, key + ' ' + era);
  assert(txt.includes('GAZE: ') && txt.includes('EXPRESSION: ') && !/EXPRESSION: .*gaze/.test(txt), key + ' ' + era + ' 시선·표정(시선 말 없음)');
  assert(txt.includes('RIGHT HAND: ') && txt.includes('LEFT HAND: '), key + ' ' + era + ' 두 손 줄');
  assert(txt.includes('Scene note: late afternoon') && txt.includes('Note: a thin iron ring'), key + ' ' + era + ' 덧붙임');
  const eraLine = txt.split('\n\n').find(l => /^(ERA|SETTING|WORLD): /.test(l)); assert(eraLine, key + ' ' + era + ' 시대 줄');
  eraLines[era] = eraLine; nc++;
}
assert.equal(new Set(Object.values(eraLines)).size, eras.length, '시대마다 시대 줄이 다르다');
/* 일상컷 얼굴 길이(2026-11-07 「원소공방에는 일상컷 근거리때 얼굴길이 줄이는게 없나?」 → 「응 적용해줘」) — 영어 틀 · kv 판 일상컷은 FACE 줄에 짧은 중안부 · 하관 길이 두 문장(삼국지와 같이), 구조판은 faceLock 이 따로 */
for (const st of Object.keys(LONG.styles)) {
  const txt = P.buildCasual(D, LONG, 'og', { ...base('now'), ...full, frame: 'face_close' }, { ...optsFor('og'), style: st });
  assert(/jaw length and face length-to-width ratio/.test(txt), st + ' 일상컷 하관 길이 문장');
  if (!P.structVer(LONG, st)) assert(/the same short midface \(eyes to mouth\)/.test(txt), st + ' 일상컷 짧은 중안부 문장');
}
if (ownTables) {
  const fe = era => P.buildCasual(D, S, 'fe', { ...base(era), ...full }, opts);
  assert(fe('now').includes('ERA: the present-day real world'), '지금 현실');
  assert(fe('site').includes('SETTING: a real present-day place where Iron (Fe) is actually made, worked or used'), '쓰임의 현장');
  assert(fe('nation').includes('WORLD: this scene happens inside her own kingdom, the Iron Nation') && fe('nation').includes(D.nations.find(x => x.key === 'fe').worlds.fantasy.en.trim()), '나라 안 — 참고 그림(판타지)의 세계 글');
  const feM = P.buildCasual(D, S, 'fe', { ...base('nation'), ...full }, { ...opts, world: 'mecha' });
  assert(feM.includes(D.nations.find(x => x.key === 'fe').worlds.mecha.en.trim()) && !feM.includes(D.nations.find(x => x.key === 'fe').worlds.fantasy.en.trim()), '나라 안 — 참고 그림이 메카면 메카 세계 글');
  /* 손에 드는 그 원소의 물건 — 근본·가문주는 설계표 hold.en, 주민은 object.en. 소품 동작 sig_hold 가 PROP 줄에 그 물건을 싣는다 */
  assert.equal(P.holdOf(P.card(D, 'fe')), D.nations.find(x => x.key === 'fe').hold.en.trim()); assert.equal(P.holdOf(P.card(D, 'fe-rust')), 'a flake of rust-orange iron on a leather cord'); assert.equal(P.holdOf(P.card(D, 'fe-steel-sword')), P.card(D, 'fe-steel-sword').citizen.object.en.trim());
  for (const key of ['fe', 'fe-rust', 'h-water-bottle']) {
    const sig = { ...base(wOf(key) && eras[0]), posture: 'stand', support: 'none', frame: 'waist_up', body: 'front_3q', head: 'with_body', camera: 'eye', right: 'prop', left: 'natural', use: 'sig_hold', gaze: 'camera' };
    const st = P.buildCasual(D, S, key, sig, optsFor(key));
    assert(st.includes('PROP: with her own right hand she ' + C2.propAction('holds {prop} at chest height', P.holdOf(P.card(D, key))) + '; it is all she holds.'),   /* 소품 글의 꾸밈( — · 쉼표 뒤)은 문장 끝으로(2026-12-15 검토 C433) */ key + ' 손에 드는 물건 ' + (st.split('PROP: ')[1] || '').slice(0, 120));
    assert(C2.useFits(t2, sig, C2.use(t2, 'sig_hold'), 1, { key, signature: [P.holdOf(P.card(D, key))], signature_hold: [0] }), key + ' 트리가 그 물건 동작을 허락한다');
  }
  assert(!C2.useFits(t2, { ...base(eras[0]), posture: 'stand', frame: 'waist_up', right: 'prop', left: 'natural' }, C2.use(t2, 'sig_hold'), 1, { key: 'x', signature: [], signature_hold: [] }), '물건이 없는 카드는 못 든다');
  /* 시간대 · 머리 변화 — 비우면 없고, 고르면 SCENE 에 */
  const th = P.buildCasual(D, S, 'fe', { ...base(eras[0]), ...full, time: 'neon', hair: 'tied' }, opts);
  assert(th.includes('Time of day: ' + CL.times.find(r => r.key === 'neon').en + '.') && th.includes('Hair: ' + CL.hairs.find(r => r.key === 'tied').en + '.'), '시간대·머리 줄');
  assert(!fe('now').includes('Time of day: ') && !fe('now').includes('Hair: '), '비우면 없다');
  assert(th.includes("her hair may be worn differently only as SCENE's Hair line says"), 'CHARACTER 가 머리 변화를 허락한다');
  assert(fe('fantasy').includes(CL.era.fantasy), '무대·환상');
}
/* 게임 코스프레 컷(2026-11-15 — 일상컷 필수 셋째) — 짧은 판 · 긴 꼴 · 구조판. Outfit 줄은 목록 글(주인공 하나 fixed · 1회차 assigned · 옛 계획의 1회차 pick 「…」 · 2회차 again), 게임 · 캐릭터 이름이 들어가고(이 갈래만의 예외),
   옷 색 · 데니어 · 상황은 얹지 않으며, 「원소가 옷에」 줄 대신 코스튬 줄, 체형 줄은 그대로. 원래 실패하던 랜덤 검사(fe-steel-sword) 앞에 둔다 */
if (ownTables) {
  const COSD = JSON.parse(fs.readFileSync('data/game-cosplay.json', 'utf8')), CP = CL.cosplay, fam = tree.outfits.find(o => o.cosplay);
  /* 재단 열하나 → 스물넷 + 성인 판 gc_<재단>_adult(2026-12-01 코스프레 — 애니 · 만화 번갈아 · 재단 스물넷 · 성인 판, 자세한 것은 tests/casual-cosplay.cjs) */
  /* 재단 → 실제 의상 후보(2026-12-07 — ../game-atelier/docs/COSPLAY_OUTFITS.md): 옛 재단 옷 gc_<재단> · 성인 판은 옛 기록용(legacy — 원작 그대로 gc_faithful 만 새 선택),
     새 선택은 의상 후보 옷 gc_<재단>__<옷> — 목록 cuts[].outfits 와 하나하나 같고 옷의 outfit 스냅샷 열쇠 = 옷 열쇠 */
  const isOut = it => /__/.test(it.key), famBase = fam ? fam.items.filter(it => !/_adult$/.test(it.key) && !isOut(it)) : [], famAdult = fam ? fam.items.filter(it => /_adult$/.test(it.key)) : [], famOut = fam ? fam.items.filter(isOut) : [];
  const listOut = COSD.cuts.filter(c => !c.legacy).flatMap(c => (c.outfits || []).map(o => ({ cut: c.key, key: o.key })));
  assert(fam && fam.key === 'game_cosplay' && famBase.length === COSD.cuts.length && famBase.every((it, i) => it.cut === COSD.cuts[i].key && it.key === 'gc_' + it.cut && !!it.legacy === (it.cut !== 'faithful'))
    && famAdult.length && famAdult.every(it => it.key === 'gc_' + it.cut + '_adult' && it.legacy && COSD.cuts.some(c => c.key === it.cut && c.en_adult))
    && fam.items.length === famBase.length + famAdult.length + famOut.length
    && same(famOut.map(it => it.cut + ' ' + it.key), listOut.map(o => o.cut + ' ' + o.key)) && famOut.every(it => it.key.startsWith('gc_' + it.cut + '__') && !it.legacy && it.outfit && it.outfit.key === it.key),
    '트리의 게임 코스프레 옷 = 목록의 재단 스물넷(옛 기록용) + 성인 판(옛 기록용) + 활성 재단의 의상 후보 gc_<재단>__<옷>');
  assert(same(tree.eras.filter(e => e.outfits.includes('game_cosplay')).map(e => e.key), ['now', 'fantasy']), '코스프레 시대는 지금 현실 · 무대·환상만(나라 안 · 현장 없음)');
  assert(tree.places.find(p => p.key === 'arcade_hall').outfits.includes('game_cosplay') && tree.costume_required.outfit === 'game_cosplay' && tree.costume_required.not_frames.includes('face_close'), '오락실 · 얼굴 클로즈업 안 씀');
  const cs = { treeV: 2, era: 'now', place: 'stage_convention', ofam: 'game_cosplay', item: 'gc_bikini', posture: 'stand', support: 'none', frame: 'full_body', body: 'front_3q', head: 'with_body', camera: 'eye', right: 'hip', left: 'natural', gaze: 'camera', expr: 'soft_smile',
    color: 'vivid', denier: 'd40', situ: 'wet', axes: { overall_intensity: 'strong', skin_exposure: 'bold' }, aspect: '2:3' };
  const zelda = COSD.games.find(g => g.key === 'legend_of_zelda'), lol = COSD.games.find(g => g.key === 'league_of_legends'), bik = COSD.cuts.find(c => c.key === 'bikini');
  const oc = { ...optsFor('fe'), cosplay: COSD };
  const fixed = P.buildCasual(D, SN, 'fe', { ...cs, cosplay: { game: 'legend_of_zelda', character: 'Link', cut: 'bikini', round: 1 } }, oc);
  const pick = P.buildCasual(D, SN, 'fe', { ...cs, cosplay: { game: 'league_of_legends', character: '', cut: 'bikini', round: 1, used: ['Ahri', 'Jinx'] } }, oc);
  const pick0 = P.buildCasual(D, SN, 'fe', { ...cs, cosplay: { game: 'league_of_legends', character: '', cut: 'bikini', round: 1, used: [] } }, oc);
  const again = P.buildCasual(D, SN, 'fe', { ...cs, cosplay: { game: 'league_of_legends', character: 'Ahri', cut: 'bikini', round: 2 } }, oc);
  const assigned = P.buildCasual(D, SN, 'fe', { ...cs, cosplay: { game: 'league_of_legends', character: 'Jinx', cut: 'bikini', round: 1 } }, oc);   /* 계획기가 정한 1회차(2026-11-16) */
  const ol = t => (t.match(/^Outfit: .*$/m) || [''])[0];
  assert(ol(fixed).startsWith('Outfit: ' + COSD.text.fixed.replace('{character}', 'Link').replace('{game}', zelda.en).replace('{outfit}', zelda.outfit).replace('{cut}', bik.en) + ', '), '주인공 하나 — fixed ' + ol(fixed));
  assert(ol(pick).startsWith('Outfit: … (a daring adult cosplay of one character of your choice from League of Legends — not any of these already used: Ahri, Jinx;') && ol(pick).includes(bik.en), '1회차 — pick 「…」 · 쓴 캐릭터');
  assert(ol(pick0).includes('already used: ' + COSD.text.none + ';'), '1회차 — 쓴 캐릭터가 없으면 none');
  assert(ol(assigned).startsWith('Outfit: ' + COSD.text.assigned.replace('{character}', 'Jinx').replace('{game}', lol.en).replace('{cut}', bik.en) + ', ') && !assigned.includes('of your choice'), '1회차 — 계획기가 정한 캐릭터(assigned) ' + ol(assigned));
  assert(ol(again).startsWith('Outfit: a daring adult cosplay of Ahri from League of Legends — the costume\'s recognisable colours and parts, ' + bik.en + ', '), '2회차 — again');
  /* 의상 후보(2026-12-07) — 옷 gc_<재단>__<옷> + cosplay.outfit 스냅샷이면 「… cosplay of X from Y, reinterpreted as <옷>; retain …」(variant), 캐릭터를 안 정한 옛 1회차는 pick 의 재단 자리에 「cut as <옷>」.
     옛 재단 옷(gc_bikini — 위)은 옛 글 그대로 */
  const swO = COSD.cuts.find(c => c.key === 'swim').outfits[0], vs = { ...cs, item: swO.key };
  const vfix = P.buildCasual(D, SN, 'fe', { ...vs, cosplay: { game: 'legend_of_zelda', character: 'Link', cut: 'swim', round: 1, outfit: swO } }, oc);
  const vasg = P.buildCasual(D, SN, 'fe', { ...vs, cosplay: { game: 'league_of_legends', character: 'Jinx', cut: 'swim', round: 1, outfit: swO } }, oc);
  const vpick = P.buildCasual(D, SN, 'fe', { ...vs, cosplay: { game: 'league_of_legends', character: '', cut: 'swim', round: 1, used: ['Ahri'], outfit: swO } }, oc);
  assert(swO.key.startsWith('gc_swim__') && ol(vfix).startsWith('Outfit: ' + COSD.text.variant.replace('{character}', 'Link').replace('{game}', zelda.en).replace('{outfit}', swO.en)) && !vfix.includes(zelda.outfit), '의상 후보 — fixed 도 variant(원작 옷 글 안 붙임) ' + ol(vfix));
  assert(ol(vasg).startsWith('Outfit: a daring adult cosplay of Jinx from League of Legends, reinterpreted as ' + swO.en + '; retain '), '의상 후보 — assigned ' + ol(vasg));
  assert(ol(vpick).startsWith('Outfit: … (a daring adult cosplay of one character of your choice from League of Legends — not any of these already used: Ahri;') && ol(vpick).includes('cut as ' + swO.en), '의상 후보 — 옛 1회차 pick ' + ol(vpick));
  for (const [lb, t] of [['fixed', fixed], ['pick', pick], ['assigned', assigned], ['again', again], ['variant', vfix], ['variant assigned', vasg]]) {
    assert(!/reads clearly at first glance|-denier yarn|; right now — /.test(ol(t)), lb + ' 옷 색 · 데니어 · 상황 없음');
    assert(t.includes('\n\n' + CP.short + '\n\n') && !t.includes(CL.short.headwear) && !t.includes('always shows in one small detail'), lb + ' 코스튬 줄 · 원소 옷 줄 없음');
    assert(/\n\nFigure: /.test(t) && ol(t).includes(CL.short.body), lb + ' 체형 · 몸 줄 그대로');
    assert(words(t) <= 1300, lb + ' 길이 ' + words(t));
  }
  /* 긴 꼴 — OUTPUT · WARDROBE · CHARACTER 끝 · DESIGN */
  const lng = P.buildCasual(D, S, 'fe', { ...cs, cosplay: { game: 'legend_of_zelda', character: 'Link', cut: 'bikini', round: 1 } }, oc);
  assert(lng.includes(CP.output) && lng.includes(CP.wardrobe) && lng.includes(CP.element) && !lng.includes(CL.output) && !lng.includes('Her element shows ONLY') && !lng.includes('DESIGN (accessory hints only)') && lng.includes('Link from The Legend of Zelda'), '긴 꼴 코스튬 줄');
  assert(words(lng) <= 1300, '긴 꼴 길이 ' + words(lng));
  /* 구조판 — 장신구 칸 */
  const sv = P.buildCasual(D, SN, 'fe', { ...cs, cosplay: { game: 'legend_of_zelda', character: 'Link', cut: 'bikini', round: 1 } }, { ...oc, style: 'mmorpg2d' });
  assert(sv.includes(CP.accessory) && sv.includes('Link from The Legend of Zelda'), '구조판 코스튬');
  /* 목록 없이 · 코스프레가 아닌 옷엔 아무 일 없음 */
  assert(ol(P.buildCasual(D, SN, 'fe', { ...cs }, optsFor('fe'))).startsWith('Outfit: ' + fam.items.find(i => i.cut === 'bikini').en), '목록 없으면 트리 옷 글');
  const plain = P.buildCasual(D, SN, 'fe', { ...cs, ofam: 'everyday', item: '', cosplay: { game: 'legend_of_zelda' } }, oc);
  assert(!plain.includes('Zelda') && plain.includes(CL.short.headwear), '코스프레가 아닌 옷엔 코스프레 글 없음');
  /* 기록 — 장면에 cosplay 가 남는다 */
  const rec = P.casualRecord(D, SN, 'fe', { ...cs, cosplay: { game: 'league_of_legends', character: '', cut: 'bikini', round: 1, used: [] } }, { ...oc, style: SN.default, tree, tree2 }, 3);
  assert(rec.scene.cosplay && rec.scene.cosplay.game === 'league_of_legends' && rec.scene.item === 'gc_bikini' && rec.prompt.includes('League of Legends'), '기록 장면의 cosplay');
  nc += 8;
  console.log('PASS 게임 코스프레 지시문: fixed · 1회차 assigned · 옛 1회차 pick(쓴 캐릭터 · none) · 2회차 again · 옷 색 · 데니어 · 상황 없음 · 코스튬 줄 · 체형 줄 · 긴 꼴 · 구조판 · 기록');
}
/* 2. 트리의 랜덤 장면 — 카드마다 몇 번(정해진 난수) */
let seed = 7; const rnd = () => { seed = (seed * 48271) % 2147483647; return (seed - 1) / 2147483646; };
for (const key of CARDS) for (let i = 0; i < 6; i++) {
  /* 그 카드의 현장(land) · 들 것을 넘긴다 — 계획기와 같다(2026-11-18 — 카드 없이 뽑으면 일반 현장에 맞는 자세가 그 카드 현장엔 안 맞아 조립이 「서기 · 손 없음」 으로 고쳤다) */
  const gc = P.casualCard(P.card(D, key), tree2, P.casualWorld(D, key, optsFor(key).world));
  let sc; do sc = C2.random(t2, { treeV: 2 }, gc, rnd); while (sc.ofam === 'game_cosplay');   /* 게임 코스프레 컷은 위 1절의 코스프레 검사가 본다 */
  const txt = P.buildCasual(D, S, key, sc, optsFor(key));
  checkCasual(key, { ...sc, random: true }, txt, key + ' 랜덤 ' + i + ' ' + JSON.stringify([sc.era, sc.place, sc.frame]));
  if (sc.gaze) assert(txt.includes('GAZE: '), key + ' 랜덤 시선');
  nc++;
}
/* 3. 해방한 장면 — 거실에서 등을 벽에(장소에 벽 받침이 없어도 unlocked 면 그대로) · 뒤돌아보기 · 두 손 소품 · 가까운 컷 · 얼굴 숨김 */
const livingLike = tree.places.find(p => p.eras.includes(eras[0]) && !(tree2.places[p.key] || []).includes('wall')) || tree.places[0];
const unl = { ...base(eras[0]), place: livingLike.key, posture: 'lean_wall', support: 'back_wall', frame: 'three_quarter', body: 'front_3q', head: 'with_body', camera: 'eye', right: 'natural', left: 'natural', unlocked: ['posture', 'support'] };
const ut = P.buildCasual(D, S, 'fe-steel-sword', unl, opts);
checkCasual('fe-steel-sword', unl, ut, '해방');
assert(ut.includes('SUPPORT: her back rests against the wall.') && ut.includes('POSTURE: '), '해방한 자세·받침이 그대로 실린다');
const back = { ...base(eras[0]), posture: 'stand', support: 'none', frame: 'full_body', body: 'back', head: 'over_shoulder', camera: 'eye', right: 'natural', left: 'natural', gaze: 'camera', expr: 'calm', unlocked: ['body', 'head'] };
const bt = P.buildCasual(D, S, 'og', back, opts);
assert(bt.includes(CL.lookBack) && bt.includes('EXPRESSION: '), '뒤돌아보기 줄 · 얼굴이 보여 표정도');
const hidden = P.buildCasual(D, S, 'og', { ...back, head: 'with_body', gaze: 'horizon' }, opts);
assert(!hidden.includes(CL.lookBack) && !hidden.includes('EXPRESSION: '), '등만 돌리면 돌아보기 줄도 표정도 없다');
const faceClose = P.buildCasual(D, S, 'fe', { ...base(eras[0]), posture: 'stand', support: 'none', frame: 'face_close', body: 'front', head: 'with_body', camera: 'eye', right: 'cheek', left: 'out', gaze: 'camera', axes: { skin_exposure: 'bold' } }, opts);
assert(faceClose.includes('CROP: ' + T.CROP_EDGE.face_close) && faceClose.includes(CL.wardrobeClose) && faceClose.includes(T.CLOSE_AXIS_GUIDES.skin_exposure.bold) && !faceClose.includes('7.5 heads'), '클로즈업 — CROP · 옷 줄 · 노출 풀이 · 몸 줄');
/* 두 손 소품 — 손 줄은 「is in PROP」, PROP 줄 하나 */
const cupUse = tree2.prop_uses.find(u => u.hands === 'both' && !tree2.props.find(p => p.key === u.prop).signature);
const propPlace = tree.places.find(p => p.eras.includes(eras[0]) && C2.useFits(t2, { treeV: 2, era: eras[0], place: p.key, posture: cupUse.postures[0], frame: cupUse.frames[cupUse.frames.length - 1], right: 'prop', left: 'prop' }, cupUse, 2, null));
if (propPlace) {
  const pt = P.buildCasual(D, S, 'fe-steel', { ...base(eras[0]), place: propPlace.key, posture: cupUse.postures[0], support: 'none', frame: cupUse.frames[cupUse.frames.length - 1], body: 'front_3q', head: 'with_body', camera: 'eye', right: 'prop', left: 'prop', use: cupUse.key, unlocked: ['support'] }, opts);
  assert(/^RIGHT HAND: her own right hand is in PROP( — one unbroken arm from shoulder to hand[^\n]*)?\.$/m.test(pt) && /^LEFT HAND: her own left hand is in PROP( — one unbroken arm from shoulder to hand[^\n]*)?\.$/m.test(pt) && pt.includes('PROP: with both hands she '), '두 손 소품 ' + cupUse.key);   /* 2026-11-25 — 일하는 팔은 한 줄로(armText) 말이 붙는다 */
}
/* 표정 — 시선 말 떼기 */
assert.equal(P.exprNoGaze('one mouth corner lifted higher than the other, lips closed, gaze slightly to the side'), 'one mouth corner lifted higher than the other, lips closed');   /* 옛 글로 시선 떼기를 본다 — 표정 표는 core v1(2026-11-11, 시선 말 없음) */
assert.equal(P.exprNoGaze('level brow, direct unhurried gaze, chin slightly raised, mouth closed and composed'), 'level brow, unhurried eyes, chin slightly raised, mouth closed and composed');
assert.equal(P.exprNoGaze(T.EXPRESSION_DETAIL.half_smile), T.EXPRESSION_DETAIL.half_smile, 'core 표정 글은 시선 말이 없어 그대로');
/* 고정값 — 비우거나 AUTO 면 strong · bold · 2:3, 손으로 고른 값은 그대로 */
assert(same(P.casualFixed({}), { axes: { overall_intensity: 'strong', skin_exposure: 'bold' }, aspect: '2:3' }), '빈 장면은 고정값');
assert(same(P.casualFixed({ axes: { skin_exposure: 'moderate', overall_intensity: 'AUTO' }, aspect: '3:2' }), { axes: { skin_exposure: 'moderate', overall_intensity: 'strong' }, aspect: '3:2' }), '고른 값은 그대로, AUTO 만 고정값');
assert(P.buildCasual(D, S, 'fe', { ...base(eras[0]), ...full, aspect: '1:1' }, opts).includes('FRAME: a square 1:1 (1024×1024) image.'), '화면비를 고르면 그 FRAME');
/* 세계마다 — 세 세계의 일상컷은 INPUT 만 다르고(첨부가 그 세계 그림), 주민은 사는 세계만 */
for (const wk of ['steampunk', 'mecha']) checkCasual('fe', { ...base(eras[0]), ...full }, P.buildCasual(D, S, 'fe', { ...base(eras[0]), ...full }, { ...opts, world: wk }), 'fe ' + wk, wk);
assert.equal(P.casualWorld(D, 'fe', 'mecha'), 'mecha'); assert.equal(P.casualWorld(D, 'fe', 'modern'), ''); assert.equal(P.casualWorld(D, 'fe', ''), '');
const sword = P.card(D, 'fe-steel-sword'), swordOut = D.vocab.worlds.find(w => !sword.citizen.worlds.includes(w));
if (swordOut) assert.equal(P.buildCasual(D, S, 'fe-steel-sword', { ...base(eras[0]), ...full }, { ...opts, world: swordOut }), '', '주민이 안 사는 세계의 그림은 참고 그림이 될 수 없다');
assert.equal(P.buildCasual(D, S, 'fe', { ...base(eras[0]), ...full }, { tree, tree2 }), '', '참고 그림의 세계가 없으면 지시문이 없다');
/* 파일 이름 · 기록 — 세계를 탄다, ref 는 참고 그림 */
assert.equal(P.casualFile('fe-steel-sword', 'mecha', 'game_keyart', 2), 'fe-steel-sword_mecha_game_keyart_f_casual2.webp');
const cr = P.casualRecord(D, S, 'og', { ...base(eras[0]), ...full }, { ...opts, world: 'mecha' }, 3);
assert.equal(cr.atelier, 'element'); assert.equal(cr.slot, 'casual3'); assert.equal(cr.treeV, 2); assert.equal(cr.tier, 'root'); assert.equal(cr.world, 'mecha');
assert.equal(cr.file, 'og_mecha_' + S.default + '_f_casual3.webp'); assert.equal(cr.ref, 'og_mecha_' + S.default + '_f.webp');
assert.equal(cr.scene.treeV, 2); assert.equal(cr.scene.aspect, '2:3'); assert.equal(cr.scene.axes.overall_intensity, 'strong'); assert.equal(cr.prompt, P.buildCasual(D, S, 'og', { ...base(eras[0]), ...full }, { ...opts, world: 'mecha' }));
const cr0 = P.casualRecord(D, S, 'og', { ...base(eras[0]), ...full }, { tree, tree2 }, 1); assert.equal(cr0.world, ''); assert.equal(cr0.file, ''); assert.equal(cr0.ref, ''); assert.equal(cr0.prompt, '');
/* 없는 카드 · 표 없음 */
assert.equal(P.buildCasual(D, S, 'xx', { ...base(eras[0]) }, opts), '');
assert.throws(() => P.buildCasual(D, S, 'fe', { ...base(eras[0]) }, { tree, world: 'fantasy' }), /Casual tree v2/);
/* 표 파일은 함수가 없고, 조립기는 표정 표를 다 가진다 */
assert(same(Object.keys(T.EXPRESSION_DETAIL).sort(), T.EXPRESSION_OPTIONS.map(o => o[0]).filter(Boolean).sort()), '표정 선택지와 풀이가 같다');
console.log('PASS 일상컷: 지시문 ' + nc + ' · 카드 ' + CARDS.length + ' × 시대 ' + eras.length + ' · 참고 그림 = 세계 그림(세 세계·안 사는 세계 거름·나라 안은 그 세계) · 손에 드는 물건 · 시간대·머리 · 랜덤 · 해방 · 돌아보기 · 클로즈업 · 두 손 소품 · 고정값 · 파일 이름 · 기록(world·ref)' + (ownTables ? ' · 원소 표' : ' · (game 표를 빌림)'));

const SNS = Object.assign({}, SN, { default: 'mmorpg2d' });   /* 구조판 검사 — 기본이 짧은 판 mmorpg_cg(2026-11-09)가 돼서 구조판 열쇠를 바로 준다 */
/* ══ 구조판(2026-11-04 — 기본 화풍 semireal) ══ 공통 적용 규칙 → [일상컷 규칙] → 1절 → 2~4절 칸. 칸 값: 기본 → 카드의 손글(struct) → 직접 고른 것 */
{
  const SV = P.structVer(SNS, SNS.default), ST = T.STRUCT;
  assert(SV && SV.rules.startsWith('공통 적용 규칙:') && SV.section1.startsWith('1.작화 스타일') && SV.casual_rule, '기본 화풍이 구조판');
  assert.equal(P.structVer(S, 'game_keyart'), null, '옛 화풍은 구조판이 아니다');
  /* 검사기(tools/element-design.py)의 칸 이름이 표와 같다 */
  const py = JSON.parse(require('node:child_process').execFileSync('python3', ['-c', 'import importlib,json,sys;sys.path.insert(0,"tools");m=importlib.import_module("element-design");print(json.dumps(m.STRUCT_FIELDS,ensure_ascii=False))']).toString());
  const noHead = l => l.filter(x => !ST.heading.includes(x));
  assert(same(py['2'], noHead(ST.s2)) && same(py['3'], ST.s3) && same(py['4'], ST.s4) && same(py.c2, noHead(ST.s2)), '검사기 칸 이름 = 표 STRUCT');
  const rowsIn = (txt, title, names) => { const part = txt.split(title)[1] || ''; let at = -1; for (const nm of names) { const re = ST.heading.includes(nm) ? '\n' + nm + ':\n' : '\n' + nm + ': ['; const i = part.indexOf(re); if (i <= at) return nm; at = i; } return ''; };
  const fieldOf = (txt, name) => { const m = txt.match(new RegExp('^' + name.replace(/[/·]/g, '.') + ': \\[(.*)\\]$', 'm')); return m ? m[1] : null; };
  let ns = 0;
  for (const key of cards) for (const w of P.worldsOf(D, key)) {
    const c = P.card(D, key), t = P.build(D, SNS, key, w, {}), lab = key + ' ' + w;
    assert(t.startsWith(SV.rules + '\n\n' + SV.section1 + '\n\n' + SV.sections[0]), lab + ' 머리 — 공통 규칙 · 1절 · 2절');
    assert(!t.includes('일상컷 규칙:'), lab + ' 세계 그림엔 일상컷 규칙이 없다');
    for (const [i, names] of [[0, ST.s2], [1, ST.s3], [2, ST.s4]]) assert.equal(rowsIn(t, SV.sections[i], names), '', lab + ' ' + SV.sections[i] + ' 칸 차례');
    assert(!/: \[\s*\]/.test(t), lab + ' 빈 칸');
    assert(!/\b(CONCEPT|STYLE|OUTPUT|ONE FIGURE ONLY|ANATOMY|WORLD|SCENE|PROP|CROP|GAZE|COMPOSITION)\b/.test(t.split(SV.sections[0])[1]), lab + ' 옛 영어 머리말이 칸에 남았다');
    const e = c.element;
    assert(fieldOf(t, '배경').includes('글자는 "' + e.symbol + '"와 "' + e.number + '" 말고는 쓰지 않는다'), lab + ' 글자 규칙');
    const own = (((c.citizen || c.family || c.nation).struct || {})[w]) || {};
    for (const s of ['2', '3', '4']) for (const [k, v] of Object.entries(own[s] || {})) assert.equal(fieldOf(t, k), v, lab + ' 손글 칸 ' + k);
    if (!Object.keys(own).length) {
      const dz = P.lookOf(c, w);   /* 얼굴형 칸 끝에 광대(2026-11-29 core v9 — 있을 때만) */
      assert(fieldOf(t, '얼굴형') === [ST.ko.face_shape[dz.face.face_shape], dz.face.cheeks && ST.ko.cheeks[dz.face.cheeks]].filter(Boolean).join(', ') && fieldOf(t, '헤어스타일').startsWith(ST.ko.hair[dz.silhouette.hair]) && fieldOf(t, '머리색') === ST.ko.hair_color[dz.silhouette.hair_color] && fieldOf(t, '눈색') === ST.ko.eye_color[dz.face.eye_color], lab + ' 설계 외형(한글)');
      assert(!/[A-Za-z]/.test(['성별·나이대', '얼굴형', '눈 형태', '눈색', '코', '입술', '피부색', '머리색', '헤어스타일', '전체 골격·비례'].map(k => fieldOf(t, k)).join(' ').replace(/\([^)]*\)/g, '')), lab + ' 2절은 한글(괄호 밖)');
      if (ST.body[dz.silhouette.body]) assert(fieldOf(t, '전체 실루엣') === ST.body[dz.silhouette.body][7] && fieldOf(t, '전체 골격·비례').startsWith(ST.body[dz.silhouette.body][0]), lab + ' 체형 여덟 칸');
      assert(fieldOf(t, '장비·소품').startsWith('없음'), lab + ' 세계 그림은 손에 든 것이 없다');
      if (w === 'mecha') assert(fieldOf(t, '상의').includes(String((c.family && c.family.worlds && c.family.worlds.mecha && c.family.worlds.mecha.design) || c.nation.worlds.mecha.design).replace(/\.$/, '').slice(0, 40)), lab + ' 메카 설계');
    }
    ns++;
  }
  /* 체형 표 — 체형 열쇠마다 여덟 칸, 근육 과장 없음 */
  assert(same(Object.keys(ST.body).sort(), Object.keys(T.VOCAB_EN.body).sort()) && Object.values(ST.body).every(r => r.length === ST.bodyKeys.length), '체형 표가 어휘와 같다');
  assert(!Object.values(ST.body).flat().some(s => /근육 결|탄탄/.test(s)), '체형 표에 「근육 결 · 탄탄」 이 없다(규소에서 보디빌더로 넘쳤다)');
  /* 받침 — 원자 번호 뒤 을/를 */
  /* 손글 칸이 없는 카드(그 나라 첫 가문주)의 기본 액세서리 글 — 근본은 손글 칸이 쥔다(2026-11-04) */
  const lordOf = nk => { const n = D.nations.find(x => x.key === nk); return n.families && n.families.length ? nk + '-' + n.families[0].key : null; };
  for (const [nk, num, p] of [['fe', 26, '을'], ['h', 1, '을'], ['au', 79, '를'], ['cu', 29, '를'], ['c', 6, '을']]) { const k = lordOf(nk); if (k) assert(fieldOf(P.build(D, SNS, k, 'fantasy', {}), '액세서리').includes('"' + num + '"' + p), k + ' ' + num + p); }
  /* 손글 칸이 있는 카드(규소)에서도 직접 고른 외형 · 자세 · 시간대 · 장소 · 덧붙임이 이긴다 */
  const sc0 = P.scenesOf(P.card(D, 'si'), 'fantasy')[0];
  const ch = P.build(D, SNS, 'si', 'fantasy', { look: { params: { 'hair color': '__custom__', 'hair color_custom': 'jet black hair', 'eye size': 'large' }, exposure: 'low' },
    shot: { pose: 'stride', time: 'night', scene: sc0.key, expr: 'confident' }, notes: { scene: 'a windy ridge', outfit: 'red sash', custom: 'low angle' } });
  assert.equal(fieldOf(ch, '머리색'), 'hair color: jet black hair', '고른 머리색이 손글 칸을 이긴다');
  assert(fieldOf(ch, '눈 형태').startsWith('eye size: large') && fieldOf(ch, '눈 형태').includes(D.nations.find(n => n.key === 'si').struct.fantasy['2']['눈 형태']), '더하는 외형은 앞에 붙는다');
  assert(fieldOf(ch, '액션') === ST.ko.pose.stride && fieldOf(ch, '손동작') === ST.fixed.handsPose && fieldOf(ch, '광원') === ST.ko.time.night && fieldOf(ch, '표정') === ST.ko.expr.confident, '자세 · 시간대 · 표정(한글)');
  assert(fieldOf(ch, '배경').includes('이번 장소: ' + sc0.ko) && fieldOf(ch, '배경').includes('장면 메모: a windy ridge') && fieldOf(ch, '부가 요소').startsWith('red sash') && fieldOf(ch, '덧붙임') === 'low angle', '장소 · 덧붙임');
  assert(fieldOf(ch, '철학').includes('노출(고른 것): ' + T.EXPOSURE.low.replace(/^EXPOSURE \(low\): /, '').replace('the costume WORLD describes', 'the costume in 상의')), '기본이 아닌 노출은 손글 철학 뒤에');
  /* 기록 · 파일 이름은 기본 화풍 열쇠 */
  const r2 = P.record(D, SNS, 'si', 'mecha', {}); assert.equal(r2.file, 'si_mecha_' + SNS.default + '_f.webp'); assert.equal(r2.prompt, P.build(D, SNS, 'si', 'mecha', {}));
  /* 일상컷 구조판 — 일상컷 규칙이 붙고, 2절은 첨부 그림 그대로(카드의 c2 가 덮어쓴다), 장면 줄이 칸에 나뉜다 */
  let nc2 = 0; const optsN = key => ({ ...optsFor(key), style: SNS.default });
  for (const key of CARDS.concat(['he', 'si'])) for (const era of eras) {
    const scene = { ...base(era), ...full }, txt = P.buildCasual(D, SNS, key, scene, optsN(key)), lab = 'casual ' + key + ' ' + era;
    if (!txt) continue;
    /* 일상컷만 — 일상컷 규칙 끝에 얼굴 고정 문장, 1절 NEGATIVE 줄 끝에 금지 낱말(2026-11-06) */
    const negLine = SV.section1.split('\n').filter(l => l.startsWith('02 NEGATIVE - ')).pop();
    assert(negLine && txt.startsWith(SV.rules + '\n\n일상컷 규칙: ' + SV.casual_rule + ' ' + ST.casual.faceLock + '\n\n' + SV.section1.replace(negLine, negLine + ', ' + ST.casual.negative)), lab + ' 머리 · 얼굴 고정');
    assert(!P.build(D, SNS, key === 'he' || key === 'si' ? key : 'he', 'fantasy', {}).includes(ST.casual.negative), lab + ' 세계 그림엔 안 싣는다');
    for (const [i, names] of [[0, ST.s2], [1, ST.s3], [2, ST.s4]]) assert.equal(rowsIn(txt, SV.sections[i], names), '', lab + ' 칸 차례 ' + i);
    assert(!/: \[\s*\]/.test(txt) && !/\.\./.test(txt), lab + ' 빈 칸 · 마침표 둘');
    assert(!/\b(INPUT|CHARACTER|STYLE|OUTPUT|WARDROBE|SCENE|PROP|CROP|GAZE|COMPOSITION|WORLD)\b/.test(txt.split(SV.sections[0])[1]), lab + ' 옛 영어 머리말');
    assert.equal(fieldOf(txt, '얼굴형'), ST.casual.same, lab + ' 얼굴은 첨부 그림 그대로');
    assert(fieldOf(txt, '표정').endsWith(ST.casual.exprTail.replace(/^ — /, '')) || fieldOf(txt, '표정').endsWith(ST.casual.exprTail.trim()), lab + ' 표정 꼬리');
    nc2++;
  }
  const hf = P.buildCasual(D, SNS, 'he', { ...base(eras[0]), ...full }, { ...optsN('he'), world: 'fantasy' });
  assert.equal(fieldOf(hf, '얼굴 크기'), D.nations.find(n => n.key === 'he').struct.fantasy.c2['얼굴 크기'], '헬륨 판타지 일상컷 — 얼굴 길이 줄(c2)');
  assert.equal(fieldOf(P.buildCasual(D, SNS, 'he', { ...base(eras[0]), ...full }, { ...optsN('he'), world: 'mecha' }), '얼굴 크기'), ST.casual.same, 'c2 는 그 세계만');
  const hh = P.buildCasual(D, SNS, 'fe', { ...base(eras[0]), ...full, hair: 'tied' }, optsN('fe'));
  assert(fieldOf(hh, '헤어스타일').includes(ST.ko.chair.tied), '머리를 바꾸는 장면이면 그 줄(한글)');
  /* 한글 낱말 표 — 외형 · 얼굴 설계 · 표정 · 자세 · 시간대 열쇠가 다 있고, 괄호 밖은 한글 */
  const need = { face_shape: T.VOCAB_EN.face_shape, eyes: T.VOCAB_EN.eyes, brows: T.VOCAB_EN.brows, nose: T.VOCAB_EN.nose, lips: T.VOCAB_EN.lips, eye_color: T.VOCAB_EN.eye_color, hair_color: T.VOCAB_EN.hair_color, hair: T.VOCAB_EN.hair,
    bangs: T.FACE_DESIGN.bangs, impression: T.FACE_DESIGN.impression, skin_tone: T.FACE_DESIGN.skin_tone, eye_size: T.FACE_DESIGN.eye_size, eye_tilt: T.FACE_DESIGN.eye_tilt, mark: T.FACE_DESIGN.mark, age: T.FACE_DESIGN.age, cheeks: T.FACE_DESIGN.cheeks, eye_spacing: T.FACE_DESIGN.eye_spacing, eye_detail: T.FACE_DESIGN.eye_detail,   /* 2026-11-29 core v9 */ parting: T.FACE_DESIGN.parting, hair_length: T.FACE_DESIGN.hair_length,   /* 2026-11-29 core v10 */
   
    expr: T.EXPRESSION_DETAIL, pose: Object.fromEntries(T.WORLD_POSES.map(x => [x.key, 1])), time: Object.fromEntries(T.WORLD_TIMES.map(x => [x.key, 1])),
    ctime: Object.fromEntries(T.CASUAL.times.map(x => [x.key, 1])), chair: Object.fromEntries(T.CASUAL.hairs.map(x => [x.key, 1])) };
  for (const [axis, keys] of Object.entries(need)) {
    assert(same(Object.keys(ST.ko[axis] || {}).sort(), Object.keys(keys).sort()), '한글 표 ' + axis + ' 열쇠');
    for (const [k, v] of Object.entries(ST.ko[axis])) assert(/[가-힣]/.test(v) && !/[A-Za-z]/.test(v.replace(/\([^)]*\)/g, '')), '한글 표 ' + axis + '.' + k + ' — 괄호 밖은 한글');
  }
  console.log('PASS 구조판: 세계 그림 ' + ns + ' · 일상컷 ' + nc2 + ' · 칸 차례 · 손글 칸 · 설계 외형 · 체형 여덟 칸 · 받침 · 고른 것이 이김 · 노출 · 기록 · 일상컷 c2 · 머리 · 검사기 칸 이름');
}

/* 삼국지 공방에서 옮긴 화풍(2026-11-07 「원소공방에도 … 화풍들추가」) — kv 판은 머리말 · STYLE · CHARACTER · COSTUME — 장르 · POSE AND SETTING(+ 끝 줄),
   영어 틀 판(kr_mmorpg · glossy_kr_game)은 STYLE 줄만 다르다. 모든 카드 × 사는 세계, 빈 칸 · 삼국지 말 없음 */
{
  const KV = ['kv_kmmo_lock', 'kv_kmmo_23d', 'kv_jp_mobile', 'kv_jp_paint', 'kv_anime_gloss'], TXT = ['kr_mmorpg', 'glossy_kr_game'];
  let nk = 0;
  for (const st of KV.concat(TXT)) assert(LONG.styles[st], '옮긴 화풍 ' + st);
  for (const key of P.cards(D)) for (const w of P.worldsOf(D, key)) {
    for (const st of KV) {
      const v = LONG.styles[st].versions.find(x => x.v === LONG.styles[st].current), p = P.build(D, LONG, key, w, { style: st });
      assert(p.includes(v.section1) && p.includes('\nCHARACTER:\n') && p.includes('COSTUME AND EQUIPMENT — ' + v.genre[w] + ':') && p.includes('\nPOSE AND SETTING:\n'), key + ' ' + w + ' ' + st + ' 칸');
      assert(!/\{\w+\}|undefined|Three Kingdoms|wuxia/i.test(p), key + ' ' + w + ' ' + st + ' 빈 칸 · 삼국지 말');
      assert(p.includes(P.build(D, LONG, key, w, { style: 'game_keyart' }).split('\n').find(l => l.startsWith('CONCEPT:'))), key + ' ' + w + ' ' + st + ' 설계표 CONCEPT 그대로');
      nk++;
    }
    for (const st of TXT) { const p = P.build(D, LONG, key, w, { style: st }); assert(p.includes('STYLE: ' + LONG.styles[st].versions[0].text), key + ' ' + st); }
  }
  /* ══ 짧은 판(2026-11-09 삼국지 공방에서 — 사용자 「element 쪽도 생성기 구조 sam 쪽에 맞추자. 간결버전에 일상컷도 간결」) ══
   기본 mmorpg_cg · worldShort — 세계 그림은 머리말(1024×1536 · CONCEPT) · 화풍 단락 · 얼굴 · 얼굴 비율 · 원소 · 세계와 차림 · 노출 · 구도 · 빛 · 끝 줄, 400~800낱말. 구조판은 그대로 */
{
  assert.equal(SN.default, 'anime_25d_paint'); assert.equal(SN.styles.anime_25d_paint.edition.of, 'jp_paint_anime_r2');   /* 2026-12-01 셋째 판 — 화풍 글이 바뀐 새 화풍(판 줄은 전경 때문에 잇는다) */   /* 2026-11-29 새 판 — 옛 판 jp_paint_anime 을 글자 하나 다르지 않게 옮긴 열쇠(edition.of) */
  /* 2판 jp_paint_anime_r2 는 옛 판 jp_paint_anime 그대로 — 기본이 셋째 판(새 글)으로 넘어가 SN.default 대신 2판 열쇠를 직접 본다(2026-12-01) */
  { const o = JSON.parse(JSON.stringify(SN.styles.jp_paint_anime)), n = JSON.parse(JSON.stringify(SN.styles.jp_paint_anime_r2)); assert.equal(n.edition.of, 'jp_paint_anime'); delete n.edition; n.name = o.name; assert.equal(JSON.stringify(n), JSON.stringify(o), '2판은 옛 판 그대로(이름 · edition 빼고)');
    for (const k of ['fe', 'fe-steel', 'c-steel-charcoal']) for (const w of P.worldsOf(D, k)) for (const v of [1, 2]) assert.equal(P.build(D, SN, k, w, { style: 'jp_paint_anime_r2', variant: v }), P.build(D, SN, k, w, { style: 'jp_paint_anime', variant: v }), k + ' ' + w + ' ' + v + '안 — 2판 지시문 = 옛 판'); } assert(P.worldShortOn(SN, SN.default) && P.casualShortOn(SN, SN.default) && !P.worldShortOn(SN, 'mmorpg2d'), '짧은 판 켜짐 · 구조판은 끔');
  /* 기본은 칸 꼴(2026-11-11 3단계 — tests/prompt-sections.cjs). 짧은 판은 worldSections 를 끈 판에서 그대로 본다 */
  assert(P.worldSectionsOn(SN, SN.default), '기본은 칸 꼴'); const SNs = Object.assign({}, SN, { worldSections: false }); assert(!P.worldSectionsOn(SNs, SNs.default) && P.worldShortOn(SNs, SNs.default), '칸 꼴을 끄면 짧은 판');
  /* 880 은 화풍 단락 95 낱말(jp_paint_anime) 때 잡은 상한 — 2026-12-01 셋째 판 anime_25d_paint 는 shortMax 200 으로 화풍 단락이 늘었다(뜻한 것).
     몸 글 몫은 그대로 두고 늘어난 화풍 낱말만 더한다 */
  const shortStyleExtra = Math.max(0, P.shortStyle(SN, SN.default).split(/\s+/).length - 95);
  let nw = 0;
  for (const key of ['fe', 'fe-steel', 'fe-steel-sword', 'og']) for (const w of P.worldsOf(D, key)) {
    const t = P.build(D, SNs, key, w, {}), wc = t.split(/\s+/).length;
    assert(t.startsWith('A full-body vertical 2:3 (1024×1536) character card image of an adult woman — ') && t.includes('\n\nStyle: ' + P.shortStyle(SN, SN.default)) && t.includes(T.WORLD_SHORT.face) && t.includes(T.WORLD_SHORT.composition) && /\n\nHer element: /.test(t) && /\n\nWorld and costume: /.test(t), key + ' ' + w + ' 짧은 세계 그림');
    assert(!/^(?:CONCEPT|FACE —|WORLD —|OUTPUT|ANATOMY|BODY):/m.test(t) && !/\.\./.test(t), key + ' ' + w + ' 긴 꼴 머리말 없음');
    assert(wc > 350 && wc < 880 + shortStyleExtra, key + ' ' + w + ' 낱말 ' + wc + ' (상한 ' + (880 + shortStyleExtra) + ')');   /* 880 — 2026-11-29 얼굴 낱말 v8 · 얼굴 틀 줄(「e넣고」)로 몇 낱말 늘어 og 스팀펑크가 850 */
    nw++;
  }
  console.log('PASS 짧은 세계 그림: ' + nw + '장');
}
/* 실루엣(2026-11-09 「삼국지처럼 세계컷 의상도 다양화 시켜서, 원소 특징에 맞게 분배」) — 근본 · 가문주는 세계마다 설계값(sil), 주민은 없음. 고르면 그 값, free 면 없음 */
{
  let ns = 0;
  for (const key of P.cards(D)) for (const w of P.worldsOf(D, key)) {
    const c = P.card(D, key), t = P.build(D, LONG, key, w, { style: 'kr_mmorpg' }), mf = P.silOf(c, w, {});
    if (c.tier === 'citizen' && (c.citizen.look.pick || {})[w] === 2) continue;   /* 2안을 고른 주민은 제 2안 실루엣이 있다 */
    if (c.tier === 'citizen') { assert(!mf && !/(?:OUTFIT|MECHA) SILHOUETTE: /.test(t), key + ' 주민은 설계 실루엣 없음'); continue; }
    assert(mf && t.includes(T.SILHOUETTE_HEAD[w] + mf.en), key + ' ' + w + ' 실루엣 줄');
    const sh = P.build(D, SN, key, w, {}); assert(sh.includes('\nSilhouette: ' + mf.en.replace('where EXPOSURE allows', 'where the exposure below allows')), key + ' ' + w + ' 칸 꼴 실루엣(3칸)');
    ns++;
  }
  const alt = T.SILHOUETTES.steampunk.find(x => x.key === 'aeronaut');
  assert(P.build(D, LONG, 'fe', 'steampunk', { style: 'kr_mmorpg', shot: { frame: 'aeronaut' } }).includes(alt.en), '고른 실루엣');
  assert(!/OUTFIT SILHOUETTE: /.test(P.build(D, LONG, 'fe', 'steampunk', { style: 'kr_mmorpg', shot: { frame: 'free' } })), 'free 면 없음');
  assert(P.build(D, LONG, 'fe-steel-sword', 'fantasy', { style: 'kr_mmorpg', shot: { frame: 'winged' } }).includes(T.SILHOUETTES.fantasy.find(x => x.key === 'winged').en), '주민도 고르면 쓴다');
  console.log('PASS 실루엣: 근본 · 가문주 ' + ns + '장');
}
/* 임의 설계 주문(2026-11-09 — 세계 그림 네 장 중 둘, 2026-11-29 여섯 장 중 둘) — 정해 둔 것만, 설계표 얼굴 · 실루엣은 없다, 우리 실루엣 목록 가운데 그 카드 원소 성격 묶음만 싣는다 · 메카는 장갑판 줄 */
{
  const FACE_LABELS = ['IMPRESSION', 'SKIN TONE', 'FACE SHAPE', 'CHEEKS', 'EYE SHAPE', 'EYE SPACING', 'EYE DETAIL', 'EYE COLOUR', 'BROWS', 'NOSE', 'LIPS'];   /* 2026-11-29 B8 — 여덟에 광대 · 눈 간격 · 눈매 디테일 */
  const faceRe = new RegExp('\\[(' + FACE_LABELS.join('|') + '): …\\]', 'g');
  const first = (t, head) => { const l = t.split('\n').find(x => x.startsWith(head)); const m = l && l.match(/: 1\) ([^;]+?)(?:; 2\)|\.$)/); return m ? m[1] : null; };
  /* 의상 디테일 칸(2026-11-29) — 고른 실루엣과 안 부딪치고 다른 부위 둘 · 우리 짝이 아닌 n 번째 짝 */
  const detailFill = (key, w, silText, n = 0) => { const o = P.worldFillDetail(D, key, w), sk = (T.SILHOUETTES[w].find(x => x.en.replace(/[.;:]+$/, '') === silText) || {}).key, ok = r => !sk || !r.not.includes(sk), ours = o.ours.map(a => a.map(r => r.id).sort().join('|')), out = [];
    for (let i = 0; i < o.tab.length; i++) for (let j = i + 1; j < o.tab.length; j++) for (const a of o.tab[i].rows.filter(ok)) for (const b of o.tab[j].rows.filter(ok)) if (!ours.includes([a.id, b.id].sort().join('|'))) out.push(a.en + '; ' + b.en);
    return out[n % out.length]; };
  const fillFace = (key, w, n = {}) => (m0, lab) => { const x = Object.values(P.worldFillFace(D, key, w)).find(y => y.label === lab); const i = n[lab] == null ? (x.plain ? x.list.length - 1 : 0) : n[lab]; return x.list[i % x.list.length]; };
  for (const key of ['fe', 'fe-steel', 'fe-steel-sword', 'og', 'c-steel-charcoal']) for (const w of P.worldsOf(D, key)) {
    /* 2026-11-18 칸 채우기 — 머리말 + 우리 설계 지시문의 칸만 비운 틀. 채운 글은 칸 말고 바뀐 줄이 없어야 통과(주민은 실루엣 칸 대신 Costume variation) */
    const t = P.buildWorldFree(D, SN, key, w, { style: SN.default }), tpl = P.worldFillTemplate(D, SN, key, w, { style: SN.default }), cit = !!P.card(D, key).citizen;
    assert(t.startsWith('Design brief — fill-in design for ') && t.endsWith(tpl) && /^Must differ — hairstyle: /m.test(t) && /^Required — design idea: /m.test(t) && tpl.includes('[HAIRSTYLE: …]') && /^Design idea: …$/m.test(tpl), key + ' ' + w + ' 칸 채우기 주문 꼴');
    assert(cit ? /^Costume variation: …$/m.test(tpl) && !tpl.includes('[COSTUME SILHOUETTE: …]') : tpl.includes('[COSTUME SILHOUETTE: …]') && /^Must differ — costume silhouette: /m.test(t), key + ' ' + w + ' 실루엣 칸(주민은 Costume variation)');
    /* 틀은 늘 1안 지시문(2026-11-29) — 칸 밖 줄이 1안 지시문 줄 그대로 */
    const one = P.build(D, SN, key, w, { style: SN.default, variant: 1 }).split('\n');
    assert(tpl.split('\n').filter(l => !/…/.test(l)).every(l => one.includes(l)), key + ' ' + w + ' 틀은 1안 지시문');
    const hcol = first(t, 'Keep ours — hair colour: '), body = first(t, 'Must differ — build: '), pick = cit ? '' : first(t, 'Must differ — costume silhouette: ');
    assert(tpl.includes('[HAIR COLOUR: …]') && hcol && body, key + ' ' + w + ' 머리색 칸 · 체형 칸(2026-11-29 B7 · B9)');
    const good = 'SUMMARY: x\n' + tpl.replace('[HAIRSTYLE: …]', 'a sleek low chignon').replace('[HAIR COLOUR: …]', hcol).replace('[COSTUME SILHOUETTE: …]', pick).replace('[COSTUME DETAILS: …]', detailFill(key, w, pick)).replace('Costume variation: …', 'Costume variation: a shorter layered build of the same object').replace('Design idea: …', 'Design idea: plates layered like crystals').replace('Stance and hands: …\n', '').replace('Setting detail: …', 'Setting detail: a forge glow behind her.').replace('[BUILD: …]', body).replace(faceRe, fillFace(key, w));
    const fo = Object.values(P.worldFillFace(D, key, w));
    assert(new RegExp(FACE_LABELS.map(l => '\\[' + l + ': …\\]').join('; ') + '\\.$', 'm').test(tpl) && /^Must differ — her face: /m.test(t) && fo.every(x => x.list.length && (x.keep ? x.all.every(o => x.list.includes(o)) : !x.all.some(o => x.list.includes(o)))), key + ' ' + w + ' 얼굴 칸 열하나(우리 1안 · 2안 뺀 목록 — 피부 · 눈 색은 우리 것도, 2026-11-29)');
    assert.equal(JSON.stringify(P.worldFillErrors(D, SN, key, w, good, { style: SN.default })), '[]', key + ' ' + w + ' 채운 글 통과');
    /* 의상 디테일 칸(2026-11-29) — 틀에 칸 줄 · 주문에 부위 목록, 같은 부위 · 우리 짝 · 목록 밖 · 하나뿐 · 고른 실루엣과 부딪침은 걸린다 */
    { const dt = P.worldFillDetail(D, key, w), dgood = detailFill(key, w, pick), r0 = dt.tab[0].rows;
      assert(/^Costume details[^:]*: \[COSTUME DETAILS: …\]\.$/m.test(tpl) && /^Must differ — costume details: /m.test(t) && dt.tab.every(p => t.includes(p.label + ' — 1) ')), key + ' ' + w + ' 의상 디테일 칸 · 목록');
      assert(!cit || dt.tab.every(p => ['sleeves', 'neckline', 'waist', 'legs'].includes(p.part)), key + ' 주민은 마감 부위만');
      const err = v => P.worldFillErrors(D, SN, key, w, good.replace(dgood, v), { style: SN.default });
      assert(err(r0[0].en + '; ' + r0[1].en).some(e => /같은 부위/.test(e)), key + ' ' + w + ' 같은 부위는 걸린다');
      assert(err('a glowing tattoo; ' + dgood.split('; ')[1]).some(e => /의상 디테일이 목록의 글이 아니다/.test(e)), key + ' ' + w + ' 목록 밖은 걸린다');
      assert(err(dgood.split('; ')[0]).some(e => /「; 」 로 나눈 둘/.test(e)), key + ' ' + w + ' 하나뿐이면 걸린다');
      if (dt.ours.length) assert(err(dt.ours[0].map(r => r.en).join('; ')).some(e => /우리 설계와 같은 짝/.test(e)), key + ' ' + w + ' 우리 짝 그대로는 걸린다');
      const sk = pick && (T.SILHOUETTES[w].find(x => x.en.replace(/[.;:]+$/, '') === pick) || {}).key, clash = sk && dt.tab.flatMap(p => p.rows).find(r => r.not.includes(sk));
      if (clash) { const other = dt.tab.find(p => p.part !== clash.part).rows[0]; assert(err(clash.en + '; ' + other.en).some(e => /고른 실루엣과 부딪친다/.test(e)), key + ' ' + w + ' 실루엣과 부딪치면 걸린다'); }
      assert(P.worldFillErrors(D, SN, key, w, good, { style: SN.default }, good).some(e => /두 설계의 의상 디테일이 같은 짝/.test(e)), key + ' ' + w + ' 두 설계가 같은 짝이면 걸린다');
    }
    assert(P.worldFillErrors(D, SN, key, w, good.replace(body, 'a giant muscular build'), { style: SN.default }).some(e => /체형이 우리 체형 목록의 글이 아니다/.test(e)), key + ' ' + w + ' 목록 밖 체형은 걸린다');
    const ours1 = P.lookFor(D, key, w, 1).silhouette;
    assert(P.worldFillErrors(D, SN, key, w, good.replace(body, T.VOCAB_EN.body[ours1.body] + ' build'), { style: SN.default }).some(e => /체형이 우리 체형 목록의 글이 아니다/.test(e)), key + ' ' + w + ' 우리 체형 그대로는 걸린다(B9)');
    /* 머리색(2026-12-10 「머리색은 우리가 예쁜데」) — 설계 1 = 우리 1안 색 · 2 = 2안 색, 팔레트의 다른 색은 걸린다 */
    { const ours2 = P.lookFor(D, key, w, 2).silhouette, c1 = T.VOCAB_EN.hair_color[ours1.hair_color].replace(/\.$/, ''), c2 = T.VOCAB_EN.hair_color[ours2.hair_color].replace(/\.$/, '');
      assert(hcol === c1 && t.includes('2) ' + c2), key + ' ' + w + ' 머리색 목록은 우리 1안 · 2안 색 — ' + hcol);
      const pal = P.paletteColors(D, P.card(D, key), 'hair_color').map(k => T.VOCAB_EN.hair_color[k].replace(/\.$/, '')).find(x => x !== c1 && x !== c2);
      if (pal) assert(P.worldFillErrors(D, SN, key, w, good.replace(hcol, pal), { style: SN.default }).some(e => /머리색이 목록의 글이 아니다/.test(e)), key + ' ' + w + ' 팔레트의 다른 색은 걸린다');
      assert(!P.worldFillErrors(D, SN, key, w, good.replace(hcol, c2), { style: SN.default, design: 2 }).length && P.worldFillErrors(D, SN, key, w, good, { style: SN.default, design: 2 }).some(e => /그 설계 몫이 아니다/.test(e)), key + ' ' + w + ' 설계 2 는 2안 색');
      assert(P.worldFillErrors(D, SN, key, w, good, { style: SN.default }, good.replace(hcol, c1)).some(e => /두 설계의 머리색이 같다/.test(e)), key + ' ' + w + ' 두 설계 같은 색은 걸린다'); }
    assert(P.worldFillErrors(D, SN, key, w, good.replace(/^(Light: )/m, '$1bright daylight; '), { style: SN.default }).some(e => /줄이 바뀌었다/.test(e)), key + ' ' + w + ' 칸 밖이 바뀌면 걸린다');
  }
  /* 우리 2안이 있는 카드(2026-11-29 B6) — 목록이 2안 값도 빼고, 2안 헤어스타일 · 다른 세계 우리 설계와 같은 칸은 걸린다. 고른 안이 2안이어도 틀은 1안 */
  { const key = 'c-steel-charcoal', [w1, w2] = P.worldsOf(D, key), opt = { style: SN.default }, two = P.lookFor(D, key, w1, 2), one = P.lookFor(D, key, w1, 1);
    assert(P.altOf(P.card(D, key)) && two.silhouette.hair !== one.silhouette.hair, key + ' 2안이 있다');
    const fo = P.worldFillFace(D, key, w1);
    assert(!fo.face_shape.list.includes(T.VOCAB_EN.face_shape[two.face.face_shape]) && !fo.brows.list.includes(T.VOCAB_EN.brows[two.face.brows]) && fo.eye_color.list.includes(T.VOCAB_EN.eye_color[two.face.eye_color]), '2안 얼굴 값도 목록에서 빠진다(눈 색은 그대로 둘 수 있다)');
    const t = P.buildWorldFree(D, SN, key, w1, opt), tpl = P.worldFillTemplate(D, SN, key, w1, opt);
    assert(t.includes(T.VOCAB_EN.hair[two.silhouette.hair]) && t.includes('Keep ours — hair colour: ') && t.includes('2) ' + T.VOCAB_EN.hair_color[two.silhouette.hair_color].replace(/\.$/, '')) && /^Our own designs in every world she lives in .*\bours2 — hairstyle /m.test(t), '주문 — 2안 머리 · 머리색 · 우리 설계 줄');
    const base = 'SUMMARY: x\n' + tpl.replace('[HAIR COLOUR: …]', first(t, 'Keep ours — hair colour: ')).replace('[COSTUME DETAILS: …]', detailFill(key, w1, null)).replace('Costume variation: …', 'Costume variation: a cropped kiln-banded build').replace('Design idea: …', 'Design idea: lattice cut-outs').replace('Stance and hands: …\n', '').replace('Setting detail: …', 'Setting detail: kiln smoke.').replace('[BUILD: …]', first(t, 'Must differ — build: ')).replace(faceRe, fillFace(key, w1));
    assert.equal(JSON.stringify(P.worldFillErrors(D, SN, key, w1, base.replace('[HAIRSTYLE: …]', 'a sleek low chignon'), opt)), '[]', '2안 카드 채운 글 통과');
    assert(P.worldFillErrors(D, SN, key, w1, base.replace('[HAIRSTYLE: …]', T.VOCAB_EN.hair[two.silhouette.hair]), opt).some(e => /헤어스타일이 우리 설계와 같다/.test(e)), '2안 헤어스타일 그대로는 걸린다');
    const other = P.lookFor(D, key, w2, 2).silhouette.hair;
    assert(P.worldFillErrors(D, SN, key, w1, base.replace('[HAIRSTYLE: …]', T.VOCAB_EN.hair[other]), opt).some(e => /다른 세계 우리 설계와 헤어스타일이 같다 — \w+ ours2/.test(e)), '다른 세계 2안 헤어스타일은 걸린다(B6)');
    const D2 = JSON.parse(JSON.stringify(D)); P.card(D2, key).citizen.look.pick = { [w1]: 2 };
    assert.equal(P.worldFillTemplate(D2, SN, key, w1, opt), tpl, '2안을 골라도 틀은 1안');
    const fam = P.hairFamilyPlan(D, key)[w1].map(f => f.keys);
    assert(!fam.some(k => k.includes(two.silhouette.hair) || k.includes(one.silhouette.hair)), '머리 갈래는 1안 · 2안 갈래를 뺀다');
  }
  /* 세 세계 겹치지 않게(2026-11-27 「gpt 설계가 3가지 세계에서 겹치지 않게」 → 「얼굴 조합만 다르게」) — 머리 갈래가 사는 세계끼리 다 다르고,
     다른 세계 글과 헤어스타일 · 실루엣이 같거나 얼굴 칸이 넷 이상 같으면 걸린다. 셋까지는 통과 */
  for (const key of P.cards(D)) { const fam = Object.values(P.hairFamilyPlan(D, key)).flat().map(f => f.key); assert(fam.length === 2 * P.worldsOf(D, key).length && new Set(fam).size === fam.length, key + ' 머리 갈래 세계끼리 안 겹침 ' + fam); }
  { const key = 'fe', [w1, w2] = P.worldsOf(D, key), opt = { style: SN.default };
    const fillOf = (w, hair, n) => { const t = P.buildWorldFree(D, SN, key, w, opt), tpl = P.worldFillTemplate(D, SN, key, w, opt);
      return 'SUMMARY: x\n' + tpl.replace('[HAIRSTYLE: …]', hair).replace('[HAIR COLOUR: …]', first(t, 'Keep ours — hair colour: ')).replace('[COSTUME SILHOUETTE: …]', first(t, 'Must differ — costume silhouette: ')).replace('[COSTUME DETAILS: …]', detailFill(key, w, first(t, 'Must differ — costume silhouette: '), n.IMPRESSION || 0)).replace('Design idea: …', 'Design idea: plates layered like crystals').replace('Stance and hands: …\n', '').replace('Setting detail: …', 'Setting detail: a forge glow behind her.').replace('[BUILD: …]', first(t, 'Must differ — build: '))
        .replace(faceRe, fillFace(key, w, n)); };
    const a = fillOf(w1, 'a sleek low chignon', {}), shift = { IMPRESSION: 3, 'SKIN TONE': 1, 'FACE SHAPE': 2, 'EYE SHAPE': 2, 'EYE COLOUR': 5 }, prior = [{ world: w1, tag: 'gpt1', text: a }];
    assert.equal(JSON.stringify(P.worldFillErrors(D, SN, key, w2, fillOf(w2, 'twin braids looped at the nape', shift), Object.assign({ prior }, opt))), '[]', '다른 세계 — 얼굴 셋까지 같으면 통과(수수한 값은 안 센다)');
    assert(P.worldFillErrors(D, SN, key, w2, fillOf(w2, 'a sleek low chignon', shift), Object.assign({ prior }, opt)).some(e => /다른 세계 GPT 설계와 헤어스타일이 같다/.test(e)), '다른 세계와 같은 헤어스타일은 걸린다');
    assert(P.worldFillErrors(D, SN, key, w2, fillOf(w2, 'twin braids looped at the nape', { IMPRESSION: 3 }), Object.assign({ prior }, opt)).some(e => /얼굴 칸이 넷 이상 같다/.test(e)), '다른 세계와 얼굴 넷 이상 같으면 걸린다');
    const brief = P.buildWorldFree(D, SN, key, w2, Object.assign({ prior }, opt));
    assert(brief.includes(T.WORLD_FREE.fill.worlds) && /^Already written for her other worlds — keep clear of these: 1\) \w+ gpt1 — hairstyle a sleek low chignon; silhouette /m.test(brief), '주문 — 세 세계 줄 · 다른 세계 설계 줄');
    assert(!/^Already written/m.test(P.buildWorldFree(D, SN, key, w1, opt)), '다른 세계 글이 없으면 그 줄 없음');
  }
  console.log('PASS 임의 설계 주문');
}
/* 우리 2안(2026-11-29 사용자 「세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장. 총 6장으로 바꿔줘」 · A1 · A2 · A5) — 설계표 look.alt 를 고른 안(look.pick)이나 박은 안(variant)으로 쓴다.
   2안은 사는 세계마다 얼굴 칸 · 헤어스타일 · 앞머리 · 머리색 · 체형 · 실루엣이 1안과 다 다르고, 머리 · 눈 색은 팔레트 안. 안 고르면 1안 지시문 그대로 · 2안은 아래 층으로 안 내려간다 */
{
  const FACE = ['impression', 'skin_tone', 'face_shape', 'eyes', 'eye_color', 'brows', 'nose', 'lips', 'eye_size', 'eye_tilt', 'mark'], SIL = ['hair', 'bangs', 'hair_color', 'body'];
  const withAlt = P.cards(D).filter(k => P.altOf(P.card(D, k)));
  assert(withAlt.length >= 13, '2안 카드 ' + withAlt.length);
  let nw = 0;
  for (const key of withAlt) {
    const c = P.card(D, key), hp = P.paletteColors(D, c, 'hair_color'), ep = P.paletteColors(D, c, 'eye_color');
    for (const w of P.worldsOf(D, key)) {
      const a = P.lookFor(D, key, w, 1), b = P.lookFor(D, key, w, 2); nw++;
      for (const k of FACE) assert(a.face[k] !== b.face[k], key + ' ' + w + ' 2안 ' + k + ' 가 1안과 같다');
      for (const k of ['cheeks', 'eye_spacing', 'eye_detail']) assert(!a.face[k] || a.face[k] !== b.face[k], key + ' ' + w + ' 2안 ' + k);
      for (const k of SIL) assert(a.silhouette[k] !== b.silhouette[k], key + ' ' + w + ' 2안 ' + k + ' 가 1안과 같다');
      assert.equal(a.face.age, b.face.age, key + ' 나이는 그대로'); assert.equal(a.face.expr, b.face.expr, key + ' 표정은 그대로');
      const s1 = P.silOf(P.card(D, key, { variant: 1 }), w), s2 = P.silOf(P.card(D, key, { variant: 2 }), w);
      assert(s2 && (!s1 || s1.key !== s2.key), key + ' ' + w + ' 2안 실루엣');
      /* 팔레트 안 색이 1안 것뿐이면 loose(색 낱말 하나라도 겹침 — 2026-11-29 에르븀 눈) */
      const one = ax => P.worldsOf(D, key).map(x => ax === 'eye_color' ? P.lookFor(D, key, x, 1).face.eye_color : P.lookFor(D, key, x, 1).silhouette.hair_color);
      const inPal = (ax, list, v) => list.includes(v) || (!list.some(x => !one(ax).includes(x)) && P.paletteColors(D, c, ax, true).includes(v));
      assert(inPal('hair_color', hp, b.silhouette.hair_color) && inPal('eye_color', ep, b.face.eye_color), key + ' ' + w + ' 2안 머리 · 눈 색은 팔레트 안(A2)');
      /* 안을 안 주면 고른 안(look.pick — 그림 등록 워크플로가 pick --records 로 적는다, 2026-12-04 ~), 고른 안이 없으면 1안 */
      const pk = P.pickOf(c, w), p1 = P.build(D, SN, key, w, { style: SN.default, variant: 1 }), p2 = P.build(D, SN, key, w, { style: SN.default, variant: 2 });
      assert.equal(P.build(D, SN, key, w, { style: SN.default }), pk === 2 ? p2 : p1, key + ' ' + w + ' 안 안 주면 고른 안(' + pk + ')');
      assert(p1 !== p2 && p2.includes(T.VOCAB_EN.hair_color[b.silhouette.hair_color]) && p2.includes(s2.en.split(' — ')[0]), key + ' ' + w + ' 2안 지시문');
      const r2 = P.record(D, SN, key, w, { style: SN.default, variant: 2 });
      assert(r2.variant === 2 && r2.prompt === p2 && r2.design.silhouette.hair === b.silhouette.hair && (pk === 2) === ('variant' in P.record(D, SN, key, w, { style: SN.default })), key + ' 2안 기록');
    }
  }
  /* 고른 안(look.pick) — 그 세계만 2안, 지시문 · 일상컷 체형 줄 · 설계 요약 · 머리 열쇠가 다 2안. 2안은 아래 층으로 안 내려간다 */
  const D2 = JSON.parse(JSON.stringify(D)), key = withAlt.find(k => P.card(D, k).citizen && P.worldsOf(D, k).length >= 2), [w1, w2] = P.worldsOf(D, key);   /* 2026-11-29 부터 모든 카드에 2안 — 두 세계에 사는 주민 */
  P.card(D2, key).citizen.look.pick = { [w1]: 2 };
  assert.equal(P.build(D2, SN, key, w1, { style: SN.default }), P.build(D, SN, key, w1, { style: SN.default, variant: 2 }), '고른 세계는 2안');
  assert.equal(P.build(D2, SN, key, w2, { style: SN.default }), P.build(D, SN, key, w2, { style: SN.default }), '안 고른 세계는 1안');
  assert.equal(P.build(D2, SN, key, w1, { style: SN.default, variant: 1 }), P.build(D, SN, key, w1, { style: SN.default }), '고른 안이 있어도 1안을 지을 수 있다');
  const b1 = P.lookFor(D2, key, w1);
  assert.equal(P.hairKey(P.card(D2, key), w1), b1.silhouette.hair, '머리 열쇠(일상컷 계획기)도 고른 안');
  assert.equal(P.designKeys(P.card(D2, key), w1).hair, b1.silhouette.hair, '설계 요약(design-near)도 고른 안');
  const cas = P.buildCasual(D2, SN, key, { treeV: 2, era: 'now', place: 'cafe', ofam: 'everyday', posture: 'stand_relaxed', frame: 'full_body' }, { ...opts, world: w1, style: SN.default });
  assert(cas.includes(T.VOCAB_EN.body[b1.silhouette.body]), '일상컷 체형 줄도 고른 안');
  const lord = 'fe-steel', D3 = JSON.parse(JSON.stringify(D)), fl = P.card(D3, lord).family.look;
  fl.alt = { face: { eye_color: 'violet', brows: 'faint' }, silhouette: { hair_color: 'cyan' } }; fl.pick = { fantasy: 2 };
  assert(P.lookFor(D3, lord, 'fantasy').face.eye_color === 'violet', '가문주 2안');
  for (const ck of P.cards(D).filter(k => k.startsWith(lord + '-'))) for (const w of P.worldsOf(D, ck)) assert.equal(JSON.stringify(P.lookFor(D3, ck, w)), JSON.stringify(P.lookFor(D, ck, w)), ck + ' 가문주 2안이 주민에게 안 내려간다');
  console.log('PASS 우리 2안: 카드 ' + withAlt.length + ' × 세계 ' + nw + ' — 1안과 다 다름 · 팔레트 안 색 · 실루엣 · 고른 안 · 박은 안 · 기록 · 아래 층으로 안 내려감');
}
/* 가르마 · 머리 길이(2026-11-29 core v10 — 「머리길이, 가르마는 설계에서 안들어갔구나」) — 「<헤어스타일>, <길이> with <앞머리> and <가르마>」 · 구조판은 한글 칸 · 고른 값이 이김 ·
   아래 층으로 안 내려감 · GPT 헤어스타일 칸이 길이 · 가르마까지 덮음 · 비면 그대로(그린 카드) */
{
  const fieldOfAny = (txt, name) => { const m = txt.match(new RegExp('^' + name.replace(/[/·]/g, '.') + ': \\[(.*)\\]$', 'm')); return m ? m[1] : ''; };
  const key = 'c-steel-castpot', w = 'steampunk', c = P.card(D, key, { variant: 1 }), L = P.lookOf(c, w).silhouette;
  assert(L.hair === 'side_ponytail' && L.hair_length === 'waist' && L.bangs === 'side_swept' && L.parting === 'off_center', '설계표 ' + JSON.stringify(L));
  const want = T.VOCAB_EN.hair.side_ponytail + ', ' + T.FACE_DESIGN.hair_length.waist + ' with ' + T.FACE_DESIGN.bangs.side_swept + ' and ' + T.FACE_DESIGN.parting.off_center;
  assert.equal(P.silhouetteItems(c, {}, w)[1], want, '머리 줄');
  const t0 = P.build(D, S, key, w, { variant: 1 });
  assert(t0.includes(want), '영어 지시문에 머리 길이 · 가르마');
  const tp = P.build(D, S, key, w, { variant: 1, look: { params: { parting: 'center part' } } }), tl = P.build(D, S, key, w, { variant: 1, look: { params: { 'hair length': 'short' } } });
  const tb = P.build(D, S, key, w, { variant: 1, look: { params: { bangs: 'curtain bangs' } } });
  assert(!tp.includes(T.FACE_DESIGN.parting.off_center) && tp.includes(T.FACE_DESIGN.hair_length.waist), '가르마를 고르면 설계 가르마가 빠진다');
  assert(!tl.includes(T.FACE_DESIGN.hair_length.waist) && tl.includes(T.FACE_DESIGN.parting.off_center), '길이를 고르면 설계 길이가 빠진다');
  assert(!tb.includes(T.FACE_DESIGN.parting.off_center) && !tb.includes(T.FACE_DESIGN.bangs.side_swept), '앞머리를 고르면 설계 앞머리 · 가르마가 빠진다');
  const KO = T.STRUCT.ko, k0 = fieldOfAny(P.build(D, SN, key, w, { style: 'mmorpg2d', variant: 1 }), '헤어스타일');
  assert(k0.startsWith(KO.hair.side_ponytail + ', ' + KO.hair_length.waist + ', ' + KO.bangs.side_swept + ', ' + KO.parting.off_center), '구조판 헤어스타일 칸 ' + k0);
  const k1 = fieldOfAny(P.build(D, SN, key, w, { style: 'mmorpg2d', variant: 1, look: { params: { parting: 'center part', 'hair length': 'short' } } }), '헤어스타일');
  assert(!k1.includes(KO.parting.off_center) && !k1.includes(KO.hair_length.waist) && k1.includes('parting: center part'), '구조판도 고른 값이 이긴다 ' + k1);
  /* 2안 — 1안 길이 · 가르마를 덮거나(빈 글은 뺌) 제 값 */
  const L2 = P.lookFor(D, key, w, 2).silhouette;
  assert(L2.hair === 'blunt_long' && !('hair_length' in L2) && L2.parting === 'center', '2안 ' + JSON.stringify(L2));   /* 2026-11-29 세계컷 확장 alt --redo 뒤 값(길이가 글에 있는 새 머리 blunt_long — 길이 없음) */
  /* 아래 층으로 안 내려간다 — 근본에 적어도 가문주 · 주민엔 없다 */
  const D4 = JSON.parse(JSON.stringify(D)), cn = D4.nations.find(n => n.key === 'c');
  Object.assign(cn.look.worlds.fantasy.silhouette, { parting: 'center', hair_length: 'chin' });
  assert.equal(P.lookFor(D4, 'c', 'fantasy').silhouette.parting, 'center');
  for (const k of cards.filter(k => k.startsWith('c-'))) for (const ww of P.worldsOf(D, k)) assert.equal(JSON.stringify(P.lookFor(D4, k, ww)), JSON.stringify(P.lookFor(D, k, ww)), k + ' ' + ww + ' 가 근본 가르마 · 길이를 물려받았다');
  /* GPT 칸 채우기 틀 — 헤어스타일 칸이 우리 길이 · 가르마까지 덮는다 */
  const tpl = P.worldFillTemplate(D, S, key, w, {});
  assert(tpl.includes('[HAIRSTYLE: …]') && !tpl.includes(T.FACE_DESIGN.parting.off_center) && !tpl.includes(T.FACE_DESIGN.hair_length.waist), 'GPT 틀에 우리 길이 · 가르마가 남았다');
  assert(/state its length, and its parting when the bangs leave it visible/.test(P.buildWorldFree(D, S, key, w, {})), 'GPT 헤어스타일 줄에 길이 · 가르마');
  /* 그린 카드 1안(설계 값 없음)은 머리 줄에 길이 · 가르마가 없다 — 고른 안이 2안인 세계(look.pick, 2026-12-04 ~)도 1안을 본다(2안은 hairdetail --only2 몫) */
  const img = JSON.parse(fs.readFileSync('data/img.json', 'utf8')).img || {};
  let nd = 0;
  for (const k of cards.filter(k => img[k])) for (const ww of P.worldsOf(D, k)) { const s5 = P.lookFor(D, k, ww, 1).silhouette; if (s5.parting || s5.hair_length) continue; nd++; }   /* 처음부터 가르마 · 길이를 둔 새 카드(무쇠솥 등)도 이제 그려졌다 */
  assert(nd > 100, '가르마 · 길이 없이 그린 옛 카드 ' + nd);
  console.log('PASS 가르마 · 머리 길이: 머리 줄 · 구조판 한글 · 고른 값이 이김 · 2안 · 아래 층 안 내려감 · GPT 틀 · 그린 카드 ' + nd + ' 자리 그대로');
}
/* 놀이터(k_kids, 2026-11-25) — 노출 축을 많이(bold)로 줘도 드러내는 노출 글 · 상황 노출이 없고, 빈 놀이터(2026-12-03 — 전엔 배경 아이들) · 덮인 옷 줄이 실린다 */
for (const key of P.cards(D).slice(0, 3)) {
  const txt = P.buildCasual(D, S, key, { treeV: 2, era: 'now', place: 'playground', ofam: 'everyday', situ: 'wet', axes: { skin_exposure: 'bold' }, posture: 'swing_sit', frame: 'full_body' }, optsFor(key));
  assert(/the playground is empty around her; no children or other people anywhere/.test(txt) && /fully non-revealing/.test(txt), key + ' 놀이터 아이들 · 덮인 옷 줄');
  assert(!/most revealing|natural cleavage|more scene-appropriate shoulder|skin clearly showing|Situation: right now/i.test(txt), key + ' 놀이터 노출 글\n' + txt);
}

console.log('PASS 옮긴 화풍: kv ' + nk + '장 · 영어 틀 ' + TXT.length + '판');
}
/* 의상 디테일(2026-11-29 세계컷 확장 — 사용자 「실루엣은 아까 위에 추천한거처럼 의상디테일 칸도 넣자」) — 실루엣 줄 뒤 한 줄, 비면 아무것도 · 그린 카드 1안엔 없음 · 2안엔 다 ·
   주민은 「작은 장식」 머리 · 마감 부위만 · 아래 층으로 안 내려감 · 고른 실루엣과 부딪치는 것은 빠짐 · 살을 더 드러내는 말 없음 · 구조판은 한글 */
{
  const OD = T.OUTFIT_DETAILS, img = JSON.parse(fs.readFileSync('data/img.json', 'utf8')).img || {}, dl = t => t.split('\n').filter(l => /^Costume details/.test(l));
  const EXPOSE = /\b(bare|naked|skin|cut-?outs?|slits?|sheer|see-through|backless|off-the-shoulder|off-shoulder|cleavage|midriff|plunging|low-cut|strapless)\b/i;
  for (const w of ['fantasy', 'steampunk', 'mecha']) for (const p of OD.parts) for (const r of OD[w][p.key]) {
    assert(!EXPOSE.test(r.en), w + ' ' + p.key + '.' + r.key + ' 가 살을 더 드러낸다 — ' + r.en);
    assert(r.ko && !/;/.test(r.en) && r.not.every(k => T.SILHOUETTES[w].some(x => x.key === k)), w + ' ' + p.key + '.' + r.key + ' 꼴');
  }
  let n1 = 0, n2 = 0;
  for (const key of P.cards(D)) for (const w of P.worldsOf(D, key)) {
    const c = P.card(D, key), t1 = P.build(D, SN, key, w, { variant: 1 }), t2 = P.build(D, SN, key, w, { variant: 2 }), d2 = dl(t2), head = c.citizen ? OD.headCitizen : OD.head;
    const k1 = P.detailKeys(P.card(D, key, { variant: 1 }), w);
    if (img[key] && !k1.length) assert(!dl(t1).length, key + ' ' + w + ' 디테일 없이 그린 카드 1안엔 디테일 줄 없음'); else {   /* 처음부터 디테일을 둔 새 카드는 그린 뒤에도 줄이 있다 */ assert(dl(t1).length === 1, key + ' ' + w + ' 그림 없는 1안 디테일'); n1++; }
    assert(d2.length === 1 && d2[0].startsWith(head) && d2[0].slice(head.length).split('; ').length === 2, key + ' ' + w + ' 2안 디테일 한 줄 · 둘');
    const ds = P.detailsOf(P.card(D, key, { variant: 2 }), w, P.silOf(P.card(D, key, { variant: 2 }), w));
    assert(ds.length === 2 && ds[0].part !== ds[1].part && (!c.citizen || ds.every(r => r.citizen)), key + ' ' + w + ' 2안 디테일 — 다른 부위(주민은 마감 부위)');
    const si = t2.split('\n').findIndex(l => /^Silhouette: /.test(l)), di = t2.split('\n').findIndex(l => /^Costume details/.test(l));
    assert(si < 0 || di === si + 1, key + ' ' + w + ' 디테일은 실루엣 줄 바로 뒤');
    n2++;
  }
  /* 아래 층으로 안 내려간다 — 근본 · 가문주의 1안 · 2안 디테일을 바꿔도 가문주 · 주민 지시문은 그대로 */
  const D5 = JSON.parse(JSON.stringify(D)), fe5 = D5.nations.find(n => n.key === 'fe');
  fe5.look.worlds.fantasy.outfit_detail = ['sleeves.chain_sleeves', 'legs.greaves']; fe5.look.alt.worlds.fantasy.outfit_detail = ['neckline.ruff', 'hem.fur_hem'];
  const lord5 = fe5.families[0]; lord5.look.alt.worlds.fantasy.outfit_detail = ['waist.chain_belt', 'back.crossed_straps'];
  for (const k of P.cards(D).filter(k => k.startsWith('fe-'))) for (const v of [1, 2]) if (P.worldsOf(D, k).includes('fantasy') && !(k === 'fe-' + lord5.key && v === 2))
    assert.equal(P.build(D5, SN, k, 'fantasy', { variant: v }), P.build(D, SN, k, 'fantasy', { variant: v }), k + ' ' + v + '안이 위 층 디테일을 물려받았다');
  assert(P.build(D5, SN, 'fe', 'fantasy', { variant: 1 }).includes('Costume details: sleeves of fine chainmail falling to the wrists; engraved knee-high greaves.'), '근본 1안에 적으면 근본 지시문에');
  /* 고른 실루엣과 부딪치는 디테일은 빠진다 · free 여도 디테일은 남는다 */
  const ids = P.detailKeys(P.card(D5, 'fe', { variant: 1 }), 'fantasy');
  const plate = P.build(D5, SN, 'fe', 'fantasy', { variant: 1, shot: { frame: 'elven_leaf' } });
  assert(!plate.includes('sleeves of fine chainmail') && plate.includes('Costume details: engraved knee-high greaves.'), '엘프풍 실루엣을 고르면 사슬 소매가 빠진다(not)');
  assert(dl(P.build(D5, SN, 'fe', 'fantasy', { variant: 1, shot: { frame: 'free' } })).length === 1 && ids.length === 2, 'free 여도 디테일은 남는다');
  /* 다른 판 — 긴 줄 꼴 · 짧은 판 · kv · 구조판(한글) */
  const long = P.build(D, LONG, 'c-steel-charcoal', 'fantasy', { style: 'kr_mmorpg', variant: 2 }), r2 = P.detailsOf(P.card(D, 'c-steel-charcoal', { variant: 2 }), 'fantasy', P.silOf(P.card(D, 'c-steel-charcoal', { variant: 2 }), 'fantasy'));
  assert(long.includes('\n' + OD.headCitizen + r2.map(r => r.en).join('; ') + '.'), '긴 줄 꼴');
  assert(P.build(D, SN, 'fe', 'fantasy', { style: 'kv_jp_paint', variant: 2 }).includes('Costume details: '), 'kv 판');
  const stx = P.build(D, SN, 'c-steel-charcoal', 'fantasy', { style: 'mmorpg2d', variant: 2 });
  assert(stx.includes(T.STRUCT.words.detailCit + r2.map(r => r.ko).join('; ')), '구조판 상의 칸 끝에 한글 디테일');
  assert(P.record(D, SN, 'c-steel-charcoal', 'fantasy', { variant: 2 }).outfit_detail.length === 2 && !('outfit_detail' in P.record(D, SN, 'fe', 'fantasy', { variant: 1 })), '기록 — 디테일이 있을 때만 outfit_detail');
  console.log('PASS 의상 디테일: 2안 ' + n2 + ' · 그림 없는 1안 ' + n1 + ' · 그린 카드 1안 없음 · 실루엣 뒤 한 줄 · 주민 작은 장식 · 아래 층 안 내려감 · 부딪침 빠짐 · 노출 말 없음 · 판 넷 · 기록');
}

/* ══ 가슴 재단(2026-12-09 사용자 「세계컷, 일상컷 공통 의상중에 언더붑이나 사이드붑의상도 있음 좋겠는데」 → 「모든 공방」) ══
   설계표 1안 look.worlds.<세계>.chest · 2안 look.alt.worlds.<세계>.chest(cleavage · underboob · sideboob). chestCut 은 노출 글의 「(natural )cleavage」 마디만 바꾼다.
   언더붑 · 사이드붑 설계는 그 노출 글에 cleavage 가 있어야 하고(바꾼 게 진짜 바뀐다), 지은 지시문엔 재단 글이 들어가고 「natural cleavage」 는 없다 */
{
  assert.deepEqual(Object.keys(T.CHEST).sort(), ['sideboob', 'underboob'], 'CHEST 둘');
  const U = T.CHEST.underboob.en, SB = T.CHEST.sideboob.en, SBW = T.CHEST.sideboob.window, has = (t, r) => t.includes(r.en) || t.includes(r.window);
  /* 함수 — 꼬리 살리기 · 경계 그대로 · with cleavage · 없으면 그대로 · cleavage/빈 값은 그대로 */
  assert.equal(P.chestCut('A, and a deep open chest window with natural cleavage framed by the chest plates; B', 'sideboob'), 'A, and ' + SBW + '; B', '가슴 창은 창 자리만 window 글로(앞 and 는 살림)');
  assert.equal(P.chestCut('skin shows — a deep open neckline with natural cleavage, a fitted waist', 'underboob'), 'skin shows — ' + U + ', a fitted waist', '줄표 경계');
  assert.equal(P.chestCut('plates part with cleavage and bare shoulders', 'underboob'), U + ', bare shoulders', 'with cleavage 도 · 꼬리 and 는 쉼표로');
  assert.equal(P.chestCut('no such words', 'underboob'), 'no such words', '없으면 그대로');
  for (const k of ['cleavage', '', undefined, 'nope']) assert.equal(P.chestCut('a deep neckline with natural cleavage', k), 'a deep neckline with natural cleavage', '그대로 — ' + k);
  /* 설계표 전부 — 값 · 노출 글에 cleavage · 지은 지시문(기본 칸 꼴 · 긴 줄 꼴)에 재단 글 */
  const keys = ['cleavage', 'underboob', 'sideboob'], cnt = { underboob: 0, sideboob: 0 };
  for (const key of cards) for (const w of P.worldsOf(D, key)) {
    const got = {};
    for (const v of [1, 2]) {
      const c = P.card(D, key, { variant: v }); if (P.variantOf(c, w) !== v) continue;
      const own = c.citizen || c.family || c.nation, box = v === 2 ? (((own.look.alt || {}).worlds || {})[w] || {}) : (((own.look.worlds || {})[w]) || {});
      if (box.chest !== undefined) assert(keys.includes(box.chest), key + ' ' + w + ' ' + v + '안 chest 값 ' + box.chest);
      const x = P.chestOf(c, w); got[v] = x;
      if (!x || x === 'cleavage') continue;
      cnt[x]++;
      const look = P.normLook({}), ex = P.exposureLine(look, w, c.tier === 'citizen');
      assert(/cleavage/.test(ex), key + ' ' + w + ' ' + v + '안 — ' + x + ' 인데 노출 글에 cleavage 가 없다(바뀌지 않는다)');
      const cut = P.exposureFor(c, look, w);
      assert(cut !== ex && has(cut, T.CHEST[x]) && !/natural cleavage/.test(cut), key + ' ' + w + ' ' + v + '안 노출 바꿈');
      const t = P.build(D, SN, key, w, { variant: v }), tl = P.build(D, LONG, key, w, { style: 'kr_mmorpg', variant: v });
      assert(has(t, T.CHEST[x]) && !/natural cleavage/.test(t), key + ' ' + w + ' ' + v + '안 기본 지시문');
      assert(tl.includes(cut) && !tl.includes(ex), key + ' ' + w + ' ' + v + '안 긴 줄 꼴 — 노출 줄만 바뀐다');
      assert.equal(P.record(D, SN, key, w, { variant: v }).chest, x, key + ' ' + w + ' 기록 chest');
    }
    assert(!(got[1] && got[1] === got[2] && got[1] !== 'cleavage'), key + ' ' + w + ' 1안 · 2안이 같은 ' + got[1]);
  }
  assert(cnt.underboob > 20 && cnt.sideboob > 20, '언더붑 ' + cnt.underboob + ' · 사이드붑 ' + cnt.sideboob);
  /* 다른 줄은 한 글자도 안 바뀐다 — chest 를 지운 사본과 노출 줄만 다르다 */
  const D0 = JSON.parse(JSON.stringify(D)); let diffN = 0;
  const strip = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(strip); delete o.chest; Object.values(o).forEach(strip); };
  strip(D0);
  for (const key of cards) for (const w of P.worldsOf(D, key)) for (const v of [1, 2]) {
    const c = P.card(D, key, { variant: v }); if (P.variantOf(c, w) !== v) continue;
    const x = P.chestOf(c, w), a = P.build(D, SN, key, w, { variant: v }), b = P.build(D0, SN, key, w, { variant: v });
    if (!x || x === 'cleavage') { assert.equal(a, b, key + ' ' + w + ' ' + v + '안 cleavage 는 글자 그대로'); continue; }
    const la = a.split('\n'), lb = b.split('\n'); assert.equal(la.length, lb.length, key + ' 줄 수');
    const dl = la.filter((l, i) => l !== lb[i]); assert(dl.length === 1 && /^Exposure \(/.test(dl[0]), key + ' ' + w + ' ' + v + '안 — 노출 줄만 다르다: ' + dl.map(l => l.slice(0, 40)).join(' | '));
    diffN++;
  }
  /* 구조판(3절 철학 칸) · kv 판 · 메카 가슴 창 · GPT 칸 채우기 틀(1안 노출이 고정 줄로 — 바뀐 글 그대로) */
  const D2 = JSON.parse(JSON.stringify(D)), fe2 = D2.nations.find(n => n.key === 'fe'), K = 'fe';
  delete fe2.struct;   /* 손글 칸(struct)이 있으면 구조판 3절 철학 칸은 손글이 쥐어 기본 노출을 안 붙인다(옛 규칙) — 노출이 붙는 꼴을 보려고 뺀 사본 */
  fe2.look.alt.worlds.mecha.chest = 'sideboob'; fe2.look.worlds.fantasy.chest = 'underboob'; fe2.look.alt.worlds.fantasy.chest = 'cleavage';
  const mech = P.build(D2, LONG, K, 'mecha', { style: 'kr_mmorpg', variant: 2 });
  assert(mech.includes(SBW + ';') && !/framed by the chest plates/.test(mech.split('\n').find(l => /^Exposure/.test(l)) || ''), '메카 가슴 창 — 창 자리만 window 글로');
  assert(P.build(D2, SN, K, 'mecha', { style: 'mmorpg2d', variant: 2 }).includes(SBW), '구조판 3절');
  assert(P.build(D2, SN, K, 'mecha', { style: 'kv_jp_paint', variant: 2 }).includes(SBW), 'kv 판');
  const tpl = P.worldFillTemplate(D2, SN, K, 'fantasy', { style: SN.default }), brief = P.buildWorldFree(D2, SN, K, 'fantasy', { style: SN.default });
  assert(tpl.includes(U) && brief.includes(U) && !/natural cleavage/.test(brief), 'GPT 칸 채우기 틀 · 주문 — 1안 재단 글이 고정 노출 줄로 — ' + K);
  assert(!P.build(D2, SN, K, 'fantasy', { variant: 2 }).includes(U), '2안 cleavage 는 그대로');
  console.log('PASS 가슴 재단: 언더붑 ' + cnt.underboob + ' · 사이드붑 ' + cnt.sideboob + ' · 노출 줄만 다름 ' + diffN + ' · 함수 · 메카 꼬리 · 구조판 · kv · GPT 틀 · 기록');
}
