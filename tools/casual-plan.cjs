#!/usr/bin/env node
const CO = require('../lib/cosplay-outfits.js');
/* 일상컷 묶음 계획 — 한 카드의 한 세계 일상컷 여덟 장(2026-11-30 — 전엔 일곱)을 서로 겹치지 않게 한 번에 짠다.
   2026-11-30 사용자 「인물 사건은 필수로 나오게 하는게 좋을거 같고, 갈래나 의상 등의 늘은거에 비해 일상컷 수가 적으니 최대 생성 이미지수를 한장씩 더 만드는걸로 할까?」 →
   여덟 장 = 장면 컷 여섯(필수 셋 + 보통 장면 컷 셋 — 하나 더) + 자유 설계 칸 둘(7 옷 자유 · 8 갈래 자유), 장면 컷 한 장엔 늘 인물 사건 하나(needChar — 아래 사건 절).
   옛 일곱 장 이하 묶음(옛 판 · 이미 그린 기록 · 짠 계획)은 그대로 통과하고, 계획기 · 잠금은 기본 화풍(새 판)만 세니 옛 판 묶음을 여덟로 채우지 않는다(--slots 로 시킬 때만).
   2026-11-09 삼국지 공방의 계획기를 원소 꼴로 옮겼다(사용자 「element 쪽도 생성기 구조 sam 쪽에 맞추자. 간결버전에 일상컷도 간결, 갈래추가」 — 전엔 다섯 장 · 필수 한 장 이상).
   원소는 세계마다 다른 사람이라 **세계마다 일곱 장**(그 세계 그림을 참고 그림으로 — 2026-11-11 사용자 「한 장 더 생성하게 해서 필수갈래 또는 상황 노출을 더 그리게 추가해줘. 그럼 일상컷은 총 7장 되는거야」, 전엔 여섯).
   일곱 장 = 장면 컷 다섯(아래 묶음 규칙) + 자유 설계 칸 둘(sfree — 장면 줄을 짜지 않고 T.FREE_DESIGN 덩어리, 사용자 같은 날 「장소·활동·자세·구도·의상을 자유롭게 설계해줘 …
   필수갈래랑 상황노출 두개를 묶어서 이렇게 가자. 그리고 지금 맡겨놓은 일상컷 1장도 같이 이런식으로」): 옷 자유 칸(ofree — 묶는 것 없음, 목록에 없는 옷) ·
   갈래 자유 칸(gfree — 필수 노출 갈래 하나(큰 범위만, 노출 갈래 컷과 다른 것) + 상황은 열기 gsitu 'free' — GPT 가 짓되 우리 넷이 아닌 것 먼저, 2026-11-11 「상황도 열어주자」). 두 칸엔 최근 장면(recent — 그림 저장소 기록의 최근 여덟 + 같은 묶음의 장면 컷)을 적는다. 생성기(lib/studio.js)와 같은 lib/casual-tree-v2.js · lib/prompt-element.js 로 칸마다 장면을 고르고,
   생성기 「기록 내보내기」 와 같은 꼴의 기록(<세계>-casualN.<화풍>-ui.json)과 지시문을 쓴다. 지키는 묶음 규칙(한 세계 묶음 안, 장면 컷끼리 — IMAGE_RULES 2절):
     - 세 장은 정해 둔 갈래 — 노출 갈래 한 장(란제리풍 · 수영복 · 역할극 의상 — 카드마다 돌려 가며) + 나라 안 갈래 한 장(나라의 방 · 목욕탕 · 지붕 · 여관 · 서재 · 부엌 · 야영지 · 정원 · 다리 · 사원 · 숲길 · 나루에서
       홈웨어 · 란제리 · 목욕 차림 · 수영복) + 게임 코스프레 한 장(2026-11-15 — 전엔 상황 노출. 의상 자체가 그 게임 캐릭터를 드러내는 코스튬 컷, 목록 data/game-cosplay.json,
       게임 · 캐릭터 · 재단은 세 공방(pkm · 원소 · 삼국지) 그림 저장소의 쓴 기록을 합쳐 덜 쓴 쪽부터 — pickCosplay. 지금 현실 · 무대·환상의 코스프레 행사 · 오락실 · 거실 · 침실 · 화보 스튜디오 · 무대,
       수영복 재단이면 물가도, 얼굴 클로즈업 아님), 서로 다른 컷. 상황 노출은 필수에서만 빠지고 장면 컷 한 장에 늘(SITU_RATE — 2026-11-16, 전엔 반쯤) · 갈래 자유 칸엔 그대로. 옛 묶음(상황 노출 필수 시절)은 그대로 통과
     - 장소는 서로 다르게, 장소 묶음은 두 번까지 · 의상 계열은 겹치지 않게(평상복만 두 번 · 동탄룩 한 장) · 시대는 한 가지 두 번까지, 네 시대(지금 현실 · 쓰임의 현장 · 나라 안 · 무대·환상) 다
     - 자세 추천은 서로 다르게 · 프레이밍은 서로 다르게(먼 컷 · 가까운 컷 하나씩은 꼭) · 몸 방향 한 가지는 두 번까지 · 머리 「어깨 너머」 는 한 장까지
     - 소품은 칸마다 다르게 · 그 원소의 물건(설계표 hold, 주민은 object)을 든 컷은 한두 장 · 마실 것은 한 장까지 · ⚠ 어색한 조합은 한 장까지
     - 옷 색 갈래 · 데니어(맞는 옷의 열에 여섯)를 나눠 준다. 갈래 안 구체 색(shade — 2026-11-16)은 덜 쓴 것 · 머리색과 다른 갈래 · 묶음 안 겹침 없이. 목욕 차림은 덜 고르고 세계 셋 통틀어 한 장
     - 카드 사이에서도 안 쓴 트리 쪽 먼저(--usage, 기본 옆의 element-atelier-img/records) — 한 번도 안 쓴 값은 무게 12, 쓴 값은 1/(1+횟수)³
     - 세계끼리 · 묶음끼리 같은 장소 · 같은 자세 추천 · 같은 옷은 안 된다
   이미 그림이 있는 번호는 짜지 않고, 그 세계의 기록(--records)은 겹침 검사에만 쓴다 — 여섯 장을 다 그린 옛 묶음은 그대로 통과하고 다음 계획 때 일곱째(갈래 자유) 칸만 짜진다.
   --check 는 자유 설계 칸 기록에 채운 설계(generation.free_prompt)가, 게임 코스프레 칸 기록에 그린 코스프레(generation.cosplay)가 있는지도 본다.

     2026-12-17(일상컷 반복 줄이기 — 신수 공방에서 옮김): --usage · --cosplay-usage · --shade-usage 에 사본 · 요약 · 색인 폴더를 주지 않는다 — 그림 저장소 element-atelier-img 를 옆에 받아 기본값으로.
     없는 폴더 · 일상컷 기록 꼴이 하나도 없는 폴더 · 다른 카드 컷을 하나도 못 센 쓴 횟수는 멈춘다(readGaps). 일부러 비우는 길은 none 하나. 읽은 수는 plan.json read.usage · read.cosplay · 기록 read.
     새로 짜는 장면 컷엔 판 vary(표 data/casual-variety.json) — 묶음 안 그려 놓으면 같은 곳 · 같은 자세 꼴 두 번 없음, 쏠림 상한 감점, 보조 축(날씨 · 빛 · 깊이 · 시점 · 화면 자리 · 순간) 늘 고르기. 옛 계획 · 기록(vary 없음)은 그대로 통과
     node tools/casual-plan.cjs <카드> --world <세계>|all [--fresh] [--slots 1,2,3] [--records <그림 저장소>/records/<카드>] [--seed N] [--out <폴더>] [--usage <폴더>|none] [--cosplay-usage <저장소,…>|none] [--shade-usage <저장소,…>|none]
     node tools/casual-plan.cjs <카드> --world <세계> --check <기록 폴더> [--from N]   # 올리기 전
     node tools/casual-plan.cjs <카드> --world <세계>|all --recosplay [--records <폴더>] [--out <폴더>] [--seed N]   # 옛 계획의 안 그린 코스프레 칸만 새 규칙으로(2026-11-16)
     --style <화풍 열쇠> — 기본이 아닌 화풍(2026-12-29, data/style.json — 예: watercolor_backlight)의 묶음. 기록 · 등록부 · 파일 이름을 다 그 화풍으로 센다
     node tools/casual-plan.cjs --recosplay-list [--img <그림 저장소>]   # 계획은 있는데 아직 안 그린 pick 칸(카드 · 세계 · 번호) — 바꾸지 않는다 */
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), os = require('node:os');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/casual-tree.js', 'lib/casual-tree-v2.js', 'lib/temper.js', 'lib/prompt-element.js']) vm.runInContext(read(f), ctx);
/* 기질(2026-12-03 — lib/temper.js · data/temper.json 은 네 공방 같은 사본) — vm 안에선 표 · 기질을 스스로 못 읽어 여기서 넣는다. 파일이 없으면 기질 없음(계획 · 지시문 그대로) */
const readJSON = f => { try { return JSON.parse(read(f)); } catch (e) { return null; } };
ctx.window.AtelierTemper.use({ table: readJSON('data/temper.json'), cast: readJSON('data/temper-cast.json') });
const T = ctx.window.AtelierSpec, CT = ctx.window.AtelierCasualTree, C2 = ctx.window.AtelierCasualTreeV2, P = ctx.window.AtelierPrompt;
const D = JSON.parse(process.env.ELEMENT_DESIGN_FILE ? fs.readFileSync(process.env.ELEMENT_DESIGN_FILE, 'utf8') : read('data/element-design.json')), S = JSON.parse(read('data/style.json'));   /* ELEMENT_DESIGN_FILE — 검사용 설계표 사본(2026-11-30, tools/prompt-snapshot.cjs · tests/prompt-snapshot.cjs — 삼국지 SAM_DESIGN_FILE 과 같이) */
const tree = JSON.parse(read('data/casual-tree.json')), tree2 = JSON.parse(read('data/casual-tree-v2.json'));
/* 2026-11-30 여덟 장(사용자 「…최대 생성 이미지수를 한장씩 더 만드는걸로 할까?」 — 보통 장면 컷 하나 더, 필수 갈래 · 자유 설계 칸은 그대로). 전엔 일곱(2026-11-11 「…그럼 일상컷은 총 7장 되는거야」 — 일곱째는 갈래 자유 칸),
   그 전 여섯(2026-11-09 「일상컷 생성수를 6장으로 늘려줘」) · 다섯. 이 수는 기본 화풍(2026-12-01 셋째 판 anime_25d_paint — 아직 일상컷이 없다)의 새 계획 몫이다 — 옛 판의 일곱 장 묶음은 계획기가 안 본다 */
/* 화풍 — 기본(data/style.json default). 둘째 화풍(2026-12-29 watercolor_backlight)은 --style <열쇠>(이 도구를 바로 돌릴 때) 또는 환경 변수 ELEMENT_STYLE(prompt-pack 이 넘긴다). 내린 화풍 · 없는 열쇠는 멈춘다 */
function pickStyle(st) { const x = (S.styles || {})[st]; if (!x || x.retired) throw new Error('쓸 수 없는 화풍: ' + st + ' — data/style.json 의 열쇠(내린 것 빼고)'); return st; }
const styleArg = require.main === module ? process.argv.indexOf('--style') : -1;
const T2 = C2.make(tree2, tree), STYLE = pickStyle((styleArg > 0 ? process.argv[styleArg + 1] : process.env.ELEMENT_STYLE) || S['default']), CASUAL_N = 8;
/* 상황 노출 · 옷 자유는 여섯 장 묶음부터(옛 다섯 장 묶음은 그 전), 갈래 자유는 일곱 장 묶음부터(옛 여섯 장 묶음은 그대로 통과 — 다음 계획 때 일곱째 칸만 짠다),
   인물 사건 필수는 여덟 장 묶음부터(CHAR_FROM — 2026-11-30 새 계획. 옛 일곱 장 이하 묶음은 없어도 통과) */
const SITU_FROM = 6, OFREE_FROM = 6, GFREE_FROM = 7, CHAR_FROM = 8, RECENT_N = 8;
/* ══ 보이는 꼴 · 보조 축 · 쏠림 상한(2026-12-17 사용자 「같은 옵션이 배정되더라도 장면이 다르게 구성되도록 생성룰을 개선」 → 「원소공방에도 5단계까지 적용해줘」 — 신수 공방에서 옮긴 다섯 단계 가운데 2 · 3단계).
   표 data/casual-variety.json(이 공방 몫 — casual-tree*.json 은 화풍공방 공통 원본이 열쇠 단위로 합쳐지는 표라 따로 둔다): similar_places(그려 놓으면 같은 곳인 장소 묶음) · similar_presets(자세 꼴 열쇠) · caps(쏠림 상한) · aux(보조 축).
   새로 짜는 장면 컷에 판(vary)을 적고, 묶음 규칙(check)은 판이 적힌 컷에만 새 규칙을 본다 — 옛 계획 · 옛 기록은 그대로 통과한다.
   - 한 묶음 안에서 같은 장소 묶음 · 같은 자세 꼴은 두 번 없다(같은 장소 · 같은 추천 두 번 없음을 넓힌 것 — 후보에서 먼저 거른다). 쓴 횟수 무게도 열쇠와 함께 묶음 · 꼴의 다른 식구가 쓴 횟수를 본다.
   - 쏠림 상한 — 묶음 장면 컷에서 서기 · 받침 없음 · 눈높이 카메라 · 카메라 보기 · 머리 = 몸 방향이 상한에 차면 그 뒤 컷이 그 꼴을 고를 무게를 깎는다(caps.weight — 막지 않는다). 필수 칸(노출 · 나라 안 · 코스프레)은 반만.
   - 보조 축(날씨 · 빛 방향 · 깊이 · 시점 · 화면 자리 · 작은 순간) — 되는 컷엔 늘 고른다(auxize). 막히면(둘째 판까지 다 버림) 셋째 판(loose)이 새 묶음 규칙만 풀고 짠다(varyLoose) */
const VAR = (() => { try { return JSON.parse(read('data/casual-variety.json')); } catch (e) { return {}; } })(), VARY = Number(VAR.version) || 0;
const SIMILAR = ((VAR.similar_places || {}).groups) || {};
const SIBS = new Map();
/* 그 세계에서 그 장소와 그려 놓으면 같은 곳(묶음 worlds 가 있으면 그 세계에서만) */
function placeSibs(place, world) {
  const k = world + '|' + place;
  if (!SIBS.has(k)) { const s = new Set(); for (const g of Object.values(SIMILAR)) { if (!g || !Array.isArray(g.places) || (g.worlds && !g.worlds.includes(world)) || !g.places.includes(place)) continue; g.places.forEach(x => { if (x !== place) s.add(x); }); } SIBS.set(k, s); }
  return SIBS.get(k);
}
const looksSame = (a, b, world) => !!a && !!b && a !== b && placeSibs(a, world).has(b);
/* 자세 꼴 열쇠 — 표 similar_presets: fields 차례로, hands 는 두 손의 자리(zone — 소품은 prop) 짝(좌우 무관), 나머지는 표의 값 묶기(없으면 값 그대로, '*' 는 그 밖 모두) */
const SHAPE_RULE = VAR.similar_presets || null;
const handZone = k => k === 'prop' ? 'prop' : (((tree2.hands || []).find(h => h.key === k) || {}).zone || k || '');
function shapeKey(p) {
  if (!SHAPE_RULE || !p) return '';
  return (SHAPE_RULE.fields || []).map(f => {
    if (f === 'hands') return [handZone(p.right), handZone(p.left)].sort().join('/');
    const v = p[f] || '', m = SHAPE_RULE[f];
    return m && typeof m === 'object' ? (v in m ? m[v] : '*' in m ? (v ? m['*'] : '') : v) : v;
  }).join('|');
}
const SHAPE_OF = new Map(), SHAPE_MEMBERS = new Map();
for (const p of tree2.presets || []) { const s = shapeKey(p); SHAPE_OF.set(p.key, s); if (s) SHAPE_MEMBERS.set(s, [...(SHAPE_MEMBERS.get(s) || []), p.key]); }
const shapeOfCut = c => !c ? '' : c.staging ? shapeKey(c) : (c.preset && SHAPE_OF.get(c.preset)) || '';   /* 방향형 컷(staging)은 다시 뽑은 몸 방향 · 카메라 · 시선으로(2026-12-17 4단계) */
/* 쏠림 — 표 caps 의 열쇠마다 그 컷이 그 꼴인가 */
const postureFam = k => ((tree2.postures || []).find(x => x.key === k) || {}).family || '';
const BIAS = { stand: c => postureFam(c.posture) === 'stand', support_none: c => c.support === 'none', camera_eye: c => c.camera === 'eye', gaze_camera: c => c.gaze === 'camera', head_with_body: c => c.head === 'with_body' };
const CAPS = Object.entries(VAR.caps || {}).filter(([k, n]) => BIAS[k] && Number.isFinite(n)), CAP_W = Number((VAR.caps || {}).weight) || 0.2;
/* 그 묶음 · 그 칸에서 아직 쓸 수 있는 장소 · 자세 추천(판이 있는 새 묶음만) — 비슷한 장소 · 같은 꼴은 후보에서 먼저 거르고, 쏠림 상한은 무게로(상한이 찬 꼴마다 CAP_W 를 곱한다).
   exempt 는 필수 칸 — 무게를 반만(제곱근) 깎는다 */
function varyRoom(card, done, exempt) {
  const world = card.world || '', sc = done.filter(c => c && !c.sfree), taken = sc.map(c => c.place).filter(Boolean);
  const shapes = new Set(sc.map(shapeOfCut).filter(Boolean)), presets = new Set(sc.map(c => c.preset).filter(Boolean));
  const full = CAPS.filter(([k, most]) => sc.filter(BIAS[k]).length >= most).map(([k]) => BIAS[k]), cw = exempt ? Math.sqrt(CAP_W) : CAP_W;
  return { place: p => !taken.some(q => looksSame(p, q, world)), preset: p => presets.has(p.key) || !shapes.has(SHAPE_OF.get(p.key)),
    weight: p => full.reduce((w, f) => f(p) ? w * cw : w, 1) };
}
/* 쓴 횟수 무게 — 묶음 · 꼴의 다른 식구가 쓴 횟수(열쇠 자기 횟수는 원래 무게가 본다). 식구가 안 썼으면 1, 썼으면 작아진다 */
const sibPlaceW = (U, p, world) => { let n = 0; placeSibs(p, world).forEach(q => { n += (U.place || {})[q] || 0; }); return n ? Math.sqrt(wOf(n) / WEIGHT_UNUSED) : 1; };
const sibShapeW = (U, k) => { let n = 0; for (const q of SHAPE_MEMBERS.get(SHAPE_OF.get(k)) || []) if (q !== k) n += (U.preset || {})[q] || 0; return n ? Math.sqrt(wOf(n) / WEIGHT_UNUSED) : 1; };

const EXPOSE_TYPES = ['lingerie', 'swimwear', 'roleplay'];   /* 노출 갈래 — 카드마다 돌려 가며 */
const FAR = ['full_body', 'environmental'], NEAR = ['waist_up', 'chest_up', 'face_close'];   /* 2026-11-23 허리 위도 가까운 컷(사용자 「클로즈업을 가슴 위 아니면 허리 위까지해서 같이 묶는」) — 얼굴 클로즈업 여섯에 몰려 쉿 · 브이가 자주 나왔다 */
const FRAMES = Object.keys(tree2.frames).filter(k => k !== 'note' && k !== 'detail');
/* 일상컷 표정 후보 — 일상컷에 어색한 것은 계획기가 고르지 않는다(사용자 2026-11-03 「표정 관련 문구가 과하게」 · 「다 해줘」):
   웃는 입에 무표정한 눈 · 지루함 · 졸림 · 지침 · 짜증 · 시큰둥 · 눈을 질끈 감은 웃음. 생성기에서 손으로 고르는 것은 그대로 된다 */
/* 2026-11-03 「일상컷쪽이 더 그래」 — 빼는 목록 대신 고르는 목록으로. GPT 세션의 image_gen 은 결연함을 노려봄으로, 으쓱 · 장난을 한쪽 눈썹 + 비웃음으로,
   크게 웃음을 벌린 입으로, 호기심을 치켜든 눈썹으로, 관능을 반쯤 감은 눈으로 키웠다. 일상컷은 은은한 표정 열일곱에서만 */
const EXPR_CASUAL = ['calm', 'soft_smile', 'gentle', 'amused', 'pensive', 'wistful', 'nostalgic', 'confident', 'proud', 'focused', 'half_smile', 'candid', 'relieved',
  'wink', 'sensual', 'serious', 'curious', 'lip_bite', 'heavy_lidded', 'knowing_smirk', 'pout', 'pout_kiss'];   /* 같은 날 사용자 「윙크, 관능, 진지, 호기심 정도는 일상컷에 넣어줘」 */
/* 입술 내밀기(눈 뜨고 · 눈 감고, 2026-12-09 사용자 「포즈에 입술내밀기(눈뜨고,감고), 볼에 손가락 하나 귀엽게 찌르기, 손하트 …」) — 그 표정을 적은 추천(입술 내밀기 · 볼 콕 · 꽃받침)에서만 고른다.
   기질 반응이 표정 줄을 대신하므로 이 표정인 컷은 반응을 안 붙인다(temperCuts) */
const EXPR_PRESET_ONLY = ['pout', 'pout_kiss'];
/* 입술 깨물기 · 나른한 눈 · 비웃는 미소(2026-11-27 사용자 「도발적이고 뇌쇄적인 포즈나 의상」 → 「1~4다 넣어주고」)는 도발적인 옷(옷 특징 allure — 란제리 · 수영복 · 목욕 · 저녁 · 화보 · 드레이프 · 역할극)에서만 */
const EXPR_ALLURE = ['lip_bite', 'heavy_lidded', 'knowing_smirk'];
const EXPR_SKIP = Object.keys(tree2.expressions || {}).filter(k => !EXPR_CASUAL.includes(k));
const EXPRS = EXPR_CASUAL.filter(k => (tree2.expressions || {})[k]);
const ERA_WEIGHT = { now: 5, site: 2, nation: 2, fantasy: 1 };
/* 한 묶음의 시대 몫 — 지금 현실 둘 · 세계 안 · 역사의 자리 · 무대·환상 하나씩(2026-11-02 사용자 「지금 현실 비중을 높여줘」 —
   기록 159장 중 지금 현실이 31장(19%)이고 세계 안이 88장이었다. 안 쓴 장소 51 곳이 다 지금 현실에 있다). 칸마다 「쓴 수 ÷ 몫」 이 가장 낮은 시대부터 */
/* 2026-11-09 여섯 장 — 하나 더는 무대·환상(새 계열 모험가 · 신화 드레이프가 사는 곳). 한 시대 두 장까지(check)라 지금 현실은 둘 그대로.
   2026-11-11 일곱 장 — 장면 컷은 다섯(자유 설계 칸 둘은 시대를 안 짠다), 몫은 그대로 두고 덜 쓴 시대부터 */
const ERA_QUOTA = { now: 2, nation: 1, site: 1, fantasy: 2 };
const FIXED_AXES = { overall_intensity: 'strong', skin_exposure: 'bold' };
const DRINKS = ['cup', 'drink_glass', 'water_bottle', 'teapot'];
/* 상황 노출(사용자 2026-11-09 「1번 내용을 필수갈래에 넣어줘. 그러면 필수컷이 3장은 확정」) — 장면 컷 한 장, 노출 갈래 · 세계 안 갈래와 다른 컷에
   젖은 옷 · 바람 · 반쯤 푼 차림 · 흘러내린 어깨끈 중 그 옷에 맞는 것 하나(T.CASUAL.situations). 다른 세계 묶음이 쓴 상황은 뒤로 */
const SITUS = (T.CASUAL.situations || []).map(x => x.key);
const SITU_NO_FRAME = ['face_close'];   /* 얼굴 클로즈업엔 옷이 안 보여 상황이 안 산다(손상향 시험 계획 — 젖은 옷이 클로즈업에) */
/* 상황 노출은 2026-11-15 부터 필수가 아니다(셋째 필수는 게임 코스프레) — 장면 컷 한 장에 이 비율로 얹는다(일반 컷에선 그대로 나올 수 있다 — 사용자 결정) */
const SITU_RATE = 1;   /* 2026-11-16 사용자 「늘 1장은 나오게 맞춰줘」 — 반쯤(0.5)에서 늘. 맞는 옷의 일반 컷이 없으면 건너뛴다 */

/* ══ 게임 코스프레(2026-11-15 사용자 — 세 공방(pkm · 원소 · 삼국지) 일상컷 필수 갈래, 게임공방의 「주인공 · 마스코트 코스튬」 을 옮김. 필수에서 상황 노출을 내리고 이것을 올린다).
   목록 data/game-cosplay.json(원본 game-atelier — 고치지 않는다): 게임 스물넷(주인공 하나 many: false — character · outfit 정해짐 / 등장인물 많음 many: true — roster) · 재단 열하나(cuts) · 글 셋(text).
   고르는 규칙 — 「캐릭터 + 재단」 묶음이 한 단위, 쓴 기록은 세 공방을 합쳐 센다(cosplayUsage):
     1. 게임은 남은 인원의 제곱근 무게로 무작위(2026-11-15 「케릭터 수 많은 게임일수록 더 많이 선택되게」 → B — 처음엔 LoL 약 19% · 주인공 하나 게임 각 약 1.5%)(다 찬 게임은 빠진다) 2. 주인공 하나 게임 — 그 주인공이 아직 안 입은 재단 → text.fixed
     3. 등장인물 많은 게임 1회차(목록 characters 가운데 아직 안 쓰고 예약도 안 된 캐릭터가 있을 때) — 계획기가 그 가운데 무작위로 정한다(여자 캐릭터 무게 2 · 남자 1 — 남자는 크로스플레이),
        재단은 그 게임에서 덜 쓴 것 → text.assigned(2026-11-16 사용자 「삼국지 공방에서만 벌써 오버워치 메르시가 4케릭터안에서 2번이나」 → 「응 그래」 — 전엔 그리는 쪽이 고르는 text.pick 「…」 이라
        미리 짠 계획끼리 서로 못 보고 유명한 캐릭터를 되풀이했다). pick 칸은 새 계획에서 안 쓴다 — 옛 계획(아직 안 그린 것)을 위해 조립 · 묶음 안내 · withAgain 은 남긴다(--recosplay 로 다시 정할 수 있다)
     4. 2회차(목록의 캐릭터를 모두 쓰거나 예약했을 때) — 쓴 캐릭터 중 덜 입은 하나와 그 캐릭터가 아직 안 입은 재단 → text.again. 다 차면 그 게임은 빠진다.
   「쓴 것」 = 세 공방 그림 저장소의 그린 기록(generation.cosplay) + 아직 안 그린 계획 파일의 예약(cosplay 의 character 가 찬 것 — cosplayUsage 가 같이 읽는다, 같은 카드 · 세계 · 번호는 한 번).
   장면 칸 cosplay = { game, character, cut, round, used?, again? }(옛 pick 이면 character 빈 칸), 그린 뒤 기록 generation.cosplay = { game, character, cut }.
   세 공방이 같은 꼴 — 함수 이름 cosplayUsage · pickCosplay · cosplayAgain, 칸 이름 scene.cosplay · generation.cosplay */
const COSPLAY = fs.existsSync(path.join(ROOT, 'data', 'game-cosplay.json')) ? JSON.parse(read('data/game-cosplay.json')) : { games: [], cuts: [], text: {} };
/* 게임 코스프레 사본이 원본(옆 game-atelier)과 다르면 알린다 — 게임을 더하고 sync 를 깜빡한 때(2026-11-16 사용자 「게임공방에 게임 자료를 늘리면 … 게임코스튬 갈래도 더 추가되게」) */
if (require.main === module) { try { const gcSrc = path.join(ROOT, '..', 'game-atelier', 'data', 'game-cosplay.json'), gcMine = path.join(ROOT, 'data', 'game-cosplay.json');
  if (fs.existsSync(gcSrc) && fs.existsSync(gcMine) && fs.readFileSync(gcSrc, 'utf8') !== fs.readFileSync(gcMine, 'utf8')) console.warn('경고: data/game-cosplay.json 이 게임공방 원본과 다르다(사본이 옛것) — 게임공방에서 node tools/game-cosplay.cjs sync 하고 이 저장소에서 커밋한다'); } catch (e) { /* 읽기 실패는 계획을 막지 않는다 */ } }
const COS_FAM = (tree.costume_required || {}).outfit || 'game_cosplay', COS_NO_FRAME = (tree.costume_required || {}).not_frames || ['face_close'];
const COS_CUTS = CO.active(COSPLAY).map(c => c.key), COS_ERAS = tree.eras.filter(e => (e.outfits || []).includes(COS_FAM)).map(e => e.key);
const COS_SWIM = (COSPLAY.cuts || []).filter(c => /\b(?:bikini|swimsuit)\b/i.test(c.en)).map(c => c.key);   /* 비키니 · 원피스 수영복 · 마이크로 비키니 · 수영복 버전 — 물가(수영장 · 해변)도 된다 */
/* ══ 애니 · 만화 코스프레(2026-12-01 사용자 「A안으로 해줘」) — 목록 data/anime-cosplay.json(원본 game-atelier tools/anime-cosplay.cjs — 고치지 않는다, 꼴은 게임 목록과 같고 목록 칸도 games = 작품).
   한 묶음의 코스프레 한 장을 게임 / 애니 · 만화가 번갈아 맡는다 — 그 카드(캐릭터)의 쓴 코스프레(그린 기록 + 계획 예약 + 이번에 짠 앞 세계)를 출처마다 세어 적은 쪽, 같으면 카드 · 세계 해시로(cosSourceFor).
   작품 열쇠는 게임 열쇠와 안 겹친다(목록 검사) — 쓴 기록 scene.cosplay.game 에 작품 열쇠가 그대로 들고 source: 'anime' 를 더 단다(옛 기록 source 없음 = game).
   재단 스물넷(cuts — 노출 열일곱 + 덮는 일곱 modest_ok): 캐릭터마다 cutsFor(수위 낮춤 modest 는 덮는 일곱만, 아니면 모두 — game-atelier tools/anime-cosplay.cjs 와 같다).
   성인 캐릭터는 덮는 재단이 넷에 하나쯤(COS_COVER_RATE — 원작 그대로 faithful 이 가장 잦게), 나머지는 노출 재단(사용자 「성인케릭터는 더 풀어줘」 · 「원작 그대로 재단을 모두에게 … 가끔」) — pickCut */
const ANIME = fs.existsSync(path.join(ROOT, 'data', 'anime-cosplay.json')) ? JSON.parse(read('data/anime-cosplay.json')) : { games: [], cuts: [], text: {} };
Object.defineProperty(COSPLAY, 'anime', { value: ANIME, enumerable: false });   /* 지시문 조립(lib/prompt-element.js cosplayText)이 opts.cosplay.anime 으로 작품을 찾는다 */
const COS_SOURCES = ['game', 'anime'], cosList = src => src === 'anime' ? ANIME : COSPLAY;
const ANIME_KEYS = new Set((ANIME.games || []).map(g => g.key));
const cosSourceOf = x => { const s = x && x.source; return s === 'anime' || s === 'game' ? s : (x && ANIME_KEYS.has(x.game) ? 'anime' : 'game'); };   /* 옛 기록(source 없음) — 게임 열쇠면 game */
const GAME_IX = new Map([...(ANIME.games || []), ...(COSPLAY.games || [])].map(g => [g.key, g]));
const cosGame = key => GAME_IX.get(key) || null;
const COS_COVER = new Set((COSPLAY.cuts || []).filter(c => c.modest_ok === true).map(c => c.key));
const COS_WATER_ONLY = COS_SWIM.filter(k => COS_COVER.has(k));   /* 덮는 「수영복 버전」 — 물가(수영장 · 해변)에서만 */
const COS_COVER_RATE = 0.25, COS_FAITHFUL = 'faithful', COS_FAITHFUL_W = 3;
/* 캐릭터 줄 — 목록 characters 에서 이름 · 다른 표기(aka)로. 주인공 하나 게임은 null */
const CHAR_IX = new Map();   /* 게임마다 이름 · 다른 표기 → 캐릭터 줄(한 번만 — 기록이 만 줄을 넘어 고르기마다 찾으면 느리다) */
const charIx = g => { let m = CHAR_IX.get(g); if (!m) { m = new Map(); for (const c of g.characters || []) for (const a of [c.name].concat(c.aka || [])) if (!m.has(normName(a))) m.set(normName(a), c); CHAR_IX.set(g, m); } return m; };
const cosChar = (g, name) => g && g.many ? charIx(g).get(normName(name)) || null : null;
/* 그 캐릭터가 입을 수 있는 재단 — modest 는 덮는 재단만(game-atelier cutsFor 와 같다) */
const cutsFor = (g, name) => { const ch = cosChar(g, name); return ch && ch.modest ? COS_CUTS.filter(k => COS_COVER.has(k)) : COS_CUTS; };
const cosModest = cs => { const ch = cs && cosChar(cosGame(cs.game), cs.character); return !!(ch && ch.modest); };
const isCosplay = c => !!c && c.ofam === COS_FAM;
const cosSituOk = c => isCosplay(c) && !cosModest(c.cosplay);   /* 코스프레 컷의 상황 노출 · 핀업 자세 — 성인 캐릭터만(2026-12-01) */
/* 덮는 재단의 성인 판(2026-12-01 사용자 「성인케릭터는 덮는재단 의상쪽의 수위를 기존 성인케릭 재단정도로 높여서도 나오게 해줘」) — 목록 en_adult 가 있는 재단은
   성인 캐릭터면 옷 gc_<재단>_adult(allure 받음 · 지시문은 en_adult), 수위 낮춤 캐릭터는 gc_<재단>(en). cosItemOf — 칸의 cosplay 로 옷 열쇠 */
const COS_ADULT = new Set((COSPLAY.cuts || []).filter(c => c.en_adult).map(c => c.key));
const cosItemOf = cs => cs && cs.outfit ? cs.outfit.key : cosItem((cs || {}).cut) + (COS_ADULT.has((cs || {}).cut) && !cosModest(cs) ? '_adult' : '');
const cosItem = cut => 'gc_' + cut, cutOfItem = item => ((CT.item(tree, COS_FAM, item) || {}).cut) || '';
const isWater = place => ((C2.place(T2, place) || {}).group) === 'water';
const cosCutOk = (cut, place) => isWater(place) ? COS_SWIM.includes(cut) : !COS_WATER_ONLY.includes(cut);
/* 코스프레 장소는 표에 그 계열을 적은 곳만(코스프레 행사 · 테마 행사장 · 오락실 · 거실 · 침실 · 화보 스튜디오 · 무대 · 물가) — 버전2 표의 새 장소(extra_places)는 계열 목록이 없어 다 열려 있다 */
const cosPlace = place => ((C2.place(T2, place) || {}).outfits || []).includes(COS_FAM);
/* 쓴 기록을 읽는 그림 저장소 — 이 공방 것만(2026-11-16 사용자 「공방별로 따로 두는건?」 → 「응 그렇게 진행해줘」 — 전엔 세 공방 합쳐 읽었는데 없는 저장소를 조용히 건너뛰었다.
   다른 공방과는 같은 캐릭터가 나올 수 있다). 없으면 계획기가 멈춘다 — cosplayReposOk */
