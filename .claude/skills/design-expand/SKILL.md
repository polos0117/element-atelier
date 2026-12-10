---
name: design-expand
description: 원소 공방 세계컷 설계를 넓힐 때 쓴다 — 새 외형 값(얼굴 · 체형 · 헤어 · 앞머리 · 머리색) · 새 설계 칸 · 실루엣 · 의상 디테일을 더하거나 우리 2안을 다시 지을 때. 「새 값 넣어줘」, 「실루엣 늘려줘」, 「체형 · 헤어 더」, 「설계 칸 추가」, 「2안 다시」, 「외형 문구 늘리기」, 「core vN」 같은 말이 오면 쓴다. 차례는 공통 낱말 → 이 공방 표 · 한글 → 1안 대조 저장 → 설계표 → 대조 → 검사 → 기록 · 올리기.
---

# 설계 확장(원소 공방)

2026-11-29 ~ 30 에 하루 동안 다섯 번 한 일(core v8 얼굴 틀 · v9 외형 문구 · 우리 2안 · v10 가르마 · 머리 길이 · 새 판 2안 · v11 실루엣 · 체형 · 헤어 · 의상 디테일)의 차례를 그대로 적었다.
규칙의 원본은 `AGENTS.md` 1-2 · 1-3 절과 `tools/element-design.py` 머리말 — 여기는 차례와 함정만. 사용자에게는 한국어 반말.

## 0. 먼저

- `git pull --rebase origin main`. `AGENTS.md` 1-2(외형 · 2안 · 가르마 · 의상 디테일) · 1-3(구조판) 을 읽는다.
- **1안은 잠겨 있다**: 그림이 한 장이라도 있는 카드(어느 화풍 · 판이든 — `drawn_any`)의 1안 지시문은 글자 하나 안 바뀌어야 한다. 2안은 2안이 생긴 뒤 판(`data/style.json` default — 2026-12-01 부터 `anime_25d_paint` — 와 2판 `jp_paint_anime_r2`)에 그림이 있는 카드(`drawn_new`, NEW_STYLES)만 잠긴다. 그린 카드를 바꾸려면 사용자에게 먼저 묻는다.

## 1. 공통 낱말이면 화풍공방 core 부터

값이 여러 공방이 같이 쓰는 낱말(VOCAB_EN 얼굴 · 체형 · 헤어 · 머리색 · FACE_DESIGN 칸 · EXPRESSION_DETAIL)이면:
1. `../style-atelier/core/v<N+1>/vocab.json` — 옛 판을 복사해 새 판에 더한다(낸 판은 고치지 않는다). `core/README.md` 판 표에 한 줄(날짜 · 바꾼 것 · 사용자 말).
2. `../style-atelier/tests/core.cjs` 에 새 판 검사 → `node tests/core.cjs`(화풍공방에서, 몇 초).
3. 이 공방에 **열쇠를 먼저** 둔다 — 블록은 공방에 이미 있는 열쇠만 덮는다:
   - 외형 낱말: `tools/port-look-spec.cjs` 의 `EXTRA`(hair · body · face_shape …)에 열쇠 + 글 → `node tools/port-look-spec.cjs` 로 `lib/look-spec.js` 를 다시 쓴다(look-spec.js 는 손으로 고치지 않는다, `node tests/look-spec.cjs` 가 game 표와 견준다).
   - 새 FACE_DESIGN 칸: `lib/prompt-spec.js` FACE_DESIGN 에 칸 + param(core v9 cheeks · eye_spacing · eye_detail, v10 parting · hair_length 처럼).
4. `node ../style-atelier/core/sync.cjs .` → `node ../style-atelier/core/sync.cjs . --check`.
5. core 커밋은 **일곱 공방이 다 sync 된 뒤**에 — sam-atelier · element-atelier · city-atelier · pkm-atelier · game-atelier · book-atelier · myth-atelier(`../style-atelier/tests/core.cjs` 의 목록). 다른 공방은 그 공방 세션 · 사용자 몫이면 그렇게 말한다.

