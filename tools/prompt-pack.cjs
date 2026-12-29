#!/usr/bin/env node
/* 지시문 묶음 — 브라우저 없이 생성기와 같은 지시문·기록을 파일로(2026-10-31, game-atelier 의 tools/prompt-pack.cjs 를 원소 꼴로 — 그쪽은 pkm 에서).
   GPT 세션은 브라우저를 못 띄운다 — 생성기 화면(lib/studio.js)이 부르는 조립부(lib/prompt-element.js 의 build · buildCasual)를
   같은 값으로 불러, 한 카드의 자리(사는 세계마다 세계 그림 한 장 + 일상컷 여덟 장(2026-11-30 — 전엔 일곱, 계획기 plan.json 의 칸 그대로) — IMAGE_RULES 2절)의 지시문과 기록을 쓴다.
   기록(<자리>-ui.json)은 생성기 「기록 내보내기」 와 같은 꼴에 생성기 저장값(storage)을 더한 것 — 그 storage 를 생성기에 넣으면 같은 지시문이 나온다(tests/prompt-pack-screen.cjs).

   node tools/prompt-pack.cjs init <카드> --dir <작업 폴더> [--style <화풍 열쇠>] [--plan <세계 하나의 plan.json> …]
     작업 폴더에 settings.json(고칠 수 있는 칸만)을 만든다 — 이미 있으면 덮지 않고 멈춘다.
     --plan 은 일상컷 계획기(tools/casual-plan.cjs <카드> --world <세계> --out)의 plan.json — 세계마다 하나, 여럿 준다. 일상 컷의 선택값은 계획에서만 온다.
   node tools/prompt-pack.cjs build --dir <작업 폴더>
     settings.json 을 읽어 자리마다 <자리>-prompt.txt · <자리>-ui.json 과 차례표 INDEX.md 를 쓴다.
     세계 그림 자리는 여섯 장 몫(2026-11-29 사용자 「세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장. 총 6장으로 바꿔줘」) — <세계>-prompt.txt · -ui.json(우리 1안, 늘 1안),
     카드에 2안(설계표 look.alt)이 있으면 <세계>-prompt2.txt · -ui2.json(우리 2안), GPT 설계 주문 <세계>-free.txt. 2안이 없으면(2026-11-29 기본 화풍 새 판 뒤로는 없다 — 모든 카드에 2안) 1안 둘 + GPT 둘 — 2안은 python3 tools/element-design.py alt <카드>.
     일상컷 자리는 설계표의 고른 안(look.pick)으로 짓는다 — 2안을 골랐으면 element-design.py pick 뒤에 다시 build.
     틀린 칸(없는 열쇠 · 표에 없는 값 · 사유 없는 직접 입력 · 그 카드가 안 사는 세계 · 계획에 없는 컷)이 하나라도 있으면 아무것도 쓰지 않고 1 로 끝난다.
   node tools/prompt-pack.cjs submit <채운 일상컷 지시문 파일> [--out <파일>]
     자유 설계 칸(2026-12-15) — 「…」 를 채운 지시문에서 설계 주문 줄을 뺀 제출본 <파일>-submit.txt 를 쓴다. 그림은 이 글로 그리고, 기록 generation.free_prompt 에 채운 지시문 통째, submitted_prompt 에 이 글.

   자리 — <세계>(세계 그림 — 첨부 없이 한 장씩) · <세계>-casualN(일상컷 — 그 세계 그림 첨부). 화풍은 기본(data/style.json default) — init --style 로 둘째 화풍(2026-12-29 watercolor_backlight), build 는 settings.json 의 style 을 따른다. 고칠 수 있는 칸:
     worlds.<세계>   notes(scene · outfit · custom — 직접 입력, why) · look(params · faceDesignOn · silhouetteOn · exposure — 표에 없는 외형은 직접 입력이라 why) ·
                     shot(scene — 설계표 장면 변주 열쇠 · time · pose · expr · frame(실루엣 — 세계마다 제 갈래 · free · 비우면 카드 설계값 sil.<세계>) — 표의 값)
     casual.<자리>   scene · outfit · custom(직접 입력 — why) · exposure(moderate · low — 그 컷만 피부 노출 축을 낮춘다, why 필요) · color(옷 색 갈래 — 비우면 계획. 계획과 다른 갈래면 그 안 구체 색은 조립부가 정한다) · denier(d40 · d60 · d80 · none) ·
                     situ(none — 상황 노출 컷 · 갈래 자유 컷이 노출을 낮춰도 막혔을 때만 상황을 뺀다, why 필요) · 나머지는 계획 그대로
                     자유 설계 칸(계획의 sfree — 옷 자유 · 갈래 자유)은 지시문의 FREE DESIGN 덩어리를 맡은 쪽이 채워 그린다(채운 글은 기록 generation.free_prompt · free_design)
                     게임 코스프레 칸(2026-11-15)은 옷 색 · 데니어 · 상황이 없다 — 캐릭터는 계획기가 정한다(2026-11-16 — 등장인물 많은 게임도). 옛 계획의 1회차 pick 칸만
                     Outfit 줄 「… (…)」 를 맡은 쪽이 채우고, 고를 캐릭터가 더 없으면 <자리>-again-prompt.txt(2회차 몫).
                     그린 코스프레는 기록 generation.cosplay = { game, character, cut }(INDEX.md 안내)
     세계 그림의 노출은 worlds.<세계>.look.exposure. 낮추는 것은 필터 거절 뒤 노출 낮추기(사용자 2026-11-01 「필터 문제로 막히면 재시도 후, 노출 수위를 낮춰가며 재시도로」 — IMAGE_RULES 1절) 에만 */
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/casual-tree.js', 'lib/casual-tree-v2.js', 'lib/temper.js', 'lib/prompt-element.js']) vm.runInContext(read(f), ctx);
/* 기질(2026-12-03, lib/temper.js — 생성기 화면과 같이 표 · 기질을 넣는다. 없으면 지시문 그대로) */
{ const rj = f => { try { return JSON.parse(read(f)); } catch (e) { return null; } }; ctx.window.AtelierTemper.use({ table: rj('data/temper.json'), cast: rj('data/temper-cast.json') }); }
const T = ctx.window.AtelierSpec, C2 = ctx.window.AtelierCasualTreeV2, P = ctx.window.AtelierPrompt;
const D = JSON.parse(process.env.ELEMENT_DESIGN_FILE ? fs.readFileSync(process.env.ELEMENT_DESIGN_FILE, 'utf8') : read('data/element-design.json')), S = JSON.parse(read('data/style.json'));   /* ELEMENT_DESIGN_FILE — 검사용 설계표 사본(2026-11-30, tools/prompt-snapshot.cjs · tests/prompt-snapshot.cjs — 삼국지 SAM_DESIGN_FILE 과 같이) */
const tree = JSON.parse(read('data/casual-tree.json')), tree2 = JSON.parse(read('data/casual-tree-v2.json'));
const Deal = require('./gpt-deal.cjs');   /* GPT 설계 안마다의 몫(2026-12-28) */
/* 화풍(2026-12-29) — init 은 --style, build 는 settings.json 의 style. 없으면 ELEMENT_STYLE · 기본. 계획기(casual-plan)와 같은 값이어야 해서 환경 변수로 넘긴다 */
if (require.main === module) {
  const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : ''; }, f = arg('--dir') && path.join(arg('--dir'), 'settings.json');
  const st = arg('--style') || (process.argv[2] === 'build' && f && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).style : '');
  if (st) process.env.ELEMENT_STYLE = st;
}
const PLAN = require('./casual-plan.cjs'), STYLE = PLAN.STYLE;
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const DEFS = (T.PARAM_DEFS || []).filter(d => T.IDENTITY_GROUPS.includes(d.group) && !T.IDENTITY_EXCLUDED.includes(d.key));
const keys = rows => rows.map(r => Array.isArray(r) ? r[0] : r.key).filter(v => v && v !== '__custom__');
const TEXT = T.NOTES.map(n => n.id);
const SHOT = { scene: null, time: T.WORLD_TIMES, pose: T.WORLD_POSES, expr: Object.keys(T.EXPRESSION_DETAIL || {}).map(k => [k]), frame: null };   /* frame — 실루엣(2026-11-09, 세계마다 제 갈래 · free · 비우면 카드 설계값) */
const FIXED = { overall_intensity: 'strong', skin_exposure: 'bold' };

