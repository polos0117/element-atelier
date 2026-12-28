# 작업 지침

## 코스튬 목록 현재 규칙(2026-12-07)
게임·애니 코스튬은 공방의 성인 인물이 자신의 얼굴과 몸으로 입는다. `data/game-cosplay.json` · `data/anime-cosplay.json`의 캐릭터별 `modest` 지정은 모두 제거했다. 모든 목록 항목은 일반 의상·자세·프롬프트 규칙을 따른다. `modest_ok`는 재단 분류와 선택 무게에 쓰는 별도 필드이며 캐릭터 제한이 아니다. 옛 기록용 호환 코드·검사 자료는 현재 목록의 제한 근거로 쓰지 않는다. 원본은 game-atelier, 사본은 pkm·element·sam·city·bestiary에 동기화한다.

코스튬 의상 구조(2026-12-07): 활성 재단 21개 → 실제 후보 65개. 새 계획은 `cosplay.outfit` 스냅샷과 `item`을 함께 보존한다. 예전 세 수영복 재단은 기록용으로 유지하고 새 선택은 `swim`으로 통합한다. 원본·파생 데이터는 game-atelier `tools/cosplay-outfits.cjs sync`로 다섯 공방에 동기화하며 일반 의상은 건드리지 않는다. 세부 계약은 `../game-atelier/docs/COSPLAY_OUTFITS.md`.

**뼈대 · 설계표(일곱 나라) · 생성기 · 도감 · 그림 등록 자동화** 까지 왔다(2026-10-30). 지금은 철나라를 끝까지 그리는 단계 — `docs/ELEMENT_CONCEPT.md` 6절.
자료 · 생성기 · 그림 등록 몫은 game-atelier 에서 가져왔다 — 무엇을 어디서 가져왔는지는 `docs/PORT_NOTES.md`. 화면 뼈대는 가져오지 않은 이 공방 것이다(2026-11-12 「들어가는 곳」) — `DESIGN.md`.

## 먼저 읽을 것

| 문서 | 무엇 |
|---|---|
| 이 문서 | 규칙과 자리 |
| `DESIGN.md` | 이 공방의 뼈대 — 「넘기는 곳이 아니라 들어가는 곳」(주기율표 → 나라 → 가문 → 한 장 · 도구 상자 · 탭 줄 없음 · 어두운 바탕 · 효과 다섯 · 움직임 설정). 새 화면은 여기부터 |
| `docs/ELEMENT_CONCEPT.md` | 기획 — 왜 세 층인가·세계 셋·설계표 칸·지시문·첫 묶음·만드는 차례 |
| `data/element-design.json` | 설계표. 나라(원소) › 가문(물질) › 주민(물건) |
| `IMAGE_RULES.md` | 그림 만들기·파일 이름·기록·올리기 — 그림 작업 전에 |
| `docs/IMAGE_AUTOMATION.md` | GPT 세션(사람이 안 지켜보는) 이미지 작업 — 세계컷 여섯 장(1 · 2 우리 1안 · 3 · 4 우리 2안 · 5 GPT 1 · 6 GPT 2, 2026-11-29) · 잠금(`tools/image-claim.cjs`) · 일상컷 계획기(`tools/casual-plan.cjs`, 세계마다 여덟 장 — 장면 컷 여섯(필수 셋: 노출 · 나라 안 · 게임 코스프레 — 2026-11-15, 전엔 상황 노출 + 보통 셋) + 자유 설계 칸 둘(7 · 8), 인물 사건 늘 한 장 — 2026-11-30, 전엔 일곱 장 2026-11-11) · 지시문 묶음(`tools/prompt-pack.cjs`) · 검수 · 묻지 않고 올리기 |
| `data/style.json` | 화풍 판 — 세계 그림은 `text`, 일상컷은 `casual`, 판의 `face` 는 지시문으로 옮길 때 바꿔 적는 얼굴 낱말(v3 — 2026-11-02, 평면 2D 로 나오던 귀여운 얼굴 낱말 · v4d — 2026-11-03, 실사 쪽 낱말). `game_keyart` 의 지금 판은 v2(2026-11-04 되돌림 — v3 · v4d 는 기록 판). **지금 기본 화풍은 `jp_paint_anime_r2`(「일본 유화 애니 · 2판」, 2026-11-29 — `jp_paint_anime` 판을 글자 하나 다르지 않게 옮긴 새 판 열쇠, 그림을 세계컷부터 다시 받는다. 옛 그림은 `jp_paint_anime` 에 남고 목록 화풍 고르개로 본다 — `IMAGE_RULES.md` 1절). 그 앞 기본은 `jp_paint_anime`(2026-11-09) · `mmorpg_cg` · 구조판 `mmorpg2d`(2D 한국 MMORPG 구조 지시문, 2026-11-06 — 사용자 「원소공방도 이그림체로 하자」 — `semireal` 과 같은 구조판에 1절 작화 고정만 다르다. 그 전 기본은 `semireal`, 반실사 구조 지시문, 2026-11-04 — 사용자 「이걸 기본화풍으로 처음부터 만들거야」)**: 판에 공통 적용 규칙(`rules`) · 일상컷 규칙(`casual_rule`) · 1절 작화 고정(`section1`, 그림 용어 영어 병기)을 두고 2~4절(캐릭터 외형 · 코디네이션 · 장면)은 카드마다 칸을 채운다. 생성기가 이 틀로 전체본을 짓는다(2026-11-04 — 사용자 「생성기부터 손봐줘」, 아래 1-3) |
| 삼국지에서 옮긴 화풍 | `data/style.json` 일곱(2026-11-07 「원소공방에도 지금 삼국지 공방에 있는 화풍들추가」) — 영어 틀 `kr_mmorpg` · `glossy_kr_game`(글 그대로), kv 판 `kv_kmmo_lock` · `kv_kmmo_23d` · `kv_jp_mobile` · `kv_jp_paint` · `kv_anime_gloss`(`lib/prompt-element.js` buildKv — 머리말 · STYLE · 장르 이름 · 끝 줄만 판이, CHARACTER · COSTUME · POSE AND SETTING 칸은 영어 틀과 같은 줄(worldLines)을 칸으로 묶음). 기본 화풍은 그대로. 생성기 위 화풍 고르개(주소 `?style=`, 기기에 기억) |
| `docs/PORT_NOTES.md` | 어디서 무엇을 가져왔고, 무엇을 아직 안 가져왔나 |
| `docs/PATCH.md` | 무엇을 고쳤나 — 고친 쪽이 직접 적는다 (아래 규칙 6) |

## 화면