## 2. 이 공방의 표 · 한글 · 고르는 목록 · 검사기

| 무엇 | 파일 · 자리 |
|---|---|
| 구조판 한글 | `lib/prompt-spec.js` `STRUCT.ko.<칸>`(외형 · 얼굴 · 머리 · 가르마 · 길이 — 이름 붙은 스타일만 괄호 영어) · `STRUCT.body`(체형 여덟 칸, 근육 과장 없이) · `STRUCT.words` · 칸 이름 `STRUCT.f` = `tools/element-design.py` `STRUCT_FIELDS` |
| 실루엣 · 의상 디테일 | `lib/prompt-spec.js` `FANTASY_/STEAMPUNK_/MECHA_SILHOUETTES` · `SIL_POOLS`(원소 성격 묶음) · `OUTFIT_DETAILS`(부위 여덟 × 세계, `not` · `partNot`) |
| 2안 색 구성 | `lib/prompt-spec.js` `PALETTE_ALT`(틀 · 명도 · 금속 `tone` · `fam` · 색 갈래 `families`) · 조립 `lib/prompt-element.js` `paletteParts`(고를 수 있는 짝 `ok`) · `paletteText` 한 곳 · 검사 `paletteAltErrors` |
| GPT 주문 · 검사 말 | `lib/prompt-spec.js` `WORLD_FREE.fill`(hair · hcol · body · face · detail …) · `hairFamilies` · 스팀펑크 `tiedHair`, 검사 말은 낱말 표 |
| 조립 | `lib/prompt-element.js` — 외형은 다 `lookOf` · `silOf` · `lookFor` 한 곳. 그 사람 것만인 칸은 `OWN_FACE` · `OWN_HAIR`(아래 층이 안 물려받음). 조립부에 한글을 두지 않는다(`node tests/words.cjs`) |
| 고르는 목록 · 무게 | `tools/element-design.py` `HAIR_POOL` · `HAIR_WORLD` · `ALT_GLAM` · `LENGTH_FOR` · `PARTING_BANGS` · `PARTING_HAIR` · `UPDO` · `FAVOR` · `HAIR_BAL*` |
| 검사기 규칙 | `tools/element-design.py` `check`(+ `check_alt` · `check_hair_detail` · `check_outfit_detail`) → 규칙마다 `tests/element-design.py` 에 거는지 |
| GPT 칸 채우기 검사 | `tools/world-fill-check.cjs`(머리말 · 칸) · `lib/prompt-element.js` `worldFillErrors` |

## 3. 고치기 전에 찍는다

```bash
node tools/prompt-snapshot.cjs save /tmp/<작업>/before.json      # 약 18초 · 3.6MB — live 화풍 다섯 × 카드 198 × 세계 × 안 × 노출 + 일상컷 표본 + GPT 주문
```
표 · 조립부를 고친 뒤 설계표를 건드리기 **전에** 한 번 더 찍어(`mid.json --scenes before.json`) 표만 바꾼 단계에서 1안이 그대로인지 먼저 본다.

## 4. 설계표 — 누가 바뀌어도 되나

