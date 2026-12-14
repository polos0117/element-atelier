#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""그림 저장소의 img/ 를 읽어 data/img.json 에 등록한다. game-atelier 의 같은 도구에서 왔다(2026-10-30).

파일 이름이 곧 등록 정보다. 카드 열쇠·세계 열쇠는 data/element-design.json, 화풍 열쇠는 data/style.json 에 있다.
카드 열쇠는 층마다 다르다 — 근본 fe · 가문주 fe-steel · 주민 fe-steel-sword. 층 사이는 붙임표(-)고 밑줄(_)은 안 들어간다.
    <카드>_<세계>_<화풍>_f.webp          세계 그림 — 세계는 fantasy(판타지) · steampunk(스팀펑크) · mecha(메카)
    <카드>_<세계>_<화풍>_f_casual3.webp   일상컷 3 — 그 세계 그림을 참고 그림으로 붙인 것이라 세계를 탄다(사용자 2026-10-30). 그 세계 몫(byForm) 안의 casual 에 든다
    <카드>_<화풍>_f_casual3.webp         (옛 꼴) 세계 없는 일상컷 — 참고 그림 없이 뽑은 시안 셋. 화풍 몫의 casual 에 그대로 둔다. 새로 만들지 않는다
    <카드>_<화풍>_f_extra1.webp          특별컷 1 — 선택(세계 없이)
    <나라>_<세계>_<화풍>_vista.webp     전경(2026-11-24 — 도시 공방에서 옮김, 철 시험) — 그 나라 그 세계의 풍경 한 장, 사람 없음 · 3:2 1536×1024. 나라 층 궤도의 배경.
                                         나라(근본) 열쇠에만 — 가문 · 주민에는 없다. 그 세계 몫(byForm) 안의 vista 에 든다. 일상컷이 아니고
                                         빈 자리 · 진행(세계 그림 + 일상 일곱)에도 안 세며, 사람이 아니라 성별 표시가 없다
  예) fe_fantasy_game_cgi_f.webp · fe-steel-sword_mecha_game_cgi_f.webp · fe_mecha_game_cgi_f_casual1.webp · og_game_keyart_f_casual1.webp(시안)
개방(_open)도 연출컷(action)도 없다 — 카드 하나에 세계 셋과 일상컷이 전부다.
성별 표시(_f)는 반드시 붙인다 — 지금은 여성만 만들지만 남성을 더해도 옛 파일의 뜻이 안 바뀐다.
화풍·세계는 목록에 있는 열쇠일 때만 떼어 낸다. 뒤에서부터 성별 → 화풍 → 세계 순으로 벗기고 남는 것이 카드 열쇠여야 한다.
그 밖의 토막이 끼면 카드 이름으로 읽히다 실패해 "그런 카드가 없다" 로 남는다 — 오타를 잡으려고 일부러 통과시키지 않는다.
누락·오타·같은 자리 충돌이 있으면 파일을 쓰지 않고 실패한다.

화면(도감·생성기)은 data/img.json 에 적힌 것만 그린다. 그림 저장소에 파일이 있어도 여기를 거치기 전에는 없는 것이다.

사용법:
    python3 tools/register-images.py            # data/img.json 에 없는 것을 더한다
    python3 tools/register-images.py --check    # 쓰지 않고 무엇이 달라지는지만 본다
    python3 tools/register-images.py --prune    # 파일이 사라진 항목도 지운다
    python3 tools/register-images.py --backfill-added ../element-atelier-img   # 날짜 없는 그림에 그림 저장소 git 이력의 날짜를(한 번)