| 화면 | 파일 | 무엇 |
|---|---|---|
| 원소 공방 | `index.html` · `lib/walk*.js` · `lib/walk.css` | 「넘기는 곳이 아니라 들어가는 곳」(2026-11-12, 설계 `docs/superpowers/specs/2026-11-12-element-walk-in-design.md`, 뼈대는 `DESIGN.md`) — 한 화면에서 주기율표 → 나라(궤도 · 목록) → 가문 → 한 장으로 확대해 들어간다. 주소 쿼리가 층을 정한다 `?n=&mode=&f=&card=&pic=&at=&w=&st=&view=`(`lib/walk-core.js` — 순수 함수, node 로도 돈다). 아래로 들어가면 역사 한 칸, 옆으로(세계 · 화풍 · 보기 · ‹ › · 그림 넘기기)는 칸 없이 — 뒤로 가기는 늘 한 층 위. 위 막대 하나(지나온 길 · 세계 고르개 · 도구). 층마다 모듈 하나 — 주기율표 · 나라 카드 `walk-table` · 궤도 `walk-orbit`(궤도 그림 `backgrounds/orbits/orbit-<나라>.webp`, 없으면 점선 고리) · 목록 `walk-list`(옛 도감 — 화풍 고르개 · 일상컷 · 빈 자리 → 생성기) · 가문 `walk-family` · 한 장 `walk-card`(글 판 · 홀로 · 하트 · 세계 넘기기). 효과 다섯은 `lib/walk-fx.js` 한 곳. 옛 `hall.html` · `dex.html` · `gallery.html` 은 새 주소로 넘기는 껍데기 |
| 지도 | `lib/walk-map.js` · `data/world-map.json` · `tools/world-map.py` | 첫 층의 다른 보기(2026-11-24 — 주기율표 옆 「지도」, `?view=map&w=fantasy&c=<대륙>&r=<지역>`). 배치표(대륙 9 · 지역 30 · 나라 118 · 동맹 — 원소 성질 · 페르소나로 둠, 세계 셋이 땅 하나)의 `map.<세계>` 자리를 지도 그림(그림 저장소 `backgrounds/maps/`, 등록 그림 아님) 위에 — 대륙 → 지역 → 나라 고리(켜짐/안개 · 동맹 선) → 나라 층. 지도 그림은 세계 셋 다(판타지 2026-11-24 · 스팀펑크 · 메카 2026-12-08 — 판타지 지도를 참고 그림으로 같은 땅을 다시 칠해 `map.<세계>` 자리가 판타지와 같다. 배치표에 그 세계 자리가 없으면 「준비 중」 + 주기율표). 배치표를 고치면 `python3 tools/world-map.py check`. 다듬기(2026-11-25): 지도에서 온 나라는 주소에 `c` · `r` 이 남아 지나온 길 「지도 › 대륙 › 지역 › 나라」 · 온 세상 「동맹」 선 · 화면 밖 동맹 상대 가장자리 표 · 휴대폰은 온 세상 배율 밑으로 줄지 않음 · 넓은 화면 확대 한도 기기 픽셀 1.6 배 · 나라가 보이면 전경 미리 받기(`walk-table` prefetchVista) |
| 도구 상자 | `lib/toolbox.js` · `lib/toolbox.css` | 오른쪽 아래 「도구」 단추 하나 → 아래에서 오르는 판: 합성 · 화풍 · 프롬프트 · 즐겨찾기(수) · 설정(공간 · 밀도 · 움직임) · 패치 기록. 도구 화면(`alchemy.html` · `styles.html` · `prompt.html`)의 머리는 가는 막대 `ToolBar`(「← 돌아가기」 = 들어오기 전 층 · 도구 이름 · 도구 상자). 탭 줄은 없다 |
| 전체 목록 | `list.html` · `lib/list-view.js` · `lib/list.css` · `tests/list-screen.cjs` | 도구 상자 첫 칸 · 주기율표 위 「전체 목록 ›」(2026-12-01 — 사용자 「전체 목록형 도감」). 카드 전부를 주기율표 차례로 한 줄씩(나라 → 가문주 → 주민), 줄마다 세계 그림 셋 썸네일 + 「일상 n」, 이름 칸을 누르면 일상컷(고유 90 포함). 찾기 · 세계 · 갈래 · 그림 있는/없는/새 그림 · 화풍 고르개(기본 → 그림 있는 화풍 → 모든 판 — 판 줄 차례의 가장 새 그림). 그림을 누르면 한 장 층(`index.html?n=&mode=list&card=&pic=&w=&st=`), 닫기 · 뒤로 가기는 목록 제자리(`lib/walk.js` 의 넘기기 표 `element_list_to`) |
| 화풍 비교 | `styles.html` · `data/style-compare.json` · `tools/style-compare.py` | 도구 상자의 「화풍」(2026-11-07 — 삼국지 공방과 같이). 묶음(rounds)마다 같은 카드를 화풍별 세계 그림 셋 + 일상컷(근접 · 원거리)으로, 보기 화풍별 · 세계별 · 크게 보기. 그림은 그림 저장소 `style-test/compare/<묶음 열쇠>/`(등록 그림 아님). **묶음은 더하기만** — 열쇠는 날짜, 같은 날 또 올리면 날짜-2 …, 세션마다 세계 하나씩 같은 열쇠로 `put` 하면 합쳐진다(IMAGE_RULES 화풍 비교 절) |
| 프롬프트 | `prompt.html` · `lib/studio.js` · `lib/studio.css`(판) · `lib/prompt-spec.js`(표) · `lib/prompt-element.js`(조립) · `lib/casual-tree.js` · `lib/casual-tree-v2.js` · `data/casual-tree.json` · `data/casual-tree-v2.json`(일상컷 트리) · `data/casual-variety.json`(일상컷 반복 줄이기 — 그려 놓으면 같은 곳 `similar_places` · 자세 꼴 `similar_presets` · 쏠림 상한 `caps` · 보조 축 `aux` · 방향형 `staging` · 장소 세부 조각 `place_parts`(5단계 — 장소 33 곳의 필수 · 공간 구조 · 선택 요소, 조각 글은 쉼표 없이 · core 와 같은 이름 없이 · 그 장소 특징을 대는 조각이 있게 — `tests/casual-plan.cjs` 가 본다), 판 `version` — 이 공방 몫 표, 계획기만 읽는다 · 2026-12-17) · `data/game-cosplay.json` · `data/anime-cosplay.json`(게임 · 애니 · 만화 코스프레 목록 — 원본 game-atelier, 고치지 않는다. 코스프레 한 장을 둘이 번갈아 · 재단 스물넷 · 수위 낮춤 · 상징 소품 줄, 2026-12-01) | 생성기 — 공방 모음 통합 생성기 꼴(한 단계씩, 칩·판·폰 아래 막대·시트). 나라 › 카드(근본·가문주·주민) › 갈래(세계 그림 · 일상컷) › 단계 → 지시문·올릴 파일 이름·기록 JSON. 세계 그림은 세계 → 덧붙임. 일상컷은 트리 버전2 — 시대 → 장소 → 계절·날씨 → 의상 → 옷 → (게임 코스프레면 게임 — 옷 색 · 데니어 · 상황 없이, 2026-11-15) → 자세 추천 → 몸 자세 → 받침 → 프레이밍 → 몸·머리 방향 → 카메라 → 오른손·왼손 → 소품 동작 → 다리 → 시선 → 표정 → 덧붙임. 해방(트리 밖 + 까닭)·랜덤·여기부터 다시·처음부터. 고른 것은 이 브라우저에(`element_studio_v1`), 주소 `?card=&o=&world=` |

머리 · 탭 줄은 없다(2026-11-12 — 옛 `lib/workspace-ui.js` 는 지웠다). 설정은 도구 상자, 공간(테마)은 `lib/workspace-theme.js`·`lib/workspace.css`·`lib/room.css` — 공간 다섯(실험실·천문대·연금술 공방·광산·제어실)은 색과 배경 그림(그림 저장소 `backgrounds/room-<공간>.webp`, 기록 `records/backgrounds/`)을 원소에 맞게 새로 짰다(2026-10-30).
공용 파일(`lib/casual-tree.js` · `lib/casual-tree-v2.js` · `lib/fill-view.js` · `lib/fill-core.js` · `lib/favorites.js` · `lib/splash.js` · `lib/splash.css`)은 **style-atelier `shared/` 에서만 고치고** `node shared/sync.cjs` 로 옮긴다 — 여기서 고친 것은 다음 sync 가 덮는다(2026-11-25, 대조는 style-atelier `node tests/shared.cjs`). 트리 표(`data/casual-tree*.json`)는 원소 몫 — 시대는 지금 현실·쓰임의 현장·나라 안·무대·환상, 원소의 현장(`site_*`)·나라 안(`nation_*`) 장소. 무엇을 바꿨나는 `docs/CASUAL_TREE_PORT.md`, 설계는 game 의 `docs/CASUAL_TREE_V2.md`.
새 화면 · 새 층을 붙이기 전에 `DESIGN.md` 부터 본다 — 다른 공방의 뼈대 · 머리 · 탭 줄을 가져오지 않는다. 장소는 층(`lib/walk-core.js` 의 `layerOf`), 도구는 도구 상자(`lib/toolbox.js` 의 `TOOLS`)에 더한다.
`lib/favorites.js`(즐겨찾기)는 공방 모음(polos0117.github.io)의 `favorites.js` 와 같은 공용 파일 — 2026-11-25부터 원본은 style-atelier `shared/lib/favorites.js` — `node shared/sync.cjs` 가 덮으니 여기서 고치지 않는다. 3000칸까지, 가득 차면 오래된 것을 빼지 않고 담기를 거절한다(하트 알림은 `FAV.message() || 막힘 말`).

## 꾸밈 · 글꼴

- 공간 다섯의 장식 틀(`--frame`, 그림 저장소 `backgrounds/frames/frame-<공간>.webp` — 투명 여백을 잘라낸 9칸 틀, 자르기 %는 기록 `processing`), 그림 단추(`--ui-*`, 그림 저장소 `backgrounds/ui/ui-<공간>-<title|main|btn|round>.webp`)와 제목 글꼴(`--gallery-serif` — 실험실 · 제어실 Orbit · 천문대 Hahmlet · 연금술 공방 Song Myung · 광산 Black Han Sans)은 `lib/material.css` 한 곳. 본문 글꼴은 IBM Plex Sans KR(400 · 700 두 굵기). 제목 글꼴은 `lib/workspace-theme.js` 가 지금 공간의 것 하나만 붙이고, 글꼴 줄은 전부 화면 그리기를 막지 않는다(`media="print"` → onload — 2026-11-02 「화면 로딩이 엄청 느린데」 — 다섯 글꼴을 모든 화면이 받아 글꼴 목록만 514KB 였다).
- 원소 공방의 층(주기율표 · 궤도 · 목록 · 가문 · 한 장)은 어두운 바탕(`#07080c`, `lib/walk.css`) — 장식 틀 `--frame` · 그림 단추 `--ui-*` 를 쓰지 않는다(`index.html` 은 `material.css` · `room.css` 를 싣지 않는다). 강조색은 공간의 `var(--accent)` 하나, 분류 색은 `lib/walk.css` 의 `[data-cat]` 한 곳. 효과 다섯은 `lib/walk-fx.js` 한 곳에서 `AtelierWalk.motionOn()`(기기의 움직임 줄이기 · 도구 상자의 움직임 끄기)을 본다 — CSS 효과는 `html[data-motion="off"]` 로 끈다.
- 움직임은 `lib/motion-fx.js`(툭 나타나기 · 차례로 · 날아와 커지기 · 퍼지기 · 선 그리기 · 깃발 꽂기) — Motion 작은 판(`lib/vendor/motion-mini.mjs`, animate + spring, 손으로 고치지 않는다)을 쓴다. 위치 · 크기 · 투명도만, 움직임 줄이기면 끈다. sam-atelier 와 글자 하나 다르지 않게 같이.
- 들어갈 때 로딩 화면 `lib/splash.js` · `lib/splash.css`(2026-11-24)는 도시 공방(city-atelier)과 글자 하나 다르지 않게 같이 — 공방 몫(낱말 · 움직임 · PixiJS · 기억 열쇠)은 부르는 쪽(`lib/walk-table.js`)이, 색 · 글꼴은 `lib/walk.css` 의 `--sp-*` 가.
- 디자인 점검 skill: `.claude/skills/frontend-design`(방향 · 글꼴 · 테두리), `.claude/skills/ui-ux-pro-max`(글꼴 짝 · 스타일 · UX 규칙 검색 — `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<질문>" --domain typography`), `.claude/skills/web-design-guidelines`(규칙 점검). sam-atelier 에서 옮겼다(2026-11-02).

## 지켜야 할 것

### 1. 주민은 물건이다

형체 없는 것(물·숨·녹·피)은 가문(물질)으로 두고, 그 아래 주민은 재질·색·형태를 옷과 소품으로 옮길 수 있는 **물건**으로 적는다(물병·산소통·녹슨 갑옷·수혈팩).
주민은 세계 그림에서 물건을 들지 않는다 — 모티브로만. 입는 물건(갑옷·헬멧·금관)은 `wear: true`. 일상컷에서는 든다(설계표 `hold.en`, 주민은 `object.en` — 2026-10-30).
나라마다 세계마다 장소 변주 `scenes` 셋이 있다 — 생성기 「장면」 칸. 새 나라를 설계하면 `scenes`·`hold`·`look` 을 같이 적고, 캐릭터만의 컷의 직업도 같이 설계한다(1-1-1).