`data/element-design.json` 은 손으로 쓰지 않는다 — `python3 tools/element-design.py <명령>` 만:
- 1안(그림이 하나도 없는 카드만): `reface`(얼굴 새 값 · 새 칸 — `look.reface`) · `hairdetail`(가르마 · 길이 — `look.hairdetail`) · `outfitdetail`(의상 디테일 — `look.outfitdetail`). 한 번만 도는 표시가 있다 — 다시 돌려도 건너뛴다.
- 2안(새 판에 그림 없는 카드 전부): `alt`(없는 카드에) · `alt --redo`(넓힌 목록으로 다시 — 고른 안 `look.pick` 은 그대로) · `hairdetail --only2` · `outfitdetail --only2`.
- 실루엣을 늘렸으면 `silalt`(새 판에 그림 없는 카드 2안 실루엣 — 덜 쓰인 것부터, 부딪치는 2안 디테일만 다시). 2안 색 구성은 `palette [--redo]`(look.pick = 2 자리는 그대로 — 그 밖은 새 판에 그린 카드도 2안 색만 바뀐다). **`alt --redo` 뒤엔 `silalt` · `palette --redo` 다시.**
- 그린 카드는 사용자가 시킬 때만: `alt <카드>` · `hairdetail <카드> [--only2]` · `outfitdetail <카드>`. 고른 안은 `pick <카드> <세계> <1|2>` 로만.
- 먼저 `--dry` 로 몇 카드 · 몇 자리가 바뀌는지 보고 말한다. 1안 `sil` 은 그대로(`tools/sil-spread.py` 를 다시 돌리지 않는다). 새 나라 · 가문 · 주민이면 `look` · `scenes` · `hold` 와 `data/casual-own.json` 직업 줄도 같이(AGENTS 1-1-1).
- 끝나면 `python3 tools/element-design.py check`.

## 5. 대조 — 문

```bash
node tools/prompt-snapshot.cjs save /tmp/<작업>/after.json --scenes /tmp/<작업>/before.json
node tools/prompt-snapshot.cjs diff before.json after.json --drawn --variant 1 --expect-none   # 그린 카드 1안 — 반드시 0
node tools/prompt-snapshot.cjs diff before.json after.json --drawn --variant 2 --expect-none   # 새 판에 그린 카드 2안(지금은 0 카드)
node tools/prompt-snapshot.cjs diff before.json after.json --undrawn                           # 바뀐 묶음 · 카드 수 — 사용자에게 말할 숫자
```
- `--drawn` 은 잠긴 것(1안 = drawn_any, 2안 · GPT 주문 = drawn_new). 사용자가 그린 카드 1안을 바꾸라고 했으면 `--card <카드>` 로 그 카드만 빼고 본다: `diff … --drawn --variant 1 --card <카드>`(바뀐 것이 그 카드뿐인지) — 다른 카드는 여전히 `--expect-none`.
- 일상컷(`--kind casual`)은 얼굴을 첨부 그림에서 받아 얼굴 낱말이 없다 — 체형(FIGURE 줄) · 머리 연출 · 2안 고른 안이 바뀌면 움직인다.

## 6. 검사 — 바꾼 만큼만(CLAUDE.md)

| 바꾼 것 | 돌릴 것(하나씩) |
|---|---|
| 지시문 낱말 몇 마디 | 없음 — 바뀐 지시문을 뽑아 새 글이 들어갔는지만(`node tools/prompt-pack.cjs` 또는 스냅샷 diff 의 표본 줄) |
| core 낱말 | 화풍공방 `node tests/core.cjs` 하나 |
| 외형 어휘 · 한글 표 | `node tests/look-spec.cjs` · `node tests/prompt-element.cjs`(STRUCT.ko 빠진 열쇠 · 길이 — 칸 꼴 450 ~ 1000 낱말 `tests/prompt-sections.cjs`, 짧은 판 350 ~ 880) |
| 설계표 · 검사기 | `python3 tools/element-design.py check` · `python3 tests/element-design.py` |
| 조립 코드(칸 순서 · 줄) | `node tests/prompt-element.cjs` · `node tests/prompt-sections.cjs` · `node tests/prompt-short-look.cjs` |
| GPT 주문 · 칸 채우기 | `node tests/prompt-element.cjs`(worldFill) · `node tests/design-near.cjs` |
| 일상컷 몸 줄 · 계획기 | `node tests/casual-plan.cjs` |
| 생성기 화면(lib/studio.js) | `ESM_DIR=… CHROMIUM_PATH=… node tests/screen.cjs` · 지시문 묶음이면 `tests/prompt-pack-screen.cjs` |
| 이 도구 · 가드 | `node tests/prompt-snapshot.cjs` · `node tests/guard.cjs` |