const COSPLAY_ROOTS = ['element-atelier-img'].map(d => path.join(ROOT, '..', d));
/* 2026-12-17(일상컷 반복 줄이기 1단계 — 기록 참조 검증, 삼국 · 신수 readGaps 꼴): 전엔 --cosplay-usage 를 주면 이 검사를 건너뛰어 사본 · 요약 · 색인 폴더를 주고도 0컷 읽고 짰다.
   이제 준 폴더도 readGaps 로 본다 — 없는 폴더 · 일상컷 기록 꼴이 하나도 없는 폴더는 멈춘다. 일부러 비우는 길은 none 하나. --shade-usage 도 같은 폴더 꼴이라 같이 본다(flag) */
function cosplayReposOk(opt = {}, flag = 'cosplay-usage') {
  const spec = opt[flag];
  if (spec === 'none') return true;
  if (!spec) {
    const miss = COSPLAY_ROOTS.filter(d => !fs.existsSync(path.join(d, 'records')));
    if (miss.length) throw new Error('게임 코스프레 — 이 공방 그림 저장소가 없다: ' + miss.map(d => path.basename(d)).join(' · ') + ` — 옆 폴더에 받은 뒤 다시(쓴 캐릭터를 몰라 겹친다). 일부러 비우려면 --${flag} none`);
  }
  const errs = readGaps(spec ? String(spec).split(',').filter(Boolean) : COSPLAY_ROOTS, recordFiles, flag === 'shade-usage' ? '옷 색 기록(--shade-usage)' : '게임 코스프레 기록(--cosplay-usage)', '--' + flag);
  if (errs.length) throw new Error(errs.join('\n'));
  return true;
}
/* 받은 기록 폴더 목록이 온전한가(2026-12-17) → 걸림 글 목록(비면 통과). count(폴더) — 그 폴더의 일상컷 기록 파일 수.
   ① 목록이 비었다 ② 없는 폴더 ③ 폴더는 있는데 일상컷 기록 꼴이 하나도 없다(사본 · 요약 · 색인 폴더 — 쓴 횟수를 못 센다). 기록을 받는 그림 저장소가 하나(element-atelier-img)라 저장소 이름 일부만은 안 본다(삼국은 다섯) */
function readGaps(dirs, count, label, flag) {
  const list = [].concat(dirs || []).filter(Boolean), fix = `그림 저장소 element-atelier-img 를 코드 저장소 옆에 받고 git pull 한 뒤 ${flag} 없이 기본값으로 다시. 일부러 비우려면 ${flag} none`;
  if (!list.length) return [`${label} — 읽을 폴더가 없다 — ${fix}`];
  const errs = [], miss = list.filter(d => !fs.existsSync(d));
  if (miss.length) errs.push(`${label} — 없는 폴더: ${miss.join(' · ')} — ${fix}`);
  const empty = list.filter(d => fs.existsSync(d) && !count(d));
  if (empty.length) errs.push(`${label} — 이 폴더에는 일상컷 기록(<카드>/<세계>-casualN.<화풍>-ui.json)이 없다: ${empty.join(' · ')} — 사본 · 요약 · 색인 폴더는 쓴 횟수를 못 센다. ${fix}`);
  return errs;
}
/* 코스프레 · 옷 색이 읽는 꼴(cosplayUsage — 저장소면 records/ 아래, 아니면 그 폴더 아래 깊이 넷)의 일상컷 기록 파일 수 */
const SCENE_FILE = /-casual\d+\.[a-z0-9_]+-ui\.json$/;
function recordFiles(dir) {
  let n = 0;
  const walk = (d, depth) => { let es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; } for (const e of es) { if (e.isDirectory()) { if (depth < 3 && e.name !== 'history' && e.name !== '.git') walk(path.join(d, e.name), depth + 1); } else if (SCENE_FILE.test(e.name)) n++; } };
  walk(fs.existsSync(path.join(dir, 'records')) ? path.join(dir, 'records') : dir, 0);
  return n;
}
/* sceneUsage 가 세는 꼴(<폴더>/<카드>/<세계>-casualN.<화풍>-ui.json) 파일 수 — 폴더가 기록 폴더인지 보려고 */
function sceneFiles(dir) {
  let n = 0;
  try { for (const k of fs.readdirSync(dir, { withFileTypes: true })) if (k.isDirectory()) n += fs.readdirSync(path.join(dir, k.name)).filter(x => SCENE_FILE.test(x)).length; } catch (e) { /* 없음 */ }
  return n;
}
/* 한 기록의 코스프레 — generation.cosplay(그린 것), 없으면 scene.cosplay 의 character 가 찬 것 */
function cosplayRow(r) {
  const g = ((r || {}).generation || {}).cosplay, s = ((r || {}).scene || {}).cosplay, filled = x => x && x.game && String(x.character || '').trim();
  const x = filled(g) ? g : filled(s) ? s : null;
  return x ? { ...(x.outfit ? { outfit: x.outfit } : (s && s.outfit && s.game === x.game && s.cut === x.cut && String(s.character).trim() === String(x.character).trim() ? { outfit: s.outfit } : {})), game: x.game, character: String(x.character).trim(), cut: x.cut || '', source: cosSourceOf(x) } : null;
}
/* 계획 파일(2026-11-16 — 예약도 「쓴 것」): 원소 · 삼국지 records/<카드>/<세계>-casual-plan.json · <세계>-casualN-replan.json · <세계>-casualN.replanned.json
   (화풍 붙은 꼴 · casual7-plan 도). 옛 판을 남겨 둔 것(original · initial · before …)과 history 폴더는 지난 계획이라 안 센다 */
const PLAN_FILE = /casual\d*[-.](?:re)?plan(?:ned)?\b[^/]*\.json$/, PLAN_OLD = /original|initial|before/;
/* 그림 기록 파일 이름 → 세계 · 번호(원소 · 삼국지 <세계>-casualN.<화풍>-ui.json, pkm casualN-ui.json) */
const REC_FILE = /^(?:(.+?)-)?casual(\d+)(?:\.[a-z0-9_]+)?-ui\.json$/;
/* pkm 예약 — 그림 저장소 records/casual-reservations/<세션>.json(characters[].cuts[].cosplay) · 장부 records/casual-ledger.json 의 reserved 칸.
   예약은 나이와 상관없이 센다(2026-11-16 — pkm · 삼국지와 같게, 버려진 계획이라도 겹치지 않는 쪽), 등록된(done) 캐릭터의 예약은 뺀다 */
const PKM_RESERVE_HOURS = Infinity;
const cutNo = c => Number(c && (c.n != null ? c.n : c.cut));
/* 쓴 코스프레 — 세 공방 그림 저장소의 그린 기록 + 아직 안 그린 계획의 예약(2026-11-16 사용자 「응 그래」).
   기록: casual*.json 의 generation.cosplay(없으면 scene.cosplay 의 character 가 찬 것). 예약: 계획 파일 · pkm 예약 파일의 cosplay(character 가 찬 것, 옛 pick 빈 칸은 안 센다).
   같은 카드 · 세계 · 번호가 기록에 있으면(그렸다) 계획은 안 센다 · 같은 칸이 계획 파일 여럿에 있으면 다시 짠 것(replan) 하나만.
   skip — 「<카드 폴더>|<세계>」 목록: 지금 다시 짜는 카드 · 세계의 옛 계획은 예약으로 안 센다. plans: false 면 기록만. 줄마다 at(파일) · plan(예약이면 true) */
function cosplayUsage(roots = COSPLAY_ROOTS, { skip = [], plans = true, now = Date.now() } = {}) {
  const out = [], drawn = new Set(), planned = new Map(), skipSet = new Set(skip), rel = f => path.relative(path.join(ROOT, '..'), f);
  const readJSON = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
  const filled = x => x && x.game && String(x.character || '').trim() ? { ...(x.outfit ? { outfit: x.outfit } : {}), game: x.game, character: String(x.character).trim(), cut: x.cut || '', source: cosSourceOf(x) } : null;
  const pkm = [];
  const walk = (dir, depth, rootTag) => {
    let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const e of ents) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { if (e.name === 'casual-reservations') pkm.push(f); else if (depth < 3 && e.name !== 'history') walk(f, depth + 1, rootTag); continue; }
      const card = path.basename(dir), rm = REC_FILE.exec(e.name);
      if (rm) drawn.add(rootTag + '|' + card + '|' + (rm[1] || '') + '|' + Number(rm[2]));   /* 그렸다 — 그 번호의 계획은 끝난 것 */
      if (!/casual.*\.json$/.test(e.name)) continue;
      let txt; try { txt = fs.readFileSync(f, 'utf8'); } catch (er) { continue; }
      if (!txt.includes('"cosplay"')) continue;   /* 먼저 글로 거른다 — 세 공방 기록이 만 장이 넘는다 */
      let r; try { r = JSON.parse(txt); } catch (er) { continue; }
      if (PLAN_FILE.test(e.name)) {
        if (!plans || PLAN_OLD.test(e.name) || !Array.isArray(r.cuts)) continue;
        const world = r.world || (/^([^.-]+)[.-]/.exec(e.name) || [])[1] || '', re = /replan/.test(e.name) ? 1 : 0;
        if (skipSet.has(card + '|' + world)) continue;
        for (const c of r.cuts) {
          const x = filled(c && c.cosplay); if (!x) continue;
          const k = rootTag + '|' + card + '|' + world + '|' + cutNo(c), was = planned.get(k);
          if (!was || re >= was.re) planned.set(k, { ...x, card, at: rel(f), plan: true, re });
        }
        continue;
      }
      const row = cosplayRow(r); if (row) out.push({ ...row, card, at: rel(f) });   /* card — 출처 번갈기(cosSourceFor)가 그 카드 것을 센다 */
    }
  };
  for (const r of [].concat(roots || [])) walk(fs.existsSync(path.join(r, 'records')) ? path.join(r, 'records') : r, 0, r);
  for (const [k, x] of planned) if (!drawn.has(k)) { const { re, ...row } = x; out.push(row); }
  if (plans) for (const d of pkm) {   /* pkm 예약 */
    const ledger = readJSON(path.join(path.dirname(d), 'casual-ledger.json')) || {}, entries = ledger.entries || [];
    const done = new Set(entries.filter(e => e.status !== 'reserved').map(e => e.card));
    const fresh = at => { const t = Date.parse(at || ''); return !isNaN(t) && now - t < PKM_RESERVE_HOURS * 3600e3; };
    const rows = new Map();
    const take = (e, at, f) => { if (!e || done.has(e.card) || !fresh(e.at || at)) return;
      for (const c of e.cuts || []) { const x = filled(c && c.cosplay); if (x) rows.set(e.card + '|' + cutNo(c), { ...x, card: e.card, at: rel(f), plan: true }); } };
    entries.filter(e => e.status === 'reserved').forEach(e => take(e, e.at, path.join(path.dirname(d), 'casual-ledger.json')));
    let names = []; try { names = fs.readdirSync(d).filter(n => n.endsWith('.json')).sort(); } catch (e) { /* 없음 */ }
    for (const n of names) { const r = readJSON(path.join(d, n)); if (r) (r.characters || []).forEach(e => take(e, r.at, path.join(d, n))); }
    out.push(...rows.values());
  }
  return out;
}
/* ══ 옷 색 shade(2026-11-16 사용자 「수영복 중에 색이 분홍색으로 지정되어 있는게 있어?」 → 「응 너무 많아」 → 「응 그렇게 진행해줘」) — 묶음(c.color)은 그대로 고르고
   그 안 구체 색 하나(c.shade)를 정한다: 이 공방 그림 저장소에서 그 shade 를 쓴 수(그린 기록 scene.shade + 아직 안 그린 계획 파일의 cuts[].shade — 게임 코스프레 「쓴 것」 과 같은 곳 · 같은 거름)가
   적은 것 먼저(같으면 무작위) · 그 사람 머리색과 같은 갈래(hue)는 피함(다 피하면 피하지 않는다) · 한 묶음(그 세계) 안 같은 shade 두 번 금지 · 같은 hue 도 되도록 피함.
   shadeUsage — { <shade 열쇠>: 수 }. skip 은 지금 다시 짜는 「<카드>|<세계>」(그 옛 계획은 안 센다), plans: false 면 기록만 */
function shadeUsage(roots = COSPLAY_ROOTS, { skip = [], plans = true } = {}) {
  const out = {}, drawn = new Set(), planned = new Map(), skipSet = new Set(skip), add = k => { if (k) out[k] = (out[k] || 0) + 1; };
  const walk = (dir, depth, tag) => {
    let ents; try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const e of ents) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { if (depth < 3 && e.name !== 'history' && e.name !== 'casual-reservations') walk(f, depth + 1, tag); continue; }
      const card = path.basename(dir), rm = REC_FILE.exec(e.name);
      if (rm) drawn.add(tag + '|' + card + '|' + (rm[1] || '') + '|' + Number(rm[2]));
      if (!/casual.*\.json$/.test(e.name)) continue;
      let txt; try { txt = fs.readFileSync(f, 'utf8'); } catch (er) { continue; }
      if (!txt.includes('"shade"')) continue;
      let r; try { r = JSON.parse(txt); } catch (er) { continue; }
      if (PLAN_FILE.test(e.name)) {
        if (!plans || PLAN_OLD.test(e.name) || !Array.isArray(r.cuts)) continue;
        const world = r.world || (/^([^.-]+)[.-]/.exec(e.name) || [])[1] || '', re = /replan/.test(e.name) ? 1 : 0;
        if (skipSet.has(card + '|' + world)) continue;
        for (const c of r.cuts) { if (!c || !c.shade) continue; const k = tag + '|' + card + '|' + world + '|' + cutNo(c), was = planned.get(k); if (!was || re >= was.re) planned.set(k, { shade: c.shade, re }); }
        continue;
      }
      add(((r || {}).scene || {}).shade);
    }
  };
  for (const r of [].concat(roots || [])) walk(fs.existsSync(path.join(r, 'records')) ? path.join(r, 'records') : r, 0, r);
  for (const [k, x] of planned) if (!drawn.has(k)) add(x.shade);
  return out;
}
const normName = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
/* 게임마다 쓴 수 · 재단마다 쓴 수 · 캐릭터마다 입은 재단(이름은 글자 크기 · 빈칸을 무시하고 하나로) */
function cosplayTally(used) {
  used = CO.history(COSPLAY, used);
  const out = {};
  for (const u of used || []) {
    if (!u || !u.game) continue;
    const g = out[u.game] = out[u.game] || { n: 0, cuts: {}, chars: {} }; g.n++;
    if (u.cut) g.cuts[u.cut] = (g.cuts[u.cut] || 0) + 1;
    const gm = cosGame(u.game), ak0 = gm && gm.many ? cosChar(gm, u.character) : null, ak = ak0 && normName(ak0.name) !== normName(u.character) ? ak0 : null, nm = gm && !gm.many ? normName(gm.character) : normName(ak ? ak.name : u.character);   /* 다른 표기(aka — 2026-11-17)는 그 캐릭터 이름으로 */   /* 주인공 하나 게임은 기록 이름(Geralt · Geralt of Rivia)과 상관없이 그 주인공으로 센다(2026-11-16 pkm 과 같게) */
    if (nm) { const ch = g.chars[nm] = g.chars[nm] || { name: ak ? ak.name : String(u.character).trim(), cuts: new Set() }; if (u.cut) ch.cuts.add(u.cut); }
  }
  return out;
}
const EMPTY_TALLY = () => ({ n: 0, cuts: {}, chars: {} });
/* 등장인물 많은 게임의 1회차 후보 — 목록(characters)에서 아직 안 쓰고 예약도 안 된 캐릭터(2026-11-16). 목록이 없는 옛 사본이면 null(그때는 roster 로 센다) */
function cosplayOpen(g, tg = EMPTY_TALLY()) {
  if (!g.many || !(g.characters || []).length) return null;
  return g.characters.filter(ch => !tg.chars[normName(ch.name)]);
}
const firstRound = (g, tg = EMPTY_TALLY()) => { const o = cosplayOpen(g, tg); return o ? o.length > 0 : Object.keys(tg.chars).length < g.roster; };
/* 캐릭터 무게 — 여자 2 · 남자 1(남자 캐릭터는 크로스플레이, 사용자 2026-11-16) */
const COS_FEMALE_W = 2, COS_MALE_W = 1;
/* 재단 고르기(2026-12-01) — 성인 캐릭터는 덮는 재단(modest_ok)이 COS_COVER_RATE(넷에 하나쯤), 나머지는 노출 재단. 한 갈래 안에선 그 게임 · 작품에서 덜 쓴 것(cnt — 같으면 원작 그대로 faithful 무게 3).
   modest 캐릭터는 덮는 재단만 받으니 늘 덮는 쪽. 받을 재단이 한 갈래뿐이면 그 갈래 */
function pickCut(cuts, r = Math.random, cnt = {}) {
  if (!cuts.length) return '';
  const ex = cuts.filter(k => !COS_COVER.has(k)), cv = cuts.filter(k => COS_COVER.has(k));
  const pool = !cv.length ? ex : !ex.length ? cv : (r() < COS_COVER_RATE ? cv : ex), n = k => cnt[k] || 0, lo = Math.min(...pool.map(n));
  return pickWeighted(pool.filter(k => n(k) === lo), k => k === COS_FAITHFUL ? COS_FAITHFUL_W : 1, r);
}
/* 캐릭터 + 재단이 다 찼나 — 캐릭터마다 그 캐릭터가 입을 수 있는 재단(cutsFor)만 센다 */
function cosplayFull(g, tg = EMPTY_TALLY(), cutOk = () => true) {
  if (!g.many) { const ch = tg.chars[normName(g.character)]; return !COS_CUTS.some(k => cutOk(k) && !(ch && ch.cuts.has(k))); }
  if (firstRound(g, tg)) { const open = cosplayOpen(g, tg); return open ? !open.some(c => cutsFor(g, c.name).some(cutOk)) : !COS_CUTS.some(cutOk); }
  return !Object.values(tg.chars).some(ch => cutsFor(g, ch.name).some(k => cutOk(k) && !ch.cuts.has(k)));
}
/* 2회차 — 쓴 캐릭터 중 덜 입은 하나 + 그 캐릭터가 아직 안 입은 재단(cutOk 를 지키는 것 — 물가면 수영복 재단, prefer 가 되면 그것, 아니면 pickCut). g — 그 게임(modest 캐릭터는 덮는 재단만) */
function cosplayAgain(tg, r = Math.random, cutOk = () => true, prefer = '', g = null) {
  const open = Object.values((tg || EMPTY_TALLY()).chars).map(ch => ({ ch, cuts: (g ? cutsFor(g, ch.name) : COS_CUTS).filter(k => !ch.cuts.has(k) && cutOk(k)) })).filter(x => x.cuts.length)
    .sort((a, b) => a.ch.name.localeCompare(b.ch.name));
  if (!open.length) return null;
  const lo = Math.min(...open.map(x => x.ch.cuts.size)), pool = open.filter(x => x.ch.cuts.size === lo), x = pool[Math.floor(r() * pool.length)];
  return { character: x.ch.name, cut: x.cuts.includes(prefer) ? prefer : pickCut(x.cuts, r, (tg || {}).cuts || {}) };
}
/* 한 칸의 코스프레 — 캐릭터 위주(2026-12-14 사용자 「케릭터 위주로 변경해줘」 — 그 앞은 게임을 남은 인원의 제곱근 무게로 먼저 뽑아(2026-11-15 B) 큰 게임 캐릭터는 덜,
   주인공 하나 게임은 5~6배 자주 나왔다). 그 출처의 모든 캐릭터(주인공 하나 게임은 그 주인공 — 표 female)를 한 줄로 두고 바로 뽑는다: 아직 안 입은 캐릭터가 어디든 남았으면
   그 가운데(1회차 — 여자 2 · 남자 1), 다 입었으면 입은 캐릭터 가운데 덜 입은 쪽(2회차 — 아직 안 입은 재단이 있는 것). 그 출처가 다 찼으면 다른 출처, 둘 다 찼으면 null */
const pickWeighted = (list, w, r) => { const ws = list.map(w), sum = ws.reduce((a, b) => a + b, 0); let x = r() * sum; for (let i = 0; i < list.length; i++) { x -= ws[i]; if (x < 0) return list[i]; } return list[list.length - 1]; };
/* cutOk — 받는 재단만(--recosplay 가 장소를 지킬 때: 물가면 수영복 재단). 계획기 본 길은 재단을 먼저 정하고 장소를 그 재단에 맞춰 고른다.
   source — 'game'(data/game-cosplay.json, 기본 — 옛 부름) · 'anime'(data/anime-cosplay.json). 그 출처가 다 찼으면 다른 출처. 고른 것에 source 를 단다(2026-12-01) */
function pickCosplay(used, r = Math.random, cutOk = () => true, source = 'game', outfitOk) { return CO.choose(COSPLAY, pickCosplayBase(CO.history(COSPLAY, used), r, cutOk, source), used, r, outfitOk); }   /* outfitOk — 받는 의상 후보만(--recosplay 가 그 칸 장면이 받는 옷으로) */
/* 캐릭터 한 줄 — { g, tg, name, cuts(아직 안 입은 · 받는 재단), worn(입은 재단 수 — 0 이면 1회차), w(여자 2 · 남자 1), pick(목록 없는 옛 사본의 빈자리 — 그리는 쪽이 고른다) } */
function cosplayPool(L, TL, cutOk = () => true) {
  const out = [], wOf = row => row && row.female ? COS_FEMALE_W : COS_MALE_W;
  for (const g of L.games || []) {
    const tg = TL[g.key] || EMPTY_TALLY();
    if (!g.many) { const ch = tg.chars[normName(g.character)], cuts = COS_CUTS.filter(k => cutOk(k) && !(ch && ch.cuts.has(k))); if (cuts.length) out.push({ g, tg, name: g.character, cuts, worn: ch ? ch.cuts.size : 0, w: wOf(g) }); continue; }
    const open = cosplayOpen(g, tg);
    if (open) for (const row of open) { const cuts = cutsFor(g, row.name).filter(cutOk); if (cuts.length) out.push({ g, tg, name: row.name, cuts, worn: 0, w: wOf(row) }); }
    else { const cuts = COS_CUTS.filter(cutOk); for (let i = Object.keys(tg.chars).length; i < (g.roster || 0) && cuts.length; i++) out.push({ g, tg, name: '', cuts, worn: 0, w: COS_FEMALE_W, pick: true }); }
    for (const ch of Object.values(tg.chars)) { const cuts = cutsFor(g, ch.name).filter(k => cutOk(k) && !ch.cuts.has(k)); if (cuts.length) out.push({ g, tg, name: ch.name, cuts, worn: ch.cuts.size, w: wOf(cosChar(g, ch.name)) }); }
  }
  return out;
}
function pickCosplayBase(used, r = Math.random, cutOk = () => true, source = 'game') {
  const TL = cosplayTally(used);
  let src = COS_SOURCES.includes(source) ? source : 'game', pool = cosplayPool(cosList(src), TL, cutOk);
  if (!pool.length) { src = src === 'anime' ? 'game' : 'anime'; pool = cosplayPool(cosList(src), TL, cutOk); }
  if (!pool.length) return null;
  const fresh = pool.filter(x => !x.worn);
  if (fresh.length) {
    const x = pickWeighted(fresh, c => c.w, r), cut = pickCut(x.cuts, r, x.tg.cuts);
    if (x.pick) return { game: x.g.key, character: '', cut, round: 1, used: Object.values(x.tg.chars).map(ch => ch.name).sort((a, b) => a.localeCompare(b)), source: src };   /* 목록 없는 옛 사본 — 그리는 쪽이 고른다(pick) */
    return { game: x.g.key, character: x.name, cut, round: 1, source: src };
  }
  const lo = Math.min(...pool.map(x => x.worn)), low = pool.filter(x => x.worn === lo).sort((a, b) => (a.g.key + '|' + a.name).localeCompare(b.g.key + '|' + b.name)), x = low[Math.floor(r() * low.length)];
  return { game: x.g.key, character: x.name, cut: pickCut(x.cuts, r, x.tg.cuts), round: x.g.many ? 2 : 1, source: src };
}
/* 출처 번갈기(2026-12-01 사용자 「A안으로 해줘」) — 그 카드의 쓴 코스프레(cosplayUsage 줄의 card · 이번에 짠 앞 세계 것)를 출처마다 세어 적은 쪽.
   같으면 카드 해시의 홀짝 + 그 세계의 차례(정해진 값 — 같은 카드 · 세계 · 쓴 기록이면 늘 같다, 세계끼리 번갈아). 옛 기록(source 없음)은 game */