### 1-1. 일상컷은 트리 버전2로, 세계마다 다른 사람

일상컷(현대)은 트리 버전2(`lib/casual-tree-v2.js`)로 고른다 — 하는 일 칸이 없고, 구도가 보이는 부위를 정한 뒤 손·다리를 그 안에서만 고른다. 생성기 판이 한 칸씩 연다.
세계 그림은 기준 그림 없이 — 얼굴·생김새·자세는 세계마다 따로(사용자 2026-10-30). 일상컷은 그 세계 그림을 참고 그림으로 붙여 그 사람의 지금 평상시를 그린다 — 세계를 타고 화풍도 그 그림을 따른다(사용자 2026-10-30).
원소 성질은 일상컷에선 늘 작은 디테일 하나(무늬 · 프린트 · 트림 또는 작은 장신구)와 주변 사물로. 세계컷 옷의 색 · 모티프는 계획기가 정한 세계컷 색 · 디테일 컷에서만 가져온다(2026-12-11, `IMAGE_RULES.md` 2절). 화풍은 게임 키아트 2.5D 가 기본(`IMAGE_RULES.md` 1절 — 2026-10-31 CGI 에서 바꿨다).

### 1-1-1. 캐릭터만의 컷 — 설계할 때 직업 갈래도 같이

새 근본 원소(나라) · 가문 · 주민을 설계하면 **그 자리에서** 캐릭터만의 컷(일상컷 90번)의 직업도 같이 설계해 `data/casual-own.json` 에 적는다(사용자 2026-11-13 「새로운 근본원소나 물질등을 설계할 때, 일상컷의 직업갈래도 같이 설계를 해야된다」). 표에 줄이 없는 카드는 계획기가 이 컷을 건너뛰므로, 나중으로 미루면 그 카드만 한 장이 빈다.
- **근본 원소**: 뿌리 연상 한 줄 + 세계마다 그 연상에서 나온 **다른 직업**(`mode: per_world`). 재료는 쓰임만이 아니라 이름 · 어원 말장난 · 별명 · 뒷얘기까지 본다(수은 = 신들의 전령 → 파발꾼 · 전보 배달원 · 드론 관제사, 염소 = goat → 역대 최고 · 속이는 사람). 첫 번째로 떠오르는 뻔한 직업은 피하고, 나라끼리 직업이 겹치지 않게 표를 훑어본 뒤 정한다.
- **가문 · 주민**: 그 물건 · 물질이 **쓰이는 곳의 일 하나**를 사는 세계 모두에 같은 줄로(`mode: same_job` — 검 → 검술 사범, 산소통 → 산소 용접공).
- 줄마다 장소 글 · 하는 일 · 자세 추천 · 도구 · 노출 단계별 의상 글 셋(bold · moderate · low)을 다 쓰고, `node tools/casual-plan.cjs <카드> --world all` 로 90번이 짜지는지 본다. 실제 상표 · 작품 · 사람 이름은 지시문에 쓰지 않는다(연상은 한국어 `root.ko` 에만). 예외는 일상컷 게임 코스프레 갈래 하나 — 게임 · 애니 · 만화 작품 · 캐릭터 이름을 넣는다(2026-11-15 사용자 결정 · 2026-12-01 작품도, `IMAGE_RULES.md` 2절).
- 직업은 설계하는 쪽이 하나로 정해 적고, 사용자는 표를 훑어 마음에 안 드는 줄만 짚는다. 사용자와 얘기하다 나온 연상이 있으면 그것을 먼저 쓴다. 그림 작업 중인 카드의 줄은 바꾸기 전에 사용자에게 묻는다.

### 자세 · 손 · 직업컷 글을 같이 본다(2026-12-15 — 사용자 작업 지시문 「자세-모순-고치기」 H-4)
값 하나를 고치면 그 값을 믿고 쓴 다른 글이 안 따라온다(2026-11-23 `kneel_clasp` 를 한 손 무릎으로 바꾸고 직업컷 「hands clasped」 줄이 남았던 것).
- 자세 추천 · 손 · 소품 동작의 값을 바꾸면 그 열쇠를 쓰는 직업컷 줄(`data/casual-own.json` 의 `preset` · `use`)을 다 뽑아 활동 글과 견준다 — `node tests/own-check.cjs`(글 × 추천 대조 · 추천 한글 이름의 방향, 공용 원본 화풍공방 `shared/tests/`)가 잡히는 것을 말한다.
- 직업컷 활동 글은 그 추천의 손 · 자세 · 시선 줄을 옆에 풀어 놓고 쓴다. 두 손으로 일하는 직업은 `sig_work`(쥐는 자리를 장면 메모가 정한다 — 직업컷만), 한 손에 든 물건은 `sig_hold` · `sig_raise` · `sig_low`, 도구를 말하면 `use` 를 꼭 단다.
- 기질 행 · 상황 노출 · 소품 동작을 더하면 같이 나가는 줄(구도 · 손 · PROP)과 한 지시문으로 지어 읽어 본다 — `node tests/pose-scan.cjs`(뒤 3/4 반응 손 · 반응 방향 · 직업컷 반응 손 · 뒷모습 상황 · 옆모습 카메라 쪽 동작 · 「이것만 든다」 — 공용 원본).
- **방향형 컷**(2026-12-17 일상컷 반복 줄이기 4단계 — 신수 공방에서 옮김, 사용자 「캐릭터 외형과 화풍은 엄격하게 고정하고, 장면 연출은 생성 모델에 좀 더 자유를 주는 방향」 → 「원소공방에도 5단계까지 적용해줘」): 판 2 새 장면 컷 가운데 고정형(사건 · 90번 · 자유 설계 · 운동 · 두 손 소품 동작 · 표 `data/casual-variety.json` `staging` 의 유리 너머 · 트임 · 역광)이 아닌 컷은 `scene.staging: 'free'` — 지시문엔 두 손 · 다리 · 받침 줄 대신 MOMENT(손동작이 뜻인 추천을 어느 손인지 말하지 않고) · STAGING 한 줄, PROP 은 「무엇을 든다」 만(「그것만 든다」 없음 — 시키지 않은 작은 물건은 막지 않는다), 기질 반응도 손 좌우 · 팔 줄 없이. 그 컷의 몸 방향 · 머리 · 카메라 · 시선은 추천 값이 아니라 계획기 `stagize` 가 엔진 검사 · 묶음 규칙 · 쏠림 상한 안에서 다시 뽑는다. 손 표에 새 값을 더하면 순간 글(`lib/prompt-spec.js` `CASUAL.stagingNoMoment` · `stagingMomentEn`)이 읽히는지 본다(`tests/casual-plan.cjs` · `tests/pose-scan.cjs` G).

### 1-1-2. 기질(2026-12-03) — 네 공방 같은 사본

`data/temper.json`(표) 과 `lib/temper.js`(고르기 · 줄 만들기) 는 **pkm · sam · element · city 네 공방이
글자 하나 다르지 않은 사본**이다(사용자 2026-12-03 「이대로 분배기랑 성향 만들어서 다른 공방에도 같이 적용해줘」 — 포켓몬 공방 a949c80 에서 옮김). 한 곳에서 고치면 넷 다 같은 글로 덮는다(표는 손으로 고치지 말고
`python3 tools/temper-table.py data/temper.json` 으로 다시 쓴다 — 이 도구도 같은 사본). 공방마다 다른 것은 캐릭터 기질 `data/temper-cast.json`
(`{ <계획기 카드 열쇠>: { base, second, src } }`)과 부르는 자리뿐이다. 원소의 손 · 장소 종류 · 사건 종류 열쇠가 표와 맞는지는 `node tests/prompt-temper.cjs` 가 본다.

- 계획기 `tools/casual-plan.cjs` 의 `temperCuts` 가 묶음을 다 짠 뒤(캐릭터만의 컷도) 컷마다 `temper`(쌍) · `reaction`(행 id · ko · en · lead · gap)을 적고,
  반응의 표정을 `expr` 로 쓴다(장부 「표정은 서로 다르게」 그대로 — `temperExprOk`). 묶음 규칙 · OWN_FIRST · evOwn 은 그대로. 기질이 없는 카드는 아무것도 안 적는다.
- 조립부 `lib/prompt-element.js` `casualDetailsV2` 는 계획의 행 id 를 표에서 다시 지어, 지금 카드 기질과 맞을 때만 그 행이 대신하는 손 · 시선 · 표정 줄(과 표정 꼬리)을 빼고
  `REACTION:` 한 줄을 넣는다. 사건 컷은 몸만 된 행(손은 사건 줄 몫)이 사건 시선 줄 자리에 들어가고, 사건 글의 기질 말(표 `strip`)을 뺀다. 자유 설계 칸은 `freeDesignLines` 의 `Temperament:` 한 줄.
- 세계컷(칸 꼴 · 짧은 판 · 긴 꼴)은 base 의 `world.empty` 행(원소는 든 것 없음)이 기본 자세를 대신하고 턱 말(「chin neither raised nor tucked」)과 설계표 기본 표정 줄(행 `replaces` 의 expr)을 뺀다 — 기질이 있는 카드면 계획 없이도 바뀐다. 직접 고른 표정은 그대로.
  **기질 전에 낱말 상한(칸 꼴 1000 · 짧은 판 880) 안이던 세계컷은 기질 뒤에도 안**: `build` 가 넘으면 짧은 자세(`worldPoseForms` — 가운데 마디 빼기 → 몸 + 손 → 몸만)로, 그래도 넘으면 기질 전 글 그대로. 기질 전에도 넘던 것은 통째 자세.
  원소는 낱말을 아끼려 표 `lines.world` 꼬리(얼굴 · 비율 말)를 붙이지 않는다. 고른 자세(`pose`)가 있으면 그대로, GPT 칸 채우기 틀(`worldFillTemplate`)은 기질을 안 쓴다.
