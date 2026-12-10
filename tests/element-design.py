#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""설계표 검사기가 규칙마다 제대로 거는지 — 진짜 표는 통과하고, 망가뜨린 사본은 걸린다.
    python3 tests/element-design.py"""
import copy
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "tools"))
import roster  # noqa: E402
import importlib  # noqa: E402
ed = importlib.import_module("element-design")

doc = roster.design()
errs, warns = ed.check(doc)
assert not errs, "진짜 설계표가 걸린다:\n" + "\n".join(errs)


def broken(mut):
    d = copy.deepcopy(doc)
    mut(d)
    return ed.check(d)[0]


def fe(d):
    return [n for n in d["nations"] if n["key"] == "fe"][0]


cases = {
    "struct 모르는 칸": lambda d: fe(d).__setitem__("struct", {"fantasy": {"2": {"얼굴": "oval"}}}),
    "struct 모르는 절": lambda d: fe(d).__setitem__("struct", {"fantasy": {"5": {"액션": "서 있음"}}}),
    "struct 빈 글": lambda d: fe(d).__setitem__("struct", {"mecha": {"4": {"액션": " "}}}),
    "struct 괄호": lambda d: fe(d).__setitem__("struct", {"mecha": {"3": {"상의": "[갑옷]"}}}),
    "struct 모르는 세계": lambda d: fe(d).__setitem__("struct", {"modern": {"2": {"얼굴형": "oval face"}}}),
    "주민 struct 안 사는 세계": lambda d: fe(d)["families"][0]["citizens"][0].__setitem__("struct", {w: {"4": {"액션": "서 있음"}} for w in ("fantasy", "steampunk", "mecha") if w not in fe(d)["families"][0]["citizens"][0]["worlds"]} or {"modern": {}}),
    "세계 셋이 아님": lambda d: d["vocab"].__setitem__("worlds", ["fantasy", "steampunk", "modern", "mecha"]),
    "원소 118 아님": lambda d: d["elements"].pop(),
    "모르는 나라": lambda d: d["nations"].append({"key": "xx"}),
    "persona 빔": lambda d: fe(d).__setitem__("persona", ""),
    "traits.en 짧음": lambda d: fe(d)["traits"].__setitem__("en", "iron"),
    "traits.en 에 한국어": lambda d: fe(d)["traits"].__setitem__("en", fe(d)["traits"]["en"] + " 철"),
    "세계 빠짐": lambda d: fe(d)["worlds"].pop("mecha"),
    "메카 설계 빠짐": lambda d: fe(d)["worlds"]["mecha"].pop("design"),
    "가문 열쇠에 하이픈": lambda d: fe(d)["families"][0].__setitem__("key", "st-eel"),
    "가문 elements 에 제 나라 없음": lambda d: fe(d)["families"][0].__setitem__("elements", ["c"]),
    "가문 elements 에 모르는 원소": lambda d: fe(d)["families"][0]["elements"].append("zz"),
    "주민 worlds 빔": lambda d: fe(d)["families"][0]["citizens"][0].__setitem__("worlds", []),
    "주민 모르는 세계": lambda d: fe(d)["families"][0]["citizens"][0].__setitem__("worlds", ["now"]),
    "주민 object 빔": lambda d: fe(d)["families"][0]["citizens"][0].__setitem__("object", {"en": ""}),
    "주민 열쇠 겹침": lambda d: fe(d)["families"][0]["citizens"][1].__setitem__("key", fe(d)["families"][0]["citizens"][0]["key"]),
}


def alt_cit(d):
    """2안이 있는 주민 하나(2026-11-29) — c-steel-charcoal"""
    c = [n for n in d["nations"] if n["key"] == "c"][0]
    return [x for x in [f for f in c["families"] if f["key"] == "steel"][0]["citizens"] if x["key"] == "charcoal"][0]


def alt_same_hair(d):
    lk = alt_cit(d)["look"]
    lk["alt"]["worlds"]["fantasy"]["silhouette"]["hair"] = lk["worlds"]["fantasy"]["silhouette"]["hair"]


cases.update({   # 우리 2안(2026-11-29) — 1안과 같은 칸 · 꼴 · 고른 안
    "2안 헤어스타일이 1안과 같음": alt_same_hair,
    "2안 체형이 1안과 같음": lambda d: alt_cit(d)["look"]["alt"]["silhouette"].__setitem__("body", alt_cit(d)["look"]["silhouette"]["body"]),
    "2안 실루엣 없음": lambda d: alt_cit(d)["look"]["alt"]["worlds"]["fantasy"].pop("sil"),
    "2안 모르는 칸": lambda d: alt_cit(d)["look"]["alt"].__setitem__("hat", {}),
    "2안 안 사는 세계": lambda d: alt_cit(d)["look"]["alt"]["worlds"].__setitem__("mecha", {"face": {}}),
    "2안 스팀펑크 올림머리": lambda d: alt_cit(d)["look"]["alt"]["worlds"]["steampunk"]["silhouette"].__setitem__("hair", "updo_bun"),
    "2안 웃는 입": lambda d: alt_cit(d)["look"]["alt"]["face"].__setitem__("lips", "wide_smile"),
    "2안 눈 부딪침": lambda d: (alt_cit(d)["look"]["alt"]["worlds"]["fantasy"]["face"].__setitem__("eyes", "round_large"), alt_cit(d)["look"]["alt"]["worlds"]["fantasy"]["face"].__setitem__("eye_size", "small")),
    "고른 안 모르는 값": lambda d: alt_cit(d)["look"].__setitem__("pick", {"fantasy": 3}),
    "고른 안 안 사는 세계": lambda d: alt_cit(d)["look"].__setitem__("pick", {"mecha": 2}),
    "2안 없이 고른 안 2": lambda d: (fe(d)["look"].pop("alt", None), fe(d)["look"].__setitem__("pick", {"fantasy": 2})),   # 2026-11-29 부터 모든 카드에 2안 — 뺀 사본
    # 가르마 · 머리 길이(2026-11-29 core v10) — 어휘 밖 값 · 길이 있는 스타일에 길이 · 맞지 않는 길이 · 덮는 앞머리에 가르마 · 앞머리와 맞지 않는 가르마 · 2안도
    "머리 길이 어휘 밖": lambda d: fe(d)["look"]["worlds"]["fantasy"]["silhouette"].__setitem__("hair_length", "ankle"),
    "가르마 어휘 밖": lambda d: fe(d)["look"]["worlds"]["fantasy"]["silhouette"].__setitem__("parting", "zigzag"),
    "길이 있는 스타일에 길이": lambda d: fe(d)["look"]["worlds"]["fantasy"]["silhouette"].update(hair="long_straight", hair_length="waist"),
    "올림머리에 길이": lambda d: fe(d)["look"]["worlds"]["fantasy"]["silhouette"].update(hair="updo_bun", hair_length="waist"),
    "스타일과 맞지 않는 길이": lambda d: fe(d)["look"]["worlds"]["fantasy"]["silhouette"].update(hair="wolf_cut", hair_length="waist"),
    "일자 앞머리에 가르마": lambda d: fe(d)["look"]["worlds"]["fantasy"]["silhouette"].update(bangs="straight", parting="deep_side"),
    "가른 앞머리에 가르마": lambda d: fe(d)["look"]["worlds"]["fantasy"]["silhouette"].update(bangs="parted", parting="center"),
    "옆 앞머리에 가운데 가르마": lambda d: fe(d)["look"]["worlds"]["fantasy"]["silhouette"].update(hair="long_wavy", bangs="side_swept", parting="center"),
    "넘긴 머리에 옆 가르마": lambda d: fe(d)["look"]["worlds"]["fantasy"]["silhouette"].update(hair="slicked_back", bangs="swept_back", parting="deep_side"),
    "2안 길이 있는 스타일에 길이": lambda d: alt_cit(d)["look"]["alt"]["worlds"]["steampunk"]["silhouette"].__setitem__("hair_length", "waist"),
    "2안 덮는 앞머리에 가르마": lambda d: alt_cit(d)["look"]["alt"]["worlds"]["fantasy"]["silhouette"].__setitem__("parting", "center"),
})
for name, mut in cases.items():
    got = broken(mut)
    assert got, "검사기가 못 걸었다: " + name

# 경고 — 겹치는 가문이 서로를 가리키지 않으면
d = copy.deepcopy(doc)
h = [n for n in d["nations"] if n["key"] == "h"][0]
[f for f in h["families"] if f["key"] == "water"][0]["elements"] = ["h"]
_, w = ed.check(d)
assert any("가문 water" in x for x in w), "겹치는 가문 경고가 없다"

print("PASS 설계표 검사기: 진짜 표 통과 · 망가뜨린 %d가지 다 걸림 · 겹치는 가문 경고" % len(cases))

# 고른 안 적기(2026-11-29) — 2 면 적고 1 이면 지운다, 2안 없는 카드 · 안 사는 세계는 멈춘다
d = copy.deepcopy(doc)
assert ed.set_pick(d, "c-steel-charcoal", "fantasy", 2) and alt_cit(d)["look"]["pick"] == {"fantasy": 2}
assert not ed.set_pick(d, "c-steel-charcoal", "fantasy", 2)
assert ed.set_pick(d, "c-steel-charcoal", "fantasy", 1) and "pick" not in alt_cit(d)["look"]
fe(d)["look"].pop("alt", None)   # 2026-11-29 부터 모든 카드에 2안 — 2안 없는 카드는 뺀 사본으로
for args in (("fe", "fantasy", 2), ("c-steel-charcoal", "mecha", 2)):
    try:
        ed.set_pick(d, *args)
        raise AssertionError("멈추지 않았다: %r" % (args,))
    except SystemExit:
        pass
# 그림 등록(records)에서 고른 안 — ours2 기록이면 2, GPT · 1안 기록이면 지운다, 옛 기록(design 없음)은 그대로
import json, tempfile
st = roster.read("style")["default"]
with tempfile.TemporaryDirectory() as td:
    def rec(key, w, design):
        os.makedirs(os.path.join(td, key), exist_ok=True)
        with open(os.path.join(td, key, "%s.%s-ui.json" % (w, st)), "w", encoding="utf-8") as fo:
            json.dump({"generation": {"design": design} if design else {}}, fo)
    rec("c-steel-charcoal", "fantasy", "ours2"); rec("c-steel-castpot", "mecha", None); rec("fe", "fantasy", "ours2")
    d = copy.deepcopy(doc)
    fe(d)["look"].pop("alt", None)
    assert ed.picks_from_records(d, td) == ["c-steel-charcoal fantasy 2"], "ours2 기록 → 2안(2안 없는 fe 는 그대로)"
    rec("c-steel-charcoal", "fantasy", "gpt1")
    assert ed.picks_from_records(d, td) == ["c-steel-charcoal fantasy 1"] and "pick" not in alt_cit(d)["look"], "GPT 기록 → 지움"
# 2안은 결정적이다 — 1안만 보고 다시 지으면 설계표의 2안과 같다
info = ed.bridge(["c-steel-charcoal"])
ci, c0 = info["cards"]["c-steel-charcoal"], alt_cit(copy.deepcopy(doc))
lived = [w for w in ed.WORLDS if w in c0["worlds"]]
again = ed.make_alt("c-steel-charcoal", c0["look"], [c0["look"]], lived, ci, info["vocab"], info["fd"], info["families"], {w: ci["worlds"][w]["look"] for w in lived})
stored = copy.deepcopy({k: v for k, v in c0["look"]["alt"].items() if k != "why"})
for w in lived:   # 가르마 · 머리 길이는 hair_fill 이 따로 얹는다(2026-11-29)
    for ax in ed.HAIR_DETAIL:
        stored["worlds"][w]["silhouette"].pop(ax, None)
    stored["worlds"][w].pop("outfit_detail", None)   # 의상 디테일도 detail_fill 이 따로(2026-11-29)
    for ax in ("sil", "palette", "chest"):   # 2안 실루엣 · 색 구성은 silalt · palette 가 따로(2026-12-07 세계컷 확장 둘째) · 가슴 재단은 chest 가 따로(2026-12-09)
        stored["worlds"][w].pop(ax, None)
        again["worlds"][w].pop(ax, None)
# 2026-12-10 — 그림 없는 카드의 2안은 soften(세계컷 설계 다듬기)이 덧고쳐 설계표 2안과 make_alt 가 달라졌다. 그래서 같은 입력으로 두 번 지어 같은지(난수 없음)만 본다
again2 = ed.make_alt("c-steel-charcoal", c0["look"], [c0["look"]], lived, ci, info["vocab"], info["fd"], info["families"], {w: ci["worlds"][w]["look"] for w in lived})
for w in lived:
    for ax in ("sil", "palette", "chest"):
        again2["worlds"][w].pop(ax, None)
assert again == again2, "2안을 다시 지으면 다르다"
assert not set(ed.strong_of(dict(again["face"]))) - {"eye_tilt"} and again["face"].get("impression") not in ed.IMP_BAN and again["silhouette"].get("body") not in ed.BODY_HARD, "새 2안은 센 낱말 · 덜 뽑힌 인상 · 딱딱한 체형을 피한다(2026-12-10)"
print("PASS 고른 안 적기: 2 적기 · 같으면 그대로 · 1 지우기 · 2안 없는 카드 · 안 사는 세계 · 그림 기록에서 · 2안 다시 지어도 같다")

# 가르마 · 머리 길이(2026-11-29 core v10) — 길이 없는 스타일은 어휘 글에서 가른다 · 다시 채워도 같은 규칙 · 채운 카드는 건너뛴다 · 그린 카드는 2안만도 된다
hv = ed.hair_vocab()
assert ed.length_free(hv["hair"]) == set(ed.LENGTH_FOR) and "horn_locks" not in ed.LENGTH_FOR and not (set(ed.LENGTH_FOR) & set(ed.UPDO)), "길이 없는 스타일"
assert ed.parting_opts("long_wavy", "straight") == () and ed.parting_opts("slicked_back", "swept_back") == ("none",) and ed.parting_opts("triple_tails", "one_eye") == ()
d = copy.deepcopy(doc)
cs = alt_cit(d)["look"]
assert cs["hairdetail"] and all((x["silhouette"].get("hair_length") in ed.LENGTH_FOR[x["silhouette"]["hair"]]) if x["silhouette"]["hair"] in ed.LENGTH_FOR else not x["silhouette"].get("hair_length")
                               for x in cs["alt"]["worlds"].values()), "c-steel-charcoal 2안 — 길이는 길이 없는 스타일에만(2026-11-29 alt --redo 뒤 값이 바뀌어 규칙으로 본다)"
made = ed.hair_fill(d, {"c-steel-charcoal": {1, 2}})
assert made and not ed.check(d)[0], "다시 채워도 규칙 안"
d = copy.deepcopy(doc)
fe(d)["look"].pop("alt", None)   # 2026-11-29 부터 모든 카드에 2안이 있다 — 2안을 뺀 사본으로
fe_before = json.dumps(fe(d)["look"], sort_keys=True)
ed.hair_fill(d, {"fe": {2}})
assert json.dumps(fe(d)["look"], sort_keys=True) == fe_before, "2안 없는 그린 카드에 2안만 — 아무것도 안 바뀐다"
d = copy.deepcopy(doc)
one = lambda lk: json.dumps({k: v for k, v in lk.items() if k != "alt"}, sort_keys=True)
fe_one = one(fe(d)["look"])
ed.hair_fill(d, {"fe": {2}})
assert one(fe(d)["look"]) == fe_one and not ed.check(d)[0], "그린 카드 2안만 다시 채워도 1안은 그대로"
img = roster.read("img").get("img", {})
undrawn = [r for r in ed.todo_cards(doc) if not img.get(r[0])]
assert undrawn and all(r[1].get("hairdetail") for r in undrawn), "그림 없는 카드는 다 채웠다"
assert not any(r[1].get("hairdetail") for r in ed.todo_cards(doc) if img.get(r[0])), "그린 카드는 그대로"
print("PASS 가르마 · 머리 길이: 길이 없는 스타일 %d · 가르마 앞머리 규칙 · 다시 채우기 · 그린 카드 그대로 · 그림 없는 카드 %d 다 채움" % (len(ed.LENGTH_FOR), len(undrawn)))

# 기본 화풍 새 판(2026-11-29 — 사용자 「2안을 추가 했으니 1안은 그대로 두고, 2안만 설계쪽에 추가하는걸로 하자」) — 「그린 카드」 는 둘로 갈린다:
# 1안 잠금 = 어느 판이든 그림이 있으면(drawn_any), 2안 잠금 = 새 판(style.json default)에 그림이 있을 때만(drawn_new)
st = roster.read("style")
assert ed.DEFAULT_STYLE == st["default"] and st["default"] != "jp_paint_anime", "기본 화풍은 style.json default(새 판)"
fake = {"a": {"byStyle": {"jp_paint_anime": {"byForm": {"fantasy": {"f": "a_fantasy_jp_paint_anime_f.webp"}}}}},
        "b": {"byStyle": {ed.DEFAULT_STYLE: {"byForm": {"mecha": {"casual": {"f": ["b_mecha_%s_f_casual1.webp" % ed.DEFAULT_STYLE]}}}}}}}
assert ed.drawn_any(fake, "a") and not ed.drawn_new(fake, "a"), "옛 판 그림만 — 1안 잠금 · 2안은 열림"
assert ed.drawn_any(fake, "b") and ed.drawn_new(fake, "b"), "새 판 일상컷 하나도 — 그린 카드"
assert not ed.drawn_any(fake, "c") and not ed.drawn_new(fake, "c")
rows = ed.todo_cards(doc)
assert all(r[1].get("alt") for r in rows), "모든 카드에 2안 — 세계컷 여섯 장"
assert not any(r[1].get("pick") for r in rows if not ed.drawn_new(img, r[0])), "새 판에 그림이 없으면 고른 안도 없다"
assert not any(r[1].get("hairdetail") or r[1].get("reface") for r in rows if img.get(r[0])), "옛 판 그린 카드의 1안은 그대로(reface · 가르마 없음)"
print("PASS 기본 화풍 새 판: 1안 잠금(어느 판) · 2안 잠금(새 판) · 모든 카드 %d 에 2안 · 옛 판 그린 카드 1안 그대로" % len(rows))

# 세계 그림 실루엣(2026-11-09 「원소 특징에 맞게 분배」) — 근본 · 가문주 · 세계마다 표의 갈래가 있고, 모든 갈래가 어느 원소 성격 묶음에 들어 있다
import subprocess
_r = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'tools', 'sil-spread.py'), '--check'], capture_output=True, text=True)
assert _r.returncode == 0 and '실루엣 통과' in _r.stdout, _r.stdout + _r.stderr
print('PASS 실루엣 분배: ' + _r.stdout.strip().splitlines()[-1])

# 의상 디테일(2026-11-29 세계컷 확장 — 사용자 「실루엣은 아까 위에 추천한거처럼 의상디테일 칸도 넣자」) — 진짜 표는 통과, 망가뜨리면 걸린다.
# 2안은 모두(새 판에 그림이 없다), 1안은 그림 없는 카드만 · 그린 카드 1안엔 없다
rows = ed.detail_rows(doc)
assert all(all((((lk.get("alt") or {}).get("worlds") or {}).get(w) or {}).get("outfit_detail") for w in lived) for k, lk, lived, cit, sil in rows), "모든 2안 세계에 의상 디테일"
assert all(not any(((lk.get("worlds") or {}).get(w) or {}).get("outfit_detail") for w in lived) for k, lk, lived, cit, sil in rows if img.get(k)), "그린 카드 1안엔 없다"
assert all(all(((lk.get("worlds") or {}).get(w) or {}).get("outfit_detail") for w in lived) for k, lk, lived, cit, sil in rows if not img.get(k)), "그림 없는 카드 1안엔 있다"
def cit0(d):
    return fe(d)["families"][0]["citizens"][0]
def alt_w(lk, w):
    return lk["alt"]["worlds"][w]
cw = cit0(doc)["worlds"][0]
first_of = lambda w, pt: sorted(x for (ww, x) in ed.detail_vocab()["rows"] if ww == w and x.startswith(pt + "."))[0]
dcases = {
    "디테일 하나뿐": lambda d: alt_w(fe(d)["look"], "fantasy").__setitem__("outfit_detail", ["sleeves.chain_sleeves"]),
    "표에 없는 디테일": lambda d: alt_w(fe(d)["look"], "fantasy").__setitem__("outfit_detail", ["sleeves.chain_sleeves", "waist.laser_belt"]),
    "다른 세계 디테일": lambda d: alt_w(fe(d)["look"], "fantasy").__setitem__("outfit_detail", ["sleeves.chain_sleeves", "waist.ring_belt"]),
    "같은 부위 둘": lambda d: alt_w(fe(d)["look"], "fantasy").__setitem__("outfit_detail", ["sleeves.chain_sleeves", "sleeves.scale_arms"]),
    "실루엣과 부딪침": lambda d: (alt_w(fe(d)["look"], "fantasy").__setitem__("sil", "full_plate"), alt_w(fe(d)["look"], "fantasy").__setitem__("outfit_detail", ["sleeves.bell", "waist.chain_belt"])),
    "1안 실루엣과 부딪침": lambda d: (fe(d)["look"]["worlds"]["fantasy"].__setitem__("outfit_detail", ["back.long_cape", "waist.chain_belt"]), fe(d).setdefault("sil", {}).__setitem__("fantasy", "paladin_cape")),
    "주민 못 쓰는 부위": lambda d: alt_w(cit0(d)["look"], cw).__setitem__("outfit_detail", [first_of(cw, "headpiece"), first_of(cw, "waist")]),
    "2안이 1안과 겹침": lambda d: (fe(d)["look"]["worlds"]["mecha"].__setitem__("outfit_detail", list(alt_w(fe(d)["look"], "mecha")["outfit_detail"]))),
    "모르는 칸 이름": lambda d: alt_w(fe(d)["look"], "fantasy").__setitem__("outfit_details", ["sleeves.bell", "waist.chain_belt"]),
}
for name, mut in dcases.items():
    e = broken(mut)
    assert e, "의상 디테일 — 안 걸린다: " + name
od = ed.detail_vocab()
assert sorted(od["parts"]) == sorted(["sleeves", "neckline", "waist", "hem", "shoulders", "back", "headpiece", "legs"]), od["parts"]
for w in ed.WORLDS:
    for pt in od["parts"]:
        n = sum(1 for (ww, x) in od["rows"] if ww == w and x.startswith(pt + "."))
        assert 5 <= n <= 8, "%s %s 디테일 %d (5 ~ 8)" % (w, pt, n)
# 다시 채워도 같은 규칙 · 그린 카드 1안은 손대지 않는다
d = copy.deepcopy(doc)
fe1 = json.dumps(fe(d)["look"]["worlds"], sort_keys=True)
ed.detail_fill(d, {"fe": {2}})
assert json.dumps(fe(d)["look"]["worlds"], sort_keys=True) == fe1 and not ed.check(d)[0], "2안만 다시 채워도 1안 그대로"
print("PASS 의상 디테일: 부위 %d × 세계 3 (%d 줄) · 2안 %d 카드 · 그림 없는 1안 · 걸림 %d" % (len(od["parts"]), len(od["rows"]), len(rows), len(dcases)))

# 눈 색 노란 계열(2026-12-02 사용자 「4개공방 눈 색에 노란색이 왜 이렇게 많은거 같아?」) — 표가 화면 목록과 같고, 안마다 몫이 12% 를 넘으면 경고,
# 그때 그림 없는 설계에 정체 아닌 노란 눈이 있으면 오류. 정체 나라(금 · 나트륨 …)는 걸리지 않는다
import subprocess as _sp
_js = _sp.run(["node", "-e", "const fs=require('fs'),vm=require('vm');const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync('lib/prompt-spec.js','utf8'),c);"
               "process.stdout.write(JSON.stringify(c.window.AtelierSpec.WORLD_FREE.fill.eyeYellow))"], capture_output=True, text=True, check=True,
              cwd=os.path.dirname(HERE)).stdout
assert json.loads(_js) == list(ed.EYE_YELLOW), "EYE_YELLOW 가 lib/prompt-spec.js WORLD_FREE.fill.eyeYellow 와 다르다"
sh = ed.eye_share(doc)
assert sh[2][2] <= ed.EYE_YELLOW_MAX, "2안 노란 계열 %.1f%%" % sh[2][2]
free2 = [r for r in ed.todo_cards(doc) if not ed.drawn_new(img, r[0]) and r[1].get("alt")]
assert not [r[0] for r in free2 if (r[1]["alt"].get("face") or {}).get("eye_color") in ed.EYE_YELLOW and not ed.yellow_ok(r[0])], "그림 없는 2안에 정체 아닌 노란 눈"


def many_amber(d, ok):
    for key, lk, chain, lived, tier in ed.todo_cards(d):
        if not ed.drawn_new(img, key) and lk.get("alt") and ed.yellow_ok(key) == ok:
            lk["alt"]["face"]["eye_color"] = "honey" if (lk.get("face") or {}).get("eye_color") == "amber" else "amber"
        if not ok and len([1 for k2, l2, *_ in ed.todo_cards(d) if (((l2.get("alt") or {}).get("face")) or {}).get("eye_color") in ed.EYE_YELLOW]) > 40:
            break


e, w = ed.check((lambda d: (many_amber(d, False), d)[1])(copy.deepcopy(doc)))
assert any("눈 색 2안" in x for x in e) and any("눈 색 2안" in x for x in w), "2안 노란 계열이 넘치는데 안 걸린다"
e, w = ed.check((lambda d: (many_amber(d, True), d)[1])(copy.deepcopy(doc)))
assert not any("눈 색" in x for x in e), "정체 나라(금 · 나트륨 …)의 노란 눈은 걸리지 않는다: %s" % [x for x in e if "눈 색" in x]
assert sh[1][2] <= ed.EYE_YELLOW_MAX, "1안 노란 계열 %.1f%%" % sh[1][2]
def many_amber1(d):   # 근본 1안 스무 나라를 노랗게 — 1안이 12% 를 넘는다
    for n in [n for n in d["nations"] if not ed.yellow_ok(n["key"])][:20]:
        if (((n["look"].get("alt") or {}).get("face")) or {}).get("eye_color") != "amber":
            n["look"]["face"]["eye_color"] = "amber"
_da = ed.drawn_any
ed.drawn_any = lambda img_, k: False   # 1안이 다 그림 없는 셈
try:
    e1 = [x for x in ed.check((lambda d: (many_amber1(d), d)[1])(copy.deepcopy(doc)))[0] if "눈 색 1안" in x]
finally:
    ed.drawn_any = _da
assert e1 and " au " not in e1[0], e1
e1 = [x for x in ed.check((lambda d: (many_amber1(d), d)[1])(copy.deepcopy(doc)))[0] if "눈 색 1안" in x]
assert not e1, "그린 카드 1안은 경고만 — %s" % e1
print("PASS 눈 색: 노란 계열 1안 %.1f%% · 2안 %.1f%% · 정체 나라 %d · 넘치면 경고 · 그림 없는 설계는 오류" % (sh[1][2], sh[2][2], len(ed.EYE_YELLOW_NATIONS)))

# 나이 재분배(2026-12-06) — 모르는 나이는 오류 · 다시 돌리면 0 · 몫 · 차례 보존 · 30대 후반 그대로 · AGE_KO = STRUCT.age
_js = subprocess.run(["node", "-e", "const fs=require('fs'),vm=require('vm');const c={window:{},console};vm.createContext(c);"
                      "for(const f of ['lib/prompt-spec.js','lib/look-spec.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);const S=c.window.AtelierSpec;"
                      "process.stdout.write(JSON.stringify({fd:Object.keys(S.FACE_DESIGN.age),ko:S.STRUCT.age}))"], capture_output=True, text=True, check=True,
                     cwd=os.path.dirname(HERE)).stdout
_a = json.loads(_js)
assert set(_a["fd"]) == set(ed.AGE_ORDER), "AGE_ORDER 가 FACE_DESIGN.age 와 다르다: %s" % _a["fd"]
assert _a["ko"] == ed.AGE_KO, "AGE_KO 가 STRUCT.age 와 다르다"
assert any("모르는 나이" in x for x in broken(lambda d: fe(d)["look"]["face"].__setitem__("age", "teen"))), "모르는 나이가 안 걸린다"
assert not any("나이" in x for x in warns), [x for x in warns if "나이" in x]
_plan = ed.age_plan(doc)
assert all(c["look"]["face"]["age"] == _plan.get(k, c["look"]["face"]["age"]) for k, c, t in ed.age_rows(doc)), "ages 를 다시 돌리면 바뀌는 자리가 있다"
assert ed.age_quota(114) == {"nineteen": 23, "baby_faced": 23, "early_20s": 28, "mid_20s": 23, "late_20s": 17} and sum(ed.age_quota(56).values()) == 56
_d = copy.deepcopy(doc)
for k, c, t in ed.age_rows(_d):
    if t == "lord":
        c["look"]["face"]["age"] = "early_30s" if k < "m" else "early_20s"   # 앞 반은 늙게 — 재분배 뒤에도 그쪽이 늙어야
_p = ed.age_plan(_d)
_o = [ed.AGE_ORDER.index(_p[k]) for k, c, t in ed.age_rows(_d) if t == "lord" and k < "m"]
_y = [ed.AGE_ORDER.index(_p[k]) for k, c, t in ed.age_rows(_d) if t == "lord" and k >= "m"]
assert min(_o) >= max(_y), "차례 보존이 아니다"
assert all(k not in _plan for k, c, t in ed.age_rows(doc) if c["look"]["face"]["age"] in ed.AGE_KEEP), "30대 후반이 몫 안에 들어갔다"
print("PASS 나이: %s" % ed.age_summary(ed.age_counts(doc)))

# 2안 색 구성(2026-12-07 사용자 「세계컷 설계 1,2 안의 색상 구성을 다르게 해줘. 삼국공방처럼」) — 덧색 갈래 규칙(사용자 「응 그렇게 고쳐줘」):
# 덧색은 2안 주색 · 둘째 색 · 금속과 같은 갈래면 안 되고(금 · 놋쇠=노랑, 로즈골드=분홍, 구리=주황, 청동=갈색), 1안 덧색(끝 「with … lights」 마디 포함)과도 같은 갈래면 안 된다. 못 읽는 덧색은 안 쓴다
FE_PAL = "iron grey, steel silver, rust orange, ember red, black soot"


def pal_errs(mut):
    d = copy.deepcopy(doc)
    mut(d)
    return [e for e in ed.check(d)[0] if "색 구성" in e]


def fe_pal(d, pal, text=None):
    assert fe(d)["palette"]["en"] == FE_PAL, "fe 팔레트가 바뀌었다 — 사례를 고친다"
    if text:
        fe(d)["palette"]["en"] = text
    fe(d)["look"].pop("pick", None)
    fe(d)["look"]["alt"]["worlds"]["fantasy"]["palette"] = pal


pal_cases = {
    "덧색이 금속과 같은 갈래(구리=주황)": (lambda d: fe_pal(d, {"lead": "ember red", "shade": "deep", "metal": "copper", "accent": "rust orange"}), "같은 갈래(orange)"),
    "덧색이 둘째 색과 같은 갈래": (lambda d: fe_pal(d, {"lead": "rust orange", "shade": "deep", "metal": "chrome", "accent": "ember red"}, "iron grey, steel silver, rust orange, ember red, crimson glow, black soot"), "같은 갈래(red)"),
    "덧색이 주색과 같은 갈래": (lambda d: fe_pal(d, {"lead": "rust orange", "shade": "deep", "metal": "chrome", "accent": "amber flare"}, "iron grey, steel silver, rust orange, amber flare, ember red, black soot"), "같은 갈래(orange)"),
    "갈래를 못 읽는 덧색": (lambda d: fe_pal(d, {"lead": "rust orange", "shade": "deep", "metal": "chrome", "accent": "clear glass"}, "iron grey, steel silver, rust orange, clear glass, ember red, black soot"), "고를 수 있는 팔레트 색"),
    "1안 덧색과 같은 갈래": (lambda d: fe_pal(d, {"lead": "rust orange", "shade": "deep", "metal": "chrome", "accent": "jet lacquer"}, "iron grey, steel silver, rust orange, jet lacquer, ember red, black soot"), "고를 수 있는 팔레트 색"),
    "끝 with … lights 마디도 1안 덧색": (lambda d: fe_pal(d, {"lead": "rust orange", "shade": "deep", "metal": "chrome", "accent": "ember red"}, "iron grey, steel silver, rust orange, ember red, black soot, with crimson forge lights"), "고를 수 있는 팔레트 색"),
    "고를 덧색이 있는데 덧색 없음": (lambda d: fe_pal(d, {"lead": "rust orange", "shade": "deep", "metal": "chrome", "accent": ""}), "덧색이 비었다"),
    "1안 금속": (lambda d: fe_pal(d, {"lead": "rust orange", "shade": "deep", "metal": "dark_iron", "accent": "ember red"}), "1안 팔레트에 이미"),
    # 주색은 옷 대부분을 덮는 색(2026-12-07 검토) — 빛 · 효과 · 물건 말, 색 낱말 없음, 두 색, 안에 톤 말, 어두운 낱말에 pale
    "빛 · 효과 말 주색": (lambda d: fe_pal(d, {"lead": "violet flame", "shade": "deep", "metal": "chrome", "accent": "ember red"}, "iron grey, steel silver, violet flame, rust orange, ember red, black soot"), "주색 「violet flame」"),
    "무늬 말 주색": (lambda d: fe_pal(d, {"lead": "sharp blue spectral lines", "shade": "deep", "metal": "chrome", "accent": "ember red"}, "iron grey, steel silver, sharp blue spectral lines, rust orange, ember red, black soot"), "주색 「sharp blue spectral lines」"),
    "색 낱말 없는 주색": (lambda d: fe_pal(d, {"lead": "dark velvet", "shade": "deep", "metal": "chrome", "accent": "ember red"}, "iron grey, steel silver, dark velvet, rust orange, ember red, black soot"), "주색 「dark velvet」"),
    "두 색 주색": (lambda d: fe_pal(d, {"lead": "teal and plum", "shade": "deep", "metal": "chrome", "accent": "ember red"}, "iron grey, steel silver, teal and plum, rust orange, ember red, black soot"), "주색 「teal and plum」"),
    "톤 말이 든 주색": (lambda d: fe_pal(d, {"lead": "liquid-nitrogen pale blue", "shade": "deep", "metal": "chrome", "accent": "ember red"}, "iron grey, steel silver, liquid-nitrogen pale blue, rust orange, ember red, black soot"), "주색 「liquid-nitrogen pale blue」"),
    # 1안이 포인트로만 쓴 색(a touch of · faint …)은 2안 주색이 못 된다(덧색은 된다)
    "포인트 색 주색(a touch of)": (lambda d: fe_pal(d, {"lead": "a touch of teal", "shade": "deep", "metal": "chrome", "accent": "ember red"}, "iron grey, steel silver, a touch of teal, rust orange, ember red, black soot"), "주색 「a touch of teal」"),
    "포인트 색 주색(faint)": (lambda d: fe_pal(d, {"lead": "faint warm rose", "shade": "deep", "metal": "chrome", "accent": "ember red"}, "iron grey, steel silver, faint warm rose, rust orange, ember red, black soot"), "주색 「faint warm rose」"),
    "어두운 낱말에 pale": (lambda d: fe_pal(d, {"lead": "ink blue", "shade": "pale", "metal": "chrome", "accent": "ember red"}, "iron grey, steel silver, ink blue, rust orange, ember red, black soot"), "명도 pale"),
}
for name, (mut, want) in pal_cases.items():
    got = pal_errs(mut)
    assert any(want in e for e in got), "2안 색 구성 검사기가 못 걸었다: %s — %r" % (name, got)
ok = pal_errs(lambda d: fe_pal(d, {"lead": "rust orange", "shade": "deep", "metal": "chrome", "accent": "ember red"}))
assert not ok, "맞는 2안 색 구성이 걸린다: %r" % ok
# 진짜 표 — 적힌 자리마다 덧색 갈래가 주색 · 둘째 색 · 금속 · 1안 덧색과 안 겹친다(조립기 ok 짝 안)
info = ed.pal_bridge(doc)
seats = bad = 0
for key, lk, _, lived, _ in ed.todo_cards(doc):
    for w in lived:
        p = ed.alt_box(lk, w).get("palette")
        if not p:
            continue
        seats += 1
        okp = info["cards"][key]["parts"]["ok"]
        if p["metal"] not in ((okp.get(p["lead"]) or {}).get(p["accent"]) or []):
            bad += 1
assert seats and not bad, "덧색 갈래 규칙에 걸리는 자리 %d / %d" % (bad, seats)
ok2 = pal_errs(lambda d: fe_pal(d, {"lead": "ink blue", "shade": "deep", "metal": "chrome", "accent": "ember red"}, "iron grey, steel silver, ink blue, rust orange, ember red, black soot"))
assert not ok2, "맞는 2안 주색이 걸린다: %r" % ok2
ok3 = pal_errs(lambda d: fe_pal(d, {"lead": "rust orange", "shade": "deep", "metal": "chrome", "accent": "faint warm rose"}, "iron grey, steel silver, rust orange, faint warm rose, ember red, black soot"))
assert not ok3, "포인트 색을 덧색으로 쓴 것이 걸린다: %r" % ok3
print("PASS 2안 색 구성: 망가뜨린 %d가지 다 걸림 · 진짜 표 %d 자리 덧색 갈래 · 주색 규칙 걸림 0" % (len(pal_cases), seats))

# 가슴 재단(2026-12-09 사용자 「세계컷, 일상컷 공통 의상중에 언더붑이나 사이드붑의상도 있음 좋겠는데」 → 「모든 공방」) — 값 · 사는 세계 · 같은 세계 1안 · 2안 같은 재단.
# 표가 lib/prompt-spec.js CHEST 와 맞고, 나누기는 다시 돌려도 같으며(적힌 자리 그대로), --redo 도 같은 값을 짓는다. 노출 글이 진짜 바뀌는지는 tests/prompt-element.cjs
_cj = _sp.run(["node", "-e", "const fs=require('fs'),vm=require('vm');const c={window:{}};vm.createContext(c);vm.runInContext(fs.readFileSync('lib/prompt-spec.js','utf8'),c);"
               "process.stdout.write(JSON.stringify(Object.keys(c.window.AtelierSpec.CHEST).sort()))"], capture_output=True, text=True, check=True, cwd=os.path.dirname(HERE)).stdout
assert ed.CHEST_KEYS[0] == "cleavage" and sorted(ed.CHEST_KEYS[1:]) == json.loads(_cj), "CHEST_KEYS 가 lib/prompt-spec.js CHEST(+ cleavage) 와 다르다"
def cit_few(d):   # 세 세계를 다 살지 않는 첫 주민
    return [c for n in d["nations"] for f in n.get("families") or [] for c in f.get("citizens") or [] if len(c.get("worlds") or []) < 3][0]
ccases = {
    "모르는 재단": lambda d: fe(d)["look"]["worlds"]["fantasy"].__setitem__("chest", "topless"),
    "2안 모르는 재단": lambda d: alt_w(fe(d)["look"], "mecha").__setitem__("chest", "deep"),
    "1안 · 2안 같은 언더붑": lambda d: (fe(d)["look"]["worlds"]["steampunk"].__setitem__("chest", "underboob"), alt_w(fe(d)["look"], "steampunk").__setitem__("chest", "underboob")),
    "1안 · 2안 같은 사이드붑": lambda d: (fe(d)["look"]["worlds"]["mecha"].__setitem__("chest", "sideboob"), alt_w(fe(d)["look"], "mecha").__setitem__("chest", "sideboob")),
    "주민 안 사는 세계": lambda d: cit_few(d)["look"].setdefault("worlds", {}).setdefault([w for w in ed.WORLDS if w not in cit_few(d)["worlds"]][0], {}).__setitem__("chest", "underboob"),
}
for name, mut in ccases.items():
    assert broken(mut), "가슴 재단 — 안 걸린다: " + name
assert not broken(lambda d: (fe(d)["look"]["worlds"]["mecha"].__setitem__("chest", "cleavage"), alt_w(fe(d)["look"], "mecha").__setitem__("chest", "cleavage"))), "둘 다 cleavage 는 된다"
d = copy.deepcopy(doc)
made, _ = ed.chest_fill(d, img)
assert not made and json.dumps(d, sort_keys=True) == json.dumps(doc, sort_keys=True), "다시 돌려도 같다(적힌 자리 그대로)"
d = copy.deepcopy(doc)
made, cnt = ed.chest_fill(d, img, redo=True)
for k, w, v in ed.chest_over_cap(d):
    ed.chest_box({r[0]: r[1] for r in ed.detail_rows(d)}[k], w, v)["chest"] = "cleavage"
_d2 = copy.deepcopy(doc)   # 2026-12-10 — 12-09 뒤 새로 그린 카드가 자리에서 빠져 설계표 값과 --redo 가 어긋났다. 두 번 돌려 같은지(난수 없음)를 본다
ed.chest_fill(_d2, img, redo=True)
for k, w, v in ed.chest_over_cap(_d2):
    ed.chest_box({r[0]: r[1] for r in ed.detail_rows(_d2)}[k], w, v)["chest"] = "cleavage"
assert json.dumps(d, sort_keys=True) == json.dumps(_d2, sort_keys=True), "--redo 도 같은 값(난수 없음)"
assert 0.15 <= cnt["underboob"] / sum(cnt.values()) <= 0.25 and 0.15 <= cnt["sideboob"] / sum(cnt.values()) <= 0.25, "다섯에 하나씩 — %r" % cnt
print("PASS 가슴 재단: 걸림 %d · 다시 돌려도 같다 · 몫 %s" % (len(ccases), " ".join("%s %d" % x for x in sorted(cnt.items()))))

# 세계컷 설계 다듬기(2026-12-10 사용자 「1,2,3,4,5 해줘. 1안도 바꿔줘. 앞으로 그릴 가문,주민에도 적용해주고」) — 기본 화풍 판에 그림 없는 카드만
_rows = ed.soften_rows(doc)
_free = [r[0] for r in _rows if not ed.drawn_new(img, r[0]) and r[4] == "root"][0]
_drawn = [r[0] for r in _rows if ed.drawn_new(img, r[0]) and r[4] == "root"][0]


def nat(d, k):
    return [n for n in d["nations"] if n["key"] == k][0]


def soft_errs(mut, k=None):
    d = copy.deepcopy(doc)
    mut(nat(d, k or _free)["look"])
    return [e for e in ed.soften_errors(d, img) if e.startswith((k or _free) + " ")]


def two_strong(lk):   # 1안 판타지 — 센 낱말 둘(얼굴형 · 눈)
    f = lk["worlds"]["fantasy"].setdefault("face", {})
    f["face_shape"], f["eyes"] = "angular", "monolid_long"


def both_strong(lk):   # 1안 · 2안 둘 다 센 낱말 하나씩(1안 판타지 눈 · 2안 판타지 얼굴형)
    lk["worlds"]["fantasy"]["face"]["eyes"] = "deep_set"
    alt_w(lk, "fantasy").setdefault("face", {})["face_shape"] = "square_soft"


def other_shape(lk, xs, w="mecha"):   # 2안 그 세계 얼굴형과 다른 것(같으면 「2안이 1안과 같은 칸」 이 따로 걸린다)
    two = ((((lk.get("alt") or {}).get("worlds") or {}).get(w) or {}).get("face") or {}).get("face_shape")
    return [x for x in xs if x != two][0]


scases = {
    "센 얼굴 낱말 둘": (two_strong, "센 얼굴 낱말"),
    "두 안 모두 센 낱말": (both_strong, "두 안 모두"),
    "덜 뽑힌 인상": (lambda lk: lk["face"].__setitem__("impression", "sharp"), "덜 뽑힌 인상"),
    "덜 뽑힌 표정": (lambda lk: lk["face"].__setitem__("expr", "determined"), "덜 뽑힌 표정"),
    "딱딱한 체형": (lambda lk: lk["alt"]["silhouette"].__setitem__("body", "broad_strong"), "딱딱한 체형"),
    "볼 빔": (lambda lk: (lk["worlds"]["mecha"]["face"].__setitem__("face_shape", other_shape(lk, ("oval", "heart"))), lk["worlds"]["mecha"]["face"].pop("cheeks", None)), "볼이 비었거나"),
    "볼 든 얼굴형에 볼": (lambda lk: (lk["worlds"]["fantasy"]["face"].__setitem__("face_shape", other_shape(lk, ("round", "baby_face"), "fantasy")), lk["worlds"]["fantasy"]["face"].__setitem__("cheeks", "high")), "볼이 이미 있다"),
    "무거운 눈꺼풀": (lambda lk: lk["face"].__setitem__("eye_detail", "heavy_lids"), "눈매 디테일 heavy_lids"),
    "애교살 없음": (lambda lk: (lk["face"].__setitem__("eye_detail", "long_lashes"), lk["alt"]["face"].__setitem__("eye_detail", "")), "애교살"),
}
assert not ed.soften_errors(doc, img), "진짜 표 — 다듬기 규칙 오류 0"
for name, (mut, want) in scases.items():
    got = soft_errs(mut)
    assert any(want in e for e in got), "다듬기 — 안 걸린다: %s %r" % (name, got)
assert not soft_errs(two_strong, _drawn) and not soft_errs(lambda lk: lk["face"].__setitem__("impression", "sharp"), _drawn), "기본 화풍에 그린 카드는 안 본다"
# soften 이 망가뜨린 사본을 고친다 · 고친 뒤 카드 오류가 늘지 않는다 · 진짜 표는 바꿀 것 없다
d = copy.deepcopy(doc)
for mut, _ in scases.values():
    if mut is not both_strong:
        try:
            mut(nat(d, _free)["look"])
        except KeyError:
            pass
row = [r for r in ed.soften_rows(d) if r[0] == _free][0]
_before = set(ed.card_errs(row))
import collections  # noqa: E402
ed.soften_card(row, collections.Counter())
assert set(ed.card_errs(row)) <= _before and not [e for e in ed.soften_errors(d, img) if e.startswith(_free + " ")], "soften 이 고친다: %r" % [e for e in ed.soften_errors(d, img) if e.startswith(_free + " ")]
d = copy.deepcopy(doc)
assert not any(ed.soften_card(r, collections.Counter()) for r in ed.soften_rows(d) if not ed.drawn_new(img, r[0])), "다시 돌려도 바뀜 0"
assert all(k in ed.STRONG for k in ("face_shape", "eyes", "brows", "nose", "lips", "eye_tilt")) and not set(ed.BODY_HARD) & set(ed.BODY_GOOD) and not set(ed.IMP_BAN) & set(ed.IMP_GOOD)
print("PASS 세계컷 설계 다듬기: 걸림 %d · 그린 카드 안 봄 · soften 이 고침 · 다시 돌려도 0" % len(scases))
