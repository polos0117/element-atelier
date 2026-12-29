#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""원소 설계표 검사. game-atelier 의 tools/game-design.py 의 자리에 해당한다 — 세 층 구조에 맞춰 새로 썼다.

    python3 tools/element-design.py check     # 빈칸·열쇠 꼴·세계·가문의 원소·겹치는 가문·사실 칸
    python3 tools/element-design.py rehair    # 기본 화풍 세계 그림이 없는 세계의 머리를 마흔일곱 가지에서 고르게 다시 고른다(2026-11-16)
    python3 tools/element-design.py reface    # 외형 문구 늘리기(2026-11-29, core v9) — 그림이 하나도 없는 카드만: 비슷한 옛 값을 새 값으로 다듬고 광대 · 눈 간격 · 눈매 디테일을 더한다(한 번만)
    python3 tools/element-design.py alt       # 우리 2안(2026-11-29) — 기본 화풍(새 판)에 그림이 없는 카드에 look.alt 를 짓는다(이미 있으면 건너뛴다, 1안은 안 건드린다 — 옛 판에 그림이 있는 카드는 2안에만 가르마 · 길이)
    python3 tools/element-design.py alt <카드> …   # 새 판에 그린 카드라도 이름을 준 카드에 2안을 더한다(다시 그릴 때 — 사용자가 시킬 때만)
    python3 tools/element-design.py alt --redo   # 2안 다시(2026-11-29 세계컷 확장 — 넓힌 머리 · 체형 · 실루엣 목록으로) — 새 판에 그림 없는 카드 전부, 1안 · 고른 안(look.pick)은 그대로
    python3 tools/element-design.py outfitdetail [<카드> …] [--only2]   # 의상 디테일(2026-11-29) — 그림 없는 카드 1안 · 새 판에 그림 없는 카드 2안에 몸 부위 디테일 둘(이름을 주면 그 카드, --only2 면 2안만)
    python3 tools/element-design.py pick <카드> <세계> <1|2>   # 그 세계에서 고른 안을 적는다(2 → look.pick.<세계> = 2, 1 → 지운다)
    python3 tools/element-design.py pick --records <그림 저장소 records>   # 기본 화풍 세계 그림 기록의 generation.design(ours2 · ours1 …)으로 look.pick 을 맞춘다(그림 등록 워크플로)
    python3 tools/element-design.py hairdetail   # 가르마 · 머리 길이(2026-11-29, core v10) — 그림이 하나도 없는 카드의 1안 · 2안에 채운다(한 번만 — look.hairdetail)
    python3 tools/element-design.py hairdetail --only2   # 2안이 있고 기본 화풍(새 판)에 그림이 없는 카드 전부의 2안에만 다시 채운다(1안은 그대로)
    python3 tools/element-design.py hairdetail <카드> … [--only2]   # 그린 카드라도 이름을 준 카드에(사용자가 시킬 때만) — --only2 면 2안에만(1안 지시문은 기록 그대로)
    python3 tools/element-design.py eyes [--dry]   # 눈 색 노란 계열 줄이기(2026-12-02) — 그림 없는 1안 · 새 판에 그림 없는 2안의 노란 계열 눈 색(EYE_YELLOW)을 다시 고른다(색이 정체인 나라 EYE_YELLOW_NATIONS 는 그대로)
    python3 tools/element-design.py eyes --unlock-drawn [--dry]   # 그린 카드 1안의 눈 색 칸만 잠금을 풀어 같이 고른다(사용자 2026-12-02 「응 그 칸만 풀어서 바꿔줘」 — 1안 다른 칸은 그대로)
    python3 tools/element-design.py silalt [--dry]   # 2안 실루엣만 다시(2026-12-07 세계컷 확장 둘째 — 새 실루엣 서른여섯이 들어가게) — 새 판에 그림 없는 카드의 2안 sil 을 묶음 안에서 덜 쓴 것부터, 부딪치는 2안 의상 디테일만 다시. 1안 · 얼굴 · 머리는 그대로
    python3 tools/element-design.py palette [--redo | --fix] [--dry] [<카드> …]   # 2안 색 구성(2026-12-07 「1,2 안의 색상 구성을 다르게 … 삼국공방처럼」 → 「같은 계열 안에서 바꾸기」) — 2안 세계마다 주색 · 명도 · 금속 · 덧색(look.alt.worlds.<세계>.palette), 그 세계에서 2안 그림을 고른 자리(look.pick = 2)는 건너뛴다. alt 뒤에 다시. --fix 는 규칙에 걸린 자리만 다시(2026-12-07 주색 · 명도 규칙)
    python3 tools/element-design.py chest [--redo] [--dry]   # 가슴 재단(2026-12-09 「언더붑이나 사이드붑의상도 있음 좋겠는데」 → 「모든 공방」) — 그림 없는 1안(drawn_any 아님) · 새 판에 그림 없는 2안(drawn_new 아님)의 사는 세계마다 chest(cleavage · underboob · sideboob)를 다섯에 하나 · 하나 · 셋 꼴로(가장 덜 쓴 것 — 몫 나누기, 같은 세계 1안 · 2안이 같은 언더붑 · 사이드붑은 안 됨). 적힌 자리는 그대로, --redo 면 그 자리들을 지우고 다시
    python3 tools/element-design.py soften [--dry] [<카드> …]   # 세계컷 설계 다듬기(2026-12-10 「1,2,3,4,5 해줘. 1안도 바꿔줘. 앞으로 그릴 가문,주민에도 적용해주고」) — 기본 화풍 판에 그림 없는 카드의 1안 · 2안: 센 얼굴 낱말 한 안 하나 · 한 안은 0, 덜 뽑힌 인상 · 표정 · 딱딱한 체형 없이, 볼 채움, 애교살 한 안. 새 카드는 alt 뒤에 이것. check 가 같은 규칙(soften_errors)
    python3 tools/element-design.py ages [--dry]   # 나이 재분배(2026-12-06 — 열아홉 · 동안 · 20대 초 · 중 · 후반 20/20/25/20/15 %, 층마다, 그린 카드도, 30대 후반은 그대로 · 차례 보존 · 다시 돌리면 0)

규칙(docs/ELEMENT_CONCEPT.md):
- 나라 열쇠는 elements 의 key(기호 소문자)와 같다. 가문·주민 열쇠는 소문자·숫자만(하이픈·밑줄 없음 — 카드 열쇠를 하이픈으로 잇는다).
- 나라는 persona · traits.ko(둘 이상) · traits.en · palette.en · worlds 셋(fantasy·steampunk·mecha — 각 en, mecha 는 design 도).
- 가문은 ko·en·persona·traits.en·elements(나라 자신을 포함, 전부 아는 원소)·citizens(비어 있어도 된다).
- 주민은 ko·en·object.en·worlds(비지 않고 전부 아는 세계). notes 의 세계도 아는 세계.
- 나라는 worlds.<세계>.scenes(그 세계 안 장소 변주 둘 이상 — key·ko·en) 과 hold.en(일상컷에서 손에 드는 그 원소의 물건). 가문은 hold.en, scenes 는 세계 글을 덮어썼을 때만.
- 나라는 look(face 여섯: face_shape·eyes·brows·nose·lips·eye_color + silhouette 셋: body·hair·hair_color, 값은 lib/look-spec.js VOCAB_EN 의 열쇠 — 어휘 대조는 tests/prompt-element.cjs).
  가문주·주민은 근본을 따라가지 않고 그 물질·물건에서 떠오르는 외형을 다 적는다(2026-11-01) — face 의 brows·nose·lips, silhouette 의 body·hair_color
  (가문주는 eye_color 도, 주민 눈 색은 가문 핏줄), worlds 에 사는 세계마다 hair·face_shape·eyes(세계끼리 서로 다르게). 팔레트 색이 머리·눈 색이 된다(2026-10-30).
- 얼굴 설계(2026-11-01, 근본 · 가문주 · 주민 모두): face 에 age·impression·skin_tone·eye_size·eye_tilt·mark·expr, 사는 세계마다 silhouette.bangs. 물려받지 않는다.
- 성질·세계 문장에 한국어가 섞이지 않는다(en 칸). 시각 언어 한 줄이 비어 있으면 그림이 흔들린다 — en 칸은 40자 이상.
- 구조판 손글 칸(2026-11-04, 화풍 semireal) — 나라 · 가문 · 주민의 struct.<사는 세계>."2"·"3"·"4"(세계 그림 2~4절) · "c2"(일상컷 2절)에 칸 이름 → 글.
  칸 이름은 lib/prompt-spec.js 의 STRUCT 와 같다(여기 STRUCT_FIELDS — tests/prompt-element.cjs 가 둘을 견준다). 빈 글 · 모르는 칸 · 모르는 절 · 안 사는 세계는 오류.
- 가르마 · 머리 길이(2026-11-29, core v10) — silhouette(세계마다)의 parting · hair_length. 길이는 헤어스타일 글에 길이가 없는 스타일에만(LENGTH_FOR),
  가르마는 앞머리가 가르마를 드러낼 때만(PARTING_BANGS · PARTING_HAIR). 둘 다 그 사람 것만(물려받지 않는다). 2안도 같은 규칙(1안과 달라야 하는 칸은 아니다).
- 우리 2안(2026-11-29) — look.alt(1안과 다른 값만, 꼴은 look 과 같고 세계 실루엣은 alt.worlds.<세계>.sil — 빈 글은 「2안엔 없음」) · look.pick({세계: 2}).
  2안은 사는 세계마다 1안과 얼굴 칸 · 헤어스타일 · 앞머리 · 머리색 · 체형 · 의상 실루엣이 다 다르다(광대 · 눈 간격 · 눈매 디테일은 1안에 있을 때만). 나이 · 표정은 같아도 된다.
- 2안 색 구성(2026-12-07) — look.alt.worlds.<세계>.palette = {lead, shade, metal, accent}(lib/prompt-spec.js PALETTE_ALT, 조립 lib/prompt-element.js paletteText). 주색 · 덧색은 그 카드 팔레트 글의 색(가문주 · 주민은 가문 팔레트, 덧색은 나라 팔레트 색 먼저),
  주색은 1안 첫 색이 아니고 덧색은 1안 덧색이 아니며, 금속은 1안 팔레트에 없는 같은 계열(차가운 · 따뜻한) — 세 칸 모두 1안과 다르다. 명도는 주색의 밝기 갈래에 맞게. 맞는지는 paletteAltErrors(조립기와 같은 낱말 나누기).
- 의상 디테일(2026-11-29) — look.worlds.<세계>.outfit_detail(1안) · look.alt.worlds.<세계>.outfit_detail(2안) = ['<부위>.<열쇠>' 둘], 표는 lib/prompt-spec.js OUTFIT_DETAILS.
  다른 부위 둘, 그 세계 실루엣과 부딪치지 않게(not · partNot), 주민은 마감 부위만(물건이 의상을 이끈다), 2안은 1안 디테일과 하나도 겹치지 않게. 그 사람 것만.
- 가슴 재단(2026-12-09) — look.worlds.<세계>.chest(1안) · look.alt.worlds.<세계>.chest(2안) = cleavage · underboob · sideboob(비면 cleavage). 글은 lib/prompt-spec.js CHEST,
  조립은 lib/prompt-element.js chestCut(노출 글의 「(natural )cleavage」 마디를 바꾼다 — 바뀌었는지는 tests/prompt-element.cjs). 같은 세계 1안 · 2안이 같은 언더붑 · 사이드붑은 오류. 그 사람 것만.