- vm 에서 읽는 도구(`tools/casual-plan.cjs` · `tools/prompt-pack.cjs` · 검사)와 화면(`lib/studio.js`)은 `AtelierTemper.use({ table, cast })` 로 표를 넘긴다.
- 기질이 없거나 계획에 반응이 없으면 지시문은 글자 하나 안 바뀐다.
- **2판(2026-12-03, 실제 묶음 시험 뒤)**: 행마다 `needs` · `forbid`(컷 꼴 `cutTags` — 앉음 · 누움 · 기댐 · 가까움 · 옆 · 뒤 · 두 손 · 브이 · 사건 바쁨 · 입 · 조용 · 사람 · 장난 친 쪽)로 꼴과 안 맞는 행은 안 고른다, 얼굴만 행(`face`) · 사람 없는 사건 행 · 기분 반전(`gap`) 행을 더해 427행. 시선이 카메라면 camera 상황. 반응은 일상컷의 **70%**(`rate.casual` 0.7, 상황별 덮어쓰기 없음 — 사용자 「70%로 하고 카메라 앞 컷은 늘 안나와도 될 것 같아」), 몫 밖 컷은 `reaction: null` · `reactionWhy: 'rate'` 로 원래 줄 그대로. 한 묶음 안 같은 행 되풀이 없음, 계획 표정은 반응 표정. 반응이 있으면 사건 글 · 장면 메모 · ACTION 「Her face shows …」 의 기분 말과(눈 감는 반응이면) 응시 말도 뺀다. 세계컷 든 것은 `heldKind`(무기 · 도구 · 그릇 · 작은 물건 · 빈손)로 쥐는 법을 고른다.
- **4판(2026-12-03, 다시 그리기 뒤 — 사용자 「그렇게 해줘」)**: 세계컷 쥐는 법은 높이 + 물건이 놓인 꼴(입구가 땅으로 기울었다 · 가슴에 납작 · 어깨에 눕힘)로 적고 몸짓 말(loosely · lightly · as if)은 안 쓴다 — 졸린 그릇은 「dangling at her hip from the slack fingertips of one limp hand, rim tipped toward the ground, its contents about to slop over the edge」, 졸린 도구 · 그릇 · 작은 물건 행엔 「her eyelids drooping half shut」. 쥐는 법이 붙은 세계컷(`TM.worldGrips` — grip 이 있고 빈손 · placed 가 아님)은 든 것 글에서 받침 · 수평 말(표 `strip_prop` — 「… glowing softly beneath it」 · 「balanced on her palm」 · 「held level」 · 「carefully」, `TM.stripProp`)을 빼고, 눈에 기대는 기질(졸린 · 수줍은 · 시크 — 표 `strip_face`)이면 얼굴 줄(표 `strip_face_lines` 로 시작하는 줄)의 어긋나는 눈 말(「eyes fully open」 · 「bright eyes」 · 「fully open with the iris clearly visible, not squinting」 · 「a direct, steady gaze」)을 뺀다(`TM.worldFace`). 일상컷 얼굴 줄은 첨부 그림 얼굴이라 뺄 설계 말이 없다. 원소는 빈손이라 받침 말 빼기는 없고 `worldLines` 의 look 줄만. 빈손 쥐는 법은 낱말 수를 안 늘려 상한 안이던 세계컷은 그대로 안.

### 1-2. 외형은 설계표 look 에서 — 팔레트 색이 머리·눈 색

나라마다 `look`(얼굴 여섯 + 실루엣 셋)이 있다. 어휘는 `lib/look-spec.js`(game 의 외형 표를 `tools/port-look-spec.cjs` 로 옮긴 것 — 손으로 고치지 않는다, 원소 몫 색은 스크립트의 EXTRA 에만).
헤어스타일·얼굴형·눈 모양은 `look.worlds.<세계>` 로 세계마다 다르다(세계마다 다른 사람). 가문은 제 팔레트로 머리색·눈 색만 덮어쓰고(머리 모양까지 가르면 그것도 세계마다), 주민은 눈 색·체형을 가문에서 받고, 머리색은 물건 재질 색(설계표), 헤어스타일·얼굴형·눈은 조립기가 가문주와 다르게 돌린다(2026-10-31)(사용자 2026-10-30 「팔레트 색상 속성을 머리·눈 색으로」). 생성기 세계 그림 갈래는 세계 → 설계 줄(실루엣·얼굴 싣기 · 노출) → 외형(game 과 같은 네 묶음, 세계마다 따로) → 덧붙임.
직접 고른 외형이 설계 묶음을 이긴다. 새 나라를 설계하면 `look` 도 같이 적고 `node tests/look-spec.cjs` 로 어휘를 맞춘다.
**우리 2안**(2026-11-29 — 사용자 「세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장. 총 6장으로 바꿔줘」): 그 카드 제 `look.alt`(1안과 다른 값만, 꼴은 `look` 과 같고 세계 실루엣은 `look.alt.worlds.<세계>.sil`)와 고른 안 `look.pick`(`{<세계>: 2}`). 2안은 사는 세계마다 1안과 얼굴 칸 · 헤어스타일 · 앞머리 · 머리색 · 체형 · 의상 실루엣이 다 다르고 머리 · 눈 색은 팔레트 안(`lib/prompt-element.js` paletteColors). `python3 tools/element-design.py alt`(기본 화풍 새 판에 그림 없는 카드 — 2026-11-29 새 판 때 모든 카드 198 이 2안을 받았다 · 새 판에 그린 카드는 시킬 때 `alt <카드>`. 「그린 카드」 는 1안 = 어느 판이든 그림이 있으면 잠김, 2안 = 새 판에 그림이 있을 때만 잠김 — drawn_any · drawn_new) · `pick <카드> <세계> <1|2>` 로만 적고 손으로 쓰지 않는다. 외형을 읽는 곳은 다 `lookOf` · `silOf`(또는 `lookFor(D, 카드, 세계, 안)`) 한 곳을 거친다 — 고른 안이 기본, `variant` 로 다른 안. 2안은 아래 층으로 안 내려간다. 세계컷 여섯 장 차례는 `docs/IMAGE_AUTOMATION.md` 0-1.
**가르마 · 머리 길이**(2026-11-29 — 사용자 「머리길이, 가르마는 설계에서 안들어갔구나」 → 「둘 다 넣어주고 다른 공방도 같이 작업해줘」, core v10): 세계마다 `look.worlds.<세계>.silhouette` 의 `parting`(center · off_center · deep_side · none) · `hair_length`(chin · shoulder · mid_back · waist), 2안은 `look.alt.worlds.<세계>.silhouette`. 길이는 헤어스타일 글에 길이가 없는 스타일에만(`tools/element-design.py` LENGTH_FOR — 어휘 글에서 가른 열둘, 올림머리 · 뿔 가닥 빼고), 가르마는 앞머리가 가르마를 드러낼 때만(PARTING_BANGS — 앞머리 없음 · 옆머리 · 넘긴 머리 · 옆 앞머리 · 한쪽 눈 · 비대칭, 일자 · 베이비 · 들쭉날쭉 · 시스루 · 커튼 · 가른 앞머리엔 없음 · PARTING_HAIR). 앞머리처럼 그 사람 것만(아래 층이 안 물려받는다). 지시문은 「<헤어스타일>, <길이> with <앞머리> and <가르마>」(구조판은 「헤어스타일, 길이, 앞머리, 가르마」 한글 — `STRUCT.ko.parting` · `hair_length`), 비면 아무것도 안 붙는다. 생성기에서 머리 길이 · 가르마(앞머리도)를 직접 고르면 설계 값이 빠진다. GPT 설계는 헤어스타일 칸 자유 글에 길이 · 가르마를 같이 쓴다(칸이 우리 길이 · 가르마까지 덮는다). `python3 tools/element-design.py hairdetail`(그림 없는 카드 1안 · 2안, 한 번만 — `look.hairdetail`) · `hairdetail --only2`(2안이 있고 새 판에 그림 없는 카드 전부의 2안만 다시) · `hairdetail <카드> [--only2]`(그린 카드는 시킬 때만) 로만 적는다 — 고르게(적힌 수가 적은 값부터, 같으면 카드 열쇠 + 세계 + 안 해시). `alt` 가 새 2안을 지으면 같이 채운다. `check` 가 어휘 · 길이 없는 스타일 · 드러나는 앞머리를 본다.
**세계컷 확장 — 실루엣 · 체형 · 헤어 · 의상 디테일**(2026-11-29 — 사용자 「가장 눈에 띄는 변화는 실루엣이나 체형, 외모, 머리스타일에 변화를 주는거라 그쪽도 더 늘려보자」 → 「응 추천대로해주고, 실루엣은 아까 위에 추천한거처럼 의상디테일 칸도 넣자」, core v11): 체형 여섯 · 헤어스타일 열둘은 `tools/port-look-spec.cjs` EXTRA · `lib/look-spec.js` 에 열쇠를 두고 core sync(글은 core), 한글은 `STRUCT.ko.hair` · `STRUCT.body`(여덟 칸), 고르는 목록은 `tools/element-design.py` HAIR_POOL · HAIR_WORLD · ALT_GLAM · LENGTH_FOR(길이 없는 둘 — high_ponytail · french_braid) · PARTING_HAIR · UPDO(bun_tails) · 머리 갈래(`WORLD_FREE.hairFamilies`) · 스팀펑크 묶은 머리(`tiedHair`). 실루엣은 세계마다 여덟 더(`lib/prompt-spec.js` *_SILHOUETTES — 판타지 22 · 스팀펑크 22 · 메카 26) · 묶음(`SIL_POOLS`)도 넓혔다(1안 `sil` 은 그대로 — `sil-spread.py` 를 다시 돌리지 않는다). **의상 디테일**(`OUTFIT_DETAILS` — 부위 여덟 × 세계마다 여섯 ~ 일곱, `not` · `partNot` = 부딪치는 실루엣): 설계표 1안 `look.worlds.<세계>.outfit_detail` · 2안 `look.alt.worlds.<세계>.outfit_detail` = `['<부위>.<열쇠>' 둘]`, 다른 부위 둘 · 실루엣과 안 부딪침 · 2안은 1안 디테일과 하나도 안 겹침 · 그 사람 것만(아래 층에 안 내려간다). **주민은 물건이 의상을 이끈다** — 주민 디테일은 마감 부위(소매 · 목선 · 허리 · 다리)만이고 줄 머리도 「small accents only — her object still leads the costume」(머리 장식 · 등 · 어깨 · 아랫단은 물건 모양이 쥔다). 지시문은 실루엣 줄 뒤 한 줄(구조판은 3절 상의 칸 끝 한글), 비면 아무것도 — 노출은 노출 칸 하나가 정한다(디테일에 살 드러내는 말 없음, `tests/prompt-element.cjs`). 생성기에서 다른 실루엣을 골라 부딪치면 그 디테일은 빠진다. `python3 tools/element-design.py alt --redo`(2안 다시 — 고른 안 그대로) · `outfitdetail [<카드>] [--only2]`(그림 없는 카드 1안 · 새 판에 그림 없는 카드 2안)로만 적는다. GPT 주문은 `[COSTUME DETAILS: …]` 칸.
**세계컷 확장 둘째 — 실루엣 서른여섯 · 2안 색 구성**(2026-12-07 — 사용자 「실루엣을 많이 늘려줘」 · 「세계컷 설계 1,2 안의 색상 구성을 다르게 해줘. 삼국공방처럼」 → 「같은 계열 안에서 바꾸기」): 실루엣은 세계마다 열둘 더(판타지 34 · 스팀펑크 34 · 메카 38 — 장식 · 마감이 아닌 옷 꼴 자체, `SIL_POOLS` · `OUTFIT_DETAILS` `not` · `partNot` 도). 1안 `sil` 은 그대로, 2안은 `python3 tools/element-design.py silalt`(새 판에 그림 없는 카드 — 덜 쓰인 실루엣부터, 부딪치는 2안 디테일만 다시). **2안 색 구성** — 2안은 1안과 같은 나라 · 가문 팔레트 안에서 주색 · 명도 · 금속 · 덧색을 바꾼다: 설계표 `look.alt.worlds.<세계>.palette = {lead, shade, metal, accent}`, 글 틀 · 명도 · 금속 · 색 갈래는 `lib/prompt-spec.js` `PALETTE_ALT`, 조립은 `lib/prompt-element.js` `paletteText` 한 곳(줄 꼴 · 짧은 판 · 칸 꼴 · 구조판), 1안 글은 그대로. 고르는 것은 `palette [--redo]` — 그 세계 2안 그림을 고른 자리(`look.pick` = 2)는 건너뛴다. 덧색은 2안 주색 · 둘째 색 · 금속과 같은 갈래가 아니고 1안 덧색(끝 「with … lights」 마디 포함)과도 다른 갈래(사용자 「응 그렇게 고쳐줘」 — 금 · 놋쇠=노랑, 로즈골드=분홍, 구리=주황, 청동=갈색, 못 읽는 덧색은 안 씀, 고를 덧색이 없는 팔레트는 덧색 없이), `check` 가 본다. `alt --redo` 뒤엔 `silalt` · `palette --redo` 다시. 2안 주색은 옷 대부분을 덮는 색만 — 빛 · 효과 · 무늬 · 물건 말이 든 색, 끝 낱말이 색이 아닌 색, 「A and B」 두 색 · 1안이 포인트로만 쓴 색(a touch of · faint · a single … accent 등 — `palPoint`)은 안 되고(`PALETTE_ALT.leadNot`, 덧색은 괜찮다), 명도는 톤 말이 이미 든 색에 겹쳐 붙이지 않는다(`palShades` — 어두운 낱말에 pale · bright, 밝은 낱말에 deep · smoky · dusky 도 안 붙임). 규칙에 걸린 자리만 다시는 `palette --fix`. 머리를 덮는 실루엣은 두지 않는다 — 후드는 젖혀 어깨에 · 머릿수건은 뒷목에 · 두건은 목에, 머리 설계(헤어 · 앞머리 · 머리색)가 보이게.