브라우저로 볼 곳: `prompt.html?card=<카드>&world=<세계>`(생성기 — 세계 그림 갈래의 외형 · 2안), `index.html?n=<나라>&mode=list`(목록).

## 7. 기록 · 올리기

- 브라우저가 싣는 JS(`lib/prompt-spec.js` · `lib/look-spec.js` · `lib/prompt-element.js` · `lib/casual-tree-v2.js` · `lib/studio.js`)를 고쳤으면 `index.html` · `prompt.html` 의 `?v=` 를 새 글로(예 `?v=worldx`). 도구 · 자료만이면 안 올린다.
- `docs/PATCH.md` 맨 위 `## 2026-MM-DD · claude · <무엇>` + 파일마다 `- 파일 — 무엇 · 왜`(사용자 말, 바뀐 카드 · 자리 수, 「그린 카드 1안 지시문 그대로(스냅샷 N 열쇠)」) → `node tests/patch.cjs`.
- `AGENTS.md` 1-2 에 규칙 한 줄(새 칸 · 명령 · 사용자 말), 그림 쪽 규칙이 바뀌면 `IMAGE_RULES.md` · `docs/IMAGE_AUTOMATION.md` 한 줄.
- 커밋: `git -c user.name=Claude -c user.email=noreply@anthropic.com commit` — 한국어 메시지, 빈 줄 뒤 `Co-Authored-By:` · `Claude-Session:` 두 줄. Claude 이름이 아니면 가드 워크플로가 세계컷 글 칸을 되돌린다(`.github/workflows/guard.yml`). `lib/prompt-spec.js` 에 새 `var` 칸을 만들면 가드가 저절로 지킨다 — 일상컷 칸이면 `tools/guard-check.cjs` `OPEN_SPEC` 에 이름을 더하고 `node tests/guard.cjs`.
- `git pull --rebase origin main`(그림 등록 봇이 자주 끼어든다 — `--autostash`, PATCH 겹침은 두 칸 다 남겨 맨 위 차례대로) → `git push origin HEAD:main`. 브랜치 · PR · 강제 push 없음.

## 원소 공방의 함정(그날 걸린 것)