function cosSourceFor(cardKey, world, used) {
  const n = { game: 0, anime: 0 };
  for (const u of used || []) if (u && u.card === cardKey && u.game) n[cosSourceOf(u)]++;
  if (n.game !== n.anime) return n.game < n.anime ? 'game' : 'anime';
  /* 같으면 — 카드 해시(섞은 값)의 홀짝에 그 카드가 사는 세계의 차례를 더한다: 세계마다 따로 짜도 한 캐릭터의 세계끼리 번갈아 든다 */
  let h = [...String(cardKey)].reduce((x, ch) => Math.imul(x ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0; h = (h ^ (h >>> 13)) >>> 0;
  const wi = Math.max(0, (P.card(D, cardKey) ? P.worldsOf(D, cardKey) : []).indexOf(world));
  return ((h & 1) + wi) % 2 ? 'anime' : 'game';
}
/* 장소가 정해진 뒤 — 1회차(pick) 칸에 2회차 몫(again)을 단다(쓴 캐릭터가 있을 때만). 그리는 쪽이 더 고를 캐릭터가 없다고 하면 이것을 그린다 */
function withAgain(cos, used, place, r = Math.random) {
  if (!cos || cos.character || !(cos.used || []).length) return cos;
  const a = cosplayAgain(cosplayTally(used)[cos.game], r, k => cosCutOk(k, place), cos.cut, cosGame(cos.game));
  return a ? { ...cos, again: a } : cos;
}
/* 2회차 몫의 장면 — 지시문 again 글(파일 <세계>-casualN-again-prompt.txt) */
function againScene(sc) {
  const a = sc && isCosplay(sc) && sc.cosplay && sc.cosplay.again;
  if (!a) return null;
  const cs = { game: sc.cosplay.game, character: a.character, cut: a.cut, round: 2, ...(sc.cosplay.source ? { source: sc.cosplay.source } : {}) };
  return { ...sc, item: cosItemOf(cs), cosplay: cs };
}
const cosplayKo = cs => { const g = cosGame((cs || {}).game) || {}, c = (COSPLAY.cuts || []).find(x => x.key === (cs || {}).cut) || {};
  return `${cosSourceOf(cs) === 'anime' ? '애니 · 만화 ' : ''}${g.ko || (cs || {}).game} — ${(cs || {}).character ? (g.many ? (cs.character + (cs.round === 2 ? '(2회차)' : '(1회차)')) : (g.character_ko || cs.character)) : '캐릭터는 그리는 쪽이(옛 1회차 pick)'} · ${c.ko || (cs || {}).cut}${cs && cs.outfit ? ' / ' + cs.outfit.ko : ''}${cosModest(cs) ? ' · 수위 낮춤' : ''}`; };

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (r, list) => list[Math.floor(r() * list.length)];
function weighted(r, weights) { const keys = Object.keys(weights), sum = keys.reduce((s, k) => s + weights[k], 0); let x = r() * sum; for (const k of keys) { x -= weights[k]; if (x < 0) return k; } return keys[0]; }
const by = (list, k) => (list || []).find(r => r.key === k);

/* 카드 — 생성기 지시문이 쓰는 꼴(prompt-element 의 casualCard): 그 원소의 물건 하나가 「알아볼 거리」 */
function cardOf(key) {
  const c = P.card(D, key);
  if (!c) throw new Error('카드가 없다: ' + key + ' (설계표의 나라 · 가문 · 주민 열쇠를 하이픈으로)');
  const h = P.holdOf(c);   /* 그 원소의 물건(설계표 hold, 주민은 object) — 일상컷에서 손에 든다 */
  /* 땅 — 나라의 갈래가 정한다(표 lands_of = lib/walk-core.js LAND_OF). 그 땅의 현장만 뽑힌다(표 place_lands) */
  const land = (tree2.lands_of || {})[(c.element || {}).category] || '';
  return { key, c, g: { key, signature: h ? [h] : [], signature_hold: h ? [0] : [], land }, worlds: P.worldsOf(D, key) };
}
/* 필수 갈래 종류 — 옷 계열이 곧 노출 갈래면 그 계열, 세계 안의 방 · 목욕 · 지붕 · 여관 · 서재 · 부엌 · 군영 · 정원 · 다리 · 사당 · 숲길 · 나루 일상이면 nation(세계 안 갈래) */
function requiredType(sc) {
  if (sc.sfree) return '';   /* 자유 설계 칸은 장면을 짜지 않는다 — 갈래 자유 칸의 갈래는 gfree 에 따로 */
  if ((tree.required.outfits || []).includes(sc.ofam)) return sc.ofam;
  return CT.isRequired(tree, sc) ? 'nation' : '';
}
const PATH2 = new Map();
function requiredPaths(type) {
  if (PATH2.has(type)) return PATH2.get(type);
  const out = [];
  for (const e of tree.eras) for (const place of C2.choices(T2, { era: e.key }, 'place', null))
    for (const ofam of C2.choices(T2, { era: e.key, place }, 'ofam', null)) {
      const sc = { era: e.key, place, ofam };
      if (requiredType(sc) === type) out.push(sc);
    }
  PATH2.set(type, out);
  return out;
}
const MEMO = new Map();
function presetsAt(sc, g) {
  const k = [sc.era, sc.place, sc.ofam, sc.prop, sc.item || ''].join('|');
  if (!MEMO.has(k)) MEMO.set(k, C2.presets(T2, sc, g));
  return MEMO.get(k);
}
const sigProp = c => { const u = C2.use(T2, c.use); return !!u && u.prop === 'signature'; };

/* 카드 사이 쓴 횟수의 무게 — 한 번도 안 쓴 값이 먼저(12), 쓴 값은 1/(1+횟수)³.
   2026-11-02 사용자 「가중치 올려줘」 — 기록 159장 중 세계 안 · 방 · 홈웨어 · 발목 꼬고 앉기 한 장면이 12장, 길(자세 추천 × 장소) 3583 중 102 만 썼다.
   전엔 4 와 1/(1+횟수)² — 안 쓴 값이 한 번 쓴 값보다 16 배, 이제 96 배. 길(자세 추천 × 장소) · 옷 계열 횟수도 센다 */
const WEIGHT_UNUSED = 12;
/* 카메라용 몸짓 추천(쉿 · 브이 · 엄지 척 · 손 흔들기 · 카메라로 손 뻗기 … — 표의 pose)은 덜 고른다(2026-11-13 검토 — 추천 47 중 카메라 응시 28 · 눈높이 34 라
   장소가 달라도 「사진 찍히는 중」 한 장이 됐다). 없애지는 않는다 */
const POSE_WEIGHT = 0.4, ACT_MOST = 2;
const BACK_WEIGHT = 0.3;   /* 완전 뒷모습(body back) 추천 무게(2026-11-27 사용자 「뒷태구도도 완전 뒤로 나오는 비율을 줄이고, 살짝 틀은 뒷태가 더 많이 나오게」 — 살짝 튼 뒷태 rear_3q 는 그대로) */
/* 어색한 조합(⚠ — 표 awkward: 수영복으로 작업 자리, 휴양지 차림으로 현장 …)인 의상 계열은 덜 고른다(2026-11-13 — 새 장소 · 새 계열이 새 모순이 되지 않게). 묶음마다 한 장까지는 여전히 된다 */
const AWKWARD_WEIGHT = 0.15;
/* 필수 칸(노출 · 세계 안 갈래)의 길(장소 · 계열)도 같은 감점(2026-12-14 사용자 「응 순서대로 진행해줘」 — 수영복 필수 434장 중 82장이 물 없는 잔도 · 낙봉파 · 차밭이었다(삼국) — 원소도 같은 짜임. 일반 칸만 덜 골랐다) */
const awkW = x => C2.awkward(T2, x.ofam, x.place).length ? AWKWARD_WEIGHT : 1;
const wOf = n => n ? 1 / Math.pow(1 + n, 3) : WEIGHT_UNUSED;
/* 자세 · 몸 방향 · 카메라 높이 짝(2026-11-18 사용자 C) — 셋을 따로 세면 고르게 퍼져도 「서서 · 정면 · 눈높이」 짝이 34% 로 몰렸다. 짝 횟수(전체 기록 + 묶음)로 덜고, 그 짝은 반으로 */
const comboKey = c => [c.posture || '', c.body || '', c.camera || ''].join('|');
const poseKey = c => [c.posture || '', c.body || '', c.head || '', c.camera || '', c.gaze || ''].join('|');   /* 자세 · 몸 · 머리 · 카메라 · 시선 짝 — 방향형 컷이 덜 쓴 짝부터(2026-12-17 4단계) */
const standFrontEye = c => c.posture === 'stand' && (c.body === 'front' || c.body === 'front_3q') && c.camera === 'eye';
/* 옷 계열 무게 — 목욕 차림(수건 · 페슈테말 · 찜질복 · 가운)이 계획 12.7% · 등록 10.8% 로 계열 가운데 가장 많았다(사용자 2026-11-09 「수건 감는 옷 많이 나오던데 이전부터」).
   목욕 계열 장소 · 세계 안 목욕탕이 많아 그렇다 — 고를 때 무게를 줄이고, 한 카드의 세 세계 통틀어 한 장까지(check) */
const FAM_WEIGHT = { bath: 0.25 };
const famW = sc => FAM_WEIGHT[(sc && sc.ofam) || sc] || 1;
/* 세계 특징 장소(장소 특징 zero_g — 궤도 정거장, 2026-11-26 사용자 「각 세계만의 독특한 특징을 보여줄 수 있는 씬」 → 「무중력은 메카 세계, 사이버펑크도」)에 무게 — 100~200곳 가운데 3곳이라 250컷에 1컷꼴이었다. 메카 · 사이버펑크 묶음에 한 장 안팎 */
const ZG_BOOST = 3, ZG_PLACES = new Set(Object.entries(tree2.places || {}).filter(([, f]) => (f || []).includes('wfeat')).map(([k]) => k));   /* 세계 특징 장소(장소 특징 wfeat — 궤도 정거장 · 마법 세계 · 증기 세계, 2026-11-26 「판타지랑 스팀펑크,사이버펑크도」) */
function lean(r, list, count, key = x => x, factor = () => 1) {
  if (!list.length) return undefined;
  const w = list.map(x => wOf((count || {})[key(x)] || 0) * factor(x)), sum = w.reduce((a, b) => a + b, 0);
  let x = r() * sum; for (let i = 0; i < list.length; i++) { x -= w[i]; if (x < 0) return list[i]; }
  return list[list.length - 1];
}
/* 쓴 횟수 꼴 바로잡기 — 옛 꼴(소품 → 횟수)도 받는다 */
/* 소품 동작 무게(2026-11-18 행동 단계 — 사용자 「F부터 진행해줘」) — 덜 쓴 소품(제곱) × 덜 쓴 동작. 준비 · 하는 중 · 마무리 단계 동작(stage)은 조금 더,
   단계 없이 그냥 들고 있는 동작(hold)은 조금 덜 — 소품이 달라도 늘 「들고 서 있기」 로 보였다 */
function useWeight(k, n, U) { const u = C2.use(T2, k); return 1 / Math.pow(1 + n(u.prop), 2) / (1 + ((((U && U.use) || {})[k]) || 0)) * (u.stage ? 1.3 : u.kind === 'hold' ? 0.8 : 1); }
const EMPTY_USAGE = () => ({ prop: {}, use: {}, place: {}, item: {}, preset: {}, posture: {}, expr: {}, ofam: {}, path: {}, time: {}, light: {}, weather: {}, combo: {}, moment: {}, event: {}, evkind: {}, eventRecent: [], spot: {}, depth: {}, view: {}, shape: {}, aux: {}, pose: {}, parts: {} });   /* parts — 장소|조각 글(2026-12-17 5단계) */   /* pose — 방향형 컷의 자세 짝(2026-12-17 4단계) */   /* event · evkind · eventRecent — 사건(2026-11-29) · 화면 자리 · 깊이 · 시점 · 자세 꼴 · 보조 축(장소@ · 꼴# — 2026-12-17) */
const usageOf0 = u => (u && (u.place || u.prop || u.preset)) ? { ...EMPTY_USAGE(), ...u } : { ...EMPTY_USAGE(), prop: u || {} };
/* 새로 더한 옷 계열(쓴 횟수 0)은 다른 계열의 가운데 값에서 시작한다 — 안 그러면 「안 쓴 쪽 먼저」 무게로 모든 묶음에 들어갔다(2026-11-03 동탄룩 72묶음 중 72) */
const FAMS = (tree.outfits || []).map(o => o.key);
const FRESH_PLACES = [...(tree.places || []), ...(tree2.extra_places || [])].filter(p => p.start_median).map(p => p.key);
/* 새로 더한 옷(표 옷의 start_median — 2026-11-23 장소 보충 옷 열다섯)도 쓴 옷의 가운데 값에서 시작한다 — 시험 계획에서 새 홈웨어 하나가 세계 안 칸마다 뽑혔다 */
const FRESH_ITEMS = (tree.outfits || []).flatMap(o => (o.items || []).filter(i => i.start_median).map(i => i.key));
/* 새로 더한 자세 추천 · 소품(표 start_median — 2026-11-25 몸짓 · 운동 · 게임 · 놀이)도 쓴 횟수의 가운데 값에서 시작 — 안 그러면 안 쓴 값 무게 12 로 묶음마다 뽑혔다 */
const FRESH_PRESETS = (tree2.presets || []).filter(p => p.start_median).map(p => p.key), FRESH_PROPS = (tree2.props || []).filter(p => p.start_median).map(p => p.key);
const usageOf = u => {
  const x = usageOf0(u), used = FAMS.map(k => x.ofam[k] || 0).filter(n => n > 0).sort((a, b) => a - b);
  if (used.length) { const mid = used[Math.floor(used.length / 2)]; x.ofam = { ...x.ofam }; for (const k of FAMS) if (!x.ofam[k]) x.ofam[k] = mid; }
  /* 새로 더한 장소(표 start_median — 2026-11-23 동물 · 돌봄 · 놀이공원)도 쓴 장소의 가운데 값에서 시작한다 — 안 쓴 값 무게 12 라 그대로 두면 한동안 새 장소만 뽑혔다 */
  const pu = Object.values(x.place || {}).filter(n => n > 0).sort((a, b) => a - b);
  if (pu.length) { const mid = pu[Math.floor(pu.length / 2)]; x.place = { ...x.place }; for (const k of FRESH_PLACES) if (!x.place[k]) x.place[k] = mid; }
  const iu = Object.values(x.item || {}).filter(n => n > 0).sort((a, b) => a - b);
  if (iu.length) { const mid = iu[Math.floor(iu.length / 2)]; x.item = { ...x.item }; for (const k of FRESH_ITEMS) if (!x.item[k]) x.item[k] = mid; }
  for (const [f, keys] of [['preset', FRESH_PRESETS], ['prop', FRESH_PROPS]]) { const vu = Object.values(x[f] || {}).filter(n => n > 0).sort((a, b) => a - b); if (vu.length) { const mid = vu[Math.floor(vu.length / 2)]; x[f] = { ...x[f] }; for (const k of keys) if (!x[f][k]) x[f][k] = mid; } }
  return x;
};
/* slot 이 같은 usage 로 여러 번 불린다 — 꼴 바로잡기는 한 번만(읽기만 하므로 같은 답, 2026-11-24 속도) */
const USAGE_OF = new WeakMap(), usageMemo = u => { if (!u || typeof u !== 'object') return usageOf(u); if (!USAGE_OF.has(u)) USAGE_OF.set(u, usageOf(u)); return USAGE_OF.get(u); };
const pathKey = (preset, place) => preset + '@' + place;
/* 화면비(2026-11-23 사용자 「배경이 보이니까 더 시원하네」 → 「다른 공방도 조금씩 해보자」) — 눕는 자세 · 환경 컷 3:2, 허리 위 · 3/4 1:1, 나머지 2:3(표 aspect_rules · 공용 모듈 aspectFor).
   자유 설계 칸 · 게임 코스프레는 2:3. 이미 그린 컷(기록에 aspect 가 없거나 2:3)은 그대로 */
const aspectOf = sc => C2.aspectFor ? C2.aspectFor(T2, sc) : '2:3';

/* 한 칸 — 시대 · 장소 · 의상 · 옷, 그 장소에서 쓸 수 있는 자세 추천 하나(frame 을 주면 그 프레이밍의 추천만).
   wantSig 면 소품 동작을 그 원소의 물건으로. 소품 동작은 덜 쓴 소품 쪽으로(무게 1/(1+횟수)², 따로 된 난수 흐름 — game 과 같다).
   장소 · 옷 · 자세 추천(그 자세) · 표정은 다른 카드에서 안 쓴 · 덜 쓴 쪽으로(lean — 2026-11-01) */
/* 게임 코스프레 칸의 길 — 그 계열이 열린 시대(지금 현실 · 무대·환상)의 장소, 물가는 수영복 재단만 */
const COS_PATHS = new Map();
function cosplayPaths(cut) {
  const swim = COS_WATER_ONLY.includes(cut) ? 'water' : COS_SWIM.includes(cut);
  if (COS_PATHS.has(swim)) return COS_PATHS.get(swim);
  const out = [];
  for (const era of COS_ERAS) for (const place of C2.choices(T2, { era }, 'place', null))
    if (cosPlace(place) && C2.choices(T2, { era, place }, 'ofam', null).includes(COS_FAM) && cosCutOk(cut, place)) out.push({ era, place, ofam: COS_FAM });   /* 물가엔 수영복 재단만 · 수영복 버전(덮는 swim)은 물가에서만(2026-12-01) */
  COS_PATHS.set(swim, out);
  return out;
}
/* 한 묶음 한 장까지(표 once_groups, 2026-11-25 — 몸짓 · 가슴 사이 물건 · 빵 물기 · 게임 · 운동 경기 · 수영 · 공기매트 · 워터파크 · 요가 · 조깅 · 놀이터 · 모래성): 컷이 그 무리의 손 · 소품 동작 · 자세를 쓰면 그 무리 */
const ONCE = tree2.once_groups || {};
const onceOf = c => !c ? [] : Object.keys(ONCE).filter(k => { const o = ONCE[k]; return (o.uses || []).includes(c.use) || (o.postures || []).includes(c.posture) || (o.hands || []).some(h => h === c.right || h === c.left); });
/* 고를 표정 — 소품 동작 · 자세 추천의 exprs(빵 물기 — 입을 벌리지 않는 표정, 몸짓 — 장난 · 당당 · 윙크) */
const exprPool = c => { const u = C2.use(T2, c.use), p = by(tree2.presets, c.preset), base = C2.sceneFeatures(T2, c).includes('allure') ? EXPRS : EXPRS.filter(e => !EXPR_ALLURE.includes(e)); let l = base.filter(e => !EXPR_PRESET_ONLY.includes(e)); for (const x of [u && u.exprs, p && p.exprs]) if (x && x.length) { const k = base.filter(e => x.includes(e) && (l.includes(e) || EXPR_PRESET_ONLY.includes(e))); if (k.length) l = k; } return l; };
/* 아이들이 오는 곳(장소 특징 k_kids — 놀이터, 2026-11-25): 덮인 옷 계열만(표 outfit_rules) · 목선이 열린 옷(cleavage) 안 고름 · 상황 노출 없음 */
const kidsAt = place => C2.placeHas(T2, place).includes('k_kids');
/* 운동 컷(2026-12-09 사용자 「도복(태권도,검도 등), 레슬링복, 싸이클복, 헬스복, 체조복 … 해당 운동 하는 장면과 운동중 일어나는 상황씬 넣어줘(이전에 운동 장면 넣은거 같은데 안나오는듯)」) —
   운동 추천(act sport)은 그 운동 옷(옷 특징 act_* — 자세 outfit)이 정해져야 열리는데 계획기는 추천을 옷보다 먼저 골라 거의 안 나왔다(도시 기록 756컷 중 4컷).
   이제 세계 묶음마다 SPORT_RATE 확률로 「지금」 시대 보통 칸 하나를 운동 컷으로 — 운동 추천이 되는 곳 · 운동복(active) · 그 추천을 여는 옷을 먼저 고르고 추천은 운동 추천에서만. 운동 컷은 cut.sport */
const SPORT_RATE = 0.5, SPORT_FAM = 'active', SPORT_VENUE_RATE = 0.75, SPORT_ERA = 'now';
const SPORT_PRESETS = (tree2.presets || []).filter(p => p.act === 'sport');
/* 그 운동 옷만 여는 자세(자세 outfit 이 act_*). 운동 컷은 SPORT_VENUE_RATE 만큼 이런 추천이 되는 곳(도장 · 헬스장 …) 먼저 — 아니면 요가 · 조깅처럼 운동복 아무거나 되는 추천도 */
const actPosture = p => /^act_/.test(((tree2.postures || []).find(x => x.key === p.posture) || {}).outfit || '');
/* 운동 장비 옷(도복 · 싱글렛 · 사이클 스킨슈트 · 헬스복 · 체조 레오타드 — 표 outfit_features.venue)은 그 운동 자세가 열리는 곳에서만 입는다 */
const VENUE_ITEMS = new Set(((tree2.outfit_features || {}).venue) || []);
const SPORT_ITEMS = new Map(), SPORT_VENUE = new Map();
function sportItemsAt(place, g) {
  if (!SPORT_ITEMS.has(place)) {
    const sc = { era: SPORT_ERA, place, ofam: SPORT_FAM, treeV: 2, prop: '' };
    const its = C2.choices(T2, { era: SPORT_ERA, place }, 'ofam', null).includes(SPORT_FAM) ? C2.choices(T2, sc, 'item', g) : [];
    const ok = its.map(it => [it, SPORT_PRESETS.filter(p => C2.presetOk(T2, { ...sc, item: it }, p.key, g))]).filter(x => x[1].length);
    SPORT_ITEMS.set(place, ok.map(x => x[0]));
    SPORT_VENUE.set(place, ok.filter(x => x[1].some(actPosture)).map(x => x[0]));
  }
  return SPORT_ITEMS.get(place);
}
const sportVenue = (place, g) => (sportItemsAt(place, g), SPORT_VENUE.get(place));
/* 운동 컷 칸은 미리 나눈 프레이밍이 운동 추천의 프레이밍인 칸(묶음마다 프레이밍 한 장씩이라 칸 프레이밍을 그대로 따른다) */
const SPORT_FRAMES = new Set(SPORT_PRESETS.filter(actPosture).map(p => p.frame));
function slot(r, card, reqType, { frame = '', wantSig = false, era: wantEra = '', usage = {}, rUse = r, cut = '', citem = '', once = false, prune = null, onceUsed = new Set() , zgOnly = false, sport = false, vr = null } = {}) {   /* vr — 새 묶음의 비슷한 장소 · 같은 자세 꼴 · 쏠림 상한(varyRoom, 2026-12-17) */
  const g = card.g, U = usageMemo(usage), world = card.world || '';
  const venue = sport && r() < SPORT_VENUE_RATE;
  const vPlace = pl => !vr || vr.place(pl), vW = pl => vr ? sibPlaceW(U, pl, world) : 1;   /* 새 묶음 — 그려 놓으면 같은 곳은 빼고, 같은 장소 묶음의 다른 곳을 쓴 횟수도(2026-12-17) */
  let sc;
  if (reqType === 'cosplay') { const paths = cosplayPaths(cut).filter(x => (!wantEra || x.era === wantEra) && !(prune && !prune.placeOk(x.place, COS_FAM)) && vPlace(x.place)); if (!paths.length) return null; sc = { ...lean(r, paths, U.place, x => x.place, x => vW(x.place)) }; }
  else if (reqType) { const paths = requiredPaths(reqType).filter(x => (!wantEra || x.era === wantEra) && !(prune && !prune.placeOk(x.place, x.ofam)) && vPlace(x.place)); if (!paths.length) return null; sc = { ...lean(r, paths, U.place, x => x.place, x => famW(x) * awkW(x) * vW(x.place)) }; }
  else {
    const era = wantEra || weighted(r, ERA_WEIGHT), pls0 = C2.choices(T2, { era }, 'place', g).filter(pl => !(prune && !prune.placeOk(pl, '')) && vPlace(pl) && (!sport || (venue ? sportVenue(pl, g) : sportItemsAt(pl, g)).length > 0)), zgs = zgOnly ? pls0.filter(pl => ZG_PLACES.has(pl)) : [], place = lean(r, zgs.length ? zgs : pls0, U.place, x => x, pl => (ZG_PLACES.has(pl) ? ZG_BOOST : 1) * vW(pl));   /* 세계 특징 칸(zgOnly)은 먼저 정거장에서만 */
    if (!place) return null;
    /* 게임 코스프레는 그 칸에서만(2026-11-15) — 다른 칸은 그 계열을 고르지 않는다 */
    sc = { era, place, ofam: lean(r, C2.choices(T2, { era, place }, 'ofam', null).filter(f => f !== COS_FAM && !(prune && !prune.placeOk(place, f))), U.ofam, x => x, f => famW(f) * (C2.awkward(T2, f, place).length ? AWKWARD_WEIGHT : 1)) };
    if (!sc.ofam) return null;
    if (sport) {   /* 운동 컷 — 운동복 · 그 곳의 운동 추천을 여는 옷 먼저(덜 쓴 옷 쪽으로) */
      const its = (venue ? sportVenue(sc.place, g) : sportItemsAt(sc.place, g).filter(k => !VENUE_ITEMS.has(k))).filter(k => !(prune && prune.outfits.has(SPORT_FAM + '/' + k)));
      if (!its.length || !(prune ? prune.placeOk(sc.place, SPORT_FAM) : true)) return null;
      sc = { era: sc.era, place: sc.place, ofam: SPORT_FAM, item: lean(r, its, U.item) };
    }
  }
  sc.treeV = 2; sc.prop = wantSig ? '0' : '';
  const presets = presetsAt(sc, g).filter(p => (!sport || (p.act === 'sport' && (!venue || actPosture(p)))) && !onceOf(p).some(x => onceUsed.has(x)) && (!frame || p.frame === frame) && (!wantSig || p.prop_kind) && !(once && C2.presetOnce && C2.presetOnce(T2, p.key)) && !(prune && (prune.presets.has(p.key) || !prune.fits(p))) && (!vr || vr.preset(p)));   /* 한 장까지 추천(표 preset_once)은 이미 쓴 캐릭터면 뺀다 — 2026-11-23 */
  if (!presets.length) return null;
  const rp = list => pick(r, list);
  /* 자세 추천 — 그 추천과 그 자세의 횟수를 함께(선 자세가 절반이 넘었다 — 2026-11-01 기록 434장) */
  const pw = presets.map(p => (p.body === 'back' ? BACK_WEIGHT : 1) * Math.pow(2, -(C2.presetBias ? C2.presetBias(T2, p.key) : 0)) * wOf(U.preset[p.key] || 0) * Math.sqrt(wOf(U.posture[p.posture] || 0)) * wOf(U.path[pathKey(p.key, sc.place)] || 0) * (p.pose ? POSE_WEIGHT : 1) * Math.sqrt(wOf((U.combo || {})[comboKey(p)] || 0)) * (standFrontEye(p) ? 0.5 : 1) * (vr ? sibShapeW(U, p.key) * vr.weight(p) : 1));   /* 새 묶음 — 같은 자세 꼴의 다른 추천을 쓴 횟수 · 쏠림 상한(2026-12-17) */
  let px = r() * pw.reduce((a, b) => a + b, 0), chosen = presets[presets.length - 1];
  for (let i = 0; i < presets.length; i++) { px -= pw[i]; if (px < 0) { chosen = presets[i]; break; } }
  sc = C2.repair(T2, C2.applyPreset(T2, sc, chosen.key), g, rp);
  if (wantSig) {
    const sig = C2.choices(T2, sc, 'use', g).filter(k => C2.use(T2, k).prop === 'signature');
    if (!sig.length) return null;
    sc = { ...sc, use: pick(r, sig) };
  }
  const items0 = C2.choices(T2, sc, 'item', g).filter(k => !VENUE_ITEMS.has(k) || sportVenue(sc.place, g).includes(k)), items = prune && reqType !== 'cosplay' ? items0.filter(k => !prune.outfits.has(sc.ofam + '/' + k)) : items0;   /* prune — 다른 세계 · 묶음이 입은 옷은 처음부터 안 고른다(check 와 같은 규칙) */
  if (prune && items0.length && !items.length) return null;
  if (reqType === 'cosplay') { if (!items.includes(citem)) return null; sc.item = citem; }   /* 재단은 pickCosplay 가 정했다 — 옷은 cosItemOf(성인 판 · 수위 낮춤 판) */
  else if (sport && sc.item && items.includes(sc.item)) { /* 운동 컷 — 먼저 고른 운동복 그대로 */ }
  else { const pool = C2.classLean ? C2.classLean(T2, sc.ofam, items, k => (U.item || {})[k] || 0) : items; sc.item = pool.length ? lean(r, pool, U.item) : ''; }   /* 실루엣 갈래 — 덜 쓴 갈래의 옷 먼저(공용 모듈 classLean, 2026-11-23) */
  sc = C2.repair(T2, sc, g, rp);
  if (!wantSig && sc.use && !sigProp(sc)) {
    const alt = C2.choices(T2, sc, 'use', g).filter(k => !onceOf({ use: k }).some(x => onceUsed.has(x)) && C2.use(T2, k).prop !== 'signature');
    if (alt.length > 1) {
      const n = p => DRINKS.includes(p) ? DRINKS.reduce((a, d) => a + (U.prop[d] || 0), 0) : (U.prop[p] || 0);
      const u = weighted(rUse, Object.fromEntries(alt.map(k => [k, useWeight(k, n, U)])));
      const next = C2.set(T2, sc, 'use', u, g, rp);
      if (next.use === u) sc = next;
    }
  }
  if (wantSig && !sigProp(sc)) return null;
  const body = by(tree2.body, sc.body), head = by(tree2.head, sc.head);
  if (onceOf(sc).some(x => onceUsed.has(x))) return null;   /* 한 묶음 한 장까지(once_groups) */
  if (kidsAt(sc.place) && (C2.features(T2, sc.ofam, sc.item).includes('cleavage') || sc.situ)) return null;   /* 놀이터 — 목선이 열린 옷 · 상황 노출 없음 */
  sc.expr = body && body.face_hidden && !(head && head.look_back) ? '' : pick(r, exprPool(sc));   /* 표정은 고르게 — 덜 쓴 쪽 무게(lean)를 걸면 덜 쓴 극단 표정으로 쏠렸다(2026-11-03) */
  sc.axes = { ...FIXED_AXES }; sc.aspect = aspectOf(sc); sc.unlocked = [];   /* 화면비 — 자세 · 프레이밍이 정해진 뒤(공용 모듈 aspectFor, 2026-11-23) */
  return sc;
}

/* 같은 옷 열쇠(세계끼리 · 묶음끼리 돌려입지 않는다 — check) */
const outfitKeyOf = c => isCosplay(c) ? 'cosplay/' + ((c.cosplay || {}).game || '') + '/' + normName((c.cosplay || {}).character) + '/' + ((c.cosplay || {}).cut || '')   /* 코스프레는 게임 · 캐릭터 · 재단이 같을 때만 같은 옷 */
    : c.item ? c.ofam + '/' + c.item : (c.ofam && c.ofam !== 'everyday' ? c.ofam : '');
/* 둘째 판(prune)의 장소 — 묶음 안에서 쓴 곳 · 다른 세계 · 묶음이 쓴 곳(「세계 안」 장소는 같은 계열만)을 처음부터 뺀다(check 와 같은 규칙). fam '' 은 계열을 고르기 전 */
const inWorldPlace = pl => !!(C2.place(T2, pl) || {}).eras && /^nation_/.test(pl);
function placeOkFor(old, cuts, others) {
  const mine = new Set([...old, ...cuts].filter(c => !c.sfree).map(c => c.place).filter(Boolean));
  return (pl, fam) => {
    if (mine.has(pl)) return false;
    if (!fam) return inWorldPlace(pl) || !others.some(o => o.place === pl);
    const same = others.filter(o => o.place === pl);
    return !same.length || (inWorldPlace(pl) && !same.some(o => o.ofam === fam));
  };
}
/* 둘째 판(prune)의 자세 추천 한도 — 묶음 규칙(check)의 프레이밍 · 몸 방향 · 하는 일 갈래 · 어깨 너머 한도를 이 추천이 넘기면 처음부터 뺀다. base(이미 있는 컷)가 벌써 넘긴 한도는 check 처럼 그만큼 올려 준다 */
function capFits(old, cuts) {
  const base = old.filter(c => !c.sfree), all = [...base, ...cuts.filter(c => !c.sfree)], n = all.length + 1;
  const cnt = (xs, f, v) => xs.filter(c => f(c) === v).length, roomFor = (f, v, most) => !v || cnt(all, f, v) + 1 <= Math.max(most, cnt(base, f, v));
  const actOf = c => (by(tree2.presets, c.preset) || {}).act, lookBack = c => !!(by(tree2.head, c.head) || {}).look_back;
  return p => roomFor(c => c.frame, p.frame, C2.frameCap ? C2.frameCap(T2, n, p.frame) : Math.max(1, Math.ceil(n / FRAMES.length))) && roomFor(c => c.body, p.body, 2) && roomFor(actOf, p.act, ACT_MOST)
    && (!(by(tree2.head, p.head) || {}).look_back || roomFor(lookBack, true, 1));
}
/* 묶음 규칙 — 틀린 것 목록. base 는 이미 있는 컷(그 세계): 그것들이 벌써 넘긴 한도는 그만큼 올려 준다 */
function check(cuts, card, base = [], others = []) {
  const all = [...base, ...cuts], errs = [];
  /* 장면 규칙은 장면 컷만 — 자유 설계 칸(sfree)은 장소 · 구도 · 시대를 맡은 쪽이 짓는다(2026-11-11) */
  const sc = c => !c.sfree, sAll = all.filter(sc), sBase = base.filter(sc), sCuts = cuts.filter(sc);
  const count = (f, xs) => xs.reduce((m, c) => { const k = f(c); if (k) m[k] = (m[k] || 0) + 1; return m; }, {});
  const over = (name, f, most, xs = sAll, bs = sBase) => {
    const m = count(f, xs), b = count(f, bs);
    Object.entries(m).forEach(([k, n]) => { if (n > Math.max(most, b[k] || 0)) errs.push(`${name} ${k} 가 ${n} 번(${most} 번까지)`); });
  };
  /* 두 장은 정해 둔 갈래 — 노출 한 장 · 세계 안 한 장, 서로 다른 컷 */
  const ex = sAll.filter(c => EXPOSE_TYPES.includes(requiredType(c))), inw = sAll.filter(c => CT.isRequired(tree, c) && requiredType(c) === 'nation');
  if (all.length >= 2 && (!ex.length || !inw.length)) errs.push('필수 갈래가 없다 — 노출 한 장 · 세계 안 한 장(' + (!ex.length ? '노출 갈래' : '') + (!ex.length && !inw.length ? ' · ' : '') + (!inw.length ? '세계 안 갈래' : '') + ' 없음)');
  over('장소', c => c.place, 1);
  over('장소 묶음', c => (C2.place(T2, c.place) || {}).group, 2);
  over('의상 계열', c => c.ofam !== 'everyday' && c.ofam, 1);
  over('평상복', c => c.ofam === 'everyday' && c.ofam, 2);
  over('시대', c => c.era, 2);
  if (sCuts.length >= 4) { const eras = new Set(sAll.map(c => c.era)), want = Math.min(tree.eras.length, sAll.length); if (eras.size < want) errs.push(`시대가 ${eras.size} 가지뿐이다(${want} 가지 다)`); }
  for (const f of FRAMES) over('프레이밍', c => c.frame === f && f, C2.frameCap ? C2.frameCap(T2, sAll.length, f) : Math.max(1, Math.ceil(sAll.length / FRAMES.length)));   /* 구도 몫 한도(2026-12-15) — 몫보다 하나 더까지, 가까운 둘은 몫 무리 수까지 */
  over('자세 추천', c => c.preset, 1);
  for (const gk of Object.keys(ONCE)) over('한 장까지(' + (ONCE[gk].ko || gk) + ')', c => onceOf(c).includes(gk) && gk, 1);   /* 표 once_groups(2026-11-25) */
  for (const c of cuts) {
    if (c.expr && !c.event && exprPool(c).length < EXPRS.length && !exprPool(c).includes(c.expr)) errs.push(`칸 ${c.n || '?'}: 표정 ${c.expr} 는 이 동작 · 추천에 안 맞는다(exprs)`);
    if (kidsAt(c.place) && (C2.features(T2, c.ofam, c.item).includes('cleavage') || c.situ)) errs.push(`칸 ${c.n || '?'}: 놀이터 — 목선이 열린 옷 · 상황 노출은 안 쓴다`);
  }
  /* 하는 일 갈래(표 presets[].act — 이동 · 야영 · 손보기 · 집안일 · 채비 · 살피기 · 걷기 · 쉬기 · 먹고 마시기 · 카메라용 몸짓)는 묶음에 두 장까지(2026-11-13 — 한 사람의 묶음이 한 갈래로 몰리지 않게) */
  over('하는 일 갈래', c => (by(tree2.presets, c.preset) || {}).act, ACT_MOST);
  over('몸 방향', c => c.body, 2);
  over('머리 어깨 너머', c => (by(tree2.head, c.head) || {}).look_back && 'over_shoulder', 1);
  over('소품', c => { const u = C2.use(T2, c.use); return u && u.prop; }, 1);
  over('마실 것', c => { const u = C2.use(T2, c.use); return u && DRINKS.includes(u.prop) && 'drink'; }, 1);
  over('그 원소의 물건', c => sigProp(c) && 'signature', 2);
  over('어색한 조합', c => C2.awkward(T2, c.ofam, c.place).length && 'awkward', 1);
  over('동탄룩', c => c.ofam === 'dongtan' && 'dongtan', 1);
  /* 셋째 필수 — 게임 코스프레 한 장(2026-11-15, 여섯 장 묶음부터). 옛 묶음(상황 노출 필수 시절)은 노출 · 세계 안 갈래와 다른 상황 노출 컷이 셋째로 통과한다 */
  over('상황 노출', c => c.situ && 'situ', 1);
  over('게임 코스프레', c => isCosplay(c) && 'cosplay', 1);
  over('옷 자유', c => c.ofree && 'ofree', 1, all, base);
  /* 옷 색 shade(2026-11-16) — 그 묶음 안 열쇠 · 묶음 안 겹침 없음 · 색 고정 옷 · 코스프레엔 없음 · 머리색 갈래 피함(그 묶음에 다른 갈래가 있을 때) */
  over('옷 색 shade', c => c.shade, 1);
  { const hair = card.c ? P.hairHue(card.c, card.world) : '';
    for (const c of cuts) {
      if (!c.shade) continue;
      if (!c.color || isCosplay(c) || P.colorFixed(outfitEn(c))) { errs.push(`칸 ${c.n || '?'}: 옷 색 묶음이 없는 칸(색 고정 옷 · 코스프레)에 shade ${c.shade}`); continue; }
      const row = shadeRow(c);
      if (!row) errs.push(`칸 ${c.n || '?'}: shade ${c.shade} 는 옷 색 묶음 ${c.color} 에 없다`);
      else if (hair && huesOf(row).includes(hair) && P.shadesOf(c.color).some(s => !huesOf(s).includes(hair))) errs.push(`칸 ${c.n || '?'}: shade ${c.shade} 가 머리색과 같은 갈래(${hair})`);
    } }
  /* 세계컷 색 · 디테일(2026-12-11) — 묶음에 셋 · 둘까지, 코스프레 · 자유 설계 · 옷 자유 칸엔 없음, 세계컷 색은 색 고정 옷에 없고 옷 색 묶음 · shade · 무늬와 같이 안 붙는다 */
  over('세계컷 색', c => c.wcol && 'wcol', WCOL_N);
  over('세계컷 디테일', c => c.wdet && 'wdet', WDET_N);
  for (const c of cuts) {
    if ((c.wcol || c.wdet) && !worldOk(c)) errs.push(`칸 ${c.n || '?'}: 세계컷 색 · 디테일은 코스프레 · 자유 설계 · 옷 자유 칸에 두지 않는다`);
    else if (c.wcol && !wcolOk(c)) errs.push(`칸 ${c.n || '?'}: 세계컷 색 — 색 고정 옷(${outfitEn(c).slice(0, 40)})엔 두지 않는다`);
    if (c.wcol && (c.color || c.shade || (c.ostyle && (c.ostyle.pattern || c.ostyle.placement)))) errs.push(`칸 ${c.n || '?'}: 세계컷 색 컷에 옷 색 묶음 · shade · 무늬가 같이 있다`);
  }
  for (const c of cuts) if (c.situ && !P.situFits(c.situ, outfitEn(c))) errs.push(`칸 ${c.n || '?'}: 상황 ${c.situ} 는 이 옷에 안 맞는다`);
  for (const c of cuts) if (c.situ && SITU_NO_FRAME.includes(c.frame)) errs.push(`칸 ${c.n || '?'}: 상황 노출은 얼굴 클로즈업에 두지 않는다`);
  for (const c of cuts) if (c.moment && !momentSituOk(c, c.moment)) errs.push(`칸 ${c.n || '?'}: 순간 ${c.moment} 은 상황 노출 ${c.situ} 와 부딪친다(표 moments not_situ)`);   /* 상황 노출 컷의 순간(2026-11-30) */
  over('순간', c => c.moment && 'moment', MOMENT_MAX);   /* 묶음 순간 두 장까지(momentize 와 같이 — 판이 적힌 새 컷의 보조 축 늘 고르기 auxize 도 이 한도 안에서) */
  if (all.length >= SITU_FROM && !sAll.some(c => isCosplay(c) || (c.situ && !requiredType(c)))) errs.push('게임 코스프레 컷이 없다 — 필수 셋째(옛 묶음은 노출 · 세계 안 갈래와 다른 상황 노출 컷)');
  for (const c of cuts) {
    if (!isCosplay(c)) continue;
    const cs = c.cosplay || {}, gm = cosGame(cs.game), cut = cutOfItem(c.item), modest = cosModest(cs);
    if (COS_NO_FRAME.includes(c.frame)) errs.push(`칸 ${c.n || '?'}: 게임 코스프레 컷의 프레이밍 ${c.frame} — 코스튬이 안 보인다`);
    if (c.color || c.shade || c.denier) errs.push(`칸 ${c.n || '?'}: 게임 코스프레 컷엔 옷 색 · 데니어를 얹지 않는다`);
    /* 수위 낮춤 캐릭터(2026-12-01) — 덮는 재단(성인 판 아님)만 · 상황 노출 · 도발 표정 · 핀업 자세(옷 특징 allure) 없음. 성인 캐릭터는 상황을 받는다(옛 묶음엔 없다) */
    if (modest && (c.situ || EXPR_ALLURE.includes(c.expr) || C2.sceneFeatures(T2, c).includes('allure') || !COS_COVER.has(cut) || /_adult$/.test(c.item || ''))) errs.push(`칸 ${c.n || '?'}: 수위 낮춤 캐릭터 ${cs.character} — 덮는 재단(성인 판 아님)만, 상황 노출 · 도발 표정 · 핀업 자세 없음`);
    else if (cut && cs.cut === cut && c.item !== cosItemOf(cs)) errs.push(`칸 ${c.n || '?'}: 코스프레 옷은 ${cosItemOf(cs)}(성인 캐릭터의 덮는 재단은 성인 판)`);
    if (cs.source && cs.source !== cosSourceOf({ game: cs.game })) errs.push(`칸 ${c.n || '?'}: 코스프레 출처 ${cs.source} 가 ${cs.game} 목록과 다르다`);
    if (gm && gm.many && cs.character && cosChar(gm, cs.character) && cut && !cutsFor(gm, cs.character).includes(CO.canonical(cut))) errs.push(`칸 ${c.n || '?'}: ${cs.character} 는 재단 ${cut} 를 못 입는다`);
    if (!gm) errs.push(`칸 ${c.n || '?'}: 게임 코스프레의 게임 ${cs.game || '없음'} 이 목록에 없다`);
    else if (!gm.many && cs.character !== gm.character) errs.push(`칸 ${c.n || '?'}: ${gm.key} 의 캐릭터는 ${gm.character}`);
    if (!cs.cut || cs.cut !== cut) errs.push(`칸 ${c.n || '?'}: 게임 코스프레의 재단 ${cs.cut || '없음'} 이 옷 ${c.item || '없음'} 과 다르다`);
    if (c.place && !cosPlace(c.place)) errs.push(`칸 ${c.n || '?'}: 게임 코스프레 장소 ${c.place} 는 표에 그 계열이 없다`);
    if (cut && !cosCutOk(cut, c.place)) errs.push(isWater(c.place) ? `칸 ${c.n || '?'}: 물가 ${c.place} 엔 수영복 재단(${COS_SWIM.join(' · ')})만` : `칸 ${c.n || '?'}: 재단 ${cut} 는 물가(수영장 · 해변)에서만`);
  }
  /* 일곱째 — 갈래 자유 칸 한 장(2026-11-11): 자유 설계 · 필수 노출 갈래 하나(노출 갈래 컷과 다른 것) · 상황 하나(상황 노출 컷과 다른 것), 옷 자유 · 상황 노출 칸과 다른 칸 */
  over('갈래 자유', c => c.gfree && 'gfree', 1, all, base);
  if (all.length >= GFREE_FROM && !all.some(c => c.gfree)) errs.push('갈래 자유 컷이 없다 — 일곱 장 묶음에 한 장(필수 노출 갈래 + 상황 노출을 묶은 자유 설계)');
  const exFams = ex.map(c => c.ofam), situs = sAll.map(c => c.situ).filter(Boolean);
  for (const c of cuts) {
    if (c.ofree && c.gfree) errs.push(`칸 ${c.n || '?'}: 옷 자유와 갈래 자유는 다른 칸`);
    if (!c.gfree) continue;
    if (!c.sfree) errs.push(`칸 ${c.n || '?'}: 갈래 자유 컷은 자유 설계(sfree) 칸이다`);
    if (!EXPOSE_TYPES.includes(c.gfree)) errs.push(`칸 ${c.n || '?'}: 갈래 자유의 갈래 ${c.gfree} 는 필수 노출 갈래(${EXPOSE_TYPES.join(' · ')})가 아니다`);
    else if (exFams.includes(c.gfree)) errs.push(`칸 ${c.n || '?'}: 갈래 자유의 갈래 ${c.gfree} 가 노출 갈래 컷과 같다`);
    if (c.gsitu === 'free') { /* 열린 상황(2026-11-11) */ }
    else if (!SITUS.includes(c.gsitu)) errs.push(`칸 ${c.n || '?'}: 갈래 자유의 상황(gsitu)이 'free' 도 상황 표에도 없다 — ${c.gsitu || '없음'}`);
    else if (situs.includes(c.gsitu)) errs.push(`칸 ${c.n || '?'}: 갈래 자유의 상황 ${c.gsitu} 가 상황 노출 컷과 같다`);
  }
  if (card.g.signature_hold.length && sAll.length >= 3 && !sAll.some(sigProp)) errs.push('그 원소의 물건을 든 컷이 없다(한두 장)');
  if (sAll.length >= 3) {
    if (!sAll.some(c => FAR.includes(c.frame))) errs.push('먼 컷(전신·환경)이 없다');
    if (!sAll.some(c => NEAR.includes(c.frame))) errs.push('가까운 컷(허리 위·가슴 위·클로즈업)이 없다');
  }
  for (const c of sCuts) {
    const fixed = C2.repair(T2, { ...c }, card.g);
    for (const k of C2.ORDER) if ((fixed[k] || '') !== (c[k] || '')) errs.push(`칸 ${c.n || '?'}: ${k}=${c[k]} 는 트리에서 못 고른다`);
  }
  /* 세계끼리 · 묶음끼리 장면을 돌려쓰지 않는다(2026-11-02 — 유비 · 조운 · 하후돈 · 사마의가 세 세계에 같은 장면 한 벌을 썼다).
     같은 장소는 안 된다 — 다만 「세계 안」 장소(nation_*)는 세계마다 다른 곳(객잔 · 선술집 · 정거장 바)이 되니, 그때는 옷 계열까지 같을 때만 막는다.
     장소 · 옷과 상관없이 같은 자세 추천(= 같은 구도)도 안 된다(사용자 「같은 구도의 장면」) */
  const inWorld = c => (C2.place(T2, c.place) || {}).eras && /^nation_/.test(c.place);
  /* 같은 옷도 세계끼리 · 묶음끼리 돌려입지 않는다(사용자 2026-11-08 「무협에서 니트 상의했으면 메카에서도 …」 → 「응 막아줘」) — 옷(item)이 같으면, 옷 없이 계열만이면 그 계열(평상복 계열 자체는 빼고) */
  const outfitKey = outfitKeyOf;
  for (const c of sCuts) {
    const same = others.filter(o => o.place && o.place === c.place);
    if (same.length && (!inWorld(c) || same.some(o => o.ofam === c.ofam))) errs.push(`칸 ${c.n || '?'}: 장소 ${c.place} 는 다른 세계 · 다른 묶음이 쓴 곳`);
    if (C2.presetOnce && C2.presetOnce(T2, c.preset) && [...sCuts.filter(o => o !== c), ...others].some(o => C2.presetOnce(T2, o.preset))) errs.push(`칸 ${c.n || '?'}: 두 손 모으기 · 무릎 꿇기 · 쉿 자세 추천은 한 캐릭터(세 세계 · 묶음 통틀어) 한 장까지 — ${c.preset}`);
    /* 사건이 동작을 정하면 preset 은 사건 전 계획의 잔여값이다.
       실제로 쓰인 추천끼리만 견준다 — 사건·동작 검사는 아래에서 그대로 한다. */
    const activePreset = x => x.poseBy === 'event' && eventRow(x.event) ? '' : x.preset;
    if (activePreset(c) && others.some(o => activePreset(o) === activePreset(c))) errs.push(`칸 ${c.n || '?'}: 자세 추천 ${c.preset} 는 다른 세계 · 다른 묶음이 쓴 구도`);
    const ok = outfitKey(c); if (ok && others.some(o => outfitKey(o) === ok)) errs.push(`칸 ${c.n || '?'}: 옷 ${ok} 는 다른 세계 · 다른 묶음이 입은 옷`);
    if (c.ofam === 'bath' && others.some(o => o.ofam === 'bath')) errs.push(`칸 ${c.n || '?'}: 목욕 차림은 한 카드의 세계 셋 통틀어 한 장까지(2026-11-09)`);
  }
  /* 사건(2026-11-29) — 표에 있는 사건 · 그 컷에 되는 사건(장소 · 넓은 프레이밍 · 시대 · 날씨 · 시간대 · 옷 갈래 · 나라 갈래) · 줄 수 없는 컷(상황 노출 · 코스프레 · 놀이터 · 동물 돌봄 · 그 원소의 물건 · 자유 설계) ·
     표정은 사건의 exprs(EXPR_EVENT) · 순간과 안 겹침 · 사건 종류는 자유 설계 칸에만. 한 묶음 안 종류 · 사건 무리가 안 겹치고, 장면 컷 사건 EVENT_N 장 · 필수 갈래 컷 REQ_EVENT_MAX 장 · 인물 사건 TYPE_EVENT_MAX 장까지 */
  over('사건 종류', eventKindOf, 1, all, base);
  over('사건 있는 자유 설계 칸', c => c.sfree && c.evkind && 'free', 1, all, base);   /* 2026-12-03 — 자유 설계 칸 둘 가운데 한 칸만(다른 칸은 일상의 한 순간). 옛 계획(둘 다 있는 묶음)은 base 로 통과 */
  over('사건', c => c.event && evFamily(c.event), 1, all, base);
  over('사건 컷', c => c.event && !isCharEvent(c) && 'event', EVENT_N, all, base);   /* 공통 사건만 — 인물 사건(한 장까지, 여덟 장 묶음엔 딱 한 장)은 따로 센다(2026-11-30). 옛 일곱 장 이하 계획은 계획기가 전처럼 인물 사건까지 EVENT_N 안에 짠다 */
  over('필수 갈래 사건', c => c.event && reqLike(c) && 'required', REQ_EVENT_MAX, all, base);   /* 게임 코스프레 컷도 필수 갈래로 센다(2026-11-30) */
  over('가까운 사건 컷', c => isCloseEvent(c) && 'close', CLOSE_EVENT_MAX, all, base);   /* 거리 섞기(2026-11-30) — 가슴 위 · 허리 위 · 얼굴 클로즈업 사건은 묶음에 한 장까지 */
  over('인물 사건', c => c.event && (eventRow(c.event) || {}).types && 'type', TYPE_EVENT_MAX, all, base);
  /* 인물 사건 필수(2026-11-30 사용자 「인물 사건은 필수로 나오게 하는게 좋을거 같고」) — 여덟 장 묶음(새 계획)엔 꼭 한 장(위 한도와 같이 — 딱 한 장). 옛 일곱 장 이하 묶음은 없어도 통과 */
  if (all.length >= CHAR_FROM && !all.some(isCharEvent)) errs.push('인물 사건이 없다 — 여덟 장 묶음(2026-11-30 새 계획)엔 장면 컷 한 장에 인물 사건 하나');
  { const sub = subjectOf(card);
    for (const c of cuts) {
      if (c.evkind && (!c.sfree || !EVENT_KINDS.includes(c.evkind) || c.event)) errs.push(`칸 ${c.n || '?'}: 사건 종류 ${c.evkind} 는 표에 있는 종류로 자유 설계 칸에만`);
      if (!c.event) continue;
      const r = eventRow(c.event);
      if (!r) { errs.push(`칸 ${c.n || '?'}: 사건 ${c.event} 가 표(events · event_templates)에 없다`); continue; }
      if (eventSkip(c)) errs.push(`칸 ${c.n || '?'}: 사건은 상황 노출 · 놀이터 · 동물 돌봄 · 그 원소의 물건 · 자유 설계 컷에 두지 않는다`);
      if (!eventCosOk(c, r)) errs.push(`칸 ${c.n || '?'}: 사건 ${c.event} 는 게임 코스프레 컷에 안 얹는다 — 코스튬을 덮거나 바꾸거나 벗기는 사건(not_cosplay) · 다른 게임 물건으로 읽힐 소품`);
      if (!C2.eventOk(T2, c, r, sub)) errs.push(`칸 ${c.n || '?'}: 사건 ${c.event} 는 이 컷(장소 ${c.place} · ${c.frame} · 시대 ${c.era} · 날씨 ${c.weather || '-'} · 시간대 ${c.time || '-'} · 인물 ${sub.types.join('/')})에 안 된다`);
      if (c.expr && !((r.exprs || []).includes(c.expr) && EXPR_EVENT.includes(c.expr))) errs.push(`칸 ${c.n || '?'}: 사건 컷 표정 ${c.expr} 는 사건의 exprs 에서`);
      if (c.moment) errs.push(`칸 ${c.n || '?'}: 사건 컷엔 순간(moment)을 겹치지 않는다`);
    } }
  /* 화면비 — 새 컷은 계획대로(aspectFor). 이미 그린 컷은 2:3 이라 2:3 도 받는다. 자유 설계 칸은 칸을 정한 뒤 2:3 으로 맞춘다 */
  for (const c of cuts) if (c.aspect && c.aspect !== '2:3' && !c.ofree && !c.sfree && c.aspect !== aspectOf(c)) errs.push(`칸 ${c.n || '?'}: 화면비 ${c.aspect} 가 계획(${aspectOf(c)})과 다르다`);
  for (const c of cuts) if (c.cosplay && c.cosplay.outfit && (!CO.valid(COSPLAY, c.cosplay) || c.item !== c.cosplay.outfit.key)) errs.push('코스튬 의상 후보가 재단·의상과 다릅니다: ' + c.item);
  /* 판(vary)이 적힌 새 컷(2026-12-17) — 비슷한 장소 · 같은 자세 꼴 두 번 없음 · 보조 축 부딪힘(쏠림 상한은 고를 때 무게라 검사하지 않는다). 셋째 판(varyLoose)이 짠 묶음은 앞 둘을 안 본다 */
  if (sCuts.some(c => c.vary)) {
    const loose = all.some(c => c.varyLoose), world = card.world || '';
    for (const c of sCuts) {
      if (!c.vary) continue;
      if (!loose) {
        const x = sAll.find(o => o !== c && looksSame(c.place, o.place, world));
        if (x) errs.push(`칸 ${c.n || '?'}: 장소 ${c.place} 는 칸 ${x.n || '?'} 의 ${x.place} 와 그려 놓으면 같은 곳(casual-variety similar_places)`);
        const s = shapeOfCut(c), y = s && sAll.find(o => o !== c && o.preset !== c.preset && shapeOfCut(o) === s);
        if (y) errs.push(`칸 ${c.n || '?'}: 자세 추천 ${c.preset} 는 칸 ${y.n || '?'} 의 ${y.preset} 와 보이는 꼴이 같다(casual-variety similar_presets)`);
      }
      const bad = auxClashFree(c); if (bad) errs.push(`칸 ${c.n || '?'}: 보조 축이 부딪힌다 — ${bad}(casual-variety aux.avoid)`);
    }
  }
  /* 방향형(staging, 2026-12-17 4단계) — 판 2 가 적힌 장면 컷 가운데 고정형 갈래가 아닌 컷만 */
  /* 장소 세부 조각(placeParts, 2026-12-17 5단계) — 판 PARTS_FROM 이 적힌 장면 컷의 트리 장소만, core · details 가 있고 같은 이름 낱말을 두 번 대지 않는다 */
  for (const c of cuts) if (c.placeParts) {
    const pp = c.placeParts, echo = partsEcho(pp);
    if (!(Number(c.vary) >= PARTS_FROM) || c.sfree || (c.placeText || '').trim()) errs.push(`칸 ${c.n || '?'}: 장소 조각(placeParts)은 판 ${PARTS_FROM} 이 적힌 장면 컷의 트리 장소만`);
    else if (!(pp.core || '').trim() || !(pp.details || []).length) errs.push(`칸 ${c.n || '?'}: 장소 조각(placeParts)에 core · details 가 없다`);
    else if ([pp.layout || '', ...pp.details].some(t => /[,.;—]/.test(t))) errs.push(`칸 ${c.n || '?'}: 장소 조각의 공간 구조 · 선택 요소에 쉼표 · 마침표 · 대시(목록 안의 목록이 된다)`);
    else if (echo) errs.push(`칸 ${c.n || '?'}: 장소 조각이 같은 이름 「${echo}」 을 두 번 댄다(메아리)`);
  }
  for (const c of cuts) if (c.staging && (c.staging !== STAGING || !stageable(c))) errs.push(`칸 ${c.n || '?'}: 방향형(staging ${c.staging}) 은 판 2 가 적힌 장면 컷 가운데 고정형(사건 · 90번 · 자유 설계 · 운동 · 두 손 소품 동작 · 표 casual-variety staging 의 갈래)이 아닌 컷만`);
  return errs;
}
/* 옷 색 갈래(2026-11-08 「일상컷 생성 옵션에 의상색 관련 다양성은 없었나?」 → 「응 넣어줘」) — 색이 박히지 않은 옷마다 서로 다른 갈래를 준다.
   이미 있는 컷 · 다른 세계 묶음이 쓴 갈래는 뒤로(다 쓰면 다시 처음부터). 장면 고르기(씨앗 r)와 따로 굴려 옛 씨앗의 장면이 그대로다 */
const COLORS = (T.CASUAL.colors || []).map(c => c.key);
/* 여러 색 반반(2026-12-07 사용자 「일상컷에 단색 의상이 많은데 이걸 여러 색상을 조합하는 것도 검토해줘」 → 「응 진행해줘」) — 여러 색 묶음(multi — 투톤 · 톤온톤 · 포인트 · 컬러 블록 · 무늬)과
   단색 묶음을 한 묶음 안에서 반반: 색 붙는 컷마다 지금까지 multi 가 적으면 multi 쪽, 많으면 단색 쪽, 같으면 난수 반반 — 그 쪽 안에서 「이미 쓴 묶음은 뒤로」 그대로.
   (무게 가중은 「뒤로」 순서 때문에 세계별로 쏠렸다 — 도시 62 · 8 · 56 %, 명세 2판) */
const MULTI_COLORS = new Set((T.CASUAL.colors || []).filter(c => c.multi).map(c => c.key));
const huesOf = s => (s && (s.hues || [s.hue])) || [];   /* shade 의 든 색 갈래 — 여러 색 shade 는 hues, 옛 shade 는 hue 하나 */
function outfitEn(c) { const it = C2.item(T2, c.ofam, c.item), fm = C2.family(T2, c.ofam); return (c.outfit || '').trim() || (it && it.en) || (fm && fm.en) || ''; }
function colorize(cuts, old = [], others = [], rc = Math.random) {
  const used = new Set([...old, ...others].map(c => c.color).filter(Boolean)), mine = new Set();
  let nm = old.filter(c => c.color && MULTI_COLORS.has(c.color)).length, ns = old.filter(c => c.color && !MULTI_COLORS.has(c.color)).length;   /* 이 묶음(그 세계의 이미 있는 컷 + 이번 칸)의 여러 색 · 단색 컷 수 — 삼국 · 도시와 같게 옛 컷도 센다 */
  for (const c of cuts) {
    if (isCosplay(c) || P.colorFixed(outfitEn(c))) { delete c.color; delete c.shade; continue; }   /* 게임 코스프레는 그 캐릭터 색(2026-11-15) · shade 도 없다(2026-11-16) */
    const multi = nm < ns ? true : nm > ns ? false : rc() < 0.5;   /* 여러 색 반반(2026-12-07) */
    let side = COLORS.filter(k => MULTI_COLORS.has(k) === multi); if (!side.length) side = COLORS.slice();   /* 그 쪽이 비면 다른 쪽에서 */
    let pool = side.filter(k => !used.has(k) && !mine.has(k));
    if (!pool.length) pool = side.filter(k => !mine.has(k));
    if (!pool.length) pool = side.slice();
    c.color = pool[Math.floor(rc() * pool.length)]; mine.add(c.color);
    if (MULTI_COLORS.has(c.color)) nm++; else ns++;
  }
  return cuts;
}
/* 옷 색 shade(2026-11-16) — 색 묶음이 정해진 칸마다 그 묶음 안 하나(위 shadeUsage 의 규칙). old 는 같은 세계의 이미 있는 컷(겹침만), counts 는 쓴 수.
   장면 · 묶음 고르기와 따로 된 난수라 옛 씨앗의 장면 · 묶음은 그대로다 */
const shadeRow = c => (P.shadesOf(c && c.color) || []).find(s => s.key === (c || {}).shade) || null;
function shadeize(cuts, card, old = [], counts = {}, rsh = Math.random) {
  const hair = P.hairHue(card.c, card.world), keysU = new Set(old.map(c => c.shade).filter(Boolean)), huesU = new Set(old.map(shadeRow).filter(Boolean).flatMap(huesOf));
  for (const c of cuts) {
    const all = c.color ? P.shadesOf(c.color) : [];
    if (!all.length) { delete c.shade; continue; }
    let pool = all.filter(s => !huesOf(s).includes(hair)); if (!pool.length) pool = all;   /* 머리색 갈래는 피한다(여러 색 shade 는 든 갈래 어느 것이든 — 2026-12-07) — 다 피하면 피하지 않는다 */
    { const p = pool.filter(s => !keysU.has(s.key)); if (p.length) pool = p; }   /* 한 묶음 안 같은 shade 두 번 금지 */
    { const p = pool.filter(s => !huesOf(s).some(h => huesU.has(h))); if (p.length) pool = p; }   /* 같은 hue 도 되도록(든 갈래 하나라도 쓴 것이면 뒤로) */
    const n = s => counts[s.key] || 0, lo = Math.min(...pool.map(n)), cand = pool.filter(s => n(s) === lo);   /* 덜 쓴 것 먼저, 같으면 무작위 */
    const s = cand[Math.floor(rsh() * cand.length)];
    c.shade = s.key; keysU.add(s.key); for (const h of huesOf(s)) huesU.add(h);
  }
  return cuts;
}
/* 데니어(2026-11-08 「데니어 설정값 넣어서 랜덤하게 설정될 수 있게 해줘. 기존 노출설정값 과는 별개로」) — 데니어가 닿는 옷(P.denierFits)마다
   열에 여섯은 갈래 하나(40 · 60 · 80), 묶음 안에선 갈래를 돌려 가며. 노출 단계(skin_exposure)는 건드리지 않는다. 장면 · 색과 따로 된 난수 */
const DENIERS = (T.CASUAL.deniers || []).map(d => d.key), DENIER_RATE = 0.6;
function denierize(cuts, rd = Math.random) {
  const mine = [];
  for (const c of cuts) {
    if (isCosplay(c) || !P.denierFits(outfitEn(c)) || rd() >= DENIER_RATE) { delete c.denier; continue; }
    let pool = DENIERS.filter(k => !mine.includes(k)); if (!pool.length) pool = DENIERS.slice();
    c.denier = pool[Math.floor(rd() * pool.length)]; mine.push(c.denier);
  }
  return cuts;
}
/* 세계컷 색 · 디테일(2026-12-11 사용자 「1,2,3 다 해줘」 — 일상컷이 고른 세계컷의 색 조합 · 특징을 더 싣게). 한 세계 묶음의 장면 컷 가운데
   세계컷 색(wcol — 옷 색 묶음 대신 고른 세계컷 옷의 색 조합) 넷 · 세계컷 디테일(wdet — 세계컷 옷의 무늬 · 트림 · 모티프 하나) 셋. 둘은 따로 고른다(한 컷이 둘 다일 수 있다).
   게임 · 애니 코스프레(캐릭터 색) · 자유 설계 칸 · 옷 자유 칸은 빼고, 세계컷 색은 색 고정 옷(colorFixed)도 뺀다. 운동 컷은 된다. 모자라면 있는 만큼, 이미 있는 컷의 표시도 센다(옛 기록엔 없다).
   한 갈래(정해 둔 갈래 · 운동 · 먼 컷 · 가까운 컷)로 몰리지 않게 갈래를 돌려 가며. 세계컷 색 컷은 옷 색 묶음 · shade · 무늬를 지운다(Outfit 줄에 색 두 벌이 안 붙게) — 디테일 컷은 제 색 그대로.
   캐릭터만의 컷(90번)은 색 고정 옷이 아니면 늘 세계컷 색(ownStep). 장면 · 색과 따로 된 난수라 옛 씨앗의 장면 · 색 고르기는 그대로다 */
const WCOL_N = 3, WDET_N = 2;   /* 원소 묶음은 여덟 장(코스프레 빼면 맞는 컷 다섯쯤) — 도시 · 신수 열한 장의 넷 · 셋을 비율로 */
const worldOk = c => !!c && !c.sfree && !c.ofree && !isCosplay(c);
const wcolOk = c => worldOk(c) && !P.colorFixed(outfitEn(c));
const worldKind = c => requiredType(c) || (c.sport ? 'sport' : FAR.includes(c.frame) ? 'far' : 'near');
function worldPick(pool, n, rw) {
  const xs = pool.slice(); for (let i = xs.length - 1; i > 0; i--) { const j = Math.floor(rw() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; }
  const groups = []; for (const c of xs) { const g = groups.find(x => x.k === worldKind(c)); if (g) g.cuts.push(c); else groups.push({ k: worldKind(c), cuts: [c] }); }
  const out = []; while (out.length < n && groups.some(g => g.cuts.length)) for (const g of groups) if (g.cuts.length && out.length < n) out.push(g.cuts.shift());
  return out;
}
function worldColor(c) { c.wcol = true; delete c.color; delete c.shade; if (c.ostyle && (c.ostyle.pattern || c.ostyle.placement)) { delete c.ostyle.pattern; delete c.ostyle.placement; if (!Object.keys(c.ostyle).length) delete c.ostyle; } return c; }   /* 배색 위치(2026-12-14)도 옷 색 줄 몫 */
const ownWorld = oc => (oc && wcolOk(oc) ? worldColor(oc) : oc);   /* 캐릭터만의 컷 — 색 고정 옷이 아니면 늘 세계컷 색 */
function worldize(cuts, old = [], rw = Math.random) {
  for (const c of cuts) { delete c.wcol; delete c.wdet; }
  const oldS = old.filter(c => !c.sfree);
  worldPick(cuts.filter(wcolOk), Math.max(0, WCOL_N - oldS.filter(c => c.wcol).length), rw).forEach(worldColor);
  worldPick(cuts.filter(worldOk), Math.max(0, WDET_N - oldS.filter(c => c.wdet).length), rw).forEach(c => { c.wdet = true; });
  return cuts;
}
/* 바람에 날림은 실내가 아닌 곳만(2026-11-13 — 장소 특징 indoor). 젖은 옷은 실내면 지시문이 비 대신 물 튐 글(enIn)을 싣는다 */
const situAtPlace = (k, c) => C2.situOk(T2, c, by(T.CASUAL.situations, k));   /* 상황 표의 조건(장소 특징 · 묶음 · 자세 · 프레이밍 — 바람은 실내가 아닌 곳, 땀은 더운 곳, 역광 실루엣은 창 · 하늘, 트임은 걷거나 앉은 전신 컷) */
/* 빛 · 날씨 · 머리 매무새 · 빛의 방향 · 화면 안 자리 · 배경 깊이 · 전경 · 카메라 높이(2026-11-13) — 전엔 계획기가 이 칸들을 한 번도 안 채워 묶음의 빛이 한 가지였다.
   조건은 표 ambience(시간대는 하늘 · 창이 있는 곳, 등불은 실내, 밤 고정 장소는 밤 시간대만, 날씨는 하늘 · 창이 있는 곳 …)와 모듈 C2.ambience 가 쥔다.
   묶음 안에서 덜 쓴 값부터. 장면 고르기와 따로 된 난수라 옛 씨앗의 장면(장소 · 옷 · 자세)은 그대로다 */
const AMBIENT = ['time', 'weather', 'hair', 'light', 'spot', 'depth', 'view'];
/* 순간(2026-11-18 사용자 D) — 노출과 상관없는 작은 사건 하나(표 moments). 일반 컷 가운데 몇 장에(자유 설계 · 게임 코스프레 · 사건 컷은 빼고 — 한 컷에 작은 사건은 하나, 상황 노출 컷은 2026-11-30 부터 받는다),
   전체 기록 + 묶음에서 덜 쓴 것. 장면(장소 · 프레이밍 · 시간대 · 날씨)이 다 정해진 뒤 */
const MOMENT_RATE = 0.4, MOMENT_MAX = 2;
/* 상황 노출 컷의 순간(2026-11-30 사용자 「상황 노출 컷에도 작은 사건 넣어줘」) — 사건(event · evkind)은 여전히 없고 순간만, 묶음 MOMENT_MAX 를 같이 나눈다. 상황 컷은 조금 더 자주(SITU_MOMENT_RATE).
   상황이 이미 말하는 것(젖음 · 바람 · 옷 매무새 · 뒤 빛 · 땀 · 눈보라)을 겹치거나 거스르는 순간은 안 얹는다(표 moments 의 not_situ — 상황 열쇠 목록, true 면 모든 상황: 맨살 · 옷에 닿는 순간) */
const SITU_MOMENT_RATE = 0.6;
const momentSituOk = (c, k) => { if (!c || !c.situ) return true; const ns = (by(tree2.moments || [], k) || {}).not_situ; return !(ns === true || (Array.isArray(ns) && ns.includes(c.situ))); };
function momentize(cuts, old = [], ra = Math.random, usage = null) {
  const U0 = usage ? usageOf(usage) : null, g = (U0 && U0.moment) || {}, here = {};
  [...old, ...cuts].forEach(c => { if (c.moment) here[c.moment] = (here[c.moment] || 0) + 1; });
  let n = [...old.filter(c => !c.sfree), ...cuts].filter(c => c.moment).length;   /* 묶음 한도 — 이미 있는 컷의 순간도 센다(2026-11-30 check 의 순간 두 장) */
  for (const c of cuts) {
    if (n >= MOMENT_MAX || c.moment || c.event || c.ofree || c.sfree || c.cosplay || ra() >= (c.situ ? SITU_MOMENT_RATE : MOMENT_RATE)) continue;   /* 사건 컷(2026-11-29)엔 순간을 겹치지 않는다 · 상황 노출 컷은 2026-11-30 부터 받는다 */
    const list = C2.moments(T2, c).filter(k => momentSituOk(c, k)); if (!list.length) continue;
    const sc = k => 3 * (here[k] || 0) + (g[k] || 0), min = Math.min(...list.map(sc)), pool = list.filter(k => sc(k) - min < 1);
    c.moment = pool[Math.floor(ra() * pool.length)]; here[c.moment] = (here[c.moment] || 0) + 1; n++;
  }
  return cuts;
}
/* ══ 보조 축 늘 고르기(2026-12-17 — 신수 공방 3단계를 옮김). 전엔 빛 60% · 깊이 50% · 화면 자리 35% · 시점 20% · 날씨 35%(하늘 · 창) · 순간 40%(묶음 둘까지) 확률로만 붙어
   기록(기본 화풍 2,424 장면 컷)에 빛 60% · 깊이 44% · 화면 자리 25% · 시점 16% · 날씨 18% · 순간 14% 였다 — 「포즈 컷」 이 같아 보였다.
   판(vary)이 적힌 새 컷마다 축(표 aux.axes 차례)을 그 컷에서 되는 값(표 light · spot · depth · view 의 조건 — C2.aux, 날씨는 ambience 의 하늘 · 창 · 시간대 · 어색한 옷, 순간은 C2.moments) 가운데
   덜 쓴 것부터 늘 고른다: 이 묶음에서 쓴 수(넷 곱) → 그 장소에서 쓴 수 → 그 자세 꼴에서 쓴 수 → 공방 전체 비율. none 축(시점 · 날씨)은 「없음」 도 한 값으로 돈다.
   부딪히는 조합(표 aux.avoid)은 안 고른다. 사건 컷은 날씨 · 순간을 안 바꾸고(사건이 정했다 — eventAmbience), 순간은 코스프레 · 자유 설계 · 옷 자유 컷엔 없다(momentize 그대로). 따로 된 난수라 장면(장소 · 옷 · 자세)은 그대로 */
const AUX = VAR.aux || {}, AUX_AXES = AUX.axes || {}, AUX_AVOID = AUX.avoid || [];
/* 부딪히는 조합 — 줄의 칸(why · note 말고)이 모두 그 컷 값과 맞으면 그 줄의 why. 칸 값은 목록(그 가운데 하나, '*' 는 비지 않은 아무 값). ax 를 주면 그 칸이 든 줄만 */
function auxClash(c, ax = '') {
  for (const r of AUX_AVOID) {
    const ks = Object.keys(r).filter(k => k !== 'why' && k !== 'note');
    if (ks.length && (!ax || ks.includes(ax)) && ks.every(k => { const l = [].concat(r[k]); return l.includes(c[k] || '') || (l.includes('*') && !!c[k]); })) return r.why || ks.map(k => k + '=' + c[k]).join(' · ');
  }
  return '';
}
/* 그대로 두는 축 — 사건이 정한 날씨 · 순간, 역광 실루엣 상황의 빛, 구도를 못박은 추천(유리 너머)의 시점. 부딪힘 검사도 이 축은 안 본다(상황 · 추천이 정한 값) */
const auxKept = (c, ax) => ((ax === 'weather' || ax === 'moment') && !!c.event) || (ax === 'light' && c.situ === 'sheer_light') || (ax === 'view' && !!(by(tree2.presets, c.preset) || {}).view);
const auxClashFree = c => { for (const ax of Object.keys(AUX_AXES)) { if (auxKept(c, ax) || !c[ax]) continue; const w = auxClash(c, ax); if (w) return w; } return ''; };   /* 계획기가 고른 축에서만 */
const AUX_NONE = '-';   /* 「없음」 을 고른 것(none 축) — 쓴 횟수 칸 이름 */
const AMB = tree2.ambience || {}, NIGHT_TIMES = AMB.night_times || [];
function auxCands(c, axis) {
  const hs = C2.placeHas(T2, c.place);
  if (axis === 'light') { const night = hs.includes('night') || NIGHT_TIMES.includes(c.time); return C2.aux(T2, c, 'light').filter(k => { const r = by(tree2.light, k); return !(night && r.day) && !(!night && c.time && r.night_only); }); }
  if (axis === 'spot' || axis === 'depth' || axis === 'view') return C2.aux(T2, c, axis);
  if (axis === 'weather') {   /* C2.ambience 의 날씨 조건 그대로 — 시간대가 정해진 곳(timed) 없음 · 하늘이나 창 · 그 시간대의 날씨 · 어색한 옷 없음 */
    const wn = AMB.weather_needs_any || [], wt = AMB.weather_times || {}, dark = hs.includes('night');
    if (hs.includes('timed') || (wn.length && !wn.some(x => hs.includes(x)))) return [];
    return (tree2.weather || []).map(r => r.key).filter(k => (c.time ? (wt[k] || []).includes(c.time) : !dark || (wt[k] || []).includes('night')) && !C2.weatherAwkward(T2, k, c.ofam, c.item).length);
  }
  if (axis === 'moment') return C2.moments(T2, c).filter(k => momentSituOk(c, k));
  return [];
}
function auxize(cuts, old = [], ra = Math.random, usage = null) {
  const U0 = usage ? usageMemo(usage) : null, here = {}, A = U0 ? (U0.aux || {}) : {};
  const global = {}; for (const ax of Object.keys(AUX_AXES)) { const m = (U0 && U0[ax]) || {}, top = Math.max(1, ...Object.values(m)); global[ax] = k => (m[k] || 0) / top; }
  const note = c => { for (const ax of Object.keys(AUX_AXES)) { const v = c[ax] || (c.vary && AUX_AXES[ax].none ? AUX_NONE : ''); if (v) { here[ax] = here[ax] || {}; here[ax][v] = (here[ax][v] || 0) + 1; } } };
  old.filter(c => !c.sfree).forEach(note);
  /* 순간은 묶음 MOMENT_MAX 장까지(check 그대로 — 2026-11-30 「묶음 순간 두 장까지」). 판 없는 컷 · 사건 컷이 쥔 것도 센다 */
  let moments = [...old.filter(c => !c.sfree), ...cuts.filter(c => !c.vary || c.sfree || auxKept(c, 'moment'))].filter(c => c.moment).length;
  for (const c of cuts) {
    if (!c.vary || c.sfree) continue;
    const pv = by(tree2.presets, c.preset), shape = shapeOfCut(c), keep = ax => auxKept(c, ax);
    for (const ax of Object.keys(AUX_AXES)) if (!keep(ax)) delete c[ax];   /* 앞(ambient · momentize)이 확률로 고른 값은 비우고 다시 — 남은 값이 새 값과 부딪히지 않게 */
    for (const [ax, rule] of Object.entries(AUX_AXES)) {
      if (keep(ax)) continue;
      if (ax === 'moment' && (c.ofree || isCosplay(c) || moments >= MOMENT_MAX)) continue;
      if (ax === 'depth' && pv && pv.view_depth === false) continue;
      const vals = auxCands(c, ax).concat(rule.none ? [''] : []).filter(v => !auxClash({ ...c, [ax]: v }, ax));
      if (!vals.length) { delete c[ax]; continue; }
      const key = v => v || AUX_NONE, h = here[ax] || {};
      const sc = v => 4 * (h[key(v)] || 0) + (A[ax + '@' + c.place + '=' + key(v)] || 0) + (shape ? (A[ax + '#' + shape + '=' + key(v)] || 0) : 0) + global[ax](key(v));
      const lo = Math.min(...vals.map(sc)), pool = vals.filter(v => sc(v) - lo < 0.5), v = pool[Math.floor(ra() * pool.length)];
      if (v) c[ax] = v; else delete c[ax];
      if (ax === 'moment' && v) moments++;
    }
    note(c);
  }
  return cuts;
}
/* ══ 방향형 컷(staging 'free', 2026-12-17 일상컷 반복 줄이기 4단계 — 신수 공방에서 옮김. 사용자 「캐릭터 외형과 화풍은 엄격하게 고정하고, 장면 연출은 생성 모델에 좀 더 자유를 주는 방향」 →
   신수에서 같은 장면을 두 판으로 그려 본 뒤 「응 4단계도 진행해줘」 → 「원소공방에도 5단계까지 적용해줘」).
   그려 본 결과 — 손 · 다리 · 기대는 곳을 맡기면 동작이 순간처럼 자연스럽고 손 오류가 없었지만, 방향을 안 정하면 다섯 장 중 넷이 앞 3/4 · 카메라 쪽으로 모였다.
   그래서 「묶음 안의 다양성은 계획기가, 한 장 안의 자연스러움은 모델이」: 방향형 컷은 지시문에서 두 손 · 다리 · 받침 세부 줄을 빼고 STAGING 한 줄(조립기 lib/prompt-element.js),
   계획기는 그 컷의 몸 방향 · 머리 · 카메라 높이 · 시선을 자세 추천 값에 묶지 않고 다시 뽑는다(자세 · 받침 · 구도 · 손 · 소품은 추천 그대로 — 손 줄은 안 싣지만 순간 글 · 소품 줄의 뜻이 된다).
   표 data/casual-variety.json staging — 고정형으로 남는 갈래(fixed_acts 운동 · fixed_view 유리 너머 · fixed_situ 트임 · 역광)와 다시 뽑기 규칙(cap_keys · not_bodies · front_situ · keep_rear · most · weights).
   코드가 정하는 고정형: 사건 · 90번(직업컷 — 묶음 밖) · 자유 설계 · 두 손 소품 동작. 판 2(vary) 이상이 적힌 새 컷만 — 옛 계획 · 옛 기록엔 staging 이 없어 지시문이 글자까지 그대로다 */
const STG = VARY >= 2 ? (VAR.staging || null) : null, STAGING = 'free';
const stgCaps = () => CAPS.filter(([k]) => ((STG && STG.cap_keys) || []).includes(k));
function stageable(c) {
  if (!STG || !c || !(Number(c.vary) >= 2) || c.sfree || c.own || c.event) return false;
  const p = by(tree2.presets, c.preset); if (!p) return false;
  if ((STG.fixed_acts || []).includes(p.act) || c.sport || (STG.fixed_view && p.view)) return false;   /* 운동 · 놀이(몸 방향 · 쥐는 법이 동작) · 구도를 못박는 추천(유리 너머) */
  if (c.situ && (STG.fixed_situ || []).includes(c.situ)) return false;   /* 자세가 상황의 일부(트임 — 걷거나 앉은 다리 · 역광 실루엣 — 빛을 등진 몸) */
  const u = C2.use(T2, c.use); if (u && u.hands === 'both') return false;   /* 두 손 소품 동작 — 쥐는 법이 뜻 */
  if (STG.fixed_rear && BODY_FAR.has(c.body)) return false;   /* 뒤쪽 몸(뒤 3/4 · 뒷모습)은 고정형 — 손 · 다리를 맡기면 모델이 몸을 앞으로 돌린다(2026-12-19 그려 보고) */
  return true;
}
const BODY_FAR = new Set((tree2.body || []).filter(b => b.far).map(b => b.key)), LOOK_BACK = new Set((tree2.head || []).filter(h => h.look_back).map(h => h.key));
const TO_CAM = /\b(?:toward|towards|at|to) the (?:camera|lens)\b/i;
/* 한 컷이 받을 수 있는 몸 · 머리 · 카메라 · 시선 — 엔진 검사(why — 자세 · 구도 · 받침 · 소품 동작 · 장소)가 받고, 손 · 다리 값이 그대로 남는 것만 */
function stageCombos(c, g = null) {
  const p = by(tree2.presets, c.preset) || {}, si = c.situ ? by(T.CASUAL.situations, c.situ) : null, u = C2.use(T2, c.use);
  const notB = (STG.not_bodies || {})[c.frame] || [], out = [];
  const keepDir = STG.keep_rear !== false && (BODY_FAR.has(p.body) || LOOK_BACK.has(p.head));   /* 뒷모습 · 돌아보기 추천은 그 방향이 뜻 — 몸 · 머리는 추천 그대로, 카메라 · 시선만 다시 */
  for (const b of (tree2.body || []).map(x => x.key)) {
    if (keepDir && b !== p.body) continue;
    if (STG.fixed_rear && BODY_FAR.has(b)) continue;   /* 방향형 컷은 뒤쪽 몸을 다시 뽑지 않는다 */
    if (notB.includes(b) || C2.why(T2, c, 'body', b, g)) continue;
    if (BODY_FAR.has(b) && si && si.front && STG.front_situ !== false) continue;   /* 앞에서만 보이는 상황(풀어 헤친 윗옷 · 묶은 밑단 …)은 뒤쪽 몸 없이 */
    if (b === 'side' && u && TO_CAM.test(String(u.en || ''))) continue;   /* 옆모습에 카메라로 내미는 동작 없음(엔진 useFits 와 같은 말) */
    for (const h of (tree2.head || []).map(x => x.key)) {
      if (keepDir && h !== p.head) continue;
      const s1 = { ...c, body: b, head: h };
      if (C2.why(T2, s1, 'head', h, g)) continue;
      if (['right', 'left'].some(sd => s1[sd] && C2.why(T2, s1, sd, s1[sd], g)) || (s1.legs && C2.why(T2, s1, 'legs', s1.legs, g))) continue;
      for (const k of (tree2.camera || []).map(x => x.key)) {
        if (C2.why(T2, s1, 'camera', k, g)) continue;
        const gz = STG.keep_pose_gaze && p.pose ? [c.gaze || ''] : (tree2.gaze || []).map(x => x.key);   /* 카메라용 몸짓(쉿 · 브이 …)은 시선 그대로 */
        for (const z of gz) { const s2 = { ...s1, camera: k, gaze: z }; if (z && C2.why(T2, s2, 'gaze', z, g)) continue; out.push({ body: b, head: h, camera: k, gaze: z }); }
      }
    }
  }
  return out;
}
/* 묶음 안에서 고르게 — 판이 적힌 방향형 컷마다(따로 된 난수 ra): 이미 정해진 컷(옛 컷 · 고정형 컷 · 앞서 다시 뽑은 컷)의 몸 · 머리 · 카메라 · 시선 수를 보고
   ① 걸러 내기 — 묶음 규칙(몸 방향 두 장까지 · 어깨 너머 한 장 · 같은 자세 꼴 · 표 most) · 쏠림 상한(cap_keys — 눈높이 카메라 · 카메라 보기 · 머리 = 몸 방향이 상한에 찬 값은 뺀다, 다 빠지면 상한만 푼다)
   ② 무게 — 묶음 안에서 덜 쓴 값(값마다 1/(1+수)²) × 공방 전체에서 덜 쓴 자세 짝(usage pose · combo) × 완전 뒷모습 BACK_WEIGHT × 표 weights 를 곱해 한 번에 뽑고, 엔진 repair 가 그대로 두는지 본다
   (신수에서 상한을 「막기」 로 두었더니 시도 상한까지 헛돌아 느려졌다 — 후보를 먼저 거르고 한 번에 뽑는다).
   표정 — 얼굴이 가려지면 비우고 새로 보이면 고른다. 좌우(turn)는 다시 나눈다 */
const BODY_MOST = 2;   /* 묶음 규칙(check — 몸 방향 한 가지는 두 장까지)과 같은 수 */
function stagize(cuts, old = [], ra = Math.random, usage = null, g = null) {
  if (!STG) return cuts;
  const U = usageMemo(usage || {}), stage = cuts.filter(stageable);
  if (!stage.length) return cuts;
  const pending = new Set(stage), scAll = [...old, ...cuts].filter(c => !c.sfree);
  for (const c of stage) {
    pending.delete(c);
    const fixed = scAll.filter(o => o !== c && !pending.has(o)), others = scAll.filter(o => o !== c);
    const cnt = (k, v) => fixed.filter(o => (o[k] || '') === v).length;
    const shapes = new Set(others.map(shapeOfCut).filter(Boolean)), lookBack = fixed.some(o => LOOK_BACK.has(o.head)), most = STG.most || {};
    let cands = stageCombos(c, g).filter(x => cnt('body', x.body) < BODY_MOST && !(lookBack && LOOK_BACK.has(x.head)) && !shapes.has(shapeKey({ ...c, ...x }))
      && !['body', 'camera', 'head', 'gaze'].some(k => most[k] && most[k][x[k]] != null && cnt(k, x[k]) >= most[k][x[k]]));   /* 표 most — 묶음에 그 값 몇 장까지(완전 뒷모습 하나) */
    const capped = stgCaps().filter(([k, n]) => fixed.filter(BIAS[k]).length >= n).map(([k]) => BIAS[k]);
    const under = cands.filter(x => !capped.some(f => f({ ...c, ...x })));
    if (under.length) cands = under;
    const orig = { body: c.body, head: c.head, camera: c.camera, gaze: c.gaze || '' };
    const w = x => 1 / Math.pow(1 + cnt('body', x.body), 2) / Math.pow(1 + cnt('head', x.head), 2) / Math.pow(1 + cnt('camera', x.camera), 2) / Math.pow(1 + cnt('gaze', x.gaze), 2)
      * wOf((U.pose || {})[poseKey({ ...c, ...x })] || 0) * Math.sqrt(wOf((U.combo || {})[comboKey({ ...c, ...x })] || 0)) * (x.body === 'back' ? BACK_WEIGHT : 1)
      * ['body', 'head', 'camera', 'gaze'].reduce((a, k) => a * (((STG.weights || {})[k] || {})[x[k]] ?? 1), 1);   /* 표 weights — 드물게 둘 값(바닥 · 벌레 눈 · 정수리 카메라 · 등) */
    let got = null;
    for (let tries = 0; tries < 12 && cands.length && !got; tries++) {
      const x = pickWeighted(cands, w, ra), next = { ...c, ...x }, fx = C2.repair(T2, { ...next }, g);
      if (fx && C2.ORDER.every(k => (fx[k] || '') === (next[k] || ''))) got = x; else cands = cands.filter(y => y !== x);
    }
    Object.assign(c, got || orig);
    if (!c.gaze) delete c.gaze;
    c.staging = STAGING;
    const bd = by(tree2.body, c.body), hd = by(tree2.head, c.head);
    if (bd && bd.face_hidden && !(hd && hd.look_back)) c.expr = '';
    else if (!c.expr) c.expr = pick(ra, exprPool(c));
    delete c.turn;
  }
  if (C2.spreadTurns) C2.spreadTurns(T2, stage, ra, [...old, ...cuts.filter(c => !c.sfree && !stage.includes(c))]);
  /* 시선이 화면 왼쪽 · 오른쪽이면 고개 좌우도 그쪽(코는 왼쪽, 눈은 오른쪽으로 엇갈리지 않게 — 다시 뽑은 시선이 추천 글과 달라져 생겼다) */
  for (const c of stage) { const side = c.gaze === 'screen_left' ? 'left' : c.gaze === 'screen_right' ? 'right' : ''; if (side && c.turn && c.turn !== side && C2.turns(T2, c).includes(side)) c.turn = side; }
  return cuts;
}
/* ══ 장소 세부 조각(2026-12-17 일상컷 반복 줄이기 5단계 — 신수 공방에서 옮김, 사용자 「같은 옵션이 배정되더라도 장면이 다르게 구성되도록 생성룰을 개선」 → 「원소공방에도 5단계까지 적용해줘」).
   같은 장소가 뽑히면 Place 줄이 늘 같은 한 문장이라 그 장소의 물건이 매번 한 화면에 다 나왔다(재기: 같은 장소 컷끼리 Place 줄 1.00 가지). 조각이 있는 장소(표 data/casual-variety.json
   place_parts.places — from 이 지금 장소 글과 같을 때만)는 필수(core) + 공간 구조 하나(layouts) + 선택 요소 둘이나 셋(details)으로 Place 줄을 짓는다. 판 PARTS_FROM 이상이 적힌 새 장면 컷만,
   따로 된 난수(옛 씨앗의 장면 — 장소 · 옷 · 자세 · 보조 축 — 은 그대로). 자유 설계 · 90번(placeText) · 「그 세계의 자리」 장소엔 없다.
   - 꼭 싣는 것: 그 컷의 자세 · 받침 · 손 · 다리 · 소품 동작 · 추천 · 순간 · 깊이 · 시점 · 빛이 기대는 장소 특징(needs — 난간 · 카운터 · 탁자 · 창 · 문간 …)이 core 에 없고 core 가 품지도(implied) 않으면
     그 특징 낱말(표 feature_words)이 든 공간 구조 · 선택 요소를, 사건 · 순간 · 소품 동작 · 상황 · 자세 · 손 · 시선 글에 이름이 나오는 선택 요소도(공간 구조가 이미 그 이름을 대면 빼고).
   - 나머지는 덜 쓴 것부터 — 이 묶음(같은 장소 · 그려 놓으면 같은 곳 similar_places 은 같은 이름 낱말도 피함) × 4 + 공방 기록(usage parts — 장소|조각 글). 공간 구조와 같은 이름의 선택 요소는 안 고른다(메아리).
   - 글 길이 — 조립한 줄이 지금 문장 낱말 수의 len 몫 안(위는 slack 낱말까지 늘 된다)에 들게 선택 요소 수 · 공간 구조를 맞춘다. 고른 조각은 장면 칸 placeParts { core, layout, details } 에 글 그대로 */
const PARTS = VAR.place_parts || null, PARTS_FROM = Number((PARTS || {}).from) || Infinity;
const PART_STOP = new Set(((PARTS || {}).stop_words) || []);
const partStem = w => { w = w.toLowerCase(); return w.length > 4 ? w.replace(/(?:es|s)$/, '') : w; };
const partWords = text => [...new Set((String(text || '').toLowerCase().match(/[a-z][a-z-]{3,}/g) || []).filter(w => !PART_STOP.has(w)).map(partStem))];
const FEAT_RE = Object.fromEntries(Object.entries(((PARTS || {}).feature_words) || {}).map(([k, re]) => [k, new RegExp('\\b(?:' + re + ')\\b', 'i')]));
const wordCount = s => (String(s || '').match(/[A-Za-z0-9'’-]+/g) || []).length;
/* 그 장소 · 세계의 조각 — 장소 글이 조각을 나눈 그 글(from)일 때만 */
function partsOf(place, world) {
  const p = C2.place(T2, place), ws = p && !p.world_place && PARTS ? (PARTS.places || {})[place] : null, x = ws && (ws[world] || ws['*']);
  return x && (x.core || '').trim() && (x.details || []).length && x.from === P.placeEn(p, world) ? x : null;
}
/* 그 컷이 기대는 장소 특징 — { all: 모두 있어야 하는 것, any: [하나면 되는 것 …] } */
function partNeeds(c) {
  const all = [], any = [];
  const take = r => { if (!r) return; (r.needs || []).forEach(x => all.push(x)); if ((r.needs_any || []).length) any.push(r.needs_any); };
  take(by(tree2.postures, c.posture)); take(by(tree2.supports, c.support)); take(by(tree2.legs, c.legs)); take(by(tree2.presets, c.preset));
  for (const sd of ['right', 'left']) if (c[sd] && c[sd] !== 'prop') take(by(tree2.hands, c[sd]));
  take(C2.use(T2, c.use)); take(by(tree2.moments, c.moment)); take(by(tree2.depth, c.depth)); take(by(tree2.view, c.view)); take(by(tree2.light, c.light));
  return { all: [...new Set(all)].filter(k => FEAT_RE[k]), any: any.map(a => a.filter(k => FEAT_RE[k])).filter(a => a.length) };
}
/* 그 컷의 글(사건 · 순간 · 소품 동작 · 상황 · 자세 · 받침 · 손 · 다리 · 시선) — 여기 이름이 나오는 선택 요소는 싣는다 */
function partBag(c) {
  const ev = eventRow(c.event), u = C2.use(T2, c.use), pr = u && C2.prop(T2, u.prop), si = c.situ ? by(T.CASUAL.situations, c.situ) : null;
  const x = [ev && ev.en, ev && ev.world, (by(tree2.moments, c.moment) || {}).en, u && u.en, pr && pr.en, si && si.en, (by(tree2.postures, c.posture) || {}).en, (by(tree2.supports, c.support) || {}).en,
    (by(tree2.legs, c.legs) || {}).en, (by(tree2.gaze, c.gaze) || {}).en, ...['right', 'left'].map(sd => (by(tree2.hands, c[sd]) || {}).en)];
  return new Set(partWords(x.filter(Boolean).join(' ')));
}
function partize(cuts, old = [], ra = Math.random, usage = null, card = { world: '' }) {
  if (!PARTS) return cuts;
  const world = card.world || '', U = (usage ? usageMemo(usage) : {}).parts || {}, band = PARTS.len || [0.75, 1.25], nd = PARTS.details || [2, 3], slack = Number(PARTS.slack) || 0;
  const done = [...old, ...cuts].filter(c => c.placeParts && !c.sfree);
  for (const c of cuts) {
    if (!(Number(c.vary) >= PARTS_FROM) || c.sfree || (c.placeText || '').trim()) continue;
    delete c.placeParts;
    const pp = partsOf(c.place, world);
    if (!pp) continue;
    const layouts = [...(pp.layouts || [])], details = [...pp.details], implied = pp.implied || [];
    /* 이 묶음에서 같은 곳 · 그려 놓으면 같은 곳이 쓴 조각(글 · 이름 낱말) */
    const near = done.filter(o => o !== c && (o.place === c.place || looksSame(c.place, o.place, world)));
    const nearText = new Set(near.flatMap(o => [o.placeParts.layout, ...(o.placeParts.details || [])])), nearWords = new Set(near.flatMap(o => (o.placeParts.details || []).flatMap(partWords)));
    const score = t => 4 * (nearText.has(t) ? 1 : 0) + 2 * (partWords(t).some(w => nearWords.has(w)) ? 1 : 0) + (U[c.place + '|' + t] || 0);
    const lowest = list => { if (!list.length) return null; const lo = Math.min(...list.map(score)), pool = list.filter(t => score(t) - lo < 0.5); return pool[Math.floor(ra() * pool.length)]; };
    /* 꼭 싣는 것 — 특징 낱말 · 컷 글 낱말 */
    const need = partNeeds(c), bag = partBag(c), has = (t, k) => !!t && FEAT_RE[k].test(t);
    const coreHas = k => has(pp.core, k) || implied.includes(k);
    const wantFeat = [...need.all.filter(k => !coreHas(k)).map(k => [k]), ...need.any.filter(a => !a.some(coreHas))];
    let layout = '';
    if (layouts.length) {
      const fit = layouts.filter(t => wantFeat.some(a => a.some(k => has(t, k))) || partWords(t).some(w => bag.has(w)));
      layout = lowest(fit.length ? fit : layouts);
    }
    const layWords = () => new Set(partWords(layout)), echo = t => { const lw = layWords(); return partWords(t).some(w => lw.has(w)); };   /* 공간 구조와 같은 이름(「by the window — … a tall window」)은 싣지 않는다 */
    const covered = a => a.some(k => coreHas(k) || has(layout, k));
    const forced = [];
    for (const a of wantFeat) { if (covered(a) || forced.some(t => a.some(k => has(t, k)))) continue; const d = lowest(details.filter(t => a.some(k => has(t, k)) && !forced.includes(t) && !echo(t))); if (d) forced.push(d); }
    for (const t of details) if (!forced.includes(t) && !echo(t) && partWords(t).some(w => bag.has(w))) forced.push(t);
    /* 선택 요소 수 — nd 가운데 하나(따로 된 난수), 지금 문장 낱말 수의 band 몫(위는 slack 낱말까지) 안으로 */
    const orig = wordCount(P.placeEn(C2.place(T2, c.place), world)), hi = Math.max(orig * band[1], orig + slack), lo = orig * band[0];
    const lenOf = ds => wordCount(P.partsText({ core: pp.core, layout, details: ds }));
    const want = nd[Math.floor(ra() * nd.length)];
    const chosen = forced.slice();
    while (chosen.length < want) { const d = lowest(details.filter(t => !chosen.includes(t) && !echo(t))); if (!d) break; chosen.push(d); }
    /* 길면 — 선택 요소를 nd 의 가장 작은 수까지 → 공간 구조를 빼거나(반은) 선택 요소를 하나 더 빼기 → 선택 요소 하나까지 → 공간 구조 빼기. 짧으면 더한다 */
    const layNeeded = () => !!layout && (wantFeat.some(a => !a.some(coreHas) && a.some(k => has(layout, k))) || partWords(layout).some(w => bag.has(w)));   /* 특징을 덮거나 컷 글이 이름을 댄 공간 구조는 남긴다 */
    const drop = floor => { while (chosen.length > Math.max(floor, forced.length) && lenOf(chosen) > hi) { const free = chosen.filter(t => !forced.includes(t)), worst = free.reduce((a, t) => score(t) >= score(a) ? t : a); chosen.splice(chosen.lastIndexOf(worst), 1); } };   /* 가장 많이 쓴 것부터(같으면 나중에 더한 것) */
    drop(Math.min(...nd));
    if (layout && lenOf(chosen) > hi && !layNeeded() && !(chosen.length > Math.max(1, forced.length) && ra() < 0.5)) layout = '';
    drop(1);
    if (layout && lenOf(chosen) > hi && !layNeeded()) layout = '';
    for (let i = 0; i < chosen.length && lenOf(chosen) > hi; i++) {   /* 그래도 길면(꼭 싣는 공간 구조) — 골라 넣은 선택 요소를 더 짧은 것으로 */
      if (forced.includes(chosen[i])) continue;
      const alt = details.filter(t => !chosen.includes(t) && !echo(t) && wordCount(t) < wordCount(chosen[i])).sort((x, y) => wordCount(x) - wordCount(y) || score(x) - score(y))[0];
      if (alt) chosen[i] = alt;
    }
    while (lenOf(chosen) < lo) { const d = lowest(details.filter(t => !chosen.includes(t) && !echo(t))); if (!d) break; chosen.push(d); }
    c.placeParts = { core: pp.core, ...(layout ? { layout } : {}), details: details.filter(t => chosen.includes(t)) };   /* 표 차례로 */
    done.push(c);
  }
  return cuts;
}
/* 장소 조각 글의 메아리 — 공간 구조 · 선택 요소 · core 가 같은 이름 낱말을 두 번 대면(「by the window — … a tall window」) 그 낱말 */
function partsEcho(pp) {
  if (!pp) return '';
  const seen = new Map();
  for (const t of [pp.core, pp.layout, ...(pp.details || [])].filter(Boolean)) for (const w of partWords(t)) { if (seen.has(w) && seen.get(w) !== t) return w; seen.set(w, t); }
  return '';
}
/* ══ 사건(2026-11-29 — 포켓몬공방에서 옮김: 사용자 「일상컷 구분을 엄청 많이 해놨는데도 겹치는 느낌이 많은 원인이 무엇일까 … 특별한 상황에 대한 설정이 없는것 같아」 →
   「5가지 다 넣어도 좋을 거 같은 아이디어네」 → 「다른 공방에도 적용해줘」). 장소 · 옷 · 자세는 잘게 나뉘었는데 「무슨 일이 일어나고 있나」 가 비어 있었다(늘 「장소 앞에서 포즈 잡은 여자」).
   세계마다 일곱 장 — 장면 컷 EVENT_MIN ~ EVENT_N 장(씨앗으로)에 사건 하나(표 events · 틀 event_templates × 소품 — 공용 모듈 eventCands), 자유 설계 칸 둘(sfree)엔 사건 종류 하나(event_kinds —
   맡은 쪽이 그 사람에게서 나오는 사건을 짓는다). 필수 갈래 컷(노출 · 나라 안 · 게임 코스프레 — 2026-11-30)이 먼저(REQ_EVENT_MAX 장까지), 그다음 넓은 컷. 상황 노출 · 놀이터 · 동물 돌봄 ·
   그 원소의 물건 컷엔 안 준다(eventSkip — 사건 컷은 PROP 줄이 빠져 그 물건이 안 보인다). 넓은 컷만 되는 사건(표 frames 없음 — 2026-11-30 부터 가까이도 되는 줄은 가까운 컷이 그대로 받는다, 아래 CLOSE_EVENT_FRAMES)은 넓은 컷(공용 모듈 EVENT_FRAMES)에서 — 이미 넓으면 그대로, 아니면 묶음이 안 쓴 넓은 프레이밍으로
   넓히거나 다른 장면 컷과 프레이밍을 맞바꾼다(그 장소 · 그 프레이밍의 안 쓴 자세 추천으로 몸 칸을 다시 — reframe). 바꾼 묶음은 묶음 규칙(check — 프레이밍 한 번씩 · 먼 컷 · 가까운 컷 · 자세 추천 겹침 없음 …)을
   다시 지켜야 받는다. 한 세계 묶음 안 종류가 안 겹치고, 다른 카드(그림 저장소 기록 — sceneUsage) · 다른 세계 · 최근 기록이 덜 쓴 사건부터. 인물 사건(types — subjectOf: 나라 갈래 · 원소 · 상태 · 합성 · 가문 · 주민 물건)은
   한 세계 묶음에 TYPE_EVENT_MAX 장까지(2026-11-30 둘 → 하나), 첫 장만 조금 먼저, 같은 카드 다른 세계가 쓴 걸쇠는 조금 뒤로. 표정은 사건의 exprs 가운데 EXPR_EVENT(일상컷 표정 + 사건이 부르는 분명한 표정 다섯 — 눈을 질끈 감은 웃음 · 지루함 · 졸림 · 지침 · 짜증은 그대로 빼고)에서
   묶음이 안 쓴 것, 없으면 비운다. 날씨 · 시간대는 ambient 뒤에 그 사건과 안 맞으면 비운다(eventAmbience). 사건 컷의 몸 칸은 지시문에 안 실린다 — 몸은 사건이 정한다 */
const EVENT_ROWS = tree2.events || [], EVENT_KINDS = (tree2.event_kinds || []).map(k => k.key);
const CHAR_FRESH_TRIES = 60;   /* 인물 사건 — 같은 카드 다른 세계가 쓴 것을 다시 쓰기 전에 다른 묶음으로 다시 짜 보는 수(2026-11-30) */
const CHAR_OWN_TRIES = 20;   /* 인물 사건 — 그 사람 몫 사건(원소 · 주민 물건 · 가문)이 있는 카드에 나라 갈래 · 상태 · 합성 사건만 얹혔으면 다른 묶음으로 다시 짜 보는 수(2026-12-13 — 툴륨 몫 사건은 다 하늘이 보이는 곳인데 묶음에 하늘 장소가 없어 란타넘족 사건으로 갔다) */
const EVENT_MIN = 2, EVENT_N = 3, REQ_EVENT_MAX = 2, TYPE_EVENT_MAX = 1, EVENT_FRAMES = C2.EVENT_FRAMES || ['environmental', 'full_body', 'three_quarter'];
/* 옷 활동 사건(2026-12-01 사용자 「농구저지나 비치발리(수영복,유니폼 등)을 입었을 땐 공 돌리기, 남이 던진 공을 잡기위해 뛰었는데 손이 안닿거나 바닥에 엎어지는 등」) — 표 outfit 에 act_* 특징.
   옷마다 붙인 특징(outfit_features.add — wear_* 사건)과 의상 계열 특징(defaults — fam_* 사건). 공통 사건을 얹는 컷의 옷에 맞는 옷 사건이 있으면 OUTFIT_EVENT_RATE 로 그 가운데서 먼저(옷마다 특징),
   계열 특징 사건은 조금 낮게(OUTFIT_FAM_RATE). 공통 사건을 얹을 컷을 고를 때도 옷 사건이 되는 컷을 조금 먼저. 묶음 규칙(인물 사건 한 장 · 가까운 사건 한도 · 종류 안 겹침 · 필수 갈래 한도)은 그대로 */
const OUTFIT_EVENT_RATE = 0.7, OUTFIT_FAM_RATE = 0.45;
/* 운동 컷(cut.sport)은 사건 받을 컷 차례에서 맨 앞 쪽 — 운동 중 상황(띠 풀림 · 체인 빠짐 · 평균대 휘청 …)이 붙게(2026-12-09 사용자 「운동중 일어나는 상황씬」) */
const SPORT_EVENT_LEAN = 30, SPORT_SPEC_RATE = 0.75;
const ACT_FAM_TAGS = new Set(Object.values((tree2.outfit_features || {}).defaults || {}).flat().filter(x => /^act_/.test(x)));
const actTags = r => ((r && r.outfit) || []).filter(x => /^act_/.test(x));
const isWearEvent = r => actTags(r).some(x => !ACT_FAM_TAGS.has(x)), isFamWearEvent = r => !isWearEvent(r) && actTags(r).length > 0;
/* 그 컷의 옷에 맞는 옷마다 특징 사건이 있나(넓은 컷 · 제 프레이밍 — 장소 · 시대 · 옷 그대로) */
const wearFits = c => EVENT_ROWS.some(r => isWearEvent(r) && !r.types && [c.frame, ...EVENT_FRAMES].some(f => C2.eventOk(T2, { ...c, frame: f, weather: '', time: '' }, r)));
/* 사건 컷 거리 섞기(2026-11-30 사용자 「액션이라고 해서 몸 전체가 나오는 구도만 쓰는것도 좀 심심할거 같기한게」 → 「1~3번 추천대로 해줘」) — 사건 줄마다 제 거리(표 frames):
   가까이도 되는 줄(표정 · 손 · 얼굴 · 가슴 가까운 작은 소품으로 읽히는 것 — 원인과 반응이 다 한 장에)은 가슴 위 · 허리 위(얼굴만으로 읽히면 얼굴 클로즈업)에도, 나머지(frames 없음)는 넓은 컷만(EVENT_FRAMES).
   가까운 컷(CLOSE_EVENT_FRAMES)은 프레이밍을 넓히지 않고 가까이도 되는 사건을 받고, 넓은 컷만 되는 사건은 예전처럼 넓히거나 맞바꾼다. 가까운 사건은 묶음에 CLOSE_EVENT_MAX 장까지(check),
   사건 컷이 둘 이상이면 가까운 한 장 · 넓은 한 장이 섞이게 먼저 찾는다(못 찾으면 그대로 — 묶음을 버리지 않는다) */
const CLOSE_EVENT_FRAMES = ['face_close', 'chest_up', 'waist_up'], CLOSE_EVENT_MAX = 1;
const isCloseEvent = c => !!(c && c.event && CLOSE_EVENT_FRAMES.includes(c.frame));
/* 게임 코스프레 컷의 사건(2026-11-30 사용자 「코스프레컷도 다른 필수컷처럼 전신 장면까지같이 포함시켜주고」) — 다른 필수 컷처럼 받되(넓은 · 가까운 사건 다), 옷을 덮거나 바꾸거나 벗기는 사건
   (표 not_cosplay — 겉옷 걸쳐 주기 · 담요 · 목욕 · 모자 · 왕관 · 화환 · 목도리 · 신발 벗어 듦 · 밀가루 · 페인트 · 물에 들어감 …)과 다른 게임의 물건으로 읽힐 소품의 틀 사건(COS_EVENT_PROP_SKIP — 활 · 가면 · 검 · 물총 · 마법서 · 지팡이 · 안경 · 헬멧 · 모자 · 게임기 …)은 안 고른다.
   코스프레 줄(게임 · 캐릭터 · 재단 · 코스튬 줄)은 글자 그대로, 사건 줄은 다른 컷처럼 더해진다 */
const COS_EVENT_PROP_SKIP = /\b(?:archery bow|masquerade|mask|sword|gun|spellbook|(?<!bubble )wand|glasses|helmet|cap|bat|game|console|controller|golf club)\b/i;
const eventCosOk = (c, r) => !isCosplay(c) || !(r && (r.not_cosplay || (r.prop && COS_EVENT_PROP_SKIP.test(((C2.prop(T2, r.prop) || {}).en) || r.prop))));
/* 필수 갈래 컷처럼 세는 컷 — 노출 · 나라 안 갈래 + 게임 코스프레(2026-11-30 「코스프레컷도 다른 필수컷처럼」 — 사건 칸 차례 먼저 · REQ_EVENT_MAX 를 같이 센다) */
const reqLike = c => !!(c && (requiredType(c) || isCosplay(c)));
const EXPR_EVENT = [...EXPRS.filter(e => !EXPR_ALLURE.includes(e)), 'surprised', 'flustered', 'determined', 'laughing_open', 'playful'];
const eventRow = key => key ? C2.eventRowOf(T2, key) : null;
const evFamily = k => { const s = String(k || ''), i = s.indexOf('.'); return i < 0 ? s : s.slice(0, i); };   /* 틀 사건은 틀 하나로 센다 */
const eventKindOf = c => !c ? '' : c.evkind || ((eventRow(c.event) || {}).kind) || '';
/* 인물 사건의 걸쇠(types — 2026-11-30 사용자 「사건을 추가했더니, 좀 더 재밌는 장면들이 많이 나오던데, 이걸 다듬고 더 추가하는것도 좋을거 같아」 마지막 걸음 — 그 사람에게서 나오는 사건):
   나라 갈래(category) · 원소 열쇠(he · hg …) · 물질 상태(state:gas · state:liquid …) · 합성 원소(synthetic) · 가문(fam:<가문 열쇠> — 가문주 · 주민) · 주민 물건(obj:<주민 열쇠>). 표 events 의 types 가 이 가운데 하나라도 있으면 된다 */
const subjectOf = card => { const c = (card && card.c) || {}, e = c.element || {};
  return { types: [e.category, e.key, e.state && 'state:' + e.state, e.synthetic && 'synthetic', c.family && c.family.key && 'fam:' + c.family.key, c.citizen && c.citizen.key && 'obj:' + c.citizen.key].filter(Boolean) }; };
/* 그 사건을 부른 걸쇠 — 인물 사건이 그 사람 걸쇠 가운데 무엇으로 맞았나(같은 카드 다른 세계 묶음이 쓴 걸쇠는 뒤로 — 돌려 가며) */
const hookOf = (r, sub) => ((r && r.types) || []).find(x => sub.types.includes(x)) || '';
/* 그 사람 몫 걸쇠의 무게(2026-11-30 — 삼국지 evOwn 처럼, 사용자 개인 사건이 더 나오게): 원소 열쇠 · 주민 물건(obj:) 0.2 · 가문(fam:) 0.1 · 나라 갈래 · 상태 · 합성 0.
   점수에서 뺀다(낮을수록 먼저) — 다른 세계 묶음이 쓴 걸쇠의 돌림 벌점(0.3)보다 작게 두어 돌림이 먼저다.
   2026-12-03 — 원소 사건이 여섯이 되자 주민 카드의 제 물건 사건(하나 ~ 둘)이 원소 사건에 묻혀 안 나와, 주민 물건을 0.25 로 조금 더 먼저(그 카드에 가장 좁은 걸쇠 — 한 세계가 쓰면 돌림 벌점으로 다음 세계는 원소 사건) */
const ELEMENT_KEYS = new Set((D.elements || []).map(e => e.key));
const evOwn = (r, sub) => { const h = r && r.types ? hookOf(r, sub) : ''; return !h ? 0 : h.startsWith('obj:') ? 0.25 : ELEMENT_KEYS.has(h) ? 0.2 : h.startsWith('fam:') ? 0.1 : 0; };
/* 인물 사건 컷인가 — 사건 줄에 걸쇠(types)가 있다 */
const isCharEvent = c => !!(c && c.event && (eventRow(c.event) || {}).types);
/* 인물 사건을 찾는 차례(2026-12-03) — [같은 카드 다른 세계가 쓴 사건 빼기, 그 사람 몫 걸쇠만(2 — 기록에 아직 없는 것 · 1 — 다)]:
   아무도 안 그린 개인 사건 → 이 카드가 안 쓴 개인 사건 → 이 카드가 안 쓴 인물 사건(나라 갈래 · 상태 · 합성 포함) → 다시 쓰기. 한 단계 안에서는 모든 컷을 같은 차례로 본다 */
const OWN_FIRST = [[true, 2], [true, 1], [true, 0], [false, 0]];
/* 그 카드에 걸쇠가 맞는 인물 사건 줄(표 events — 틀 사건엔 걸쇠가 없다). 없으면 그 카드엔 인물 사건이 아예 없다 — 계획기가 멈춘다(걸쇠를 더한다) */
const charRows = card => { const sub = subjectOf(card); return EVENT_ROWS.filter(r => (r.types || []).some(t => sub.types.includes(t))); };
const eventSkip = c => !c || !!c.sfree || !!c.situ || kidsAt(c.place) || C2.companionAt(T2, c.place) || sigProp(c) || !!c.own;   /* 게임 코스프레 컷은 2026-11-30 부터 받는다(eventCosOk) */
const BODY_KEYS = [...C2.BODY, 'preset', 'use'];
/* 프레이밍만 f 로 — 그 장소 · 시대 · 의상 · 옷 그대로, 그 프레이밍의 자세 추천(묶음 · 다른 세계가 안 쓴 것 · 한 장까지 무리 지킴)으로 몸 칸을 다시 고른다. 표정은 새 추천에 맞게. 안 되면 null */
function reframe(c, f, card, cuts, old, others, r) {
  if (c.frame === f) return { ...c };
  const rest = [...old, ...cuts, ...others].filter(x => x && x !== c);
  const used = new Set(rest.map(x => x.preset).filter(Boolean)), onceUsed = new Set([...old, ...cuts].filter(x => x && x !== c).flatMap(onceOf));
  const onceTaken = rest.some(x => C2.presetOnce && C2.presetOnce(T2, x.preset));
  const base = { treeV: 2, era: c.era, place: c.place, ofam: c.ofam, prop: '' }, rp = list => pick(r, list);
  const shapes = c.vary && !c.varyLoose ? new Set([...old, ...cuts].filter(x => x && x !== c && !x.sfree).map(shapeOfCut).filter(Boolean)) : null;   /* 새 묶음(2026-12-17) — 묶음의 다른 컷과 같은 자세 꼴은 안 고른다 */
  const ps = presetsAt(base, card.g).filter(p => p.frame === f && !used.has(p.key) && !onceOf(p).some(x => onceUsed.has(x)) && !(onceTaken && C2.presetOnce && C2.presetOnce(T2, p.key)) && !(shapes && shapes.has(SHAPE_OF.get(p.key))))
    .map(p => ({ p, k: r() })).sort((a, b) => a.k - b.k).map(x => x.p);
  for (const p of ps) {
    let sc = C2.repair(T2, C2.applyPreset(T2, base, p.key), card.g, rp);
    sc = C2.repair(T2, { ...sc, item: c.item || '' }, card.g, rp);
    if (sc.frame !== f || sc.place !== c.place || sc.ofam !== c.ofam || (sc.item || '') !== (c.item || '') || sigProp(sc)) continue;
    const next = { ...c };
    for (const k of BODY_KEYS) next[k] = sc[k] || '';
    if (sc.kind) next.kind = sc.kind; else delete next.kind;
    const body = by(tree2.body, next.body), head = by(tree2.head, next.head), pool = exprPool(next);
    next.expr = body && body.face_hidden && !(head && head.look_back) ? '' : pool.includes(next.expr) ? next.expr : pick(r, pool);
    next.aspect = aspectOf(next);
    return next;
  }
  return null;
}
const replaceIn = (a, b) => { for (const k of Object.keys(a)) delete a[k]; Object.assign(a, b); };
/* 장면 컷에 사건 — 고른 것 [{ n, event, kind, frame }]. recentEv — 최근 기록(sceneUsage 의 eventRecent)이 쓴 사건 무리: 다른 후보가 있으면 안 고른다.
   needChar(2026-11-30 사용자 「인물 사건은 필수로 나오게 하는게 좋을거 같고」 — 여덟 장 새 계획): 먼저 인물 사건 하나를 같은 차례(필수 갈래 컷 → 넓은 컷)의 첫 맞는 컷에 얹고,
   그다음 나머지 사건(공통 — 수 EVENT_MIN ~ EVENT_N 은 인물 사건까지 센 그대로). 못 얹으면 인물 사건 없이 돌려주고 계획기가 다른 묶음으로 다시 짠다 */
function eventize(cuts, card, old = [], others = [], usage = null, ra = Math.random, recentEv = [], { needChar = false, charApart = needChar } = {}) {   /* charApart — 여덟 장 새 계획: 공통 사건 수에 인물 사건을 안 센다(옛 일곱 장 이하 계획은 전처럼 같이 센다) */
  for (const c of cuts) { delete c.event; delete c.evkind; }
  if (!EVENT_ROWS.length) return [];
  const sub = subjectOf(card), U = usage ? usageMemo(usage) : EMPTY_USAGE(), evUse = U.event || {}, kindUse = U.evkind || {};
  const recent = new Set([...recentEv, ...others.filter(o => o && o.event).map(o => evFamily(o.event))]);
  /* 돌림 벌점(2026-12-03 사용자 「자석 사건 고쳐」 — 전엔 같은 걸쇠(hooksUsed)에 벌점이라 1세계가 원소 사건을 쓰면 2 · 3세계는 나라 갈래 사건으로 밀려
     전이 금속 열 카드가 다 「손에 달라붙는 열쇠와 수저」 였다): 같은 카드 다른 세계 묶음 · 이 묶음 옛 컷이 쓴 사건 무리(evFamily)에만 — 걸쇠는 그대로 다시 써도 된다 */
  const famsUsed = new Set([...others, ...old].filter(o => o && o.event).map(o => evFamily(o.event)));
  const hereKinds = old.map(eventKindOf).filter(Boolean), hereEv = old.filter(c => c.event).map(c => evFamily(c.event)), picked = [];
  let typeEv = old.filter(c => (eventRow(c.event) || {}).types).length, reqEv = old.filter(c => c.event && reqLike(c)).length, closeEv = old.filter(isCloseEvent).length;
  let need = EVENT_MIN + Math.floor(ra() * (EVENT_N - EVENT_MIN + 1)) - old.filter(c => c.event && !(charApart && isCharEvent(c))).length;   /* 공통 사건 수(여덟 장 새 계획은 인물 사건을 따로 — 2026-11-30) */
  const rank = c => (reqLike(c) ? 0 : 10) + (EVENT_FRAMES.includes(c.frame) ? EVENT_FRAMES.indexOf(c.frame) : EVENT_FRAMES.length) - (wearFits(c) ? 1.5 + (c.sport ? SPORT_EVENT_LEAN : 0) : 0);   /* 필수 갈래 컷(게임 코스프레 포함 — 2026-11-30) 먼저 · 옷 사건이 되는 컷 조금 먼저(2026-12-01) */
  const elig = cuts.filter(c => !eventSkip(c)).map(c => ({ c, k: ra(), w: rank(c) })).sort((a, b) => a.w - b.w || a.k - b.k).map(x => x.c);
  /* 한 컷에 사건 하나 — charOnly 면 인물 사건만(strict 면 같은 카드 다른 세계 묶음이 쓴 사건은 빼고). 얹으면 true */
  const sameCard = new Set(others.filter(o => o && o.event).map(o => evFamily(o.event)));
  /* closeOnly(2026-11-30 거리 섞기) — 가까운 컷을 제 프레이밍 그대로만(넓히지 않는다). 가까운 컷은 가까운 사건이 CLOSE_EVENT_MAX 장 차기 전엔 제 프레이밍부터(가까이도 되는 사건 — 표 frames), 그 뒤엔 넓혀만 본다 */
  const place1 = (c, charOnly, strict = false, closeOnly = false, ownOnly = 0) => {   /* ownOnly — 1: 그 사람 몫 걸쇠(evOwn > 0 — 원소 · 주민 물건 · 가문) 사건만 · 2: 그 가운데 그림 저장소 기록에 아직 안 쓴 것만(2026-12-03) */
    /* 프레이밍 — 환경 컷 먼저: 지금 프레이밍이면 그대로, 묶음에 그 프레이밍이 없으면 넓히고, 있으면 그 장면 컷(사건 컷이 아닌 새 컷 — 상황 노출 컷은 그 상황이 새 몸에도 맞을 때)과 맞바꾼다. 한도는 check 가 본다 */
    const tries = [];
    if (CLOSE_EVENT_FRAMES.includes(c.frame) && closeEv < CLOSE_EVENT_MAX) tries.push({ f: c.frame });
    if (!closeOnly) for (const f of EVENT_FRAMES) {
      if (c.frame === f) { tries.push({ f }); continue; }
      tries.push({ f });
      const holder = cuts.find(x => x !== c && !x.sfree && x.frame === f);
      if (holder && !holder.old && !holder.event && !(holder.situ && SITU_NO_FRAME.includes(c.frame))) tries.push({ f, donor: holder });
    }
    for (const tr of tries) {
      const cand = reframe(c, tr.f, card, cuts, old, others, ra); if (!cand) continue;
      const dcand = tr.donor ? reframe(tr.donor, c.frame, card, cuts.map(x => x === c ? cand : x), old, others, ra) : null;
      if (tr.donor && (!dcand || (dcand.situ && !situAtPlace(dcand.situ, dcand)))) continue;   /* 상황 노출 컷과 맞바꾸면 그 상황이 새 몸 · 프레이밍에도 맞아야 */
      const list0 = C2.eventCands(T2, { ...cand, weather: '', time: '' }, ra, sub).filter(r => (!charOnly || r.types) && !(ownOnly && !evOwn(r, sub)) && !(ownOnly === 2 && evUse[evFamily(r.key)]) && !(strict && sameCard.has(evFamily(r.key))) && !hereKinds.includes(r.kind) && !hereEv.includes(evFamily(r.key)) && !(r.types && typeEv >= TYPE_EVENT_MAX) && eventCosOk(cand, r));
      if (!list0.length) continue;
      /* 옷 활동 사건 먼저(2026-12-01) — 옷마다 특징 사건이 있으면 OUTFIT_EVENT_RATE 로 그것만, 아니면 계열 특징 사건을 OUTFIT_FAM_RATE 로 */
      let listO = list0;
      if (!charOnly) { const wear = list0.filter(isWearEvent), famW = list0.filter(isFamWearEvent);
        const own = c.sport ? (((tree2.outfit_features || {}).add || {})[cand.item] || []).filter(x => /^act_/.test(x) && !(((tree2.outfit_features || {}).defaults || {})[cand.ofam] || []).includes(x)) : [], spec = wear.filter(r => [].concat(r.outfit).some(x => own.includes(x)));
        if (spec.length && ra() < SPORT_SPEC_RATE) listO = spec;   /* 운동 컷 — 그 운동만의 상황 먼저 */
        else if (wear.length && (c.sport || ra() < OUTFIT_EVENT_RATE)) listO = wear; else if (famW.length && ra() < OUTFIT_FAM_RATE) listO = famW; }
      const fresh = listO.filter(r => !recent.has(evFamily(r.key))), list = fresh.length ? fresh : listO;
      const score = r => (evUse[evFamily(r.key)] || 0) + 0.5 * (kindUse[r.kind] || 0) - (r.ofams ? 0.5 : 0) - (r.types && !typeEv ? 1 + evOwn(r, sub) : 0) + (r.types && famsUsed.has(evFamily(r.key)) ? 0.3 : 0);   /* 그 옷 갈래 사건 · 인물 사건은 조금 먼저(그 사람 몫 걸쇠가 조금 더 — evOwn), 다른 세계가 쓴 사건은 조금 뒤로(걸쇠가 아니라 사건 무리 — 2026-12-03) */
      const lo = Math.min(...list.map(score)), pool = list.filter(r => score(r) - lo < 1e-9), row = pool[Math.floor(ra() * pool.length)];
      const usedEx = new Set([...old, ...cuts].filter(x => x !== c && !x.sfree).map(x => x.expr).filter(Boolean));
      const exs = (row.exprs || []).filter(e => EXPR_EVENT.includes(e) && !usedEx.has(e));
      const ec = { ...cand, event: row.key, expr: exs.length ? exs[Math.floor(ra() * exs.length)] : '' };
      delete ec.moment;
      if (check(cuts.map(x => x === c ? ec : x === tr.donor ? dcand : x), card, old, others).filter(e => !LATER.test(e)).length) continue;
      replaceIn(c, ec); if (tr.donor) replaceIn(tr.donor, dcand);
      hereKinds.push(row.kind); hereEv.push(evFamily(row.key)); if (!(charApart && row.types)) need--; if (reqLike(c)) reqEv++; if (row.types) typeEv++; if (isCloseEvent(c)) closeEv++;
      picked.push({ n: c.n, event: row.key, kind: row.kind, frame: c.frame, ...(row.types ? { char: hookOf(row, sub), ...(sameCard.has(evFamily(row.key)) ? { reuse: true } : {}) } : {}), ...(tr.donor ? { swap: tr.donor.n } : {}) });
      return true;
    }
    return false;
  };
  /* 인물 사건 먼저(2026-11-30) — 같은 차례의 첫 맞는 컷에. 같은 카드 다른 세계 묶음이 쓴 인물 사건은 어느 컷에도 안 될 때만 다시 쓴다(걸쇠 사건이 둘 ~ 셋뿐인 카드).
     2026-12-03 — 그 사람 몫 사건(원소 · 주민 물건 · 가문 걸쇠, 안 쓴 것)을 먼저 모든 컷에서 찾고, 없거나 안 맞을 때만 나라 갈래 · 상태 · 합성 사건(OWN_FIRST) */
  if (needChar && !typeEv) for (const [strict, ownOnly] of OWN_FIRST) { let done = false;
    for (const c of elig) { if (reqLike(c) && reqEv >= REQ_EVENT_MAX) continue; if (place1(c, true, strict, false, ownOnly)) { done = true; break; } }
    if (done) break; }
  /* 거리 섞기(2026-11-30) — 아직 가까운 사건이 없으면 공통 사건 첫 장은 가까운 컷(제 프레이밍 그대로)에서 먼저 찾는다. 인물 사건이 넓은 컷이면 이것으로 가까운 한 장 · 넓은 한 장,
     인물 사건이 가까운 컷이면 공통 사건은 다 넓은 컷(CLOSE_EVENT_MAX). 되는 가까운 컷이 없으면 넓은 것만 */
  if (need > 0 && !closeEv) for (const c of elig) { if (c.event || !CLOSE_EVENT_FRAMES.includes(c.frame) || (reqLike(c) && reqEv >= REQ_EVENT_MAX)) continue; if (place1(c, false, false, true)) break; }
  for (const c of elig) {
    if (need <= 0) break;
    if (c.event || (reqLike(c) && reqEv >= REQ_EVENT_MAX)) continue;
    place1(c, false);
  }
  return picked;
}
/* 자유 설계 칸(sfree)마다 사건 종류 하나 — 묶음(이미 있는 컷 · 장면 컷)이 안 쓴 종류 가운데 다른 카드가 덜 쓴 것 */
/* 2026-12-03 사용자 「응 1장은 일상순간으로 해주고, 1장은 사건인데…」 — 자유 설계 칸 둘 가운데 한 칸만 사건 종류(씨앗으로 옷 자유 · 갈래 자유 반반), 다른 칸은 사건 없이 「뜻밖이지만 자연스러운 일상의 한 순간」 그대로.
   이미 그린 자유 설계 칸(all)에 사건 종류가 있으면 새 칸엔 안 준다 */
function kindize(free, all, usage = null, ra = Math.random) {
  const U = usage ? usageMemo(usage) : EMPTY_USAGE(), kindUse = U.evkind || {}, here = all.map(eventKindOf).filter(Boolean);
  const sf = free.filter(c => c.sfree), one = all.some(c => c.sfree && c.evkind && !free.includes(c)) || !sf.length ? null : sf[Math.floor(ra() * sf.length)];
  for (const c of free) {
    delete c.evkind;
    if (c !== one || !EVENT_KINDS.length) continue;
    const ks = EVENT_KINDS.filter(k => !here.includes(k)); if (!ks.length) continue;
    const lo = Math.min(...ks.map(k => kindUse[k] || 0)), pool = ks.filter(k => (kindUse[k] || 0) === lo);
    c.evkind = pool[Math.floor(ra() * pool.length)]; here.push(c.evkind);
  }
  return free;
}
/* 사건 컷의 날씨 · 시간대 — 그 사건과 안 맞으면 비운다(사건이 정한다: 소나기 사건에 눈, 불꽃놀이 사건에 한낮) */
function eventAmbience(cuts) {
  for (const c of cuts) {
    const r = c.event && eventRow(c.event); if (!r) continue;
    if (r.weather && !r.weather.includes(c.weather || '')) delete c.weather;
    if (r.times && !r.times.includes(c.time || '')) delete c.time;
  }
  return cuts;
}
function ambient(cuts, old = [], ra = Math.random, usage = null, hairKey = '', world = '') {
  /* 전체 기록 비율(2026-11-18 사용자 A) — 그림 저장소의 다른 카드 컷에서 센 횟수를 0 ~ 1 로(가장 많이 쓴 값이 1). 묶음 안 횟수 다음으로 본다 */
  const U0 = usage ? usageOf(usage) : null, global = {};
  if (U0) for (const k of ['time', 'light', 'weather']) { const m = U0[k] || {}, top = Math.max(1, ...Object.values(m)); global[k] = Object.fromEntries(Object.entries(m).map(([x, n]) => [x, n / top])); }
  const used = {}, note = c => [...AMBIENT, 'camera'].forEach(k => { if (c[k]) { used[k] = used[k] || {}; used[k][c[k]] = (used[k][c[k]] || 0) + 1; } });
  old.filter(c => !c.sfree).forEach(note);
  const opts = { times: (T.CASUAL.times || []).map(x => x.key), hairs: (T.CASUAL.hairs || []).map(x => x.key), used, global, hairKey };   /* hairKey — 짧은 머리면 긴 머리 연출을 안 준다(2026-11-26) */
  for (const c of cuts) {
    /* 장면 자유 칸은 맡은 쪽이 짓는다 — 시간대만 준다(2026-11-18 사용자 B — 비면 늘 따뜻한 밤 실내로 그렸다) */
    if (c.sfree) { const a = C2.ambience(T2, c, ra, opts); if (a.time) { c.time = a.time; note({ time: a.time }); } else delete c.time; continue; }
    Object.assign(c, C2.ambience(T2, c, ra, opts));
    if (isCosplay(c)) delete c.hair;   /* 코스튬엔 제 머리 장식이 있다 — 머리 매무새 줄을 얹지 않는다(2026-11-15) */
    /* 역광 실루엣 상황은 빛이 뒤에서 — 밤 시간대는 뗀다 */
    if (c.situ === 'sheer_light') { c.light = 'back'; if (['night', 'neon', 'lamplight'].includes(c.time)) c.time = ''; if (c.weather === 'night_snow') c.weather = ''; }
    for (const k of AMBIENT) if (!c[k]) delete c[k];
    note(c);
  }
  /* 고개 · 몸 좌우(2026-11-20 — 공용 모듈 spreadTurns): 한 묶음 안에서 정면 · 왼쪽 · 오른쪽을 덜 쓴 쪽으로. 자유 설계 칸은 맡은 쪽이 짓는다 */
  if (C2.spreadTurns) C2.spreadTurns(T2, cuts.filter(c => !(c.sfree)), ra, old);
  /* 옷 꾸밈(2026-11-23 — 공용 모듈 spreadStyles, 사용자 「1,3,4,5,6번까지해서 공통으로 해줘」): 소재 · 입은 모양 · 핏 · 겹쳐 입기 · 장신구를 묶음 안에서 덜 쓴 것부터. 코스프레 · 자유 설계 · 직접 쓴 옷 글은 모듈이 뺀다. 두꺼운 겉옷 · 장갑은 눈 · 겨울일 때만 */
  /* 세계 원단(2026-12-14 사용자 「재질은 100% 다 그 세계쪽으로 몰기보다는 일정 비로 적용하는게 나을거 같아」): 세계 안 컷(나라 안 · 판타지 시대)만 소재 축의 그 세계 값이 world_rate 몫으로 — 지금 · 유산 장소 컷은 0 */
  if (C2.spreadStyles) C2.spreadStyles(T2, cuts.filter(c => !(c.sfree)), ra, old, { world, inWorld: sc => !['now', 'heritage'].includes(sc.era), cold: sc => /snow|winter|cold|frost|freez/.test([sc.season, sc.weather, sc.cityWeather].join(' ')) });
  return cuts;
}
/* 상황 — 상황 칸(situAt)에 그 옷에 맞는 것 하나. 이미 있는 컷 · 다른 세계 묶음이 쓴 상황은 뒤로. 장면과 따로 된 난수 */
function situate(cuts, at, old = [], others = [], rs = Math.random) {
  const used = new Set([...old, ...others].map(c => c.situ).filter(Boolean));
  cuts.forEach((c, i) => {
    if (i !== at) { delete c.situ; return; }
    const fit = P.situsFor(outfitEn(c)).filter(k => situAtPlace(k, c)); let pool = fit.filter(k => !used.has(k)); if (!pool.length) pool = fit;
    /* 젖은 옷은 거의 모든 옷에 맞아 늘 후보에 들었다(기록에서 가장 많은 상황) — 다른 후보가 있으면 열에 넷만 남긴다(2026-11-13) */
    if (pool.length > 1 && pool.includes('wet') && rs() >= 0.4) pool = pool.filter(k => k !== 'wet');
    if (pool.length) c.situ = pool[Math.floor(rs() * pool.length)]; else delete c.situ;
  });
  return cuts;
}
/* 자유 설계 칸(2026-11-11) — 옷 자유 칸(ofree, 사용자 2026-11-09 「일상컷도 1장은 gpt에게 노출의상 자유롭게 만들어달라고 해줘」)과 일곱째 갈래 자유 칸(gfree).
   둘 다 장면 줄을 짜지 않는다(sfree — 장소 · 활동 · 자세 · 구도 · 의상을 맡은 쪽이 T.FREE_DESIGN 덩어리에 채운다), 옷 색 · 데니어는 없다.
   갈래 자유 칸은 필수 노출 갈래 중 노출 갈래 컷과 다른 것 하나 + 상황 표 가운데 상황 노출 컷과 다른 것 하나(옷을 맡은 쪽이 지으니 「옷에 맞는 상황」 거름은 없다).
   다른 세계 묶음이 쓴 갈래 · 상황은 뒤로. recent 는 최근 장면 — 그림 저장소 기록의 최근 장면(recentScenes)에 같은 묶음의 장면 컷을 더한 것 */
function makeFree(cardKey, nums, kinds, cuts, old = [], others = [], recentList = [], rf = Math.random) {
  const all = [...old, ...cuts], bundle = all.filter(c => !c.sfree).sort((a, b) => a.n - b.n).map(c => sceneText(c, holdOfKey(cardKey))).filter(Boolean);
  const recent = [...new Set([...recentList, ...bundle])], out = [];
  const pickFrom = (list, avoid) => { const pref = list.filter(k => !avoid.has(k)), pool = pref.length ? pref : list; return pool[Math.floor(rf() * pool.length)]; };
  for (let i = 0; i < kinds.length; i++) {
    const c = { n: nums[i], treeV: 2, sfree: true };
    if (kinds[i] === 'ofree') c.ofree = true;
    else {
      const exFams = all.filter(x => EXPOSE_TYPES.includes(requiredType(x))).map(x => x.ofam), fams = EXPOSE_TYPES.filter(f => !exFams.includes(f));
      if (!fams.length) return null;
      c.gfree = pickFrom(fams, new Set(others.map(o => o.gfree).filter(Boolean)));
      c.gsitu = 'free';   /* 상황은 GPT 가 짓는다 — 우리 넷이 아닌 것 먼저(사용자 2026-11-11 「상황도 열어주자」) */
    }
    Object.assign(c, { recent, axes: { ...FIXED_AXES }, aspect: '2:3', unlocked: [] });
    out.push(c);
  }
  return out;
}
/* 장면 한 줄(영어, 트리 표 이름) — 장소 + 하는 일(소품 동작, 없으면 자세). 최근 장면 · 같은 묶음 장면을 자유 설계 칸에 적을 때 */
const HOLD = new Map();
function holdOfKey(key) { if (!key) return ''; if (!HOLD.has(key)) { const c = P.card(D, key); HOLD.set(key, c ? P.holdOf(c) : ''); } return HOLD.get(key); }
function sceneText(sc, hold = '') {
  const p = C2.place(T2, sc.place); if (!p) return '';
  const u = C2.use(T2, sc.use), pr = u && C2.prop(T2, u.prop), po = C2.posture(T2, sc.posture);
  const act = u && pr ? u.en.replace('{prop}', pr.signature ? (String(hold).split(/ with |, /)[0] || "her element's own object") : pr.en) : (po && po.en) || '';
  const short = t => String(t).split(/ — |, /)[0].replace(/\s+/g, ' ').trim();   /* 짧게 — 첫 덩어리만(「a mine gallery of rough rock walls, timber props, …」 → 앞 말) */
  return short(p.en) + (act ? ' — ' + short(act) : '');
}
/* 자유 설계 기록의 장면 — 채운 덩어리의 Place · Activity 줄(「…」 그대로면 없음) */
function freeText(text) {
  const g = re => ((re.exec(String(text || '')) || [])[1] || '').trim();
  const place = g(/^Place: (.+)$/m), act = g(/^Activity: (.+)$/m);
  if (!place || /…/.test(place)) return '';
  return place.replace(/\.$/, '') + (act && !/…/.test(act) ? ' — ' + act.replace(/\.$/, '') : '');
}
/* 최근 장면 — 그림 저장소의 모든 카드 일상컷 기록을 올린 날(imported, 없으면 date) 늦은 차례로, 같은 글은 한 번, n 개까지 */
const RECENT_CLIP = 240;
function recentScenes(dir, n = RECENT_N) {
  if (!dir || !fs.existsSync(dir)) return [];
  const rows = [];
  for (const k of fs.readdirSync(dir)) {
    if (!fs.statSync(path.join(dir, k)).isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(dir, k)).filter(x => /-casual\d+\.[a-z0-9_]+-ui\.json$/.test(x))) {
      let r; try { r = JSON.parse(fs.readFileSync(path.join(dir, k, f), 'utf8')); } catch (e) { continue; }
      if (!r || !r.scene) continue;
      const gen = r.generation || {}, text = r.scene.sfree ? freeText(gen.free_design || gen.free_prompt) : sceneText(r.scene, holdOfKey(r.card || k));
      if (text) rows.push({ when: String(r.imported || r.date || ''), at: k + '/' + f, text: text.length > RECENT_CLIP ? text.slice(0, RECENT_CLIP).replace(/[\s,;—-]+\S*$/, '') : text });   /* GPT 자유 설계 장면은 길 수 있다 — 피할 장면 줄이 길어지지 않게 자른다(2026-11-26 337자) */
    }
  }
  rows.sort((a, b) => b.when.localeCompare(a.when) || b.at.localeCompare(a.at));
  const out = [];
  for (const r of rows) { if (!out.includes(r.text)) out.push(r.text); if (out.length >= n) break; }
  return out;
}
/* 공방 안 자주 쓴 소품 · 놀이(2026-12-03 — 사용자 「겹치는 소품 피하기는 그 공방내에서만 피하게 하면 되지 않나?」) — 이 공방 그림 저장소 기록 가운데 채운 자유 설계 컷의
   Place · Activity 를 늦은 차례로 OFTEN_N 개 모아 표(T.FREE_DESIGN.oftenMotifs)의 소품 · 놀이를 컷마다 한 번씩 센다. OFTEN_MIN 번 넘게 나온 것을 많은 차례(같으면 표 차례)로 OFTEN_MAX 까지 — 열쇠 목록.
   자유 설계 칸의 often 에 적고 조립부가 「Used often lately in this atelier …」 한 줄로 싣는다. 다른 공방 기록은 안 읽는다 */
const OFTEN_N = 30, OFTEN_MIN = 3, OFTEN_MAX = 5;
function freeScenes(dir, n = OFTEN_N) {
  if (!dir || !fs.existsSync(dir)) return [];
  const rows = [];
  for (const k of fs.readdirSync(dir)) {
    if (!fs.statSync(path.join(dir, k)).isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(dir, k)).filter(x => /-casual\d+\.[a-z0-9_]+-ui\.json$/.test(x))) {
      let r; try { r = JSON.parse(fs.readFileSync(path.join(dir, k, f), 'utf8')); } catch (e) { continue; }
      if (!r || !r.scene || !r.scene.sfree) continue;
      const gen = r.generation || {}, text = freeText(gen.free_design || gen.free_prompt);
      if (text) rows.push({ when: String(r.imported || r.date || ''), at: k + '/' + f, text });
    }
  }
  rows.sort((a, b) => b.when.localeCompare(a.when) || b.at.localeCompare(a.at));
  return rows.slice(0, n).map(r => r.text);
}
function oftenMotifs(texts, motifs = T.FREE_DESIGN.oftenMotifs || []) {
  const got = new Map();
  for (const t of texts) for (const m of motifs) if (new RegExp(m.rx, 'i').test(t)) got.set(m.key, (got.get(m.key) || 0) + 1);
  return motifs.map((m, i) => ({ key: m.key, n: got.get(m.key) || 0, i })).filter(x => x.n >= OFTEN_MIN).sort((a, b) => b.n - a.n || a.i - b.i).slice(0, OFTEN_MAX).map(x => x.key);
}
const freeOften = dir => oftenMotifs(freeScenes(dir));
/* ══ 캐릭터만의 컷(2026-11-13) — 표 data/casual-own.json. 세계마다 한 장을 일상 묶음에 더해(번호 OWN_N — 묶음 장수 · 묶음 규칙에는 안 센다) 필수로.
   장면 글은 하나, 의상 줄만 노출 단계(bold → moderate → low)로 바뀐다. 손 · 구도는 표의 자세 추천을 트리로 풀어 쓴다(팔 규칙 그대로). 내용이 없는 카드 · 세계는 건너뛴다 */
const OWN = fs.existsSync(path.join(ROOT, 'data', 'casual-own.json')) ? JSON.parse(read('data/casual-own.json')) : { cards: {} };
const OWN_N = OWN.number || 90, OWN_LEVELS = OWN.levels || ['bold', 'moderate', 'low'];
const ownRow = (card, world) => (((OWN.cards || {})[card.key] || {}).worlds || {})[world] || null;
function ownCut(card, world, level = OWN_LEVELS[0], rr = Math.random) {
  const row = ownRow(card, world); if (!row) return null;
  if (!OWN_LEVELS.includes(level)) throw new Error('노출 단계는 ' + OWN_LEVELS.join(' · ') + ' — ' + level);
  const g = { ...card.g, world, land: '' };   /* 바탕 장소는 받침만 빌린다 — 땅은 안 본다 */
  const era = row.era || (C2.place(T2, row.base) || { eras: [] }).eras[0];
  /* 직업의 도구(row.prop)는 「그 물건」 소품 자리로 든다(sig_hold · sig_raise · sig_both · sig_low — 어느 장소에서나, 손 글은 트리 것) */
  let sc = { treeV: 2, era, place: row.base, ofam: row.ofam || 'everyday', prop: row.prop ? '0' : '', ...(row.prop ? { ownProp: row.prop } : {}) };
  if (!C2.presetOk(T2, sc, row.preset, g) && !row.use) throw new Error(`${card.key} ${world} 캐릭터만의 컷: 자세 추천 ${row.preset} 가 바탕 장소 ${row.base} 에서 안 된다 — 표의 base · preset 을 고친다`);
  sc = C2.repair(T2, C2.applyPreset(T2, sc, row.preset), g, l => l[0]);
  if (row.use) { const next = C2.set(T2, sc, 'use', row.use, g, l => l[0]); if (next.use !== row.use) throw new Error(`${card.key} ${world} 캐릭터만의 컷: 소품 동작 ${row.use} 가 ${row.preset} @ ${row.base} 에서 안 된다`); sc = next; }
  if (sc.posture !== (C2.preset(T2, row.preset) || {}).posture) throw new Error(`${card.key} ${world} 캐릭터만의 컷: ${row.preset} 의 자세가 ${row.base} 에서 안 된다`);
  Object.assign(sc, C2.ambience(T2, sc, rr, { times: (T.CASUAL.times || []).map(x => x.key), hairs: [] }));
  for (const k of AMBIENT) if (!sc[k]) delete sc[k];
  const body = by(tree2.body, sc.body), head = by(tree2.head, sc.head);
  return { ...sc, n: OWN_N, own: world, ...(row.prop ? { prop: '0', ownProp: row.prop } : {}), placeText: row.place, scene: row.activity, outfit: row.outfit[level] || row.outfit[OWN_LEVELS[0]], preset: row.preset,
    expr: body && body.face_hidden && !(head && head.look_back) ? '' : (l => l[Math.floor(rr() * l.length)])(EXPRS.filter(e => !EXPR_ALLURE.includes(e) && !EXPR_PRESET_ONLY.includes(e))), axes: { ...FIXED_AXES, skin_exposure: level }, aspect: aspectOf(sc), unlocked: [] };   /* 입술 내밀기 표정(EXPR_PRESET_ONLY)은 자세 추천 몫 — 직업컷 자세의 시선 줄과 「눈 감고 입술」 이 부딪혔다(2026-12-15 지시문 검토 S202 · E024) */
}
/* 기질(2026-12-03 — 사용자 「이대로 분배기랑 성향 만들어서 다른 공방에도 같이 적용해줘」, 포켓몬 공방 temperCuts 를 옮김) — 묶음을 다 짠 뒤(plan 밖 — 장면 · 씨앗은 그대로)
   data/temper-cast.json 에 그 카드(카드 열쇠)가 있으면 컷마다 기질(temper)과 반응(reaction — id · 자리 · 이끄는 쪽 · 기분 반전 · 한글 · 영어)을 적는다. 얼굴이 보이는 컷의 표정은 반응의 표정으로
   (묶음 안 겹침 없이) — 다만 묶음 규칙(check)의 표정 규칙(소품 동작 · 추천의 exprs · 사건의 exprs · 수위 낮춤 코스프레)에 걸리면 원래 표정 그대로. 자유 설계 칸은 기질만(Temperament 한 줄).
   before — 같은 세계에 이미 있는 컷(반응이 적힌 것만 겹침을 본다). 없으면 아무것도 안 바꾼다 */
const TM = ctx.window.AtelierTemper;
function temperExprOk(card, c, v) { return !check([{ ...c, expr: v }], card, [], []).some(e => e.startsWith(`칸 ${c.n || '?'}:`) && /표정/.test(e)); }
/* 사건 컷 몸(2026-12-07 — 도시 타이베이 판타지 2판 검수: 사건 행동과 계획 자세 · 기질 반응이 부딪혔다, 네 공방 같은 고침) — 계획 자세를 사건 글의 몸 갈래로 맞추고 poseBy · eventPose 를 적고
   지시문에 안 실리는 손 · 소품 동작 · 다리 · 시선 칸을 비운다(공용 모듈 eventRepose). 계획 · 기록 · 검수가 지시문과 같은 것을 보게. 기질 반응보다 먼저(반응이 자세 꼴을 본다) */
function reposeEvents(cuts, game) { for (const c of cuts) if (c && c.event && !c.sfree) C2.eventRepose(T2, c, C2.eventRowOf(T2, c.event), game); return cuts; }
function temperCuts(card, cuts, seed, before = []) {
  reposeEvents(cuts, card.g);
  const cast = TM.castOf(card.key);
  if (!cast) return cuts;
  const prior = before.filter(c => c.reaction && c.reaction.id).map(c => ({ kept: true, reaction: c.reaction, expr: c.expr }));
  TM.assignCuts({ cast, cuts: prior.concat(cuts), seed, tree2, eventRowOf: k => C2.eventRowOf(T2, k), isCharEvent: r => !!(r && r.types),
    avoid: (c, f, v) => f === 'expr' && !temperExprOk(card, c, v) });
  for (const c of cuts) if (c && c.reaction && EXPR_PRESET_ONLY.includes(c.expr)) { c.reaction = null; c.reactionWhy = 'pose_expr'; }   /* 입술 내밀기 컷 — 표정 줄이 남게(2026-12-09) */
  return cuts;
}
const temperText = c => c.reaction ? `\n        기질 ${c.reaction.sit} · ${c.reaction.lead === 'second' ? '둘째' : '기본'}${c.reaction.gap ? ' · 기분 반전' : ''} — ${c.reaction.ko}` : '';
const MUST = /^(필수 갈래가 없다|먼 컷|가까운 컷|그 원소의 물건을 든 컷이 없다|시대가 |게임 코스프레 컷이 없다|갈래 자유 컷이 없다|인물 사건이 없다)/;
/* 장면 컷을 다 짠 뒤에야 채우는 것 — 갈래 자유 칸(makeFree) · 인물 사건(eventize). 그 전 검사에선 안 본다 */
const LATER = /^(갈래 자유 컷이 없다|인물 사건이 없다)/;
/* cosplayUsed — 세 공방의 쓴 코스프레(cosplayUsage)에 이번에 짠 다른 세계의 것을 더한 목록. 비우면 아무도 안 쓴 것으로 본다(검사는 그렇게 돈다) */
function plan(card, slots, old, { seed = Date.now(), required = '', usage = {}, others = [], recent = [], cosplayUsed = [], shadeUsed = {}, events = true, cosSource = '', often = [], world = true } = {}) {   /* cosSource — 코스프레 출처를 정해 줄 때(game · anime), 비면 cosSourceFor */   /* events: false — 사건 없이(2026-11-29 전 꼴) · world: false — 세계컷 색 · 디테일 없이(2026-12-11 전 꼴, 옷 색 검사용) */
  /* 씨앗에 카드 · 세계를 섞는다 — 같은 씨앗이면 카드마다 같은 묶음이 나왔다 */
  card.g.world = card.world || '';   /* 그 세계에만 있는 자리(worlds_only) */
  const mix = [...(card.key + '|' + (card.world || ''))].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const rUse0 = rng((seed ^ mix ^ 0x5bd1e995) >>> 0), r0 = rng((seed ^ mix) >>> 0);
  const wantSport = !old.some(c => c.sport) && rng((seed ^ mix ^ 0x51ed270b) >>> 0)() < SPORT_RATE;   /* 운동 컷(2026-12-09) — 세계 묶음에 한 장, 따로 된 난수 */
  const ci = P.cards(D).indexOf(card.key), oldEx = old.some(c => EXPOSE_TYPES.includes(requiredType(c))), oldIn = old.some(c => requiredType(c) === 'nation');
  /* 정해 둔 두 갈래 중 아직 없는 것을 앞 칸부터 — 노출 갈래는 카드마다 란제리풍 · 수영복 · 역할극을 돌려 가며 */
  const total = slots.length + old.length, oldScene = old.filter(c => !c.sfree);
  /* 셋째 필수 — 게임 코스프레(2026-11-15, 여섯 장 묶음부터). 옛 묶음에 상황 노출 필수 컷이 있으면 그것이 셋째(그대로 통과) */
  const cos = total >= SITU_FROM && !old.some(isCosplay) && !old.some(c => c.situ && !requiredType(c)) ? pickCosplay(cosplayUsed, rng((seed ^ mix ^ 0x2545f491) >>> 0), () => true, cosSource || cosSourceFor(card.key, card.world, cosplayUsed)) : null;   /* 게임 / 애니 · 만화 번갈아(2026-12-01) */
  const wants = [oldEx ? '' : (required || EXPOSE_TYPES[Math.max(0, ci) % EXPOSE_TYPES.length]), oldIn ? '' : 'nation', cos ? 'cosplay' : ''].filter(Boolean);
  /* 자유 설계 칸 — 옷 자유(여섯 장 묶음부터) · 갈래 자유(일곱 장 묶음부터) 중 아직 없는 것을 맨 뒤 번호에. 칸이 모자라면 정해 둔 갈래(코스프레까지)가 먼저 */
  let room = slots.length - wants.length;
  const freeKinds = [];
  if (total >= OFREE_FROM && !old.some(c => c.ofree) && room > 0) { freeKinds.push('ofree'); room--; }
  if (total >= GFREE_FROM && !old.some(c => c.gfree) && room > 0) { freeKinds.push('gfree'); room--; }
  const freeNums = slots.slice(slots.length - freeKinds.length);
  slots = slots.slice(0, slots.length - freeKinds.length);   /* 여기부터 slots 는 장면을 짜는 칸만 */
  const needSig = card.g.signature_hold.length > 0 && !old.some(sigProp) && slots.length >= 3;
  /* 인물 사건 필수(2026-11-30) — 여덟 장 묶음(새 계획)에 이미 있는 컷에 없으면 이번 장면 칸에 꼭 한 장. 그 카드에 맞는 인물 사건이 없거나 얹을 장면 칸(코스프레 아닌 것)이 없으면 크게 멈춘다 */
  const needChar = events && total >= CHAR_FROM && !old.some(isCharEvent);
  const ownSub = subjectOf(card), hasOwn = needChar && charRows(card).some(r => evOwn(r, ownSub) > 0);
  if (needChar && !charRows(card).length) throw new Error(`${card.key} — 걸쇠가 맞는 인물 사건이 표에 하나도 없다(걸쇠 ${subjectOf(card).types.join(' · ')}) — data/casual-tree-v2.json events 에 이 카드의 걸쇠(나라 갈래 · 원소 · 가문 · 주민 물건) 사건을 더한다`);
  if (needChar && slots.length - (cos ? 1 : 0) < 1) throw new Error(`${card.key} ${card.world || ''} — 인물 사건을 얹을 장면 칸이 없다(이미 있는 컷에 인물 사건이 없고 짤 칸 ${slots.join(',') || '없음'} 은 코스프레 · 자유 설계 칸뿐) — --slots 에 장면 칸을 더한다`);
  let charMiss = 0;
  const oldFrames = new Set(oldScene.map(c => c.frame));
  const U0 = usageOf(usage);   /* 쓴 횟수 꼴은 한 번만(칸마다 다시 셌다 — 2026-11-24 속도) */
  /* 막히는 씨앗(2026-11-24 — 도시 계획기와 같이) — 한 카드에 묶음이 쌓이면 다른 세계 · 묶음이 쓴 자세 추천 · 옷이 늘어, 덜 쓴 실루엣 갈래의 옷이 「다른 세계가 입은 옷」 만 남거나
     미리 나눈 프레이밍에 남은 추천이 없어 400 번을 다 버렸다. 그러면 둘째 판(prune)에서 그 규칙(check)이 어차피 막을 고를 거리(쓴 자세 추천 · 입은 옷 · 쓴 곳 · 한도를 넘길 추천 ·
     남은 추천이 없는 프레이밍)를 처음부터 빼고, 미리 나눈 프레이밍이 스무 번 안 되면 한도가 남은 아무 프레이밍으로, 따로 된 난수로 다시 400 번. 규칙은 그대로, 첫 판은 옛 씨앗 그대로 */
  /* 셋째 판(loose, 2026-12-17 — 표 casual-variety 가 있을 때만): 둘째 판까지 다 버리면 둘째 판 그대로 짜되 새 묶음 규칙(비슷한 장소 · 같은 자세 꼴 · 쏠림 상한)만 푼다 — 컷에 varyLoose.
     보조 축은 그대로 고른다. 새 규칙이 묶음을 못 짜게 막지는 않는다(필수 칸이 이긴다) */
  for (let phase = 0; phase < (VARY ? 3 : 2); phase++) {
  const loose = phase === 2, prune = phase >= 1, vary = !!VARY && !loose;
  const r = loose ? rng((seed ^ mix ^ 0x1f83d9ab) >>> 0) : prune ? rng((seed ^ mix ^ 0x0b4f3a1d) >>> 0) : r0, rUse = loose ? rng((seed ^ mix ^ 0x5be0cd19) >>> 0) : prune ? rng((seed ^ mix ^ 0x7c1e9d55) >>> 0) : rUse0;
  const usedPresets = new Set([...old, ...others].map(c => c.preset).filter(Boolean)), worn = new Set(others.map(outfitKeyOf).filter(Boolean));
  const framePool = prune ? FRAMES.filter(f => (tree2.presets || []).some(p => p.frame === f && !usedPresets.has(p.key))) : FRAMES;
  if (!framePool.length) continue;
  for (let attempt = 1; attempt <= 400; attempt++) {
    /* 구도 몫(2026-12-15 사용자 구도 제안 — 하반신이 보이는 구도 75%): 공용 frameQuota 가 묶음 크기에 맞춰 나눈다(여덟 장 가까이 1 · 허리 1 · 무릎 2 · 전신 3 · 배경 1, 열한 장 1 · 1 · 3 · 4 · 2). 옛 꼴(프레이밍 여섯을 고루)은 모듈이 없을 때만 */
    let frames = C2.frameQuota ? C2.frameQuota(T2, slots.length, oldScene, framePool, r) : framePool.filter(f => !oldFrames.has(f)).sort(() => r() - 0.5);
    if (!C2.frameQuota) {
      if (frames.length < slots.length) frames = frames.concat(framePool.slice().sort(() => r() - 0.5)).slice(0, slots.length);
      frames = frames.slice(0, slots.length);
    }
    /* 코스프레 칸엔 얼굴 클로즈업을 두지 않는다 — 걸리면 다른 칸(정해 둔 칸 뒤 먼저)과 바꾼다 */
    const ci2 = wants.indexOf('cosplay');
    if (ci2 >= 0 && COS_NO_FRAME.includes(frames[ci2])) {
      const order = [...frames.keys()].filter(j => j >= wants.length).concat([...frames.keys()].filter(j => j < wants.length && j !== ci2));
      const j = order.find(k => !COS_NO_FRAME.includes(frames[k]));
      if (j === undefined) continue; [frames[ci2], frames[j]] = [frames[j], frames[ci2]];
    }
    const seen = [...oldScene, ...frames.map(frame => ({ frame }))];
    if (slots.length + oldScene.length >= 3 && (!seen.some(c => FAR.includes(c.frame)) || !seen.some(c => NEAR.includes(c.frame)))) continue;
    /* 시대 — 칸마다 먼저 나눠 준다. 이미 있는 컷까지 세어 몫(ERA_QUOTA)에 비해 가장 덜 쓴 시대부터(같으면 무게대로) */
    const ERAS = tree.eras.map(e => e.key), cnt = Object.fromEntries(ERAS.map(e => [e, 0]));
    old.forEach(c => { if (c.era in cnt) cnt[c.era]++; });
    /* 세계 안 갈래 칸은 「세계 안」 시대로 먼저 세고, 나머지 칸에 덜 쓴 시대부터(같으면 무게대로) 나눈 뒤 정해 둔 칸 뒤쪽만 섞는다 */
    if (wants.includes('nation')) cnt.nation++;
    const eras = [];
    for (let i = 0; i < slots.length; i++) {
      if (wants[i] === 'nation') { eras.push('nation'); continue; }
      const can = wants[i] === 'cosplay' ? COS_ERAS : ERAS;   /* 코스프레는 지금 현실 · 무대·환상만(나라 안 · 현장은 세계 시대와 부딪친다) */
      const ratio = x => cnt[x] / (ERA_QUOTA[x] || 1), lo = Math.min(...can.map(ratio)), e = weighted(r, Object.fromEntries(can.filter(x => ratio(x) === lo).map(x => [x, ERA_WEIGHT[x] || 1])));
      eras.push(e); cnt[e]++;
    }
    const tail = eras.slice(wants.length).sort(() => r() - 0.5); eras.splice(wants.length, tail.length, ...tail);
    /* 세계 특징 칸(2026-11-26 — 무중력 궤도 정거장): 그 세계에 정거장이 있고(메카) 이미 있는 컷에 없으면, 정해 둔 칸이 아닌 첫 「나라 안」 칸이 처음 40번은 정거장에서만 고른다(무게만으로는 거의 안 남았다) */
    const zgAt = !old.some(c => ZG_PLACES.has(c.place)) && C2.choices(T2, { era: 'nation' }, 'place', card.g).some(pl => ZG_PLACES.has(pl)) ? eras.findIndex((e, i) => e === 'nation' && !wants[i]) : -1;
    const free = slots.length - wants.length, sigAt = needSig && free > 0 ? wants.length + Math.floor(r() * free) : -1, cuts = [];
    /* 운동 컷 칸 — 운동 추천 프레이밍인 보통 칸 하나. 「지금」 시대가 아니면 「지금」 시대인 다른 보통 칸과 시대를 맞바꾼다(시대 몫은 그대로) */
    const plainAt = i => !wants[i] && i !== sigAt && i !== zgAt;
    const sportAt = wantSport ? frames.findIndex((f, i) => SPORT_FRAMES.has(f) && plainAt(i) && (eras[i] === SPORT_ERA || eras.some((e, j) => j !== i && e === SPORT_ERA && plainAt(j)))) : -1;
    if (sportAt >= 0 && eras[sportAt] !== SPORT_ERA) { const j = eras.findIndex((e, j2) => j2 !== sportAt && e === SPORT_ERA && plainAt(j2)); [eras[sportAt], eras[j]] = [eras[j], eras[sportAt]]; }
    for (let i = 0; i < slots.length; i++) {
      let got = null;
      const here = { ...U0, prop: { ...U0.prop }, ofam: { ...U0.ofam }, combo: { ...(U0.combo || {}) } }; cuts.forEach(c => { if (c.posture) here.combo[comboKey(c)] = (here.combo[comboKey(c)] || 0) + 2; const u = C2.use(T2, c.use); if (u) here.prop[u.prop] = (here.prop[u.prop] || 0) + 10; here.ofam[c.ofam] = (here.ofam[c.ofam] || 0) + 10; });   /* 묶음 안에서 이미 고른 옷 계열은 다시 덜 고른다(동탄룩 한 장까지) */   /* 칸마다 한 번(시도마다 같은 값이었다 — 2026-11-24 속도) */
      const pr = prune ? { presets: new Set([...usedPresets, ...cuts.map(c => c.preset)]), outfits: worn, fits: capFits(old, cuts), placeOk: placeOkFor(old, cuts, others) } : null;   /* 둘째 판 — 미리 나눈 프레이밍으로 스무 번, 안 되면 한도가 남은 아무 프레이밍 */
      const vr = vary ? varyRoom(card, [...old, ...cuts], !!wants[i]) : null;   /* 새 묶음 — 비슷한 장소 · 같은 자세 꼴 · 쏠림 상한(필수 칸은 상한 반만, 2026-12-17) */
      for (let k = 0; k < 60 && !got; k++) {
        const want = wants[i] || '', sc = slot(r, card, want, { onceUsed: new Set([...old, ...cuts].filter(Boolean).flatMap(onceOf)), once: [...old, ...cuts, ...others].some(x => x && C2.presetOnce && C2.presetOnce(T2, x.preset)), frame: pr && k >= 20 ? '' : frames[i], wantSig: i === sigAt && !want, era: eras[i], usage: here, rUse, zgOnly: i === zgAt && k < 40, sport: i === sportAt && k < 40, cut: cos ? cos.cut : '', citem: cos ? cosItemOf(cos) : '', prune: pr, vr });
        if (!sc) continue;
        const cand = { n: slots[i], ...sc };
        if (VARY) { cand.vary = VARY; if (loose) cand.varyLoose = true; }   /* 새 묶음 판(2026-12-17) — 묶음 규칙 · 보조 축이 이 컷을 본다 */
        if (i === sportAt && k < 40) cand.sport = true;
        if (want === 'cosplay') cand.cosplay = withAgain(cos, cosplayUsed, cand.place, rng((seed ^ mix ^ 0x68e31da4) >>> 0));
        if (!check([...cuts, cand], card, old, others).filter(e => !MUST.test(e)).length) got = cand;
      }
      if (!got) break;
      cuts.push(got);
    }
    if (cuts.length === slots.length && !check(cuts, card, old, others).filter(e => !LATER.test(e)).length) { colorize(cuts, old, others, rng((seed ^ mix ^ 0x27d4eb2f) >>> 0)); shadeize(cuts, card, old, shadeUsed, rng((seed ^ mix ^ 0x4cf5ad43) >>> 0)); denierize(cuts, rng((seed ^ mix ^ 0x165667b1) >>> 0));
      /* 상황 노출 — 필수가 아니다(2026-11-15). 이미 없으면 장면 컷 한 장(정해 둔 칸 · 코스프레 · 얼굴 클로즈업이 아닌, 맞는 상황이 있는 컷)에 SITU_RATE 로 */
      const rs = rng((seed ^ mix ^ 0x3c6ef372) >>> 0), sPool = old.some(c => c.situ) ? [] : cuts.map((c, i) => i).filter(i => (isCosplay(cuts[i]) ? cosSituOk(cuts[i]) : i >= wants.length && !requiredType(cuts[i])) && !SITU_NO_FRAME.includes(cuts[i].frame) && P.situsFor(outfitEn(cuts[i])).some(k => situAtPlace(k, cuts[i])));   /* 성인 캐릭터 코스프레 컷도 상황을 받는다(2026-12-01 「성인케릭터는 더 풀어줘」) — 수위 낮춤은 안 받는다 */
      situate(cuts, sPool.length && rs() < SITU_RATE ? sPool[Math.floor(rs() * sPool.length)] : -1, old, others, rs);
      /* 사건(2026-11-29) — 상황 노출 뒤 · 빛과 날씨(ambient) 앞: 프레이밍을 넓힌 몸 칸 위에 빛 · 고개 좌우 · 옷 꾸밈을 고르고, 안 맞는 날씨 · 시간대는 그 뒤에 비운다. 따로 된 난수.
         사건을 얹은 묶음이 끝 검사에 걸리면(새 자세 추천의 소품 동작이 고른 날씨와 안 맞는 일 …) 그 시도는 버리지 않고 사건 없이 — 사건 전과 같은 묶음(pre)으로 되돌려 다시 */
      const pre = events ? cuts.map(c => JSON.parse(JSON.stringify(c))) : null;
      const tail = ev => { const got = ev ? eventize(cuts, card, old, others, usage, rng((seed ^ mix ^ 0x6c8e9cf5) >>> 0), (usageMemo(usage).eventRecent || []), { needChar, charApart: events && total >= CHAR_FROM }) : [];
        ambient(cuts, old, rng((seed ^ mix ^ 0x7f4a7c15) >>> 0), usage, card.c ? P.hairKey(refVariant(card.key, card.world || '') === 2 ? P.card(D, card.key, { variant: 2 }) : card.c, card.world || '') : '', card.world || ''); eventAmbience(cuts);
        if (VARY) stagize(cuts, old, rng((seed ^ mix ^ 0x0d1b2c3f) >>> 0), usage, card.g);   /* 방향형 컷 — 몸 · 머리 · 카메라 · 시선을 다시 뽑는다(2026-12-17 4단계, 따로 된 난수 · 판 2 가 적힌 컷만) */
        momentize(cuts, old, rng((seed ^ mix ^ 0x2545f491) >>> 0), usage);
        if (VARY) auxize(cuts, old, rng((seed ^ mix ^ 0x2c1b3c6d) >>> 0), usage);   /* 보조 축 늘 고르기(2026-12-17 — 따로 된 난수, 판이 적힌 컷만) */
        if (VARY >= PARTS_FROM) partize(cuts, old, rng((seed ^ mix ^ 0x6a09e667) >>> 0), usage, card);   /* 장소 세부 조각(2026-12-17 5단계 — 따로 된 난수, 판 PARTS_FROM 이상이 적힌 컷만) */
        return got; };
      let evPicked = tail(events);
      /* 인물 사건을 못 얹었다(맞는 사건이 되는 장소 · 넓은 컷이 이 묶음에 없다) — 다른 묶음(장소 · 프레이밍이 바뀐다)으로 다시 */
      if (needChar && !cuts.some(isCharEvent)) { charMiss++; continue; }
      /* 같은 카드 다른 세계 묶음이 쓴 인물 사건을 다시 썼으면 — 처음 CHAR_FRESH_TRIES 번은 다른 묶음으로(다른 장소면 안 쓴 인물 사건이 될 수 있다), 그 뒤엔 받는다 */
      if (needChar && attempt <= CHAR_FRESH_TRIES && !prune && evPicked.some(x => x.reuse)) { charMiss++; continue; }
      if (hasOwn && attempt <= CHAR_OWN_TRIES && !prune && !cuts.some(c => isCharEvent(c) && evOwn(eventRow(c.event), ownSub) > 0)) { charMiss++; continue; }
      /* 상황 노출 늘 한 장(2026-11-16 「늘 1장은 나오게」) — 장면 컷이 있는데 맞는 옷이 없어 못 얹었으면 다른 묶음으로(그 세계에 이미 상황 컷이 있으면 그대로) */
      if (SITU_RATE >= 1 && !old.some(c => c.situ) && cuts.some((c, i) => i >= wants.length && !requiredType(c) && !isCosplay(c)) && !cuts.some(c => c.situ)) continue;
      const freeOf = () => { const fr = makeFree(card.key, freeNums, freeKinds, cuts, old, others, recent, rng((seed ^ mix ^ 0x1b873593) >>> 0)); if (fr && events) kindize(fr, [...old, ...cuts], usage, rng((seed ^ mix ^ 0x5f356495) >>> 0)); if (fr && often.length) for (const c of fr) c.often = [...often]; return fr; };   /* often — 공방 안 자주 쓴 것(2026-12-03) */   /* 자유 설계 칸의 사건 종류(2026-11-29) */
      let free = freeOf();
      if (evPicked.length && free && check([...cuts, ...free], card, old, others).filter(e => events || !/^인물 사건이 없다/.test(e)).length) { if (needChar) continue; cuts.splice(0, cuts.length, ...pre.map(c => JSON.parse(JSON.stringify(c)))); evPicked = tail(false); free = freeOf(); }
      if (!free || check([...cuts, ...free], card, old, others).filter(e => events || !/^인물 사건이 없다/.test(e)).length) continue;   /* 갈래 자유 칸에 남은 갈래가 없으면(노출 갈래가 장면 컷에 다 들었으면) 다시 · events: false 면 인물 사건 필수는 안 본다 */
      if (world) worldize(cuts, old, rng((seed ^ mix ^ 0x3b9aca07) >>> 0));   /* 세계컷 색 · 디테일(2026-12-11) — 묶음이 다 정해진 뒤, 따로 된 난수 */
      const all = [...old, ...cuts, ...free];
      return { cuts: [...cuts, ...free], attempt: phase * 400 + attempt, prune, loose, events: [...evPicked, ...free.filter(c => c.evkind).map(c => ({ n: c.n, kind: c.evkind, free: true }))], required: [...all.map(requiredType).filter(Boolean), ...all.filter(isCosplay).map(c => 'cosplay:' + (c.cosplay || {}).game + '/' + (c.cosplay || {}).cut), ...all.filter(c => c.situ).map(c => 'situ:' + c.situ), ...all.filter(c => c.ofree && c.sfree).map(() => 'ofree'), ...all.filter(c => c.gfree).map(c => 'gfree:' + c.gfree + '+' + c.gsitu)].join(' · ') }; }
  }
  }
  throw new Error('규칙을 다 지키는 묶음을 못 찾았다 — 이미 있는 컷이 칸을 너무 많이 차지했는지 본다' + (charMiss ? `(인물 사건을 못 얹은 시도 ${charMiss} 번 — ${card.key} 의 인물 사건이 되는 장소가 너무 적은지 본다)` : ''));
}

/* 기록 — 생성기 「기록 내보내기」 와 같은 꼴(P.casualRecord) + 그 기록이 놓일 자리 */
const recordRel = (key, world, n, style = STYLE) => `records/${key}/${world}-casual${n}.${style}-ui.json`;
/* 고른 세계 그림이 GPT 임의 설계인가 — 그림 저장소의 그 세계 기록(<세계>.<화풍>-ui.json)의 generation.design(2026-11-15, 삼국지와 같이). 그러면 일상컷 체형 줄은 체형 글 없이 그림의 몸만 */
/* 2026-11-29 세계컷 여섯 장 — generation.design 이 ours1 · ours2 · gpt1 · gpt2(옛 기록은 gpt_free). GPT 설계면 refFree, 우리 2안이면 일상컷도 2안(설계표 look.pick 이 아직 안 적혀도) */
function refDesign(key, world, style = STYLE, dir) {
  const f = path.join(dir || path.join(ROOT, '..', 'element-atelier-img', 'records', key), `${world}.${style}-ui.json`);
  if (!fs.existsSync(f)) return '';
  try { const g = (JSON.parse(fs.readFileSync(f, 'utf8')).generation || {}).design; return typeof g === 'string' ? g : ''; } catch (e) { return ''; }
}
function refFree(key, world, style = STYLE, dir) { return /^gpt(_free|1|2)$/.test(refDesign(key, world, style, dir)); }
/* 기본이 아닌 화풍은 1안도 박는다(2026-12-29) — 설계표 look.pick 은 기본 화풍에서 고른 안이라 따르면 다른 안의 몸 · 색 글이 붙는다 */
function refVariant(key, world, style = STYLE, dir) { const d = refDesign(key, world, style, dir); return d === 'ours2' ? 2 : d === 'ours1' && style !== S['default'] ? 1 : undefined; }
function record(card, world, cut) {
  const { n, ...scene } = cut;
  return { ...P.casualRecord(D, S, card.key, scene, { world, style: STYLE, tree, tree2, refFree: refFree(card.key, world), variant: refVariant(card.key, world), cosplay: COSPLAY }, n), record: recordRel(card.key, world, n) };
}
/* 게임 코스프레 1회차 칸의 2회차 몫 지시문(그리는 쪽이 더 고를 캐릭터가 없을 때) — 없으면 '' */
function againPrompt(card, world, cut) { const a = againScene(cut); return a ? record(card, world, a).prompt : ''; }
/* 이미 있는 컷 — 그 세계의 기록(<세계>-casualN.<화풍>-ui.json) */
function oldCuts(dir, card, world) {
  if (!dir || !fs.existsSync(dir)) return [];
  const re = new RegExp('^' + world + '-casual(\\d+)\\.' + STYLE + '-ui\\.json$');
  return fs.readdirSync(dir).filter(f => re.test(f) && Number(re.exec(f)[1]) !== OWN_N).map(f => {   /* 캐릭터만의 컷(OWN_N)은 묶음 밖 */
    const rec = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    return { n: Number(re.exec(f)[1]), ...(rec.scene.sfree ? { ...rec.scene } : C2.repair(T2, { ...rec.scene }, card.g)), old: true };   /* 자유 설계 칸은 트리로 채우지 않는다 */
  });
}
/* 등록된 그 세계의 일상컷 번호 */
function registered(card, world) {
  const v = (((JSON.parse(read('data/img.json')).img || {})[card.key] || {}).byStyle || {})[STYLE] || {};
  return (((((v.byForm || {})[world] || {}).casual || {}).f) || []).map(f => Number((/_casual(\d+)\.webp$/.exec(f) || [])[1])).filter(n => n && n !== OWN_N);
}
/* 그 세계의 캐릭터만의 컷이 벌써 있나 — 등록부 또는 기록 */
function ownDone(card, world, recDir) {
  const v = (((JSON.parse(read('data/img.json')).img || {})[card.key] || {}).byStyle || {})[STYLE] || {};
  const reg = (((((v.byForm || {})[world] || {}).casual || {}).f) || []).some(f => new RegExp('_casual' + OWN_N + '\\.webp$').test(f));
  return reg || [].concat(recDir || []).some(d => fs.existsSync(path.join(d, `${world}-casual${OWN_N}.${STYLE}-ui.json`)));
}
/* 캐릭터만의 컷 한 걸음 — 표에 내용이 있고 아직 없으면(등록 · 기록) 한 장. 일상 묶음이 다 찬 카드도 이 한 장은 짠다.
   --own-level 로 단계를 내려 다시 짓는다(막혔을 때 — IMAGE_RULES) */
function ownStep(card, world, seed, opt, recDir, worlds, before = []) {   /* before — 그 세계 묶음의 컷(기질 반응 겹침 — 2026-12-03) */
  if (ownRow(card, world) && (opt['own-level'] || !(ownDone(card, world, recDir)))) {
    /* 같은 카드의 다른 세계와 자세 추천(= 구도)이 같으면 짓지 않는다 — 표를 고친다(2026-11-13 사용자 「세 세계가 같은 구도인 직업컷은 세계마다 다른 자세로」) */
    const same = Object.entries((OWN.cards[card.key] || {}).worlds || {}).filter(([w, r]) => w !== world && r.preset === ownRow(card, world).preset).map(([w]) => w);
    if (same.length) { console.log(`  ${OWN_N} ✗ 캐릭터만의 컷 — ${same.join(' · ')} 세계와 같은 구도(${ownRow(card, world).preset}) · data/casual-own.json 을 고친다 · 건너뜀`); return; }
    const oc = ownCut(card, world, opt['own-level'] || OWN_LEVELS[0], rng((seed ^ 0x51ed270b) >>> 0));
    ownWorld(oc);   /* 세계컷 색(2026-12-11) — 직업 옷 글이 색을 적었으면(colorFixed) 그대로 */
    temperCuts(card, [oc], [seed, card.key, world, 'own', 'temper'].join('|'), before);   /* 캐릭터만의 컷도 기질 반응(익숙한 일 — familiar) */
    console.log(`  ${OWN_N} ◆ 캐릭터만의 컷 — ${ownRow(card, world).job_ko} · 노출 ${oc.axes.skin_exposure} · ${oc.preset}${oc.wcol ? ' · 세계컷 색' : ''}${temperText(oc)}`);
    if (opt.out) { const out = worlds.length > 1 ? path.join(opt.out, 'plan-' + world) : opt.out; fs.mkdirSync(out, { recursive: true }); const rec = record(card, world, oc);
      rec.own = { job_ko: ownRow(card, world).job_ko, level: oc.axes.skin_exposure, example: !!((OWN.cards[card.key] || {}).example) };
      fs.writeFileSync(path.join(out, `${world}-casual${OWN_N}.${STYLE}-ui.json`), JSON.stringify(rec, null, 1) + '\n'); fs.writeFileSync(path.join(out, `${world}-casual${OWN_N}-prompt.txt`), rec.prompt); }
  } else if (!ownRow(card, world)) console.log(`  ${OWN_N} ◇ 캐릭터만의 컷 — 아직 없음(data/casual-own.json 에 내용이 없다) · 건너뜀`);
}
function freeSlots(card, world, want = CASUAL_N) {
  const taken = new Set(registered(card, world)), out = [];
  for (let n = 1; taken.size + out.length < want; n++) if (!taken.has(n)) out.push(n);
  return out;
}
/* 쓴 횟수 — 그림 저장소의 모든 카드 기록에서(그 카드는 빼고): 소품(그 원소의 물건은 빼고) · 장소 · 옷 · 자세 추천 · 자세 · 표정 */
function sceneUsage(dir, skip) {
  const out = EMPTY_USAGE();
  let cuts = 0; Object.defineProperty(out, 'cuts', { get: () => cuts, enumerable: false });   /* 센 장면 기록 수(2026-12-17 — plan.json read.usage). 셀 수 없는 칸이라 쓴 횟수 꼴 · mergeUsage 에는 안 섞인다 */
  if (!dir || !fs.existsSync(dir)) return out;
  const add = (m, k) => { if (k) m[k] = (m[k] || 0) + 1; };
  const evWhen = [];
  for (const k of fs.readdirSync(dir)) {
    if (k === skip || !fs.statSync(path.join(dir, k)).isDirectory()) continue;
    for (const f of fs.readdirSync(path.join(dir, k)).filter(x => /-casual\d+\.[a-z0-9_]+-ui\.json$/.test(x))) {
      let rec, sc; try { rec = JSON.parse(fs.readFileSync(path.join(dir, k, f), 'utf8')); sc = rec.scene; } catch (e) { continue; }
      if (!sc) continue;
      cuts++;
      /* 사건(2026-11-29) — 사건 무리 · 종류의 쓴 수, 최근 기록(올린 날 늦은 차례)의 사건 무리 */
      if (sc.event) { add(out.event, evFamily(sc.event)); evWhen.push({ when: String(rec.imported || rec.date || ''), at: k + '/' + f, ev: evFamily(sc.event) }); }
      add(out.evkind, eventKindOf(sc));
      const u = C2.use(T2, sc.use);
      if (u && u.prop !== 'signature') { add(out.prop, u.prop); add(out.use, sc.use); }
      add(out.time, sc.time); add(out.light, sc.light); add(out.weather, sc.weather); if (sc.posture) { add(out.combo, comboKey(sc)); add(out.pose, poseKey(sc)); } add(out.moment, sc.moment);   /* 시간대 · 빛 · 날씨(2026-11-18 A — 전체 기록 비율) */
      add(out.place, sc.place); add(out.item, sc.item); add(out.preset, sc.preset); add(out.posture, sc.posture); add(out.expr, sc.expr); add(out.ofam, sc.ofam);
      if (sc.preset && sc.place) add(out.path, pathKey(sc.preset, sc.place));
      /* 보조 축(2026-12-17) — 축마다 값 · 그 장소에서 · 그 자세 꼴에서. 판이 적힌 컷의 none 축 「없음」 도 센다 */
      if (sc.placeParts && sc.place && !sc.sfree) { if (sc.placeParts.layout) add(out.parts, sc.place + '|' + sc.placeParts.layout); (sc.placeParts.details || []).forEach(d => add(out.parts, sc.place + '|' + d)); }   /* 장소 세부 조각(2026-12-17 5단계) — 장소|조각 글 */
      add(out.spot, sc.spot); add(out.depth, sc.depth); add(out.view, sc.view); const shape = shapeOfCut(sc); add(out.shape, shape);
      if (!sc.sfree) for (const [ax, rule] of Object.entries(AUX_AXES)) { const v = sc[ax] || (sc.vary && rule.none ? AUX_NONE : ''); if (!v) continue; add(out.aux, ax + '@' + sc.place + '=' + v); if (shape) add(out.aux, ax + '#' + shape + '=' + v); }
    }
  }
  evWhen.sort((a, b) => b.when.localeCompare(a.when) || b.at.localeCompare(a.at));
  for (const x of evWhen) { if (!out.eventRecent.includes(x.ev)) out.eventRecent.push(x.ev); if (out.eventRecent.length >= RECENT_EVENTS) break; }
  return out;
}
const RECENT_EVENTS = 6;   /* 최근 기록의 사건 무리 여섯(한 카드 세계 셋 × 두 장 안팎) — 다른 후보가 있으면 안 고른다 */
const propUsage = (dir, skip) => sceneUsage(dir, skip).prop;
/* 보조 축 한 마디(2026-12-17) — 날씨 · 빛 · 깊이 · 화면 자리 · 시점 · 순간 */
const auxText = c => { const ko = (kind, k) => k ? ((by(tree2[kind] || [], k) || {}).ko || k) : ''; const x = [['weather', '날씨'], ['light', '빛'], ['depth', '깊이'], ['spot', '자리'], ['view', '시점'], ['moments', '순간', 'moment']].map(([kind, nm, f]) => { const v = ko(kind, c[f || kind]); return v ? nm + ' ' + v : ''; }).filter(Boolean); return x.length ? ' · ' + x.join(' · ') : ''; };
function line(c) {
  if (c.sfree) {
    const fam = c.gfree ? (CT.family(tree, c.gfree) || {}).ko || c.gfree : '', si = c.gsitu === 'free' ? '상황 자유' : c.gsitu ? (by(T.CASUAL.situations, c.gsitu) || {}).ko || c.gsitu : '';
    const kd = c.evkind && by(tree2.event_kinds, c.evkind);   /* 사건 종류(2026-11-29) */
    return `${c.old ? '  (있음)' : '  '} ${c.n} ✦  ${c.gfree ? '갈래 자유 — ' + fam + ' · 상황 ' + si : '옷 자유'} │ 장면 통째 자유 설계(장소 · 활동 · 자세 · 구도 · 의상을 GPT · Claude 가 — 최근 장면 ${(c.recent || []).length} 개 피하기)${kd ? ' · ◆ 사건 종류 ' + kd.ko + '(맡은 쪽이 짓는다)' : ''}${c.temper && c.temper.base ? ' · 기질 ' + c.temper.base + (c.temper.second ? '+' + c.temper.second : '') : ''}`;
  }
  const p = C2.place(T2, c.place) || {}, f = CT.family(tree, c.ofam) || {}, it = CT.item(tree, c.ofam, c.item), u = C2.use(T2, c.use), pr = by(tree2.presets, c.preset);
  const ko = (list, k) => (by(list, k) || {}).ko || k || '—', hand = k => k === 'prop' ? '소품' : ko(tree2.hands, k);
  return `${c.old ? '  (있음)' : '  '} ${c.n} ${requiredType(c) || isCosplay(c) ? '★' : ' '}${C2.awkward(T2, c.ofam, c.place).length ? '⚠' : ' '} ${(CT.era(tree, c.era) || {}).ko} · ${p.ko} · ${f.ko}${it ? '(' + it.ko + ')' : ''} │ ${pr ? pr.ko : '—'} │ ` +
    `${ko(tree2.postures, c.posture)} · ${c.frame} ${c.aspect || '2:3'} · ${ko(tree2.body, c.body)} · ${ko(tree2.head, c.head)} · 오른손 ${hand(c.right)} · 왼손 ${hand(c.left)}${u ? ' · ' + ko(tree2.props, u.prop) + ' ' + u.ko : ''}${c.legs ? ' · ' + ko(tree2.legs, c.legs) : ''}${c.gaze ? ' · 시선 ' + ko(tree2.gaze, c.gaze) : ''}${c.shade ? ' · 색 ' + (shadeRow(c) || {}).ko : ''}${c.wcol ? ' · 세계컷 색' : ''}${c.wdet ? ' · 세계컷 디테일' : ''}${c.situ ? ' · 상황 ' + ko(T.CASUAL.situations, c.situ) : ''}${c.ofree ? ' · 옷 자유(노출 의상을 GPT · Claude 가)' : ''}${isCosplay(c) ? ' · 코스프레 ' + cosplayKo(c.cosplay) + (c.cosplay && c.cosplay.again ? ' · 더 없으면 ' + c.cosplay.again.character + '(2회차)' : '') : ''}${c.event ? ' · ◆ 사건 ' + ((eventRow(c.event) || {}).ko || c.event) + ((eventRow(c.event) || {}).types ? '(인물)' : '') + ' · 표정 ' + (c.expr || '—') : ''}${c.vary ? auxText(c) : ''}${c.staging ? ' · 방향형(손 · 다리는 모델)' : ''}${c.placeParts ? ' · 장소 조각 ' + [c.placeParts.layout, ...(c.placeParts.details || [])].filter(Boolean).length : ''}${temperText(c)}`;
}

/* ══ 옛 계획의 코스프레 다시 정하기(2026-11-16 — 등장인물 많은 게임도 계획기가 캐릭터를 정한다. 그 전에 짜 둔 계획의 pick 칸 「…」 을 새 규칙으로).
   계획 파일(records/<카드>/<세계>-casual-plan.json · -replan …)에서 아직 안 그린(그 번호의 기록이 없는) 게임 코스프레 칸의 cosplay 만 다시 정한다 —
   장소는 그대로라 그 장소가 받는 재단만(물가면 수영복 재단 · 트리가 그 자리에서 고를 수 있는 옷). 다른 칸은 그대로. 실제로 할지는 사용자가 정한다 */
/* 한 카드 폴더의 그 세계 계획 파일 — 처음 계획 먼저, 다시 짠 것(replan) 뒤(같은 번호면 뒤 것이 이긴다) */
function planFilesOf(dir, world) {
  let names = []; try { names = fs.readdirSync(dir); } catch (e) { return []; }
  const out = [];
  for (const n of names.filter(x => PLAN_FILE.test(x) && !PLAN_OLD.test(x)).sort()) {
    let p; try { p = JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8')); } catch (e) { continue; }
    if (!p || !Array.isArray(p.cuts)) continue;
    const w = p.world || (/^([^.-]+)[.-]/.exec(n) || [])[1] || '';
    if (!world || w === world) out.push({ file: path.join(dir, n), world: w, plan: p, re: /replan/.test(n) ? 1 : 0 });
  }
  return out.sort((a, b) => a.re - b.re);
}
/* 그 폴더에서 그린 번호(기록 파일 <세계>-casualN.<화풍>-ui.json) */
function drawnNums(dir, world) {
  let names = []; try { names = fs.readdirSync(dir); } catch (e) { return new Set(); }
  return new Set(names.map(n => REC_FILE.exec(n)).filter(m => m && (m[1] || '') === world).map(m => Number(m[2])));
}
/* 아직 안 그린 게임 코스프레 칸 — 번호마다 이기는 칸(뒤 파일) 하나. 칸마다 { n, cut, files } */
function pendingCosplay(dir, world) {
  const drawn = drawnNums(dir, world), by = new Map();
  for (const f of planFilesOf(dir, world)) for (const c of f.plan.cuts) {
    const n = cutNo(c); if (drawn.has(n)) continue;
    const was = by.get(n);
    if (isCosplay(c) && c.cosplay) by.set(n, { n, cut: c, files: [...((was || {}).files || []), f] });
    else if (was) by.delete(n);   /* 다시 짠 계획에서 코스프레가 아닌 칸이 됐다 */
  }
  return [...by.values()].sort((a, b) => a.n - b.n);
}
/* 그림 저장소에서 「계획은 있는데 아직 안 그린 pick 칸」(옛 1회차 — character 빈 칸) — 카드 · 세계 · 번호 */
function recosplayList(img = path.join(ROOT, '..', 'element-atelier-img')) {
  const rec = fs.existsSync(path.join(img, 'records')) ? path.join(img, 'records') : img, out = [];
  let cards = []; try { cards = fs.readdirSync(rec, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort(); } catch (e) { return out; }
  for (const card of cards) {
    const dir = path.join(rec, card), worlds = [...new Set(planFilesOf(dir, '').map(f => f.world))].sort();
    for (const w of worlds) for (const x of pendingCosplay(dir, w)) if (!String(x.cut.cosplay.character || '').trim())
      out.push({ card, world: w, n: x.n, game: x.cut.cosplay.game, cut: x.cut.cosplay.cut, file: path.relative(img, x.files[x.files.length - 1].file) });
  }
  return out;
}
/* 한 칸의 코스프레를 새 규칙으로 — 장소가 받는 재단만. used 는 쓴 것(기록 + 예약, 이 카드 · 세계의 옛 계획은 뺀 것) */
function recosplayCut(card, world, c, used, r = Math.random) {
  card.g.world = world;
  const { n, ...sc } = c, items = C2.choices(T2, { ...sc, item: '' }, 'item', card.g);
  /* 재단 → 실제 의상 후보(2026-12-07) 뒤로 옛 재단 옷 gc_<재단> 은 기록용(choices 가 숨긴다) — 그 재단의 옷(의상 후보 gc_<재단>__<옷> · 원작 그대로 gc_faithful)이 하나라도 받히면 그 재단 */
  const allowed = COS_CUTS.filter(k => cosCutOk(k, c.place) && items.some(it => cutOfItem(it) === k));
  const cos = allowed.length ? pickCosplay(used, r, k => allowed.includes(k), cosSourceOf(c.cosplay), o => items.includes(o.key)) : null;   /* 출처는 그 칸 그대로(옛 칸 = game) */
  if (!cos) return null;
  const next = { ...c, item: cosItemOf(cos), cosplay: cos };
  const errs = check([next], card, []).filter(e => e.startsWith(`칸 ${n}:`) && /코스프레|재단|코스튬|item=/.test(e));   /* 이 칸의 코스프레 규칙만(옛 계획의 다른 칸 사정은 안 본다) */
  if (errs.length) throw new Error(`${card.key} ${world} 칸 ${n} 다시 정한 코스프레가 규칙에 걸린다 — ${errs.join(' / ')}`);
  return next;
}
function recosplay(card, world, opt, recDir, used, seed) {
  const todo = pendingCosplay(recDir, world);
  if (!todo.length) { console.log(`${card.key} ${world} — 아직 안 그린 게임 코스프레 칸이 없다(계획 파일 ${planFilesOf(recDir, world).length} 개)`); return []; }
  const done = [];
  for (const x of todo) {
    const was = x.cut.cosplay, next = recosplayCut(card, world, x.cut, used, rng((seed ^ (x.n * 0x9e3779b1)) >>> 0));
    if (!next) { console.log(`  ${x.n} ✗ 남은 코스프레가 없다(장소 ${x.cut.place}) · 그대로 둠`); continue; }
    used.push({ game: next.cosplay.game, character: next.cosplay.character, cut: next.cosplay.cut, outfit: next.cosplay.outfit });   /* 같은 배치의 뒤 칸이 센다 */
    for (const f of x.files) {
      const p = f.plan, i = p.cuts.findIndex(c => cutNo(c) === x.n);
      if (i < 0) continue;
      p.cuts[i] = { ...p.cuts[i], item: next.item, cosplay: next.cosplay };
      p.recosplay = [...(p.recosplay || []).filter(r => r.n !== x.n), { n: x.n, was, date: new Date(Number(opt.now || Date.now())).toISOString().slice(0, 10) }];
      fs.writeFileSync(f.file, JSON.stringify(p, null, 1) + '\n');
    }
    const rec = record(card, world, next);
    console.log(`  ${x.n} ★ ${cosplayKo(was)} → ${cosplayKo(next.cosplay)} · ${x.files.map(f => path.basename(f.file)).join(' · ')}`);
    if (opt.out) { fs.mkdirSync(opt.out, { recursive: true }); fs.writeFileSync(path.join(opt.out, `${world}-casual${x.n}.${STYLE}-ui.json`), JSON.stringify(rec, null, 1) + '\n'); fs.writeFileSync(path.join(opt.out, `${world}-casual${x.n}-prompt.txt`), rec.prompt); }
    done.push(next);
  }
  return done;
}

const FLAGS = new Set(['fresh', 'recosplay']);
/* 다른 세계의 컷 — --records 를 어디로 주든 그림 저장소의 그 카드 기록 · 계획 폴더(--out, plan-<세계>)까지 합친다. 같은 번호는 앞 폴더 것
   (2026-12-09 사용자 「중복 조사」 — 신수 공방에서 --records 로 준 폴더에 다른 세계 기록이 없어 같은 카드 다른 세계가 같은 추천을 다시 골랐다. 이 공방 새 판도 같은 꼴) */
function otherWorldCuts(dirs, card, w) {
  const seen = new Map();
  for (const d of dirs) for (const c of oldCuts(d, { ...card, world: w }, w)) if (!seen.has(c.n)) seen.set(c.n, c);
  return [...seen.values()];
}
/* 아직 안 그린 다른 카드 계획(2026-12-09 — 여러 카드를 이어 짜면 다 같은 쓴 횟수를 보고 「가장 덜 쓴」 추천 · 옷으로 몰렸다).
   계획 폴더 뿌리(기본 pack/ · --out 의 두 칸 위, --pending 으로 바꾼다 · none)를 네 칸까지 훑어 이 화풍 계획 기록 가운데 그림 저장소에 같은 장면으로 없는 것을 쓴 횟수에 더한다. 지금 짜는 카드는 뺀다 */
const PEND_RE = /^(.+)-casual(\d+)\.([a-z0-9_]+)-ui\.json$/;
function pendingRoots(opt) {
  if (opt.pending === 'none' || opt.usage === 'none') return [];
  if (opt.pending) return String(opt.pending).split(',').filter(Boolean).map(d => path.resolve(d));
  const bad = new Set(['/', path.resolve(os.homedir()), path.resolve(ROOT, '..')]), out = [path.join(ROOT, 'pack')];
  if (opt.out) out.push(path.dirname(path.dirname(path.resolve(opt.out))));
  return [...new Set(out)].filter(d => !bad.has(d) && !path.resolve(ROOT).startsWith(d + path.sep) && fs.existsSync(d));
}
function pendingPlans(roots, key, imgRoots) {
  const got = new Map(), same = (a, b) => ['place', 'preset', 'item', 'posture'].every(k => (a[k] || '') === (b[k] || ''));
  const walk = (d, depth) => {
    let es; try { es = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
    for (const e of es) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) { if (depth < 4 && !['.git', 'node_modules', 'img', 'history'].includes(e.name)) walk(f, depth + 1); continue; }
      const m = PEND_RE.exec(e.name); if (!m || m[3] !== STYLE) continue;
      let r; try { r = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (err) { continue; }
      if (!r || !r.scene || !r.card || r.card === key) continue;
      if (imgRoots.some(root => { try { return same(JSON.parse(fs.readFileSync(path.join(root, r.card, e.name), 'utf8')).scene || {}, r.scene); } catch (err) { return false; } })) continue;   /* 그렸다 — 기록이 센다 */
      const pk = r.card + '|' + m[1] + '|' + Number(m[2]), t = fs.statSync(f).mtimeMs, was = got.get(pk);
      if (!was || t > was.t) got.set(pk, { t, f, card: r.card, name: e.name });
    }
  };
  for (const r of roots) walk(r, 0);
  return [...got.values()];
}
/* 안 그린 계획의 쓴 횟수 — 임시 폴더에 <카드>/<기록> 꼴로 두고 sceneUsage 로 센 뒤 더한다 */
function pendingUsage(pend, key) {
  if (!pend.length) return null;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'casual-pending-'));
  try {
    for (const x of pend) { fs.mkdirSync(path.join(tmp, x.card), { recursive: true }); fs.copyFileSync(x.f, path.join(tmp, x.card, x.name)); }
    return sceneUsage(tmp, key);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
const mergeUsage = (a, b) => { if (b) for (const k of Object.keys(b)) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) { a[k] = a[k] || {}; for (const [x, n] of Object.entries(b[k])) a[k][x] = (a[k][x] || 0) + n; } return a; };

function main(argv) {
  if (argv[0] === '--recosplay-list') {   /* 다시 정할 옛 pick 칸 보기 — 바꾸지 않는다 */
    const o = {}; for (let i = 1; i < argv.length; i++) o[argv[i].replace(/^--/, '')] = argv[++i];
    const rows = recosplayList(o.img || undefined);
    for (const x of rows) console.log(`${x.card}\t${x.world}\t${x.n}\t${x.game}/${x.cut}\t${x.file}`);
    console.log(rows.length ? `계획은 있는데 아직 안 그린 pick 칸 ${rows.length} 개 — node tools/casual-plan.cjs <카드> --world <세계> --recosplay 로 다시 정한다` : '계획은 있는데 아직 안 그린 pick 칸 없음');
    return 0;
  }
  const key = argv[0], opt = {};
  for (let i = 1; i < argv.length; i++) { const k = argv[i].replace(/^--/, ''); opt[k] = FLAGS.has(k) ? true : argv[++i]; }   /* --fresh · --recosplay 는 값 없이 */
  let card;
  try { card = cardOf(key); } catch (e) { console.error(e.message + '\n' + fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 20).join('\n')); return 2; }
  const recDir = opt.records || path.join(ROOT, '..', 'element-atelier-img', 'records', key);
  /* 다른 세계의 컷(그리고 --fresh 면 같은 세계의 옛 묶음까지) — 장면을 돌려쓰지 않게 겹침만 본다 */
  const allOld = w => oldCuts(recDir, { ...card, world: w }, w);
  if (opt.check) {
    const world = opt.world; card.world = world;
    if (!card.worlds.includes(world)) { console.error(`${key} 는 ${card.worlds.join(' · ')} 에 산다 — --world 로 하나`); return 2; }
    /* --from N: 옛 묶음 뒤에 더한 새 묶음(N 번부터)만 묶음으로 보고, 옛 묶음은 겹침에만 넣는다 */
    const from = Number(opt.from || 0), all = oldCuts(opt.check, card, world);
    const cuts = all.filter(c => c.n >= from), others = [...all.filter(c => c.n < from), ...card.worlds.filter(w => w !== world).flatMap(w => oldCuts(opt.check, { ...card, world: w }, w))];
    for (const c of cuts.sort((a, b) => a.n - b.n)) console.log(line(c));
    const errs = cuts.length ? check(cuts.map(c => ({ ...c, old: false })), card, [], others) : [`${world} 일상컷 기록이 없다 — 폴더 · --from 을 확인`];
    /* 자유 설계 칸은 채운 글이 기록에 남아야 한다(2026-11-11 사용자 「어떤 설계 했는지 다 남지?」) — generation.free_prompt 에 「…」 를 채운 지시문 통째 */
    for (const c of cuts.filter(x => x.sfree)) {
      const g = JSON.parse(fs.readFileSync(path.join(opt.check, `${world}-casual${c.n}.${STYLE}-ui.json`), 'utf8')).generation || {}, t = String(g.free_prompt || '');
      if (!/^FREE DESIGN: /m.test(t) || /^(?:Place|Activity|Pose|Framing|Outfit): …/m.test(t)) errs.push(`칸 ${c.n}: 자유 설계 칸인데 채운 설계가 기록에 없다 — generation.free_prompt(실제로 넘긴 지시문 통째, 「…」 를 채운 것) · free_design(채운 덩어리)`);
    }
    /* 게임 코스프레 칸은 그린 코스프레가 기록에 남아야 한다(2026-11-15) — generation.cosplay = { game, character, cut }. 1회차(pick)는 그리는 쪽이 채운 캐릭터(이미 쓴 캐릭터가 아닌 것),
       더 없어서 2회차 몫(again)을 그렸으면 그 캐릭터 · 재단 */
    for (const c of cuts.filter(isCosplay)) {
      const g = (JSON.parse(fs.readFileSync(path.join(opt.check, `${world}-casual${c.n}.${STYLE}-ui.json`), 'utf8')).generation || {}).cosplay || {}, cs = c.cosplay || {}, a = cs.again || null;
      const name = String(g.character || '').trim(), usedNames = (cs.used || []).map(normName);
      if (g.game !== cs.game || !name || !COSPLAY.cuts.some(c => c.key === g.cut)) errs.push(`칸 ${c.n}: 게임 코스프레 칸인데 그린 코스프레가 기록에 없다 — generation.cosplay = { game: "${cs.game}", character: "<그린 캐릭터>", cut: "<재단>" }`);
      else if (cs.character && (normName(name) !== normName(cs.character) || g.cut !== cs.cut)) errs.push(`칸 ${c.n}: 정해 둔 코스프레는 ${cs.character} · ${cs.cut} — 기록은 ${name} · ${g.cut}`);
      else if (!cs.character && a && normName(name) === normName(a.character)) { if (g.cut !== a.cut) errs.push(`칸 ${c.n}: 2회차 몫 ${a.character} 의 재단은 ${a.cut}`); }
      else if (!cs.character && (usedNames.includes(normName(name)) || g.cut !== cs.cut)) errs.push(`칸 ${c.n}: 1회차 칸 — 이미 쓴 캐릭터(${(cs.used || []).join(', ')})가 아닌 새 캐릭터를 재단 ${cs.cut} 로(더 없으면 2회차 몫 ${a ? a.character + ' · ' + a.cut : '없음'})`);
    }
    for (const e of errs) console.log('  X ' + e);
    console.log(errs.length ? `일상컷 묶음 ${errs.length} 가지 걸림` : `일상컷 묶음 통과 — ${cuts.length} 장`);
    return errs.length ? 1 : 0;
  }
  const worlds = opt.world === 'all' ? card.worlds : [opt.world];
  if (!worlds.every(w => card.worlds.includes(w))) { console.error(`${key} 는 ${card.worlds.join(' · ')} 에 산다 — --world 로 하나 또는 all`); return 2; }
  /* --recosplay: 계획 파일의 아직 안 그린 게임 코스프레 칸만 새 규칙으로 다시 정한다(2026-11-16) — 계획 파일을 고쳐 쓰고, --out 이면 그 칸의 기록 · 지시문도 */
  if (opt.recosplay) {
    try { cosplayReposOk(opt); } catch (e) { console.error(e.message); return 2; }
    const used = opt['cosplay-usage'] === 'none' ? [] : cosplayUsage(opt['cosplay-usage'] ? opt['cosplay-usage'].split(',') : COSPLAY_ROOTS, { skip: worlds.map(w => key + '|' + w) });
    const seed = Number(opt.seed || Date.now() % 1e9);
    for (const w of worlds) { card.world = w; recosplay(card, w, opt, recDir, used, seed + worlds.indexOf(w)); }
    return 0;
  }
  const fresh = 'fresh' in opt, seed0 = Number(opt.seed || Date.now() % 1e9);
  const usageDir = opt.usage === 'none' ? '' : (opt.usage || path.join(ROOT, '..', 'element-atelier-img', 'records'));
  /* 그림 저장소 기록이 없으면 멈춘다(2026-12-09) — 일부러 비우려면 --usage none */
  if (usageDir && !fs.existsSync(usageDir)) { console.error(`그림 저장소 기록이 없다(${usageDir}) — 옆에 element-atelier-img 를 받고 git pull 한 뒤 다시. 일부러 비우려면 --usage none`); return 2; }
  /* 준 폴더에 일상컷 기록이 하나도 없으면 멈춘다(2026-12-17 — 사본 · 요약 · 색인 폴더로 0컷 읽고 짜던 구멍). 일부러 비우는 길은 none 하나 */
  if (usageDir) { const errs = readGaps(usageDir, sceneFiles, '쓴 횟수 기록(--usage)', '--usage'); if (errs.length) { for (const e of errs) console.error(e); return 2; } }
  /* 쓴 횟수는 한 번만 센다(세계마다 같은 답). 다른 카드 컷을 하나도 못 셌으면 멈춘다(그 카드 기록뿐인 폴더 따위) */
  const baseUsage = sceneUsage(usageDir, key);
  if (usageDir && !baseUsage.cuts) { console.error(`쓴 횟수 기록(--usage) — 다른 카드 일상컷을 하나도 못 셌다(${usageDir}) — 그림 저장소 element-atelier-img 의 records 를 받고 기본값으로 다시. 일부러 비우려면 --usage none`); return 2; }
  const extra = (opt.others || '').split(',').filter(Boolean).flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8')).cuts || []);
  const roots = pendingRoots(opt), pend = usageDir ? pendingPlans(roots, key, [path.join(ROOT, '..', 'element-atelier-img', 'records')]) : [], pendU = pendingUsage(pend, key);
  const readDirs = w => [...new Set([...[recDir], ...[path.join(ROOT, '..', 'element-atelier-img', 'records', key)], ...(opt.out ? [path.resolve(opt.out), path.join(path.resolve(opt.out), 'plan-' + w)] : [])])];
  /* 게임 코스프레의 쓴 것 — 세 공방 그림 저장소(있는 것만)의 그린 기록 + 아직 안 그린 계획의 예약(2026-11-16). 지금 짜는 카드 · 세계의 옛 계획은 빼고, --cosplay-usage none 이면 비운다 */
  try { cosplayReposOk(opt); cosplayReposOk(opt, 'shade-usage'); } catch (e) { console.error(e.message); return 2; }
  const cosUsed = opt['cosplay-usage'] === 'none' ? [] : cosplayUsage(opt['cosplay-usage'] ? opt['cosplay-usage'].split(',') : COSPLAY_ROOTS, { skip: worlds.map(w => key + '|' + w) });
  /* 옷 색 shade 의 쓴 수 — 같은 곳(그린 기록 + 계획 예약, 2026-11-16). --shade-usage <저장소,…>|none */
  const shUsed = opt['shade-usage'] === 'none' ? {} : shadeUsage(opt['shade-usage'] ? opt['shade-usage'].split(',') : COSPLAY_ROOTS, { skip: worlds.map(w => key + '|' + w) });
  const planned = [];
  for (const world of worlds) {
    card.world = world;
    const mine = allOld(world), taken = Math.max(0, ...mine.map(c => c.n), ...registered(card, world));
    /* --fresh: 옛 묶음은 그대로 두고 그 뒤 번호로 새 일곱 장(사용자 2026-11-02 「대체하는건 아니고, 추가로」) */
    const slots = opt.slots ? opt.slots.split(',').map(Number) : fresh ? Array.from({ length: CASUAL_N }, (_, i) => taken + 1 + i) : freeSlots(card, world);
    if (!slots.length) { console.log(`${key} ${world} — 일상컷이 벌써 ${CASUAL_N} 장이다`); ownStep(card, world, seed0 + worlds.indexOf(world), opt, recDir, worlds, mine); continue; }
    const old = fresh ? [] : mine.filter(c => !slots.includes(c.n));
    const others = [...card.worlds.filter(w => w !== world).flatMap(w => otherWorldCuts(readDirs(w), card, w)), ...(fresh ? mine : []), ...extra, ...planned];
    const seed = seed0 + worlds.indexOf(world);
    const res = plan(card, slots, old, { seed, required: opt.required || '', usage: mergeUsage(structuredClone(baseUsage), pendU), others, recent: recentScenes(usageDir), often: freeOften(usageDir),
      cosplayUsed: [...cosUsed, ...extra.filter(c => isCosplay(c) && c.cosplay).map(c => ({ game: c.cosplay.game, character: c.cosplay.character || '', cut: c.cosplay.cut, outfit: c.cosplay.outfit, source: cosSourceOf(c.cosplay) })),
        ...planned.filter(c => isCosplay(c) && c.cosplay).map(c => ({ game: c.cosplay.game, character: c.cosplay.character || '', cut: c.cosplay.cut, outfit: c.cosplay.outfit, source: cosSourceOf(c.cosplay), card: key }))],   /* 이번에 짠 앞 세계 것은 이 카드 몫 — 출처 번갈기가 센다 */
      shadeUsed: [...extra, ...planned].reduce((m, c) => { if (c.shade) m[c.shade] = (m[c.shade] || 0) + 1; return m; }, { ...shUsed }) });   /* 이번에 짠 앞 세계 것도 센다 */   /* 이번에 짠 앞 세계 것도 센다(캐릭터까지 — 옛 pick 이면 게임 · 재단만) */
    temperCuts(card, res.cuts, [seed, key, world, 'temper'].join('|'), old);   /* 기질 반응(2026-12-03 — data/temper-cast.json 에 있는 카드만) */
    planned.push(...res.cuts);
    console.log(`${key} ${world} 일상컷 묶음 — 칸 ${slots.join(',')} · 정해 둔 갈래 ${res.required} · 시도 ${res.attempt}${res.loose ? '(막힘 풀기 셋째 판 — 비슷한 장소 · 같은 자세 꼴 · 쏠림 상한을 풀고)' : res.prune ? '(막힘 풀기 — 쓴 고를 거리를 처음부터 빼고)' : ''} · seed ${seed}${fresh ? ' · 새 묶음(옛 묶음과 겹치지 않게)' : ''}`);
    for (const c of [...old, ...res.cuts].sort((a, b) => a.n - b.n)) console.log(line(c));
    if (opt.out) {
      const out = worlds.length > 1 ? path.join(opt.out, 'plan-' + world) : opt.out;
      fs.mkdirSync(out, { recursive: true });
      /* 무엇을 읽고 짰나 — 일상컷 장면 기록에도 작게(2026-12-17 신수 꼴 — 계획 파일이 안 올라간 묶음도 사후에 알 수 있게): 쓴 횟수에 센 다른 카드 컷 · 다른 세계별 컷 */
      const readNote = { usage: usageDir ? baseUsage.cuts : 'none', otherWorlds: Object.fromEntries(card.worlds.filter(w => w !== world).map(w => [w, otherWorldCuts(readDirs(w), card, w).length])) };
      for (const c of res.cuts) {
        const rec = { ...record(card, world, c), read: readNote };
        fs.writeFileSync(path.join(out, `${world}-casual${c.n}.${STYLE}-ui.json`), JSON.stringify(rec, null, 1) + '\n');
        fs.writeFileSync(path.join(out, `${world}-casual${c.n}-prompt.txt`), rec.prompt);
        const ap = againPrompt(card, world, c); if (ap) fs.writeFileSync(path.join(out, `${world}-casual${c.n}-again-prompt.txt`), ap);   /* 코스프레 1회차의 2회차 몫 */
      }
      fs.writeFileSync(path.join(out, 'plan.json'), JSON.stringify({ card: key, world, seed, tree: 2, style: STYLE, ...(VARY ? { vary: VARY } : {}), required: res.required, slots, fresh, cosplayRead: opt['cosplay-usage'] || COSPLAY_ROOTS.map(d => path.basename(d)).join(','), shadeRead: opt['shade-usage'] || COSPLAY_ROOTS.map(d => path.basename(d)).join(','),
        read: { otherWorlds: readNote.otherWorlds, usage: usageDir ? { dir: path.relative(path.join(ROOT, '..'), path.resolve(usageDir)), cuts: baseUsage.cuts } : 'none', cosplay: opt['cosplay-usage'] === 'none' ? 'none' : { rows: cosUsed.length }, pending: { roots: roots.map(d => path.relative(path.join(ROOT, '..'), d) || '.'), cuts: pend.length } },   /* 무엇을 읽고 짰나(2026-12-09 · 2026-12-17 usage · cosplay — 센 수) */
        cuts: res.cuts }, null, 1) + '\n');
      console.log('→ ' + out);
    }
    ownStep(card, world, seed, opt, recDir, worlds, [...old, ...res.cuts]);
  }
  return 0;
}
module.exports = { PARTS, PARTS_FROM, partsOf, partize, partNeeds, partBag, partWords, partsEcho, FEAT_RE, wordCount, STG, STAGING, stageable, stageCombos, stagize, poseKey, VARY, VAR, SIMILAR, placeSibs, looksSame, shapeKey, shapeOfCut, SHAPE_OF, SHAPE_MEMBERS, BIAS, CAPS, varyRoom, sibPlaceW, sibShapeW, auxize, auxClash, auxClashFree, auxCands, auxKept, AUX_AXES, AUX_AVOID, AUX_NONE, readGaps, recordFiles, sceneFiles, ownWorld, worldize, worldPick, worldColor, worldOk, wcolOk, worldKind, WCOL_N, WDET_N, reposeEvents, temperCuts, temperExprOk, TM, OWN_FIRST, OUTFIT_EVENT_RATE, OUTFIT_FAM_RATE, isWearEvent, isFamWearEvent, wearFits, CLOSE_EVENT_FRAMES, CLOSE_EVENT_MAX, isCloseEvent, eventCosOk, COS_EVENT_PROP_SKIP, reqLike, evOwn, momentize, momentSituOk, MOMENT_RATE, MOMENT_MAX, SITU_MOMENT_RATE, eventize, kindize, eventAmbience, reframe, eventRow, eventKindOf, evFamily, subjectOf, hookOf, isCharEvent, charRows, CHAR_FROM, GFREE_FROM, eventSkip, EVENT_MIN, EVENT_N, REQ_EVENT_MAX, TYPE_EVENT_MAX, EVENT_FRAMES, EXPR_EVENT, RECENT_EVENTS, aspectOf, shadeUsage, shadeize, shadeRow, cosplayReposOk, ANIME, COS_SOURCES, cosSourceFor, cosSourceOf, cosGame, cosChar, cutsFor, cosModest, pickCut, COS_COVER, COS_ADULT, COS_WATER_ONLY, cosItemOf, cosCutOk, cosSituOk, cosplayKo, cosplayOpen, recosplayList, pendingCosplay, recosplayCut, planFilesOf, COSPLAY, COS_FAM, cosPlace, cosplayPaths, COS_SWIM, COSPLAY_ROOTS, isCosplay, cosItem, cutOfItem, cosplayRow, cosplayUsage, cosplayTally, cosplayFull, pickCosplay, cosplayAgain, withAgain, againScene, againPrompt, SITU_RATE, refFree, refDesign, refVariant, ownCut, ownRow, OWN_N, OWN_LEVELS, ambient, POSE_WEIGHT, cardOf, plan, colorize, denierize, situate, makeFree, sceneText, freeText, recentScenes, SITUS, DENIERS, outfitEn, COLORS, check, record, recordRel, oldCuts, freeSlots, registered, requiredType, propUsage, sceneUsage, CASUAL_N, STYLE, WEIGHT_UNUSED, EXPOSE_TYPES, freeScenes, oftenMotifs, freeOften, OFTEN_N, OFTEN_MIN, OFTEN_MAX };
if (require.main === module) process.exit(main(process.argv.slice(2)));