**가슴 재단 — 언더붑 · 사이드붑**(2026-12-09 — 사용자 「세계컷, 일상컷 공통 의상중에 언더붑이나 사이드붑의상도 있음 좋겠는데」 → 「모든 공방」): 세계컷 설계마다 `chest` — 1안 `look.worlds.<세계>.chest` · 2안 `look.alt.worlds.<세계>.chest` = cleavage(기본, 비면 이것) · underboob · sideboob(그 사람 것만, 아래 층에 안 내려간다). 영어 글은 `lib/prompt-spec.js` `CHEST`(공방 공통 — 바꾸지 않는다), 조립은 `lib/prompt-element.js` `chestCut` 한 곳 — 노출 글에서 「(natural )cleavage」 가 든 첫 마디(경계 , ; —)의 앞부분을 재단 글로 바꾸고 꼬리는 살린다(메카 가슴 창도). 줄 꼴 · 칸 꼴 · 짧은 판 · kv · 구조판 · GPT 칸 채우기 틀(1안 노출이 고정 줄로) 다 `exposureFor` 를 거친다. 다른 줄은 한 글자도 안 바뀐다. 손글 3절 철학 칸이 있는 구조판은 옛 규칙대로 기본 노출을 안 붙인다. `python3 tools/element-design.py chest [--redo]` 로만 적는다 — 그림 없는 1안 · 새 판에 그림 없는 2안만, 몫 3:1:1 에 가장 덜 쓴 것, 같은 세계 1안 · 2안이 같은 언더붑 · 사이드붑 안 됨, 칸 꼴 낱말 상한을 넘는 자리는 cleavage, 적힌 자리는 그대로. `alt --redo` 뒤엔 `chest` 다시. `check` 가 값 · 같은 재단을, `tests/prompt-element.cjs` 가 재단 설계의 노출 글에 cleavage 가 있어 진짜 바뀌는지 본다.

**전경은 옛 판 그대로**(2026-11-30 사용자 「전경은 옛 판 그대로 둬」) — 판 줄(기본 화풍 → `edition.of`) 어느 판에든 전경이 있으면 찬 자리, 새 판으로 다시 그리지 않는다. 빈 자리는 `node tools/vista-prompt.cjs --todo`, 찬 자리 지시문은 멈춘다(`--force` 는 사용자가 시킬 때만). 화면(`vistaOf`)은 새 판에 없으면 옛 판 전경 그대로(`node tests/vista-todo.cjs`).
**눈 색 — 노란 계열 줄이기**(2026-12-02 사용자 「4개공방 눈 색에 노란색이 왜 이렇게 많은거 같아?」 → 「응 … 눈 색 작업해줘」): 그림 모델이 따뜻한 눈을 금 · 노랑으로 그린다. 노란 계열(`tools/element-design.py` EYE_YELLOW = `lib/prompt-spec.js` `WORLD_FREE.fill.eyeYellow` — 호박 · 금 · 꿀 · 녹슨 호박 · 나트륨 · 시트린 · 샤르트뢰즈 · 헤이즐 · 원소 몫 셋)은 색이 정체인 나라(EYE_YELLOW_NATIONS — na · au · cd · tb · dy · cf · cl · f · y · zr)만. 새 2안 · 그림 없는 설계는 `python3 tools/element-design.py eyes`(팔레트 안 노랗지 않은 색, 팔레트에 갈색이 있으면 core v13 갈색 넷 · dark_brown 먼저), `check` 가 안마다 몫 12% 넘으면 경고 · 그때 그림 없는 설계의 정체 아닌 노랑은 오류. GPT 눈 색 목록은 팔레트에 노랑 · 금 · 호박이 있을 때만 노란 계열을 싣는다. 그린 카드 1안의 노란 눈은 사용자 「응 그 칸만 풀어서 바꿔줘」(2026-12-02)로 눈 색 칸만 풀어 다시 골랐다(`eyes --unlock-drawn` — 1안 다른 칸은 그대로, 가문주 눈 색은 주민 1안이 물려받아 주민 2안과도 다르게) — 1안 21.1% → 6.4%. 그린 카드 1안을 다시 풀 때는 사용자에게 묻는다.
**나이 재분배**(2026-12-06 사용자 「설계표에 19세랑 동안 값도 같이 넣고 기존 이미지 있는것도 포함해서 재분배 시켜줘」, core v14 `nineteen` · v15 `baby_faced`): `look.face.age` 는 층마다(근본 · 가문주 · 주민 따로) 열아홉(성인) 20 · 동안 20 · 20대 초반 25 · 중반 20 · 후반 15 %(`tools/element-design.py` AGE_SHARES). 30대 후반(`late_30s` — 삼국지 공방에서 옮긴 「미시」 값, 로듐 · 홀뮴 · 프로트악티늄 · 멘델레븀)은 몫 밖에서 그대로(AGE_KEEP), 30대 초반은 몫 안으로 들어가 없어졌다. 그린 카드도 같이(새 화풍으로 다시 그린다). `python3 tools/element-design.py ages [--dry]` 로만 — 지금 나이 차례 → 카드 열쇠 sha1 로 줄 세워 어린 쪽부터 몫대로(늙은 쪽은 늘 상대적으로 늙은 쪽 · 다시 돌리면 0 자리), 헬륨 · 규소 손글 칸 「성별·나이대」 도 같이. 새 카드는 몫이 모자란 값을 적거나 `ages` 를 다시 — `check` 가 모르는 나이는 오류, 층 몫에서 둘 넘게 벗어나면 경고.
세계컷 설계(근본 · 가문주 · 주민의 `look.face`)엔 크게 웃는 표정(`laughing` · `laughing_open`)과 웃는 입(`wide_smile`)을 두지 않는다 — 옅은 미소(`soft_smile` · `half_smile` · `cold_smile` · `proud`)는 된다. `tools/element-design.py check` 가 잡는다(사용자 2026-11-18 「원소 세계컷 설계에 러더포듐같이 웃는 표정 좀 없애줘」). 일상컷 표정은 따로다.
**세계컷 설계 다듬기**(2026-12-10 사용자 「원소공방도 같은 식으로 검토해줘. 머리색은 우리가 예쁜데 얼굴이나 체형등의 설계가 안이뻐서 못쓴게 많아」 → 「1,2,3,4,5 해줘. 1안도 바꿔줘. 앞으로 그릴 가문,주민에도 적용해주고」 — 기본 화풍 세계컷 225명 뽑힌 비율: 센 낱말 0개 76% · 3개 20%, 굳은 체형 19%, 열아홉 · 동안 11%, 애교살 64% · 무거운 눈꺼풀 16%): 기본 화풍 새 판에 그림이 없는 카드(`drawn_new` 아님 — 근본 · 가문주 · 주민, 1안 · 2안 둘 다)는 `tools/element-design.py` 의 `soften_errors` 가 `check` 에서 본다 — ① 센 얼굴 낱말(`STRONG` — 각진 · 긴 얼굴, 쌍꺼풀 · 고양이 · 봉황 눈, 굵은 · 각진 눈썹, 매부리 · 들린 코, 얇은 입 등)은 세계마다 한 안에 하나까지, 한 안은 0 ② 얼굴형이 받는 광대(`CHEEK_OF`)는 늘 채우고 두 안 중 하나는 애교살(`aegyo_sal`), 무거운 눈꺼풀 없음 ③ 굳은 체형(`BODY_HARD` 아홉) 없음 ④ 덜 뽑힌 인상(`IMP_BAN`) · 표정(`EXPR_BAN` — focused · cold_smile · determined · provocative · mischievous · half_smile) 없음. 고치는 손은 `python3 tools/element-design.py soften [--dry] [카드…]`(123 카드 · 센 낱말 849 · 볼 300 · 눈매 104 · 인상 91 · 체형 73 · 표정 54), 새 2안(`alt`)도 같은 풀에서 짓는다 — 앞으로 넣는 가문 · 주민도 `check` 에 걸리면 `soften`. ⑤ GPT 설계 머리색은 설계 1 = 우리 1안 색 · 설계 2 = 2안 색 그대로(`fill.hcol` · `worldFillErrors` hcol_design · `world-fill-check --design`).