등록한 날(added): img.json 의 "added" 에 {파일: "YYYY-MM-DD"} 로 적는다(2026-11-15 부터 새로 적는 것은 한국 시각까지 "YYYY-MM-DDTHH:MM+09:00"). 도감의 "최근 추가"·"새" 표가 읽는다.
이번에 새로 적힌 파일만 오늘 날짜를 받고, 이미 있는 날짜는 그대로 둔다. 날짜를 지어내지 않는다 — 처음부터 있던
그림은 --backfill-added 가 그림 저장소의 git 이력(그 파일이 처음 더해진 커밋 날짜)에서만 채우고, 이력에서 못 찾으면
날짜 없이 둔다(도감에 "최근" 으로 안 뜬다). 워크플로의 그림 저장소 체크아웃은 얕아서(이력 한 칸) 거기서는 채우지 않는다.
"""
import argparse
import datetime
import os
import re
import subprocess

import roster

# 그림이 사는 곳. GitHub 의 파일 목록 API 가 1000개에서 잘리므로 저장소 최상위가 아니라 img/ 에 둔다. img.json 에는
# 폴더 없이 파일 이름만 적는다 — 주소는 화면 쪽 lib/img.js 가 붙인다(where 로 저장소를 고른다).
IMG_DIR = "img"
# 그림 저장소는 여럿이 될 수 있다(pkm 은 2026-10-13 에 둘이 됐다). 한 Pages 사이트는 1 GB 까지라 차면 새 그림은
# 다음 저장소에 올린다. 지금은 다섯이다(2026-11-13 element-atelier-img-2 · 11-18 -img-3 · 12-03 -img-4 · 12-14 -img-5 를 차례로 열었다, 앞 저장소는 닫힘). 0 번이 IMG_DIR, 그 뒤가 EXTRA_DIRS 차례 — lib/img.js 의 BASES 와 같은 차례다
# (tests/img-shards.cjs 가 맞춰 본다). 워크플로는 각 저장소의 img/ 를 이 이름으로 잇는다.
# 어느 파일이 몇 번 저장소에 있는지는 img.json 의 where 에 적는다(0 번은 적지 않는다 — 옛 주소 그대로).
# 새 그림은 "열린 저장소" 에만 받는다: 체크아웃에 있는 저장소 가운데 번호가 가장 큰 것.
# 닫힌 저장소에는 이미 있는 이름의 교체만 받는다 — 새 이름이 오면 등록 전체를 멈춘다.
# 2026-11-18 셋 — element-atelier-img-2 도 닫힘(교체만), element-atelier-img-3 열림(사용자 「원소랑 삼국지 이미지 저장소 3번 다 만들어놨으니 연결도 시켜줘」)
# 2026-12-03 넷 — element-atelier-img-3 도 닫힘(교체만), element-atelier-img-4 열림(셋째가 거의 찼다 — 사용자 「응 둘 다 옮겨줘」)
# 2026-12-14 다섯 — element-atelier-img-4 도 닫힘(교체만), element-atelier-img-5 열림(사용자 「원소, 신수, 삼국지 공방의 그림 저장소 윗 버전으로 올려줘. pages랑 secret  작업은 다 해놨어.」)
SHARDS = ["element-atelier-img", "element-atelier-img-2", "element-atelier-img-3", "element-atelier-img-4", "element-atelier-img-5"]
EXTRA_DIRS = ["img-2", "img-3", "img-4", "img-5"]

# 연출컷(action)은 받지 않는다 — 이름에 끼면 "이름 꼴이 안 맞는다" 로 선다
PAT = re.compile(r"^(.+?)_(m|f|casual(\d+)|extra(\d+))\.webp$", re.I)
# 전경 — 사람이 아니라 성별 표시가 없다. <나라>_<세계>_<화풍>_vista.webp(2026-11-24). 크기는 tools/roster.py VISTA_SIZE
VISTA = re.compile(r"^(.+)_vista\.webp$")
# 화풍 견본. 카드 그림이 아니다
SKIP = re.compile(r"^style-")
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}\+09:00)?$")   # 날짜만(옛 등록) 또는 한국 시각까지(2026-11-15 — 도감 「신규 생성」 이 시간순으로)
# 얕은 그림 저장소에서 이력을 더 받을 때 한 번에 받는 칸 수와 그 끝. 끝까지 받아도 얕으면 경계 커밋의 날짜는 버린다
DEEPEN, DEEPEN_MAX = 200, 5000


def today():
    """등록 시각 — 한국 시각 YYYY-MM-DDTHH:MM+09:00(2026-11-15 사용자 「도감에 최신생성 이미지를 시간순으로」 — 하루에 수백 장이라 날짜만으로는 차례가 없다).
    검사가 갈아 끼운다(날짜만 주어도 된다)."""
    kst = datetime.timezone(datetime.timedelta(hours=9))
    return datetime.datetime.now(kst).strftime("%Y-%m-%dT%H:%M+09:00")


def git(repo, *args):
    return subprocess.run(["git", "-C", repo] + list(args), check=True,
                          capture_output=True, text=True).stdout


def history_dates(repo, folder=IMG_DIR):
    """그림 저장소 git 이력에서 {파일: 처음 더해진 커밋 날짜}.

    파일마다 `git log --diff-filter=A --format=%cs -- img/<파일>` 의 맨 아래 줄과 같은 것을 한 번에 셈한다.
    이름 바꾸기도 새 이름이 더해진 것으로 친다(--no-renames). 얕은 저장소면 --depth 를 늘려 가며 받고,
    그래도 얕으면 경계 커밋(이전 이력이 잘린 자리라 모든 파일이 거기서 "더해진" 것으로 보인다)의 날짜는 쓰지 않는다."""
    def shallow():
        return git(repo, "rev-parse", "--is-shallow-repository").strip() == "true"

    depth = DEEPEN
    while shallow() and depth <= DEEPEN_MAX:
        git(repo, "fetch", "--quiet", "--depth=%d" % depth)
        depth += DEEPEN
    edge = set()
    if shallow():
        p = git(repo, "rev-parse", "--git-path", "shallow").strip()
        p = p if os.path.isabs(p) else os.path.join(repo, p)
        if os.path.exists(p):
            edge = set(open(p).read().split())
    out, at = {}, None
    log = git(repo, "log", "--no-renames", "--diff-filter=A", "--name-only", "--format=@%H %cs", "--", folder + "/")
    for line in log.splitlines():
        if line.startswith("@"):
            sha, date = line[1:].split()
            at = None if sha in edge else date
        elif line.strip() and at:
            name = line.strip()
            if os.path.dirname(name) == folder:
                out[os.path.basename(name)] = at       # 새 것부터 내려오므로 마지막에 남는 것이 처음 더해진 날
    return out


def split_gender(head):
    """'fe-steel_fantasy_game_keyart_f' → (…, 'f'). 표시가 없으면 None.

    앞선 저장소는 표시가 없으면 여성으로 쳤는데, 그러면 한 그림을 두 철자로
    쓸 수 있어 언젠가 갈린다. 여기서는 _f 를 반드시 붙인다 — 지금은 여성만
    만들지만 나중에 남성을 더해도 옛 파일의 뜻이 안 바뀐다."""
    for g in ("f", "m"):
        if head.lower().endswith("_" + g):
            return head[:-2], g
    return head, None


def split_style(head, styles):
    """'fe-steel_fantasy_game_keyart' → ('fe-steel_fantasy', 'game_keyart').

    화풍이 안 붙었으면 style 자리가 None 이다. 이름 뒤가 아는 화풍일 때만
    떼어내므로, 화풍처럼 생겼지만 목록에 없는 토막은 카드 열쇠의 일부로 남아
    뒤에서 '그런 카드가 없다'로 걸린다."""
    for k in sorted(styles, key=len, reverse=True):
        if head.lower().endswith("_" + k):
            return head[: -len(k) - 1], k
    return head, None


def card_index():
    """카드 열쇠 → 카드 열쇠. 근본·가문주·주민 전부. 열쇠에는 공백도 밑줄도 없다(tools/element-design.py 가 본다)."""
    return {n: n for n in roster.cards()}


def split_form(head, forms):
    """'fe-steel_fantasy' → ('fe-steel', 'fantasy'). 세계가 없으면 form 자리가 None.

    split_style 과 같은 방식이다 — 아는 세계일 때만 떼어낸다. 세계 없는 옛 일상컷·특별컷은 이름이 그대로
    남고, 세계처럼 생겼지만 목록에 없는 토막이 끼면 뒤에서 '그런 카드가 없다'로 걸린다.

    이름 차례가 <카드>_<세계>_<화풍>_<성별> 인 까닭도 여기 있다. 뒤에서부터
    성별 → 화풍 → 세계 순으로 벗겨야 남는 것이 카드 열쇠가 된다."""
    for k in sorted(forms, key=len, reverse=True):
        if head.lower().endswith("_" + k):
            return head[: -len(k) - 1], k
    return head, None


def shots(bucket, slot):
    """일상컷·특별컷은 {"f": [...], "m": [...]} 꼴이다. 없는 성별은 칸이 없다."""
    v = bucket.get(slot)
    return v if isinstance(v, dict) else ({"f": v} if v else {})


def buckets(img):
    """카드 몫·화풍 몫·세계 몫을 한 줄로 늘어놓는다. 셋의 속은 같은 꼴이다."""
    def walk(v):
        yield v
        for b in (v.get("byStyle") or {}).values():
            for x in walk(b):
                yield x
        for b in (v.get("byForm") or {}).values():
            yield b

    for v in img.values():
        for x in walk(v):
            yield x


SLOTS = ("m", "f", "face", "casual", "extra", "vista", "byForm")   # vista — 세계 몫의 전경(2026-11-24)


def tidy(img, styles, forms=()):
    """칸 차례를 고정한다. 파일이 붙는 차례대로 두면 같은 내용이라도 줄이
    달라 보여서, 손으로 넣은 항목과 이 스크립트가 넣은 항목의 diff 가 지저분해진다.
    세계(byForm)도 설계표 차례(fantasy · steampunk · mecha)로 둔다 — 화면이 그 차례로 그린다."""
    order = list(styles)
    worlds = list(forms)

    def rank(seq, x):
        return (seq.index(x) if x in seq else len(seq), x)

    def one(b):
        out = {k: b[k] for k in SLOTS if k in b}
        if isinstance(out.get("byForm"), dict):
            out["byForm"] = {k: out["byForm"][k] for k in sorted(out["byForm"], key=lambda x: rank(worlds, x))}
        return out

    for v in img.values():
        bs = v.pop("byStyle", None)
        for k in [k for k in v if k not in SLOTS]:
            del v[k]
        v.update(one(dict(v)))
        for k in [k for k in v if k not in SLOTS]:
            del v[k]
        if bs:
            v["byStyle"] = {k: one(bs[k]) for k in sorted(bs, key=lambda x: rank(order, x))}


def listed_files(img):
    """img.json 이 이미 가리키고 있는 파일 전부. byStyle·byForm 안쪽까지 본다."""
    out = set()

    def take(d):
        for k in ("m", "f", "vista"):
            if d.get(k):
                out.add(d[k])
        for k in ("casual", "extra"):
            for lst in shots(d, k).values():
                for f in lst or []:
                    out.add(f)

    for b in buckets(img):
        take(b)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--prune", action="store_true", help="파일이 없어진 항목을 지운다")
    ap.add_argument("--backfill-added", metavar="그림저장소", help="날짜 없는 그림에 그 저장소 git 이력의 날짜를 채운다")
    a = ap.parse_args()

    doc = roster.read("img")
    img = doc["img"]
    idx = card_index()
    styles = roster.styles()
    forms = roster.forms()
    owner, unknown, missing = {}, [], []
    for i, d in enumerate([IMG_DIR] + list(EXTRA_DIRS)):
        if not os.path.isdir(d):
            if i == 0:
                raise SystemExit("그림 자리 %s 가 없다" % d)
            missing.append(SHARDS[i] if i < len(SHARDS) else d)
            continue
        for f in os.listdir(d):
            if not f.lower().endswith(".webp"):
                continue
            if f in owner:
                unknown.append((f, "두 그림 저장소(%s·%s)에 같은 이름이 있다 — 한쪽만 둔다" % (SHARDS[owner[f]], SHARDS[i])))
                continue
            owner[f] = i
    # 못 받은 저장소에 적힌 그림이 있으면 --prune 이 그것을 다 지운다. 아직 아무것도 안 올린 저장소(만들기 전 포함)면 잃을 것이 없다
    held = sorted({SHARDS[i] for i in (doc.get("where") or {}).values()
                   if isinstance(i, int) and 0 < i < len(SHARDS) and SHARDS[i] in missing})
    if held and a.prune:
        raise SystemExit("그림 저장소 %s 를 못 받았다 — 그 저장소 그림이 다 지워지므로 --prune 하지 않는다" % ", ".join(held))
    open_at = max([0] + [i + 1 for i, d in enumerate(EXTRA_DIRS) if os.path.isdir(d)])
    disk = set(owner)
    listed = listed_files(img)

    added = []
    for f in sorted(disk - listed):
        if SKIP.match(f):
            continue
        if owner[f] < open_at:
            unknown.append((f, "닫힌 그림 저장소 %s 에 새 그림 — 새 그림은 %s 에 올린다(이미 있는 이름의 교체만 닫힌 저장소에 둔다)"
                            % (SHARDS[owner[f]], SHARDS[open_at])))
            continue
        v = VISTA.match(f)
        if v:
            head, style = split_style(v.group(1), styles)
            head, form = split_form(head, forms)
            if roster.SEP in head and head in idx:
                unknown.append((f, "전경은 나라(근본)에만 — 가문 · 주민 카드에는 전경이 없다(<나라>_<세계>_<화풍>_vista.webp)"))
                continue
            if head not in idx:
                unknown.append((f, "그런 나라가 없다 — 전경은 <나라>_<세계>_<화풍>_vista.webp(성별 표시 없이)"))
                continue
            if not style or not form:
                unknown.append((f, "전경에 %s 열쇠가 없다 — <나라>_<세계>_<화풍>_vista.webp" % ("화풍" if not style else "세계")))
                continue
            e = img.setdefault(head, {}).setdefault("byStyle", {}).setdefault(style, {}).setdefault("byForm", {}).setdefault(form, {})
            if e.get("vista"):
                unknown.append((f, "전경 슬롯 중복: " + e["vista"]))
                continue
            e["vista"] = f
            added.append((head + " · " + styles[style] + " · " + form + " · vista", f))
            continue
        m = PAT.match(f)
        if not m:
            unknown.append((f, "이름 꼴이 안 맞는다(<카드>_<세계>_<화풍>_f.webp · <카드>_<세계>_<화풍>_f_casualN.webp · 전경 <나라>_<세계>_<화풍>_vista.webp)"))
            continue
        kind = m.group(2).lower()
        head, gender = split_gender(m.group(1))
        # 세계 그림은 성별이 뒤쪽 토막(kind)에 있고, 컷은 이름 가운데에 있다.
        # 어느 쪽이든 반드시 적혀 있어야 한다 — 빠뜨리면 한 그림을 두 철자로 쓰게 된다
        if kind in ("m", "f"):
            gender = kind
        elif not gender:
            unknown.append((f, "성별 표시(_f)가 없다"))
            continue
        head, style = split_style(head, styles)
        head, form = split_form(head, forms)
        card = idx.get(head)
        if not card:
            unknown.append((f, "그런 카드가 없다 — 카드 열쇠·세계 열쇠·화풍 열쇠 중에 잘못된 것이 있다(<카드>_<세계>_<화풍>_f.webp · 층 사이는 -)"))
            continue
        if not style:
            unknown.append((f, "화풍 열쇠가 없다 — <카드>_<세계>_<화풍>_f.webp 꼴이어야 한다"))
            continue
        e = img.setdefault(card, {})
        if style:
            e = e.setdefault("byStyle", {}).setdefault(style, {})
        # 세계가 붙었으면 그 세계 몫으로 들어간다 — 세계 그림과, 그 그림을 참고 그림으로 붙인 일상컷. 특별컷은 세계를 안 탄다
        if form:
            if kind.startswith("extra"):
                unknown.append((f, "특별컷은 세계를 안 탄다 — <카드>_<화풍>_f_extraN.webp"))
                continue
            e = e.setdefault("byForm", {}).setdefault(form, {})
        elif kind in ("m", "f"):
            unknown.append((f, "세계 열쇠가 없다 — 세계 그림은 <카드>_<세계>_<화풍>_f.webp 꼴이어야 한다(fantasy · steampunk · mecha)"))
            continue
        if kind in ("m", "f"):
            if e.get(kind):
                unknown.append((f, "세계 그림 슬롯 중복: " + e[kind]))
                continue
            e[kind] = f
        else:
            slot = "casual" if kind.startswith("casual") else "extra"
            n = int(m.group(3) or m.group(4))
            if n < 1:
                unknown.append((f, "컷 번호는 1 이상이어야 한다"))
                continue
            box = e.setdefault(slot, {})
            if not isinstance(box, dict):
                box = e[slot] = {"f": box}
            lst = box.setdefault(gender, [])
            # 기존 배열은 압축돼 있으므로 인덱스가 아니라 파일명 컷 번호로 비교한다.
            collision = next((x for x in lst if x and
                              re.search(r"_" + slot + r"0*" + str(n) + r"\.webp$", x, re.I)), None)
            if collision:
                unknown.append((f, "컷 슬롯 중복: " + collision))
                continue
            lst[:] = [x for x in lst if x]
            lst.append(f)
            lst.sort(key=lambda x: int(re.search(r"_(?:casual|extra)(\d+)\.webp$", x, re.I).group(1)))
        added.append((card + " · " + styles[style] + (" · " + form if form else "")
                      + ("" if kind in ("m", "f") else " · " + kind), f))

    # 자리를 메우려고 넣은 빈 칸은 도로 걷어낸다
    for e in buckets(img):
        for slot in ("casual", "extra"):
            if slot not in e:
                continue
            box = shots(e, slot)
            box = {g: [x for x in lst if x] for g, lst in box.items()}
            box = {g: lst for g, lst in box.items() if lst}
            if box:
                e[slot] = {g: box[g] for g in ("f", "m") if g in box}
            else:
                del e[slot]

    ghosts = sorted(listed_files(img) - disk)
    if a.prune and ghosts:
        gone = set(ghosts)
        for e in buckets(img):
            for k in ("m", "f", "vista"):
                if e.get(k) in gone:
                    del e[k]
            for k in ("casual", "extra"):
                if k not in e:
                    continue
                box = {g: [x for x in lst if x not in gone]
                       for g, lst in shots(e, k).items()}
                box = {g: lst for g, lst in box.items() if lst}
                if box:
                    e[k] = box
                else:
                    del e[k]

    # 그림이 다 빠진 세계 칸·화풍 칸은 남겨봐야 하나 더 있는 것처럼 보인다(세계 칸은 세계 그림도 일상컷도 없을 때)
    for v in img.values():
        bs = v.get("byStyle")
        if bs is None:
            continue
        for b in bs.values():
            bf = b.get("byForm")
            if bf is not None:
                for k in [k for k, x in bf.items() if not x or not any(x.get(s) for s in ("m", "f", "casual", "vista"))]:
                    del bf[k]
                if not bf:
                    del b["byForm"]
        for k in [k for k, b in bs.items() if not b]:
            del bs[k]
        if not bs:
            del v["byStyle"]

    img = {k: v for k, v in img.items() if v}      # 그림이 다 빠진 카드 칸도 지운다(전경만 있던 나라를 --prune 한 뒤, 2026-11-24)
    tidy(img, styles, forms)
    # 등록한 날 — 적혀 있는 그림만 남긴다(--prune 으로 빠진 그림은 날짜도 빠진다). 새로 적힌 것만 오늘
    final = listed_files(img)
    dates = {f: d for f, d in (doc.get("added") or {}).items()
             if f in final and isinstance(d, str) and DATE.match(d)}
    stamp = today()
    for _, f in added:
        dates.setdefault(f, stamp)
    filled = 0
    if a.backfill_added:
        for f, d in history_dates(a.backfill_added).items():
            if f in final and f not in dates:
                dates[f] = d
                filled += 1
    if dates or "added" in doc:
        doc["added"] = dict(sorted(dates.items()))
    # 저장소 자리 — 0 번이 아닌 것만. 못 받은 저장소의 그림·파일이 없어진 그림은 --prune 전에는 자리를 남긴다
    # (지우면 주소가 0 번으로 돌아가 404 가 된다). 등록 안 하는 화풍 견본(style-)도 적는다 — 생성기가 그린다
    where = {f: i for f, i in owner.items() if i > 0}
    if not a.prune:
        for f, i in (doc.get("where") or {}).items():
            if f not in owner and isinstance(i, int) and 0 < i < len(SHARDS):
                where[f] = i
    if where or "where" in doc:
        doc["where"] = dict(sorted(where.items()))
    doc["img"] = dict(sorted(img.items()))
    doc["count"] = len(img)
    if not a.check and not unknown:
        roster.write("img", doc)

    print("[%s] data/img.json · 카드 %d · 파일 %d"
          % ("검증 실패·저장 안 함" if unknown else ("대조" if a.check else "완료"), len(img), len(listed_files(img))))
    print("  그림 저장소: " + " · ".join("%s %d" % (SHARDS[i], sum(1 for v in owner.values() if v == i))
                                        for i in range(len(SHARDS)) if i == 0 or i <= len(EXTRA_DIRS))
          + " · 새 그림은 %s" % SHARDS[open_at] + (" · 못 받은 저장소 " + ", ".join(missing) if missing else ""))
    print("  등록 후보 %d%s" % (len(added), " — 오류로 저장 안 함" if unknown else ""))
    print("  등록한 날 %d / %d%s" % (len(dates), len(final),
                                ((" · 이력에서 채움 %d" % filled) if a.backfill_added else "")))
    for card, f in added[:20]:
        print("     %-32s %s" % (card, f))
    if ghosts:
        print("  적혀 있는데 파일이 없는 것 %d%s"
              % (len(ghosts), " (지웠다)" if a.prune and not a.check else " — --prune 으로 지운다"))
        for f in ghosts[:10]:
            print("     %s" % f)
    if unknown:
        print("  등록 못 한 파일 %d" % len(unknown))
        for f, why in unknown:
            print("     %-44s %s" % (f, why))
    odd = roster.art_size([IMG_DIR] + [d for d in EXTRA_DIRS if os.path.isdir(d)])
    if odd:
        print("  크기가 안 맞는 그림 %d(세계 그림 %d×%d · 일상컷은 계획 화면비대로 · 전경 %d×%d)"
              % (len(odd), roster.ART_SIZE[0], roster.ART_SIZE[1], roster.VISTA_SIZE[0], roster.VISTA_SIZE[1]))
        for name, w, h, why in odd[:10]:
            print("     %-44s %d×%d — %s" % (name, w, h, why))
    if missing and os.environ.get("GITHUB_ACTIONS"):
        print("::warning::그림 저장소 %s 를 못 받았다 — 그쪽 자리는 그대로 두고, 새 그림은 %s 로 받는다" % (", ".join(missing), SHARDS[open_at]))
    annotate(added, ghosts, unknown, a.prune and not a.check and not unknown, odd)
    if unknown:
        raise SystemExit(1)


def annotate(added, ghosts, unknown, pruned, odd=()):
    """GitHub Actions 로 돌 때는 실행 화면에도 남긴다.

    등록 못 한 파일이 있으면 저장하지 않고 실패한다. 실행 요약에 원인을 모두 남긴다."""
    if not os.environ.get("GITHUB_ACTIONS"):
        return
    for f, why in unknown:
        print("::error file=%s::그림을 등록하지 못했다 — %s" % (f, why))
    for f in ghosts:
        print("::warning::%s 가 img.json 에 적혀 있는데 파일이 없다%s"
              % (f, " (지웠다)" if pruned else " — --prune 으로 지운다"))
    for name, w, h, why in odd:
        print("::warning file=%s::%d×%d 로 들어왔다 — %s" % (name, w, h, why))
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if not path:
        return
    with open(path, "a", encoding="utf-8") as f:
        f.write("### 그림 등록\n\n")
        f.write("- 새로 등록 **%d**\n" % len(added))
        for card, name in added:
            f.write("  - `%s` ← %s\n" % (card, name))
        if unknown:
            f.write("- 등록 못 한 파일 **%d** — 카드 열쇠(근본 fe · 가문주 fe-steel · 주민 fe-steel-sword)와 파일 이름이 맞는지 본다\n"
                    % len(unknown))
            for name, why in unknown:
                f.write("  - `%s` — %s\n" % (name, why))
        if ghosts:
            f.write("- 적혀 있는데 파일이 없는 것 **%d**\n" % len(ghosts))
        if odd:
            f.write("- 크기가 안 맞는 그림 **%d** — 세계 그림은 %d×%d, 일상컷은 계획 화면비대로(1024×1536 · 1024×1024 · 1536×1024), 전경은 1536×1024\n"
                    % (len(odd), roster.ART_SIZE[0], roster.ART_SIZE[1]))
            for name, w, h, why in odd:
                f.write("  - `%s` — %d×%d · %s\n" % (name, w, h, why))


if __name__ == "__main__":
    main()