- 가문이 여러 나라에 걸치면(elements 둘 이상) 그 나라들 모두에 같은 열쇠의 가문이 있어야 하는 것은 아니다 — 있으면 도감이 잇는다. 다만 elements 에 적힌 원소는 전부 있어야 한다.
"""
import re
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import roster  # noqa: E402

KEY = re.compile(r"^[a-z0-9]+$")
LOOK = {"face": ("face_shape", "eyes", "brows", "nose", "lips", "eye_color"), "silhouette": ("body", "hair", "hair_color")}
# 얼굴 설계 칸(2026-11-01 — 얼굴 느낌이 비슷하게 나왔다) — 있으면 본다. 값 대조는 tests/prompt-element.cjs(lib/prompt-spec.js FACE_DESIGN)
# 구조판 칸 이름 — lib/prompt-spec.js STRUCT 의 s2 · s3 · s4(체형 머리 줄은 값이 없다). 일상컷 2절(c2)은 2절 칸
STRUCT_FIELDS = {
    "2": ("캐릭터/콘셉트", "성별·나이대", "얼굴 크기", "얼굴형", "이목구비 배치", "눈 형태", "눈색", "동공", "코", "입술", "피부색", "머리색", "헤어스타일",
          "전체 골격·비례", "목·어깨", "가슴", "허리", "골반·엉덩이", "허벅지", "팔·종아리", "전체 실루엣"),
    "3": ("철학", "주요 색상", "주요 소재", "상의", "하의", "신발", "액세서리", "장비·소품", "부가 요소"),
    "4": ("액션", "손동작", "표정", "시선", "머리카락·의상 움직임", "구도", "카메라", "광원", "장면 팔레트", "배경", "환경 효과"),
}
STRUCT_FIELDS["c2"] = STRUCT_FIELDS["2"]


def check_struct(where, st, lives, errs):
    """구조판 손글 칸 — {세계: {절: {칸: 글}}}. 없으면 그만."""
    if st is None:
        return
    if not isinstance(st, dict):
        errs.append(where + " struct 는 {세계: {절: {칸: 글}}}"); return
    for w, secs in st.items():
        if w not in lives:
            errs.append("%s struct 의 %r 는 사는 세계가 아니다" % (where, w)); continue
        if not isinstance(secs, dict):
            errs.append("%s struct.%s 는 {절: {칸: 글}}" % (where, w)); continue
        for s, rows in secs.items():
            if s not in STRUCT_FIELDS:
                errs.append("%s struct.%s 의 %r 는 모르는 절(2 · 3 · 4 · c2)" % (where, w, s)); continue
            if not isinstance(rows, dict):
                errs.append("%s struct.%s.%s 는 {칸: 글}" % (where, w, s)); continue
            for k, v in rows.items():
                if k not in STRUCT_FIELDS[s]:
                    errs.append("%s struct.%s.%s 의 %r 는 모르는 칸" % (where, w, s, k))
                elif not isinstance(v, str) or not v.strip():
                    errs.append("%s struct.%s.%s.%s 가 비었다" % (where, w, s, k))
                elif "[" in v or "]" in v:
                    errs.append("%s struct.%s.%s.%s 에 [ ] 를 넣지 않는다(칸 괄호는 조립부가 친다)" % (where, w, s, k))


# 위로 올려 묶는 머리 — 스팀펑크엔 두지 않는다(2026-11-16 삼국지에서 옮긴 올림머리 일곱도. lib/prompt-element.js UPDO 와 같다)
UPDO = ("updo_bun", "double_buns", "chignon", "messy_bun", "topknot_tails", "twin_loops", "cloud_updo", "tilted_bun", "bun_tails")   # bun_tails(2026-11-29 core v11 — 머리 위 두 번)도 올림머리
FACE_DESIGN = {"face": ("age", "impression", "skin_tone", "eye_size", "eye_tilt", "mark", "expr"), "silhouette": ("bangs", "parting", "hair_length")}   # 가르마 · 머리 길이(2026-11-29 core v10) — 있을 때만, check_hair_detail
# 광대 · 눈 간격 · 눈매 디테일(2026-11-29 core v9 — 사용자 「보조개는 없는게 낫겠어. 나머지는 넣어줘.」) — 있으면 본다, 비어도 된다(그린 카드는 비어 있다). 광대는 세계마다(얼굴형 따라)
FACE_OPT = ("cheeks", "eye_spacing", "eye_detail")


def check_scenes(where, scenes, need, errs):
    """세계 안 장소 변주 — 나라는 둘 이상(need), 가문은 있으면 본다. key 는 소문자 열쇠, ko 와 en(12자 이상)"""
    if scenes is None:
        if need:
            errs.append(where + " scenes 가 없다")
        return
    if not isinstance(scenes, list) or (need and len(scenes) < 2):
        errs.append(where + " scenes 는 둘 이상의 목록"); return
    seen = set()
    for r in scenes:
        k = (r or {}).get("key")
        if not k or not KEY.match(k):
            errs.append(where + " scenes 열쇠는 소문자·숫자만 — %r" % k)
        if k in seen:
            errs.append(where + " scenes 열쇠 %r 가 두 번" % k)
        seen.add(k)
        if not (r.get("ko") or "").strip():
            errs.append(where + " scenes.%s ko 가 비었다" % k)
        en_ = (r.get("en") or "").strip()
        if len(en_) < 12 or re.search(r"[가-힣]", en_):
            errs.append(where + " scenes.%s en 이 짧거나 한국어" % k)


def check_look(where, look, full, errs):
    """나라는 아홉 칸이 다 차야 하고(full), 가문은 아는 칸만 덮어쓴다. 값은 소문자 열쇠(어휘 대조는 node 검사)."""
    if not isinstance(look, dict):
        errs.append(where + " look 이 없다" if full else where + " look 은 dict"); return
    for grp, keys in LOOK.items():
        box = look.get(grp)
        if box is None:
            if full:
                errs.append("%s look.%s 가 없다" % (where, grp))
            continue
        for k, v in box.items():
            if k not in keys and k not in FACE_DESIGN[grp] and not (grp == "face" and k in FACE_OPT):
                errs.append("%s look.%s 의 %r 는 모르는 칸" % (where, grp, k))
            elif not isinstance(v, str) or not KEY.match(v.replace("_", "")):
                errs.append("%s look.%s.%s 값은 소문자 열쇠 — %r" % (where, grp, k, v))
        if full:
            for k in keys:
                if not box.get(k):
                    errs.append("%s look.%s.%s 가 비었다" % (where, grp, k))
    for k in look:
        if k not in ("face", "silhouette", "why", "worlds", "reface", "alt", "pick", "hairdetail", "outfit_detail", "outfitdetail", "chest", "chestcut"):   # chest — 그 세계 가슴 재단 · chestcut — 채운 날(2026-12-09, check_chest)   # outfit_detail — 그 세계 의상 디테일 둘 · outfitdetail — 채운 날(2026-11-29, check_outfit_detail) · hairdetail — 가르마 · 머리 길이를 채운 날(2026-11-29) · reface — 외형 문구 늘리기를 한 날(2026-11-29) · alt · pick — 우리 2안(2026-11-29, check_alt)
            errs.append("%s look 의 %r 는 모르는 칸" % (where, k))
    # 세계마다 다른 사람(2026-10-30) — 나라는 세 세계 다, 머리·얼굴형·눈이 차고 세 세계가 서로 다르다. 가문은 있으면 본다
    ws = look.get("worlds")
    if ws is None:
        if full:
            errs.append(where + " look.worlds 가 없다(세계마다 머리·얼굴형·눈)")
        return
    for w, sub in ws.items():
        if w not in ("fantasy", "steampunk", "mecha"):
            errs.append("%s look.worlds 의 %r 는 아는 세계가 아니다" % (where, w)); continue
        check_look(where + " look.worlds." + w, sub, False, errs)
        if full and not ((sub.get("silhouette") or {}).get("hair") and (sub.get("face") or {}).get("face_shape") and (sub.get("face") or {}).get("eyes")):
            errs.append("%s look.worlds.%s 에 머리·얼굴형·눈이 다 있어야 한다" % (where, w))
    if full:
        sig = [((ws.get(w) or {}).get("silhouette") or {}).get("hair", "") + "/" + ((ws.get(w) or {}).get("face") or {}).get("face_shape", "") + "/" + ((ws.get(w) or {}).get("face") or {}).get("eyes", "") for w in ("fantasy", "steampunk", "mecha")]
        if len(set(sig)) < 3:
            errs.append(where + " look.worlds — 두 세계가 같은 사람(머리·얼굴형·눈): %s" % sig)


NO_LAUGH_EXPR = ("laughing", "laughing_open")
NO_LAUGH_LIPS = ("wide_smile",)
# 어두운 피부엔 도톰한 입술 · 붉은 립 없음(2026-12-07 사용자 「어두운톤 계열 피부일때는 도톰한입술과 붉은 립스틱 느낌은 안하는게 좋을거 같아 … 다른 곳도 마찬가지」) — 네 공방 같은 규칙
DARK_SKIN = ("bronze", "deep_brown")
DARK_NO_LIPS = ("full_wide", "heart_full", "plush_pout", "m_lip")
DARK_NO_MARK = ("red_lip", "dark_lip")


def dark_lip_errs(face):
    if (face or {}).get("skin_tone") not in DARK_SKIN: return []
    return (["도톰한 입술(%s)" % face["lips"]] if face.get("lips") in DARK_NO_LIPS else []) + (["붉은 립(%s)" % face["mark"]] if face.get("mark") in DARK_NO_MARK else [])


def check_face_design(where, look, lived, errs):
    """얼굴 설계 칸이 다 찼는지(2026-11-01 — 얼굴 느낌이 비슷하게 나왔다): 나이감 · 인상 · 피부 · 눈 크기 · 눈꼬리 · 표식 · 표정, 사는 세계마다 앞머리"""
    if not isinstance(look, dict):
        return
    for k in FACE_DESIGN["face"]:
        if not (look.get("face") or {}).get(k):
            errs.append("%s look.face.%s 가 비었다(얼굴 설계)" % (where, k))
    face = look.get("face") or {}
    if face.get("expr") in NO_LAUGH_EXPR:   # 2026-11-18 사용자 「원소 세계컷 설계에 러더포듐같이 웃는 표정 좀 없애줘」 — 세계컷 설계엔 크게 웃는 표정 · 웃는 입을 두지 않는다(일상컷 표정은 따로)
        errs.append("%s look.face.expr 이 크게 웃는 표정(%s)이다 — 세계컷 설계엔 두지 않는다" % (where, face.get("expr")))
    if face.get("lips") in NO_LAUGH_LIPS:
        errs.append("%s look.face.lips 가 웃는 입(%s)이다 — 세계컷 설계엔 두지 않는다" % (where, face.get("lips")))
    for e in dark_lip_errs(face):
        errs.append("%s 1안 어두운 피부(%s)에 %s — 보통 · 얇은 입술, 누드 · 연한 입술로" % (where, face.get("skin_tone"), e))
    for w in lived:
        if not (((look.get("worlds") or {}).get(w) or {}).get("silhouette") or {}).get("bangs"):
            errs.append("%s look.worlds.%s.silhouette.bangs 가 비었다(앞머리)" % (where, w))


def check_designed(where, look, lived, eye, errs):
    """가문주·주민 외형 — 근본을 따라가지 않고 제 물질·물건에서 다 적는다(사용자 2026-11-01). lived 는 사는 세계, eye 는 눈 색까지 적어야 하는지(가문주)"""
    if not isinstance(look, dict):
        errs.append(where + " look 이 없다(제 물질·물건에서 떠오르는 외형)"); return
    check_look(where, look, False, errs)
    check_face_design(where, look, lived, errs)
    need = {"face": ["brows", "nose", "lips"] + (["eye_color"] if eye else []), "silhouette": ["body", "hair_color"]}
    for grp, keys in need.items():
        for k in keys:
            if not (look.get(grp) or {}).get(k):
                errs.append("%s look.%s.%s 가 비었다" % (where, grp, k))
    ws = look.get("worlds") or {}
    sig = []
    for w in lived:
        sub = ws.get(w) or {}
        hair, fs, ey = (sub.get("silhouette") or {}).get("hair"), (sub.get("face") or {}).get("face_shape"), (sub.get("face") or {}).get("eyes")
        if not (hair and fs and ey):
            errs.append("%s look.worlds.%s 에 머리·얼굴형·눈이 다 있어야 한다" % (where, w))
        if w == "steampunk" and hair in UPDO:
            errs.append(where + " look.worlds.steampunk 는 올림머리로 두지 않는다(사용자 2026-10-31 「스팀펑크 쪽은 위로 묶은 머리가 너무 많아」) — %s" % hair)
        sig.append("%s/%s/%s" % (hair, fs, ey))
    if len(set(sig)) < len(sig):
        errs.append(where + " look.worlds — 두 세계가 같은 사람(머리·얼굴형·눈): %s" % sig)
    for w in ws:
        if w not in lived:
            errs.append("%s look.worlds 의 %r 는 사는 세계가 아니다" % (where, w))


def check(doc):
    errs, warns = [], []
    v = doc.get("vocab") or {}
    worlds = v.get("worlds") or []
    if worlds != ["fantasy", "steampunk", "mecha"]:
        errs.append("vocab.worlds 는 fantasy·steampunk·mecha 셋 — %r" % (worlds,))
    els = {e["key"]: e for e in doc.get("elements") or []}
    if len(els) != 118:
        errs.append("elements 가 118 이 아니다: %d" % len(els))
    nums = sorted(e["number"] for e in els.values())
    if nums != list(range(1, 119)):
        errs.append("원소 번호가 1~118 이 아니다")
    for e in els.values():
        for k in ("symbol", "ko", "en", "category", "period", "state"):
            if e.get(k) in (None, ""):
                errs.append("원소 %s 의 %s 가 비었다" % (e["key"], k))
        if e["key"] != e["symbol"].lower():
            errs.append("원소 %s 의 key 는 기호 소문자" % e["symbol"])

    def en(where, s, least=40):
        s = (s or "").strip()
        if len(s) < least:
            errs.append("%s — 영어 문장이 짧다(%d자)" % (where, len(s)))
        if re.search(r"[가-힣]", s):
            errs.append("%s — 영어 칸에 한국어" % where)

    seen_nation = set()
    for n in doc.get("nations") or []:
        k = n.get("key")
        if k not in els:
            errs.append("나라 %r 는 아는 원소가 아니다" % k); continue
        if k in seen_nation:
            errs.append("나라 %s 가 두 번" % k)
        seen_nation.add(k)
        here = "나라 " + k
        if not (n.get("persona") or "").strip():
            errs.append(here + " persona 가 비었다")
        tr = n.get("traits") or {}
        if len(tr.get("ko") or []) < 2:
            errs.append(here + " traits.ko 는 둘 이상")
        en(here + " traits.en", tr.get("en"))
        en(here + " palette.en", (n.get("palette") or {}).get("en"), 10)
        check_look(here, n.get("look"), True, errs)
        check_face_design(here, n.get("look"), ("fantasy", "steampunk", "mecha"), errs)
        check_alt(here, n.get("look"), list(WORLDS), [n.get("look")], n.get("sil") or {}, errs)
        check_hair_detail(here, n.get("look"), list(WORLDS), [n.get("look")], errs)
        check_outfit_detail(here, n.get("look"), list(WORLDS), False, n.get("sil") or {}, errs)
        check_chest(here, n.get("look"), list(WORLDS), errs)
        ws = n.get("worlds") or {}
        for w in worlds:
            if w not in ws:
                errs.append(here + " worlds 에 %s 가 없다" % w); continue
            en(here + " worlds." + w, ws[w].get("en"))
            if w == "mecha":
                en(here + " worlds.mecha.design", ws[w].get("design"))
            check_scenes(here + " worlds." + w, ws[w].get("scenes"), True, errs)
        en(here + " hold.en", (n.get("hold") or {}).get("en"), 12)
        check_struct(here, n.get("struct"), ("fantasy", "steampunk", "mecha"), errs)
        seen_f = set()
        for f in n.get("families") or []:
            fk = f.get("key")
            fhere = here + " 가문 %r" % fk
            if not fk or not KEY.match(fk):
                errs.append(fhere + " 열쇠는 소문자·숫자만")
            if fk in seen_f:
                errs.append(fhere + " 가 두 번")
            seen_f.add(fk)
            for c in ("ko", "en", "persona"):
                if not (f.get(c) or "").strip():
                    errs.append(fhere + " %s 가 비었다" % c)
            en(fhere + " traits.en", (f.get("traits") or {}).get("en"))
            check_designed(fhere, f.get("look"), ("fantasy", "steampunk", "mecha"), True, errs)
            check_alt(fhere, f.get("look"), list(WORLDS), [f.get("look")], f.get("sil") or {}, errs)
            check_hair_detail(fhere, f.get("look"), list(WORLDS), [f.get("look")], errs)
            check_outfit_detail(fhere, f.get("look"), list(WORLDS), False, f.get("sil") or {}, errs)
            check_chest(fhere, f.get("look"), list(WORLDS), errs)
            fe = f.get("elements") or []
            if k not in fe:
                errs.append(fhere + " elements 에 제 나라 %s 가 없다" % k)
            for x in fe:
                if x not in els:
                    errs.append(fhere + " elements 의 %r 는 아는 원소가 아니다" % x)
            for w, body in (f.get("worlds") or {}).items():
                if w not in worlds:
                    errs.append(fhere + " worlds 의 %r 는 아는 세계가 아니다" % w)
                else:
                    en(fhere + " worlds." + w, body.get("en"))
                    check_scenes(fhere + " worlds." + w, body.get("scenes"), False, errs)
            en(fhere + " hold.en", (f.get("hold") or {}).get("en"), 12)
            check_struct(fhere, f.get("struct"), ("fantasy", "steampunk", "mecha"), errs)
            seen_c = set()
            for c in f.get("citizens") or []:
                ck = c.get("key")
                chere = fhere + " 주민 %r" % ck
                if not ck or not KEY.match(ck):
                    errs.append(chere + " 열쇠는 소문자·숫자만")
                if ck in seen_c:
                    errs.append(chere + " 가 두 번")
                seen_c.add(ck)
                for col in ("ko", "en"):
                    if not (c.get(col) or "").strip():
                        errs.append(chere + " %s 가 비었다" % col)
                # 주민도 제 물건에서 떠오르는 외형을 다 적는다(2026-11-01) — 눈 색만 가문 핏줄
                check_designed(chere, c.get("look"), [w for w in ("fantasy", "steampunk", "mecha") if w in (c.get("worlds") or [])], False, errs)
                check_alt(chere, c.get("look"), [w for w in WORLDS if w in (c.get("worlds") or [])], [c.get("look"), f.get("look")], {}, errs)
                check_hair_detail(chere, c.get("look"), [w for w in WORLDS if w in (c.get("worlds") or [])], [c.get("look"), f.get("look")], errs)
                check_outfit_detail(chere, c.get("look"), [w for w in WORLDS if w in (c.get("worlds") or [])], True, {}, errs)
                check_chest(chere, c.get("look"), [w for w in WORLDS if w in (c.get("worlds") or [])], errs)
                en(chere + " object.en", (c.get("object") or {}).get("en"), 12)
                cw = c.get("worlds") or []
                check_struct(chere, c.get("struct"), cw, errs)
                if not cw:
                    errs.append(chere + " worlds 가 비었다")
                for w in cw:
                    if w not in worlds:
                        errs.append(chere + " worlds 의 %r 는 아는 세계가 아니다" % w)
                for w, body in (c.get("notes") or {}).items():
                    if w not in worlds:
                        errs.append(chere + " notes 의 %r 는 아는 세계가 아니다" % w)
                    elif w not in cw:
                        warns.append(chere + " notes.%s 가 있는데 그 세계에 살지 않는다" % w)
                    else:
                        en(chere + " notes." + w, body.get("en"), 12)
            if not f.get("citizens"):
                warns.append(fhere + " 에 주민이 없다")
        if not n.get("families") and not els[k].get("synthetic"):
            warns.append(here + " 에 가문이 없다")
    # 겹치는 가문 — 같은 열쇠의 가문이 둘 이상의 나라에 있으면 elements 가 서로를 가리키는지
    fam_at = {}
    for n in doc.get("nations") or []:
        for f in n.get("families") or []:
            fam_at.setdefault(f["key"], []).append((n["key"], set(f.get("elements") or [])))
    for fk, where in fam_at.items():
        if len(where) > 1:
            for nk, fe in where:
                others = [o for o, _ in where if o != nk]
                for o in others:
                    if o not in fe:
                        warns.append("가문 %s — %s 나라의 elements 에 %s 가 없어 도감이 잇지 못한다" % (fk, nk, o))
    # 같은 물질의 가문은 나라마다 다른 주민 — 그 원소가 그 물질에서 맡는 몫의 물건(사용자 2026-11-01 「수소쪽에는 물 밑에 물병, 우물, 비가 있는데, 산소쪽은 다른 주민을 편성하는 구조로」)
    cit_at = {}
    for n in doc.get("nations") or []:
        for f in n.get("families") or []:
            for c in f.get("citizens") or []:
                cit_at.setdefault((f["key"], c.get("key")), []).append(n["key"])
    for (fk, ck), ns in cit_at.items():
        if len(ns) > 1:
            errs.append("가문 %s 의 주민 %r 가 %s 나라에 다 있다 — 같은 물질도 나라마다 다른 주민" % (fk, ck, "·".join(ns)))
    errs += hair_vocab_errors()
    check_eye_yellow(doc, errs, warns)
    check_ages(doc, errs, warns)
    check_palette(doc, errs)
    errs += soften_errors(doc)   # 세계컷 설계 다듬기(2026-12-10) — 기본 화풍 판에 그림 없는 카드(앞으로 더할 가문 · 주민도)
    return errs, warns


# ── 나이 재분배(2026-12-06 사용자 「설계표에 19세랑 동안 값도 같이 넣고 기존 이미지 있는것도 포함해서 재분배 시켜줘」 — core v14 nineteen · v15 baby_faced) ──
# 층마다(근본 · 가문주 · 주민 따로) 몫: 열아홉 20 · 동안 20 · 20대 초반 25 · 중반 20 · 후반 15 %. 30대 초반도 몫 안으로 들어간다(재분배 뒤엔 없다).
# 30대 후반(late_30s — 2026-11-16 삼국지 공방에서 옮긴 「미시」 값)은 몫 밖에서 그대로(AGE_KEEP). 그린 카드도 다시 그리므로 같이 나눈다(잠금 없음).
# 차례 보존 — 지금 나이(AGE_ORDER) → 카드 열쇠 sha1 로 줄 세워 어린 쪽부터 몫대로(늙은 쪽은 늘 상대적으로 늙은 쪽). 다시 돌려도 바뀌는 것 없음.
# 새 카드는 손으로 몫이 모자란 값을 적거나 `ages` 를 다시 돌린다 — check 가 층마다 몫에서 둘 넘게 벗어나면 경고.
AGE_ORDER = ("nineteen", "baby_faced", "early_20s", "mid_20s", "late_20s", "early_30s", "late_30s")   # lib/prompt-spec.js FACE_DESIGN.age 열쇠 — 어린 차례
AGE_SHARES = (("nineteen", 20), ("baby_faced", 20), ("early_20s", 25), ("mid_20s", 20), ("late_20s", 15))   # %, 어린 쪽부터 — 몫 안 값
AGE_KEEP = ("late_30s",)   # 몫 밖 — 그대로 둔다
AGE_KO = {"nineteen": "열아홉(성인)", "baby_faced": "동안", "early_20s": "20대 초반", "mid_20s": "20대 중반", "late_20s": "20대 후반", "early_30s": "30대 초반", "late_30s": "30대 후반"}   # lib/prompt-spec.js STRUCT.age 와 같다
AGE_ADULT = "성인 여성, "   # 손글 칸 struct.<세계>."2"·"c2"."성별·나이대" 꼴(헬륨 · 규소) — 「성인 여성, <AGE_KO>」 이면 같이 바꾼다
AGE_TIERS = (("root", "근본"), ("lord", "가문주"), ("citizen", "주민"))
AGE_WHY = "2026-12-06 나이 재분배 %s → %s(tools/element-design.py ages — 사용자 「설계표에 19세랑 동안 값도 같이 넣고 기존 이미지 있는것도 포함해서 재분배 시켜줘」)"


def age_rows(d):
    """(카드 열쇠, 카드 dict, 층) — 설계표 차례"""
    out = []
    for n in d["nations"]:
        out.append((n["key"], n, "root"))
        for f in n.get("families") or []:
            fk = n["key"] + roster.SEP + f["key"]
            out.append((fk, f, "lord"))
            for c in f.get("citizens") or []:
                out.append((fk + roster.SEP + c["key"], c, "citizen"))
    return out


def age_quota(n):
    """몫 안 n 자리를 AGE_SHARES 로 — 큰 나머지 차례(같으면 어린 쪽 먼저)"""
    raw = [(k, n * p / 100.0) for k, p in AGE_SHARES]
    q = {k: int(x) for k, x in raw}
    left = n - sum(q.values())
    for i in sorted(range(len(raw)), key=lambda i: (-(raw[i][1] - int(raw[i][1])), i))[:left]:
        q[raw[i][0]] += 1
    return q


def age_plan(d):
    """{카드 열쇠: 새 나이} — 층마다 몫 안 카드를 (지금 나이 차례, sha1) 로 세워 어린 쪽부터 몫대로"""
    import hashlib
    plan = {}
    for tier, _ in AGE_TIERS:
        pool = [(k, c) for k, c, t in age_rows(d) if t == tier and ((c.get("look") or {}).get("face") or {}).get("age") not in AGE_KEEP]
        rank = lambda kc: (AGE_ORDER.index(kc[1]["look"]["face"]["age"]) if kc[1]["look"]["face"].get("age") in AGE_ORDER else AGE_ORDER.index("mid_20s"),
                           hashlib.sha1(kc[0].encode("utf-8")).hexdigest())
        pool.sort(key=rank)
        q, i = age_quota(len(pool)), 0
        for k, _ in AGE_SHARES:
            for key, _ in pool[i:i + q[k]]:
                plan[key] = k
            i += q[k]
    return plan


def age_counts(d):
    out = {}
    for _, c, t in age_rows(d):
        a = ((c.get("look") or {}).get("face") or {}).get("age")
        out.setdefault(t, {}).setdefault(a, 0)
        out[t][a] += 1
    return out


def age_summary(cnt):
    return " · ".join("%s %s" % (ko, ", ".join("%s %d" % (AGE_KO.get(a, a), cnt.get(t, {})[a]) for a in AGE_ORDER if cnt.get(t, {}).get(a))) for t, ko in AGE_TIERS)


def check_ages(doc, errs, warns):
    for key, c, t in age_rows(doc):
        a = ((c.get("look") or {}).get("face") or {}).get("age")
        if a and a not in AGE_ORDER:
            errs.append("%s look.face.age %r 는 모르는 나이(%s)" % (key, a, " · ".join(AGE_ORDER)))
    cnt = age_counts(doc)
    for t, ko in AGE_TIERS:
        n = sum(v for a, v in cnt.get(t, {}).items() if a not in AGE_KEEP)
        q = age_quota(n)
        off = ["%s %d/%d" % (AGE_KO[k], cnt.get(t, {}).get(k, 0), q[k]) for k, _ in AGE_SHARES if abs(cnt.get(t, {}).get(k, 0) - q[k]) > 2]
        if off:
            warns.append("나이 %s — 몫에서 벗어났다: %s(python3 tools/element-design.py ages)" % (ko, " · ".join(off)))


def ages_cmd(dry=False):
    """나이 재분배 — 그린 카드도(다시 그린다). 늘 같은 결과(다시 돌리면 0 자리)"""
    import json
    d = roster.design()
    before = age_counts(d)
    plan = age_plan(d)
    made = []
    for key, c, t in age_rows(d):
        new = plan.get(key)
        face = c["look"]["face"]
        old = face.get("age")
        if not new or new == old:
            continue
        face["age"] = new
        c["look"]["why"] = ((c["look"].get("why") or "") + " · " + AGE_WHY % (AGE_KO.get(old, old), AGE_KO[new])).lstrip(" ·")
        for w, secs in (c.get("struct") or {}).items():
            for s in ("2", "c2"):
                row = secs.get(s) or {}
                if row.get("성별·나이대") == AGE_ADULT + AGE_KO.get(old, ""):
                    row["성별·나이대"] = AGE_ADULT + AGE_KO[new]
        made.append("%s %s→%s" % (key, old, new))
    errs, _ = check(d)
    if errs:
        print("규칙에 걸린다 — 쓰지 않는다:\n  " + "\n  ".join(errs[:40])); return 1
    if made and not dry:
        with open(roster.path("element-design"), "w", encoding="utf-8") as fo:
            fo.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    print("나이%s — %d 자리 바꿈" % (" (보기만)" if dry else "", len(made)))
    print("  전: " + age_summary(before))
    print("  뒤: " + age_summary(age_counts(d)))
    return 0


# ── 머리 다시 나누기(2026-11-16 사용자 「원소공방은 외형정보나 실루엣이 삼국지나 pkm에 비해 적은거 같은데」 → 「응 다 옮겨주고」) ──
# 삼국지 공방 tools/sam-design.py 의 rehair 를 옮겼다: 기본 화풍 세계 그림이 있는 자리 · 손글 칸(struct 2 · c2 의 헤어스타일)이 있는 자리는 그대로 두고,
# 나머지 자리만 전체 고르게 + 세계 안에서도 고르게 + 그 세계에 어울리는 머리 조금 더(FAVOR) + 흔들기로 고른다. 한 카드의 세계끼리는 겹치지 않는다.
# pixie 는 pixie_cut 과 같은 머리라 돌림에서 뺀다(어휘엔 남는다). 스팀펑크엔 올림머리(UPDO)를 두지 않는다.
HAIR_POOL = ("short_crop", "bob", "ponytail", "long_straight", "long_wavy", "updo_bun", "braids", "voluminous", "twin_tails", "side_swept",
             "pixie_cut", "wolf_cut", "hime_cut", "long_curly", "half_up", "side_braid", "finger_waves", "asymmetric_bob", "undercut_sweep", "slicked_back",
             "mermaid_waves", "flipped_shoulder", "low_ponytail", "shag_layers",
             "side_ponytail", "braided_crown", "double_buns", "chignon", "long_layered", "lob", "messy_bun",
             "topknot_tails", "twin_loops", "cloud_updo", "tilted_bun", "ribbon_low_tail", "segmented_tail",
             "drill_curls", "giant_twin_tails", "giant_braid", "floor_length", "spiky_wild", "lion_mane", "jellyfish_cut", "windswept_long", "triple_tails", "horn_locks",
             # 2026-11-29 core v11 — 헤어스타일 열둘(사용자 「가장 눈에 띄는 변화는 … 머리스타일에 변화를 주는거라 그쪽도 더 늘려보자」 → 「응 추천대로해주고」)
             "high_ponytail", "braided_pigtails", "french_braid", "bubble_ponytail", "bun_tails", "butterfly_layers", "blunt_long", "crimped_waves", "bob_tails", "wavy_bob", "half_up_buns", "side_shaved_braid")
HAIR_WORLD = {
    "fantasy": ("braids", "giant_braid", "braided_crown", "mermaid_waves", "long_curly", "drill_curls", "long_wavy", "floor_length", "lion_mane", "cloud_updo",
                "french_braid", "braided_pigtails", "crimped_waves", "butterfly_layers"),   # v11 — 땋은 머리 · 크림프 · 버터플라이
    "steampunk": ("finger_waves", "slicked_back", "asymmetric_bob", "lob", "ribbon_low_tail", "side_braid", "flipped_shoulder", "low_ponytail", "drill_curls", "shag_layers",
                  "wavy_bob", "half_up_buns", "french_braid", "bob_tails"),   # v11 — 웨이브 단발 · 반묶음 번 · 프렌치 브레이드 · 단발 꼬리
    "mecha": ("long_straight", "hime_cut", "jellyfish_cut", "asymmetric_bob", "twin_tails", "giant_twin_tails", "triple_tails", "segmented_tail",
              "windswept_long", "undercut_sweep", "spiky_wild", "horn_locks", "twin_loops",
              "high_ponytail", "bubble_ponytail", "blunt_long", "side_shaved_braid", "bob_tails"),   # v11 — 하이 · 버블 포니테일 · 일자 · 한쪽 민 땋은 머리
}
FAVOR = 1.8
HAIR_BAL, HAIR_BAL_W, HAIR_NOISE = 1.0, 0.6, 1.2   # 전체 고르게 · 세계 안에서도 고르게 · 흔들기(삼국지와 같은 값)
DEFAULT_STYLE = roster.read("style")["default"]   # 2026-12-01 셋째 판 anime_25d_paint(애니 2.5D · 유화 배경). 기본 화풍 — data/style.json default(2026-11-29 새 판 jp_paint_anime_r2. 옛 판 jp_paint_anime 그림은 그 열쇠에 남는다)
NEW_STYLES = [DEFAULT_STYLE] + [k for k in ("jp_paint_anime_r2", "watercolor_backlight") if k != DEFAULT_STYLE]   # 2안이 생긴 뒤 판(2026-11-29 2판부터 · 2026-12-29 둘째 화풍 watercolor_backlight) — 2안 잠금(drawn_new)
WORLDS = ("fantasy", "steampunk", "mecha")


# ── 「그린 카드」(2026-11-29 기본 화풍 새 판 — 사용자 「2안을 추가 했으니 1안은 그대로 두고, 2안만 설계쪽에 추가하는걸로 하자」) ──
# 1안 잠금은 그림이 한 장이라도 있으면(어느 화풍 · 판이든) — 1안은 옛 그림 기록과 같아야 한다(reface · hairdetail 의 1안 · rehair).
# 2안 잠금은 기본 화풍(새 판)에 그림이 있을 때만 — 옛 판 그림은 2안 설계를 막지 않는다(alt · hairdetail --only2).
def drawn_any(img, key):
    return bool(img.get(key))


def drawn_new(img, key):
    """2안이 있은 뒤의 판(NEW_STYLES — 기본 화풍 · 2판)에 그 카드 그림이 한 장이라도(어느 세계든 · 세계 그림이든 일상컷이든) 있나.
    2026-12-01 기본 화풍이 anime_25d_paint(3판)로 바뀌어도 2판에서 2안으로 그린 카드는 2안을 잠근다"""
    for st in NEW_STYLES:
        b = (((img.get(key) or {}).get("byStyle") or {}).get(st) or {})
        if any((f or {}).get("f") or ((f or {}).get("casual") or {}).get("f") for f in (b.get("byForm") or {}).values()) or bool(b.get("f") or b.get("casual")):
            return True
    return False


def hkey(s):
    x = 0
    for ch in s:
        x = (x * 31 + ord(ch)) % 1000003
    return x


def rehair(dry=False):
    import json, math
    d = roster.design()
    img = roster.read("img").get("img", {})
    slots = []   # (카드 열쇠, 세계, look, struct)
    for n in d["nations"]:
        slots += [(n["key"], w, n["look"], n.get("struct")) for w in WORLDS]
        for f in n.get("families") or []:
            fk = n["key"] + roster.SEP + f["key"]
            slots += [(fk, w, f["look"], f.get("struct")) for w in WORLDS]
            for c in f.get("citizens") or []:
                slots += [(fk + roster.SEP + c["key"], w, c["look"], c.get("struct")) for w in WORLDS if w in (c.get("worlds") or [])]

    def hair_of(look, w):
        return (((look.get("worlds") or {}).get(w) or {}).get("silhouette") or {}).get("hair") or (look.get("silhouette") or {}).get("hair")

    def keep(key, w, st):   # 1안 머리 — 그 세계 그림이 어느 화풍 · 판에라도 있으면 그대로(2026-11-29 1안 잠금. 그 전엔 기본 화풍만 봤다)
        drawn = any((((b.get("byForm") or {}).get(w) or {}).get("f")) for b in (((img.get(key) or {}).get("byStyle") or {}).values()))
        hand = any("헤어스타일" in (((st or {}).get(w) or {}).get(sec) or {}) for sec in ("2", "c2"))
        return bool(drawn) or hand
    cnt, cw = {h: 0 for h in HAIR_POOL}, {w: {} for w in WORLDS}
    todo, used = [], {}
    for key, w, look, st in slots:
        if keep(key, w, st):
            h = hair_of(look, w)
            cnt[h] = cnt.get(h, 0) + 1; cw[w][h] = cw[w].get(h, 0) + 1
            used.setdefault(key, set()).add(h)
        else:
            todo.append((key, w, look))
    target = len(slots) / len(HAIR_POOL)
    target_w = {w: sum(1 for s in slots if s[1] == w) / len(HAIR_POOL) for w in WORLDS}
    changed, touched = 0, set()
    for key, w, look in sorted(todo, key=lambda t: hkey(t[0] + "|" + t[1] + "|hair")):
        best = None
        for h in HAIR_POOL:
            if h in used.get(key, ()) or (w == "steampunk" and h in UPDO):
                continue
            wt = FAVOR if h in HAIR_WORLD[w] else 1.0
            noise = (hkey("%s|%s|%s" % (key, w, h)) % 1000) / 1000.0
            v = math.log(wt) + HAIR_NOISE * noise - HAIR_BAL * cnt.get(h, 0) / target - HAIR_BAL_W * cw[w].get(h, 0) / target_w[w]
            if best is None or v > best[0]:
                best = (v, h)
        h = best[1]
        used.setdefault(key, set()).add(h); cnt[h] = cnt.get(h, 0) + 1; cw[w][h] = cw[w].get(h, 0) + 1
        sil = look.setdefault("worlds", {}).setdefault(w, {}).setdefault("silhouette", {})
        if sil.get("hair") != h:
            changed += 1; touched.add(key)
            if h == "slicked_back":
                sil["bangs"] = "swept_back"
        sil["hair"] = h
    NOTE = " · 2026-11-16 기본 화풍 그림이 없는 세계의 머리를 마흔일곱 가지에서 다시 나눔(tools/element-design.py rehair — 사용자 「응 다 옮겨주고」)"
    for key, w, look, st in slots:
        if key in touched and NOTE not in (look.get("why") or ""):
            look["why"] = (look.get("why") or "").rstrip() + NOTE
            touched.discard(key)
    if not dry:
        with open(roster.path("element-design"), "w", encoding="utf-8") as f:
            f.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    new = set(HAIR_POOL[24:])
    newn = sum(1 for key, w, look in todo if hair_of(look, w) in new)
    print("머리 다시 나눔%s — 자리 %d · 그대로 %d(기본 화풍 그림 · 손글 칸) · 다시 고른 %d · 바뀐 %d · 새 머리 %d(%.0f%%) · 많은 순 %s · 적은 순 %s" % (
        " (보기만)" if dry else "", len(slots), len(slots) - len(todo), len(todo), changed, newn, 100.0 * newn / max(1, len(todo)),
        " ".join("%s %d" % x for x in sorted(cnt.items(), key=lambda x: -x[1])[:5]),
        " ".join("%s %d" % x for x in sorted(cnt.items(), key=lambda x: x[1])[:5])))


# ── 외형 문구 늘리기(2026-11-29) ─────────────────────────────────────────────────────
# 사용자 「얼굴이 다 비슷비슷한 느낌」 → 시험 → 「e넣고 2번만 먼저하자」 → 「보조개는 없는게 낫겠어. 나머지는 넣어줘.」(core v9). 삼국지 공방 tools/sam-design.py reface 를 옮겼다.
# 그림이 하나도 없는 카드만(data/img.json 에 그 카드 열쇠의 그림이 하나라도 있으면 그 지시문이 기록과 맞아야 해 그대로). 설계 의도(why)를 해치지 않게
# 비슷한 옛 값만 새 값으로 다듬고(REFINE — 카드 열쇠로 정한 몫만), 새 칸 셋(광대 · 눈 간격 · 눈매 디테일)은 얼굴형 · 인상에 맞춰 더한다.
REFINE = {   # 칸: {옛 값: [(새 값, 몫 %)]}
    "eyes": {"narrow_upturned": [("fox", 50)], "cat": [("fox", 30)], "round_large": [("doe", 60)], "hooded": [("sleepy", 60)],
             "almond_wide": [("double_lid", 40)], "droopy_soft": [("sleepy", 25)]},
    "face_shape": {"round": [("baby_face", 50)]},
    "brows": {"straight_thin": [("straight_short", 50)], "high_arched": [("thick_arched", 40)], "arched_thin": [("faint", 30)], "soft_round": [("faint", 20)]},
    "nose": {"small_button": [("snub", 50)], "petite_straight": [("pointed_tip", 40)], "high_bridge": [("pointed_tip", 40)]},
    "lips": {"soft_medium": [("downturned", 35), ("cat_mouth", 35)], "heart_full": [("m_lip", 40)], "small_bow": [("m_lip", 30)], "thin_bow": [("cat_mouth", 30)]},
    "mark": {"bare": [("sun_kissed", 30)], "blush": [("sun_kissed", 30)], "mole_eye": [("mole_cheek", 30)]},
}
# 광대는 세계마다(얼굴형이 세계마다 다르다) — 얼굴형 글에 이미 광대 · 볼이 있는 것(round · baby_face · diamond · inverted_triangle · angular)은 더하지 않는다.
# 계란형은 구조판 한글(「매끈한 볼」)에 볼이 있어 광대(high)만
CHEEK_OF = {"heart": ["full", "high"], "v_line": ["full", "lean"], "long": ["lean", "high"], "square_soft": ["high", "full"], "oval": ["full", "high"]}
# ↑ 2026-12-10 도톰한 볼(full)을 앞에 — 기본 화풍 세계컷에서 GPT 가 이긴 그림 61 중 볼을 적은 것이 대부분(도톰 26), 우리 설계엔 full 이 하나도 없었다. 2026-12-10 부터 이 얼굴형엔 볼이 꼭 찬다(soften_errors)
CHEEK_IN_SHAPE = ("round", "baby_face", "diamond", "inverted_triangle", "angular")   # 얼굴형 글에 볼 · 광대가 이미 있다 — cheeks 를 두지 않는다
SOFT_IMP = {"cute", "innocent", "cheerful", "soft", "shy", "coquettish", "boyish", "dreamy", "wistful"}
SHARP_IMP = {"sharp", "fierce", "icy", "cool", "stoic", "haughty", "femme_fatale", "rugged", "regal"}
LIDS_IMP = {"languid", "decadent", "seductive", "mature", "femme_fatale", "mysterious", "provocative", "glamorous"}
SMILE_EXPR = {"soft_smile", "half_smile", "cold_smile", "proud", "playful", "amused", "gentle", "smug"}   # 웃는 표정엔 처진 입꼬리(downturned) 대신 고양이 입
# 눈 크기 · 눈꼬리가 눈 모양과 부딪치지 않게(tests/look-spec.cjs CLASH 와 같은 짝) — 그 세계 look.worlds.<세계>.face 만 덮는다
EYE_SIZE_FIX = {("small", "round_large"): "large", ("small", "almond_wide"): "medium", ("large", "narrow_upturned"): "medium", ("large", "phoenix"): "medium",
                ("large", "monolid_long"): "medium", ("small", "doe"): "large", ("large", "fox"): "medium", ("small", "double_lid"): "medium", ("large", "sleepy"): "medium"}
EYE_TILT_FIX = {("down", "narrow_upturned"): "up", ("down", "phoenix"): "up", ("down", "cat"): "up", ("up", "droopy_soft"): "down", ("down", "fox"): "up"}


def refine(axis, v, key):
    r = hkey(key + "|" + axis) % 100
    for new, pct in REFINE.get(axis, {}).get(v, []):
        if r < pct:
            return new
        r -= pct
    return v


def reface(dry=False):
    """그림이 없는 카드 — 비슷한 옛 값을 새 값으로 다듬고 광대 · 눈 간격 · 눈매 디테일을 더한다(한 번만 — look.reface 가 있으면 건너뛴다)"""
    import json
    d = roster.design()
    img = roster.read("img").get("img", {})
    todo = []   # (카드 열쇠, look, 사는 세계)
    for n in d["nations"]:
        todo.append((n["key"], n["look"], list(WORLDS)))
        for f in n.get("families") or []:
            fk = n["key"] + roster.SEP + f["key"]
            todo.append((fk, f["look"], list(WORLDS)))
            for c in f.get("citizens") or []:
                todo.append((fk + roster.SEP + c["key"], c["look"], [w for w in WORLDS if w in (c.get("worlds") or [])]))
    todo = [t for t in todo if not drawn_any(img, t[0]) and not t[1].get("reface")]   # 1안을 다듬는다 — 어느 판이든 그림이 있으면 그대로
    cnt = {}

    def bump(x):
        cnt[x] = cnt.get(x, 0) + 1
    for k, lk, lived in todo:
        f = lk["face"]; imp = f.get("impression"); notes = []
        for axis in ("brows", "nose", "lips", "mark"):
            nv = refine(axis, f.get(axis), k)
            if axis == "lips" and nv == "downturned" and f.get("expr") in SMILE_EXPR:
                nv = "cat_mouth"
            if nv != f.get(axis):
                notes.append("%s %s→%s" % (axis, f.get(axis), nv)); f[axis] = nv; bump(nv)
        ws = lk["worlds"]
        for w in lived:
            fw = ws[w].setdefault("face", {})
            for axis in ("face_shape", "eyes"):
                nv = refine(axis, fw.get(axis), k + "|" + w)
                others = [(ws[o]["silhouette"].get("hair"), ws[o]["face"].get("face_shape"), ws[o]["face"].get("eyes")) for o in lived if o != w]
                trial = dict(fw, **{axis: nv})
                if nv != fw.get(axis) and (ws[w]["silhouette"].get("hair"), trial.get("face_shape"), trial.get("eyes")) not in others:
                    notes.append("%s %s %s→%s" % (w, axis, fw.get(axis), nv)); fw[axis] = nv; bump(nv)
        if hkey(k + "|v9") % 100 < 65:
            for w in lived:
                fw = ws[w]["face"]; opts = CHEEK_OF.get(fw.get("face_shape"))
                if opts:
                    fw["cheeks"] = opts[hkey(k + "|ck|" + w) % len(opts)]; notes.append("%s cheeks %s" % (w, fw["cheeks"])); bump("cheeks:" + fw["cheeks"])
        if hkey(k + "|sp") % 100 < 40:
            f["eye_spacing"] = "wide" if imp in SOFT_IMP else "close" if imp in SHARP_IMP else ["close", "wide"][hkey(k + "|sp2") % 2]
        eyes_all = {ws[w]["face"].get("eyes") for w in lived}
        if hkey(k + "|dt") % 100 < 55:
            det = "aegyo_sal" if imp in SOFT_IMP else "heavy_lids" if imp in LIDS_IMP else "long_lashes"
            if det == "heavy_lids" and eyes_all & {"doe", "round_large", "hooded", "sleepy"}:   # 큰 눈과 부딪치고, 덮인 눈 · 졸린 눈엔 이미 무거운 눈꺼풀이 있다
                det = "long_lashes"
            f["eye_detail"] = det
        for a in ("eye_spacing", "eye_detail"):
            if f.get(a):
                notes.append("%s %s" % (a, f[a])); bump(a + ":" + f[a])
        for w in lived:   # 눈 부딪침 — 그 세계만 덮는다
            fw = ws[w]["face"]
            size, tilt = fw.get("eye_size") or f.get("eye_size"), fw.get("eye_tilt") or f.get("eye_tilt")
            fs, ft = EYE_SIZE_FIX.get((size, fw.get("eyes"))), EYE_TILT_FIX.get((tilt, fw.get("eyes")))
            if fs:
                fw["eye_size"] = fs; notes.append("%s eye_size %s→%s" % (w, size, fs))
            if ft:
                fw["eye_tilt"] = ft; notes.append("%s eye_tilt %s→%s" % (w, tilt, ft))
        lk["reface"] = "2026-11-29"   # 다시 돌려도 두 번 다듬지 않는다
        lk["why"] = (lk.get("why") or "").rstrip() + " · 2026-11-29 외형 문구 늘리기(core v9, 그림 전 카드) — " + (", ".join(notes) or "그대로")
    if not dry:
        with open(roster.path("element-design"), "w", encoding="utf-8") as fo:
            fo.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    print("외형 문구 늘리기%s — 그림 없는 카드 %d · %s" % (" (보기만)" if dry else "", len(todo), " ".join("%s %d" % x for x in sorted(cnt.items(), key=lambda x: -x[1]))))


# ── 우리 2안(2026-11-29) ─────────────────────────────────────────────────────────
# 사용자 「A1 추천대로 · A2 … 원소랑 포켓몬은 팔렛트 안에서 · A3 추천대로 · A4 추천대로 · A5 1안도 남기는식으로 … 세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장. 총 6장으로 바꿔줘」.
# 같은 사람의 둘째 설계 — 사는 세계마다 1안과 얼굴 칸(인상 · 피부 · 얼굴형 · 눈 모양 · 눈 색 · 눈썹 · 코 · 입 · 눈 크기 · 눈꼬리 · 표식, 광대 · 눈 간격 · 눈매 디테일은 1안에 있을 때),
# 헤어스타일 · 앞머리 · 머리색 · 체형 · 의상 실루엣이 다 다르다. 화풍 · 세계 · 팔레트 · 노출 · 구도 · 나이 · 표정 · 이름 · 성질은 그대로. 머리 · 눈 색은 팔레트 안(lib/prompt-element.js paletteColors).
# 1안은 안 건드리고 look.alt 에 다른 값만 적는다(세계 실루엣은 alt.worlds.<세계>.sil — 1안 sil.<세계> 의 2안 자리, 주민은 가문 실루엣 묶음에서 가문주 것 말고).
# 빈 글('')은 「2안엔 없음」(1안의 광대 · 눈 간격 · 눈매 디테일을 뺀다). 고른 안은 look.pick = {세계: 2}. 조립기(lookOf · silOf)가 고른 안을 쓴다.
ALT_FACE = ("impression", "skin_tone", "face_shape", "eyes", "eye_color", "brows", "nose", "lips", "eye_size", "eye_tilt", "mark")
ALT_OPT = ("cheeks", "eye_spacing", "eye_detail")   # 1안에 있을 때만 달라야 한다(비우는 것도 다른 것)
ALT_GLAM = ("curvy", "hourglass", "voluptuous", "busty_slender", "curvy_athletic", "tall_curvy", "strong_curvy", "petite_curvy", "pear_curvy", "willowy_curvy", "petite_voluptuous", "lean_toned",
            "athletic_hourglass", "soft_plush", "long_legged_curvy", "muscular_curvy", "wasp_waist", "top_heavy_slim")   # 체형 여섯(2026-11-29 core v11)
ALT_MARK_NO = ("freckles", "scar")   # 2안 표식엔 주근깨 · 흉터를 두지 않는다(철 근본 「흉터 뺌」)
EYE_CLASH = (("eye_size", "small", ("round_large", "almond_wide", "doe", "double_lid")), ("eye_size", "large", ("narrow_upturned", "phoenix", "monolid_long", "fox", "sleepy")),
             ("eye_tilt", "down", ("narrow_upturned", "phoenix", "cat", "fox")), ("eye_tilt", "up", ("droopy_soft",)))   # tests/look-spec.cjs CLASH 와 같은 짝
BRIDGE = r"""
const fs = require('fs'), vm = require('vm'), path = require('path'), R = process.argv[1], keys = JSON.parse(process.argv[2]);
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/prompt-element.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx);
const T = ctx.window.AtelierSpec, P = ctx.window.AtelierPrompt, D = JSON.parse(fs.readFileSync(path.join(R, 'data/element-design.json'), 'utf8'));
const out = { vocab: {}, fd: {}, families: (T.WORLD_FREE.hairFamilies || []).map(f => ({ key: f.key, keys: f.keys })), cards: {} };
for (const a of Object.keys(T.VOCAB_EN)) out.vocab[a] = Object.keys(T.VOCAB_EN[a]);
for (const a of Object.keys(T.FACE_DESIGN)) if (a !== 'head' && a !== 'param') out.fd[a] = Object.keys(T.FACE_DESIGN[a]);
for (const k of keys) {
  const c = P.card(D, k, { variant: 1 }); if (!c) continue;
  const o = { worlds: {}, hair_pal: P.paletteColors(D, c, 'hair_color'), eye_pal: P.paletteColors(D, c, 'eye_color'),
    hair_loose: P.paletteColors(D, c, 'hair_color', true), eye_loose: P.paletteColors(D, c, 'eye_color', true) };
  for (const w of P.worldsOf(D, k)) {
    const s = P.silOf(c, w), lord = c.family ? P.silOf(P.card(D, c.nation.key + '-' + c.family.key, { variant: 1 }), w) : null;
    o.worlds[w] = { look: P.lookOf(c, w), sil: s ? s.key : '', lordSil: lord ? lord.key : '', pool: P.silPool(c, w).map(x => x.key) };
  }
  out.cards[k] = o;
}
process.stdout.write(JSON.stringify(out));
"""


def bridge(keys):
    """조립기(lib/prompt-element.js)가 보는 1안 외형 · 실루엣 묶음 · 팔레트 안 색 · 어휘 — 2안을 1안과 같은 합치기로 견준다"""
    import json, subprocess
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    r = subprocess.run(["node", "-e", BRIDGE, root, json.dumps(keys)], capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def eff_look(chain, w):
    """설계표 사슬(제 look, 주민이면 가문 look)의 그 세계 값 — 조립기 lookOf 의 1안(빈칸 돌림 없이 — 가문주 · 주민은 다 적혀 있다). 주민 눈 색은 가문 핏줄"""
    own = chain[0] or {}
    out = {"face": {}, "silhouette": {}}
    for g in out:
        out[g].update(own.get(g) or {})
        out[g].update((((own.get("worlds") or {}).get(w) or {}).get(g)) or {})
    if len(chain) > 1 and not out["face"].get("eye_color"):
        lord = chain[1] or {}
        out["face"]["eye_color"] = ((((lord.get("worlds") or {}).get(w) or {}).get("face") or {}).get("eye_color")) or (lord.get("face") or {}).get("eye_color")
    return out


def alt_look(chain, w):
    """그 세계 2안 — 1안에 alt(공통 → 그 세계)를 얹고 빈 글을 뺀다(lookOf 와 같은 차례)"""
    out = eff_look(chain, w)
    a = (chain[0] or {}).get("alt") or {}
    for g in ("face", "silhouette"):
        out[g].update(a.get(g) or {})
        out[g].update((((a.get("worlds") or {}).get(w) or {}).get(g)) or {})
        for k in [k for k, v in out[g].items() if v == ""]:
            del out[g][k]
    return out


def check_alt(where, look, lived, chain, sil1, errs):
    """우리 2안 — 꼴 · 열쇠 꼴 · 사는 세계 · 1안과 다 다른지 · 2안끼리 세계가 같은 사람이 아닌지 · 스팀펑크 올림머리 · 웃는 입. pick 은 2안이 있을 때 사는 세계에 1 · 2"""
    if not isinstance(look, dict):
        return
    a, pk = look.get("alt"), look.get("pick")
    if pk is not None:
        if not isinstance(pk, dict) or any(w not in lived or v not in (1, 2) for w, v in pk.items()):
            errs.append("%s look.pick 은 {사는 세계: 1 · 2} — %r" % (where, pk))
        elif any(v == 2 for v in pk.values()) and not a:
            errs.append(where + " look.pick 이 2안인데 look.alt 가 없다")
    if a is None:
        return
    if not isinstance(a, dict):
        errs.append(where + " look.alt 는 dict"); return
    fa = dict(look.get("face") or {}, **(a.get("face") or {}))
    for e in dark_lip_errs(fa):
        errs.append("%s 2안 어두운 피부(%s)에 %s — 보통 · 얇은 입술, 누드 · 연한 입술로" % (where, fa.get("skin_tone"), e))
    for k in a:
        if k not in ("face", "silhouette", "worlds", "why"):
            errs.append("%s look.alt 의 %r 는 모르는 칸" % (where, k))

    def vals(box, w_):
        for g in ("face", "silhouette"):
            for k, v in ((box or {}).get(g) or {}).items():
                if not isinstance(v, str) or (v and not KEY.match(v.replace("_", ""))):
                    errs.append("%s look.alt%s.%s.%s 값은 소문자 열쇠 · 빈 글 — %r" % (where, w_, g, k, v))
    vals(a, "")
    for w, sub in (a.get("worlds") or {}).items():
        if w not in lived:
            errs.append("%s look.alt.worlds 의 %r 는 사는 세계가 아니다" % (where, w)); continue
        vals(sub, ".worlds." + w)
        for k in sub:
            if k not in ("face", "silhouette", "sil", "outfit_detail", "palette", "chest"):
                errs.append("%s look.alt.worlds.%s 의 %r 는 모르는 칸" % (where, w, k))
    sig = []
    for w in lived:
        one, two = eff_look(chain, w), alt_look(chain, w)
        f1, f2, s1, s2 = one["face"], two["face"], one["silhouette"], two["silhouette"]
        same = [k for k in ALT_FACE if f1.get(k) and f1.get(k) == f2.get(k)] + [k for k in ALT_OPT if f1.get(k) and f1.get(k) == f2.get(k)]
        same += [k for k in ("hair", "bangs", "hair_color", "body") if s1.get(k) and s1.get(k) == s2.get(k)]
        sl2 = (((a.get("worlds") or {}).get(w) or {}).get("sil"))
        if not sl2 or sl2 == sil1.get(w):
            same.append("sil")
        if same:
            errs.append("%s look.alt %s — 2안이 1안과 같은 칸: %s" % (where, w, ", ".join(same)))
        if w == "steampunk" and s2.get("hair") in UPDO:
            errs.append(where + " look.alt 스팀펑크는 올림머리로 두지 않는다 — %s" % s2.get("hair"))
        if f2.get("lips") in NO_LAUGH_LIPS:
            errs.append(where + " look.alt 웃는 입(%s)은 세계컷 설계에 두지 않는다" % f2.get("lips"))
        for axis, v, shapes in EYE_CLASH:
            if f2.get(axis) == v and f2.get("eyes") in shapes:
                errs.append("%s look.alt %s %s %s 가 눈 모양 %s 와 부딪친다" % (where, w, axis, v, f2.get("eyes")))
        sig.append("%s/%s/%s" % (s2.get("hair"), f2.get("face_shape"), f2.get("eyes")))
    if len(set(sig)) < len(sig):
        errs.append(where + " look.alt — 두 세계가 같은 사람(머리 · 얼굴형 · 눈): %s" % sig)


def todo_cards(d):
    """(카드 열쇠, 제 look, 사슬, 사는 세계, 층)"""
    out = []
    for n in d["nations"]:
        out.append((n["key"], n["look"], [n["look"]], list(WORLDS), "root"))
        for f in n.get("families") or []:
            fk = n["key"] + roster.SEP + f["key"]
            out.append((fk, f["look"], [f["look"]], list(WORLDS), "lord"))
            for c in f.get("citizens") or []:
                out.append((fk + roster.SEP + c["key"], c["look"], [c["look"], f["look"]], [w for w in WORLDS if w in (c.get("worlds") or [])], "citizen"))
    return out


def make_alt(key, lk, chain, lived, info, V, FD, fams, d1):
    """한 카드의 2안 — 카드 열쇠 해시로 정한다(다시 돌려도 같다). d1 = {세계: 1안 외형}(조립기의 1안)"""
    def pick(salt, pool, avoid=(), top=None):
        xs = [x for x in pool if x and x not in avoid]
        if top:
            xs = xs[:top]
        return xs[hkey(key + "|alt|" + salt) % len(xs)] if xs else None

    def all1(g, k):
        return {d1[w][g].get(k) for w in lived if d1[w][g].get(k)}
    f1c = lk.get("face") or {}
    soft = lambda ax, pool: [x for x in pool if x not in STRONG.get(ax, ())] or list(pool)   # 세계컷 설계 다듬기(2026-12-10) — 센 얼굴 낱말 · 덜 뽑힌 인상 · 딱딱한 체형은 2안 후보에서 뺀다(남는 게 있을 때)
    imp = pick("imp", [x for x in FD["impression"] if x not in IMP_BAN], all1("face", "impression")) or pick("imp", FD["impression"], all1("face", "impression"))
    face = {"impression": imp, "skin_tone": pick("skin", FD["skin_tone"], all1("face", "skin_tone"))}
    for ax in ("brows", "nose"):
        face[ax] = pick(ax, soft(ax, V[ax]), all1("face", ax)) or pick(ax, V[ax], all1("face", ax))
    expr = f1c.get("expr")
    dark = set(DARK_NO_LIPS + DARK_NO_MARK) if face["skin_tone"] in DARK_SKIN else set()   # 어두운 피부 — 도톰한 입술 · 붉은 립 없이
    lip_no = all1("face", "lips") | set(NO_LAUGH_LIPS) | ({"downturned"} if expr in SMILE_EXPR else set()) | dark
    face["lips"] = pick("lips", soft("lips", V["lips"]), lip_no) or pick("lips", V["lips"], lip_no)
    face["mark"] = pick("mark", FD["mark"], all1("face", "mark") | set(ALT_MARK_NO) | dark)
    # 팔레트 안 색이 1안 것뿐이면 팔레트 색 낱말이 하나라도 겹치는 색(loose — 2026-11-29 에르븀 눈), 그것도 없을 때만 어휘 전체
    face["eye_color"] = alt_eye(key, info, V, all1("face", "eye_color"))
    face["eye_size"] = pick("size", [x for x in FD["eye_size"]], {f1c.get("eye_size")})
    face["eye_tilt"] = pick("tilt", soft("eye_tilt", FD["eye_tilt"]), {f1c.get("eye_tilt")}) or pick("tilt", [x for x in FD["eye_tilt"]], {f1c.get("eye_tilt")})
    sil = {"hair_color": pick("hc", info["hair_pal"], all1("silhouette", "hair_color"), top=4) or pick("hc", info.get("hair_loose") or [], all1("silhouette", "hair_color"), top=4)
           or pick("hc", V["hair_color"], all1("silhouette", "hair_color")),
           "body": pick("body", [x for x in (ALT_GLAM if hkey(key + "|alt|glam") % 100 < 80 else V["body"]) if x not in BODY_HARD], all1("silhouette", "body")) or pick("body2", V["body"], all1("silhouette", "body"))}
    fam_of = {h: f["key"] for f in fams for h in f["keys"]}
    worlds, used_h = {}, set()
    hairs1 = all1("silhouette", "hair")
    for w in lived:
        one = d1[w]
        hpool = [h for h in HAIR_POOL if h != one["silhouette"].get("hair") and h not in used_h and not (w == "steampunk" and h in UPDO)]
        strict = [h for h in hpool if h not in hairs1 and fam_of.get(h) != fam_of.get(one["silhouette"].get("hair"))]
        hair = pick("hair|" + w, strict or hpool)
        used_h.add(hair)
        bangs = "swept_back" if hair == "slicked_back" and one["silhouette"].get("bangs") != "swept_back" else pick("bangs|" + w, FD["bangs"], {one["silhouette"].get("bangs")})
        fs = pick("fs|" + w, soft("face_shape", V["face_shape"]), {one["face"].get("face_shape")}) or pick("fs|" + w, V["face_shape"], {one["face"].get("face_shape")})
        eyes = pick("eyes|" + w, soft("eyes", V["eyes"]), {one["face"].get("eyes")}) or pick("eyes|" + w, V["eyes"], {one["face"].get("eyes")})
        wf = {"face_shape": fs, "eyes": eyes}
        ck_opts = [x for x in CHEEK_OF.get(fs, []) if x != one["face"].get("cheeks")]
        if ck_opts:   # 2026-12-10 부터 늘 — 볼이 없는 얼굴형엔 볼을 채운다(soften_errors)
            wf["cheeks"] = ck_opts[hkey(key + "|alt|ck2|" + w) % len(ck_opts)]
        elif one["face"].get("cheeks"):
            wf["cheeks"] = ""
        for axis, base in (("eye_size", face["eye_size"]), ("eye_tilt", face["eye_tilt"])):   # 그 세계 눈과 부딪치지 않고 1안 그 세계 값과도 다르게 — 그 세계만 덮는다
            order = [base] + [x for x in FD[axis] if x != base]
            ok = [x for x in order if x != one["face"].get(axis) and not any(a == axis and v == x and eyes in sh for a, v, sh in EYE_CLASH)]
            if ok and ok[0] != base:
                wf[axis] = ok[0]
        rows = {"face": wf, "silhouette": {"hair": hair, "bangs": bangs}}
        pool = info["worlds"][w]["pool"]
        avoid = {info["worlds"][w]["sil"], info["worlds"][w]["lordSil"]}
        rows["sil"] = pick("sil|" + w, pool, avoid)
        worlds[w] = rows
    for ax, salt in (("eye_spacing", "sp"), ("eye_detail", "dt")):
        old = f1c.get(ax)
        new = None
        if hkey(key + "|alt|" + salt) % 100 < (40 if ax == "eye_spacing" else 55):
            if ax == "eye_spacing":
                new = "wide" if imp in SOFT_IMP else "close" if imp in SHARP_IMP else ["close", "wide"][hkey(key + "|alt|sp2") % 2]
            else:
                new = "aegyo_sal" if imp in SOFT_IMP or old != "aegyo_sal" else "long_lashes"   # 2026-12-10 — 무거운 눈꺼풀 없이, 1안이 애교살이 아니면 2안이 애교살
        if new and new != old:
            face[ax] = new
        elif old:
            face[ax] = ""
    return {"face": face, "silhouette": sil, "worlds": worlds}


# ── 눈 색 — 노란 계열 줄이기(2026-12-02) ─────────────────────────────────────────────
# 사용자 「기분탓인지 모르겠는데 4개공방 눈 색에 노란색이 왜 이렇게 많은거 같아?」 → 「응 대전 먼저 올리고 눈 색 작업해줘」.
# 그림 모델은 따뜻한 눈을 금 · 노랑으로 그린다 — 원소 1안은 549 자리 중 116(21%)이 노란 계열이었다(호박 · 금 · 꿀 · 녹슨 호박 · 나트륨 노랑 · 시트린 · 샤르트뢰즈 · 헤이즐 · 원소 몫 셋).
# 눈 색은 팔레트 안(paletteColors) — 노란 계열은 색이 그 원소의 정체인 나라(EYE_YELLOW_NATIONS — 나트륨등 · 금 · 카드뮴 옐로 · 터븀 형광 · 디스프로슘 아지랑이 금 · 캘리포늄 햇금)만 둔다.
# 나머지는 팔레트 안 노랗지 않은 색에서, 팔레트가 갈색을 허락하면 core v13 갈색 넷(chestnut_brown · black_brown · soft_brown · grey_brown · dark_brown)을 먼저.
# 그린 카드는 손대지 않는다(1안 drawn_any · 2안 drawn_new). check 는 안마다 노란 계열 몫이 EYE_YELLOW_MAX 를 넘으면 경고, 그때 잠기지 않은 설계에 정체 아닌 노랑이 있으면 오류.
EYE_YELLOW = ("amber", "gold", "honey", "rust_amber", "sodium_yellow", "pale_citrine", "chartreuse", "hazel", "phosphor_amber", "zircon_fire", "dysprosium_mirage")   # lib/prompt-spec.js WORLD_FREE.fill.eyeYellow 와 같다
EYE_YELLOW_NATIONS = ("na", "au", "cd", "tb", "dy", "cf", "cl", "f", "y", "zr")   # 나트륨등 · 금 · 카드뮴 옐로 · 터븀 형광 · 디스프로슘 아지랑이 · 캘리포늄 햇금 · 염소 · 플루오린 노란 연둣빛 기체 · 이트륨 LED 형광체 · 지르콘 보석 불꽃(원소 몫 눈 색)
EYE_BROWNS = ("chestnut_brown", "soft_brown", "black_brown", "grey_brown", "dark_brown")
EYE_YELLOW_MAX = 12.0   # %


def yellow_ok(key):
    return key.split(roster.SEP)[0] in EYE_YELLOW_NATIONS


def alt_eye(key, info, V, avoid):
    """2안 눈 색 — 팔레트 안 색(앞 넷 중 해시), 없으면 loose, 그것도 없으면 어휘 전체(make_alt 와 eyes 가 같은 것을 쓴다 — 다시 돌려도 같다).
    정체 아닌 나라는 노란 계열을 빼고, 남은 팔레트 색에 갈색이 있으면 갈색에서(2026-12-02)"""
    no = set(avoid) | (set() if yellow_ok(key) else set(EYE_YELLOW))
    for pool in (info["eye_pal"], info.get("eye_loose") or [], V["eye_color"]):
        xs = [x for x in pool if x and x not in no]
        if not xs:
            continue
        br = [x for x in xs if x in EYE_BROWNS]
        xs = br or xs[:4]
        return xs[hkey(key + "|alt|eye") % len(xs)]
    return None


def eye_rows(doc):
    """(카드, 층, 사는 세계, {1: 제 1안 눈 색 · 2: 제 2안 눈 색}, {1: [(세계, 눈 색)] · 2: …}) — 자리는 조립기처럼(주민 1안 눈 색은 가문 핏줄)"""
    out = []
    try:
        rows = todo_cards(doc)
    except (KeyError, TypeError, AttributeError):   # 꼴이 망가진 표 — 다른 검사가 걸린다
        return out
    for key, lk, chain, lived, tier in rows:
        if not isinstance(lk, dict) or not all(isinstance(x, dict) for x in chain):
            continue
        own = {1: (lk.get("face") or {}).get("eye_color") if tier != "citizen" else None,
               2: (((lk.get("alt") or {}).get("face")) or {}).get("eye_color")}
        seats = {1: [(w, eff_look(chain, w)["face"].get("eye_color")) for w in lived],
                 2: [(w, alt_look(chain, w)["face"].get("eye_color")) for w in lived] if lk.get("alt") else []}
        out.append((key, tier, lived, own, seats))
    return out


def eye_share(doc):
    """안마다 (노란 계열 자리, 모든 자리, %)"""
    out = {}
    for v in (1, 2):
        seats = [e for r in eye_rows(doc) for _, e in r[4][v]]
        y = sum(1 for e in seats if e in EYE_YELLOW)
        out[v] = (y, len(seats), 100.0 * y / len(seats) if seats else 0.0)
    return out


def check_eye_yellow(doc, errs, warns):
    img = roster.read("img").get("img", {})
    share = eye_share(doc)
    for v in (1, 2):
        y, n, pct = share[v]
        if pct <= EYE_YELLOW_MAX:
            continue
        warns.append("눈 색 %d안 — 노란 계열 %d/%d 자리(%.1f%%)가 %.0f%% 를 넘는다(그린 카드는 그대로 — 새 설계는 노랗지 않게)" % (v, y, n, pct, EYE_YELLOW_MAX))
        locked = drawn_any if v == 1 else drawn_new
        bad = [r[0] for r in eye_rows(doc) if r[3][v] in EYE_YELLOW and not yellow_ok(r[0]) and not locked(img, r[0])]
        if bad:
            errs.append("눈 색 %d안 — 노란 계열이 %.1f%% 인데 그림 없는 설계가 정체 아닌 노란 눈: %s(python3 tools/element-design.py eyes)" % (v, pct, " ".join(bad)))


def eyes_cmd(dry=False, unlock_drawn=False):
    """그림 없는 1안(근본 · 가문주 — 주민 눈 색은 가문 핏줄) · 새 판에 그림 없는 2안의 정체 아닌 노란 계열 눈 색을 다시 고른다. 1안 ≠ 2안은 그대로.
    unlock_drawn(--unlock-drawn, 사용자 2026-12-02 「응 그 칸만 풀어서 바꿔줘」) — 그린 카드 1안도 눈 색 칸만 다시 고른다(다른 칸은 그대로).
    가문주 1안 눈 색은 그 가문 주민 1안이 물려받으므로 주민들의 2안 눈 색과도 다르게 고른다"""
    import json
    d = roster.design()
    img = roster.read("img").get("img", {})
    before = eye_share(d)
    todo_all = todo_cards(d)
    todo = [r for r in todo_all if not yellow_ok(r[0])]
    want = {}
    for key, lk, chain, lived, tier in todo:
        if tier != "citizen" and (lk.get("face") or {}).get("eye_color") in EYE_YELLOW and (unlock_drawn or not drawn_any(img, key)):
            want.setdefault(key, set()).add(1)
        if (((lk.get("alt") or {}).get("face")) or {}).get("eye_color") in EYE_YELLOW and not drawn_new(img, key):
            want.setdefault(key, set()).add(2)
    if not want:
        print("눈 색 — 다시 고를 설계가 없다"); return 0
    info = bridge(sorted(want))
    V = info["vocab"]
    rows = {r[0]: r for r in todo}
    made = []
    for key in sorted(want, key=lambda k: [r[0] for r in todo].index(k)):
        _, lk, chain, lived, tier = rows[key]
        ci = info["cards"][key]
        if 1 in want[key]:
            two = {(((lk.get("alt") or {}).get("face")) or {}).get("eye_color")}
            if tier == "lord":   # 주민 1안이 이 눈 색을 물려받는다 — 주민 2안과 같으면 안 된다
                two |= {(((r[1].get("alt") or {}).get("face")) or {}).get("eye_color") for r in todo_all if r[0].startswith(key + roster.SEP)}
            pal = [x for x in ci["eye_pal"] if x not in EYE_YELLOW and x not in two]
            br = [x for x in pal if x in EYE_BROWNS]
            pal = br or pal[:4] or [x for x in V["eye_color"] if x not in EYE_YELLOW and x not in two]
            new = pal[hkey(key + "|eye1") % len(pal)]
            made.append("%s 1안 %s→%s" % (key, lk["face"]["eye_color"], new)); lk["face"]["eye_color"] = new
        if 2 in want[key]:
            one = {ci["worlds"][w]["look"]["face"].get("eye_color") for w in lived} | {lk.get("face", {}).get("eye_color")}
            new = alt_eye(key, ci, V, {x for x in one if x})
            made.append("%s 2안 %s→%s" % (key, lk["alt"]["face"]["eye_color"], new)); lk["alt"]["face"]["eye_color"] = new
    errs, _ = check(d)
    if errs:
        print("규칙에 걸린다 — 쓰지 않는다:\n  " + "\n  ".join(errs[:40])); return 1
    after = eye_share(d)
    if not dry:
        with open(roster.path("element-design"), "w", encoding="utf-8") as fo:
            fo.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    print("눈 색%s — %d 자리: %s" % (" (보기만)" if dry else "", len(made), " · ".join(made)))
    for v in (1, 2):
        print("  %d안 노란 계열 %d/%d(%.1f%%) → %d/%d(%.1f%%)" % ((v,) + before[v] + after[v]))
    return 0


def alt(keys=None, dry=False, redo=False):
    """우리 2안을 짓는다 — keys 가 없으면 기본 화풍(새 판)에 그림이 없는 카드 전부(look.alt 가 이미 있으면 건너뛴다 — 옛 판 그림만 있는 카드도, 2026-11-29), 있으면 그 카드들(새 판에 그린 카드도 — 다시 그릴 때).
    redo(--redo, 2026-11-29 세계컷 확장) — 이미 있는 2안도 다시 짓는다(넓힌 머리 · 체형 · 실루엣 목록으로). 새 판에 그린 카드는 이름을 줄 때만. 고른 안(look.pick)은 건드리지 않는다"""
    import json
    d = roster.design()
    img = roster.read("img").get("img", {})
    rows = todo_cards(d)
    if keys:
        known = {r[0] for r in rows}
        bad = [k for k in keys if k not in known]
        if bad:
            print("모르는 카드: " + " ".join(bad)); return 1
        rows = [r for r in rows if r[0] in keys]
    else:
        rows = [r for r in rows if not drawn_new(img, r[0])]
    if not redo:
        rows = [r for r in rows if not r[1].get("alt")]
    else:
        for r in rows:
            r[1].pop("alt", None)   # pick 은 그대로(2안이 다시 지어져도 고른 세계는 2안)
    if not rows:
        print("2안 — 지을 카드가 없다(이미 있거나 그림이 있는 카드)"); return 0
    info = bridge([r[0] for r in rows])
    V, FD, fams = info["vocab"], info["fd"], info["families"]
    made = []
    for key, lk, chain, lived, tier in rows:
        ci = info["cards"][key]
        d1 = {w: ci["worlds"][w]["look"] for w in lived}
        a = make_alt(key, lk, chain, lived, ci, V, FD, fams, d1)
        a["why"] = "2026-11-29 우리 2안(tools/element-design.py alt — 사용자 「세계컷은 세계별 1안 2장, 2안 2장」) — 사는 세계마다 1안과 얼굴 칸 · 헤어스타일 · 앞머리 · 머리색 · 체형 · 의상 실루엣이 다 다르게, 머리 · 눈 색은 팔레트 안, 나이 · 표정 · 성질 · 팔레트 · 노출은 그대로" + (" · 2026-11-29 세계컷 확장으로 다시(alt --redo — 넓힌 머리 · 체형 · 실루엣 목록, 의상 디테일 둘)" if redo else "")
        lk["alt"] = a
        errs = []
        check_alt(key, lk, lived, chain, {w: ci["worlds"][w]["sil"] for w in lived}, errs)
        if errs:
            print("2안이 규칙에 걸린다 — 쓰지 않는다:\n  " + "\n  ".join(errs)); return 1
        made.append(key)
    # 가르마 · 머리 길이(2026-11-29) — 새 2안에도. 1안은 그림이 없고 아직 안 채운 카드만(어느 판이든 그린 카드의 1안은 기록 그대로)
    done = {r[0] for r in rows if r[1].get("hairdetail")}
    rows_by = {r[0]: r[1] for r in rows}
    hd = hair_fill(d, {k: ({1, 2} if not drawn_any(img, k) and k not in done else {2}) for k in made})
    # 의상 디테일(2026-11-29) — 새 2안에도. 1안은 그림이 없고 아직 안 채운 카드만
    od = detail_fill(d, {k: ({1, 2} if not drawn_any(img, k) and not rows_by[k].get("outfitdetail") else {2}) for k in made})
    errs, _ = check(d)
    if errs:
        print("규칙에 걸린다 — 쓰지 않는다:\n  " + "\n  ".join(errs[:40])); return 1
    if not dry:
        with open(roster.path("element-design"), "w", encoding="utf-8") as fo:
            fo.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    print("우리 2안%s%s — %d 카드: %s · %s · %s" % (" 다시" if redo else "", " (보기만)" if dry else "", len(made), " ".join(made) if len(made) <= 20 else " ".join(made[:20]) + " …", hair_summary(hd), detail_summary(od)))
    return 0


# ── 가르마 · 머리 길이(2026-11-29) ──────────────────────────────────────────────────
# 사용자 「머리길이, 가르마는 설계에서 안들어갔구나」 → 「둘 다 넣어주고 다른 공방도 같이 작업해줘.」(core v10 — FACE_DESIGN.parting · hair_length).
# 머리 길이는 헤어스타일 글(VOCAB_EN.hair)에 길이가 없는 스타일에만 — 글에서 길이 낱말(LENGTH_RE)을 찾아 「길이 없는 스타일」 을 가르고(length_free),
# 올림머리 · 머리 끝이 안 보이는 스타일(NO_LENGTH_STYLE)은 길이가 뜻이 없어 뺀다. 남은 것마다 어울리는 길이(LENGTH_FOR — 스타일 글과 부딪치지 않게)를 손으로 정해 두었고,
# check 가 둘이 맞는지 본다(어휘 글이 바뀌면 걸린다). 2026-11-29 어휘에서 가른 길이 없는 스타일 열둘:
#   voluminous · twin_tails · wolf_cut · side_braid · slicked_back · low_ponytail · shag_layers · side_ponytail · drill_curls · spiky_wild · lion_mane · triple_tails
# 가르마는 앞머리가 가르마를 드러낼 때만(PARTING_BANGS) — 일자 · 베이비 · 들쭉날쭉 · 시스루 · 커튼 · 가운데 가른 앞머리(parted = 이미 「center-parted」)는 가르마를 덮거나 이미 말한다.
# 헤어스타일이 가르마를 정하는 것(PARTING_HAIR — 통째로 넘긴 머리 · 한쪽으로 쓸어 넘긴 머리 · 좌우 대칭 머리)은 그 안에서만.
# 고르기는 카드 열쇠 + 세계 + 안의 해시 차례로, 지금까지 적은 수가 적은 값부터(고르게 — 같으면 해시). 그린 카드는 건드리지 않는다.
LENGTH_RE = re.compile(r"\b(long|short|chin|cheek|waist|floor|knees?|nape-length|crop|cropped|bob|lob|pixie|mid-back)\b|-length|shoulder-length|\bto the waist\b|\bpast the\b")
NO_LENGTH_STYLE = UPDO + ("horn_locks",)   # 올림머리 · 쪽(길이가 안 보인다), 뿔처럼 솟은 두 가닥(길이를 붙이면 그 가닥 길이로 읽힌다)
LENGTH_FOR = {   # 길이 없는 스타일 → 어울리는 길이(앞이 먼저가 아니라 다 같은 몫)
    "voluminous": ("shoulder", "mid_back"), "twin_tails": ("shoulder", "mid_back", "waist"), "wolf_cut": ("chin", "shoulder"),
    "side_braid": ("mid_back", "waist"), "slicked_back": ("shoulder", "mid_back"), "low_ponytail": ("shoulder", "mid_back", "waist"),
    "shag_layers": ("chin", "shoulder"), "side_ponytail": ("mid_back", "waist"), "drill_curls": ("shoulder", "mid_back", "waist"),
    "spiky_wild": ("chin", "shoulder"), "lion_mane": ("shoulder", "mid_back"), "triple_tails": ("shoulder", "mid_back"),
    # 2026-11-29 core v11 — 새 열둘 가운데 글에 길이가 없는 둘(나머지 열은 long · bob · chin-length 가 글에 있다, bun_tails 는 올림머리)
    "high_ponytail": ("shoulder", "mid_back", "waist"), "french_braid": ("mid_back", "waist"),
}   # side_braid · side_ponytail 은 글에 「over one shoulder」 가 있어 어깨 길이는 두지 않는다
PARTING_ALL = ("center", "off_center", "deep_side", "none")
PARTING_BANGS = {"none": PARTING_ALL, "side_locks": PARTING_ALL, "swept_back": ("none", "center"),
                 "side_swept": ("off_center", "deep_side"), "one_eye": ("off_center", "deep_side"), "asymmetric": ("off_center", "deep_side")}
PARTING_HAIR = {"slicked_back": ("none",), "undercut_sweep": ("deep_side",), "side_swept": ("off_center", "deep_side"), "asymmetric_bob": ("off_center", "deep_side"),
                "windswept_long": ("off_center", "deep_side"), "twin_tails": ("center", "none"), "giant_twin_tails": ("center", "none"), "double_buns": ("center", "none"),
                "twin_loops": ("center", "none"), "triple_tails": ("center", "none"), "horn_locks": ("center", "none"), "hime_cut": ("center", "off_center"),
                # 2026-11-29 core v11 — 좌우 대칭 묶음은 가운데 · 안 보임, 한쪽을 민 머리는 깊은 옆 가르마, 단발 꼬리는 가운데 · 살짝 비낌
                "braided_pigtails": ("center", "none"), "bun_tails": ("center", "none"), "half_up_buns": ("center", "none"), "side_shaved_braid": ("deep_side",), "bob_tails": ("center", "off_center")}
HAIR_DETAIL = ("parting", "hair_length")
_HV = {}


def hair_vocab():
    """어휘의 헤어스타일 글 · 가르마 · 머리 길이 열쇠(lib/look-spec.js · lib/prompt-spec.js — node 한 번, 담아 둔다)"""
    if not _HV:
        import json, subprocess
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        js = ("const fs=require('fs'),vm=require('vm'),path=require('path'),R=process.argv[1];const ctx={window:{}};vm.createContext(ctx);"
              "for(const f of ['lib/prompt-spec.js','lib/look-spec.js'])vm.runInContext(fs.readFileSync(path.join(R,f),'utf8'),ctx);"
              "const T=ctx.window.AtelierSpec;process.stdout.write(JSON.stringify({hair:T.VOCAB_EN.hair,parting:Object.keys(T.FACE_DESIGN.parting||{}),"
              "hair_length:Object.keys(T.FACE_DESIGN.hair_length||{}),bangs:Object.keys(T.FACE_DESIGN.bangs||{})}))")
        r = subprocess.run(["node", "-e", js, root], capture_output=True, text=True, check=True)
        _HV.update(json.loads(r.stdout))
    return _HV


def length_free(texts):
    """헤어스타일 글에 길이가 없는 스타일 — 올림머리 · 뿔 가닥은 빼고"""
    return {k for k, t in texts.items() if k not in NO_LENGTH_STYLE and not LENGTH_RE.search(t.lower())}


def hair_vocab_errors():
    """LENGTH_FOR 가 어휘 글에서 가른 길이 없는 스타일과 같은지 · 값이 어휘에 있는지 · 가르마 앞머리 열쇠가 어휘에 있는지"""
    hv, errs = hair_vocab(), []
    free = length_free(hv["hair"])
    if set(LENGTH_FOR) != free:
        errs.append("머리 길이 — LENGTH_FOR 와 어휘에서 가른 길이 없는 스타일이 다르다: 더할 것 %s · 뺄 것 %s" % (sorted(free - set(LENGTH_FOR)), sorted(set(LENGTH_FOR) - free)))
    for h, ls in LENGTH_FOR.items():
        if any(x not in hv["hair_length"] for x in ls):
            errs.append("머리 길이 — LENGTH_FOR.%s 에 어휘에 없는 길이 %r" % (h, ls))
    for b, ps in PARTING_BANGS.items():
        if b not in hv["bangs"] or any(x not in hv["parting"] for x in ps):
            errs.append("가르마 — PARTING_BANGS.%s 가 어휘에 없다 %r" % (b, ps))
    return errs


def parting_opts(hair, bangs):
    """그 헤어스타일 · 앞머리에 둘 수 있는 가르마 — 앞머리가 덮으면 없음"""
    ps = PARTING_BANGS.get(bangs)
    if not ps:
        return ()
    if hair in PARTING_HAIR:
        ps = tuple(x for x in ps if x in PARTING_HAIR[hair])
    return ps


def check_hair_detail(where, look, lived, chain, errs):
    """가르마 · 머리 길이 — 1안(eff_look) · 2안(alt_look) 그 세계 값이 어휘에 있고, 길이는 길이 없는 스타일에만 · 그 스타일에 맞는 길이, 가르마는 앞머리가 드러낼 때만"""
    if not isinstance(look, dict):
        return
    hv = hair_vocab()
    for w in lived:
        for tag, L in (("", eff_look(chain, w)),) + ((("2안 ", alt_look(chain, w)),) if look.get("alt") else ()):
            s = L["silhouette"]
            hl, pt, hair, bangs = s.get("hair_length"), s.get("parting"), s.get("hair"), s.get("bangs")
            if hl:
                if hl not in hv["hair_length"]:
                    errs.append("%s %s%s 머리 길이 %r 는 어휘에 없다" % (where, tag, w, hl))
                elif hl not in LENGTH_FOR.get(hair, ()):
                    errs.append("%s %s%s 머리 길이 %s 는 헤어스타일 %s 에 두지 않는다(길이 없는 스타일 · 맞는 길이만 — LENGTH_FOR)" % (where, tag, w, hl, hair))
            if pt:
                if pt not in hv["parting"]:
                    errs.append("%s %s%s 가르마 %r 는 어휘에 없다" % (where, tag, w, pt))
                elif pt not in parting_opts(hair, bangs):
                    errs.append("%s %s%s 가르마 %s 는 앞머리 %s · 헤어스타일 %s 에 두지 않는다(앞머리가 가르마를 드러낼 때만 — PARTING_BANGS · PARTING_HAIR)" % (where, tag, w, pt, bangs, hair))


def hair_fill(d, which):
    """which = {카드 열쇠: {1, 2}} — 그 안의 사는 세계마다 가르마 · 머리 길이를 새로 적는다(있던 값은 지우고). 고르게: 이 표 전체에서 지금 적힌 수가 적은 값부터, 같으면 해시.
    1안은 look.worlds.<세계>.silhouette, 2안은 look.alt.worlds.<세계>.silhouette(1안과 같으면 안 적고, 2안에 둘 수 없는데 1안에 있으면 빈 글 — 「2안엔 없음」). 바뀐 수 {칸:값: 수}"""
    rows = {r[0]: r for r in todo_cards(d)}
    for k, vs in which.items():   # 지울 것 먼저 — 수를 셀 때 옛 값이 끼지 않게
        lk = rows[k][1]
        for w in rows[k][3]:
            if 1 in vs:
                for ax in HAIR_DETAIL:
                    (((lk.get("worlds") or {}).get(w) or {}).get("silhouette") or {}).pop(ax, None)
            if 2 in vs:
                for ax in HAIR_DETAIL:
                    ((((lk.get("alt") or {}).get("worlds") or {}).get(w) or {}).get("silhouette") or {}).pop(ax, None)
    cnt = {ax: {} for ax in HAIR_DETAIL}
    for k, (key, lk, chain, lived, tier) in rows.items():
        for w in lived:
            for L in [eff_look(chain, w)] + ([alt_look(chain, w)] if lk.get("alt") else []):
                for ax in HAIR_DETAIL:
                    v = L["silhouette"].get(ax)
                    if v:
                        cnt[ax][v] = cnt[ax].get(v, 0) + 1
    made = {}
    slots = sorted(((k, w) for k in which for w in rows[k][3]), key=lambda t: hkey(t[0] + "|" + t[1] + "|hair10"))
    for k, w in slots:
        key, lk, chain, lived, tier = rows[k]
        for v in sorted(which[k]):
            if v == 2 and not lk.get("alt"):
                continue
            L = eff_look(chain, w) if v == 1 else alt_look(chain, w)
            one = eff_look(chain, w)["silhouette"]
            hair, bangs = L["silhouette"].get("hair"), L["silhouette"].get("bangs")
            for ax, opts in (("hair_length", LENGTH_FOR.get(hair, ())), ("parting", parting_opts(hair, bangs))):
                val = min(opts, key=lambda x: (cnt[ax].get(x, 0), hkey("%s|%s|%d|%s|%s" % (k, w, v, ax, x)))) if opts else None
                if val:
                    cnt[ax][val] = cnt[ax].get(val, 0) + 1
                    made[ax + ":" + val] = made.get(ax + ":" + val, 0) + 1
                if v == 1:
                    if val:
                        lk.setdefault("worlds", {}).setdefault(w, {}).setdefault("silhouette", {})[ax] = val
                else:
                    box = lk["alt"].setdefault("worlds", {}).setdefault(w, {}).setdefault("silhouette", {})
                    if val and val != one.get(ax):
                        box[ax] = val
                    elif not val and one.get(ax):
                        box[ax] = ""
        if 1 in which[k] and not lk.get("hairdetail"):
            lk["hairdetail"] = "2026-11-29"
            lk["why"] = (lk.get("why") or "").rstrip() + " · 2026-11-29 가르마 · 머리 길이(core v10, tools/element-design.py hairdetail — 앞머리가 드러낼 때 가르마, 길이 없는 헤어스타일에 길이)"
    return made


def hair_summary(made):
    return "가르마 · 머리 길이 — " + (" ".join("%s %d" % x for x in sorted(made.items())) or "없음")


def hairdetail_cmd(keys=None, only2=False, dry=False):
    """가르마 · 머리 길이 채우기 — 이름이 없으면 그림이 하나도 없고 아직 안 채운(look.hairdetail 없는) 카드의 1안 · 2안(--only2 면 2안이 있고 기본 화풍 새 판에 그림이 없는 카드 전부의 2안만),
    이름을 주면 그 카드(그린 카드도 — 시킬 때만)"""
    import json
    d = roster.design()
    img = roster.read("img").get("img", {})
    rows = todo_cards(d)
    if keys:
        known = {r[0] for r in rows}
        bad = [k for k in keys if k not in known]
        if bad:
            print("모르는 카드: " + " ".join(bad)); return 1
        which = {k: ({2} if only2 else {1, 2}) for k in keys}
    else:
        if only2:   # 2안만 — 옛 판 그림은 2안을 막지 않는다(2026-11-29 기본 화풍 새 판)
            which = {r[0]: {2} for r in rows if r[1].get("alt") and not drawn_new(img, r[0])}
        else:
            which = {r[0]: {1, 2} for r in rows if not drawn_any(img, r[0]) and not r[1].get("hairdetail")}
    if not which:
        print("가르마 · 머리 길이 — 채울 카드가 없다(이미 채웠거나 그림이 있는 카드)"); return 0
    made = hair_fill(d, which)
    errs, _ = check(d)
    if errs:
        print("규칙에 걸린다 — 쓰지 않는다:\n  " + "\n  ".join(errs)); return 1
    if not dry:
        with open(roster.path("element-design"), "w", encoding="utf-8") as fo:
            fo.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    print("%s%s — %d 카드: %s" % (hair_summary(made), " (보기만)" if dry else "", len(which), " ".join(sorted(which))))
    return 0


# ── 의상 디테일(2026-11-29) ──────────────────────────────────────────────────────
# 사용자 「가장 눈에 띄는 변화는 실루엣이나 체형, 외모, 머리스타일에 변화를 주는거라 그쪽도 더 늘려보자」 → 「응 추천대로해주고, 실루엣은 아까 위에 추천한거처럼 의상디테일 칸도 넣자.」
# 실루엣 하나가 의상 전체를 정하던 것에 몸 부위 디테일 둘(lib/prompt-spec.js OUTFIT_DETAILS — 부위 여덟 × 세계마다 여섯 ~ 일곱)을 더한다.
# 1안 look.worlds.<세계>.outfit_detail · 2안 look.alt.worlds.<세계>.outfit_detail = ['<부위>.<열쇠>', '<부위>.<열쇠>'] — 다른 부위 둘, 그 세계 실루엣과 부딪치지 않는 것(not · partNot).
# 주민은 물건이 의상을 이끈다 — 마감 부위(citizen: true — 소매 · 목선 · 허리 · 다리)에서만. 2안은 1안과 같은 디테일을 하나도 두지 않는다. 그 사람 것만(아래 층이 안 물려받는다).
# 1안은 그림이 하나도 없는 카드만(그린 카드 1안 지시문은 기록 그대로), 2안은 새 판에 그림 없는 카드 전부. 고르기는 hair_fill 처럼 적힌 수가 적은 것부터(같으면 해시).
_OD = {}


def detail_vocab():
    """OUTFIT_DETAILS(lib/prompt-spec.js) — node 한 번, 담아 둔다"""
    if not _OD:
        import json, subprocess
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        js = ("const fs=require('fs'),vm=require('vm'),path=require('path'),R=process.argv[1];const ctx={window:{}};vm.createContext(ctx);"
              "for(const f of ['lib/prompt-spec.js','lib/look-spec.js'])vm.runInContext(fs.readFileSync(path.join(R,f),'utf8'),ctx);"
              "const T=ctx.window.AtelierSpec;process.stdout.write(JSON.stringify(T.OUTFIT_DETAILS||{}))")
        r = subprocess.run(["node", "-e", js, root], capture_output=True, text=True, check=True)
        od = json.loads(r.stdout)
        rows = {}
        for w in WORLDS:
            for pt in od.get("parts") or []:
                for o in (od.get(w) or {}).get(pt["key"]) or []:
                    rows[(w, pt["key"] + "." + o["key"])] = {"part": pt["key"], "citizen": bool(pt.get("citizen")),
                                                            "not": set(o.get("not") or []) | set(((od.get("partNot") or {}).get(w) or {}).get(pt["key"]) or [])}
        _OD.update({"rows": rows, "parts": [pt["key"] for pt in od.get("parts") or []]})
    return _OD


def detail_ok(w, ids, sil, citizen):
    """한 안의 디테일 — 오류 글 목록(빈 것이 옳다)"""
    rows, out = detail_vocab()["rows"], []
    if not isinstance(ids, list) or len(ids) != 2 or not all(isinstance(x, str) for x in ids):
        return ["둘(['<부위>.<열쇠>', …])이어야 한다 — %r" % (ids,)]
    rs = [rows.get((w, x)) for x in ids]
    for x, r in zip(ids, rs):
        if not r:
            out.append("%s 는 %s 디테일 표에 없다" % (x, w))
        elif citizen and not r["citizen"]:
            out.append("%s — 주민은 마감 부위(소매 · 목선 · 허리 · 다리)만(물건이 의상을 이끈다)" % x)
        elif sil and sil in r["not"]:
            out.append("%s 는 실루엣 %s 와 부딪친다" % (x, sil))
    if all(rs) and rs[0]["part"] == rs[1]["part"]:
        out.append("둘이 같은 부위(%s)" % rs[0]["part"])
    return out


def detail_sils(look, w, sil1):
    """(1안 실루엣, 2안 실루엣) — 근본 · 가문주는 sil.<세계>, 주민 1안은 없음, 2안은 alt.worlds.<세계>.sil(없으면 1안 것)"""
    one = (sil1 or {}).get(w) or ""
    two = ((((look.get("alt") or {}).get("worlds") or {}).get(w) or {}).get("sil")) or one
    return one, two


def check_outfit_detail(where, look, lived, citizen, sil1, errs):
    """의상 디테일 — 꼴 · 표 · 다른 부위 · 주민 부위 · 실루엣 부딪침 · 2안은 1안과 겹치는 디테일 없음"""
    if not isinstance(look, dict):
        return
    for w in lived:
        one, two = detail_sils(look, w, sil1)
        d1 = (((look.get("worlds") or {}).get(w) or {}).get("outfit_detail"))
        d2 = ((((look.get("alt") or {}).get("worlds") or {}).get(w) or {}).get("outfit_detail"))
        if d1 is not None:
            errs += ["%s %s 의상 디테일 %s" % (where, w, e) for e in detail_ok(w, d1, one, citizen)]
        if d2 is not None:
            errs += ["%s 2안 %s 의상 디테일 %s" % (where, w, e) for e in detail_ok(w, d2, two, citizen)]
            if isinstance(d1, list) and isinstance(d2, list) and set(d1) & set(d2):
                errs.append("%s 2안 %s 의상 디테일이 1안과 겹친다 — %s" % (where, w, ", ".join(sorted(set(d1) & set(d2)))))


def detail_rows(d):
    """(카드 열쇠, 제 look, 사는 세계, 주민인가, 1안 sil 표)"""
    out = []
    for n in d["nations"]:
        out.append((n["key"], n["look"], list(WORLDS), False, n.get("sil") or {}))
        for f in n.get("families") or []:
            fk = n["key"] + roster.SEP + f["key"]
            out.append((fk, f["look"], list(WORLDS), False, f.get("sil") or {}))
            for c in f.get("citizens") or []:
                out.append((fk + roster.SEP + c["key"], c["look"], [w for w in WORLDS if w in (c.get("worlds") or [])], True, {}))
    return out


def detail_fill(d, which, only=None):
    """which = {카드 열쇠: {1, 2}} — 그 안의 사는 세계마다 의상 디테일 둘을 새로 적는다(있던 값은 지우고). 바뀐 수 {부위: 수}.
    only = {카드 열쇠: {세계}} 를 주면 그 세계만(2026-12-07 silalt — 새 2안 실루엣과 부딪치는 자리만)"""
    od = detail_vocab()
    rows = {r[0]: r for r in detail_rows(d)}
    inw = lambda k, w: only is None or w in (only.get(k) or ())
    for k, vs in which.items():
        lk = rows[k][1]
        for w in [w for w in rows[k][2] if inw(k, w)]:
            if 1 in vs:
                (((lk.get("worlds") or {}).get(w)) or {}).pop("outfit_detail", None)
            if 2 in vs:
                ((((lk.get("alt") or {}).get("worlds") or {}).get(w)) or {}).pop("outfit_detail", None)
    cnt = {}
    for key, lk, lived, cit, sil1 in rows.values():
        for w in lived:
            for box in (((lk.get("worlds") or {}).get(w) or {}), ((((lk.get("alt") or {}).get("worlds") or {}).get(w)) or {})):
                for x in box.get("outfit_detail") or []:
                    cnt[(w, x)] = cnt.get((w, x), 0) + 1
    made = {}
    slots = sorted(((k, w) for k in which for w in rows[k][2] if inw(k, w)), key=lambda t: hkey(t[0] + "|" + t[1] + "|detail"))
    for k, w in slots:
        key, lk, lived, cit, sil1 = rows[k]
        one, two = detail_sils(lk, w, sil1)
        for v in sorted(which[k]):
            if v == 2 and not lk.get("alt"):
                continue
            sil = one if v == 1 else two
            avoid = set((((lk.get("worlds") or {}).get(w) or {}).get("outfit_detail")) or []) if v == 2 else set()
            cand = [x for (ww, x), r in od["rows"].items() if ww == w and x not in avoid and (not cit or r["citizen"]) and not (sil and sil in r["not"])]
            order = lambda x: (cnt.get((w, x), 0), hkey("%s|%s|%d|%s" % (k, w, v, x)))
            a = min(cand, key=order)
            b = min([x for x in cand if od["rows"][(w, x)]["part"] != od["rows"][(w, a)]["part"]], key=order)
            pick = sorted([a, b], key=lambda x: od["parts"].index(x.split(".")[0]))   # 부위 차례(소매 → … → 다리)
            for x in pick:
                cnt[(w, x)] = cnt.get((w, x), 0) + 1
                made[x.split(".")[0]] = made.get(x.split(".")[0], 0) + 1
            box = lk.setdefault("worlds", {}).setdefault(w, {}) if v == 1 else lk["alt"].setdefault("worlds", {}).setdefault(w, {})
            box["outfit_detail"] = pick
        if 1 in which[k] and not lk.get("outfitdetail"):
            lk["outfitdetail"] = "2026-11-29"
            lk["why"] = (lk.get("why") or "").rstrip() + " · 2026-11-29 의상 디테일(tools/element-design.py outfitdetail — 실루엣 뒤 몸 부위 디테일 둘)"
    return made


def detail_summary(made):
    return "의상 디테일 — " + (" ".join("%s %d" % x for x in sorted(made.items())) or "없음")


def outfitdetail_cmd(keys=None, only2=False, dry=False):
    """의상 디테일 채우기 — 이름이 없으면 그림이 하나도 없는 카드의 1안(아직 안 채운 것) · 2안이 있고 새 판에 그림 없는 카드 전부의 2안(--only2 면 2안만), 이름을 주면 그 카드(그린 카드도 — 시킬 때만)"""
    import json
    d = roster.design()
    img = roster.read("img").get("img", {})
    rows = detail_rows(d)
    if keys:
        known = {r[0] for r in rows}
        bad = [k for k in keys if k not in known]
        if bad:
            print("모르는 카드: " + " ".join(bad)); return 1
        which = {k: ({2} if only2 else {1, 2}) for k in keys}
    else:
        which = {}
        for k, lk, lived, cit, sil1 in rows:
            vs = set()
            if not only2 and not drawn_any(img, k) and not lk.get("outfitdetail"):
                vs.add(1)
            if lk.get("alt") and not drawn_new(img, k):
                vs.add(2)
            if vs:
                which[k] = vs
    if not which:
        print("의상 디테일 — 채울 카드가 없다"); return 0
    made = detail_fill(d, which)
    errs, _ = check(d)
    if errs:
        print("규칙에 걸린다 — 쓰지 않는다:\n  " + "\n  ".join(errs[:40])); return 1
    if not dry:
        with open(roster.path("element-design"), "w", encoding="utf-8") as fo:
            fo.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    n1 = sum(1 for v in which.values() if 1 in v)
    print("%s%s — %d 카드(1안 %d · 2안 %d)" % (detail_summary(made), " (보기만)" if dry else "", len(which), n1, sum(1 for v in which.values() if 2 in v)))
    return 0


# ── 가슴 재단(2026-12-09 사용자 「세계컷, 일상컷 공통 의상중에 언더붑이나 사이드붑의상도 있음 좋겠는데」 → 「모든 공방」) ─────────────────────────────
# 세계컷 설계(우리 1안 · 2안)마다 chest — cleavage(기본, 비면 이것) · underboob · sideboob. 1안 look.worlds.<세계>.chest · 2안 look.alt.worlds.<세계>.chest(그 사람 것만).
# 글(영어)은 lib/prompt-spec.js CHEST(공방 공통), 조립은 lib/prompt-element.js chestCut — 노출 글의 「(natural )cleavage」 마디만 바꾼다(메카 가슴 창도 같은 함수).
# 고른 그림이 있는 설계는 손대지 않는다 — 1안은 drawn_any(어느 판이든 그림), 2안은 drawn_new(새 판에 그림)면 잠김(다른 칸과 같은 잠금).
# 나누기는 카드(설계표 차례) → 세계(WORLDS) → 안(1 → 2) 차례로, 몫(CHEST_SHARE — 다섯에 하나 · 하나 · 셋)에 비해 가장 덜 쓴 것(같으면 cleavage → underboob → sideboob).
# 같은 세계 1안 · 2안은 같은 언더붑 · 사이드붑이 되지 않는다. 난수 없음 — 다시 돌려도 같다. 적힌 자리(cleavage 도 적는다 — 「정한 자리」)는 그대로, --redo 면 잠기지 않은 자리를 지우고 다시.
CHEST_KEYS = ("cleavage", "underboob", "sideboob")
CHEST_SHARE = {"cleavage": 3, "underboob": 1, "sideboob": 1}


def check_chest(where, look, lived, errs):
    """가슴 재단 — 값 · 사는 세계 · 같은 세계 1안 · 2안이 같은 언더붑 · 사이드붑 아님"""
    if not isinstance(look, dict):
        return
    for tag, ws in (("", look.get("worlds") or {}), (" 2안", ((look.get("alt") or {}).get("worlds")) or {})):
        for w, box in ws.items():
            v = (box or {}).get("chest")
            if v is None:
                continue
            if v not in CHEST_KEYS:
                errs.append("%s%s %s 가슴 재단 %r 는 %s 중 하나" % (where, tag, w, v, " · ".join(CHEST_KEYS)))
            if w not in lived:
                errs.append("%s%s 가슴 재단 — %s 는 사는 세계가 아니다" % (where, tag, w))
    for w in lived:
        c1 = (((look.get("worlds") or {}).get(w) or {}).get("chest"))
        c2 = ((((look.get("alt") or {}).get("worlds") or {}).get(w) or {}).get("chest"))
        if c1 and c1 == c2 and c1 != "cleavage":
            errs.append("%s %s 가슴 재단 — 1안 · 2안이 둘 다 %s" % (where, w, c1))


def chest_slots(d, img):
    """잠기지 않은 자리 [(카드 열쇠, 세계, 안, 그 칸 dict 를 여는 함수)] — 카드 → 세계 → 안 차례"""
    out = []
    for k, lk, lived, cit, sil1 in detail_rows(d):
        for w in lived:
            if not drawn_any(img, k):
                out.append((k, w, 1, lk))
            if lk.get("alt") and not drawn_new(img, k):
                out.append((k, w, 2, lk))
    return out


def chest_box(lk, w, v):
    return lk.setdefault("worlds", {}).setdefault(w, {}) if v == 1 else lk["alt"].setdefault("worlds", {}).setdefault(w, {})


def chest_fill(d, img, redo=False):
    """잠기지 않은 자리에 chest — 바뀐 수 {값: 수}. 적힌 자리는 그대로(redo 면 지우고 다시)"""
    slots = chest_slots(d, img)
    if redo:
        for k, w, v, lk in slots:
            chest_box(lk, w, v).pop("chest", None)
    cnt = {x: 0 for x in CHEST_KEYS}
    for k, w, v, lk in slots:
        x = chest_box(lk, w, v).get("chest")
        if x in cnt:
            cnt[x] += 1
    made, cards = {}, set()
    for k, w, v, lk in slots:
        box = chest_box(lk, w, v)
        if box.get("chest") in CHEST_KEYS:
            continue
        other = chest_box(lk, w, 3 - v).get("chest") if (v == 1 and lk.get("alt")) or v == 2 else None
        cand = [x for x in CHEST_KEYS if x == "cleavage" or x != other]
        x = min(cand, key=lambda x: ((cnt[x] + 1) / CHEST_SHARE[x], CHEST_KEYS.index(x)))
        box["chest"] = x
        cnt[x] += 1
        made[x] = made.get(x, 0) + 1
        cards.add(k)
    for k, w, v, lk in slots:
        if k in cards and lk.get("chestcut") != "2026-12-09":
            lk["chestcut"] = "2026-12-09"
            lk["why"] = (lk.get("why") or "").rstrip() + " · 2026-12-09 가슴 재단(tools/element-design.py chest — 세계컷 1안 · 2안 cleavage · underboob · sideboob)"
    return made, cnt


# 낱말 상한(2026-12-09 둘째 지시 — 「바뀐 지시문이 상한을 넘으면 그 설계는 cleavage」): 기본 화풍 세계컷(칸 꼴)이 tests/prompt-sections.cjs 상한
# (1000 + 늘어난 화풍 낱말)을 넘는 언더붑 · 사이드붑 자리 — [[카드, 세계, 안]]. 기질 없이 잰다(그 검사와 같이 — 기질 자세는 기질 전에 상한 안이면 안으로 줄인다)
CHEST_CAP_JS = ("const fs=require('fs'),vm=require('vm'),path=require('path'),R=process.argv[1];const ctx={window:{}};vm.createContext(ctx);"
                "for(const f of ['lib/prompt-spec.js','lib/look-spec.js','lib/casual-tree.js','lib/casual-tree-v2.js','lib/prompt-element.js'])vm.runInContext(fs.readFileSync(path.join(R,f),'utf8'),ctx);"
                "const P=ctx.window.AtelierPrompt,S=JSON.parse(fs.readFileSync(path.join(R,'data/style.json'),'utf8')),D=JSON.parse(fs.readFileSync(0,'utf8'));"
                "const cap=1000+Math.max(0,P.splitNo(P.shortStyle(S,S['default'])).text.split(/\\s+/).length-82),out=[];"
                "for(const k of P.cards(D))for(const w of P.worldsOf(D,k))for(const v of [1,2]){const c=P.card(D,k,{variant:v});if(!c||P.variantOf(c,w)!==v)continue;const x=P.chestOf(c,w);if(!x||x==='cleavage')continue;"
                "if(P.build(D,S,k,w,{variant:v}).split(/\\s+/).length>=cap)out.push([k,w,v]);}process.stdout.write(JSON.stringify(out))")


def chest_over_cap(d):
    import json, subprocess
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    r = subprocess.run(["node", "-e", CHEST_CAP_JS, root], input=json.dumps(d), capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def chest_cmd(redo=False, dry=False):
    import json
    d = roster.design()
    img = roster.read("img").get("img", {})
    made, cnt = chest_fill(d, img, redo=redo)
    rows = {r[0]: r[1] for r in detail_rows(d)}
    over = chest_over_cap(d)
    for k, w, v in over:   # 상한을 넘는 자리는 cleavage(같은 세계 다른 안은 그대로)
        box = chest_box(rows[k], w, v)
        made[box["chest"]] = made.get(box["chest"], 0) - 1; cnt[box["chest"]] -= 1
        box["chest"] = "cleavage"; made["cleavage"] = made.get("cleavage", 0) + 1; cnt["cleavage"] += 1
    if over:
        print("낱말 상한을 넘어 cleavage 로: " + " · ".join("%s %s %d안" % tuple(x) for x in over))
    if not made:
        print("가슴 재단 — 채울 자리가 없다"); return 0
    errs, _ = check(d)
    if errs:
        print("규칙에 걸린다 — 쓰지 않는다:\n  " + "\n  ".join(errs[:40])); return 1
    if not dry:
        with open(roster.path("element-design"), "w", encoding="utf-8") as fo:
            fo.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    print("가슴 재단%s — 새로 %s · 잠기지 않은 자리 전체 %s" % (" (보기만)" if dry else "", " ".join("%s %d" % (x, made.get(x, 0)) for x in CHEST_KEYS),
                                                  " ".join("%s %d" % (x, cnt[x]) for x in CHEST_KEYS)))
    return 0


# ── 2안 실루엣 다시(2026-12-07 세계컷 확장 둘째 — 사용자 「실루엣을 많이 늘려줘」) ─────────────────────────────
# 새 실루엣 서른여섯(lib/prompt-spec.js *_SILHOUETTES · SIL_POOLS)이 그려질 자리에 들어가게. 1안 sil 은 근본 · 가문주가 모두 그린 카드라 그대로다.
# 새 판에 그림 없는 카드(drawn_new 아님)의 2안 세계 실루엣만 — 그 카드 묶음(silPool)에서 1안 실루엣 · 가문주 실루엣을 빼고, 세계마다 1안 + 2안 전체에서 덜 쓴 것부터(같으면 해시, 다시 돌려도 같다).
# 바뀐 2안 실루엣과 부딪치는 2안 의상 디테일(not · partNot)만 그 세계에서 다시 고른다. 얼굴 · 머리 · 체형 · 고른 안은 그대로.
def silalt_cmd(dry=False):
    import json
    d = roster.design()
    img = roster.read("img").get("img", {})
    allrows = todo_cards(d)
    rows = [r for r in allrows if r[1].get("alt") and not drawn_new(img, r[0])]
    if not rows:
        print("2안 실루엣 — 바꿀 카드가 없다"); return 0
    info = bridge([r[0] for r in rows])
    mine = {r[0] for r in rows}
    cnt = {w: {} for w in WORLDS}
    def bump(w, s, n=1):
        if s:
            cnt[w][s] = cnt[w].get(s, 0) + n
    for n in d["nations"]:   # 1안(근본 · 가문주)
        for w in WORLDS:
            bump(w, (n.get("sil") or {}).get(w))
        for f in n.get("families") or []:
            for w in WORLDS:
                bump(w, (f.get("sil") or {}).get(w))
    for key, lk, chain, lived, tier in allrows:   # 바꾸지 않는 2안
        if key not in mine:
            for w in lived:
                bump(w, ((((lk.get("alt") or {}).get("worlds") or {}).get(w)) or {}).get("sil"))
    before = {(r[0], w): (((r[1]["alt"].get("worlds") or {}).get(w)) or {}).get("sil") for r in rows for w in r[3]}
    by = {r[0]: r for r in rows}
    seats = sorted(before, key=lambda t: hkey(t[0] + "|" + t[1] + "|silalt"))
    for key, w in seats:
        ci = info["cards"][key]["worlds"][w]
        avoid = {ci["sil"], ci["lordSil"]}
        pool = [s for s in ci["pool"] if s and s not in avoid]
        pick = min(pool, key=lambda s: (cnt[w].get(s, 0), hkey(key + "|" + w + "|" + s)))
        by[key][1]["alt"].setdefault("worlds", {}).setdefault(w, {})["sil"] = pick
        bump(w, pick)
    changed = [(k, w) for (k, w) in seats if before[(k, w)] != by[k][1]["alt"]["worlds"][w]["sil"]]
    # 부딪치는 2안 의상 디테일만 다시
    rows_d = {r[0]: r for r in detail_rows(d)}
    redo = {}
    for k, w in changed:
        _, lk, lived, cit, sil1 = rows_d[k]
        one, two = detail_sils(lk, w, sil1)
        d2 = ((((lk.get("alt") or {}).get("worlds") or {}).get(w)) or {}).get("outfit_detail")
        if d2 is not None and detail_ok(w, d2, two, cit):
            redo.setdefault(k, set()).add(w)
    made = detail_fill(d, {k: {2} for k in redo}, only=redo) if redo else {}
    for k in {k for k, _ in changed}:
        a = by[k][1]["alt"]
        if "silalt" not in (a.get("why") or ""):
            a["why"] = (a.get("why") or "").rstrip() + " · 2026-12-07 2안 실루엣 다시(tools/element-design.py silalt — 세계컷 확장 둘째, 새 실루엣 서른여섯)"
    errs, _ = check(d)
    if errs:
        print("규칙에 걸린다 — 쓰지 않는다:\n  " + "\n  ".join(errs[:40])); return 1
    if not dry:
        with open(roster.path("element-design"), "w", encoding="utf-8") as fo:
            fo.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    new_keys = {}
    try:
        import subprocess
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        js = ("const fs=require('fs'),vm=require('vm'),path=require('path'),R=process.argv[1];const ctx={window:{}};vm.createContext(ctx);"
              "vm.runInContext(fs.readFileSync(path.join(R,'lib/prompt-spec.js'),'utf8'),ctx);const S=ctx.window.AtelierSpec.SILHOUETTES;"
              "process.stdout.write(JSON.stringify(Object.fromEntries(Object.keys(S).map(w=>[w,S[w].map(x=>x.key)]))))")
        new_keys = json.loads(subprocess.run(["node", "-e", js, root], capture_output=True, text=True, check=True).stdout)
    except Exception:   # noqa: BLE001 — 요약 숫자만
        pass
    fresh = sum(1 for k, w in seats if by[k][1]["alt"]["worlds"][w]["sil"] in (new_keys.get(w) or [])[-12:])
    print("2안 실루엣%s — %d 카드 · %d 자리 중 %d 자리 바뀜(새 실루엣 %d 자리) · 부딪친 2안 의상 디테일 %d 자리 다시(%s)" % (
        " (보기만)" if dry else "", len(rows), len(seats), len(changed), fresh, sum(len(v) for v in redo.values()), detail_summary(made)))
    return 0


# ── 2안 색 구성(2026-12-07 사용자 「세계컷 설계 1,2 안의 색상 구성을 다르게 해줘. 삼국공방처럼」 → 「같은 계열 안에서 바꾸기」) ──────────────
# 삼국 공방 palette_personal(계열 · shade · 금속 · 덧색 — 세 칸 모두 1안과 다르게)을 원소 꼴로. 원소 팔레트는 설계표 palette.en 글이라 자리를 낱말로 고른다:
# 2안 세계마다 look.alt.worlds.<세계>.palette = {lead: 팔레트 색 글 그대로, shade: PALETTE_ALT.shades 열쇠, metal: PALETTE_ALT.metals 열쇠, accent: 팔레트 색 글 그대로}.
# 고를 수 있는 것(1안 첫 색 · 1안 덧색 · 1안 금속 빼기, 가문주 · 주민은 가문 팔레트가 바탕이고 덧색은 나라 팔레트 색 먼저)은 조립기 paletteParts 가 정한다 — 같은 낱말 나누기.
# 고르기 — 주색은 1안 덧색 · 1안 첫 색과 같은 색 낱말을 피하고 그 카드 다른 세계 주색을 피해서, 명도 · 금속은 전체에서 덜 쓴 것부터(그 카드 다른 세계 것 피함), 덧색은 주색과 다른 색. 같으면 해시.
# 그 세계에서 2안 그림을 고른 자리(look.pick.<세계> = 2 — 그림 등록이 기록에서 맞춘다)는 건너뛴다(사용자 지시 — 2안 그림이 있는 자리만 잠금). 1안은 글자 하나 안 바뀐다.
PAL_JS = r"""
const fs = require('fs'), vm = require('vm'), path = require('path'), R = process.argv[1];
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/prompt-element.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx);
const T = ctx.window.AtelierSpec, P = ctx.window.AtelierPrompt, D = JSON.parse(fs.readFileSync(0, 'utf8'));
const out = { shades: T.PALETTE_ALT.shades, metals: T.PALETTE_ALT.metals.map(m => ({ key: m.key, tone: m.tone })), cards: {} };
for (const k of P.cards(D)) {
  const c = P.card(D, k, { variant: 2 }), o = { parts: P.paletteParts(c), errs: {} };
  for (const w of P.worldsOf(D, k)) { const e = P.paletteAltErrors(c, w); if (e.length) o.errs[w] = e; }
  out.cards[k] = o;
}
process.stdout.write(JSON.stringify(out));
"""


def pal_bridge(doc):
    import json, subprocess
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    r = subprocess.run(["node", "-e", PAL_JS, root], input=json.dumps(doc), capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def alt_box(lk, w):
    return ((((lk.get("alt") or {}).get("worlds") or {}).get(w)) or {})


def check_palette(doc, errs):
    """2안 색 구성 — 적힌 자리만(조립기 paletteAltErrors 로). 없으면 node 를 부르지 않는다"""
    try:
        rows = todo_cards(doc)
    except (KeyError, TypeError, AttributeError):
        return
    if not any(isinstance(lk, dict) and alt_box(lk, w).get("palette") for _, lk, _, lived, _ in rows for w in lived):
        return
    try:
        info = pal_bridge(doc)
    except Exception as e:   # noqa: BLE001 — 꼴이 망가진 표는 다른 검사가 걸린다
        errs.append("2안 색 구성 — 조립기를 못 돌렸다: %s" % str(e)[:200]); return
    for key, lk, _, lived, _ in rows:
        for w in lived:
            p = alt_box(lk, w).get("palette")
            if p is None:
                continue
            if not isinstance(p, dict):
                errs.append("%s 2안 %s 색 구성은 {lead, shade, metal, accent}" % (key, w)); continue
            for e in ((info["cards"].get(key) or {}).get("errs") or {}).get(w) or []:
                errs.append("%s 2안 %s 색 구성 — %s" % (key, w, e))


def palette_cmd(keys=None, redo=False, dry=False, fix=False):
    import json
    d = roster.design()
    rows = todo_cards(d)
    if keys:
        known = {r[0] for r in rows}
        bad = [k for k in keys if k not in known]
        if bad:
            print("모르는 카드: " + " ".join(bad)); return 1
        rows = [r for r in rows if r[0] in keys]
    info = pal_bridge(d)
    seats, skip2 = [], []
    for key, lk, chain, lived, tier in rows:
        if not lk.get("alt"):
            continue
        for w in lived:
            if (lk.get("pick") or {}).get(w) == 2:
                skip2.append((key, w)); continue
            if alt_box(lk, w).get("palette") and not redo and not (fix and (((info["cards"].get(key) or {}).get("errs") or {}).get(w))):
                continue
            seats.append((key, lk, w))
    for key, lk, w in seats:
        alt_box(lk, w).pop("palette", None)
    if not seats:
        print("2안 색 구성 — 채울 자리가 없다(2안 그림을 고른 자리 %d 는 그대로)" % len(skip2)); return 0
    cnt = {"shade": {}, "metal": {}}
    for _, lk, _, lived, _ in todo_cards(d):
        for w in lived:
            p = alt_box(lk, w).get("palette")
            if p:
                for ax in cnt:
                    cnt[ax][p[ax]] = cnt[ax].get(p[ax], 0) + 1
    shades = info["shades"]
    for key, lk, w in sorted(seats, key=lambda t: hkey(t[0] + "|" + t[2] + "|palette")):
        P = info["cards"][key]["parts"]
        if not P:
            continue
        I = P["info"]
        other = [alt_box(lk, x).get("palette") for x in (lk.get("alt") or {}).get("worlds") or {} if x != w]
        other = [p for p in other if p]
        used = lambda ax: {p[ax] for p in other}
        h1 = {h for x in P["leads1"] for h in (I.get(x) or {}).get("hues", [])}
        # 고를 수 있는 짝(조립기 paletteParts.ok — 덧색이 주색 · 둘째 색 · 금속 · 1안 덧색과 다른 갈래, 2026-12-07)만
        ok = P["ok"]
        lopts = [x for x in P["leadOpts"] if ok.get(x)]
        lead = min(lopts, key=lambda x: (x in P["accents1"], bool(set(I[x]["hues"]) & h1), x in used("lead"), hkey(key + "|" + w + "|lead|" + x)))
        sopts = [s["key"] for s in shades if s["key"] in I[lead]["shades"]]   # 조립기 palShades(톤 말 겹침 · 어둡고 밝음)
        shade = min(sopts, key=lambda s: (cnt["shade"].get(s, 0) + (3 if s in used("shade") else 0), hkey(key + "|" + w + "|shade|" + s)))
        aopts = list(ok[lead])
        lh = set(I[lead]["hues"])
        accent = min(aopts, key=lambda a: (a not in P["extra"], bool(set((I.get(a) or {}).get("hues", [])) & lh), a in used("accent"), -len(ok[lead][a]), hkey(key + "|" + w + "|accent|" + a)))
        metal = min(ok[lead][accent], key=lambda m: (cnt["metal"].get(m, 0) + (3 if m in used("metal") else 0), hkey(key + "|" + w + "|metal|" + m)))
        lk["alt"].setdefault("worlds", {}).setdefault(w, {})["palette"] = {"lead": lead, "shade": shade, "metal": metal, "accent": accent}
        cnt["shade"][shade] = cnt["shade"].get(shade, 0) + 1
        cnt["metal"][metal] = cnt["metal"].get(metal, 0) + 1
    for key in {s[0] for s in seats}:
        a = [r[1] for r in rows if r[0] == key][0]["alt"]
        if "2안 색 구성" not in (a.get("why") or ""):
            a["why"] = (a.get("why") or "").rstrip() + " · 2026-12-07 2안 색 구성(tools/element-design.py palette — 사용자 「세계컷 설계 1,2 안의 색상 구성을 다르게 해줘. 삼국공방처럼」 → 「같은 계열 안에서 바꾸기」)"
    errs, _ = check(d)
    if errs:
        print("규칙에 걸린다 — 쓰지 않는다:\n  " + "\n  ".join(errs[:40])); return 1
    if not dry:
        with open(roster.path("element-design"), "w", encoding="utf-8") as fo:
            fo.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    fmt = lambda c: " ".join("%s %d" % kv for kv in sorted(c.items(), key=lambda kv: -kv[1]))
    print("2안 색 구성%s — %d 카드 · %d 자리(2안 그림을 고른 자리 %d 는 그대로) · 명도 %s · 금속 %s" % (" (보기만)" if dry else "", len({s[0] for s in seats}), len(seats), len(skip2), fmt(cnt["shade"]), fmt(cnt["metal"])))
    return 0


def set_pick(d, key, world, v):
    """look.pick.<세계> — 2 면 적고 1 이면 지운다. 바뀌었으면 True"""
    rows = {r[0]: r for r in todo_cards(d)}
    if key not in rows:
        raise SystemExit("모르는 카드: " + key)
    lk, lived = rows[key][1], rows[key][3]
    if world not in lived:
        raise SystemExit("%s 는 %s 에 안 산다" % (key, world))
    if v == 2 and not lk.get("alt"):
        raise SystemExit("%s 에 2안(look.alt)이 없다 — 먼저 python3 tools/element-design.py alt %s" % (key, key))
    pk = dict(lk.get("pick") or {})
    before = pk.get(world)
    if v == 2:
        pk[world] = 2
    else:
        pk.pop(world, None)
    if pk:
        lk["pick"] = pk
    else:
        lk.pop("pick", None)
    return before != pk.get(world)


def picks_from_records(d, rec_dir):
    """그림 저장소 records 의 기본 화풍 세계 그림 기록(<카드>/<세계>.<화풍>-ui.json)의 generation.design 으로 look.pick 을 맞춘다 — ours2 면 2, ours1 · gpt1 · gpt2 · gpt_free 면 1.
    기록이 없거나 design 칸이 없으면(옛 기록) 그대로. 바뀐 것 목록"""
    import json
    style = roster.read("style").get("default")
    changed = []
    for key, lk, chain, lived, tier in todo_cards(d):
        for w in lived:
            f = os.path.join(rec_dir, key, "%s.%s-ui.json" % (w, style))
            if not os.path.exists(f):
                continue
            try:
                with open(f, encoding="utf-8") as fi:
                    g = (json.load(fi).get("generation") or {}).get("design")
            except ValueError:
                continue
            if g == "ours2" and lk.get("alt"):
                if set_pick(d, key, w, 2):
                    changed.append("%s %s 2" % (key, w))
            elif g in ("ours1", "gpt1", "gpt2", "gpt_free") and (lk.get("pick") or {}).get(w) == 2:
                if set_pick(d, key, w, 1):
                    changed.append("%s %s 1" % (key, w))
    return changed


def pick_cmd(argv):
    """pick <카드> <세계> <1|2> · pick --records <records 폴더>"""
    import json
    d = roster.design()
    if len(argv) >= 2 and argv[0] == "--records":
        changed = picks_from_records(d, argv[1])
    elif len(argv) == 3 and argv[2] in ("1", "2"):
        changed = [" ".join(argv)] if set_pick(d, argv[0], argv[1], int(argv[2])) else []
    else:
        print(__doc__); return 2
    if changed:
        with open(roster.path("element-design"), "w", encoding="utf-8") as fo:
            fo.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    print("고른 안 — " + (" · ".join(changed) if changed else "달라진 것 없음"))
    return 0

# ── 세계컷 설계 다듬기(2026-12-10) ─────────────────────────────────────────────
# 사용자 「머리색은 우리가 예쁜데 얼굴이나 체형등의 설계가 안이뻐서 못쓴게 많아」 → 「1,2,3,4,5 해줘. 1안도 바꿔줘. 앞으로 그릴 가문,주민에도 적용해주고」.
# 기본 화풍(anime_25d_paint) 세계컷 225 자리에서 고른 결과(우리 1안 83 · 2안 81 · GPT 61): 센 얼굴 낱말이 0개면 76%, 1개 48%, 2개 33%, 3개 20%, 4개 16%, 5개 6% 뽑혔다.
# 딱딱한 체형 아홉은 19%(나머지 45%), 애교살 64% · 무거운 눈꺼풀 16%, 볼을 적은 안이 더 뽑혔고 GPT 가 이긴 그림은 거의 늘 볼을 적었다(도톰 26).
# 기본 화풍 판(NEW_STYLES)에 그림이 하나도 없는 카드(drawn_new 아님 — 근본 · 가문주 · 주민, 앞으로 더할 카드도)의 1안 · 2안 둘 다 — 옛 판 그림이 있는 1안도 다시 그릴 몫이라 바꾼다.
#   ① 센 얼굴 낱말(STRONG)은 세계마다 한 안에 하나까지(STRONG_MAX), 두 안 중 하나는 0  ② 덜 뽑힌 인상(IMP_BAN) · 표정(EXPR_BAN) 없음
#   ③ 볼 — 얼굴형 글에 볼이 없는 얼굴형(CHEEK_OF)은 cheeks 가 꼭 차고, 볼이 든 얼굴형(CHEEK_IN_SHAPE)엔 두지 않는다 · 눈매 디테일은 두 안 중 하나가 애교살, 무거운 눈꺼풀 없음
#   ④ 딱딱한 체형(BODY_HARD) 없음.  고치기는 `soften`(카드마다 다른 검사가 늘지 않을 때만), 새 2안(`alt`)도 같은 목록으로 고른다.
SOFTEN_DATE = "2026-12-10"
SOFTEN_QUOTE = "사용자 「1,2,3,4,5 해줘. 1안도 바꿔줘. 앞으로 그릴 가문,주민에도 적용해주고」"
STRONG = {"face_shape": ("angular", "diamond", "square_soft", "long"),
          "eyes": ("double_lid", "monolid_long", "cat", "deep_set", "phoenix", "narrow_upturned"),
          "brows": ("straight_thick", "low_heavy", "thick_arched", "angled_sharp", "arched_thin"),
          "nose": ("broad_soft", "upturned", "snub", "aquiline"),
          "lips": ("thin_bow", "soft_medium", "cat_mouth", "thin_long", "m_lip"),
          "eye_tilt": ("up",)}   # 뽑힌 비율이 평균(36%)보다 한참 낮은 값 — 얼굴형 15~35% · 눈 17~29% · 눈썹 10~31% · 코 21~30% · 입술 13~28% · 눈꼬리 올림 26%(내림 59%)
STRONG_MAX = 1
SOFT_PREF = {"face_shape": ("v_line", "heart", "round", "oval", "inverted_triangle", "baby_face"),
             "eyes": ("droopy_soft", "peach_blossom", "sleepy", "doe", "round_large", "hooded", "almond_wide", "fox"),
             "brows": ("feathered", "faint", "soft_round", "straight_short", "high_arched", "straight_thin"),
             "nose": ("small_button", "petite_straight", "high_bridge", "pointed_tip", "straight_narrow"),
             "lips": ("small_bow", "heart_full", "plush_pout", "downturned", "full_wide"),
             "eye_tilt": ("down", "level")}   # 잘 뽑힌 차례
IMP_BAN = ("provocative", "sharp", "stoic", "boyish", "languid", "femme_fatale", "icy", "androgynous", "fierce", "haughty", "mischievous")   # 0~26%
IMP_TO = {"provocative": "seductive", "sharp": "elegant", "stoic": "mysterious", "boyish": "cheerful", "languid": "dreamy", "femme_fatale": "seductive",
          "icy": "elegant", "androgynous": "elegant", "fierce": "regal", "haughty": "regal", "mischievous": "coquettish"}   # 결이 가까운 값
IMP_GOOD = ("cute", "shy", "coquettish", "seductive", "wistful", "soft", "dreamy", "mysterious", "regal", "decadent", "glamorous", "elegant", "innocent", "cheerful")
EXPR_BAN = ("focused", "cold_smile", "determined", "provocative", "mischievous", "half_smile")   # 8~27%
EXPR_TO = {"focused": "calm", "cold_smile": "gentle", "determined": "calm", "provocative": "smug", "mischievous": "playful", "half_smile": "soft_smile"}
EXPR_CALM = ("calm", "curious", "pensive", "flustered")   # 입꼬리가 처진 입(downturned)과 같이 둘 때 — 웃는 표정 말고
BODY_HARD = ("broad_strong", "muscular_curvy", "athletic", "athletic_hourglass", "lanky", "curvy_athletic", "strong_curvy", "lean_toned", "tall_statuesque")   # 8~27%
BODY_GOOD = ("petite_curvy", "tall_curvy", "petite", "pear_curvy", "hourglass", "petite_voluptuous", "busty_slender", "top_heavy_slim", "slender",
             "long_legged_curvy", "voluptuous", "wasp_waist", "willowy_curvy", "curvy", "soft_plush")
DETAIL_BAN = ("heavy_lids",)
DETAIL_GOOD = "aegyo_sal"


def soften_rows(d):
    """(카드 열쇠, look, 사슬, 사는 세계, 층, 1안 실루엣) — check 와 같은 차례. look 이 dict 가 아닌 카드는 건너뛴다(그 오류는 check 가 따로 건다)"""
    out = []
    ok = lambda x: isinstance(x, dict)
    for n in d.get("nations") or []:
        if ok(n.get("look")):
            out.append((n.get("key"), n["look"], [n["look"]], list(WORLDS), "root", n.get("sil") or {}))
        for f in n.get("families") or []:
            fk = "%s%s%s" % (n.get("key"), roster.SEP, f.get("key"))
            if ok(f.get("look")):
                out.append((fk, f["look"], [f["look"]], list(WORLDS), "lord", f.get("sil") or {}))
            for c in f.get("citizens") or []:
                if ok(c.get("look")):
                    out.append((fk + roster.SEP + str(c.get("key")), c["look"], [c["look"]] + ([f["look"]] if ok(f.get("look")) else []), [w for w in WORLDS if w in (c.get("worlds") or [])], "citizen", {}))
    return out


def strong_of(face):
    return [k for k, vs in STRONG.items() if face.get(k) in vs]


def card_errs(row):
    """한 카드의 설계 오류(check 의 카드 몫 — 얼굴 · 2안). soften 이 고친 뒤 늘었는지 본다"""
    key, lk, chain, lived, tier, sil1 = row
    errs = []
    if tier == "root":
        check_look(key, lk, True, errs)
        check_face_design(key, lk, WORLDS, errs)
    else:
        check_designed(key, lk, lived, tier == "lord", errs)
    check_alt(key, lk, lived, chain, sil1, errs)
    for w in lived:
        for v, f in variants_of(row, w):
            for axis, val, shapes in EYE_CLASH:
                if f.get(axis) == val and f.get("eyes") in shapes:
                    errs.append("%s %d안 %s %s %s 가 눈 모양 %s 와 부딪친다" % (key, v, w, axis, val, f.get("eyes")))
    return errs


def variants_of(row, w):
    """[(안, 그 세계 얼굴+실루엣 한 dict)]"""
    key, lk, chain = row[0], row[1], row[2]
    out = []
    for v, L in ((1, eff_look(chain, w)),) + (((2, alt_look(chain, w)),) if lk.get("alt") else ()):
        f = dict(L["face"]); f.update({"_" + k: x for k, x in L["silhouette"].items()})
        out.append((v, f))
    return out


def soften_errors(doc, img=None):
    """세계컷 설계 다듬기 규칙(2026-12-10) — 기본 화풍 판에 그림이 없는 카드만"""
    img = roster.read("img").get("img", {}) if img is None else img
    errs = []
    for row in soften_rows(doc):
        if drawn_new(img, row[0]):
            continue
        key, lk = row[0], row[1]
        a = lk.get("alt") or {}
        dets = [(lk.get("face") or {}).get("eye_detail")]
        if lk.get("alt"):
            d2 = (a.get("face") or {}).get("eye_detail")
            dets.append(dets[0] if d2 is None else d2)
        for v, dv in enumerate(dets, 1):
            if dv in DETAIL_BAN:
                errs.append("%s %d안 눈매 디테일 %s — 덜 뽑혔다(16%%), 애교살 · 긴 속눈썹 · 없음으로" % (key, v, dv))
        if DETAIL_GOOD not in dets:
            errs.append("%s 두 안 다 애교살(aegyo_sal)이 없다 — 한 안엔 둔다(뽑힌 비율 64%%)" % key)
        for w in row[3]:
            vs = variants_of(row, w)
            ns = [(v, strong_of(f)) for v, f in vs]
            for v, s in ns:
                if len(s) > STRONG_MAX:
                    errs.append("%s %d안 %s 센 얼굴 낱말 %d개(%s) — 한 안에 %d개까지" % (key, v, w, len(s), ", ".join("%s %s" % (k, dict(vs)[v][k]) for k in s), STRONG_MAX))
            if len(ns) == 2 and all(s for _, s in ns):
                errs.append("%s %s 두 안 모두 센 얼굴 낱말이 있다 — 한 안은 0개로" % (key, w))
            for v, f in vs:
                if f.get("impression") in IMP_BAN:
                    errs.append("%s %d안 덜 뽑힌 인상 %s" % (key, v, f["impression"]))
                if f.get("expr") in EXPR_BAN:
                    errs.append("%s %d안 덜 뽑힌 표정 %s" % (key, v, f["expr"]))
                if f.get("_body") in BODY_HARD:
                    errs.append("%s %d안 딱딱한 체형 %s — 덜 뽑혔다(19%%)" % (key, v, f["_body"]))
                fs, ck = f.get("face_shape"), f.get("cheeks")
                if fs in CHEEK_OF and ck not in CHEEK_OF[fs]:
                    errs.append("%s %d안 %s 볼이 비었거나 얼굴형 %s 와 안 맞는다(%s) — %s 중 하나" % (key, v, w, fs, ck, " · ".join(CHEEK_OF[fs])))
                elif fs in CHEEK_IN_SHAPE and ck:
                    errs.append("%s %d안 %s 얼굴형 %s 글에 볼이 이미 있다 — cheeks %s 를 뺀다" % (key, v, w, fs, ck))
    return [e + " (" + SOFTEN_DATE + " 세계컷 설계 다듬기 — tools/element-design.py soften)" for e in errs]


def soft_put(row, v, w, grp, k, val):
    """한 칸 넣기 — w 가 None 이면 카드 칸. val None 은 「없음」. 1안을 고칠 때 2안이 물려받지 않게 2안 값을 먼저 적어 둔다"""
    key, lk, chain, lived = row[0], row[1], row[2], row[3]
    a = lk.get("alt")
    if v == 1 and a is not None:
        for ww in ([w] if w else lived[:1]):
            cur2 = alt_look(chain, ww)[grp].get(k)
            if w:
                aw = (((a.get("worlds") or {}).get(w) or {}).get(grp) or {})
                if k not in aw and k not in (a.get(grp) or {}):
                    a.setdefault("worlds", {}).setdefault(w, {}).setdefault(grp, {})[k] = cur2 if cur2 is not None else ""
            elif k not in (a.get(grp) or {}):
                a.setdefault(grp, {})[k] = cur2 if cur2 is not None else ""
    if v == 1:
        box = (lk if w is None else lk.setdefault("worlds", {}).setdefault(w, {})).setdefault(grp, {})
        if val is None:
            box.pop(k, None)
        else:
            box[k] = val
        return
    box = (a if w is None else a.setdefault("worlds", {}).setdefault(w, {})).setdefault(grp, {})
    if w is None:   # 카드 칸 — 세계 칸이 덮지 않게
        for sub in (a.get("worlds") or {}).values():
            (sub.get(grp) or {}).pop(k, None)
    has1 = any(eff_look(chain, ww)[grp].get(k) for ww in ([w] if w else lived))
    if val is None:
        if has1:
            box[k] = ""
        else:
            box.pop(k, None)
    else:
        box[k] = val


def soften_card(row, cnt):
    """한 카드 다듬기 — 칸 하나씩 넣어 보고 카드 오류가 늘면 되돌린다. 고친 것 목록"""
    import json
    key, lk, chain, lived = row[0], row[1], row[2], row[3]
    base = set(card_errs(row))
    notes = []
    two = bool(lk.get("alt"))
    V = (1, 2) if two else (1,)

    def val(v, w, k, grp="face"):
        L = eff_look(chain, w) if v == 1 else alt_look(chain, w)
        return L[grp].get(k)

    def attempt(v, w, grp, k, cands, why):
        old = val(v, w or lived[0], k, grp)
        for x in cands:
            if x == old:
                continue
            snap = json.dumps(lk)
            soft_put(row, v, w, grp, k, x)
            if set(card_errs(row)) <= base:
                notes.append("%d안 %s%s %s→%s" % (v, (w + " ") if w else "", k, old, x if x is not None else "없음"))
                cnt[why] += 1
                return True
            lk.clear(); lk.update(json.loads(snap))
        return False

    def rot(salt, xs, top=3):
        xs = list(xs)
        if not xs:
            return xs
        i = hkey(key + "|soft|" + salt) % min(top, len(xs))
        return xs[i:i + 1] + xs[:i] + xs[i + 1:]

    w0 = lived[0]
    # 인상 · 표정 · 체형 · 눈썹 · 코 · 입술 — 카드 칸
    for v in V:
        o = 3 - v
        imp = val(v, w0, "impression")
        if imp in IMP_BAN:
            other = val(o, w0, "impression") if two else None
            attempt(v, None, "face", "impression", [IMP_TO.get(imp)] + rot("imp%d" % v, [x for x in IMP_GOOD if x != other]), "인상")
        ex = val(v, w0, "expr")
        if ex in EXPR_BAN and (v == 1 or "expr" in ((lk.get("alt") or {}).get("face") or {})):
            down = any(val(x, w0, "lips") == "downturned" for x in V)
            cands = [EXPR_TO[ex]] if not (down and EXPR_TO[ex] in SMILE_EXPR) else []
            attempt(v, None, "face", "expr", cands + rot("expr", EXPR_CALM), "표정")
        b = val(v, w0, "body", "silhouette")
        if b in BODY_HARD:
            other = val(o, w0, "body", "silhouette") if two else None
            attempt(v, None, "silhouette", "body", rot("body%d" % v, [x for x in BODY_GOOD if x != other], 5), "체형")
        for ax in ("brows", "nose", "lips"):
            cur = val(v, w0, ax)
            if cur not in STRONG[ax]:
                continue
            pool = [x for x in SOFT_PREF[ax] if not (two and x == val(o, w0, ax))]
            if ax == "lips":
                skin = val(v, w0, "skin_tone")
                smile = val(v, w0, "expr") in SMILE_EXPR
                pool = [x for x in pool if not (skin in DARK_SKIN and x in DARK_NO_LIPS) and not (smile and x == "downturned") and x not in NO_LAUGH_LIPS]
            attempt(v, None, "face", ax, rot(ax + str(v), pool), "센 낱말")
    # 세계 칸 — 눈 · 눈꼬리 · 얼굴형. 센 낱말이 적은 안을 0 으로, 다른 안은 하나까지
    for w in lived:
        def counts():
            return {v: strong_of(f) for v, f in variants_of(row, w)}
        c = counts()
        if two:
            z = 1 if (len(c[1]), hkey(key + w) % 2) < (len(c[2]), 1 - hkey(key + w) % 2) else 2
        else:
            z = 1

        def fix(v, limit, ax, keep_fox=True):
            c = counts()
            if len(c[v]) <= limit or ax not in c[v] and ax != "eyes":
                return
            f = dict(variants_of(row, w))
            other = f.get(3 - v, {}).get(ax) if two else None
            sigs = {(dict(variants_of(row, ww))[v].get("_hair"), dict(variants_of(row, ww))[v].get("face_shape"), dict(variants_of(row, ww))[v].get("eyes")) for ww in lived if ww != w}
            me = f[v]
            pool = []
            for x in SOFT_PREF[ax]:
                if x == other or (not keep_fox and x == "fox"):
                    continue
                t = dict(me, **{ax: x})
                if (t.get("_hair"), t.get("face_shape"), t.get("eyes")) in sigs:
                    continue
                if any(t.get(a2) == v2 and t.get("eyes") in sh for a2, v2, sh in EYE_CLASH):
                    continue
                pool.append(x)
            attempt(v, w, "face", ax, rot(ax + w + str(v), pool), "센 낱말")

        def settle(v, limit):
            for ax in ("eyes", "eye_tilt", "face_shape"):
                if ax in counts()[v]:
                    fix(v, limit, ax)
            if "eye_tilt" in counts()[v] and len(counts()[v]) > limit:   # 눈꼬리를 못 내리면(여우눈 — 내림과 부딪침) 눈을 다른 부드러운 눈으로 바꾸고 다시
                fix(v, limit, "eyes", keep_fox=False)
                fix(v, limit, "eye_tilt")
        # 0 으로 만들 안 — 센 낱말이 적은 안부터, 카드 칸(입술 등)이 남아 0 이 못 되면 다른 안
        for zz in ((z, 3 - z) if two else (1,)):
            settle(zz, 0)
            if not counts()[zz]:
                z = zz
                break
        for v in V:
            if v != z:
                settle(v, STRONG_MAX)
        # 볼 — 얼굴형에 맞게(도톰한 볼 먼저)
        for v in V:
            f = dict(variants_of(row, w))
            fs, ck = f[v].get("face_shape"), f[v].get("cheeks")
            other = f.get(3 - v, {}).get("cheeks") if two else None
            if fs in CHEEK_OF and ck not in CHEEK_OF[fs]:
                attempt(v, w, "face", "cheeks", [x for x in CHEEK_OF[fs] if x != other], "볼")
            elif fs in CHEEK_IN_SHAPE and ck:
                attempt(v, w, "face", "cheeks", [None], "볼")
    # 눈매 디테일 — 무거운 눈꺼풀 없이, 두 안 중 하나는 애교살
    d1 = val(1, w0, "eye_detail")
    d2 = val(2, w0, "eye_detail") if two else None
    if d1 in DETAIL_BAN:
        attempt(1, None, "face", "eye_detail", ([DETAIL_GOOD] if d2 != DETAIL_GOOD else []) + [None], "눈매")
    if two and d2 in DETAIL_BAN:
        attempt(2, None, "face", "eye_detail", ([DETAIL_GOOD] if val(1, w0, "eye_detail") != DETAIL_GOOD else []) + ["long_lashes", None], "눈매")
    dets = [val(x, w0, "eye_detail") for x in V]
    if DETAIL_GOOD not in dets:
        v = 1 if hkey(key + "|aegyo") % 2 == 0 or not two else 2
        if not attempt(v, None, "face", "eye_detail", [DETAIL_GOOD], "눈매") and two:
            attempt(3 - v, None, "face", "eye_detail", [DETAIL_GOOD], "눈매")
    return notes


def soften(dry=False, keys=None):
    """기본 화풍 판에 그림이 없는 카드(또는 이름 준 카드)의 1안 · 2안을 다듬는다 — 다시 돌리면 바뀜 0"""
    import json
    import collections
    d = roster.design()
    img = roster.read("img").get("img", {})
    rows = [r for r in soften_rows(d) if (r[0] in keys if keys else not drawn_new(img, r[0]))]
    cnt = collections.Counter()
    n = 0
    for row in rows:
        notes = soften_card(row, cnt)
        if notes:
            n += 1
            lk = row[1]
            lk["why"] = (lk.get("why") or "").rstrip() + " · %s 세계컷 설계 다듬기(기본 화풍 고른 결과 — %s): %s" % (SOFTEN_DATE, SOFTEN_QUOTE, ", ".join(notes))
    if not dry:
        with open(roster.path("element-design"), "w", encoding="utf-8") as fo:
            fo.write(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    left = soften_errors(d, img)
    print("세계컷 설계 다듬기%s — 카드 %d 가운데 %d 고침 · %s · 남은 규칙 오류 %d" % (" (보기만)" if dry else "", len(rows), n, " ".join("%s %d" % x for x in cnt.most_common()), len(left)))
    for e in left:
        print("  " + e)
    return 0


def main(argv):
    if len(argv) >= 2 and argv[1] == "rehair":
        rehair(dry="--dry" in argv); return 0
    if len(argv) >= 2 and argv[1] == "reface":
        reface(dry="--dry" in argv); return 0
    if len(argv) >= 2 and argv[1] == "alt":
        return alt([a for a in argv[2:] if not a.startswith("--")] or None, dry="--dry" in argv, redo="--redo" in argv)
    if len(argv) >= 2 and argv[1] == "outfitdetail":
        return outfitdetail_cmd([a for a in argv[2:] if not a.startswith("--")] or None, only2="--only2" in argv, dry="--dry" in argv)
    if len(argv) >= 2 and argv[1] == "pick":
        return pick_cmd(argv[2:])
    if len(argv) >= 2 and argv[1] == "hairdetail":
        return hairdetail_cmd([a for a in argv[2:] if not a.startswith("--")] or None, only2="--only2" in argv, dry="--dry" in argv)
    if len(argv) >= 2 and argv[1] == "eyes":
        return eyes_cmd(dry="--dry" in argv, unlock_drawn="--unlock-drawn" in argv)
    if len(argv) >= 2 and argv[1] == "chest":
        return chest_cmd(redo="--redo" in argv, dry="--dry" in argv)
    if len(argv) >= 2 and argv[1] == "ages":
        return ages_cmd(dry="--dry" in argv)
    if len(argv) >= 2 and argv[1] == "silalt":
        return silalt_cmd(dry="--dry" in argv)
    if len(argv) >= 2 and argv[1] == "soften":
        return soften(dry="--dry" in argv, keys=[a for a in argv[2:] if not a.startswith("--")] or None)
    if len(argv) >= 2 and argv[1] == "palette":
        return palette_cmd([a for a in argv[2:] if not a.startswith("--")] or None, redo="--redo" in argv, dry="--dry" in argv, fix="--fix" in argv)
    if len(argv) < 2 or argv[1] != "check":
        print(__doc__); return 2
    doc = roster.design()
    errs, warns = check(doc)
    cards = roster.cards()
    tiers = {t: sum(1 for c in cards.values() if c["tier"] == t) for t in ("root", "lord", "citizen")}
    for w in warns:
        print("경고:", w)
    for e in errs:
        print("오류:", e)
    print("나라 %d · 가문주 %d · 주민 %d · 카드 %d · 경고 %d · 오류 %d" % (tiers["root"], tiers["lord"], tiers["citizen"], len(cards), len(warns), len(errs)))
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