**GPT 설계 몫**(2026-12-28 사용자 「원소,도시공방에도 gpt 설계 관련 수정해줘」 — `tools/gpt-deal.cjs` · `data/gpt-deal.json`, 도시 공방과 같은 사본): 주문서가 설계 1 · 2 마다 다른 얼굴 · 머리 · 체형 · 실루엣 · 디테일 · 아이디어 방향을 나눠 준다(머리색은 우리 1안 · 2안 색 그대로). 자세한 것은 `docs/IMAGE_AUTOMATION.md` 0-1. 값을 늘리거나 뺄 때는 표만 고치고 `node tests/gpt-deal.cjs`. 코드를 고치면 도시 공방 것도 같이.
**설계를 넓힐 때**(새 값 · 새 칸 · 실루엣 · 2안 다시 — 2026-11-30)는 skill `.claude/skills/design-expand` 의 차례로. 그린 카드 1안이 그대로인지는 `node tools/prompt-snapshot.cjs save before.json` → 고치고 → `save after.json --scenes before.json` → `diff before.json after.json --drawn --variant 1 --expect-none`(카드 × 세계 × live 화풍 × 안 × 노출 + 일상컷 표본 + GPT 주문, 약 18초).

### 1-3. 구조판 지시문(기본 화풍 mmorpg2d · 그 전 semireal)

화풍 판이 `format: "structured"` 면 생성기(`lib/prompt-element.js` 의 `build` · `buildCasual`)는 영어 틀 대신 구조판을 짓는다 — 공통 적용 규칙 → (일상컷이면 일상컷 규칙) → 1절 작화 고정 → 2절 캐릭터 외형 → 3절 코디네이션 → 4절 장면, 칸 값은 `[ ]` 안.
칸 값의 차례: 기본 글 → 그 카드의 손글 칸 → 생성기에서 직접 고른 것(외형 칸 · 자세 · 표정 · 시간대 · 장소 · 덧붙임 · 기본이 아닌 노출).
- 기본 글: 2절은 설계표 look 값의 한글(`lib/prompt-spec.js` 의 `STRUCT.ko` — 외형 · 얼굴 설계 · 표정 · 자세 · 시간대 · 일상컷 시간대 · 머리, 이름 붙은 스타일 용어만 괄호로 영어. 외형 어휘를 더하면 여기도 더한다 — `node tests/prompt-element.cjs` 가 빠진 열쇠를 본다), 성질은 설계표 `traits.ko`, 체형 여덟 칸은 `lib/prompt-spec.js` 의 `STRUCT.body`(근육은 과장하지 않는다 — 규소에서 「탄탄 · 근육 결」 이 보디빌더로 넘쳤다). 3 · 4절은 `STRUCT.worlds`(세계마다 옷 · 빛 · 효과 — 스팀펑크는 광택 소재 · 파스텔 · 보조광, 승마 바지 없음), 성질 · 팔레트 · 세계 글 · 메카 설계는 설계표.
- 손글 칸: 설계표 나라 · 가문 · 주민의 `struct.<세계>` — `"2"` · `"3"` · `"4"` 는 세계 그림, `"c2"` 는 그 세계 그림을 붙인 일상컷의 2절(헬륨 판타지 얼굴 길이 줄). 칸 이름 그대로, `[ ]` 없이. 헬륨 · 규소 세 세계는 채팅에서 뽑아 검증한 전체본을 칸마다 옮겨 두었다(생성기가 글자 하나 다르지 않게 짓는다).
- 일상컷은 일상컷 규칙 끝에 얼굴 고정 문장(카메라 · 자세가 얼굴을 길게 · 턱을 무겁게 만들지 않는다), 1절 NEGATIVE 줄 끝에 그 금지 낱말을 더한다(`STRUCT.casual.faceLock` · `negative`, 2026-11-06 — 세계 그림의 1절은 그대로). 일상컷 2절은 「첨부 그림 그대로」, 3 · 4절은 트리 버전2 장면 줄을 칸에 나눠 싣는다(옛 영어 머리말 PROP · SCENE · CROP 은 칸 이름으로 바꾼다).
- 조립부에 한글을 두지 않는다 — 칸 이름(`STRUCT.f`) · 잇는 말(`STRUCT.words`)은 표에. 칸 이름은 `tools/element-design.py` 의 `STRUCT_FIELDS` 와 같다(`node tests/prompt-element.cjs` 가 견준다).

### 2. 성질은 시각 언어 한 줄, 세계는 연도·장소·기술

나라의 `traits.en` 한 줄이 그림을 정한다 — 색·재질·움직임·냄새까지. 세계 글(`worlds.<세계>.en`)은 연도·장소·기술을 못 박는다.
합성 원소(93번 이후)의 판타지는 「예언된 나라」(별지도의 빈칸). 가벼운 원소의 메카는 「판은 갑옷으로 읽혀야 한다」(표가 늘 싣는다).
설계표를 고치면 `python3 tools/element-design.py check`.

### 3. 사실은 지어내지 않는다

번호·기호·이름·족·주기·분류·상태·합성 여부는 `elements` 칸에만 있고 `tools/seed-elements.py` 가 채운다. 발견 연도·발견자 같은 칸은 아직 없다 — 넣으려면 출처를 함께 둔다.

### 4. 화면에 말을 적지 않는다

사람이 읽는 말은 전부 `lib/words.js` 에서 온다(`W('nav.dex')`). 생성기의 영어 문구는 `lib/prompt-spec.js`, 외형 선택지는 `lib/look-spec.js`. 셋은 한글 검사에서 빠지는 대신 "표뿐인가" 를 따로 본다 — `node tests/words.cjs`. `<title>` 은 `app.title` 과 같아야 한다. 설계표의 글은 자료라서 화면이 그대로 읽는다.

### 5. 그림은 이 저장소에 두지 않는다

새 그림은 `element-atelier-img-5` 에 올린다(2026-12-14 — 사용자 「원소, 신수, 삼국지 공방의 그림 저장소 윗 버전으로 올려줘. pages랑 secret  작업은 다 해놨어.」. 넷째 `element-atelier-img-4` 는 2026-12-03 ~ 12-14 새 그림 — 셋째가 거의 차서 사용자 「응 둘 다 옮겨줘」, 지금은 닫힘: 교체만. 셋째 `element-atelier-img-3` 은 2026-11-18 ~ 12-03 새 그림 — 사용자 「원소랑 삼국지 이미지 저장소 3번 다 만들어놨으니 연결도 시켜줘」, 지금은 닫힘: 교체만. 첫 저장소 `element-atelier-img` 는 2026-11-13 부터 닫힘: 교체만 · 기록 · 잠금 · 배경 · 화풍 비교는 계속 거기, 둘째 `element-atelier-img-2` 는 2026-11-18 부터 닫힘: 교체만 · 테마는 거기, IMAGE_RULES 3절 표). `img/` · `img-2/` · `img-3/` · `img-4/` · `img-5/` 는 `.gitignore` 에 있다. 원본 PNG 는 올리지 않는다.
그림 규칙은 `IMAGE_RULES.md`. 그림 저장소에 올리면 썸네일(`element-atelier-img` 워크플로)과 등록(`그림 등록` 워크플로 · `tools/register-images.py`)이 알아서 된다 — `data/img.json` 은 손으로 고치지 않는다.
일상컷 색인 `data/casual-index.json`(허브 「일상컷 목록」 이 읽는다 — 컷마다 필수 갈래 · 의상 갈래 · 옷 · 색 · 게임 코스프레 · 자유 설계 Outfit 줄, 우리 값은 한글)은 `tools/casual-index.cjs` 가 그림 저장소 records 의 일상컷 기록 · 계획에서 쓰고 `그림 등록` 워크플로가 같은 자리에서 다시 써 같이 커밋한다(2026-11-17) — 손으로 고치지 않는다, 자리에서는 `node tools/casual-index.cjs`.

### 6. 고쳤으면 적는다

파일을 고쳤으면 `docs/PATCH.md` 맨 위에 한 칸 적는다. 커밋 메시지로 갈음하지 않는다.

```
## 2026-10-30 · claude · 무엇을 바꿨나
- data/foo.json — 왜 고쳤나
```