function cardOf(key) { return PLAN.cardOf(key); }
const worldFile = (key, w) => P.fileName(key, w, STYLE);
/* 자리 — 세계마다 세계 그림, 그 뒤에 그 세계의 일상컷(계획에서) */
function slots(card, plans) {
  const out = [];
  for (const w of card.worlds) {
    out.push({ slot: w, kind: 'world', world: w, attach: [] });
    for (const p of plans.filter(p => p.world === w)) for (const c of p.cuts) out.push({ slot: w + '-casual' + c.n, kind: 'casual', world: w, attach: [worldFile(card.key, w)], cut: c });
  }
  return out;
}
const readPlans = list => (list || []).map(f => ({ ...JSON.parse(fs.readFileSync(f, 'utf8')), path: path.resolve(f) }));

function initSettings(card, planPaths) {
  const plans = readPlans(planPaths);
  for (const p of plans) {
    if (p.card !== card.key) throw new Error('계획이 다른 카드 것이다: ' + p.card);
    if (!card.worlds.includes(p.world)) throw new Error(card.key + ' 는 ' + p.world + ' 에 안 산다');
  }
  if (new Set(plans.map(p => p.world)).size !== plans.length) throw new Error('한 세계에 계획 하나');
  return {
    _: 'tools/prompt-pack.cjs 의 설정 — 고칠 수 있는 칸만 있다. 직접 입력(글 칸 · 표에 없는 외형)엔 why 에 까닭을 적는다. 고친 뒤 build',
    card: card.key, style: STYLE, plans: plans.map(p => p.path),
    worlds: Object.fromEntries(card.worlds.map(w => [w, { notes: {}, look: { params: {}, faceDesignOn: true, silhouetteOn: true, exposure: T.EXPOSURE_DEFAULT }, shot: {}, why: '' }])),
    casual: Object.fromEntries(slots(card, plans).filter(s => s.kind === 'casual').map(s => [s.slot, { scene: '', outfit: '', custom: '', color: '', denier: '', situ: '', why: '' }]))
  };
}