- **주민은 물건이 의상을 이끈다** — 주민 의상 디테일은 마감 부위(소매 · 목선 · 허리 · 다리)만, 줄 머리 「small accents only — her object still leads the costume」. 주민은 세계 그림에서 물건을 들지 않는다(입는 물건은 `wear: true`). GPT 주문도 주민은 실루엣 대신 Costume variation 줄.
- **근본 · 가문주의 2안은 아래로 새지 않는다** — `lookBase` 는 1안끼리. 새 칸이 그 사람 것이면 `OWN_FACE` · `OWN_HAIR` 에 넣어야 가문주 · 주민이 안 물려받는다(안 넣으면 그린 주민 1안이 바뀌어 대조에서 걸린다).
- **2안 머리 · 눈 색은 팔레트 안** — `paletteColors(D, c, axis, loose)`. 팔레트 안 색이 1안 것뿐이면 loose(에르븀 눈 rose). 머리색 새 값은 팔레트 낱말과 맞아야 뽑힌다.
- **세계컷 설계 다듬기(2026-12-10)** — 새 값 · 새 2안을 넣은 뒤 `python3 tools/element-design.py check` 의 「세계컷 설계 다듬기」 걸림(센 낱말 한 안에 하나 · 한 안 0, 광대 채움 · 애교살 하나, 굳은 체형 · 덜 뽑힌 인상 · 표정 없음)은 `soften` 으로 고친다. 새 얼굴 값이 각지거나 짙으면 `STRONG` 에, 굳은 체형이면 `BODY_HARD` 에 넣는다. GPT 머리색은 우리 1안 · 2안 색 그대로.
- **눈 색은 노란 계열을 피한다**(2026-12-02) — 2안 눈 색은 `alt_eye`(정체 나라 EYE_YELLOW_NATIONS 밖은 노란 계열 빼고, 팔레트에 갈색이 있으면 갈색 먼저). 다 지은 뒤 `python3 tools/element-design.py eyes --dry` 로 남은 노랑이 없는지, `check` 의 「눈 색 N안」 경고 · 오류를 본다. 새 눈 색 글에 「not …」 를 쓰면 palWords 가 그 구절을 색으로 안 센다.
- **코르셋 금지** — 판타지 · 스팀펑크 옷 뼈대 「No corset, no bustle」, `/corset-like/` 는 어디에도(새 실루엣 · 디테일 글에 corset · bustier · 허리 조이기를 쓰지 않는다 — `tests/prompt-element.cjs`). 노출은 노출 칸 하나가 정한다 — 디테일 · 실루엣 글에 살 드러내는 말을 넣지 않는다.
- 세계컷 `look.face` 에 크게 웃는 표정(`laughing` · `laughing_open`) · 웃는 입(`wide_smile`) 없음. 큰 눈 · 덮인 눈에 무거운 눈꺼풀 없음, 웃는 표정에 처진 입 없음(reface 규칙).
- 스팀펑크엔 올림머리(`UPDO`) 없음 — 새 헤어가 올림머리면 `UPDO` 에(`tools/element-design.py` · `lib/prompt-element.js` 둘 다). 길이 없는 스타일은 `LENGTH_FOR`, 가르마가 보이는 머리는 `PARTING_HAIR`.
- 체형 글은 근육을 과장하지 않는다(규소 「탄탄 · 근육 결」 이 보디빌더로 넘쳤다) — `STRUCT.body` 여덟 칸 다.
- 전경(vista)은 옛 판 그대로 — 새 판으로 다시 그리지 않는다(`node tools/vista-prompt.cjs --todo`).
- 1안 실루엣 `sil` 은 다시 고르지 않는다. 의상 디테일이 실루엣과 부딪치면(`not` · `partNot`) 빠지니 새 실루엣엔 부딪침 열쇠도 적는다.
- 2안 덧색은 2안 주색 · 둘째 색 · 금속과 같은 색 갈래가 아니고 1안 덧색(끝 「with … lights」 마디 포함)과도 다른 갈래(2026-12-07 사용자 「응 그렇게 고쳐줘」 — 금 · 놋쇠=노랑, 로즈골드=분홍, 구리=주황, 청동=갈색, tan · beige · ochre=갈색, 못 읽는 덧색은 안 씀). 고를 덧색이 없으면 덧색 없이.
- 2안 주색은 옷 대부분을 덮는 색만(빛 · 효과 · 무늬 · 물건 말 · 색 낱말 없음 · 두 색은 안 됨 — `PALETTE_ALT.leadNot`), 명도는 톤 말이 든 색에 겹쳐 붙이지 않는다. 규칙을 바꾸면 `palette --fix`(걸린 자리만).
- 새 실루엣은 머리를 덮지 않는다 — 후드 · 머릿수건 · 두건 · 베일은 젖히거나 뒤로 · 목에(머리 설계가 보이게).
- 새 판 지시문 = 옛 판 지시문이어야 한다(`tests/prompt-element.cjs` 가 jp_paint_anime 와 견준다) — 화풍 판 글은 건드리지 않는다.

## 어두운 피부 입술

어두운 피부엔 도톰한 입술 · 붉은 립 없음(2026-12-07 사용자 「어두운톤 계열 피부일때는 도톰한입술과 붉은 립스틱 느낌은 안하는게 좋을거 같아 … 다른 곳도 마찬가지」): 피부 `bronze` · `deep_brown` 이면 입술은 `full_wide` · `heart_full` · `plush_pout` · `m_lip` 말고, 표시(mark)는 `red_lip` · `dark_lip` 말고. 1안 · 2안 모두 — 새 값 · 2안을 지을 때도 지킨다. 규칙은 `tools/element-design.py` 의 `DARK_SKIN` · `DARK_NO_LIPS` · `DARK_NO_MARK`, 검사기가 막는다.