날짜는 `2026-10-30` 꼴, 누가는 `claude` 또는 `gpt`, 새 칸이 맨 위로 간다. `node tests/patch.cjs` 가 모양을 본다.

### 7. 올리기

`main` 에 직접 올린다. 작업 브랜치·PR 은 만들지 않는다. 강제 push 와 남의 작업 지우기는 하지 않는다.
Claude 세션은 `git -c user.name=Claude -c user.email=noreply@anthropic.com commit` 으로 커밋한다 — 아래 8 의 가드가 이름으로 가른다.

### 8. GPT 세션이 손대면 안 되는 것 — 세계컷 글 칸

세계컷 지시문의 글 원본은 Claude 세션만 고친다(사용자 2026-11-30 「gpt는 저번에 텍스트 잘못고쳐서 사고친 이력이 있거든」 · 「응 일상컷 문구는 고칠 수 있게 풀어줘」). 칸 단위로 지킨다(`tools/guard-check.cjs` GUARD):
- **파일 통째**: `data/element-design.json`(설계표) · `data/style.json`(화풍 판).
- **`lib/prompt-spec.js` 의 칸**(최상위 `  var 이름 =` 칸 · 내보내기 · core:vN 블록): FACE_DESIGN · EXPRESSION_DETAIL · EXPRESSION_OPTIONS(낱말 표) · FANTASY_/STEAMPUNK_/MECHA_SILHOUETTES · SIL_POOLS · SIL_TAGS · OUTFIT_DETAILS(실루엣 · 의상 디테일) · WORLD_SHORT · WORLDS · OUTPUT · BODY_LINE · CITIZEN_* · VISTA(세계컷 줄 · 얼굴 틀) · WORLD_FREE(GPT 칸 채우기 주문) · STRUCT(구조판 — 일상컷 몇 줄도 들어 있다) · core:vN — 새로 생긴 칸도 지킨다.
- **`lib/look-spec.js` 의 칸 전부**(VOCAB_EN · PARAM_DEFS · AGE_LINES · EXPOSURE … · core:vN — 세계컷 외형 낱말뿐).
- **GPT 가 고쳐도 되는 것**: `lib/prompt-spec.js` 의 일상컷 칸(`OPEN_SPEC` — CASUAL · FREE_DESIGN · OUTFIT_FREE · CASUAL_FIXED · ASPECT_* · CROP_EDGE · CLOSE_FRAMES · CASUAL_HAND_WORDS · CLOSE_AXIS_GUIDES · LENS_GUIDES · LOCAL_AXES · ADVANCED_* · ADV_* · SCENE_AXIS_GUIDES), 일상컷 코드 · 자료(`data/casual-own.json` · `data/casual-tree*.json` · `tools/casual-*.cjs` …), 그림 등록 · 기록, 문서. 칸 앞에 바로 붙은 주석은 그 칸 몫이다.
- 워크플로 「글 원본 가드」(`.github/workflows/guard.yml` — push · 한 시간마다 · 손으로)가 Claude(noreply@anthropic.com) · github-actions[bot] 이 아닌 커밋이 바꾼 지키는 칸만 그 커밋 앞 모습으로 되돌려 커밋한다(`가드: GPT 세션이 바꾼 글 원본을 되돌림 — lib/look-spec.js(VOCAB_EN) (<sha>) [skip actions]`). 같은 커밋의 일상컷 칸은 산다. 뒤 커밋이 그 칸을 또 고쳤으면 그 커밋 몫만 거꾸로, 엉키면 그 칸만 커밋 앞 모습. 되돌린 커밋은 다시 안 건드린다. 이슈는 열지 않는다.
- push 전에 `node tools/guard-check.cjs`(기본 origin/main 과 견줌 — 지키는 칸을 바꿨으면 그 칸 이름과 1, 일상컷 칸만이면 0). 글을 고쳐야 하면 사용자에게 Claude 세션에 맡겨 달라고 한다. 사용자가 손으로 고친 커밋은 메시지에 `[allow-text]` 를 넣으면 가드가 지나간다.

## 검사

**검사는 `node tools/check.cjs` 한 줄로, 일 한 묶음이 끝났을 때 한 번만**(2026-12-15 사용자 「검사 비율 줄여줘」). 바꾼 파일(origin/main 과 견줘 커밋한 것 + 아직 안 한 것)에 걸린 검사만 골라 돌리고, 같은 입력으로 이미 통과한 검사는 건너뛴다. 무거운 검사(`tests/check.json` 의 `heavy`)는 바뀐 파일의 짝일 때만 돌고 나머지는 「미룸」 줄에 이름만 찍힌다 — 그 부분을 크게 고쳤을 때만 `--heavy`, 여러 공방의 구조를 바꿨을 때만 `--all`. 무엇이 걸리는지만 보려면 `--list`. 고치는 중간마다 돌리지 않고, 아래 목록을 줄줄이 돌리지 않는다(아래는 「무슨 검사가 있나」 목록이다). 지시문 글 몇 마디만 바꿨으면 검사 없이 바뀐 지시문을 뽑아 본다. 새 검사가 10초를 넘기면 `tests/check.json` 의 `heavy` 에 적는다. `tools/check.cjs` 는 화풍공방 `shared/tools/` 의 사본이라 여기서 고치지 않는다.

