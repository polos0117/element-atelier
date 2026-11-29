#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""원소 설계표 검사. game-atelier 의 tools/game-design.py 의 자리에 해당한다 — 세 층 구조에 맞춰 새로 썼다.

    python3 tools/element-design.py check     # 빈칸·열쇠 꼴·세계·가문의 원소·겹치는 가문·사실 칸
    python3 tools/element-design.py rehair    # 기본 화풍 세계 그림이 없는 세계의 머리를 마흔일곱 가지에서 고르게 다시 고른다(2026-11-16)
    python3 tools/element-design.py reface    # 외형 문구 늘리기(2026-11-29, core v9) — 그림이 하나도 없는 카드만: 비슷한 옛 값을 새 값으로 다듬고 광대 · 눈 간격 · 눈매 디테일을 더한다(한 번만)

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
UPDO = ("updo_bun", "double_buns", "chignon", "messy_bun", "topknot_tails", "twin_loops", "cloud_updo", "tilted_bun")
FACE_DESIGN = {"face": ("age", "impression", "skin_tone", "eye_size", "eye_tilt", "mark", "expr"), "silhouette": ("bangs",)}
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
        if k not in ("face", "silhouette", "why", "worlds", "reface"):   # reface — 외형 문구 늘리기를 한 날(2026-11-29)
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
    return errs, warns


# ── 머리 다시 나누기(2026-11-16 사용자 「원소공방은 외형정보나 실루엣이 삼국지나 pkm에 비해 적은거 같은데」 → 「응 다 옮겨주고」) ──
# 삼국지 공방 tools/sam-design.py 의 rehair 를 옮겼다: 기본 화풍 세계 그림이 있는 자리 · 손글 칸(struct 2 · c2 의 헤어스타일)이 있는 자리는 그대로 두고,
# 나머지 자리만 전체 고르게 + 세계 안에서도 고르게 + 그 세계에 어울리는 머리 조금 더(FAVOR) + 흔들기로 고른다. 한 카드의 세계끼리는 겹치지 않는다.
# pixie 는 pixie_cut 과 같은 머리라 돌림에서 뺀다(어휘엔 남는다). 스팀펑크엔 올림머리(UPDO)를 두지 않는다.
HAIR_POOL = ("short_crop", "bob", "ponytail", "long_straight", "long_wavy", "updo_bun", "braids", "voluminous", "twin_tails", "side_swept",
             "pixie_cut", "wolf_cut", "hime_cut", "long_curly", "half_up", "side_braid", "finger_waves", "asymmetric_bob", "undercut_sweep", "slicked_back",
             "mermaid_waves", "flipped_shoulder", "low_ponytail", "shag_layers",
             "side_ponytail", "braided_crown", "double_buns", "chignon", "long_layered", "lob", "messy_bun",
             "topknot_tails", "twin_loops", "cloud_updo", "tilted_bun", "ribbon_low_tail", "segmented_tail",
             "drill_curls", "giant_twin_tails", "giant_braid", "floor_length", "spiky_wild", "lion_mane", "jellyfish_cut", "windswept_long", "triple_tails", "horn_locks")
HAIR_WORLD = {
    "fantasy": ("braids", "giant_braid", "braided_crown", "mermaid_waves", "long_curly", "drill_curls", "long_wavy", "floor_length", "lion_mane", "cloud_updo"),
    "steampunk": ("finger_waves", "slicked_back", "asymmetric_bob", "lob", "ribbon_low_tail", "side_braid", "flipped_shoulder", "low_ponytail", "drill_curls", "shag_layers"),
    "mecha": ("long_straight", "hime_cut", "jellyfish_cut", "asymmetric_bob", "twin_tails", "giant_twin_tails", "triple_tails", "segmented_tail",
              "windswept_long", "undercut_sweep", "spiky_wild", "horn_locks", "twin_loops"),
}
FAVOR = 1.8
HAIR_BAL, HAIR_BAL_W, HAIR_NOISE = 1.0, 0.6, 1.2   # 전체 고르게 · 세계 안에서도 고르게 · 흔들기(삼국지와 같은 값)
DEFAULT_STYLE = "jp_paint_anime"
WORLDS = ("fantasy", "steampunk", "mecha")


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

    def keep(key, w, st):
        drawn = ((((img.get(key) or {}).get("byStyle") or {}).get(DEFAULT_STYLE) or {}).get("byForm") or {}).get(w) or {}
        hand = any("헤어스타일" in (((st or {}).get(w) or {}).get(sec) or {}) for sec in ("2", "c2"))
        return bool(drawn.get("f")) or hand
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
CHEEK_OF = {"heart": ["high"], "v_line": ["lean"], "long": ["lean", "high"], "square_soft": ["high"], "oval": ["high"]}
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
    todo = [t for t in todo if not img.get(t[0]) and not t[1].get("reface")]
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


def main(argv):
    if len(argv) >= 2 and argv[1] == "rehair":
        rehair(dry="--dry" in argv); return 0
    if len(argv) >= 2 and argv[1] == "reface":
        reface(dry="--dry" in argv); return 0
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