function validate(set, card, plans) {
  const errs = [], list = slots(card, plans);
  const unknown = (obj, allowed, where) => Object.keys(obj || {}).forEach(k => { if (!allowed.includes(k)) errs.push(where + ' 에 없는 칸 ' + k); });
  if (set.card !== card.key) errs.push('settings.card 가 ' + card.key + ' 가 아니다');
  if (set.style !== STYLE) errs.push('settings.style 이 이번 화풍(' + STYLE + ')과 다르다 — init 때 --style 로 정한다');
  unknown(set.worlds, card.worlds, 'worlds');
  for (const w of card.worlds) {
    const x = (set.worlds || {})[w], where = 'worlds.' + w;
    if (!x) { errs.push(where + ' 가 없다'); continue; }
    unknown(x, ['notes', 'look', 'shot', 'why'], where);
    unknown(x.notes, TEXT, where + '.notes');
    let manual = TEXT.some(k => ((x.notes || {})[k] || '').trim());
    const l = x.look || {};
    unknown(l, ['params', 'faceDesignOn', 'silhouetteOn', 'exposure'], where + '.look');
    if (!T.EXPOSURE_KEYS.includes(l.exposure)) errs.push(where + '.look.exposure 는 ' + T.EXPOSURE_KEYS.map(k => k || "''").join(' · ') + ' 중 하나');
    for (const k of ['faceDesignOn', 'silhouetteOn']) if (typeof l[k] !== 'boolean') errs.push(where + '.look.' + k + ' 는 true · false');
    for (const [k, v] of Object.entries(l.params || {})) {
      const base = k.replace(/_custom$/, ''), d = DEFS.find(x => x.key === base);
      if (!d) { errs.push(where + '.look.params 에 없는 외형 ' + k); continue; }
      if (typeof v !== 'string' || !v) { errs.push(where + '.look.params.' + k + ' 는 글'); continue; }
      if (k !== base) { manual = true; if ((l.params || {})[base] !== '__custom__') errs.push(where + '.look.params.' + k + ' 는 ' + base + ' 가 __custom__ 일 때만'); continue; }
      if (v === '__custom__') { if (!((l.params || {})[k + '_custom'] || '').trim()) errs.push(where + '.look.params.' + k + '_custom 이 비었다'); continue; }
      if (!keys(d.options).includes(v) && !(T.COLOR_KEYS[k] && /^#[0-9a-f]{6}$/i.test(v))) errs.push(where + '.look.params.' + k + ' 의 값 ' + v + ' 가 표에 없다(직접 입력은 __custom__ + ' + k + '_custom)');
    }
    unknown(x.shot, Object.keys(SHOT), where + '.shot');
    const sh = x.shot || {}, norm = P.normShot(D, card.key, w, sh);
    for (const k of Object.keys(SHOT)) if (sh[k] && norm[k] !== sh[k]) errs.push(where + '.shot.' + k + ' 의 값 ' + sh[k] + ' 가 표에 없다');
    if (manual && !(x.why || '').trim()) errs.push(where + ' 에 직접 입력이 있는데 why 가 비었다');
  }
  const cs = list.filter(s => s.kind === 'casual').map(s => s.slot);
  unknown(set.casual, cs, 'casual');
  for (const s of cs) {
    const x = (set.casual || {})[s];
    if (!x) { errs.push('casual.' + s + ' 가 없다'); continue; }
    unknown(x, [...TEXT, 'exposure', 'color', 'denier', 'situ', 'why'], 'casual.' + s);
    if (x.color != null && x.color !== '' && !(T.CASUAL.colors || []).some(g => g.key === x.color)) errs.push('casual.' + s + '.color 는 ' + T.CASUAL.colors.map(g => g.key).join(' · ') + ' 중 하나(비우면 계획기가 고른 갈래)');
    if (x.denier != null && x.denier !== '' && x.denier !== 'none' && !(T.CASUAL.deniers || []).some(g => g.key === x.denier)) errs.push('casual.' + s + '.denier 는 ' + T.CASUAL.deniers.map(g => g.key).join(' · ') + ' · none 중 하나');
    if (x.situ != null && x.situ !== '') { if (x.situ !== 'none') errs.push('casual.' + s + '.situ 는 none(빼기)만 — 상황은 계획기가 정한다'); else if (!(x.why || '').trim()) errs.push('casual.' + s + '.situ 를 뺐는데 why(막힌 까닭)가 비었다'); }
    if (x.exposure != null && x.exposure !== '') { if (!['moderate', 'low'].includes(x.exposure)) errs.push('casual.' + s + '.exposure 는 moderate · low(낮추기만)'); else if (!(x.why || '').trim()) errs.push('casual.' + s + '.exposure 를 낮췄는데 why(막힌 까닭)가 비었다'); }
    if (TEXT.some(k => (x[k] || '').trim()) && !(x.why || '').trim()) errs.push('casual.' + s + ' 에 직접 입력이 있는데 why 가 비었다');
  }
  for (const p of plans) {
    if (p.card !== card.key || !card.worlds.includes(p.world)) { errs.push('계획 ' + p.path + ' 이 이 카드 · 세계 것이 아니다'); continue; }
    if (p.style && p.style !== STYLE) errs.push('계획 ' + p.world + ' 의 화풍 ' + p.style + ' 가 이번 화풍(' + STYLE + ')이 아니다');
    for (const cut of p.cuts) {
      if (cut.sfree) continue;   /* 자유 설계 칸은 장면을 짜지 않는다(2026-11-11) */
      const { n, ...sc } = cut, fixed = C2.repair(C2.make(tree2, tree), { ...sc }, card.g);
      for (const k of C2.ORDER) if ((fixed[k] || '') !== (sc[k] || '')) errs.push(`계획 ${p.world} 컷 ${n} 의 ${k}=${sc[k]} 가 트리에 안 맞는다`);
    }
  }
  return errs;
}

/* 생성기 저장값(lib/studio.js 의 save() 꼴) — 그 카드 · 세계 · 자리 하나 */
function storageOf(card, s, x, scene, variant) {
  const nk = card.key + '|' + (s.kind === 'casual' ? 'casual' : s.world);
  const st = { card: card.key, out: s.kind === 'casual' ? 'casual' : 'world', world: s.world, style: STYLE, notes: {}, looks: {}, shots: {}, variants: {}, walked: {}, casualN: s.cut ? s.cut.n : 1, scenes: {} };
  if (s.kind === 'world') { st.notes[nk] = x.notes || {}; st.looks[nk] = x.look; st.shots[nk] = P.normShot(D, card.key, s.world, x.shot); st.variants[nk] = variant || 1; }   /* 우리 1안 · 2안(2026-11-29) — 생성기가 같은 안을 짓는다 */
  if (scene) st.scenes[card.key] = scene;
  return st;
}
function recordOf(card, set, s, variant) {
  if (s.kind === 'world') {
    const v = variant || 1, x = set.worlds[s.world], opts = { style: STYLE, notes: x.notes || {}, look: x.look, shot: P.normShot(D, card.key, s.world, x.shot), variant: v };   /* 세계 그림은 늘 안을 박는다 — <세계>-prompt.txt 는 1안(고른 안이 2안이어도) */
    return { ...P.record(D, S, card.key, s.world, opts), record: `records/${card.key}/${s.world}.${STYLE}-ui.json`, storage: storageOf(card, s, x, null, v) };
  }
  const { n, ...cut } = s.cut, x = set.casual[s.slot];
  const scene = { ...cut, axes: { ...FIXED, ...(cut.axes || {}) }, aspect: cut.aspect || '2:3', unlocked: cut.unlocked || [] };   /* 화면비는 계획대로(2026-11-23 — 옛 계획은 2:3) */
  for (const k of TEXT) if ((x[k] || '').trim()) scene[k] = x[k]; else delete scene[k];
  if (x.exposure) scene.axes.skin_exposure = x.exposure;
  if (x.color) { if (x.color !== scene.color) delete scene.shade; scene.color = x.color; delete scene.wcol; }   /* 옷 색을 손으로 주면 세계컷 색(2026-12-11)은 뺀다 — 색 두 벌이 안 붙게 */   /* 옷 색 · 데니어 · 상황(2026-11-09 삼국지에서). 묶음을 바꾸면 계획의 shade 는 버린다 — 조립부가 카드 · 세계 · 번호로 그 묶음 안 하나(2026-11-16) */
  if (x.denier === 'none') delete scene.denier; else if (x.denier) scene.denier = x.denier;
  if (x.situ === 'none') { delete scene.situ; delete scene.gsitu; }
  return { ...P.casualRecord(D, S, card.key, scene, { world: s.world, style: STYLE, tree, tree2, cosplay: PLAN.COSPLAY, refFree: PLAN.refFree(card.key, s.world), variant: PLAN.refVariant(card.key, s.world) }, n), record: PLAN.recordRel(card.key, s.world, n), storage: storageOf(card, s, x, scene) };
}

const hasAlt = card => !!P.altOf(P.card(D, card.key));
/* 그 자리의 그림 크기(2026-11-23) — 세계 그림은 2:3, 일상컷은 기록의 scene.aspect(계획) */
const sizeOf = (s, rec) => { const a = s.kind === 'world' ? '2:3' : ((rec.scene || {}).aspect || '2:3'), wh = C2.aspectSize({ v2: tree2, v1: tree }, a); return a + ' ' + wh[0] + '×' + wh[1]; };
function build(dir) {
  const set = JSON.parse(fs.readFileSync(path.join(dir, 'settings.json'), 'utf8'));
  const card = cardOf(set.card), plans = readPlans(set.plans);
  const errs = validate(set, card, plans);
  if (errs.length) { for (const e of errs) console.error('  X ' + e); console.error('settings.json 에 ' + errs.length + ' 가지 — 아무것도 안 썼다'); return 1; }
  const out = slots(card, plans).map(s => ({ s, rec: recordOf(card, set, s) }));
  for (const { s, rec } of out) if (!rec.prompt) { console.error('  X ' + s.slot + ' 지시문이 비었다'); return 1; }
  for (const { s, rec } of out) {
    fs.writeFileSync(path.join(dir, s.slot + '-prompt.txt'), rec.prompt);
    fs.writeFileSync(path.join(dir, s.slot + '-ui.json'), JSON.stringify(rec, null, 1) + '\n');
    /* 우리 2안(2026-11-29) — 2안이 있으면 <세계>-prompt2.txt · -ui2.json. GPT 임의 설계 주문(2026-11-09) — 세계 그림 자리마다 <세계>-free.txt */
    if (s.kind === 'world' && hasAlt(card)) { const r2 = recordOf(card, set, s, 2); fs.writeFileSync(path.join(dir, s.slot + '-prompt2.txt'), r2.prompt); fs.writeFileSync(path.join(dir, s.slot + '-ui2.json'), JSON.stringify(r2, null, 1) + '\n'); }
    if (s.kind === 'world') fs.writeFileSync(path.join(dir, s.slot + '-free.txt'), P.buildWorldFree(D, S, card.key, s.world, { style: STYLE, dealt: Deal.brief({ P, D, T }, card.key, s.world), near: require('./design-near.cjs').near(card.key, s.world) }));
    /* 게임 코스프레 1회차 칸의 2회차 몫(2026-11-15) — 고를 캐릭터가 더 없을 때 이 지시문 */
    if (s.kind === 'casual' && rec.scene && rec.scene.cosplay && rec.scene.cosplay.again) {
      const a = PLAN.againScene(rec.scene); fs.writeFileSync(path.join(dir, s.slot + '-again-prompt.txt'), P.buildCasual(D, S, card.key, a, { world: s.world, style: STYLE, tree, tree2, cosplay: PLAN.COSPLAY }));
    }
  }
  /* 옷 목록(2026-11-09 「일상컷도 우리쪽 의상자료를 참고하라고해서 여기 없는걸 선택하라고 하자」) — 옷 자유 컷은 이 목록에 없는 옷을 짓는다 */
  fs.writeFileSync(path.join(dir, 'outfit-catalog.md'), '# Our outfit catalog — every outfit type we already use for casual cuts\n\nFor a free-design cut, design an outfit that is NOT on this list.\n\n' + (tree.outfits || []).map(f => '## ' + f.key + ' — ' + f.en + '\n' + (f.items || []).map(i => '- ' + i.en).join('\n')).join('\n\n') + '\n');
  const alt = hasAlt(card);
  const rows = out.map(({ s, rec }, i) => `| ${i + 1} | ${s.slot} | ${s.kind === 'world' ? '세계 그림 1안 `' + s.slot + '-prompt.txt`(첨부 없이 — 시트 1 · 2번)' : s.cut.sfree ? (s.cut.gfree ? '일상 — 갈래 자유(덩어리 채우기)' : '일상 — 옷 자유(덩어리 채우기)') : PLAN.isCosplay(s.cut) ? (s.cut.cosplay && !s.cut.cosplay.character ? '일상 — 게임 코스프레 옛 1회차(캐릭터 채우기)' : '일상 — 게임 코스프레') : '일상(버전2)'} | ${s.attach.join(' + ') || '없음'} | ${sizeOf(s, rec)} | ${rec.file} | ${rec.record} | ${sha(rec.prompt).slice(0, 12)} |` +
    (s.kind !== 'world' ? '' : (alt ? `\n| ${i + 1} | ${s.slot} | 세계 그림 2안 \`${s.slot}-prompt2.txt\`(첨부 없이 — 시트 3 · 4번, 기록은 -ui2.json) | 없음 | ${sizeOf(s, rec)} | ${rec.file} | ${rec.record} | ${sha(recordOf(card, set, s, 2).prompt).slice(0, 12)} |` : '') +
      `\n| ${i + 1} | ${s.slot} | GPT 설계 \`${s.slot}-free.txt\` 채우기(첨부 없이 — 시트 ${alt ? '5 · 6' : '3 · 4'}번, 설계마다 한 장) | 없음 | ${sizeOf(s, rec)} | ${rec.file} | ${rec.record} | — |`));
  fs.writeFileSync(path.join(dir, 'INDEX.md'), `# ${card.key}(${card.c.ko}) — 지시문 묶음\n\n만든 때 ${new Date().toISOString()} · 화풍 ${STYLE} · 사는 세계 ${card.worlds.join(' · ')} · 계획 ${plans.map(p => p.world).join(' · ') || '없음(일상 자리 없음)'}\n\n` +
    '**세계 그림 → 멈춤 → 일상컷**(2026-11-09 삼국지와 같이 · **2026-11-29 여섯 장** — 사용자 「세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장. 총 6장으로 바꿔줘」). 세계 그림은 세계마다 **여섯 장**(기준 그림 없이 한 장씩) — **1 · 2번 = 우리 1안 `<세계>-prompt.txt` 두 번, 3 · 4번 = 우리 2안 `<세계>-prompt2.txt` 두 번, 5번 = GPT 설계 1, 6번 = GPT 설계 2**(`<세계>-free.txt` 를 채운 두 설계를 한 장씩). 2안은 설계표 `look.alt` — 1안과 얼굴 칸 · 헤어스타일 · 앞머리 · 머리색 · 체형 · 의상 실루엣이 다 다른 같은 사람(머리 · 눈 색은 팔레트 안, 나이 · 표정 · 성질 · 팔레트 · 노출 · 구도는 그대로). 2안이 없는 카드(그린 카드)는 `<세계>-prompt2.txt` 가 없다 — 1 · 2번 1안, 3 · 4번 GPT 1 · 2(2안이 필요하면 `python3 tools/element-design.py alt <카드>` 뒤 다시 build).\n\n' +
    '**GPT 설계 주문**(칸 채우기 — 2026-11-18 사용자 「세계컷은 gpt한테 너무 위임하면 안되겠다」, 2026-11-29 「B6 추천대로 1,2랑 우리설계 다 다르게 · B7 고정 해제 · B8 넣어줘 · B9 체형만 꼭 바꾸게」): 주문 아래 우리 1안 지시문을 통째로 주고 표시한 칸만 채운다. **값은 주문서 「Shares」 의 제 설계 몫에서만 고른다**(2026-12-28 — 다른 설계 몫 · 목록 밖은 걸린다) — [HAIRSTYLE: …](우리 1안 · 2안과 다르게) · [HAIR COLOUR: …](설계 1 은 우리 1안 색 · 설계 2 는 2안 색, 글 그대로 — 2026-12-10) · [COSTUME SILHOUETTE: …](원소 성격 묶음에서 우리 1안 · 2안 것 말고 하나, 글 그대로 — 주민은 대신 Costume variation 줄, 물건이 의상을 이끄는 채로 구성을 다르게) · Design idea 는 반드시 · [BUILD: …](우리 체형 목록에서 우리 1안 · 2안 것 말고 하나, 글 그대로) · Face 줄은 얼굴 칸 열하나(인상 · 피부 · 얼굴형 · 광대 · 눈 모양 · 눈 간격 · 눈매 디테일 · 눈 색 · 눈썹 · 코 · 입 — 칸마다 목록 글 그대로, 우리 1안 · 2안 것은 목록에 없다. 피부 · 눈 색만 우리 것도 되고, 광대 · 눈 간격 · 눈매 디테일은 끝의 수수한 값도 된다. 두 장도 칸마다 서로 다르게, 웃는 입은 목록에 없다). 표정 줄은 고쳐도 되고 Stance and hands · Setting detail 은 채우거나 지운다. 나머지 줄은 글자 그대로, 첫 줄 SUMMARY:, 두 장은 헤어스타일 · 머리색 · 체형 · 의상이 서로 다르게. `node tools/world-fill-check.cjs <카드> <세계> <채운 글> [--other <다른 장>] [--design 1|2]` 이 본다. **세 세계 설계는 서로 겹치지 않게**(2026-11-27 「gpt 설계가 3가지 세계에서 겹치지 않게 해줘」 → 「얼굴 조합만 다르게」, 2026-11-29 우리 설계도) — 다른 세계 GPT 설계, 사는 세계 전부의 우리 1안 · 2안과 헤어스타일 · 실루엣이 같으면 안 되고 얼굴 칸 넷 이상 같아도 안 된다(머리 갈래는 주문마다 세계끼리, 우리 1안 · 2안 갈래와도 다르게 나눠 두었다). 채운 글을 한 폴더에 `<세계>-gpt1.txt` · `<세계>-gpt2.txt` 로 두면 검사가 다른 세계 글과 견준다.\n\n' +
    '**여섯 장을 「1 · 2 우리 1안 / 3 · 4 우리 2안 / 5 GPT 1 / 6 GPT 2」 로 붙여 보이고 멈추고 묻는다** — 고르기 전엔 일상컷으로 넘어가지 않고 세계 그림도 올리지 않는다. 고른 장만 올리고 기록에 어느 설계인지 `generation.design` = `"ours1"`(1 · 2번 — 기록 바탕 `<세계>-ui.json`) · `"ours2"`(3 · 4번 — 기록 바탕 `<세계>-ui2.json`) · `"gpt1"`(5번) · `"gpt2"`(6번)를 남긴다(옛 기록의 `gpt_free` · `plan` 은 그대로 읽힌다). GPT 설계면 설계 요약 `generation.summary`(지시문 첫 줄 `SUMMARY:` 그대로, 다음 주문의 비슷한 등록작 찾기 `tools/design-near.cjs` 가 읽는다) · 실제로 넘긴 지시문 `generation.free_prompt` · `generation.hair_family`. **2안을 골랐으면** `python3 tools/element-design.py pick <카드> <세계> 2` 로 설계표 `look.pick` 에 적고(GPT 세션은 설계표를 커밋하지 않는다 — 글 원본 가드가 되돌린다, 그림 등록 워크플로가 기록의 ours2 를 보고 적어 커밋한다) 그 세계 일상컷 계획 · 묶음을 다시 짓는다(`casual-plan.cjs <카드> --world <세계>` → 이 묶음 `build`) — 일상컷 체형 줄 · 머리 연출이 2안을 따른다.\n\n' +
    '**GPT 설계 세계 그림을 골랐으면 일상컷의 체형 줄을 바꾼다**(2026-11-15, 삼국지와 같이). 일상컷 지시문의 `Figure: <체형 글> — keep this exact build …` 줄(긴 꼴은 `FIGURE:`)은 우리 설계 세계 그림 몫이다 — GPT 설계 장을 골랐으면 그 세계 일상컷마다 이 줄 하나만 `Figure: keep her exact build from the attached image, neither slimmer nor fuller.`(긴 꼴은 `FIGURE: …`)로 바꿔 넘기고(다른 줄은 그대로), 기록에 `refDesign: "gpt_free"` 를 적는다. GPT 설계의 몸은 GPT 가 정했으니 설계표 체형 글과 부딪치지 않게 그림의 몸만 지킨다. 이 바꿈은 프롬프트 임의 수정 금지의 정해 둔 사유다. **같은 때 `World colours:` 줄**(세계컷 색 컷 — 2026-12-11, 우리 설계 팔레트 글이 든 줄)이 있으면 그 줄도 팔레트 글 없는 판 `' + ((T.CASUAL.worldCut || {}).colourFree || '') + '` 로 바꾼다 — GPT 설계 옷의 색은 첨부 그림이 쥔다.\n\n' +
    '**일상컷 자유 설계 칸 두 장**(2026-11-11 — 사용자 「장소·활동·자세·구도·의상을 자유롭게 설계해줘 … 필수갈래랑 상황노출 두개를 묶어서 이렇게 가자. 그리고 지금 맡겨놓은 일상컷 1장도 같이 이런식으로」) — 계획에 「옷 자유」 · 「갈래 자유」 로 적힌 컷은 장면 줄 대신 `FREE DESIGN:` 덩어리다. 그 사람(아래 Her element 줄 · 첨부 그림)에서 출발해 장소 · 활동 · 자세 · 구도 · 의상을 지어 **덩어리의 「…」 줄(Place · Activity · Pose · Framing · Outfit)을 채운 뒤** 그린다 — 「Recent scenes to avoid」 와 비슷한 장면은 피하고, 옷은 이 묶음의 `outfit-catalog.md`(우리가 쓰는 옷 전부)에 **없는 것**. 갈래 자유 컷은 `Outfit family (required)` · `Situation (required)` 두 줄을 둘 다 지킨다. 덩어리 밖의 줄(얼굴 · 화풍 · 몸 · 첨부 그림)은 낱말 하나 고치지 않는다. **그릴 때는 `node tools/prompt-pack.cjs submit <채운 지시문 파일>` 이 쓰는 제출본(`-submit.txt` — 설계 주문 줄을 뺀 글, 2026-12-15 지시문 검토 4묶음)을 그림 모델에 넘긴다** — Framing 이 출력과 다른 비율 · 방향을 말하면 거절하니 고쳐 다시. 채운 글은 기록에 남긴다 — `generation.free_prompt`(채운 지시문 통째) · `generation.free_design`(채운 덩어리) · `generation.submitted_prompt`(넘긴 제출본), `casual-plan.cjs --check` 가 본다.\n\n' +
    '**게임 코스프레 컷**(2026-11-15 — 일상컷 필수 셋째, 전엔 상황 노출) — 계획에 「게임 코스프레」 로 적힌 컷은 의상 자체가 그 게임 캐릭터를 드러내는 코스튬 컷이다(그녀가 그 캐릭터의 코스프레를 입은 것 — 얼굴 · 머리색 · 몸은 첨부 그림 그대로). 게임 · 캐릭터 이름이 지시문에 들어가는 것은 이 갈래만의 예외(사용자 결정). 기록에 **`generation.cosplay = { "game": "<게임 열쇠>", "character": "<그린 캐릭터 영어 이름>", "cut": "<재단 열쇠>" }`** 를 꼭 남긴다 — 세 공방(pkm · 원소 · 삼국지)이 이 칸과 아직 안 그린 계획 파일의 예약을 합쳐 읽어 다음에 남은 인원 무게의 게임 · 안 쓰고 예약도 안 된 캐릭터 · 재단을 고른다(`casual-plan.cjs --check` 가 본다). 캐릭터는 **계획기가 정한다**(2026-11-16 — 등장인물 많은 게임도, 여자 캐릭터 두 배 무게 · 남자 캐릭터는 크로스플레이).\n' +
    '- **2026-12-01 — 게임 / 애니 · 만화 번갈아**: 코스프레 한 장을 게임(data/game-cosplay.json)과 애니 · 만화 작품(data/anime-cosplay.json)이 카드마다 번갈아 맡는다(`scene.cosplay.source` — game · anime, `game` 칸엔 작품 열쇠가 그대로). 재단은 스물넷(노출 열일곱 + 덮는 일곱), 성인 캐릭터의 덮는 재단은 성인 판(en_adult). 수위 낮춤 캐릭터(modest)는 덮는 재단만 · 자세는 자연스럽게(핀업 · 상황 노출 없음) — Outfit 줄의 modest 글 그대로. Outfit 줄 다음 **Signature 줄**(그 캐릭터의 가장 알아볼 만한 소품 · 디테일 하나)을 꼭 살린다. 기록 `generation.cosplay` 는 같은 꼴(작품이면 game 에 작품 열쇠).\n' +
    '- 새 계획의 칸은 다 Outfit 줄에 캐릭터 이름이 이미 있다(주인공 하나 게임 · 등장인물 많은 게임 1회차 · 2회차): 지시문 그대로 그리고 기록에 그 캐릭터 · 재단(장면 `scene.cosplay` 의 character · cut)을 옮긴다. 캐릭터를 바꾸지 않는다.\n' +
    '- **옛 계획에만 — 1회차 pick 칸**(2026-11-16 전에 짠 계획, Outfit 줄이 `Outfit: … (a daring adult cosplay of one character of your choice from <게임> — not any of these already used: …)` 로 시작. 그리기 전에 `casual-plan.cjs <카드> --world <세계> --recosplay` 로 새 규칙의 캐릭터를 정해 두는 것이 먼저 — 그대로 그릴 때만 이 절): 그 게임의 등장인물 가운데 **목록(`already used`)에 없는 캐릭터 하나**를 맡은 쪽(GPT 세션은 GPT, API 길은 Claude)이 고르고, 그 줄의 「… (…)」 부분을 `a daring adult cosplay of <캐릭터 이름> from <게임> — <그 의상의 알아볼 색 · 조각>, <괄호 안의 cut as … 글 그대로>` 로 바꿔 넘긴다(쉼표 뒤 노출 · 몸 글과 다른 줄은 낱말 하나 고치지 않는다). 기록 `generation.cosplay.character` 에 채운 이름, `generation.free_prompt` 에 실제로 넘긴 지시문 통째.\n' +
    '- **2회차로 넘길 때**(옛 pick 칸만) — 그 게임에서 목록에 없는 캐릭터를 더 못 고르겠으면(다 썼거나 알아볼 만한 캐릭터가 없으면) 새로 지어내지 말고 같은 자리의 `<자리>-again-prompt.txt`(계획기가 쓴 캐릭터 중 덜 입은 하나 · 아직 안 입은 재단을 정해 둔 지시문)를 그대로 그린다 — 기록 `generation.cosplay` 는 그 지시문의 캐릭터 · 재단. 그 파일이 없으면(쓴 캐릭터가 아직 없음) 1회차로 고른다.\n\n' +
    '차례대로 그린다. 「크기」 칸은 표준 크기다 — 같은 비율로 더 크게 온 그림(ChatGPT 화면의 1:1 1254×1254 등)은 맞는 그림이니 다시 만들지 말고, WebP 로 바꿀 때 표준 크기로 줄인다(2026-11-24). 세계 그림은 기준 그림 없이 한 장씩, 일상컷은 그 세계 그림(이 세션의 원본, 이미 등록된 것이면 그림 저장소의 webp)을 붙인다. `<자리>-prompt.txt` 를 고치지 않고 그대로 낸다(임의 설계 주문으로 제 지시문을 쓰는 것 · 자유 설계 칸의 덩어리를 채우는 것 · 게임 코스프레 1회차 칸의 「… (…)」 를 채우는 것만 예외).\n\n' +
    '| 차례 | 자리 | 갈래 | 첨부 | 크기 | 올릴 파일 | 기록 자리 | 지시문 sha256 |\n|---|---|---|---|---|---|---|---|\n' + rows.join('\n') + '\n');
  console.log(`${card.key}(${card.c.ko}) — ${out.length} 자리 → ${dir}`);
  return 0;
}

/* 자유 설계 제출본(2026-12-15 지시문 검토 4묶음, 사용자 「4번 묶음 진행」) — 「…」 를 채운 일상컷 지시문 → 그림 모델에 보낼 글(설계 주문 줄 — 머리 · 피할 최근 장면 · 자주 쓴 소품 · 사건 종류 · 기질 · 옷 갈래 … — 을 뺀 것,
   lib/casual-tree-v2.js freeSubmit). 채운 줄이 빠졌거나 Framing 이 출력과 다른 비율 · 방향을 말하면(freeCheck — 검토 I118) 쓰지 않고 1. 기록: free_prompt = 채운 지시문 통째, submitted_prompt = 이 글 */
function submit(file, out) {
  const text = fs.readFileSync(file, 'utf8').replace(/\s+$/, '');
  if (!/^FREE DESIGN: /m.test(text)) { console.error('FREE DESIGN 덩어리가 없다 — 자유 설계 칸만 제출본을 만든다: ' + file); return 1; }
  const errs = C2.freeCheck(text);
  if (errs.length) { console.error('틀림\n  ' + errs.join('\n  ')); return 1; }
  const sub = C2.freeSubmit(text), dst = out || file.replace(/(\.txt)?$/, '-submit.txt'), w = s => s.split(/\s+/).filter(Boolean).length;
  fs.writeFileSync(dst, sub + '\n');
  console.log('→ ' + dst + ' — ' + w(sub) + ' 낱말(채운 지시문 ' + w(text) + ')');
  return 0;
}
function main(argv) {
  const cmd = argv[0], o = { plan: [] };
  for (let i = 1; i < argv.length; i++) {
    if (argv[i] === '--plan') o.plan.push(argv[++i]); else if (argv[i].startsWith('--')) o[argv[i].slice(2)] = argv[++i]; else o.key = argv[i];
  }
  if (cmd === 'submit') return submit(o.key, o.out);
  if (!o.dir || !['init', 'build'].includes(cmd)) { console.error(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 20).join('\n')); return 2; }
  if (cmd === 'build') return build(o.dir);
  const card = cardOf(o.key), f = path.join(o.dir, 'settings.json');
  if (fs.existsSync(f)) { console.error(f + ' 가 이미 있다 — 덮지 않는다'); return 1; }
  fs.mkdirSync(o.dir, { recursive: true });
  fs.writeFileSync(f, JSON.stringify(initSettings(card, o.plan), null, 1) + '\n');
  console.log('→ ' + f);
  return 0;
}
module.exports = { slots, initSettings, validate, recordOf, build, cardOf };
if (require.main === module) { try { process.exit(main(process.argv.slice(2))); } catch (e) { console.error(e.message); process.exit(1); } }