```bash
python3 tools/element-design.py check   # 설계표 — 빈칸·열쇠 꼴·세계 셋·가문의 원소·겹치는 가문·사실 칸 118 · 우리 2안(1안과 다 다른지 · 고른 안) · 가르마 · 머리 길이(어휘 · 길이 없는 스타일 · 드러나는 앞머리) · 의상 디테일(표 · 다른 부위 · 주민 부위 · 실루엣 부딪침 · 2안이 1안과 안 겹침) · 가슴 재단(값 · 1안 · 2안 같은 재단)
python3 tests/element-design.py         # 검사기가 규칙마다 거는지
node tests/prompt-element.cjs           # 지시문 — 모든 카드 × 사는 세계, 뼈대 줄, 입는 물건, 메카 설계, 덧붙임, 기록, 파일 이름 · 일상컷 버전2 줄
python3 tests/style-compare.py           # 화풍 비교 묶음 — 열쇠 꼴 · 겹침 · 목록의 화풍 · 그림 저장소 파일
python3 tools/casual-tree.py check      # 일상컷 트리 표(버전1 몫 — 시대·장소·의상) · audit — 하는 일 문장의 고정물이 장소에 없는 쌍
python3 tools/casual-tree-v2.py check   # 일상컷 트리 버전2 표 — 없는 열쇠·두 손 칸·보이는 손 자리·다리 칸·다 되는 장소 없는 자세 추천
python3 tests/casual-tree-v2.py · node tests/casual-tree-v2.cjs   # 검사기·거르기 모듈이 규칙마다 거는지
node tests/casual-plan.cjs              # 일상컷 묶음 계획기 — 카드 × 사는 세계 × 씨앗이 여덟 장(2026-11-30 — 장면 여섯 + 자유 설계 7 · 8 · 인물 사건 한 장, 옛 일곱 장 통과) · 자유 설계 칸 둘(옷 자유 · 갈래 자유) · 옛 여섯 장 + 일곱째 · 정해 둔 세 갈래(노출 · 나라 안 · 게임 코스프레 — 옛 묶음은 상황 노출) · 코스프레 고르기(1회차 assigned — 계획기가 캐릭터를 정한다 · 여자 무게 · 예약도 쓴 것 · 2회차 again · 재단 겹침 없음 · 다 찬 게임 빠짐 · 세 공방 기록 + 예약 · 옛 pick 칸 · --check · --recosplay) · 옷 색 · 데니어 · 상황 · 짧은 일상컷 · 묶음 규칙 · 네 시대 · 기록 꼴, 있는 컷 위에 모자란 만큼
node tests/prompt-temper.cjs            # 기질(2026-12-03) — 표 열쇠가 원소 트리에 · 고르기 · 일상 반응이 손 · 시선 · 표정 줄을 대신 · 자유 설계 칸 Temperament · 세계컷 Pose · 턱 말 · 기질 없으면 글자 그대로 · 낱말 상한
node tests/casual-cosplay.cjs           # 일상컷 코스프레(2026-12-01) — 재단 스물넷 · 트리 옷(덮는 재단 성인 판 gc_<재단>_adult) · 게임 / 애니 · 만화 번갈아(세계끼리 · 쓴 기록 · 반반) · 재단 무게(성인 덮는 것 넷에 하나 · 원작 그대로 먼저) · 수위 낮춤(덮는 재단 · 상황 · 도발 · 핀업 없음 · modest 글) · en_adult · 성인 상황 노출 · 상징 소품 줄 · 작품 지시문 · 수영복 버전 물가 · 옛 칸
node tests/casual-events.cjs            # 일상컷 사건(2026-11-29 — 포켓몬공방에서) — 표(사건 · 종류 · 틀 · 나라 갈래 · 지금 기계는 나라 안 없음) · 계획기(장면 컷 사건 · 자유 설계 칸 종류 — 2026-12-03 부터 한 칸, 검사가 두 칸을 잡는다 · 자주 쓴 것 줄 · 넓은 컷 · 종류 안 겹침 · 40 ~ 60 %) · check · --check · 지시문 세 판 · 사건 없는 컷은 그대로 · 도감 풀이 · 인물 사건(2026-11-30 — 걸쇠 원소 · 상태 · 합성 · 가문 · 주민 물건, 맞는 카드에만 · 묶음에 한 장까지 · 제 사건 먼저 · 다른 세계 묶음과 계열 안 겹침 — 2026-12-03 나라 갈래 사건 여섯 · 자석은 철 · 코발트 · 니켈만) · 인물 사건 필수 · 여덟 장(2026-11-30 6절 — 새 계획 딱 한 장 · 없는 여덟 장을 잡음 · 옛 일곱 장 통과 · 다시 짠 칸 · 걸쇠 없는 카드는 멈춤) · 개인 사건(2026-11-30 — 원소마다 원소 열쇠 사건 셋 이상 · 카드마다 그 원소 · 주민 물건 사건 셋 이상 · 걸쇠 하나 · 글 안 겹침 · 종류 퍼짐 · 그 사람 몫 걸쇠 evOwn — 개인 사건 반 넘게) · 거리 섞기 · 코스프레 컷 사건 · 상황 컷 순간(2026-11-30 7절 — frames 30 ~ 50 % · 가까운 사건 한 장 · 섞임 · 코스프레 줄 그대로 · not_cosplay · not_situ · 가까운 ACTION · 자유 설계 칸 거리 줄 · 낱말 상한 · 옛 묶음 통과) · 사건 표정 · 옷 활동 사건(2026-12-01 — 글에 크게 웃음 · 비명 · 눈 질끈 없음 · laughing 없음 · 옷 사건이 되는 사건 컷의 셋에 하나 넘게 옷 사건)
node tests/casual-expand.cjs            # 일상컷 확장(2026-11-29 「1~5 다 해줘」 — 네 공방 같은 검사) — 사건 종류 15 · 공통 사건 52 · 틀 20 · 옷 특징 조건 · 새 갈래 여섯 · 얇은 갈래 +5 · 소재 +5 · 핏 +3 · 무늬 축 · 옷 색 열둘
node tests/casual-shade.cjs             # 일상컷 옷 색 shade(2026-11-16) — 갈래 안 구체 색 · 덜 쓴 것 먼저 · 머리색 갈래 피함 · 묶음 안 겹침 없음 · 지시문에 such as 없음 · shade 없는 옛 장면은 카드 | 세계 | 번호로 결정적 · 쓴 수 읽기 · 지시문 묶음
node tests/casual-index.cjs             # 일상컷 색인(2026-11-17) — 꼴 · 우리 값 한글 · 곁가지 기록 합치기 · 계획 파일의 필수 표시 · 코스프레 by(planner · gpt) · 캐릭터 한글 · 자유 설계 Outfit 줄 · 같으면 안 씀
node tests/image-claim.cjs              # 이미지 작업 잠금 — bare 저장소로 잡기 · 겹침 · 몫 없음(원소) · push 경합 되돌림
node tests/words.cjs                    # 낱말 표
node tests/patch.cjs                    # 패치 기록 모양
python3 tests/register-images.py        # 그림 등록 — 이름 꼴·자리·등록한 날·틀린 이름은 저장 안 함
python3 tests/make-thumbs.py            # 썸네일 도구
node tests/img-shards.cjs               # 그림 주소·등록기·워크플로·.gitignore 가 같은 저장소 차례
python3 tools/world-map.py check        # 월드맵 배치표(2026-11-24) — 나라 118 한 번씩 · 지역 · 이웃 · 동맹 · 지도 자리
node tests/world-map.cjs                # 배치표 검사기가 규칙마다 거는지
node tests/vista-todo.cjs               # 전경 빈 자리(2026-11-30) — 옛 판에 있으면 찬 자리 · 빈 자리는 새 판 이름 · 찬 자리 지시문 멈춤 · 세계컷 빈 자리에 전경 없음
node tests/prompt-vista.cjs             # 전경 지시문(2026-11-24) — 나라 × 세계 × 화풍, 사람 · 그녀 · 글자 없음 · Avoid · 400 낱말 · 파일 이름 · 철 그린 글 = 조립기
node tests/prompt-snapshot.cjs          # 1안 대조 도구(2026-11-30, tools/prompt-snapshot.cjs) — 두 번 찍으면 같다 · 사본에서 값 하나 → 그 카드만 · --expect-none · 거르기(30초쯤)
node tests/guard.cjs                    # GPT 막기(2026-11-30) — 칸 가르기(실제 파일) · 임시 저장소: 지키는 칸만 되돌림(CASUAL 은 그대로 · VOCAB_EN 만) · Claude · [allow-text] · 봇 · 뒤 커밋 몫 · 엉킴 · 두 번 안 건드림 · 로컬 검사 · 워크플로 꼴

# 브라우저 — ESM_DIR 에 preact 가 든 node_modules, CHROMIUM_PATH 에 브라우저
CHROMIUM_PATH=<chrome> node tests/prompt-pack-screen.cjs   # 지시문 묶음(tools/prompt-pack.cjs)의 기록을 생성기에 넣으면 같은 지시문 · 같은 번호 · 틀린 설정은 안 씀
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/screen.cjs   # 화풍 비교·생성기 — 폰·PC, 세계 그림·일상컷 버전2 한 칸씩·자세 추천·해방·랜덤·다시, 폰 레일·막대·시트, 콘솔 오류 없음
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/dex-holo.cjs   # 한 장 홀로 효과(lib/holo.js · PixiJS — ESM_DIR 에 pixi.js@8.19.0 사본도) — 그림에 맞음 · 넘기기 단추 위 · 끄기 기억 · 움직임 줄이기
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/dex-turn.cjs   # 한 장 넘기기 전환 — 옛 그림 자리의 사본 · 넘긴 쪽에서 들어옴 · 끝나면 정리 · 움직임 줄이기면 바로
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/alchemy.cjs    # 원소 합성(alchemy.html · lib/alchemy.js · Phaser — ESM_DIR 에 phaser@4.2.1 사본도) — 조합표 · 나눈 물질 · 한 원소 · 비활성 · 셋까지 · 힌트 · 폰 · PC · 카드 열림 · 수집첩 · 남음
# 원소 공방(index.html) — 한 줄에 하나, 바꾼 층의 것만. 마지막 줄이 PASS
node tests/walk-core.cjs                # 주소 · 층 · 부모/조상 · 검증 · 기억값 · 옛 주소 · 나라 차례 · 입자 종류/수(브라우저 없음)
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/walk-shell.cjs     # 한 화면 · 탭 줄 없음 · 깊은 주소 뒤로 가기 한 층씩 · 낡은 열쇠
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/walk-tools.cjs     # 도구 상자 · 도구 화면의 가는 막대 · 움직임 설정
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/walk-table.cjs     # 주기율표 · 나라 카드 · 효과 ④ · 옛 hall.html
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/walk-orbit.cjs     # 궤도 · 점선 고리 · 앞뒤 나라 · 효과 ①
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/walk-particles.cjs # 효과 ② 궤도 입자(PixiJS) · 멈춤 · 끄기 · WebGL 없음
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/walk-list.cjs      # 목록(옛 도감) · 한 장 · 즐겨찾기 · 옛 dex.html
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/walk-family.cjs    # 가문 · 효과 ⑤
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/walk-card.cjs      # 한 장(글 판 · 세계 넘기기) · 옛 gallery.html
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/walk-world.cjs     # 효과 ③ 세계 바꾸기 전환
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/vista-screen.cjs    # 나라 층 전경 무대(2026-11-24) — 배경 · 카드 띠 · 흐름 · 구경 · 머리 한 줄 · 폴드 · PC · 전경 없는 나라 그대로
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/map-screen.cjs      # 지도 층(2026-11-24) — 깊은 주소 · 대륙 · 지역 · 나라 고리(겹침 · 켜짐/안개 · 동맹 선) · 뒤로 · 나라로 · 하늘 판 · 손 · 움직임 줄이기 · 세계별 지도 · 자리 없는 세계 준비 중 · 넘침 · 휴대폰 배율 · 가장자리 표 · 지나온 길 · 전경 미리 받기 · 동맹 선 · 확대 한도 · 판 닫기
ESM_DIR=<node_modules> CHROMIUM_PATH=<chrome> node tests/splash-screen.cjs   # 들어갈 때 로딩 화면(lib/splash.js · PixiJS — 도시 공방과 같은 파일) — 처음 한 번 · 2초 안에 걷힘 · 건너뛰기 · 움직임 줄이기 · 전경 없음 · 목록 · PixiJS 막힘 · 느린 그림 · 깊은 주소
```

### 목록(옛 도감)과 즐겨찾기(2026-10-31 · 2026-11-12 원소 공방 안으로)

목록(`index.html?n=<나라>&mode=list`, `lib/walk-list.js` — 옛 `dex.html` 몸통)은 조작 줄 두 줄(화풍 / 보기: 세계 그림·일상컷·전부, 세계는 위 막대의 고르개 — 목록에서만 「전부」, 즐겨찾기 수는 도구 상자) 아래 카드마다 세계 그림 셋만 펴고, 일상컷은 접은 단추로 연다. 화풍은 판 맨 앞 고르개(2026-11-04 — 사용자 「화풍키를 둬서 도감에 화풍선택 셀렉트 박스를 넣자. 기존 원소공방 이미지들은 거기서 셀렉트하면 보이는걸로」)로 하나만 보인다 — 처음은 기본 화풍, 옛 그림은 그 화풍을 고르면 보이고, 고른 화풍에 그림이 없으면 빈 칸(다른 화풍으로 메우지 않는다 · 생성기 링크는 기본 화풍일 때만). 주소 `st=`(기본이면 뺀다), 이 기기에도(`element_dex_v1`) — `st` 를 바꾸는 것은 이 고르개뿐이다(한 장은 그 그림이 든 화풍으로 넘기고 보이되 `st` 를 쓰지 않는다 — 2026-11-12 최종 검토 A2). 즐겨찾기 link 는 `&st=` 를 실어 와 그 그림이 든 화풍으로 고르개를 옮긴다. 한 장(`&card=&pic=` 층)은 그 카드 그림을 차례로 넘기고(← → · 밀기 · Esc) 하트로 공방 모음 즐겨찾기에 담는다 —
`lib/favorites.js`(공방 모음 `favorites.js` 와 글자 하나 다르지 않게, `node tests/favorites.cjs`), 공방 열쇠 `a: element`, link 는 `/element-atelier/index.html?n=&mode=list&card=&pic=`(그 그림을 한 장으로 연다 — 화풍이 기본이 아니면 `&st=`). 옛 `dex.html?nation=&card=&pic=` link 는 `dex.html` 이 새 주소로 넘겨 그대로 산다. 공방 모음 `favorites.html` 이 「원소의 섬」 칩으로 모아 보인다.
