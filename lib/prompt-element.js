/* 지시문 조립 — 표(lib/prompt-spec.js)와 설계표(data/element-design.json)·화풍 판(data/style.json)으로 영어 지시문을 짓는다.
   ES 모듈도 빌드도 쓰지 않는다. window.AtelierPrompt 하나만 붙인다 — 생성기 화면·검사·허브(공방 모음)가 같이 쓴다.

   카드 = 세 층 가운데 하나: 근본(나라) · 가문주(나라-가문) · 주민(나라-가문-주민). 열쇠는 tools/roster.py 와 같은 규칙(하이픈).
   build(D, S, card, world, opts) → 지시문 글. D 는 설계표, S 는 화풍 판(style.json), card 는 카드 열쇠, world 는 세계 열쇠,
   opts 는 { style, notes: {scene, outfit, custom}, look: {params, faceDesignOn, silhouetteOn, exposure}, shot: {scene, time, pose, expr} } — 외형 표는 lib/look-spec.js(없으면 외형 줄을 안 싣는다).
   shot.scene 은 설계표 worlds.<세계>.scenes 의 열쇠(비우면 세계 글의 장소), time 은 T.WORLD_TIMES, pose 는 T.WORLD_POSES(비우면 카드 자세), expr 은 T.EXPRESSION_DETAIL 의 열쇠.
   buildCasual(D, S, card, scene, opts) → 일상컷 지시문(트리 버전2). scene 은 생성기의 버전2 장면, opts 는 { style, tree, tree2 }(표 둘).
   casualFile(card, style, n) · casualRecord(D, S, card, scene, opts, n) 도 같이. */
(function (root) {
  'use strict';
  var SEP = '-';
  var T = root.AtelierSpec;

  function fitO(t, sc, en) { var M = root.AtelierCasualTreeV2; return M && M.fitOutfit && sc && !sc.own && !/^gcm?_/.test(String(sc.item || '')) ? M.fitOutfit(t, sc.frame, en) : en; }   /* 직업컷 · 코스프레 옷 글은 원문 그대로 */   /* 발이 안 보이는 구도면 신발 조각을 뺀다(2026-12-15 지시문 검토 — 공용 fitOutfit) */
  function fill(t, m) { return String(t).replace(/\{(\w+)\}/g, function (_, k) { return m[k] != null ? m[k] : ''; }); }
  function trim(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  /* 원소 사실 칸 — 번호·기호·이름 */
  function element(D, key) { return (D.elements || []).filter(function (e) { return e.key === key; })[0] || null; }
  function nationOf(D, key) { return (D.nations || []).filter(function (n) { return n.key === key; })[0] || null; }

  /* 카드 열쇠 → {tier, nation, family, citizen, ko, en} */
  /* opts.variant(1 · 2 — 우리 1안 · 2안, 2026-11-29)를 주면 카드에 박는다 — 그 카드로 짓는 외형(lookOf · silOf)이 그 안을 쓴다. 안 주면 고른 안(look.pick) */
  function card(D, key, opts) {
    var p = String(key || '').split(SEP), n = nationOf(D, p[0]), e = element(D, p[0]), v = opts && (opts.variant === 1 || opts.variant === 2) ? opts.variant : 0;
    if (!n || !e) return null;
    var out = { key: key, tier: 'root', nation: n, element: e, family: null, citizen: null, ko: e.ko, en: e.en };
    if (v) out.variant = v;
    if (p.length === 1) return out;
    var f = (n.families || []).filter(function (x) { return x.key === p[1]; })[0];
    if (!f) return null;
    out.family = f; out.tier = 'lord'; out.ko = f.ko; out.en = f.en;
    if (p.length === 2) return out;
    var c = (f.citizens || []).filter(function (x) { return x.key === p[2]; })[0];
    if (!c || p.length > 3) return null;
    out.citizen = c; out.tier = 'citizen'; out.ko = c.ko; out.en = c.en;
    return out;
  }

  /* 설계표 차례대로 모든 카드 */
  function cards(D) {
    var out = [];
    (D.nations || []).forEach(function (n) {
      out.push(n.key);
      (n.families || []).forEach(function (f) {
        out.push(n.key + SEP + f.key);
        (f.citizens || []).forEach(function (c) { out.push(n.key + SEP + f.key + SEP + c.key); });
      });
    });
    return out;
  }

  /* 이 카드가 사는 세계 — 근본·가문주는 셋 다, 주민은 설계표의 worlds */
  function worldsOf(D, key) {
    var c = card(D, key), all = ((D.vocab || {}).worlds) || T.WORLDS.map(function (w) { return w.key; });
    if (!c) return [];
    if (c.tier !== 'citizen') return all.slice();
    return all.filter(function (w) { return (c.citizen.worlds || []).indexOf(w) >= 0; });
  }

  function styleText(S, styleKey, slot) {
    var st = (S && S.styles || {})[styleKey || (S && S['default'])];
    if (!st) return '';
    var v = (st.versions || []).filter(function (x) { return x.v === st.current; })[0] || (st.versions || [])[0] || {};
    return v[slot || 'text'] || '';
  }
  /* 화풍 판의 얼굴 낱말(2026-11-02 v3) — {'칸.값': 글}. 지시문으로 옮길 때만 바꿔 적는다(설계표 값은 그대로). 옛 판엔 없어 옛 기록 지시문이 그대로 나온다 */
  function styleFace(S, styleKey) {
    var st = (S && S.styles || {})[styleKey || (S && S['default'])];
    if (!st) return {};
    var v = (st.versions || []).filter(function (x) { return x.v === st.current; })[0] || {};
    return v.face || {};
  }
  /* 화풍 판의 표정 글(v3 — 놀람을 낮춘다)과 FACE 줄 끝 한 마디. 옛 판엔 없다 */
  function styleVer(S, styleKey) {
    var st = (S && S.styles || {})[styleKey || (S && S['default'])];
    return st ? (st.versions || []).filter(function (x) { return x.v === st.current; })[0] || {} : {};
  }
  function exprText(S, styleKey, k, fallback) { var e = styleVer(S, styleKey).expr || {}; return e[k] || fallback; }
  function styleVersion(S, styleKey) {
    var st = (S && S.styles || {})[styleKey || (S && S['default'])];
    return st ? st.current : '';
  }

  /* ══ 외형 ══ 설계표의 look(나라 ← 가문이 덮어쓴 것, 주민은 가문 것) + 생성기 외형 칸. 표는 lib/look-spec.js(game 의 외형 선택지 그대로).
     opts.look = { params: {열쇠: 값}, faceDesignOn, silhouetteOn, exposure }. 직접 고른 항목이 설계의 그 묶음을 이긴다(game 의 faceItems·silhouetteItems 와 같은 규칙).
     사용자 2026-10-30 「게임 공방처럼 원소·물질의 특성을 살려 외형 특징을 잡고 가자 — 팔레트 색을 머리·눈 색으로」 */
  /* 세계마다 다른 사람(2026-10-30) — 근본은 나라 → 나라의 그 세계. 세계를 안 주면 공통 값만(색·체형 + 나라 기본).
     가문주·주민이 근본을 너무 따라갔다(사용자 2026-11-01 「가주나 다른 물건들이 근본원소의 외형값을 너무 많이 따라가. 특히 체형은 슬랜더로 치우친」 —
     가문주는 머리·눈 색만 자기 것이고 체형·헤어·얼굴형·눈·눈썹·코·입이 근본 그대로, 주민도 체형·눈썹·코·입이 가문(=근본) 그대로였다).
     이제 가문주는 설계표 가문 look 에 적은 칸만 가문 것이고, 안 적은 칸(체형 · 헤어 · 얼굴형 · 눈 · 눈썹 · 코 · 입)은 가문주 열쇠로 근본과 다르게 돌린다.
     주민은 머리색이 물건의 재질 색, 눈 색은 가문(핏줄), 나머지 일곱은 주민 열쇠로 가문주와도 근본과도 다르게 돌린다. 체형 · 눈썹 · 코 · 입은 세 세계 공통, 헤어 · 얼굴형 · 눈은 세계마다.
     다시(사용자 2026-11-01 「가문주 외형도 근본 쪽 따라갈 필요가 없을거 같아. 각자 그 물질이나 물건을 생각했을 때 떠오르는 이미지로」) — 가문주 · 주민 모두 설계표 look 에
     일곱 칸 + 사는 세계마다 헤어 · 얼굴형 · 눈을 직접 적는다(tools/element-design.py 가 다 찼는지 본다). 아래 돌림은 적힌 칸이 없을 때의 대비로만 남는다 */
  var LOOK_TURN = [['silhouette', 'body', 3, false], ['silhouette', 'hair', 0, true], ['face', 'face_shape', 7, true], ['face', 'eyes', 13, true],
    ['face', 'brows', 19, false], ['face', 'nose', 23, false], ['face', 'lips', 29, false]];
  /* 위로 올려 묶는 머리 — 스팀펑크에선 돌리지 않는다(2026-11-16 삼국지에서 옮긴 올림머리 일곱도, tools/element-design.py UPDO 와 같다) */
  var UPDO = ['updo_bun', 'double_buns', 'chignon', 'messy_bun', 'topknot_tails', 'twin_loops', 'cloud_updo', 'tilted_bun', 'bun_tails'];   /* bun_tails(2026-11-29 core v11) */
  /* 앞머리 · 가르마 · 머리 길이도 그 사람 것만(가르마 · 머리 길이 2026-11-29 core v10 — 앞머리 · 헤어스타일을 따라가서, 헤어스타일을 돌려 받는 아래 층에 새면 안 맞는다) */
  var OWN_HAIR = ['bangs', 'parting', 'hair_length'];
  var OWN_FACE = ['age', 'impression', 'skin_tone', 'eye_size', 'eye_tilt', 'mark', 'expr', 'cheeks', 'eye_spacing', 'eye_detail'];   /* 광대 · 눈 간격 · 눈매 디테일(2026-11-29 core v9)도 그 사람 것만 */
  /* ══ 우리 2안(2026-11-29 사용자 「세계컷은 세계별 1안 2장, 2안 2장, gpt1,2 각 1장. 총 6장으로 바꿔줘」 · A5 「1안도 남기는식으로」) ══
     설계표 그 카드 제 look 의 alt — look 과 같은 꼴(face · silhouette · worlds.<세계>.face|silhouette)에 1안과 다른 값만, 세계 실루엣은 look.alt.worlds.<세계>.sil
     (1안 실루엣 sil.<세계> 의 2안 자리 — 주민은 1안에 실루엣이 없고 2안에만 있을 수 있다). 빈 글('')은 「2안엔 없음」(1안 광대 · 눈 간격 · 눈매 디테일을 뺀다).
     look.pick = {세계: 2} — 사용자가 그 세계에서 2안을 골랐다(없거나 1 이면 1안). tools/element-design.py alt 가 짓고 pick 이 적는다.
     2안은 그 카드 제 층에만 얹는다 — 근본 · 가문주의 2안은 아래 층(가문주 · 주민)이 물려받지 않는다(lookBase 는 늘 1안끼리). 어느 안인가는 card(D, key, { variant }) 가 박은 값 → 고른 안 → 1안 */
  function ownLook(c) { var o = c && (c.citizen || c.family || c.nation); return (o && o.look) || {}; }
  function altOf(c) { var a = ownLook(c).alt; return a && typeof a === 'object' ? a : null; }
  function pickOf(c, world) { return altOf(c) && (ownLook(c).pick || {})[world] === 2 ? 2 : 1; }
  function variantOf(c, world) { if (!c) return 1; if (c.variant === 1 || c.variant === 2) return c.variant === 2 && altOf(c) ? 2 : 1; return pickOf(c, world); }
  /* 그 안의 카드 — 같은 카드에 안만 박은 사본(1안 · 2안 둘 다 견줄 때) */
  function withVariant(c, v) { var x = Object.assign({}, c); x.variant = v; return x; }
  /* 우리 설계 안 모두 — [1안] 또는 [1안, 2안] */
  function oursAll(c) { return altOf(c) ? [withVariant(c, 1), withVariant(c, 2)] : [withVariant(c, 1)]; }
  /* ══ 의상 디테일(2026-11-29 세계컷 확장 — 사용자 「실루엣은 아까 위에 추천한거처럼 의상디테일 칸도 넣자」) ══
     설계표 그 카드 제 look 의 outfit_detail — 1안 look.worlds.<세계>.outfit_detail, 2안 look.alt.worlds.<세계>.outfit_detail, ['<부위>.<열쇠>' 둘](표 T.OUTFIT_DETAILS).
     그 사람 것만 — 앞머리처럼 물려받지 않는다(근본 · 가문주의 1안 · 2안 디테일은 가문주 · 주민에게 안 내려간다). 2안에 없으면 없다(1안 것으로 메우지 않는다).
     실루엣과 부딪치는 것(not · partNot)과 주민이 못 쓰는 부위(citizen: false — 물건이 의상을 이끈다)는 싣지 않는다 — 생성기에서 다른 실루엣을 골라도 */
  function detailKeys(c, world) {
    if (!c) return [];
    var box = variantOf(c, world) === 2 ? ((((altOf(c) || {}).worlds) || {})[world] || {}) : (((ownLook(c).worlds) || {})[world] || {});
    return Array.isArray(box.outfit_detail) ? box.outfit_detail.slice() : [];
  }
  function detailPart(k) { return ((T.OUTFIT_DETAILS || {}).parts || []).filter(function (p) { return p.key === k; })[0] || null; }
  function detailRow(world, id) {
    var OD = T.OUTFIT_DETAILS || {}, p = String(id || '').split('.'), r = byKey((OD[world] || {})[p[0]], p[1]), pt = detailPart(p[0]);
    return r && pt ? { id: id, part: p[0], key: p[1], en: r.en, ko: r.ko, citizen: !!pt.citizen, not: (r.not || []).concat((((OD.partNot || {})[world] || {})[p[0]]) || []) } : null;
  }
  function detailsOf(c, world, sil) {
    var sk = sil ? sil.key : '';
    return detailKeys(c, world).map(function (k) { return detailRow(world, k); }).filter(function (r) { return r && (!c.citizen || r.citizen) && (!sk || r.not.indexOf(sk) < 0); });
  }
  function detailHead(c) { var OD = T.OUTFIT_DETAILS || {}; return c && c.citizen ? OD.headCitizen : OD.head; }
  function detailLine(c, world, sil) { var ds = detailsOf(c, world, sil); return ds.length ? detailHead(c) + ds.map(function (r) { return r.en; }).join('; ') + '.' : ''; }
  /* 그 세계 디테일 목록(GPT 칸 — 주민은 마감 부위만) — [{ part, label, rows: [{ id, en, not }] }] */
  function detailTable(c, world) {
    var OD = T.OUTFIT_DETAILS || {};
    return (OD.parts || []).filter(function (p) { return !c.citizen || p.citizen; }).map(function (p) {
      return { part: p.key, label: p.key.toUpperCase(), rows: ((OD[world] || {})[p.key] || []).map(function (r) { return detailRow(world, p.key + '.' + r.key); }) };
    });
  }
  function lookOf(c, world) {
    var out = lookBase(c, world), a = variantOf(c, world) === 2 ? altOf(c) : null;
    if (!a) return out;
    var aw = world && a.worlds && a.worlds[world] || {};
    ['face', 'silhouette'].forEach(function (g) { Object.assign(out[g], a[g] || {}, aw[g] || {}); Object.keys(out[g]).forEach(function (k) { if (out[g][k] === '') delete out[g][k]; }); });
    return out;
  }
  /* 카드 열쇠 · 세계 · 안 → 외형(설계표 그 안 · 그 세계) — 도구 · 화면이 같은 합치기를 쓰게 한 곳(2026-11-29). variant 를 비우면 고른 안 */
  function lookFor(D, key, world, variant) { var c = card(D, key, { variant: variant }); return c ? lookOf(c, world) : null; }
  function lookBase(c, world) {
    var n = (c.nation.look || {}), f = (c.family && c.family.look) || {}, nw = world && n.worlds && n.worlds[world] || {}, fw = world && f.worlds && f.worlds[world] || {};
    var root = { face: Object.assign({}, n.face || {}, nw.face || {}), silhouette: Object.assign({}, n.silhouette || {}, nw.silhouette || {}) };
    if (!c.family) return root;
    var V = T.VOCAB_EN || {}, wi = Math.max(0, ['fantasy', 'steampunk', 'mecha'].indexOf(world));
    /* 걸음 2 — 세 세계가 갈린다(빼고 남은 목록 길이가 홀수일 때 늘, 짝수면 헤어가 갈라 준다) */
    /* 스팀펑크에선 올림머리로 돌리지 않는다 — 시대 옷차림이 이미 머리를 올리게 당겨서 스팀펑크 그림 스물하나 중 아홉이 올림머리였다(사용자 2026-11-01 「스팀펑크 쪽은 모든 물체에서 헤어스타일이 위로 묶은 머리가 너무 많아」) */
    var turn = function (key, axis, avoid, salt, perWorld) {
      var all = Object.keys(V[axis] || {}).filter(function (k) { return avoid.indexOf(k) < 0 && !(axis === 'hair' && world === 'steampunk' && UPDO.indexOf(k) >= 0); });
      return all.length ? all[(hashKey(key) + salt + (perWorld ? wi * 2 : 0)) % all.length] : avoid[0];
    };
    var mine = { face: Object.assign({}, f.face || {}, fw.face || {}), silhouette: Object.assign({}, f.silhouette || {}, fw.silhouette || {}) };
    var lordKey = c.nation.key + SEP + c.family.key, lord = { face: Object.assign({}, root.face), silhouette: Object.assign({}, root.silhouette) };
    LOOK_TURN.forEach(function (r) { var g = r[0], a = r[1]; if (!mine[g][a] && root[g][a]) lord[g][a] = turn(lordKey, a, [root[g][a]], r[2], r[3]); });
    OWN_FACE.forEach(function (a) { delete lord.face[a]; }); OWN_HAIR.forEach(function (a) { delete lord.silhouette[a]; });
    Object.assign(lord.face, mine.face); Object.assign(lord.silhouette, mine.silhouette);
    if (!c.citizen) return lord;
    var out = { face: Object.assign({}, lord.face), silhouette: Object.assign({}, lord.silhouette) };
    LOOK_TURN.forEach(function (r) { var g = r[0], a = r[1]; if (lord[g][a]) out[g][a] = turn(c.key, a, [lord[g][a], root[g][a]], r[2], r[3]); });
    /* 주민도 제 물건에서 떠오르는 외형을 설계표에 다 적는다(2026-11-01) — 적힌 칸이 이기고, 돌림은 빈칸 대비일 뿐 */
    /* 얼굴 설계 칸(나이감 · 인상 · 피부 · 눈 크기 · 눈꼬리 · 표식 · 표정 · 앞머리)은 물려받지 않는다 — 그 사람 것만(2026-11-01) */
    OWN_FACE.forEach(function (a) { delete out.face[a]; }); OWN_HAIR.forEach(function (a) { delete out.silhouette[a]; });
    var cl = c.citizen.look || {}, cw = world && cl.worlds && cl.worlds[world] || {};
    Object.assign(out.silhouette, cl.silhouette || {}, cw.silhouette || {}); Object.assign(out.face, cl.face || {}, cw.face || {});
    return out;
  }
  /* 열쇠 → 늘 같은 수(가문주 · 주민 외형 돌리기) */
  function hashKey(k) { var x = 0; for (var i = 0; i < String(k).length; i++) x = (x * 31 + String(k).charCodeAt(i)) % 100003; return x; }
  function en(axis, key) { return ((T.VOCAB_EN || {})[axis] || {})[key] || key || ''; }
  function isHex(v) { return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v); }
  /* 외형 칸 {열쇠: 값} → [[열쇠, 값]] — 외형 묶음(base·build·face·hair)의 값 있는 것만. 직접 입력(__custom__)은 그 글(열쇠_custom)로 */
  function identityParams(params) {
    var out = [];
    if (!T.PARAM_DEFS) return out;
    Object.keys(params || {}).forEach(function (k) {
      var d = T.PARAM_DEFS.filter(function (x) { return x.key === k; })[0], v = params[k];
      if (!d || T.IDENTITY_GROUPS.indexOf(d.group) < 0 || T.IDENTITY_EXCLUDED.indexOf(k) >= 0) return;
      if (v === '__custom__') v = trim(params[k + '_custom']);
      if (!v || v === 'AUTO') return;
      out.push([k, v]);
    });
    return out;
  }
  function chosenKeys(params) { var out = {}; identityParams(params).forEach(function (p) { out[p[0]] = 1; }); return out; }
  /* game 의 paramValues — 저장된 열쇠는 그대로, 풀이만 붙인다 */
  function paramValues(raw) {
    var out = raw.map(function (p) { return p.slice(); });
    var value = function (k) { var p = raw.filter(function (p) { return p[0] === k; })[0]; return p ? p[1] : ''; };
    var has = function (k) { return !!value(k); };
    out = out.map(function (p) {
      var guide = T.PARAM_GUIDES[p[0]] && T.PARAM_GUIDES[p[0]][p[1]];
      if (p[0] === 'hair length' && guide && T.HAIR_LENGTH_LIMITS[value('hairstyle')]) return [p[0], T.HAIR_LENGTH_LIMITS[value('hairstyle')][1]];
      if (p[0] === 'eye shape' && ((p[1] === 'large' && has('eye size')) || (p[1] !== 'large' && has('eye tilt'))) && T.EYE_CONTOURS[p[1]]) return [p[0], T.EYE_CONTOURS[p[1]]];
      if (T.COLOR_KEYS[p[0]] && isHex(p[1])) return [p[0], p[1].toUpperCase()];
      return [p[0], guide ? p[1] + ' — ' + guide[1] : p[1]];
    });
    if (has('body type')) out.push(['body scope', 'Body type sets the build; body details adjust within it. These describe anatomy beneath the costume, not costume volume.']);
    if (has('hairstyle')) out.push(['hair scope', 'Keep the cut and its fixed length; other hair settings adjust within it. Hair choices do not set ethnicity.']);
    if (T.FACE_KEYS.some(has)) out.push(['facial precedence', 'Explicit facial geometry controls the actual outline, above style, ethnicity or demeanor; shading and expression must not reshape it.']);
    if (has('facial character')) out.push(['demeanor scope', 'Facial character affects demeanor only; preserve age and geometry. Explicit scene expression takes priority.']);
    if (has('facial ethnicity')) out.push(['ethnicity scope', 'Broad ancestry cue with individual variation; preserve explicit geometry, skin tone and hair. No stereotyped features.']);
    var right = value('eye color'), left = value('second eye color');
    out = out.filter(function (p) { return p[0] !== 'second eye color'; });
    if (left && left !== right) out.push(['heterochromia', 'Character-relative right eye is ' + (right || 'one chosen primary color, different from ' + left) + '; left eye is ' + left + '. Keep the sides; do not blend colors.']);
    else if (right) out.push(['eye color consistency', 'both eyes are ' + right]);
    return out;
  }
  /* 설계의 얼굴 여섯 → FACE 줄 항목. 직접 고른 묶음·끈 경우는 빠진다 */
  function faceItems(c, look, world, fw) {
    look = look || {}; fw = fw || {}; var f = lookOf(c, world).face, chosen = chosenKeys(look.params);
    if (look.faceDesignOn === false || !T.FACE_PARAM) return [];
    var base = Object.keys(T.FACE_PARAM).filter(function (k) { return f[k] && !chosen[T.FACE_PARAM[k]]; }).map(function (k) { return [k, fw[k + '.' + f[k]] || en(k, f[k])]; });
    if (!designedFace(f)) return base.map(function (p) { return p[1]; });
    /* 얼굴 설계(2026-11-01) — 인상이 먼저, 피부 · 윤곽 · 눈(크기 · 꼬리 · 모양) · 눈썹 · 코 · 입 · 눈 색 · 표식 */
    var FD = T.FACE_DESIGN, d = function (k) { return f[k] && FD[k][f[k]] && !chosen[FD.param[k]] ? (fw[k + '.' + f[k]] || FD[k][f[k]]) : ''; }, get = function (k) { var p = base.filter(function (x) { return x[0] === k; })[0]; return p ? p[1] : ''; };
    var eyes = [d('eye_size'), get('eyes')].filter(Boolean).join(' — ') + (d('eye_tilt') ? ', ' + d('eye_tilt') : '');
    /* 광대 · 눈 간격 · 눈매 디테일(2026-11-29 core v9 「나머지는 넣어줘」 — 삼국지 공방과 같이) — 얼굴형 뒤 · 눈 뒤에 붙는다. 없으면 그대로 */
    eyes += [d('eye_spacing'), d('eye_detail')].filter(Boolean).map(function (x) { return ', ' + x; }).join('');
    var shape = [get('face_shape'), d('cheeks')].filter(Boolean).join(', ');
    var imp = d('impression');
    return [imp ? 'first impression — ' + imp : '', d('skin_tone'), shape, eyes, get('brows'), get('nose'), get('lips'), get('eye_color'), d('mark')].filter(function (x) { return x && x !== ', '; });
  }
  function designedFace(f) { return !!(T.FACE_DESIGN && f && f.impression && T.FACE_DESIGN.impression[f.impression]); }
  /* 설계의 실루엣 셋 → SILHOUETTE 줄 항목 */
  function silhouetteItems(c, look, world) {
    look = look || {}; var s = lookOf(c, world).silhouette, chosen = chosenKeys(look.params), out = [];
    if (look.silhouetteOn === false || !T.SIL_PARAM) return out;
    if (s.body && !chosen[T.SIL_PARAM.body]) out.push(en('body', s.body) + ' build');
    if (s.hair && !chosen[T.SIL_PARAM.hair]) {
      var hb = hairBits(s, chosen, (T.FACE_DESIGN || {}));
      out.push(en('hair', s.hair) + (hb.len ? ', ' + hb.len : '') + (hb.bangs ? ' with ' + hb.bangs + (hb.part ? ' and ' + hb.part : '') : ''));
    }
    if (s.hair_color && !chosen[T.SIL_PARAM.hair_color]) out.push(en('hair_color', s.hair_color));
    return out;
  }
  /* 머리 길이 · 앞머리 · 가르마 글(2026-11-29 core v10) — 「<헤어스타일>, <길이> with <앞머리> and <가르마>」. tab 은 FACE_DESIGN(영어) 또는 STRUCT.ko(한글, 없으면 영어).
     직접 고른 머리 길이 · 가르마 · 앞머리가 이긴다 — 고르면 설계 값이 빠진다(가르마는 앞머리를 고르면 같이 빠진다). 빈 칸은 아무것도 더하지 않는다(그린 카드 지시문은 그대로) */
  function hairBits(s, chosen, tab, alt, keepBangs) {
    var P = (T.FACE_DESIGN || {}).param || {}, pick = function (ax) { var t = tab[ax] || {}, a = (alt || {})[ax] || {}; return s[ax] ? (t[s[ax]] || a[s[ax]] || '') : ''; };
    var bangs = chosen.bangs && !keepBangs ? '' : pick('bangs');   /* keepBangs — 구조판 2절은 고른 앞머리를 설계 앞머리 앞에 붙인다(applyChosen), 가르마만 뺀다 */
    return { len: chosen[P.hair_length] ? '' : pick('hair_length'), bangs: bangs, part: bangs && !chosen.bangs && !chosen[P.parting] ? pick('parting') : '' };
  }
  function ageLine(look, f) {
    var v = ((look || {}).params || {})['apparent age'];
    if (v === '__custom__') v = trim((look.params || {})['apparent age_custom']);
    /* 설계표 나이감(2026-11-01) — 모두에게 같은 「soft full cheeks · soft smile」 줄이 얼굴을 하나로 만들었다 */
    if ((!v || v === 'AUTO') && f && f.age && T.FACE_DESIGN && T.FACE_DESIGN.age[f.age]) return T.FACE_DESIGN.age[f.age];
    if (!v || v === 'AUTO') v = T.AGE_DEFAULT;
    return T.AGE_LINES ? (T.AGE_LINES[v] || ('AGE: ' + v + '.')) : '';
  }
  /* 노출 — 비우면 싣지 않는다. 과감은 세계에 제 문장이 있으면 그것(판타지·스팀펑크 — 2026-10-30), 없으면 겉옷 꼴로 공용 문장(EXPOSURE_LAYER) */
  function exposureLine(look, world, citizen) {
    var e = T.EXPOSURE && T.EXPOSURE[(look || {}).exposure];
    if (!e) return '';
    if (typeof e === 'string') return e;
    var W = T.WORLDS.filter(function (w) { return w.key === world; })[0];
    if (W && W.exposureBold) return citizen && T.CITIZEN_EXPOSURE_BOLD && W.exposureBoldCitizen !== true ? T.CITIZEN_EXPOSURE_BOLD : W.exposureBold;   /* 메카는 주민도 장갑이라 세계 문장(exposureBoldCitizen) */
    return e[T.EXPOSURE_LAYER[world]] || e.open;
  }
  /* 가슴 재단(2026-12-09 사용자 「세계컷, 일상컷 공통 의상중에 언더붑이나 사이드붑의상도 있음 좋겠는데」 → 「모든 공방」) — 그 카드 · 세계 · 안의 chest
     (1안 look.worlds.<세계>.chest · 2안 look.alt.worlds.<세계>.chest — 그 사람 것만, 물려받지 않는다). 비거나 모르는 값이면 ''(= cleavage, 글 그대로) */
  function chestOf(c, world) {
    if (!c) return '';
    var box = variantOf(c, world) === 2 ? ((((altOf(c) || {}).worlds) || {})[world] || {}) : (((ownLook(c).worlds) || {})[world] || {});
    return T.CHEST && T.CHEST[box.chest] ? box.chest : '';
  }
  /* chestCut(글, 재단) — 재단이 없거나 cleavage 면 글 그대로. 마디(경계 「,」 · 「;」 · 「 — 」, 경계는 그대로)로 나눠 「(natural )cleavage」 가 든 첫 마디의
     앞부분 전체를 T.CHEST[재단].en 으로 바꾸고(앞 공백은 둔다) 「(natural )cleavage」 뒤 꼬리(「 framed by the chest plates」 …)는 살린다. 없으면 글 그대로(검사가 잡는다) */
  var CLEAVAGE = /(?:natural )?cleavage/;
  function chestCut(text, cut) {
    /* 가슴 창(「… window with (natural) cleavage」)은 창 자리만 window 글(명사구)로 — 앞 「open by design at」 · 뒤 「, and …」 가 산다. 그 밖엔 첫 cleavage 마디를 en 으로, 꼬리 「framed by …」 · 「and …」 는 쉼표로(2026-12-09 사용자 「응 메카 줄 다듬어줘」) */
    var C = cut && cut !== 'cleavage' ? (T.CHEST || {})[cut] : null;
    if (!C || !text) return text;
    var parts = String(text).split(/(,|;| — )/), i, m, w, tail;
    var WIN = /(?:an? )?(?:deep )?(?:open )?(?:plunging )?(?:diamond )?(?:neckline |chest )?window\b[^,;]*?(?:natural )?cleavage(?: framed by the chest plates)?/;
    for (i = 0; i < parts.length; i += 2) {
      m = /(?:natural )?cleavage/.exec(parts[i]);
      if (!m) continue;
      w = WIN.exec(parts[i]);
      if (w && C.window) {
        tail = parts[i].slice(w.index + w[0].length);
        parts[i] = parts[i].slice(0, w.index) + C.window + tail.replace(/^ and /, ', and ');
      } else {
        tail = parts[i].slice(m.index + m[0].length);
        parts[i] = parts[i].match(/^\s*/)[0] + C.en + tail.replace(/^ framed by (.+)$/, ', $1 framing it').replace(/^ and at /, ', ').replace(/^ and /, ', ');
      }
      return parts.join('');
    }
    return text;
  }
  /* 세계컷 노출 한 줄 — 노출 단계 글(exposureLine)에 그 설계의 가슴 재단. 줄 꼴(worldLines — 짧은 판 · 칸 꼴 · kv 판 · GPT 칸 채우기 틀이 여기서) · 구조판(s3World) 둘 다 이것 */
  function exposureFor(c, look, world) { return chestCut(exposureLine(look, world, c.tier === 'citizen'), chestOf(c, world)); }
  /* 생성기·허브가 저장한 외형 칸을 바로잡는다 — 모르는 열쇠는 버리고, 노출은 아는 값만 */
  function normLook(raw) {
    raw = raw && typeof raw === 'object' ? raw : {};
    var out = { params: {}, faceDesignOn: raw.faceDesignOn !== false, silhouetteOn: raw.silhouetteOn !== false, exposure: T.EXPOSURE_DEFAULT || '' };
    if (T.EXPOSURE_KEYS && T.EXPOSURE_KEYS.indexOf(raw.exposure) >= 0) out.exposure = raw.exposure;
    var p = raw.params && typeof raw.params === 'object' ? raw.params : {};
    Object.keys(p).forEach(function (k) {
      var base = k.replace(/_custom$/, ''), d = (T.PARAM_DEFS || []).filter(function (x) { return x.key === base; })[0];
      if (d && typeof p[k] === 'string' && p[k]) out.params[k] = p[k];
    });
    return out;
  }

  /* 그 카드·세계의 장면 변주 — 가문이 세계 글을 덮어썼으면 가문의 scenes, 아니면 나라의 */
  function scenesOf(c, world) {
    var fw = ((c.family && c.family.worlds) || {})[world], nw = (c.nation.worlds || {})[world] || {};
    return ((fw && fw.scenes) || nw.scenes || []).slice();
  }
  function byKey(list, k) { return (list || []).filter(function (r) { return r.key === k; })[0] || null; }
  /* 실루엣(2026-11-09 사용자 「삼국지처럼 세계컷 의상도 다양화 시켜서, 원소 특징에 맞게 분배 시켜줘」) — 고른 값(shot.frame), 안 고르면 카드 설계값
     (근본 · 가문주의 sil.<세계> — tools/sil-spread.py 가 원소 성격대로 나눴다), 'free' 면 없음. 주민은 그 물건이 옷을 정해 설계값이 없다(고르면 쓴다) */
  function silOf(c, world, shot) {
    var f = trim((shot || {}).frame), L = (T.SILHOUETTES || {})[world];
    if (f === 'free' || !c) return null;
    var own = c.citizen ? null : ((c.family || c.nation || {}).sil || {})[world];
    var a = variantOf(c, world) === 2 ? altOf(c) : null, as = a && a.worlds && a.worlds[world] ? a.worlds[world].sil : null;   /* 2안 실루엣(2026-11-29) — 없으면 1안 것 */
    if (as) own = as;
    return byKey(L, f) || byKey(L, trim(own));
  }
  /* 세계 그림 칸(장면·시간대·자세·표정·실루엣)을 바로잡는다 — 모르는 열쇠는 비운다 */
  function normShot(D, key, world, raw) {
    raw = raw && typeof raw === 'object' ? raw : {};
    var c = card(D, key), out = { scene: '', time: '', pose: '', expr: '', frame: '' };
    if (raw.frame === 'free' || byKey((T.SILHOUETTES || {})[world], raw.frame)) out.frame = raw.frame;
    if (c && byKey(scenesOf(c, world), raw.scene)) out.scene = raw.scene;
    if (byKey(T.WORLD_TIMES, raw.time)) out.time = raw.time;
    if (byKey(T.WORLD_POSES, raw.pose)) out.pose = raw.pose;
    if (T.EXPRESSION_DETAIL && T.EXPRESSION_DETAIL[raw.expr]) out.expr = raw.expr;
    return out;
  }

  /* ══ 구조판(2026-11-04 — 화풍 판의 format: structured, 지금 기본 semireal) ══
     사용자 「이런구조로 가자」 → 「이걸 기본화풍으로 처음부터 만들거야」 → 「생성기부터 손봐줘」. 채팅으로 손수 짓던 틀을 생성기가 짓는다:
     공통 적용 규칙(판의 rules) → [일상컷 규칙(casual_rule)] → 1절 작화 고정(section1) → 2절 캐릭터 외형 → 3절 코디네이션 → 4절 장면. 칸 값은 [ ] 안.
     칸 값 차례: 기본(설계표 · 세계 문장 · 표 STRUCT) → 그 카드의 손으로 쓴 칸(설계표 struct.<세계>."2"·"3"·"4", 일상컷 2절은 "c2") → 생성기에서 직접 고른 외형 · 장면 · 덧붙임.
     설계 값은 한글 낱말 표(STRUCT.ko — 2026-11-04 「한글로 나오게」), 표에 없으면 영어 문구. 체형 여덟 칸은 STRUCT.body. */
  var FN = null;   /* 칸 이름 — 표 STRUCT.f(조립부에 한글을 두지 않는다) */
  function structVer(S, styleKey) { FN = FN || T.STRUCT.f; var v = styleVer(S, styleKey); return v && v.format === 'structured' && v.section1 ? v : null; }
  var HEAD_RE = /^[A-Z][A-Z &\/-]*(?: \([^)]*\))?: /;
  function bare(s) { return trim(String(s || '').replace(HEAD_RE, '')); }
  function noDot(s) { return trim(s).replace(/[.;:]+$/, ''); }
  /* 받침 — 괄호 앞 낱말의 끝 글자. 숫자는 읽는 소리(영 · 일 · 삼 · 육 · 칠 · 팔 · 십 은 받침) */
  function batchim(w) { var ch = String(w || '').replace(/\s*\([^)]*\)\s*$/, '').replace(/["']+$/, '').slice(-1), code = ch.charCodeAt(0); if (/[0-9]/.test(ch)) return '0136780'.indexOf(ch) >= 0; return code >= 0xAC00 && code <= 0xD7A3 && (code - 0xAC00) % 28 > 0; }
    function cardObj(c) { return c.citizen || c.family || c.nation; }
  function structOf(c, world) { var s = (cardObj(c).struct || {})[world]; return s && typeof s === 'object' ? s : {}; }
  function worldKo(c, world) { var fw = ((c.family && c.family.worlds) || {})[world], nw = (c.nation.worlds || {})[world] || {}; return trim((fw && fw.ko) || nw.ko); }
  function worldOf(c, world) { return ((c.family && c.family.worlds) || {})[world] || (c.nation.worlds || {})[world] || {}; }
  /* 누구인가 — 층마다 한 문장(근본 · 가문주 · 주민) */
  function whoKo(c) {
    var e = c.element, Wd = T.STRUCT.words, pp = function (w) { return batchim(w) ? Wd.eul : Wd.reul; };
    if (c.tier === 'root') return fill(Wd.root, { ko: e.ko, symbol: e.symbol, number: e.number, p: pp(e.ko) });
    if (c.tier === 'lord') return fill(Wd.lord, { family: c.family.ko, family_en: c.family.en, nation: e.ko, p: pp(c.family.ko) });
    return fill(Wd.citizen, { nation: e.ko, family: c.family.ko, object: c.citizen.ko, object_en: trim((c.citizen.object || {}).en), p: pp(c.citizen.ko) }) + (c.citizen.wear ? Wd.citWear : Wd.citMotif);
  }
  /* 영어 줄이 가리키던 옛 머리말(WORLD · SCENE · PROP · CROP · GAZE · COMPOSITION)을 구조판 칸 이름으로 */
  var REFS = null;
  function refs(s) { REFS = REFS || T.STRUCT.refs.map(function (r) { return [new RegExp(r[0], 'g'), r[1]]; }); return REFS.reduce(function (x, r) { return x.replace(r[0], r[1]); }, String(s)); }
  function sectionText(title, names, vals, extra) {
    var H = T.STRUCT.heading, rows = names.map(function (n) { return H.indexOf(n) >= 0 ? n + ':' : n + ': [' + refs(vals[n] != null ? vals[n] : '') + ']'; });
    (extra || []).forEach(function (x) { if (trim(x[1])) rows.push(x[0] + ': [' + refs(trim(x[1])) + ']'); });
    return title + '\n\n' + rows.join('\n\n');
  }
  function overrideVals(vals, ov, names) { Object.keys(ov || {}).forEach(function (k) { if (names.indexOf(k) >= 0 && typeof ov[k] === 'string' && trim(ov[k])) vals[k] = trim(ov[k]); }); return vals; }
  function joinOn(a, b, sep) { return trim(a) ? (trim(b) ? trim(a) + (sep || ' — ') + trim(b) : trim(a)) : trim(b); }
  /* 생성기에서 직접 고른 외형 칸 → 2절 칸. 「바꾼다」 는 그 칸의 설계 값을 고른 값으로, 「더한다」 는 고른 값을 앞에 붙인다. 표에 없는 것(풀이 줄 포함)은 「직접 고른 외형」 칸 */
  function applyChosen(vals, look) {
    var rest = [], got = {};
    paramValues(identityParams((look || {}).params)).forEach(function (p) {
      var to = T.STRUCT.paramField[p[0]];
      if (!to) { rest.push(p[0] + ': ' + p[1]); return; }
      var fk = T.STRUCT.f[to[0]], g = got[fk] || (got[fk] = { replace: false, items: [] });
      g.items.push(p[0] + ': ' + p[1]); if (to[1]) g.replace = true;
    });
    Object.keys(got).forEach(function (k) { var g = got[k], s = g.items.join('; '); vals[k] = g.replace ? s : joinOn(s, vals[k], '; '); });
    return rest;
  }
  /* 2절 — 세계 그림. 설계표 look(lookOf)의 값 */
  function s2World(c, world, look, S, styleKey) {
    var F = T.STRUCT.fixed, FD = T.FACE_DESIGN || {}, KO = T.STRUCT.ko, L = lookOf(c, world);
    var f = look.faceDesignOn === false ? {} : L.face, s = look.silhouetteOn === false ? {} : L.silhouette, v = {};
    /* 한글 낱말 표(STRUCT.ko)가 먼저, 없으면 영어 문구 */
    var d = function (axis, k) { return k ? ((KO[axis] || {})[k] || en(axis, k)) : ''; };
    var fd = function (axis, k) { return k && ((KO[axis] || {})[k] || (FD[axis] && FD[axis][k])) || ''; };
    var imp = fd('impression', f.impression);
    v[FN.concept] = whoKo(c) + fill(T.STRUCT.words.world, { world: worldRow(world).ko }) + (imp ? T.STRUCT.words.impression + imp : '');
    var ageKo = f.age ? KO.age[f.age] || (FD.age && FD.age[f.age] ? noDot(bare(FD.age[f.age])) : '') : '';
    v[FN.age] = T.STRUCT.words.adult + (T.STRUCT.age[f.age] ? ', ' + T.STRUCT.age[f.age] : '') + (ageKo ? ' — ' + ageKo : '');
    v[FN.faceSize] = F.faceSize;
    v[FN.faceShape] = [d('face_shape', f.face_shape) || F.noDesign, fd('cheeks', f.cheeks)].filter(Boolean).join(', ');   /* 광대(2026-11-29 core v9) — 없으면 그대로 */
    v[FN.placement] = F.placement;
    var eyes = [fd('eye_size', f.eye_size), d('eyes', f.eyes), fd('eye_tilt', f.eye_tilt), fd('eye_spacing', f.eye_spacing), fd('eye_detail', f.eye_detail)].filter(Boolean).join(', ');   /* 눈 간격 · 눈매 디테일(2026-11-29 core v9) */
    v[FN.eyes] = (eyes || F.noDesign) + (f.brows ? ', ' + d('brows', f.brows) : '');
    v[FN.eyeColor] = d('eye_color', f.eye_color) || F.noDesign;
    v[FN.pupil] = F.pupil;
    v[FN.nose] = d('nose', f.nose) || F.noDesign;
    var mark = fd('mark', f.mark), lipMark = /lip|gloss/.test(f.mark || '');
    v[FN.lips] = (d('lips', f.lips) || F.noDesign) + (mark && lipMark ? ', ' + mark : '');
    v[FN.skin] = (fd('skin_tone', f.skin_tone) || F.noDesign) + (mark && !lipMark ? ', ' + mark : '');
    v[FN.hairColor] = d('hair_color', s.hair_color) || F.noDesign;
    var hw = (T.STRUCT.worlds[world] || {}).hair;
    var hb = hairBits(s, chosenKeys(look.params), KO, FD, true);   /* 머리 길이 · 가르마(2026-11-29 core v10) — 「헤어스타일, 길이, 앞머리, 가르마」. 고른 값이 이긴다 */
    v[FN.hair] = s.hair ? d('hair', s.hair) + (hb.len ? ', ' + hb.len : '') + (hb.bangs ? ', ' + hb.bangs : '') + (hb.part ? ', ' + hb.part : '') + (hw ? ' — ' + ((T.STRUCT.worlds[world].tiedHair || []).indexOf(s.hair) >= 0 ? T.STRUCT.worlds[world].hairTied : hw) : '') : F.noDesign;
    var B = T.STRUCT.body[s.body];
    T.STRUCT.bodyKeys.forEach(function (k, i) { v[k] = B ? B[i] : (i === 0 && s.body ? en('body', s.body) + ' build' : F.noDesign); });
    return v;
  }
  function paletteOf(c) { return [trim((c.nation.palette || {}).en), c.family ? trim((c.family.palette || {}).en) : ''].filter(Boolean).join('; '); }
  /* 팔레트 안 색(2026-11-29 사용자 「원소랑 포켓몬은 팔렛트 안에서」 — 우리 2안의 머리 · 눈 색(A2), GPT 설계 머리색 칸(B7)).
     팔레트 글 = 나라 · 가문 팔레트(paletteOf). 어휘 색 하나가 팔레트 안이면 — ① 그 핏줄(근본 · 가문주 · 그 가문 주민, 근본이면 가문주들)이 1안에 이미 쓴 색(설계가 팔레트에서 옮긴 색),
     ② 그 색의 색 낱말(PAL_HUES)이 다 팔레트 색 낱말 안, ③ 재질 낱말(soot · iron · cedar …)이 팔레트와 맞고 색 낱말도 하나는 겹친다. 다른 원소 이름이 붙은 색(uranium_green …)은 뺀다.
     차례는 핏줄 셋 · 재질 둘 · 색 하나씩 더한 점수, 같으면 어휘 차례. axis — hair_color · eye_color.
     loose(2026-11-29 — 그린 카드에도 2안): ②의 「다」 를 「하나라도」 로 — 팔레트 안 색이 1안 것뿐일 때만 2안이 이 목록에서 고른다(에르븀 눈 rose 하나 → navy-blue 의 navy). 안 주면 그대로 */
  var PAL_STOP = ['an', 'the', 'and', 'of', 'with', 'in', 'on', 'single', 'living', 'pale', 'deep', 'dark', 'soft', 'warm', 'cold', 'cool', 'bright', 'faint', 'light', 'clear', 'glow', 'glowing',
    'sheen', 'hint', 'touch', 'accent', 'accents', 'line', 'lines', 'edge', 'liquid', 'fresh', 'vivid', 'brilliant', 'hard', 'self', 'spark', 'flash', 'glint', 'polished', 'tarnish', 'tarnished',
    'satin', 'metallic', 'hair', 'eyes', 'eye', 'like', 'tips', 'tip', 'ends', 'at', 'its', 'her', 'as', 'from', 'into', 'to', 'by', 'under', 'over', 'shifting', 'streaked', 'streaks', 'tinted',
    'glossy', 'lustrous', 'smooth', 'rich', 'heavy', 'dull', 'plain', 'natural', 'near', 'one', 'two', 'side', 'other'];
  var PAL_HUES = ['white', 'black', 'grey', 'red', 'blue', 'green', 'gold', 'silver', 'yellow', 'orange', 'brown', 'pink', 'violet', 'purple', 'lilac', 'lavender', 'teal', 'cyan', 'aqua',
    'turquoise', 'amber', 'copper', 'bronze', 'cream', 'ivory', 'rose', 'crimson', 'scarlet', 'navy', 'indigo', 'magenta', 'plum', 'burgundy', 'wine', 'peach', 'coral', 'ochre', 'beige', 'mauve',
    'auburn', 'blonde', 'chestnut', 'caramel', 'honey', 'emerald', 'jade', 'ruby', 'sapphire', 'azure', 'mint', 'lime', 'olive', 'umber', 'vermilion'];
  function palWords(t) {   /* 「not amber or gold」 같은 부정 구절은 색 낱말이 아니다(2026-12-02 core v13 갈색 눈 — 「dark brown eyes, not amber or gold」 가 금빛 팔레트에만 들던 것) */
    return String(t || '').toLowerCase().replace(/\bnot\b[^,;.]*/g, ' ').replace(/gray/g, 'grey').replace(/golden/g, 'gold').replace(/silvery/g, 'silver').replace(/bluish/g, 'blue')
      .split(/[^a-z]+/).filter(function (w, i, a) { return w.length > 1 && PAL_STOP.indexOf(w) < 0 && a.indexOf(w) === i; });
  }
  function lookColours(look, axis) {
    var g = axis === 'eye_color' ? 'face' : 'silhouette', out = [], add = function (v) { if (v && out.indexOf(v) < 0) out.push(v); }, l = look || {};
    add((l[g] || {})[axis]); Object.keys(l.worlds || {}).forEach(function (w) { add(((l.worlds[w] || {})[g] || {})[axis]); });
    return out;
  }
  function paletteColors(D, c, axis, loose) {
    if (!c) return [];
    var V = (T.VOCAB_EN || {})[axis] || {}, nk = c.nation.key, chain = [];
    var names = (D.elements || []).filter(function (e) { return e.key !== nk; }).map(function (e) { return String(e.en || '').toLowerCase(); }).filter(Boolean);
    var take = function (look) { lookColours(look, axis).forEach(function (v) { if (chain.indexOf(v) < 0) chain.push(v); }); };
    take(c.nation.look);
    if (c.family) { take(c.family.look); (c.family.citizens || []).forEach(function (x) { take(x.look); }); }
    else (c.nation.families || []).forEach(function (f) { take(f.look); });
    var pw = palWords(paletteOf(c)), ph = pw.filter(function (w) { return PAL_HUES.indexOf(w) >= 0; }), rows = [];
    Object.keys(V).forEach(function (k, i) {
      if (names.indexOf(k.split('_')[0]) >= 0) return;
      var vw = palWords(V[k]), vh = vw.filter(function (w) { return PAL_HUES.indexOf(w) >= 0; }), mine = chain.indexOf(k) >= 0;
      var hue = vh.filter(function (w) { return ph.indexOf(w) >= 0; }).length, mat = vw.filter(function (w) { return PAL_HUES.indexOf(w) < 0 && pw.indexOf(w) >= 0; }).length;
      if (!mine && !(vh.length && (hue === vh.length || (mat && hue) || (loose && hue)))) return;
      rows.push({ k: k, score: (mine ? 3 : 0) + 2 * mat + hue, i: i });
    });
    rows.sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    return rows.map(function (r) { return r.k; });
  }
  /* ══ 2안 색 구성(2026-12-07 사용자 「세계컷 설계 1,2 안의 색상 구성을 다르게 해줘. 삼국공방처럼」 → 「같은 계열 안에서 바꾸기」) ══
     1안은 팔레트 글 그대로(paletteOf — 나라 · 가문 줄 따로). 2안은 설계표 look.alt.worlds.<세계>.palette = {lead, shade, metal, accent} 로 같은 팔레트 낱말의 자리를 바꾼 한 줄:
     「mostly <명도> <주색>, with <나머지 색>, <금속> trim and a touch of <덧색>」(T.PALETTE_ALT.tpl). 바탕은 근본이면 나라 팔레트, 가문주 · 주민이면 가문 팔레트(덧색은 나라 팔레트 색 먼저) —
     금속 낱말 색은 빠지고 금속 한 칸이 대신한다. 고르는 것은 tools/element-design.py palette(세 칸 — 주색 · 금속 · 덧색 — 모두 1안과 다르게), 조립은 paletteText 한 곳(줄 꼴 · 짧은 판 · 칸 꼴 · 구조판 모두).
     값이 팔레트와 안 맞으면(팔레트 글이 바뀌었으면) 1안 글 그대로 — paletteAltErrors 가 check 에서 잡는다 */
  var PA_METAL_HUE = ['gold', 'silver', 'copper', 'bronze'];
  function palSplit(t) { return String(t || '').split(/\s*,\s*/).map(trim).filter(Boolean); }
  function palRx(x) { return new RegExp('\\b(?:' + x + ')\\b', 'i'); }
  function metalsIn(p) { return ((T.PALETTE_ALT || {}).metals || []).filter(function (m) { return palRx(m.rx).test(p); }).map(function (m) { return m.key; }); }
  function isMetalPhrase(p) { var PA = T.PALETTE_ALT || {}; return metalsIn(p).length > 0 || (!!PA.metalWords && palRx(PA.metalWords).test(p)); }
  function palHues(p) { var PA = T.PALETTE_ALT || {}, ex = (PA.hues || []).concat(PA.dark || [], PA.light || []); return palWords(p).filter(function (w) { return PAL_HUES.indexOf(w) >= 0 || ex.indexOf(w) >= 0; }); }
  function palClean(p) { return trim(String(p || '').replace(new RegExp((T.PALETTE_ALT || {}).accentMark, 'gi'), '')); }
  function palMarked(p) { return /\b(?:accents?|single|touch of|hint of|glint of|gleam of|slash of|flash of)\b/i.test(p); }
  /* 1안 팔레트가 포인트로만 쓰라고 적은 색(「a touch of X」 · 「a hint of X」 · 「a single X accent」 · 「faint X」 · 「a gleam of X」 · 「a sly hint of X」 · 「with X accents」) — 2안 주색이 못 된다(덧색은 된다, 2026-12-07 검토) */
  function palPoint(p) { return palMarked(p) || /^(?:with\s+)?(?:a |an )?(?:faint|sly|thin|hidden)\b/i.test(trim(p)) || /^with\b.*\baccents?$/i.test(trim(p)); }
  function palBare(p) { var V = (T.PALETTE_ALT || {}).valueWords || [], w = palClean(p).split(' '); while (w.length > 1 && V.indexOf(w[0].toLowerCase()) >= 0) w.shift(); return w.join(' '); }
  function palValue(p) { var V = (T.PALETTE_ALT || {}).valueWords || [], w = palClean(p).split(' ')[0].toLowerCase(); return V.indexOf(w) >= 0 ? w : ''; }
  function palClass(p) {
    var PA = T.PALETTE_ALT || {}, h = palHues(palBare(p)).filter(function (w) { return PA_METAL_HUE.indexOf(w) < 0; });
    if (h.length && h.every(function (w) { return (PA.dark || []).indexOf(w) >= 0; })) return 'dark';
    if (h.length && h.every(function (w) { return (PA.light || []).indexOf(w) >= 0; })) return 'light';
    return 'mid';
  }
  /* 색 갈래(T.PALETTE_ALT.families — 2026-12-07 덧색 규칙): basic 낱말이 있으면 그것만, 없으면 more, 그래도 없으면 금속 fam. 못 읽으면 [] */
  function palFam(p) {
    var PA = T.PALETTE_ALT || {}, F = PA.families || {}, w = palWords(String(p || '').replace(/rose[ -]gold/gi, 'pink')), out = [];
    var add = function (f) { if (out.indexOf(f) < 0) out.push(f); };
    var scan = function (tbl) { Object.keys(tbl || {}).forEach(function (f) { if (tbl[f].some(function (x) { return w.indexOf(x) >= 0; })) add(f); }); };
    scan(F.basic); if (!out.length) scan(F.more);
    if (!out.length) metalsIn(p).forEach(function (k) { ((byKey(PA.metals, k) || {}).fam || []).forEach(add); });
    return out;
  }
  function famHit(a, b) { return a.filter(function (f) { return b.indexOf(f) >= 0; }); }
  /* 끝 「with … lights」 마디 — 1안 덧색으로 본다(쉼표로 나뉜 팔레트에서 with 가 든 마디부터 끝까지, 끝이 light(s) 일 때만) */
  function palLights(g) {
    if (!g.length || !/\blights?\s*\.?$/i.test(g[g.length - 1])) return [];
    for (var i = g.length - 1; i >= 0; i--) if (/(^|\s)with\s/i.test(g[i])) return g.slice(i);
    return [];
  }
  /* 2안 주색이 될 수 있나(T.PALETTE_ALT.leadNot — 빛 · 효과 · 무늬 · 물건 말 없음, 끝 낱말이 색, 「A and B」 아님)와 맞는 명도들 */
  function palToks(p) { return String(p || '').toLowerCase().split(/[^a-z]+/).filter(Boolean); }
  function palShades(p) {
    var PA = T.PALETTE_ALT || {}, t = palToks(palBare(p)), cls = palClass(p), val = palValue(p);
    if (t.some(function (w) { return (PA.toneIn || []).indexOf(w) >= 0; })) return [];
    var dk = t.some(function (w) { return (PA.dark || []).indexOf(w) >= 0; }), lt = t.some(function (w) { return (PA.light || []).indexOf(w) >= 0; });
    return (PA.shades || []).filter(function (s) {
      return s.fits.indexOf(cls) >= 0 && s.key !== val && !(dk && (PA.shadeNotDark || []).indexOf(s.key) >= 0) && !(lt && (PA.shadeNotLight || []).indexOf(s.key) >= 0);
    }).map(function (s) { return s.key; });
  }
  function palColourWord(w) {
    var PA = T.PALETTE_ALT || {}, F = PA.families || {}, hit = function (tbl) { return Object.keys(tbl || {}).some(function (f) { return tbl[f].indexOf(w) >= 0; }); };
    return hit(F.basic) || hit(F.more) || (PA.dark || []).indexOf(w) >= 0 || (PA.light || []).indexOf(w) >= 0;
  }
  function palLeadOk(p) {
    var PA = T.PALETTE_ALT || {}, t = palToks(palClean(p));
    if (!t.length || /\b(?:and|or|with)\b/i.test(p)) return false;
    if (t.some(function (w) { return (PA.leadNot || []).indexOf(w) >= 0; })) return false;
    return palColourWord(t[t.length - 1]) && palShades(p).length > 0;
  }
  /* 끝의 색 아닌 낱말을 뗀 꼴(「deep plum shadow」 → 「deep plum」) — 주색이 하나도 없는 팔레트(탄탈)의 마지막 길에만 */
  function palTrim(p) {
    var w = String(p || '').split(/\s+with\s+/i)[0].split(/\s+/);   /* 「aurora lilac-violet with a pink fringe」 → 「aurora lilac-violet」 */
    while (w.length > 1) { var t = palToks(w[w.length - 1]); if (t.length && palColourWord(t[t.length - 1])) break; w.pop(); }
    return w.join(' ');
  }
  /* 2안 둘째 색(rest) — 바탕 팔레트에서 금속 · 주색 · 덧색을 뺀 것(paletteAlt 와 도구 · 검사가 같은 것을 본다) */
  function palRest(base, lead, accent) {
    var acc = palClean(accent);
    return base.filter(function (p) { return p !== lead && p !== accent && !isMetalPhrase(p); }).map(palClean).filter(function (x) { return x && x !== acc; });
  }
  /* 덧색이 주색 · 둘째 색 · 금속과 겹치는 갈래(없으면 []) */
  function paletteClash(P, lead, accent, metal) {
    var PA = T.PALETTE_ALT || {}, m = byKey(PA.metals, metal), around = palFam(lead).concat((m && m.fam) || []);
    palRest(P.base, lead, accent).forEach(function (x) { around = around.concat(palFam(x)); });
    return famHit(palFam(accent), around);
  }
  /* 그 카드 팔레트의 자리 — 1안의 주색 · 덧색 · 금속, 2안이 고를 수 있는 주색 · 덧색 · 금속(도구 · 검사가 같은 것을 본다) */
  var PA_WARM = ['red', 'orange', 'gold', 'yellow', 'amber', 'brown', 'copper', 'bronze', 'rose', 'coral', 'ochre', 'honey', 'rust', 'crimson', 'scarlet', 'vermilion', 'peach', 'cream', 'ivory', 'umber', 'terracotta', 'brick', 'ember', 'flame', 'wine', 'burgundy', 'caramel', 'chestnut', 'auburn'];
  function paletteParts(c) {
    if (!c) return null;
    var nat = palSplit((c.nation.palette || {}).en), fam = c.family ? palSplit((c.family.palette || {}).en) : [], base = c.family ? fam : nat;
    if (!base.length) return null;
    var extra = c.family ? nat.filter(function (p) { return fam.indexOf(p) < 0; }) : [], groups = c.family ? [nat, fam].filter(function (g) { return g.length; }) : [nat];
    var leads1 = groups.map(function (g) { return g[0]; }), accents1 = [], metals1 = [];
    groups.forEach(function (g) { var mk = g.filter(palMarked); (mk.length ? mk : g.slice(-1)).concat(palLights(g)).forEach(function (p) { if (accents1.indexOf(p) < 0) accents1.push(p); }); g.forEach(function (p) { metalsIn(p).forEach(function (k) { if (metals1.indexOf(k) < 0) metals1.push(k); }); }); });
    var famAcc1 = []; accents1.forEach(function (p) { palFam(p).forEach(function (f) { if (famAcc1.indexOf(f) < 0) famAcc1.push(f); }); });
    var accOk = function (p) { var f = palFam(p); return accents1.indexOf(p) < 0 && f.length > 0 && !famHit(f, famAcc1).length; };   /* 1안 덧색과 같은 갈래 · 갈래를 못 읽는 색은 덧색이 못 된다 */
    var colour = function (p) { return !isMetalPhrase(p) && palHues(p).length > 0; };
    var metalHue = function (p) { return isMetalPhrase(p) && palHues(p).some(function (w) { return PA_METAL_HUE.indexOf(w) < 0; }); };
    var canLead = function (p) { return leads1.indexOf(p) < 0 && !palPoint(p) && palLeadOk(p); };   /* 옷 대부분을 덮을 색만 · 1안이 포인트로만 쓴 색은 아님(2026-12-07 검토) */
    var leadOpts = base.filter(function (p) { return colour(p) && canLead(p); });
    if (!leadOpts.length) leadOpts = base.filter(function (p) { return metalHue(p) && canLead(p); });
    if (!leadOpts.length) leadOpts = extra.filter(function (p) { return colour(p) && canLead(p); });
    if (!leadOpts.length) leadOpts = base.concat(extra).filter(function (p) { return isMetalPhrase(p) && canLead(p); });
    var leadForm = {};
    if (!leadOpts.length) base.forEach(function (p) { var t = palTrim(p); if (t !== p && leads1.indexOf(p) < 0 && !palPoint(p) && !isMetalPhrase(p) && palLeadOk(t)) { leadOpts.push(p); leadForm[p] = t; } });   /* 팔레트가 거의 금속뿐(로렌슘 — 구리 코일 · 자석 쇠 · 청동)이면 금속 색이 주색 */
    var accentOpts = extra.filter(function (p) { return colour(p) && accOk(p); }).concat(base.filter(function (p) { return colour(p) && accOk(p) && extra.indexOf(p) < 0; }));
    if (accentOpts.length < 2) base.concat(extra).forEach(function (p) { if (metalHue(p) && accOk(p) && accentOpts.indexOf(p) < 0) accentOpts.push(p); });
    var PA = T.PALETTE_ALT || {}, tones = [];
    metals1.forEach(function (k) { var m = byKey(PA.metals, k); if (m && tones.indexOf(m.tone) < 0) tones.push(m.tone); });
    if (!tones.length) { var hw = [].concat.apply([], base.map(palHues)), warm = hw.filter(function (w) { return PA_WARM.indexOf(w) >= 0; }).length; tones.push(warm * 2 > hw.length ? 'warm' : 'cool'); }
    var metalOpts = (PA.metals || []).filter(function (m) { return tones.indexOf(m.tone) >= 0 && metals1.indexOf(m.key) < 0; }).map(function (m) { return m.key; });
    if (!metalOpts.length) metalOpts = (PA.metals || []).filter(function (m) { return metals1.indexOf(m.key) < 0; }).map(function (m) { return m.key; });
    var info = {};
    base.concat(extra).forEach(function (p) { info[p] = { hues: palHues(p), fam: palFam(p), shades: palShades(p), lead: palLeadOk(p), cls: palClass(p), value: palValue(p), metal: isMetalPhrase(p), clean: palClean(p) }; });
    Object.keys(leadForm).forEach(function (p) { info[p].shades = palShades(leadForm[p]); info[p].cls = palClass(leadForm[p]); info[p].value = palValue(leadForm[p]); });
    var out = { leadForm: leadForm, base: base, extra: extra, leads1: leads1, accents1: accents1, famAcc1: famAcc1, metals1: metals1, leadOpts: leadOpts, accentOpts: accentOpts, metalOpts: metalOpts, tones: tones, info: info, ok: {} };
    /* 고를 수 있는 짝 — ok[주색][덧색] = 덧색과 안 겹치는 금속들(덧색이 주색 · 둘째 색과 이미 겹치면 그 짝은 없다).
       짝이 하나도 없으면 ① 금속 낱말이 든 색(「ripe golden fruit」 · 「tin grey」)도 덧색 후보로, ② 그래도 없으면 덧색 없이(accent '' — 하프늄처럼 파랑 · 회색뿐인 팔레트) */
    var pairs = function () {
      out.ok = {};
      leadOpts.forEach(function (l) { out.accentOpts.forEach(function (a) {
        if (a === l || palClean(a) === palClean(l)) return;
        var ms = metalOpts.filter(function (m) { return !paletteClash(out, l, a, m).length; });
        if (ms.length) (out.ok[l] = out.ok[l] || {})[a] = ms;
      }); });
      return Object.keys(out.ok).length > 0;
    };
    if (!pairs()) {
      base.concat(extra).forEach(function (p) { if (isMetalPhrase(p) && accOk(p) && out.accentOpts.indexOf(p) < 0) out.accentOpts.push(p); });
      if (!pairs()) { out.noAccent = true; leadOpts.forEach(function (l) { out.ok[l] = { '': metalOpts.slice() }; }); }
    }
    return out;
  }
  function palAltOf(c, world) { return variantOf(c, world) === 2 ? ((((altOf(c) || {}).worlds) || {})[world] || {}).palette || null : null; }
  function paletteAltErrors(c, world) {
    var pp = palAltOf(c, world); if (!pp) return [];
    var P = paletteParts(c), PA = T.PALETTE_ALT || {}, out = [], M = function (k, m) { return fill((PA.msg || {})[k] || k, m || {}); };   /* 검사 글은 표(PALETTE_ALT.msg) */
    if (!P) return [M('noPalette')];
    if (P.leadOpts.indexOf(pp.lead) < 0) out.push(M('lead', { lead: pp.lead }));
    if (pp.accent === '' && !P.noAccent) out.push(M('noAccent'));
    else if (pp.accent !== '' && P.accentOpts.indexOf(pp.accent) < 0) out.push(M('accent', { accent: pp.accent }));
    if (pp.accent === '') { /* 덧색 없음 — 위에서 봤다 */ }
    else if (pp.lead === pp.accent || palClean(pp.lead) === palClean(pp.accent)) out.push(M('same'));
    else if (P.info[pp.accent]) { var clash = paletteClash(P, pp.lead, pp.accent, pp.metal); if (clash.length) out.push(M('clash', { accent: pp.accent, fams: clash.join(' · ') })); }
    var mt = byKey(PA.metals, pp.metal); if (!mt) out.push(M('metalUnknown', { metal: pp.metal })); else if (P.metals1.indexOf(pp.metal) >= 0) out.push(M('metal1', { metal: pp.metal }));
    var sh = byKey(PA.shades, pp.shade);
    if (!sh) out.push(M('shadeUnknown', { shade: pp.shade })); else if (P.info[pp.lead] && P.info[pp.lead].shades.indexOf(sh.key) < 0) out.push(M('shade', { shade: pp.shade, lead: pp.lead }));
    Object.keys(pp).forEach(function (k) { if (['lead', 'shade', 'metal', 'accent'].indexOf(k) < 0) out.push(M('field', { field: k })); });
    return out;
  }
  /* 2안 색 구성 글 — 없거나 맞지 않으면 '' (그러면 팔레트 글 그대로) */
  function paletteAlt(c, world) {
    var pp = palAltOf(c, world); if (!pp || paletteAltErrors(c, world).length) return '';
    var P = paletteParts(c), PA = T.PALETTE_ALT || {}, acc = palClean(pp.accent), rest = palRest(P.base, pp.lead, pp.accent);
    var tpl = pp.accent === '' ? (rest.length ? PA.tplNoAccent : PA.tplNoAccentNoRest) : (rest.length ? PA.tpl : PA.tplNoRest);
    return fill(tpl, { lead: byKey(PA.shades, pp.shade).en + ' ' + palBare(P.leadForm[pp.lead] || pp.lead), rest: rest.join(', '), metal: byKey(PA.metals, pp.metal).en, accent: acc });
  }
  /* 그 카드 · 세계 · 안의 의상 색 한 줄 — 2안 색 구성이 있으면 그것, 아니면 팔레트 글(paletteOf) */
  function paletteText(c, world) { return paletteAlt(c, world) || paletteOf(c); }
  function s3World(c, world, look, m) {
    var F = T.STRUCT.fixed, n = c.nation, cit = c.tier === 'citizen', nw = worldOf(c, world), WS = T.STRUCT.worlds[world] || {}, v = {};
    /* 성질은 설계표의 한글(traits.ko — 나라는 목록, 가문은 한 줄), 없으면 영어 한 줄 */
    var tko = function (tr) { tr = tr || {}; var k = Array.isArray(tr.ko) ? tr.ko.join(', ') : trim(tr.ko); return trim(k) || noDot(tr.en); };
    var traits = [T.STRUCT.words.traitsN + tko(n.traits)];
    if (c.family && c.family.traits && (trim(c.family.traits.en) || c.family.traits.ko)) traits.push(T.STRUCT.words.traitsF + tko(c.family.traits));
    if (cit) traits.push(T.STRUCT.words.object + trim((c.citizen.object || {}).en));
    var ex = exposureFor(c, look, world);
    v[FN.philosophy] = joinOn(WS.philosophy, traits.join('; '), ' · ') + (ex ? T.STRUCT.words.expo + bare(ex) : '');
    v[FN.colors] = paletteText(c, world) || F.noDesign;
    v[FN.materials] = T.STRUCT.materials[world] || F.noDesign;
    var mfs = silOf(c, world, look && look._shot);
    v[FN.top] = (mfs ? mfs.kot + ' — ' : '') + (world === 'mecha' ? noDot(nw.design) + (cit ? '. ' + noDot(T.CITIZEN_MECHA) : '') : (cit ? WS.citTop : WS.top) || F.noDesign);
    var dko = detailsOf(c, world, mfs); if (dko.length) v[FN.top] += (cit ? T.STRUCT.words.detailCit : T.STRUCT.words.detail) + dko.map(function (r) { return r.ko; }).join('; ');   /* 의상 디테일(2026-11-29) */
    v[FN.bottom] = cit && world !== 'mecha' ? F.sameAsTop : WS.bottom || F.sameAsTop; v[FN.shoes] = cit && world !== 'mecha' ? F.sameAsTop : WS.shoes || F.sameAsTop;
    v[FN.accessory] = fill(F.accessory, m);
    v[FN.gear] = cit && c.citizen.wear ? F.handsWear : F.handsEmpty;
    var note = cit && c.citizen.notes && c.citizen.notes[world] ? trim(c.citizen.notes[world].en) : '';
    v[FN.extra] = joinOn(note, cit ? '' : WS.extra, '; ') || F.noneExtra;
    return v;
  }
  function s4World(c, world, m) {
    var F = T.STRUCT.fixed, nw = worldOf(c, world), WS = T.STRUCT.worlds[world] || {}, wko = worldKo(c, world), v = {};
    v[FN.action] = F.action; v[FN.hands] = F.hands; v[FN.expr] = F.expr; v[FN.gaze] = F.gaze; v[FN.motion] = F.motion;
    v[FN.frame] = F.frame; v[FN.camera] = F.camera; v[FN.light] = WS.light || F.light; v[FN.palette] = joinOn(paletteText(c, world), WS.palette) || F.noDesign;
    v[FN.background] = joinOn(wko, noDot(nw.en)) + '. ' + fill(F.text, m);
    v[FN.effects] = WS.effects || F.effects;
    return v;
  }
  function buildStructured(D, S, key, world, opts, sv) {
    var c = card(D, key, opts); if (!c) return '';
    if (!worldRow(world)) return '';
    var look = normLook(opts.look), shot = normShot(D, key, world, opts.shot), notes = opts.notes || {}, ST = T.STRUCT, F = ST.fixed, e = c.element;
    var m = { symbol: e.symbol, number: e.number, number_eul: batchim(String(e.number)) ? T.STRUCT.words.eul : T.STRUCT.words.reul }, own = structOf(c, world), sec = sv.sections || [];
    /* 2절 — 기본 → 손으로 쓴 칸 → 직접 고른 외형 */
    var v2 = overrideVals(s2World(c, world, look, S, opts.style), own['2'], ST.s2), rest2 = applyChosen(v2, look);
    /* 3절 — 노출은 기본이 아닌 값을 고르면 손으로 쓴 칸 뒤에도 붙인다. 덧붙임의 의상 · 소품은 부가 요소 앞에 */
    var v3 = overrideVals(s3World(c, world, Object.assign({}, look, { _shot: shot }), m), own['3'], ST.s3);
    if (own['3'] && own['3'][FN.philosophy] && look.exposure !== T.EXPOSURE_DEFAULT) { var ex = exposureFor(c, look, world); v3[FN.philosophy] += T.STRUCT.words.expoChosen + (ex ? bare(ex) : F.noDesign); }
    if (trim(notes.outfit)) v3[FN.extra] = joinOn(trim(notes.outfit), v3[FN.extra] === F.noneExtra ? '' : v3[FN.extra], '; ');
    /* 4절 — 고른 자세 · 표정 · 시간대 · 장소, 덧붙임의 장소 · 추가 연출이 이긴다. 표정은 고른 것 → 손으로 쓴 칸 → 설계표 기본 표정 */
    var v4 = s4World(c, world, m), dz = look.faceDesignOn === false ? {} : lookOf(c, world).face;
    var KO = ST.ko, exprOf = function (k) { return KO.expr[k] || noDot(exprText(S, opts.style, k, T.EXPRESSION_DETAIL[k])); };
    if (dz.expr && T.EXPRESSION_DETAIL[dz.expr]) v4[FN.expr] = exprOf(dz.expr);
    overrideVals(v4, own['4'], ST.s4);
    var po = byKey(T.WORLD_POSES, shot.pose); if (po) { v4[FN.action] = KO.pose[po.key] || noDot(po.en); v4[FN.hands] = F.handsPose; }
    if (shot.expr) v4[FN.expr] = exprOf(shot.expr);
    var tm = byKey(T.WORLD_TIMES, shot.time); if (tm) v4[FN.light] = KO.time[tm.key] || noDot(bare(tm.en));
    var scn = byKey(scenesOf(c, world), shot.scene), bg = v4[FN.background];
    if (scn) bg = joinOn(bg, T.STRUCT.words.scene + scn.ko + ' — ' + noDot(scn.en), ' · ');
    if (trim(notes.scene)) bg = joinOn(bg, T.STRUCT.words.note + trim(notes.scene), ' · ');
    v4[FN.background] = bg;
    return [sv.rules, sv.section1,
      sectionText(sec[0] || T.STRUCT.words.sec[0], ST.s2, v2, [[ST.extra.s2, rest2.join('; ')]]),
      sectionText(sec[1] || T.STRUCT.words.sec[1], ST.s3, v3),
      sectionText(sec[2] || T.STRUCT.words.sec[2], ST.s4, v4, [[ST.extra.s4, trim(notes.custom)]])].join('\n\n');
  }
  /* 일상컷 구조판 — buildCasual 이 고른 장면을 casualDetailsV2 로 영어 줄로 짓고, 그 줄을 머리말대로 칸에 나눠 싣는다. 얼굴 · 화풍 · 옷 바꾸기 규칙은 일상컷 규칙(casual_rule)이 한글로 쥔다 */
  function casualStructured(c, wr, sc, t, m, fx, sv, ex, extraRows) {
    var C = root.AtelierCasualTreeV2, CL = T.CASUAL, ST = T.STRUCT, K = ST.casual, sec = sv.sections || [], own = structOf(c, wr.key);
    var f = C.frame(t, sc.frame), body = (t.v2.body || []).filter(function (r) { return r.key === sc.body; })[0] || {}, head = (t.v2.head || []).filter(function (r) { return r.key === sc.head; })[0] || {};
    var close = T.CLOSE_FRAMES.indexOf(trim(sc.frame)) >= 0;
    var got = { place: [], light: [], hair: '', outfit: '', action: [], comp: '', lens: '', hands: [], prop: '', gaze: '', expr: '', note: [], custom: '', expo: '', axes: [], other: [] };
    var HANDS = T.STRUCT.words.hands;
    casualDetailsV2(sc, t, m, ex).forEach(function (l) {
      var r;
      if ((r = /^Place: (.*)$/.exec(l))) got.place.push(noDot(r[1]));
      else if ((r = /^Time of day: (.*)$/.exec(l))) got.light.push(ST.ko.ctime[sc.time] || noDot(r[1]));
      else if ((r = /^Weather \/ season: (.*)$/.exec(l))) got.light.push(noDot(r[1]));
      else if ((r = /^Light direction: (.*)$/.exec(l))) got.light.push(noDot(r[1]));   /* 빛의 방향(2026-11-13) */
      else if ((r = /^Hair: (.*)$/.exec(l))) got.hair = ST.ko.chair[sc.hair] || noDot(r[1]);
      else if ((r = /^Outfit: (.*)$/.exec(l))) got.outfit = noDot(r[1]);
      else if ((r = /^World colours: (.*)$/.exec(l))) got.wcol = noDot(r[1]);   /* 세계컷 색 · 디테일(2026-12-11) — 색 칸 · 상의 칸 */
      else if ((r = /^World detail: (.*)$/.exec(l))) got.wdet = noDot(r[1]);
      else if ((r = /^(?:POSTURE|SUPPORT): (.*)$/.exec(l))) got.action.push(noDot(r[1]));
      else if ((r = /^EVENT — (.*)$/.exec(l)) || (r = /^ACTION: (.*)$/.exec(l))) got.action.push(noDot(r[1]));   /* 사건 컷(2026-11-29) — 사건 · 행동은 액션 칸 */
      else if ((r = /^LEGS: (.*)$/.exec(l))) got.action.push(T.STRUCT.words.legs + noDot(r[1]));
      else if ((r = /^COMPOSITION: (.*)$/.exec(l))) got.comp = noDot(r[1]);
      else if ((r = /^Lens \/ perspective: (.*)$/.exec(l))) got.lens = noDot(r[1]);
      else if ((r = /^(BOTH HANDS|RIGHT HAND|LEFT HAND): (.*)$/.exec(l))) got.hands.push(HANDS[r[1]] + ': ' + noDot(r[2]));
      else if ((r = /^(MOMENT|STAGING): (.*)$/.exec(l))) got.hands.push(r[1] + ': ' + noDot(r[2]));   /* 방향형 컷(2026-12-17 4단계) — 손 칸에 */
      else if ((r = /^PROP: (.*)$/.exec(l))) got.prop = noDot(r[1]);
      else if ((r = /^GAZE: (.*)$/.exec(l))) got.gaze = noDot(r[1]);
      else if ((r = /^EXPRESSION: (.*)$/.exec(l))) got.expr = ST.ko.expr[sc.expr] || noDot(r[1]);
      else if ((r = /^Scene note: (.*)$/.exec(l))) got.note.push(T.STRUCT.words.note + noDot(r[1]));
      else if ((r = /^Note: (.*)$/.exec(l))) got.custom = noDot(r[1]);
      else if ((r = /^skin_exposure: (.*)$/.exec(l))) got.expo = 'skin_exposure: ' + noDot(r[1]);
      else if (/^\w+: /.test(l) && T.LOCAL_AXES.indexOf(l.split(':')[0]) >= 0) got.axes.push(noDot(l));
      else got.other.push(noDot(l));
    });
    /* 2절 — 첨부 그림 그대로(그 카드의 c2 칸이 덮어쓴다), 머리를 바꾸는 장면이면 그 줄이 이긴다 */
    var v2 = {}; ST.s2.forEach(function (n) { v2[n] = K.same; });
    v2[FN.concept] = fill(K.concept, { world: wr.ko, who: whoKo(c) }); v2[FN.age] = K.age; v2[FN.hair] = K.hair;
    overrideVals(v2, own.c2, ST.s2);
    if (got.hair) v2[FN.hair] = fill(K.hairChange, { hair: got.hair });
    var v3 = {};
    v3[FN.philosophy] = K.philosophy + (got.expo ? T.STRUCT.words.expo + got.expo : '');
    v3[FN.colors] = got.wcol || K.colors; v3[FN.materials] = K.materials;
    v3[FN.top] = joinOn(got.outfit || K.colors, got.wdet || '', '; '); v3[FN.bottom] = ST.fixed.sameAsTop; v3[FN.shoes] = K.shoes;
    v3[FN.accessory] = isCosplay(t, sc) && (CL.cosplay || {}).accessory ? CL.cosplay.accessory : fill(K.accessory, m); v3[FN.gear] = got.prop || (sc.staging === 'free' ? K.motion : K.handsEmpty);   /* 방향형 컷엔 「없음」 을 안 싣는다(시키지 않은 소품을 막지 않는다 — 2026-12-17) */ v3[FN.extra] = got.custom || ST.fixed.noneExtra;
    var v4 = {};
    v4[FN.action] = got.action.join(' · ') || K.motion;
    v4[FN.hands] = got.hands.concat(got.other.filter(function (l) { return /\barm\b|elbow|hand/i.test(l); })).join(' · ') || K.motion;
    var ev = eventRow(t, sc);   /* 사건 컷(2026-11-29) — 표정은 분명하게, 돌아보기 줄 없음, 주변이 사건에 반응(world) */
    v4[FN.expr] = (got.expr || (ev ? K.exprNoneEvent : K.exprNone)) + (ev ? K.exprTailEvent : K.exprTail);
    v4[FN.gaze] = joinOn(got.gaze || K.motion, body.far && head.look_back && !ev ? bare(CL.lookBack) : '', ' · ');
    v4[FN.motion] = K.motion;
    v4[FN.frame] = [T.ASPECT_FRAME[fx.aspect], got.comp, close ? bare(fill(CL.crop, { edge: T.CROP_EDGE[trim(sc.frame)] })) : ''].filter(Boolean).join(' — ');
    v4[FN.camera] = joinOn(got.lens, bare(CL.angle), ' · ');
    v4[FN.light] = got.light.join(' · ') || K.motion;
    v4[FN.palette] = K.palette;
    v4[FN.background] = got.place.concat(extraRows.map(noDot), got.note).filter(Boolean).join(' — ') + '. ' + fill(ST.fixed.text.split('. ')[0] + '. ', m) + ({ companion: K.textCompanion, background: K.textAnimals }[creatureKind(t, sc)] || (ev && ev.world ? fill(K.textEvent, { world: ev.world }) : K.text));
    v4[FN.effects] = K.motion;
    var rest = got.axes.concat(got.other.filter(function (l) { return !/\barm\b|elbow|hand/i.test(l); }));
    /* 얼굴 고정 — 일상컷 규칙 줄 끝에 한 문장, 1절 마지막 NEGATIVE 줄 끝에 금지 낱말(세계 그림의 1절은 그대로) */
    var s1 = sv.section1.replace(/^(02 NEGATIVE - .*?)\s*$/m, function (all, l) { return l + ', ' + K.negative; });
    if (s1 === sv.section1) s1 += '\n\n02 NEGATIVE - ' + K.negative;
    return [sv.rules, T.STRUCT.words.casualRule + sv.casual_rule + ' ' + K.faceLock, s1,
      sectionText(sec[0] || T.STRUCT.words.sec[0], ST.s2, v2),
      sectionText(sec[1] || T.STRUCT.words.sec[1], ST.s3, v3),
      sectionText(sec[2] || T.STRUCT.words.sec[2], ST.s4, v4, [[ST.extra.s4, rest.join(' · ')]])].join('\n\n');
  }

  /* 동물 줄(2026-11-23) — 돌봄 장소(묶음 companion)는 한 사람 + 동물 한 마리, 동물원 · 수족관 · 동물 카페 · 연못(animals)은 배경에만, 나머지는 동물 없음.
     짧은 판 끝 줄의 「One figure in focus」 를 돌봄 장소에선 동료 줄로, 아니면 뒤에 동물 줄을 붙인다. 자유 설계 칸(sfree · ofree)은 장소가 없어 동물 없음 */
  function creatureKind(t, sc) {
    var C = root.AtelierCasualTreeV2, k = sc && !sc.sfree && !sc.ofree && sc.place;
    if (!k || !C) return 'none';
    return C.companionAt(t, k) ? 'companion' : C.animalsAt && C.animalsAt(t, k) ? 'background' : 'none';
  }
  function creatureEnd(t, sc, end) {
    var CR = T.CASUAL.creatures, k = creatureKind(t, sc);
    if (k !== 'companion') return end + ' ' + CR[k];
    return end.replace(/^One figure in focus[.,]\s*(\w)/, function (all, ch) { return CR.companion + ' ' + ch.toUpperCase(); });
  }
  /* ── 짧은 판(2026-11-09 삼국지 공방에서 옮김 — 사용자 「element 쪽도 생성기 구조 sam 쪽에 맞추자. 간결버전에 일상컷도 간결, 갈래추가」) ── */
  function worldShortOn(S, styleKey) { var row = styleVer(S, styleKey) || {}; return row.worldShort === false || row.format === 'structured' ? false : !!(row.worldShort || (S && S.worldShort)); }
  /* 짧은 세계 그림 — 줄 꼴 판의 긴 지시문(CONCEPT · TRAITS · AGE · SILHOUETTE · FACE · WORLD · EXPOSURE · EXPRESSION)에서 설계 칸만 뽑는다 */
  /* 짧은 판의 「직접 고른 외형」 한 줄 — 긴 판 IDENTITY 칸과 같은 값(나이는 Age 줄이 쥔다) */
  function chosenLine(look) {
    var values = paramValues(identityParams((normLook(look) || {}).params)).filter(function (p) { return p[0] !== 'apparent age'; });
    if (!values.length) return '';
    return 'Chosen look (overrides the automatic look): ' + values.map(function (p) { return p[0] + ': ' + p[1]; }).join('; ') + '.' +
      (values.some(function (p) { return p[0] === 'body measurements (B/W/H)'; }) && T.LOOK_LINES ? ' ' + T.LOOK_LINES.measurement : '');
  }
  /* 기질 세계컷(2026-12-03, lib/temper.js worldFor · worldPose — 네 공방 같은 사본) — 그 카드(data/temper-cast.json, 열쇠는 카드 열쇠)에 기질이 있으면 base 의 world.empty 행.
     원소 세계컷은 다 빈손(ROOT_HANDS · 주민 CONCEPT — 「hold nothing」)이라 든 것은 늘 empty. 자세를 고르지 않은 컷의 기본 자세 줄에 쥐는 법 · 엷은 표정을 붙인다(2026-12-04부터 몸 자세 · 구도 줄 턱 말은 기질 전 그대로).
     opts.temper === false 면 없음(GPT 칸 채우기 틀 — 서는 법은 GPT 칸이 맡는다). 기질이 없으면 지시문 그대로 */
  function worldTemper(key, opts) { var TM = root.AtelierTemper; return TM && !(opts && opts.temper === false) ? TM.worldFor(key, 'empty') : null; }
  /* 자세 글 — 표 lines.world 의 꼬리(「; motion, effects and setting may be dramatic …」)는 뺀다: 원소 세계컷은 구도 · 카메라 거리를 세계 셋이 같게 두고(WORLD_SHORT.composition),
     긴 꼴 OUTPUT 은 「the environment may be rich …」 를 제 꼬리로 잇는다. 낱말도 줄인다(칸 꼴 1000 낱말 상한 — tests/prompt-sections.cjs). long — 긴 꼴 {pose} 자리(첫 글자를 올리고 「;」) */
  /* 짧은 자세(2026-12-03 — 기질 자세가 세계컷을 기질 전에 안 넘던 낱말 상한 너머로 밀면): 행 글을 「, 」 마디로 나눠 몸 마디(첫째) · 손 마디({held})를 두고
     0 통째 → 1 가운데 마디 빼기(끝 마디 — 눈길 · 「as if …」 는 둔다) → 2 몸 + 손 → 3 몸만. 그래도 넘으면 build 가 기질 전 글로 돌아간다 */
  function worldPoseForms(r) {
    var seg = String(r.en).split(', '), h = seg.indexOf('{held}'), last = seg.length - 1, out = [r.en];
    var add = function (list) { var en = list.join(', '); if (out.indexOf(en) < 0) out.push(en); };
    if (h === 1 && last > 2) add([seg[0], seg[1], seg[last]]);
    if (h === 1) add([seg[0], seg[1]]);
    add([seg[0]]);
    return out;
  }
  /* 몸 자세({pose})는 그 꼴이 기질 전에 쓰던 기본 자세(2026-12-04 「기본서기도 이전 자세로 해줘. 정면보는 포즈말고」) — 짧은 꼴 · 칸 꼴 WORLD_SHORT.pose, 긴 꼴 POSE_DEFAULT */
  function worldPoseText(r, long, form) {
    var forms = worldPoseForms(r), en = forms[Math.min(form || 0, forms.length - 1)];
    var TM = root.AtelierTemper, w = TM.worldPose(en === r.en ? r : Object.assign({}, r, { en: en }), 'empty', false, null, false, long ? T.POSE_DEFAULT : T.WORLD_SHORT.pose);
    var tail = String(((TM.table() || {}).lines || {}).world || '').split('{en}')[1] || '';
    if (tail && w.slice(-tail.length) === tail) w = w.slice(0, w.length - tail.length);
    return long ? w.charAt(0).toUpperCase() + w.slice(1) + ';' : w;
  }
  function buildWorldShort(D, S, key, world, opts) {
    var WS = T.WORLD_SHORT, isLine = function (k) { return S && S.styles && S.styles[k] && !structVer(S, k) && !kvVer(S, k); };
    var ref = isLine(opts.style || S['default']) ? (opts.style || S['default']) : ['kr_mmorpg', 'glossy_kr_game'].concat(Object.keys(S.styles || {})).filter(isLine)[0];
    var t = build(D, S, key, world, Object.assign({}, opts, { style: ref, _long: true }));
    var L = t.split('\n'), line = function (h) { var l = L.filter(function (x) { return x.indexOf(h) === 0; })[0]; return l ? trim(l.slice(h.length)) : ''; };
    var lineRe = function (re) { var l = L.filter(function (x) { return re.test(x); })[0]; return l ? trim(l.replace(re, '')) : ''; };
    var first = function (x) { var i = x.indexOf('. '); return i > 0 ? x.slice(0, i + 1) : x; };
    var c = card(D, key, opts), e = c.element || {};
    var face = line('FACE —'), fi = face.indexOf('first impression — '), fe = face.indexOf('. Whatever');
    var shot = normShot(D, key, world, opts.shot), po = byKey(T.WORLD_POSES, shot.pose), row = styleVer(S, opts.style) || {}, wtm = po ? null : worldTemper(key, opts);   /* 기질(2026-12-03) */
    var ex = L.filter(function (x) { return /^EXPOSURE \(/.test(x); })[0] || '';
    var wl = lineRe(/^WORLD — [A-Z ]+:\s*/), sh = T.SCENE_HEAD ? line(T.SCENE_HEAD.trim()) : '';
    var out = [
      fill(WS.head, { concept: line('CONCEPT:') }) + (line('AGE:') ? ' Age: ' + first(line('AGE:')) : ''),
      'Style: ' + shortStyle(S, opts.style),
      'Her: ' + [noDot(fi >= 0 ? face.slice(fi + 19, fe > 0 ? fe : undefined) : face), line('SILHOUETTE:')].filter(Boolean).join('. '),   /* 얼굴을 끄면 「Her: . 」 이 남던 것(2026-11-11) */
      chosenLine(opts.look),   /* 생성기에서 직접 고른 외형 — 짧은 판에서 빠지던 것(2026-11-11): 고르면 설계의 그 칸이 빠지는데 고른 값이 안 실렸다 */
      WS.face || '',
      lineRe(/^ELEMENT TRAITS of [^:]+:\s*/) ? 'Her element: ' + lineRe(/^ELEMENT TRAITS of [^:]+:\s*/) : '',
      lineRe(/^HOUSE TRAITS of [^:]+:\s*/) ? 'Her house: ' + lineRe(/^HOUSE TRAITS of [^:]+:\s*/) : '',
      wl ? 'World and costume: ' + wl : '',
      lineRe(/^(?:OUTFIT|MECHA) SILHOUETTE:\s*/) ? 'Outfit silhouette: ' + lineRe(/^(?:OUTFIT|MECHA) SILHOUETTE:\s*/) : '',   /* 실루엣(2026-11-09) */
      L.filter(function (x) { return /^Costume details/.test(x); })[0] || '',   /* 의상 디테일(2026-11-29) — 그대로 */
      ex ? ex.replace(/Chest and pelvis covered/g, 'Intimate areas covered') : '',
      'Pose: ' + noDot(po ? po.en : wtm ? worldPoseText(wtm, false, opts._tform) : WS.pose) + '.' + (line('EXPRESSION:') ? ' Expression: ' + first(line('EXPRESSION:')) : ''),
      sh ? 'This card: ' + sh : ''];
    var tm = byKey(T.WORLD_TIMES, shot.time); if (tm) out.push(tm.en);
    var notes = opts.notes || {}; (T.NOTES || []).forEach(function (f) { var v = trim(notes[f.id]); if (v) out.push(f.head + v); });
    out.push(WS.composition, trim(row.worldLight) || WS.light, fill(WS.end, { symbol: e.symbol || '', number: e.number || '' }) + (WS.guard[world] ? ' ' + WS.guard[world] : ''));
    return out.filter(Boolean).join('\n\n');
  }
  /* 칸 꼴 세계 그림(2026-11-11 3단계 — 사용자 「다른거 먼저 3단계 진행해줘」 → 「응 네 안대로 하고 기존 화풍 열쇠로 해줘」).
     짧은 판과 같은 글을 core 칸 틀(AtelierSpec.CORE_FRAME — 화풍공방 core v4~, 삼국지와 같은 틀)의 다섯 칸에 나눠 싣는다.
     세계 줄의 조각은 제자리로: 의상(COSTUME · MECHA DESIGN) → 3칸, 「No …」 금지 → 5칸 Avoid(조건 unless 이 붙은 마디는 남긴다), LIGHT → 4칸 빛 한 줄(화풍 worldLight 가 있으면 그것),
     HAIR → 2칸. 옛 줄 이름(WORLD · SILHOUETTE · CONCEPT · TIME & WEATHER)을 가리키던 말은 칸 말로, 5칸의 손가락 말은 해부 줄과 겹쳐 뺀다 */
  function worldSectionsOn(S, styleKey) {
    var row = styleVer(S, styleKey) || {};
    return worldShortOn(S, styleKey) && !!T.CORE_FRAME && row.worldSections !== false && !!(row.worldSections || (S && S.worldSections));
  }
  /* 「No a, b or c.」 · 「no a, no b」 → 금지 낱말 목록, 나머지 글은 그대로 */
  function splitNo(text) {
    var keep = [], avoid = [];
    trim(text).split(/\.\s+(?=[A-Z])/).forEach(function (sen) {
      var k = [], cap = false;
      sen.replace(/\.$/, '').split(/;\s*/).forEach(function (p) {
        if (!/^no\s/i.test(p)) { k.push(p); return; }
        p.replace(/^no\s+/i, '').split(/,\s*(?:no\s+)?|\s+or\s+(?:no\s+)?/i).map(trim).filter(Boolean).forEach(function (x) {
          if (/\bunless\b/.test(x)) { if (!k.length) cap = true; k.push('no ' + x); } else avoid.push(x);
        });
      });
      /* 남은 마디가 금지 마디(「no … unless」)로 시작할 때만 첫 글자를 올린다 — 나머지는 원래 글 그대로 */
      if (k.length) keep.push((cap ? k.join('; ').replace(/^./, function (c) { return c.toUpperCase(); }) : k.join('; ')) + '.');
    });
    return { text: keep.join(' '), avoid: avoid };
  }
  function buildWorldSections(D, S, key, world, opts) {
    var WS = T.WORLD_SHORT, CF = T.CORE_FRAME, isLine = function (k) { return S && S.styles && S.styles[k] && !structVer(S, k) && !kvVer(S, k); };
    var ref = isLine(opts.style || S['default']) ? (opts.style || S['default']) : ['kr_mmorpg', 'glossy_kr_game'].concat(Object.keys(S.styles || {})).filter(isLine)[0];
    var L = build(D, S, key, world, Object.assign({}, opts, { style: ref, _long: true })).split('\n');
    var line = function (h) { var l = L.filter(function (x) { return x.indexOf(h) === 0; })[0]; return l ? trim(l.slice(h.length)) : ''; };
    var lineRe = function (re) { var l = L.filter(function (x) { return re.test(x); })[0]; return l ? trim(l.replace(re, '')) : ''; };
    var first = function (x) { var i = x.indexOf('. '); return i > 0 ? x.slice(0, i + 1) : x; };
    var pal = function (x) { var m = x.match(/\s*Palette: ([^.]+)\.?$/); return m ? { text: trim(x.slice(0, m.index)), palette: trim(m[1]) } : { text: x, palette: '' }; };
    var c = card(D, key, opts), e = c.element || {}, wr = (T.WORLDS || []).filter(function (w) { return w.key === world; })[0] || {};
    var face = line('FACE —'), fi = face.indexOf('first impression — '), fe = face.indexOf('. Whatever');
    face = noDot(fi >= 0 ? face.slice(fi + 19, fe > 0 ? fe : undefined) : face);
    var shot = normShot(D, key, world, opts.shot), po = byKey(T.WORLD_POSES, shot.pose), tm = byKey(T.WORLD_TIMES, shot.time), row = styleVer(S, opts.style) || {}, wtm = po ? null : worldTemper(key, opts);   /* 기질(2026-12-03) */
    var ex = (L.filter(function (x) { return /^EXPOSURE \(/.test(x); })[0] || '').replace(/^EXPOSURE/, 'Exposure').replace(/Chest and pelvis covered/g, 'Intimate areas covered').replace(/the costume WORLD describes/g, 'the costume above');   /* 노출 단계마다 옛 줄 이름 WORLD — 3칸 의상이 바로 위 */
    var el = pal(lineRe(/^ELEMENT TRAITS of [^:]+:\s*/)), house = pal(lineRe(/^HOUSE TRAITS of [^:]+:\s*/)), sh = T.SCENE_HEAD ? line(T.SCENE_HEAD.trim()) : '';
    /* 세계 줄 — 세계 그림 · 의상 · 빛 · 머리 */
    var wl = lineRe(/^WORLD — [A-Z ]+:\s*/), ci = wl.search(/\s(?:COSTUME \(|MECHA DESIGN:)/);
    var worldDesc = ci >= 0 ? trim(wl.slice(0, ci)) : wl, rest = ci >= 0 ? wl.slice(ci) : '', costume = '', wlight = '', hair = '';
    rest.split(/\s(?=(?:LIGHT|HAIR): )/).forEach(function (seg) {
      seg = trim(seg);
      if (/^LIGHT: /.test(seg)) wlight = seg.slice(7); else if (/^HAIR: /.test(seg)) hair = seg.slice(6); else if (seg) costume = seg.replace(/^(?:COSTUME \([^)]*\)|MECHA DESIGN):\s*/, '');
    });
    var st = splitNo(shortStyle(S, opts.style)), co = splitNo(costume);
    co.text = co.text.replace('unless CONCEPT says she wears one', 'unless the opening line says she wears one');
    hair = hair.replace('as SILHOUETTE says', 'as described above').replace('unless SILHOUETTE says an updo', 'unless the hair above is an updo');
    wlight = tm ? wlight.replace('unless TIME & WEATHER says otherwise', 'unless the time and weather above say otherwise') : wlight.replace(/,?\s*unless TIME & WEATHER says otherwise/, '');
    var notes = opts.notes || {}, sil = lineRe(/^(?:OUTFIT|MECHA) SILHOUETTE:\s*/), expr = line('EXPRESSION:');
    var p1 = [CF.s1, st.text, (WS.face || '').replace('described above', 'described below').replace(/\.$/, trim(row.eyes) ? ': ' + trim(row.eyes) : '.')];   /* 화풍 판의 눈 글 eyes(2026-12-29 watercolor_backlight) */
    var p2 = [CF.s2, line('AGE:') ? 'Age: ' + first(line('AGE:')) : '', face ? 'Face — her own: ' + face + '.' : '', line('SILHOUETTE:') ? 'Body and hair: ' + line('SILHOUETTE:') : '',
      hair ? 'Hair: ' + hair : '', chosenLine(opts.look), expr ? 'Expression: ' + first(expr) : '',
      el.text ? 'Her element, carried in her design: ' + el.text : '', house.text ? 'Her house, carried in her design: ' + house.text : '', CF.anatomy];
    var p3 = [fill(CF.s3, { costume: 'COSTUME', genre: wr.en || world.toUpperCase() }), co.text ? 'Costume: ' + co.text : '', sil ? 'Silhouette: ' + sil.replace('where EXPOSURE allows', 'where the exposure below allows') : '',
      L.filter(function (x) { return /^Costume details/.test(x); })[0] || '',   /* 의상 디테일(2026-11-29) */
      el.palette ? 'Colours: ' + el.palette + '.' : '', house.palette ? 'House colours: ' + house.palette + '.' : '', ex];
    var p4 = [CF.s4, worldDesc ? 'World: ' + worldDesc : '', sh ? 'This card: ' + sh : ''];
    /* 옛 줄 이름(TIME & WEATHER: · SCENE NOTE: …)은 4칸의 다른 줄처럼 「Time & weather: 」 꼴로(2026-11-12 사용자 「응 둘 다 고쳐줘」) — 옛 꼴은 그대로 */
    var secHead = function (x) { return x.replace(/^([A-Z][A-Z &]*):/, function (m, h) { return h.charAt(0) + h.slice(1).toLowerCase() + ':'; }); };
    (T.NOTES || []).forEach(function (f) { var v = trim(notes[f.id]); if (v) p4.push(secHead(f.head) + v); });
    p4.push('Pose: ' + noDot(po ? po.en : wtm ? worldPoseText(wtm, false, opts._tform) : WS.pose) + '.', tm ? secHead(tm.en) : '', trim(row.worldLight) || (wlight ? 'Light: ' + wlight : WS.light), WS.composition);
    var avoid = st.avoid.concat(co.avoid, row.avoid || []).filter(function (x, i, a) { return a.indexOf(x) === i; });
    var p5 = [CF.s5, fill(WS.end, { symbol: e.symbol || '', number: e.number || '' }).replace('One figure only, natural hands with five fingers; ', 'One figure only; ') + (WS.guard[world] ? ' ' + WS.guard[world] : ''),
      avoid.length ? fill(CF.avoid, { list: avoid.join(', ') }) : ''];
    return [fill(WS.head, { concept: line('CONCEPT:') })].concat([p1, p2, p3, p4, p5].map(function (p) { return p.filter(Boolean).join('\n'); })).join('\n\n');
  }
  /* GPT 임의 설계 주문(2026-11-09) — 줄 꼴 긴 지시문에서 누구 · 원소 · 세계만 뽑고, 나머지는 GPT 가 정한다(T.WORLD_FREE) */
  /* 그 카드의 실루엣 묶음 — 원소 성격 태그(SIL_TAGS)의 묶음(SIL_POOLS)을 합친 것, 실루엣 표 차례 그대로. 근본 · 가문주마다 나눌 때와 같은 묶음
     (사용자 2026-11-09 「응 원소쪽도 둘 다 넣어줘」). 태그가 없으면 그 세계 실루엣 전부 */
  function silPool(c, world) {
    var all = (T.SILHOUETTES || {})[world] || [], tags = (T.SIL_TAGS || {})[c.nation.key + (c.family ? SEP + c.family.key : '')] || [], keys = [];
    tags.forEach(function (t) { (((T.SIL_POOLS || {})[t] || {})[world] || []).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); }); });
    return keys.length ? all.filter(function (x) { return keys.indexOf(x.key) >= 0; }) : all;
  }
  /* 우리 설계의 얼굴 · 머리 — 설계표 외형(그 세계 덮어쓰기까지)을 영어 낱말로(2026-11-18 세계컷 GPT 설계안 — GPT 설계가 우리 두 장과 얼굴 · 외곽이 겹치지 않게) */
  function oursLook(c, world) {
    var l = lookOf(c, world) || {}, f = l.face || {}, h = l.silhouette || {};
    var face = [f.face_shape && en('face_shape', f.face_shape), f.eyes && en('eyes', f.eyes), f.brows && en('brows', f.brows)].filter(Boolean).join(', ');
    var hair = [h.hair && en('hair', h.hair), h.bangs && (((T.FACE_DESIGN || {}).bangs || {})[h.bangs] || en('bangs', h.bangs))].filter(Boolean).join(', ');
    return [face ? 'face — ' + noDot(face) : '', hair ? 'hair — ' + noDot(hair) : ''].filter(Boolean).join('; ');
  }
  /* 설계 요약(2026-11-18 세계컷 GPT 설계안 3단계) — 우리 설계의 얼굴형 · 눈 · 눈썹 · 표정 · 머리 · 실루엣 열쇠와 그 영어 한 줄(tools/design-near.cjs 가 쓴다) */
  function designKeys(c, world) {
    var l = lookOf(c, world) || {}, f = l.face || {}, h = l.silhouette || {}, s = silOf(c, world);
    return { face_shape: f.face_shape || '', eyes: f.eyes || '', brows: f.brows || '', expr: f.expr || '', hair: h.hair || '', sil: s ? s.key : '' };
  }
  function designSummary(c, world) {
    var k = designKeys(c, world), s = silOf(c, world), x = function (v) { return String(v || '').replace(/_/g, ' '); };
    return ['face — ' + noDot(en('face_shape', k.face_shape)), 'eyes and brows — ' + noDot([en('eyes', k.eyes), en('brows', k.brows)].filter(Boolean).join(', ')),
      'expression — ' + x(k.expr), 'hair — ' + noDot(en('hair', k.hair)), 'costume — ' + (s ? noDot(String(s.en).split(' — ')[0]) : (c.citizen ? 'her object' : ''))].join('; ');
  }
  /* ══ 칸 채우기 세계컷 GPT 설계(2026-11-18, 삼국지 공방과 같은 꼴) ══ 우리 설계 지시문(build)에서 헤어스타일 · 실루엣 글 자리를 칸으로 비우고, 디자인 아이디어 · 서는 법 · 배경 줄을 더한다.
     주민(물건이 의상을 이끈다 — 실루엣 목록이 없다)은 실루엣 칸 대신 Costume variation 줄. 얼굴 · 표정 줄은 고쳐도 되고 나머지는 글자 그대로.
     2026-11-29 우리 2안(사용자 「B6 추천대로 1,2랑 우리설계 다 다르게 · B7 고정 해제 · B8 넣어줘 · B9 체형만 꼭 바꾸게」) — 틀은 늘 1안 지시문(variant 1), GPT 설계는 우리 1안 · 2안 둘 다와 다르게:
     칸 목록은 둘의 값을 다 뺀다(피부 · 눈 색만 우리 것도 된다), 머리색 칸 [HAIR COLOUR: …](팔레트 안 색 — paletteColors, 도시 공방 글), 얼굴 칸에 광대 · 눈 간격 · 눈매 디테일(수수한 값 하나도 된다),
     체형은 반드시 다르게. 세계끼리 겹치지 않기(헤어스타일 · 실루엣 · 얼굴 넷)는 사는 세계 전부의 우리 1안 · 2안과도 본다 */
  var FILL_HAIR = '[HAIRSTYLE: …]', FILL_HCOL = '[HAIR COLOUR: …]', FILL_SIL = '[COSTUME SILHOUETTE: …]', FILL_BODY = '[BUILD: …]', FILL_VAR = 'Costume variation: …', FILL_IDEA = 'Design idea: …', FILL_STANCE = 'Stance and hands: …', FILL_SET = 'Setting detail: …', FILL_DET = '[COSTUME DETAILS: …]';
  var FILL_FREE = /^(Face —[^:]*:|FACE —[^:]*:|Face:|FACE:|Expression:|EXPRESSION:)/;
  /* 얼굴 칸(2026-11-19 사용자 「같아도 되고 달라도 된다고 했더니 거의 같게 그리는거 같아 … 얼굴까지 우리거랑 다르게 … GPT A랑 B가 또 다르게」 → 「Face 쪽은 다 다르게로 하자」).
     Face 줄을 칸으로 — 칸마다 우리 목록(우리 것 뺌)에서 글 그대로, 두 GPT 설계도 칸마다 서로 다르게. 웃는 입은 목록에 넣지 않는다.
     2026-11-29 — 여덟에 광대 · 눈 간격 · 눈매 디테일을 더해 열하나(B8 — 셋은 목록 끝의 수수한 값(WORLD_FREE.fill.plain)도 된다, 우리 것이 비어도 된다는 A1 과 같이),
     피부 · 눈 색은 우리 것 그대로도 된다(B9 — 목록에 우리 것도 있다, 두 설계가 같아도 된다) */
  var FACE_SLOTS = [['impression', 'IMPRESSION'], ['skin_tone', 'SKIN TONE'], ['face_shape', 'FACE SHAPE'], ['cheeks', 'CHEEKS'], ['eyes', 'EYE SHAPE'], ['eye_spacing', 'EYE SPACING'], ['eye_detail', 'EYE DETAIL'],
    ['eye_color', 'EYE COLOUR'], ['brows', 'BROWS'], ['nose', 'NOSE'], ['lips', 'LIPS']];
  var FACE_FD = ['impression', 'skin_tone', 'cheeks', 'eye_spacing', 'eye_detail'], FACE_KEEP = ['skin_tone', 'eye_color'];   /* FACE_DESIGN 표의 칸(나머지는 VOCAB_EN) · 우리 것 그대로도 되는 칸 */
  var FACE_NO = { lips: ['wide_smile'] }, FACE_LINE = /^(Face —[^:]*:|FACE —[^:]*:|Face:|FACE:)/;
  var faceTok = function (lab) { return '[' + lab + ': …]'; };
  function faceTab(k) { return FACE_FD.indexOf(k) >= 0 ? ((T.FACE_DESIGN || {})[k] || {}) : ((T.VOCAB_EN || {})[k] || {}); }
  function faceText(k, v) { var tab = faceTab(k); return v && typeof tab[v] === 'string' ? noDot(tab[v]) : ''; }
  var EYE_YELLOW_HUES = ['yellow', 'gold', 'amber', 'honey', 'citrine', 'chartreuse', 'sodium'];
  function eyeYellow(text) { var V = (T.VOCAB_EN || {}).eye_color || {}; return (((T.WORLD_FREE || {}).fill || {}).eyeYellow || []).some(function (k) { return V[k] && noDot(V[k]) === text; }); }
  function faceOpts(c, world) {
    var PL = ((T.WORLD_FREE || {}).fill || {}).plain || {}, mine = oursAll(c).map(function (x) { return (lookOf(x, world) || {}).face || {}; }), out = {};
    /* 노란 계열 눈 색(2026-12-02 사용자 「4개공방 눈 색에 노란색이 왜 이렇게 많은거 같아?」 — WORLD_FREE.fill.eyeYellow)은 팔레트에 노랑 · 금 · 호박 낱말이 있을 때만 목록에(우리 것은 늘) */
    var yel = palWords(paletteOf(c)).some(function (w) { return EYE_YELLOW_HUES.indexOf(w) >= 0; });
    FACE_SLOTS.forEach(function (sl) {
      var k = sl[0], tab = faceTab(k), keep = FACE_KEEP.indexOf(k) >= 0, seen = {};
      var ours = mine.map(function (f) { return faceText(k, f[k]); }).filter(function (x, i, a) { return x && a.indexOf(x) === i; });
      var list = Object.keys(tab).filter(function (x) { return typeof tab[x] === 'string' && tab[x] && (FACE_NO[k] || []).indexOf(x) < 0; })
        .map(function (x) { return noDot(tab[x]); }).filter(function (x) { if (!x || seen[x] || (!keep && ours.indexOf(x) >= 0)) return false; seen[x] = 1; return true; });
      if (k === 'eye_color') list = list.filter(function (x) { return !eyeYellow(x) || yel || ours.indexOf(x) >= 0; });
      if (PL[k]) list.push(PL[k]);
      out[k] = { label: sl[1], ours: ours[0] || '', all: ours, list: list, keep: keep, plain: PL[k] || '' };
    });
    return out;
  }
  /* 수수한 값(광대 · 눈 간격 · 눈매 디테일 — 「없음」 몫)은 두 설계 · 다른 설계와 같아도 센 것이 아니다 */
  function plainFace(k, v) { var p = (((T.WORLD_FREE || {}).fill || {}).plain || {})[k]; return !!p && noDot(v) === noDot(p); }
  var SLOTS = {};
  function slotTable() { if (!SLOTS[FILL_HAIR]) { SLOTS[FILL_HAIR] = 'hair'; SLOTS[FILL_HCOL] = 'hcol'; SLOTS[FILL_SIL] = 'sil'; SLOTS[FILL_BODY] = 'body'; SLOTS[FILL_DET] = 'detail'; FACE_SLOTS.forEach(function (sl) { SLOTS[faceTok(sl[1])] = 'face_' + sl[0]; }); } return SLOTS; }
  var escRe = function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  function slotSplit() { return new RegExp('(' + Object.keys(slotTable()).map(escRe).join('|') + ')'); }
  function hasSlot(tl) { return slotSplit().test(tl); }
  function slotRe(tl, keys) { var ST = slotTable(); return new RegExp('^' + tl.split(slotSplit()).map(function (x) { if (ST[x]) { keys.push(ST[x]); return '(.+?)'; } return escRe(x); }).join('') + '$'); }
  /* 칸 값의 목록 — 틀 자리 글은 1안(hair · bangs · sil · body · hcol), 「우리 것」 은 1안 · 2안 둘 다(hairs · bodiesOurs · hcolsOurs), 목록은 둘 다 뺀 것 */
  function fillOpts(D, c, world) {
    var FDb = (T.FACE_DESIGN || {}).bangs || {}, c1 = withVariant(c, 1), vs = oursAll(c), h = (lookOf(c1, world) || {}).silhouette || {}, s = silOf(c1, world);
    var hs = vs.map(function (x) { return (lookOf(x, world) || {}).silhouette || {}; }), sk = vs.map(function (x) { var y = silOf(x, world); return y ? y.key : ''; }).filter(Boolean);
    var uniq = function (a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }, bodyTx = function (k) { return en('body', k) + ' build'; };
    var bodiesOurs = uniq(hs.map(function (x) { return x.body ? bodyTx(x.body) : ''; })), hcolsOurs = uniq(hs.map(function (x) { return x.hair_color ? noDot(en('hair_color', x.hair_color)) : ''; }));
    var hb = hairBits(h, {}, T.FACE_DESIGN || {});   /* 1안 머리 길이 · 가르마(2026-11-29 core v10) — 헤어스타일 칸이 같이 덮는다 */
    return { hair: h.hair ? en('hair', h.hair) : '', bangs: h.bangs ? (FDb[h.bangs] || '') : '', hlen: hb.len, part: hb.part, sil: s ? noDot(s.en) : '',
      hairs: uniq(hs.map(function (x) { return x.hair ? en('hair', x.hair) : ''; })), hairsBangs: uniq(hs.map(function (x) { return [x.hair ? en('hair', x.hair) : '', x.bangs ? FDb[x.bangs] || '' : ''].filter(Boolean).join(', '); })),
      list: s ? silPool(c, world).filter(function (x) { return sk.indexOf(x.key) < 0; }).map(function (x) { return noDot(x.en); }) : [],
      listKeys: s ? silPool(c, world).filter(function (x) { return sk.indexOf(x.key) < 0; }).map(function (x) { return x.key; }) : [],
      /* 의상 디테일(2026-11-29) — 우리 짝(1안 · 2안, 그 세계) · 목록(주민은 마감 부위만) · 글 → 줄 */
      detailsOurs: vs.map(function (x) { return detailsOf(x, world, silOf(x, world)); }).filter(function (a) { return a.length === 2; }),
      detailTab: detailTable(c, world),
      body: h.body ? bodyTx(h.body) : '', bodiesOurs: bodiesOurs, bodies: uniq(Object.keys((T.VOCAB_EN || {}).body || {}).map(bodyTx)).filter(function (x) { return bodiesOurs.indexOf(x) < 0; }),   /* 체형 — 반드시 다르게(2026-11-29 B9, 전엔 우리 것도 됐다) */
      hcol: h.hair_color ? en('hair_color', h.hair_color) : '', hcolsOurs: hcolsOurs,
      /* 머리색 칸 목록 — 2026-12-10 부터 우리 1안 · 2안 색(사용자 「머리색은 우리가 예쁜데 얼굴이나 체형등의 설계가 안이뻐서 못쓴게 많아」 → 「1,2,3,4,5 해줘」):
         GPT 설계 1 은 1안 색, 2 는 2안 색 — 셋이 얼굴 · 체형 · 머리 · 의상으로만 겨룬다(전엔 우리 색을 뺀 팔레트 색이라 GPT 를 고르면 우리 머리색을 잃었다 — 61 중 58). 색이 하나뿐이면 칸 없이 1안 색 그대로 */
      hcols: hcolsOurs.length >= 2 ? hcolsOurs.slice() : [] };
  }
  function worldFillTemplate(D, S, key, world, opts) {
    var c = card(D, key); if (!c) return '';
    var o = fillOpts(D, c, world), t = build(D, S, key, world, Object.assign({}, opts, { shot: {}, notes: {}, variant: 1 })), low = t.toLowerCase();
    for (var bi = o.body ? t.indexOf(o.body) : -1; bi >= 0; bi = t.indexOf(o.body, bi + 1)) if (bi === 0 || !/[A-Za-z-]/.test(t[bi - 1])) { t = t.slice(0, bi) + FILL_BODY + t.slice(bi + o.body.length); low = t.toLowerCase(); break; }   /* 우리 체형 글 → [BUILD: …] */
    var hci = o.hcol && o.hcols.length ? t.indexOf(o.hcol) : -1;   /* 우리 머리색 글 → [HAIR COLOUR: …](2026-11-29 B7 — 도시 공방과 같이) */
    if (hci >= 0) { t = t.slice(0, hci) + FILL_HCOL + t.slice(hci + o.hcol.length); low = t.toLowerCase(); }
    var i = o.hair ? low.indexOf(o.hair.toLowerCase()) : -1;
    if (i >= 0) {
      var end = i + o.hair.length;
      if (o.hlen && t.slice(end, end + 2 + o.hlen.length) === ', ' + o.hlen) end += 2 + o.hlen.length;   /* 「, <길이>」 · 「 and <가르마>」 도 칸이 덮는다(2026-11-29 — GPT 가 칸 글에 길이 · 가르마를 적는다) */
      if (o.bangs) { var j = t.indexOf(o.bangs, end); if (j >= 0 && j - end <= 12) { end = j + o.bangs.length; if (o.part && t.slice(end, end + 5 + o.part.length) === ' and ' + o.part) end += 5 + o.part.length; } }
      t = t.slice(0, i) + FILL_HAIR + t.slice(end);
    }
    var k = o.sil && o.list.length ? t.indexOf(o.sil) : -1;
    if (k >= 0) t = t.slice(0, k) + FILL_SIL + t.slice(k + o.sil.length);
    else if (o.sil && o.list.length) {   /* 지시문에서 글이 조금 바뀐 실루엣(「where EXPOSURE allows」 → 「where the exposure below allows」) — 앞 구절로 찾아 그 문장 끝까지 */
      var head = o.sil.split(' — ')[0], k2 = t.indexOf(head), e2 = k2 >= 0 ? t.indexOf('. ', k2) : -1;
      if (k2 >= 0 && e2 > k2 && t.slice(k2, e2).indexOf('\n') < 0) t = t.slice(0, k2) + FILL_SIL + t.slice(e2);
    }
    var L = t.split('\n');
    var dhs = [(T.OUTFIT_DETAILS || {}).headCitizen, (T.OUTFIT_DETAILS || {}).head].filter(Boolean), isDet = function (x) { return dhs.some(function (h) { return x.indexOf(h) === 0; }); };
    var ffi = L.findIndex(function (x) { return FACE_LINE.test(x); });   /* Face 줄 → 얼굴 칸(2026-11-19 여덟 · 2026-11-29 열하나) */
    if (ffi >= 0) L[ffi] = L[ffi].match(FACE_LINE)[1] + ' ' + FACE_SLOTS.map(function (sl) { return faceTok(sl[1]); }).join('; ') + '.';
    else L.splice(1, 0, 'Face: ' + FACE_SLOTS.map(function (sl) { return faceTok(sl[1]); }).join('; ') + '.');
    if (i < 0) { var fi = L.findIndex(function (x) { return FILL_FREE.test(x); }); L.splice(fi >= 0 ? fi + 1 : 1, 0, 'Hairstyle: ' + FILL_HAIR + '.'); }
    var si = L.findIndex(function (x) { return x.indexOf(FILL_SIL) >= 0; });
    if (si < 0) { si = L.findIndex(function (x) { return /^(Costume:|COSTUME)/.test(x); }); L.splice(si >= 0 ? si + 1 : L.length, 0, FILL_VAR); si = si >= 0 ? si + 1 : L.length - 1; }
    /* 의상 디테일 칸(2026-11-29) — 우리 1안 디테일 줄을 칸으로, 없으면(그린 카드 1안) 실루엣 줄 뒤에 칸 줄을 더한다 */
    if (T.OUTFIT_DETAILS) {
      var di = L.findIndex(isDet);
      if (di >= 0) L[di] = detailHead(c) + FILL_DET + '.'; else { di = si + 1; L.splice(di, 0, detailHead(c) + FILL_DET + '.'); }
      if (di > si) si = di;
    }
    L.splice(si + 1, 0, FILL_IDEA);
    var pi = L.findIndex(function (x) { return /^(Pose:|POSE:|OUTPUT:)/.test(x); });
    L.splice(pi >= 0 ? pi + 1 : L.length, 0, FILL_STANCE, FILL_SET);
    return L.join('\n');
  }

  function worldFillPicks(D, S, key, world, filled, opts) {
    var T0 = worldFillTemplate(D, S, key, world, opts || {}).split('\n').map(trim), F = String(filled || '').split('\n').map(trim), out = {};
    T0.forEach(function (tl) { if (!hasSlot(tl)) return; var keys = [], re = slotRe(tl, keys); F.forEach(function (fl) { var m = re.exec(fl); if (m) keys.forEach(function (k, n) { out[k] = trim(m[n + 1]); }); }); });
    F.forEach(function (fl) { if (/^Costume variation:\s*\S/.test(fl)) out.variation = fl; });
    return out;
  }
  /* 우리 설계(1안 · 2안)의 칸 값 — 사는 세계마다. [{ world, tag, hair, sil, face: {열쇠: 글} }] (2026-11-29 B6 — 세계끼리 겹치지 않기에 우리 것도) */
  function oursPicks(D, c) {
    var out = [];
    worldsOf(D, c.key).forEach(function (w) {
      oursAll(c).forEach(function (x, vi) {
        var l = lookOf(x, w) || {}, h = l.silhouette || {}, f = l.face || {}, s = silOf(x, w), face = {};
        FACE_SLOTS.forEach(function (sl) { var t = faceText(sl[0], f[sl[0]]); if (t) face[sl[0]] = t; });
        out.push({ world: w, tag: 'ours' + (vi + 1), hair: h.hair ? en('hair', h.hair) : '', sil: s ? noDot(s.en) : '', face: face });
      });
    });
    return out;
  }
  /* 검사 말은 낱말 표(lib/prompt-spec.js WORLD_FREE.msg)에서 — 화면 코드에 한글을 두지 않는다(tests/words.cjs) */
  var FM = function (k) { return ((T.WORLD_FREE || {}).msg || {})[k] || k; };
  function worldFillErrors(D, S, key, world, filled, opts, other) {
    opts = opts || {};
    var c = card(D, key); if (!c) return [FM('no_card')];
    var o = fillOpts(D, c, world), errs = [], got = {};
    var T0 = worldFillTemplate(D, S, key, world, opts).split('\n').map(trim).filter(Boolean);
    var F = String(filled || '').split('\n').map(trim).filter(Boolean);
    if (!F.length || !/^SUMMARY:\s*\S/.test(F[0])) errs.push(FM('no_summary')); else F = F.slice(1);
    var j = 0;
    for (var i = 0; i < T0.length; i++) {
      var tl = T0[i], fl = F[j];
      if (tl === FILL_STANCE || tl === FILL_SET) { var pre = tl.split(':')[0] + ':'; if (fl && fl.indexOf(pre) === 0) { if (/…/.test(fl)) errs.push(pre + FM('slot_empty')); j++; } continue; }
      if (fl == null) { errs.push(FM('line_missing') + tl.slice(0, 60)); continue; }
      if (tl === FILL_IDEA || tl === FILL_VAR) { var p0 = tl.split(':')[0] + ':'; if (fl.indexOf(p0) !== 0 || /…/.test(fl) || !trim(fl.slice(p0.length))) errs.push(p0 + FM('line_empty')); j++; continue; }
      if (hasSlot(tl)) { var keys = [], m = slotRe(tl, keys).exec(fl); if (!m) errs.push(FM('outside_changed') + tl.slice(0, 60)); else keys.forEach(function (k, n) { got[k] = trim(m[n + 1]); }); j++; continue; }
      var fm = FILL_FREE.exec(tl);
      if (fm) { if (fl.indexOf(fm[1]) !== 0) errs.push(FM('line_head') + tl.slice(0, 40)); j++; continue; }
      if (fl !== tl) errs.push(FM('line_changed') + tl.slice(0, 60)); j++;
    }
    if (j < F.length) errs.push(FM('line_added') + F[j].slice(0, 60));
    if (got.hair != null) { var gh = got.hair.toLowerCase(); if (/…/.test(gh) || !gh) errs.push(FM('hair_empty')); else o.hairs.forEach(function (h) { if (gh.indexOf(h.toLowerCase()) >= 0) errs.push(FM('hair_same') + h + ')'); }); }   /* 1안 · 2안 둘 다와(2026-11-29) */
    if (got.hcol != null) { if (!trim(got.hcol) || /…/.test(got.hcol)) errs.push(FM('hcol_empty')); else if (o.hcols.indexOf(noDot(got.hcol)) < 0) errs.push(FM('hcol_off') + got.hcol.slice(0, 60)); else if (opts.design && o.hcols[opts.design - 1] && noDot(got.hcol) !== o.hcols[opts.design - 1]) errs.push(FM('hcol_design') + o.hcols[opts.design - 1].slice(0, 60)); }   /* opts.design(1 · 2 — gpt1 · gpt2)을 주면 그 안 색인지도(2026-12-10) */
    if (got.body != null && o.bodies.indexOf(trim(got.body)) < 0) errs.push(FM('body_off') + got.body.slice(0, 60));
    if (got.sil != null && o.list.indexOf(noDot(got.sil)) < 0) errs.push(FM('sil_off') + got.sil.slice(0, 60));
    var dpair = function (v) {   /* 의상 디테일 칸 글 → 줄 둘(목록 글 그대로, 2026-11-29). 아니면 null */
      var xs = trim(v).replace(/[.]+$/, '').split(/\s*;\s*/).filter(Boolean), byTx = {};
      o.detailTab.forEach(function (p) { p.rows.forEach(function (r) { byTx[noDot(r.en)] = r; }); });
      return { xs: xs, rows: xs.map(function (x) { return byTx[noDot(x)] || null; }) };
    }, pairId = function (rows) { return rows.map(function (r) { return r.id; }).sort().join('|'); };
    if (got.detail != null) {
      var dp = dpair(got.detail);
      if (!dp.xs.length || /…/.test(got.detail)) errs.push(FM('detail_empty'));
      else if (dp.xs.length !== 2) errs.push(FM('detail_two') + got.detail.slice(0, 60));
      else {
        dp.rows.forEach(function (r, i) { if (!r) errs.push(FM('detail_off') + dp.xs[i].slice(0, 50)); });
        if (dp.rows[0] && dp.rows[1]) {
          if (dp.rows[0].part === dp.rows[1].part) errs.push(FM('detail_part') + dp.rows[0].part);
          if (o.detailsOurs.some(function (a) { return pairId(a) === pairId(dp.rows); })) errs.push(FM('detail_ours'));
          var gsk = got.sil != null ? ((T.SILHOUETTES || {})[world] || []).filter(function (x) { return noDot(x.en) === noDot(got.sil); }).map(function (x) { return x.key; })[0] : '';
          dp.rows.forEach(function (r) { if (gsk && r.not.indexOf(gsk) >= 0) errs.push(FM('detail_sil') + r.en); });
        }
      }
    }
    var fo = faceOpts(c, world);   /* 얼굴 칸 — 목록 글 그대로(우리 것 뺌 — 피부 · 눈 색은 우리 것도), 두 설계도 칸마다 다르게(2026-11-19) */
    FACE_SLOTS.forEach(function (sl) { var v = got['face_' + sl[0]]; if (v == null) return;
      if (!trim(v) || /…/.test(v)) errs.push(sl[1] + FM('slot_empty')); else if (fo[sl[0]].list.indexOf(noDot(v)) < 0) errs.push(FM('face_off') + sl[1] + ': ' + v.slice(0, 50)); });
    var sameFace = function (a, b, k) { return a && b && !plainFace(k, a) && noDot(a) === noDot(b); };
    if (other) { var e2 = worldFillPicks(D, S, key, world, other, opts); if (got.hair && e2.hair && got.hair.toLowerCase() === e2.hair.toLowerCase()) errs.push(FM('two_hair')); if (got.sil && e2.sil && noDot(got.sil) === noDot(e2.sil)) errs.push(FM('two_sil'));
      if (got.hcol && e2.hcol && noDot(got.hcol) === noDot(e2.hcol)) errs.push(FM('two_hcol'));
      if (got.detail && e2.detail) { var d1 = dpair(got.detail).rows, d2 = dpair(e2.detail).rows; if (d1.length === 2 && d2.length === 2 && d1.every(Boolean) && d2.every(Boolean) && pairId(d1) === pairId(d2)) errs.push(FM('two_detail')); } if (got.body && e2.body && trim(got.body) === trim(e2.body)) errs.push(FM('two_body'));
      FACE_SLOTS.forEach(function (sl) { if (FACE_KEEP.indexOf(sl[0]) < 0 && sameFace(got['face_' + sl[0]], e2['face_' + sl[0]], sl[0])) errs.push(FM('two_face') + sl[1]); }); }
    /* 다른 세계 GPT 설계(opts.prior — [{ world, tag, text }], 2026-11-27 「3가지 세계에서 겹치지 않게」 → 「얼굴 조합만 다르게」) — 헤어스타일 · 실루엣이 같거나 얼굴 칸 넷 이상 같으면 */
    (opts.prior || []).forEach(function (pr) {
      if (!pr || pr.world === world || !pr.text) return;
      var e3 = worldFillPicks(D, S, key, pr.world, pr.text, opts), tag = pr.world + (pr.tag ? ' ' + pr.tag : '');
      if (got.hair && e3.hair && got.hair.toLowerCase() === e3.hair.toLowerCase()) errs.push(FM('world_hair') + tag);
      if (got.sil && e3.sil && noDot(got.sil) === noDot(e3.sil)) errs.push(FM('world_sil') + tag);
      var same = FACE_SLOTS.filter(function (sl) { return sameFace(got['face_' + sl[0]], e3['face_' + sl[0]], sl[0]); }).map(function (sl) { return sl[1]; });
      if (same.length >= 4) errs.push(FM('world_face') + tag + ' (' + same.join(', ') + ')');
    });
    /* 다른 세계의 우리 1안 · 2안(2026-11-29 B6) — 같은 세계는 위 목록이 이미 뺐다 */
    oursPicks(D, c).forEach(function (pr) {
      if (pr.world === world) return;
      var tag = pr.world + ' ' + pr.tag;
      if (got.hair && pr.hair && got.hair.toLowerCase().indexOf(pr.hair.toLowerCase()) >= 0) errs.push(FM('ours_hair') + tag);
      if (got.sil && pr.sil && noDot(got.sil) === pr.sil) errs.push(FM('ours_sil') + tag);
      var same = FACE_SLOTS.filter(function (sl) { return sameFace(got['face_' + sl[0]], pr.face[sl[0]], sl[0]); }).map(function (sl) { return sl[1]; });
      if (same.length >= 4) errs.push(FM('ours_face') + tag + ' (' + same.join(', ') + ')');
    });
    return errs;
  }
  /* 머리 갈래(2026-11-26 — WORLD_FREE.fill.family) — 세계마다 둘, 우리 설계 머리가 든 갈래는 뺀다(2026-11-29 부터 1안 · 2안 둘 다 — 2안 머리와 GPT 설계가 같은 갈래로 가지 않게). 설계 1 · 2 는 다른 갈래.
     2026-11-27 사용자 「gpt 설계가 3가지 세계에서 겹치지 않게 해줘」 — 사는 세계 전부를 한꺼번에 나눈다: 앞 세계가 쓴 갈래는 뒤 세계에 안 준다(모자랄 때만 다시 쓴다) */
  function hairFamilyPlan(D, key) {
    var F = T.WORLD_FREE.hairFamilies || [], n = F.length, c = card(D, key), out = {}; if (n < 3 || !c) return out;
    var i = hashKey(key) % n, used = [];
    worldsOf(D, key).forEach(function (w) {
      var ours = oursAll(c).map(function (x) { return ((lookOf(x, w) || {}).silhouette || {}).hair; }), skip = F.map(function (f) { return ours.some(function (h) { return f.keys.indexOf(h) >= 0; }); }), got = [];
      for (var pass = 0; pass < 2 && got.length < 2; pass++)
        for (var k = 0; k < n && got.length < 2; k++) { var j = (i + k * 3) % n; if (!skip[j] && got.indexOf(j) < 0 && (pass || used.indexOf(j) < 0)) got.push(j); }   /* 3 칸씩 건너 — 8 과 서로소라 갈래를 다 돈다 */
      used = used.concat(got);
      if (got.length === 2) out[w] = [F[got[0]], F[got[1]]];
    });
    return out;
  }
  /* 다른 세계 GPT 설계(opts.prior — [{ world, tag, text }])의 칸 값 한 줄씩(주문 prior 줄). 안 채운 칸은 안 보인다 */
  function priorLines(D, S, key, world, prior, opts) {
    return (prior || []).filter(function (pr) { return pr && pr.world !== world && pr.text; }).map(function (pr) {
      var g = worldFillPicks(D, S, key, pr.world, pr.text, opts), ok = function (v) { return v && !/…/.test(v) ? v : ''; }, face = FACE_SLOTS.map(function (sl) { return ok(g['face_' + sl[0]]); }).filter(Boolean);
      return pr.world + (pr.tag ? ' ' + pr.tag : '') + ' — hairstyle ' + (ok(g.hair) || '?') + (ok(g.sil) ? '; silhouette ' + noDot(g.sil) : '') + (face.length ? '; face ' + face.map(noDot).join(', ') : '');
    });
  }
  /* 설계 헤어스타일 열쇠(2026-11-26 — 계획기가 짧은 머리면 긴 머리 일상컷 연출을 안 준다) */
  function hairKey(c, world) { return c ? (lookOf(c, world).silhouette || {}).hair || '' : ''; }
  /* GPT 설계 몫(2026-12-28, tools/gpt-deal.cjs)이 읽는 목록 — 칸마다 고를 수 있는 글(우리 두 안 것은 이미 빠졌다) · 우리 설계 전부. 머리색은 우리 색 그대로라 몫이 없다 */
  function worldFillLists(D, key, world) {
    var c = card(D, key); if (!c) return null;
    var o = fillOpts(D, c, world), fo = faceOpts(c, world), face = {}, plain = {}, od = [];
    FACE_SLOTS.forEach(function (sl) { face[sl[0]] = fo[sl[0]].list; if (fo[sl[0]].plain) plain[sl[0]] = noDot(fo[sl[0]].plain); });
    o.detailsOurs.forEach(function (a) { a.forEach(function (r) { od.push(noDot(r.en)); }); });
    return { slots: FACE_SLOTS, face: face, plain: plain, bodies: o.bodies, hcols: o.hcols, hcolByDesign: true, sils: o.list.map(function (x, i) { return { key: o.listKeys[i], en: x }; }),
      details: [].concat.apply([], o.detailTab.map(function (p) { return p.rows.map(function (r) { return { part: p.part, en: noDot(r.en), not: r.not || [] }; }); })).filter(function (r) { return od.indexOf(r.en) < 0; }),
      ours: oursPicks(D, c).map(function (x) { return { world: x.world, hair: x.hair, sil: x.sil, face: x.face }; }) };
  }
  function buildWorldFree(D, S, key, world, opts) {
    opts = opts || {};
    var WF = T.WORLD_FREE, FL = WF.fill, c = card(D, key); if (!c) return '';
    if (!FL) return buildWorldFreeOld(D, S, key, world, opts);
    var o = fillOpts(D, c, world), tpl = worldFillTemplate(D, S, key, world, opts), num = function (a) { return a.map(function (x, i) { return (i + 1) + ') ' + x; }).join('; '); };
    var traits = (tpl.match(/^Her element, carried in her design: (.*)$/m) || [])[1] || '';
    var name = (c.citizen && c.citizen.en) || (c.family && c.family.en) || (c.element && c.element.en) || key;
    var hf = FL.family ? hairFamilyPlan(D, key)[world] : null, pl = priorLines(D, S, key, world, opts.prior, opts);
    var ours = FL.ours ? oursPicks(D, c).map(function (pr) { return pr.world + ' ' + pr.tag + ' — hairstyle ' + (pr.hair || '?') + (pr.sil ? '; silhouette ' + pr.sil : '') + '; face ' + FACE_SLOTS.map(function (sl) { return pr.face[sl[0]]; }).filter(Boolean).join(', '); }) : [];
    if (opts.dealt) return [fill(FL.head, { name: name }), opts.dealt, o.list.length && tpl.indexOf(FILL_SIL) >= 0 ? '' : FL.variation, fill(FL.idea, { traits: noDot(traits) || 'her element' }), FL.free,
      pl.length && FL.prior ? fill(FL.prior, { prior: num(pl) }) : '', opts.near && opts.near.length ? fill(FL.near, { near: num(opts.near) }) : '', FL.out, FL.sep, tpl].filter(Boolean).join('\n\n');   /* 안마다 받은 몫(2026-12-28) — 긴 목록 · 우리 설계 줄 대신 몫의 글(몫이 이미 그것들을 피했다) */
    return [fill(FL.head, { name: name }), fill(FL.hair, { ours: o.hairsBangs.join(' / ') || 'see the prompt' }),
      FL.hcol && o.hcol && tpl.indexOf(FILL_HCOL) >= 0 ? fill(FL.hcol, { ours: o.hcolsOurs.join(' / '), list: num(o.hcols) }) : '',
      hf ? fill(FL.family, { f1: hf[0].en, f2: hf[1].en }) : '',
      FL.body && o.body && tpl.indexOf(FILL_BODY) >= 0 ? fill(FL.body, { ours: o.bodiesOurs.join(' / '), list: num(o.bodies) }) : '',
      o.list.length && tpl.indexOf(FILL_SIL) >= 0 ? fill(FL.sil, { list: num(o.list) }) : FL.variation,
      FL.detail && tpl.indexOf(FILL_DET) >= 0 ? fill(FL.detail, { ours: o.detailsOurs.map(function (a) { return a.map(function (r) { return r.en; }).join(' + '); }).join(' / ') || 'none',
        lists: o.detailTab.map(function (p) { return p.label + ' — ' + p.rows.map(function (r, i) {
          var hit = tpl.indexOf(FILL_SIL) >= 0 ? o.listKeys.map(function (k, j) { return r.not.indexOf(k) >= 0 ? j + 1 : 0; }).filter(Boolean) : [];
          return (i + 1) + ') ' + r.en + (hit.length ? ' (' + fill(FL.detailClash, { n: hit.join(', ') }) + ')' : ''); }).join('; '); }).join(' | ') }) : '',
      FL.face ? fill(FL.face, { lists: (function (fo) { return FACE_SLOTS.map(function (sl) { return sl[1] + ' — ' + num(fo[sl[0]].list); }).join(' | '); })(faceOpts(c, world)) }) : '',
      fill(FL.idea, { traits: noDot(traits) || 'her element' }), FL.free, FL.two, worldsOf(D, key).length > 1 ? FL.worlds || '' : '',
      ours.length ? fill(FL.ours, { ours: num(ours) }) : '',
      pl.length && FL.prior ? fill(FL.prior, { prior: num(pl) }) : '',
      opts.near && opts.near.length ? fill(FL.near, { near: num(opts.near) }) : '', FL.out, FL.sep, tpl].filter(Boolean).join('\n\n');
  }
  function buildWorldFreeOld(D, S, key, world, opts) {
    opts = opts || {};
    var WF = T.WORLD_FREE, WS = T.WORLD_SHORT, c = card(D, key, opts); if (!c) return '';
    var isLine = function (k) { return S && S.styles && S.styles[k] && !structVer(S, k) && !kvVer(S, k); };
    var ref = ['kr_mmorpg', 'glossy_kr_game'].concat(Object.keys(S.styles || {})).filter(isLine)[0];
    var t = build(D, S, key, world, Object.assign({}, opts, { style: ref, _long: true, shot: {}, notes: {} }));
    var L = t.split('\n'), line = function (h) { var l = L.filter(function (x) { return x.indexOf(h) === 0; })[0]; return l ? trim(l.slice(h.length)) : ''; };
    var lineRe = function (re) { var l = L.filter(function (x) { return re.test(x); })[0]; return l ? trim(l.replace(re, '')) : ''; };
    var first = function (x) { var i = x.indexOf('. '); return i > 0 ? x.slice(0, i + 1) : x; };
    var e = c.element || {}, concept = line('CONCEPT:').replace(/\s*Both hands are ordinary human hands[^.]*\./, '');
    var traits = [lineRe(/^ELEMENT TRAITS of [^:]+:\s*/), lineRe(/^HOUSE TRAITS of [^:]+:\s*/)].filter(Boolean).join(' ');
    var hairC = WF.hair ? en('hair_color', (lookOf(c, world).silhouette || {}).hair_color) : '';   /* 머리색은 우리 설계값(2026-11-09) */
    var pals = [lineRe(/^ELEMENT TRAITS of [^:]+:\s*/), lineRe(/^HOUSE TRAITS of [^:]+:\s*/)].map(function (x) { var m = x.match(/Palette: ([^.]+)\./); return m ? m[1] : ''; }).filter(Boolean);
    /* 화풍 판의 덧줄(2026-11-18 — 삼국지 관은병 메카 GPT 설계에서 주문에 화풍 문단만 있어 피부 마감 · 빛 · Avoid 가 빠졌다) — 우리 설계 지시문과 같은 것을 고정 칸으로 */
    var srow = styleVer(S, opts.style) || {}, skinF = trim(srow.worldStyleAfter), lightF = trim(srow.worldLight), avoidF = srow.avoid || [];
    var styleExtra = [skinF ? 'Skin finish (fixed — ours): ' + noDot(skinF.replace(/^Skin finish:\s*/i, '')) + '.' : '',
      lightF ? 'Light (fixed — ours): ' + noDot(lightF.replace(/^Light:\s*/i, '')) + ' — keep this lighting whatever the setting; the background may change, not how she is lit.' : '',
      avoidF.length ? 'Avoid (fixed): ' + avoidF.join(', ') + '.' : ''].filter(Boolean).join('\n\n');
    return [fill(WF.head, { concept: concept, age: first(line('AGE:')) }), WF.free, 'Style (fixed): ' + shortStyle(S, opts.style), styleExtra,
      traits ? fill(WF.legend, { traits: traits }) : '', fill(WF.world, { world: first(lineRe(/^WORLD — [A-Z ]+:\s*/)) }),
      c.tier === 'citizen' ? WF.citizenCostume : fill(WF.costume, { list: silPool(c, world).map(function (x, i) { return (i + 1) + ') ' + noDot(x.en); }).join('; ') }),
      pals.length ? fill(WF.palette, { palette: pals.join('; ') }) : '', hairC ? fill(WF.hair, { hair: hairC }) : '', world === 'mecha' ? (WF.mecha || '') : '', WF.expose,
      WS.face.replace('Her eyes keep the shape described above at a natural open size', 'Her eyes stay at a natural open size'), WF.ours ? fill(WF.ours, { ours: oursLook(c, world) }) : '', WS.composition, WF.pose || '', WF.summary || '', opts.near && opts.near.length && WF.near ? fill(WF.near, { near: opts.near.map(function (x, i) { return (i + 1) + ') ' + x; }).join('; ') }) : '', fill(WF.second, { source: c.tier === 'citizen' ? WF.sourceCitizen : WF.sourceRoot }) + (world === 'mecha' && WF.secondMecha ? ' ' + WF.secondMecha : ''), WF.check || '', fill(WF.end, { symbol: e.symbol || '', number: e.number || '' })].filter(Boolean).join('\n\n');
  }
  /* 세계컷 낱말 상한(칸 꼴 · 긴 꼴 1000 — tests/prompt-sections.cjs, 짧은 판 880 — tests/prompt-element.cjs). 기질 자세는 기질 전에 상한 안이던 세계컷을
     넘기지 않는다(2026-12-03): 넘으면 짧은 자세(worldPoseForms)로, 그래도 넘으면 기질 전 글 그대로. 기질 전에도 넘던 것은 통째 자세 */
  var WORLD_CAP = 1000, WORLD_SHORT_CAP = 880;
  /* 화풍 판이 worldCap 을 주면 칸 꼴 상한은 그것(2026-12-29 watercolor_backlight 1400 — 사용자 「글자 상한 늘려서 넉넉하게」). 기본 화풍은 1000 그대로 — 올리면 이미 그린 1안의 자세 글이 바뀐다 */
  function worldCap(S, styleKey) { return +styleVer(S, styleKey).worldCap || WORLD_CAP; }
  function build(D, S, key, world, opts) {
    opts = opts || {};
    if (opts._long || opts._tform !== undefined || !worldTemper(key, opts) || byKey(T.WORLD_POSES, normShot(D, key, world, opts.shot).pose)) return build0(D, S, key, world, opts);
    var cap = !worldSectionsOn(S, opts.style) && worldShortOn(S, opts.style) ? WORLD_SHORT_CAP : worldCap(S, opts.style), wc = function (x) { return String(x).split(/\s+/).length; };
    var t = build0(D, S, key, world, Object.assign({}, opts, { _tform: 0 }));
    if (wc(t) < cap) return t;
    var was = build0(D, S, key, world, Object.assign({}, opts, { temper: false }));
    if (wc(was) >= cap) return t;
    for (var f = 1, n = worldPoseForms(worldTemper(key, opts)).length; f < n; f++) { t = build0(D, S, key, world, Object.assign({}, opts, { _tform: f })); if (wc(t) < cap) return t; }
    return was;
  }
  function build0(D, S, key, world, opts) {
    opts = opts || {};
    if (!opts._long && worldSectionsOn(S, opts.style)) return buildWorldSections(D, S, key, world, opts);   /* 칸 꼴(2026-11-11 3단계) */
    if (!opts._long && worldShortOn(S, opts.style)) return buildWorldShort(D, S, key, world, opts);   /* 짧은 세계 그림(2026-11-09) */
    var sv = structVer(S, opts.style); if (sv) return buildStructured(D, S, key, world, opts, sv);
    var kv = kvVer(S, opts.style); if (kv) return buildKv(D, S, key, world, opts, kv);
    var L = worldLines(D, S, key, world, opts); return L ? L.map(function (x) { return x[1]; }).join('\n') : '';
  }
  /* 세계 그림의 줄들 — [칸, 글]. 영어 틀(build)은 차례대로 잇고, kv 판(buildKv)은 칸으로 묶는다(2026-11-07 삼국지 공방 화풍 옮기기) */
  function worldLines(D, S, key, world, opts) {
    opts = opts || {};
    var c = card(D, key, opts); if (!c) return null;
    var W = T.WORLDS.filter(function (w) { return w.key === world; })[0]; if (!W) return null;
    var look = normLook(opts.look), shot = normShot(D, key, world, opts.shot);
    var n = c.nation, e = c.element, m = { nation_en: e.en, nation_ko: e.ko, symbol: e.symbol, number: e.number,
      family_en: c.family ? c.family.en : '', object: c.citizen ? trim((c.citizen.object || {}).en) : '' };
    var lines = [], add = function (t, x) { lines.push([t, x]); };
    /* CONCEPT */
    if (c.tier === 'citizen') add('concept', fill(c.citizen.wear ? T.CITIZEN_WEAR : T.TIERS.citizen.text, m));
    else add('concept', fill(T.TIERS[c.tier].text, m) + ' ' + T.ROOT_HANDS);
    /* TRAITS — 나라, 가문, (주민은 물건이 CONCEPT 에) */
    /* 2안 색 구성(2026-12-07)이 있으면 바탕 팔레트 줄(근본 — 나라, 가문주 · 주민 — 가문)에 그 한 줄, 다른 팔레트 줄은 뺀다. 없으면 글자 하나 안 바뀐다 */
    var pa2 = paletteAlt(c, world), npal = pa2 ? (c.family ? '' : pa2) : trim((n.palette || {}).en);
    var tr = fill(T.TRAITS_HEAD, m) + trim((n.traits || {}).en) + '.' + (npal ? ' ' + T.PALETTE_HEAD + npal + '.' : '');
    add('traits', tr);
    if (c.family) {
      var fam = c.family, fpal = pa2 || trim((fam.palette || {}).en), ft = fill(T.FAMILY_HEAD, m) + trim((fam.traits || {}).en) + '.' + (fpal ? ' ' + T.PALETTE_HEAD + fpal + '.' : '');
      add('traits', ft);
    }
    /* 외형 — 나이 · 실루엣 · 얼굴(설계표 look, 직접 고른 묶음은 빠진다) */
    var dzf = look.faceDesignOn === false ? {} : lookOf(c, world).face;
    var age = ageLine(look, dzf); if (age) add('look', age);
    var sil = silhouetteItems(c, look, world); if (sil.length && T.LOOK_LINES) add('look', fill(T.LOOK_LINES.silhouette, { items: sil.join('; ') }));
    var face = faceItems(c, look, world, styleFace(S, opts.style)); if (face.length && styleVer(S, opts.style).face_tail && designedFace(dzf)) face.push(styleVer(S, opts.style).face_tail); if (face.length && T.LOOK_LINES) add('look', fill(designedFace(dzf) ? T.FACE_DESIGN.head : T.LOOK_LINES.face, { items: face.join('; ') }));
    /* WORLD — 나라의 세계 글(가문이 덮어쓰면 그것), 주민의 세계 메모, 세계 꼬리. 메카는 설계 문장 */
    var nw = ((c.family && c.family.worlds) || {})[world] || (n.worlds || {})[world] || {};
    var note = c.citizen && c.citizen.notes && c.citizen.notes[world] ? trim(c.citizen.notes[world].en) : '';
    if (note) note = note.charAt(0).toUpperCase() + note.slice(1);   // 나라 글 뒤에 문장으로 잇는다
    var wl = W.head + trim(nw.en) + (trim(nw.en) ? '.' : '') + (note ? ' ' + note + '.' : '');
    /* 설계표 design 글은 소문자 조각 — 틀 꼬리(「…carry the motif. 」) 뒤 새 문장이라 첫 글자를 올린다(2026-11-12) */
    if (world === 'mecha') wl += ' ' + W.tail + (nw.design ? trim(nw.design).replace(/^./, function (x) { return x.toUpperCase(); }) + '.' : '') + (c.tier === 'citizen' ? ' ' + T.CITIZEN_MECHA : '');
    else wl += ' ' + (c.tier === 'citizen' && W.citizenTail ? W.citizenTail : W.tail);
    if ((look || {}).exposure === 'bold') wl = wl.replace('a high-necked blouse', 'an open-front stand-collar blouse');   /* 과감 노출의 「목선이 흉골까지」 와 부딪히던 높은 깃(2026-12-15 지시문 검토 E001) */
    add('world', trim(wl));
    /* 실루엣 — 세계 글 바로 뒤(kv 판은 같은 칸이라 COSTUME 에 함께), 큰 덩어리 모양만. 메카는 MECHA SILHOUETTE */
    var mf = silOf(c, world, shot);
    if (mf) add('world', T.SILHOUETTE_HEAD[world] + mf.en + '. Only the overall shape is fixed; design the details freely in the element\'s materials and palette.' + (world !== 'mecha' ? ' This silhouette overrides the costume above in shape, collar and outer layer.' : ''));
    /* 의상 디테일(2026-11-29) — 실루엣 줄 바로 뒤 한 줄, 없으면 아무것도(그린 카드 1안 그대로) */
    var dln = detailLine(c, world, mf); if (dln) add('world', dln);
    /* 장면 변주 · 시간대 — 세계 글 뒤 */
    var scn = byKey(scenesOf(c, world), shot.scene); if (scn) add('scene', T.SCENE_HEAD + trim(scn.en) + '.');
    var tm = byKey(T.WORLD_TIMES, shot.time); if (tm) add('scene', tm.en);
    /* STYLE · 노출 */
    var st = styleText(S, opts.style, 'text'); if (st) add('style', 'STYLE: ' + st);
    var ex = exposureFor(c, look, world); if (ex) add('exposure', ex);   /* 가슴 재단(2026-12-09) — chestCut */
    /* 덧붙임 */
    var notes = opts.notes || {};
    T.NOTES.forEach(function (f) { var v = trim(notes[f.id]); if (v) add('note', f.head + v); });
    /* 출력(자세 자리) · 표정 · 몸 · 직접 고른 외형(나이는 위 AGE 줄이 쥔다) · 규칙 */
    var po = byKey(T.WORLD_POSES, shot.pose), wr = po ? null : worldTemper(key, opts);   /* 기질(2026-12-03) — 자세를 고르지 않았으면 그 카드 base 의 world.empty 반응이 기본 자세를 대신한다 */
    if (wr && root.AtelierTemper.worldFace) lines.forEach(function (x) { if (x[0] === 'look') x[1] = root.AtelierTemper.worldFace(x[1], wr); });   /* 4판(2026-12-03) — 눈에 기대는 기질(졸린 · 수줍은 · 시크)이면 얼굴 줄의 어긋나는 눈 말(「eyes fully open」 · 「bright eyes」)을 뺀다. 원소는 든 것이 없어 받침 말 빼기(stripProp)는 없다 */
    add('output', fill(T.OUTPUT, { pose: po ? po.en : wr ? worldPoseText(wr, true, opts._tform) : T.POSE_DEFAULT }));
    /* 표정 — 고른 것, 없으면 설계표 기본 표정(2026-11-01 — 다 같은 옅은 미소였다). 기질 자세가 들어가면 설계표 기본 표정은 뺀다(표 world 행 replaces 에 expr —
       반응이 고개 · 눈 · 몸으로 성질을 보인다, 2026-12-03 세계컷 낱말 상한을 기질 전보다 넘기지 않게). 직접 고른 표정은 그대로 */
    var ex2 = shot.expr || (!wr && dzf.expr && T.EXPRESSION_DETAIL[dzf.expr] ? dzf.expr : '');
    if (ex2) add('expr', T.EXPR_HEAD + exprText(S, opts.style, ex2, T.EXPRESSION_DETAIL[ex2]) + '.');
    add('body', T.BODY_LINE);
    var values = paramValues(identityParams(look.params)).filter(function (p) { return p[0] !== 'apparent age'; });
    if (values.length && T.LOOK_LINES) add('look', T.LOOK_LINES.identity + '\n' + values.map(function (p) { return p[0] + ': ' + p[1]; }).join('\n') +
      (values.some(function (p) { return p[0] === 'body measurements (B/W/H)'; }) ? '\n' + T.LOOK_LINES.measurement : ''));
    T.RULES.forEach(function (r) { add('rules', fill(r, m)); });
    lines.card = c; lines.m = m;
    return lines;
  }


  /* kv 판(삼국지 공방에서 옮긴 화풍 — 2026-11-07 사용자 「원소공방에도 지금 삼국지 공방에 있는 화풍들추가」): 머리말 · STYLE(판의 글) · CHARACTER · COSTUME AND EQUIPMENT · POSE AND SETTING(+ 판의 끝 줄).
     칸 값은 영어 틀과 같은 줄(worldLines)에서 — 설계표 · 외형 · 세계 글 · 장면 · 노출 · 덧붙임은 그대로, 판이 정하는 것은 머리말 · 작화 · 장르 이름 · 끝 줄뿐 */
  function kvVer(S, styleKey) { var v = styleVer(S, styleKey); return v && v.format === 'kv' && v.section1 ? v : null; }
  function buildKv(D, S, key, world, opts, kv) {
    var L = worldLines(D, S, key, world, opts); if (!L) return '';
    var c = L.card, m = L.m, of = function (t) { return L.filter(function (x) { return x[0] === t; }).map(function (x) { return x[1]; }); };
    var name = c.tier === 'root' ? m.nation_en : (c.en || m.nation_en);
    var out = [fill(kv.head, { name_en: name, nation_en: m.nation_en, nation_ko: m.nation_ko, symbol: m.symbol, number: m.number }), kv.section1,
      'CHARACTER:\n' + of('concept').concat(of('traits'), of('look'), of('expr')).join('\n'),
      'COSTUME AND EQUIPMENT — ' + ((kv.genre || {})[world] || world) + ':\n' + of('world').concat(of('exposure'), of('note')).join('\n'),
      'POSE AND SETTING:\n' + of('scene').concat(of('output'), of('body'), of('rules')).join('\n')];
    if (kv.tail) out.push(kv.tail);
    return out.join('\n\n');
  }

  /* 올릴 파일 이름 — IMAGE_RULES.md 3절. 일상컷도 세계를 탄다(그 세계 그림이 참고 그림) */
  function fileName(key, world, styleKey, casualN) {
    return casualN ? fill(T.FILES.casual, { card: key, world: world, style: styleKey, n: casualN }) : fill(T.FILES.world, { card: key, world: world, style: styleKey });
  }

  /* 기록 내보내기 — 그림 저장소 records/<카드>/<세계>.<화풍>-ui.json 에 둔다(화풍을 늘 붙인다 — 기본 화풍이 바뀌어도 이름이 안 헷갈리게, 2026-10-31) */
  function record(D, S, key, world, opts) {
    opts = opts || {};
    var styleKey = opts.style || (S && S['default']), c = card(D, key, opts);
    var rec = { atelier: 'element', card: key, tier: c ? c.tier : '', world: world, style: styleKey, styleVersion: styleVersion(S, styleKey),
      notes: opts.notes || {}, look: normLook(opts.look), design: c ? lookOf(c, world) : null, shot: normShot(D, key, world, opts.shot), file: fileName(key, world, styleKey), prompt: build(D, S, key, world, opts), date: new Date().toISOString().slice(0, 10) };
    if (c && variantOf(c, world) === 2) rec.variant = 2;
    var dk = c ? detailKeys(c, world) : []; if (dk.length) rec.outfit_detail = dk;
    var ck = c ? chestOf(c, world) : ''; if (ck && ck !== 'cleavage') rec.chest = ck;   /* 가슴 재단(2026-12-09) — 기본(cleavage)이면 안 적는다 */   /* 의상 디테일(2026-11-29) — 없으면 안 적는다(옛 기록 꼴 그대로) */   /* 우리 2안으로 지은 기록(2026-11-29) — 1안 기록은 그대로 */
    return rec;
  }

  /* ══ 일상컷(트리 버전2) ══ game-atelier 의 buildCasualV2·casualDetailsV2 에서 왔다(2026-10-30, docs/CASUAL_TREE_V2.md 5절).
     표 둘(opts.tree = data/casual-tree.json, opts.tree2 = data/casual-tree-v2.json)과 공용 모듈 lib/casual-tree.js·casual-tree-v2.js 가 있어야 한다.
     장면(scene)은 생성기가 만든 버전2 장면 하나 — treeV 2 · era · place · weather · ofam · item · outfit(글) · ofeat · posture · support · frame · body · head ·
     camera · right · left · use · kind · legs · gaze · expr · axes · aspect · scene(장소·상황 글) · custom(추가 연출) · unlocked · preset.
     참고 그림은 그 카드의 세계 그림 하나(opts.world — fantasy · steampunk · mecha) — 그 사람이 일상에 나온 한 장이라 INPUT·CHARACTER 가 「첨부 그림의 그 여자」 를 말하고
     화풍은 그 세계 그림의 화풍을 따른다(사용자 2026-10-30). 시대 열쇠는 표에서 읽고 여기 박지 않는다(now · site · nation · fantasy). */
  var SCENE_V2 = ['treeV', 'ostyle', 'era', 'place', 'ofam', 'item', 'posture', 'support', 'frame', 'body', 'head', 'camera', 'right', 'left', 'use', 'kind', 'legs', 'gaze', 'turn',
    'weather', 'time', 'moment', 'event', 'evkind', 'hair', 'own', 'placeText', 'ownProp', 'light', 'spot', 'depth', 'view', 'color', 'shade', 'denier', 'situ', 'ofree', 'sfree', 'gfree', 'gsitu', 'recent', 'often', 'cosplay', 'expr', 'preset', 'prop', 'outfit', 'ofeat', 'scene', 'custom', 'axes', 'aspect', 'unlocked', 'unlockedAuto', 'temper', 'reaction', 'poseBy', 'eventPose', 'wcol', 'wdet', 'vary', 'varyLoose', 'staging', 'placeParts'];   /* placeParts — 장소 세부 조각(2026-12-17 5단계, 계획기 partize 가 적는다 — { core, layout, details } 글 그대로, Place 줄이 이 글을 잇는다) */   /* staging — 방향형 컷(2026-12-17 4단계, 계획기 stagize 가 적는다 — 지시문이 손 · 다리 · 받침 줄 대신 MOMENT · STAGING) */   /* vary · varyLoose — 새 묶음 판(2026-12-17 일상컷 반복 줄이기, 계획기가 적는다 — 묶음 규칙 · 보조 축 · 쓴 횟수가 이 칸을 본다. 지시문 글은 안 바뀐다) */ /* wcol · wdet — 세계컷 색 · 디테일(2026-12-11, 계획기 worldize) · time·hair 는 원소 몫(2026-10-30) · cosplay — 게임 코스프레 컷(2026-11-15) · shade — 옷 색 묶음 안 구체 색 하나(2026-11-16) · event · evkind — 사건(2026-11-29) · temper · reaction — 기질(2026-12-03, 계획기 temperCuts 가 적는다 — 트리 칸이 아니라 잠그거나 견주지 않는다) */
  /* 사건(2026-11-29 — 계획 컷의 event, 표 data/casual-tree-v2.json events · 틀 사건 「<틀>.<소품>」 — 풀이는 공용 모듈 eventRowOf). 자유 설계 칸엔 없다(그 칸은 evkind) */
  function eventRow(t, sc) {
    if (!sc || !sc.event || sc.sfree) return null;
    var C = root.AtelierCasualTreeV2;
    return (C && C.eventRowOf ? C.eventRowOf(t, sc.event) : ((t.v2 && t.v2.events) || []).filter(function (x) { return x.key === sc.event; })[0]) || null;
  }
  function sceneV2(st) { var o = {}; SCENE_V2.forEach(function (k) { if (st && st[k] !== undefined) o[k] = st[k]; }); return o; }
  function quoted(v) { return trim(v).replace(/"/g, "'"); }

  /* 버전2 표정 — 표정 문장 속 시선 말을 뗀다(시선은 GAZE 줄 하나가 정한다) */
  var EXPR_GAZE = [[/,?\s*gaze slightly to the side/, ''], [/\bdirect (\w+) gaze\b/, '$1 eyes'], [/\bhard forward gaze\b/, 'hard eyes'],
    [/\bsoft distant gaze past the camera\b/, 'soft distant eyes'], [/\bsoft distant eyes looking just beside the camera at her own eye level\b/, 'soft distant eyes'], [/\bgaze softened and directed slightly upward or away\b/, 'softened eyes'],
    [/\bgaze direct and unwarm\b/, 'eyes unwarm'], [/ fixed on one point/, ''], [/ looking away/, ''], [/,?\s*eyes off camera/, ''], [/\bgaze angled down and away,\s*/, '']];
  function exprNoGaze(text) { return EXPR_GAZE.reduce(function (t, r) { return t.replace(r[0], r[1]); }, String(text || '')); }

  /* 트리가 보는 「카드」 — 손에 드는 그 원소의 물건 하나(설계표 hold.en, 주민은 object.en — 사용자 2026-10-30 「일상컷에서 손에 드는 소품까지」). 출시 연도 칸은 없다 */
  function holdOf(c) { return c.citizen ? trim((c.citizen.object || {}).en) : trim(((c.family && c.family.hold) || c.nation.hold || {}).en); }
  /* tree2 · world 를 주면 땅(표 lands_of — 나라의 갈래) · 세계도 — 그 땅의 현장 · 그 세계에만 있는 자리를 트리가 거른다(2026-11-13) */
  function casualCard(c, tree2, world) { var h = holdOf(c); return { key: c.key, signature: h ? [h] : [], signature_hold: h ? [0] : [], land: tree2 ? (tree2.lands_of || {})[(c.element || {}).category] || '' : '', world: world || '' }; }
  /* 설계표 → 틀 채우기 값 */
  function casualVars(c) {
    var n = c.nation, e = c.element;
    return { nation_en: e.en, nation_ko: e.ko, symbol: e.symbol, number: e.number, family_en: c.family ? c.family.en : '', object: c.citizen ? trim((c.citizen.object || {}).en) : '',
      traits: trim((n.traits || {}).en), palette: trim((n.palette || {}).en), hold: holdOf(c) };
  }
  /* 시대 줄 — 표의 시대 열쇠로 틀을 고른다. 나라 안(nation)은 참고 그림의 세계(world) 글 — 나라(가문이 덮어쓰면 그것)의 것(2026-10-30: 전에는 늘 판타지였다). 쓰임의 현장(site)은 설계표에 현장 글이 있으면 그것 */
  function casualEraLine(c, eraRow, m, world) {
    var CL = T.CASUAL, n = c.nation, key = eraRow.key, tpl = CL.era[key];
    if (!tpl) return fill(CL.eraOther, { en: trim(eraRow.en) || key });
    var fw = ((c.family && c.family.worlds) || {})[world || 'fantasy'] || (n.worlds || {})[world || 'fantasy'] || {};
    var site = ((n.casual || {}).site || (n.worlds || {}).site || {}).en;
    return fill(tpl, Object.assign({}, m, { world: trim(fw.en) || 'its own recognisable places', site: trim(site) ? ' — ' + trim(site) : '' }));
  }

  /* 자유 설계 칸(2026-11-11 — sfree: 옷 자유 칸 ofree · 갈래 자유 칸 gfree) — 장면 줄 대신 T.FREE_DESIGN 덩어리. 최근 장면(recent)은 계획기가 장면에 적어 둔 것,
     갈래 자유 칸은 필수 갈래(gfree — 트리 표의 영어 이름)와 상황(gsitu — 상황 표 글 그대로) 두 줄을 Outfit 줄 바로 위에 */
  /* 자주 쓴 것 줄(2026-12-03) — 열쇠를 표 이름으로(표에 없는 열쇠는 버린다), 스물다섯 낱말이 넘으면 뒤 것부터 뺀다. 없으면 빈 글 */
  function oftenLine(F, keys) {
    var M = F.often && F.oftenMotifs || [], names = [].concat(keys || []).map(function (k) { var m = M.filter(function (x) { return x.key === k; })[0]; return m && m.en; }).filter(Boolean);
    while (names.length) { var l = fill(F.often, { often: names.join(', ') }); if (l.split(/\s+/).length <= 25) return l; names.pop(); }
    return '';
  }
  function freeDesignLines(sc, t, m) {
    var F = T.FREE_DESIGN, C = root.AtelierCasualTreeV2, recent = (sc.recent || []).map(trim).filter(Boolean);
    var out = [F.head, fill(F.recent, { recent: recent.join('; ') || F.recentNone })], often = oftenLine(F, sc.often);
    if (often) out.push(often);   /* 이 공방에서 요즘 자주 쓴 소품 · 놀이(2026-12-03 — 계획의 often, 표 F.oftenMotifs) */
    out = out.concat(F.lines);
    var kd = sc.evkind && F.event ? ((t.v2 && t.v2.event_kinds) || []).filter(function (r) { return r.key === sc.evkind; })[0] : null;   /* 사건 종류(2026-11-29 — 계획의 evkind, 표 event_kinds) */
    if (kd) out.push(fill(F.event, { kind: kd.en }));
    if (kd && F.eventDistance) out.push(F.eventDistance);   /* 사건의 거리(2026-11-30 — 가까이도 · 넓게도, 묶음의 다른 사건 컷과 엇갈리게) */
    var TM = root.AtelierTemper, pair = TM && m && m.temper_id ? TM.pairFor(sc, m.temper_id) : '';   /* 기질 쌍(2026-12-03, lib/temper.js pairFor — 장면의 기질이 지금 카드 기질과 맞을 때만) — 얼굴만이 아니라 몸 동작 하나로 */
    if (pair) out.push(pair);
    if (sc.gfree) {
      var fam = C.family(t, sc.gfree), si = byKey(T.CASUAL.situations, sc.gsitu);
      out.push(fill(F.family, { family: (F.familyNames || {})[sc.gfree] || trim(fam && fam.en) || sc.gfree }));
      if (sc.gsitu === 'free' && F.situFree) out.push(F.situFree); else if (si) out.push(fill(F.situ, { situ: si.en }));   /* 상황은 열기(gsitu 'free', 2026-11-11) — 옛 기록의 표 상황은 표 글 그대로 */
    }
    var tm = byKey(T.CASUAL.times, sc.time); if (tm) out.push('Time of day (fixed): ' + tm.en + ' — set your scene at this time.');   /* 시간대(2026-11-18 사용자 B) — 자유 설계 칸도 계획기가 고른 시간대를 준다(비면 늘 따뜻한 밤 실내로 그렸다) */
    out.push(sc.gfree ? F.outfit : F.outfitFree);
    return out;
  }
  /* 게임 코스프레 컷(2026-11-15) — 의상 계열에 cosplay: true(트리 game_cosplay). 장면 칸 cosplay = { game, character, cut, round, used?, again? }(계획기 tools/casual-plan.cjs pickCosplay).
     Outfit 줄은 목록(data/game-cosplay.json — opts.cosplay 로 받는다)의 글: 주인공 하나 게임은 fixed, 등장인물 많은 게임은 계획기가 정한 1회차(round 1 · 캐릭터 찬 것)면 assigned
     (2026-11-16 — 등장인물 많은 게임도 계획기가 캐릭터를 정한다), 2회차(round 2)면 again, 캐릭터가 빈 옛 계획 칸이면 pick(맨 앞 「…」 — 그리는 쪽이 채운다, {used} 는 그 게임에서 이미 쓴 캐릭터 —
     새 계획엔 없고 아직 안 그린 옛 계획을 위해 남긴다). 재단은 트리 옷(gc_<재단>)의 cut, 없으면 cosplay.cut. 게임이 없거나 목록이 없으면 트리 옷 글 */
  function isCosplay(t, sc) { var C = root.AtelierCasualTreeV2, f = C && sc && C.family(t, sc.ofam); return !!(f && f.cosplay); }
  /* 애니 · 만화 코스프레(2026-12-01 — 게임 / 애니 · 만화 번갈아, 사용자 「A안으로 해줘」): 작품은 data/anime-cosplay.json(opts.cosplay.anime — 계획기 · 생성기가 붙인다), 꼴은 게임 목록과 같다.
     cosInfo — 그 칸의 목록(게임 · 작품) · 게임 줄 · 캐릭터 줄 · 수위 낮춤(modest) · 출처. 열쇠는 두 목록이 안 겹친다 */
  function cosInfo(data, cos) {
    cos = cos || {};
    var A = data && data.anime, g = data && byKey(data.games, cos.game), list = data, src = 'game';
    if (!g && A) { g = byKey(A.games, cos.game); list = A; src = 'anime'; }
    var nm = trim(cos.character).toLowerCase().replace(/\s+/g, ' ');
    var ch = g && g.many && nm ? (g.characters || []).filter(function (c) { return [c.name].concat(c.aka || []).some(function (a) { return trim(a).toLowerCase().replace(/\s+/g, ' ') === nm; }); })[0] || null : null;
    return { g: g || null, list: list || null, ch: ch, modest: !!(ch && ch.modest), source: src, name: g ? (g.many ? trim(cos.character) : g.character) : trim(cos.character) };
  }
  function cosplayText(data, cos, itemRow) {
    cos = cos || {};
    var I = cosInfo(data, cos), g = I.g, L = I.list || data || {}, cut = data && byKey(data.cuts, (itemRow && itemRow.cut) || cos.cut), X = L.text || (data && data.text) || {};   /* 재단은 트리 옷이 먼저(생성기에서 옷을 바꾸면 그것) */
    if (!g || !cut) return itemRow ? trim(itemRow.en) : '';
    var chosen = cos.outfit && (!itemRow || cos.outfit.key === itemRow.key) ? cos.outfit : itemRow && itemRow.outfit;
    if (chosen && g.many && !trim(cos.character)) return fill(X.pick, { game: g.en, used: (cos.used || []).join(', ') || X.none, cut: 'cut as ' + chosen.en });
    if (chosen) return fill(X.variant, { character: g.many ? trim(cos.character) : g.character, game: g.en, outfit: chosen.en });
    /* 재단 글 — 수위 낮춤 캐릭터는 en, 성인 캐릭터는 en_adult 가 있으면 그것(덮는 재단의 성인 판 — 2026-12-01 사용자 「성인케릭터는 덮는재단 의상쪽의 수위를 기존 성인케릭 재단정도로 높여서도 나오게 해줘」) */
    var cen = !I.modest && cut.en_adult ? cut.en_adult : cut.en;
    if (!g.many) return fill(X.fixed, { character: g.character, game: g.en, outfit: g.outfit, cut: cen });
    if (trim(cos.character) && I.modest && X.modest) return fill(X.modest, { character: trim(cos.character), game: g.en, cut: cen, modest: L.modest_text || '' });   /* 수위 낮춤 — text.modest + modest_text */
    if (trim(cos.character)) return fill(cos.round === 2 || !X.assigned ? X.again : X.assigned, { character: trim(cos.character), game: g.en, cut: cen });
    return fill(X.pick, { game: g.en, used: (cos.used || []).map(trim).filter(Boolean).join(', ') || X.none, cut: cen });
  }
  /* 상징 소품 줄(2026-12-01 사용자 「그래 그렇게 해줘」 — 마이 · 블루 메리가 못 알아볼 만큼 바뀌었다): 어떤 재단이든 그 캐릭터의 가장 알아볼 만한 물건 · 디테일 하나를 보이게. 코스프레 컷마다 Outfit 줄 바로 뒤 */
  function cosSignature(data, cos) { var S = (T.CASUAL.cosplay || {}).signature, I = cosInfo(data, cos); return S ? fill(S, { character: I.name || 'the character' }) : ''; }
  /* 코스프레 컷의 고정 줄(짧은 꼴 Costume · 긴 꼴 OUTPUT · WARDROBE · CHARACTER 끝) — 작품이면 「game character」 를 「anime or manga character」 로, 수위 낮춤이면 「glamorous adult outfit」 을 덮인 옷으로 */
  function cosLine(line, data, cos) {
    var I = cosInfo(data, cos), l = String(line || '');
    if (I.source === 'anime') l = l.replace(/game character/g, 'anime or manga character');
    if (I.modest) l = l.replace(/rebuilt as a glamorous adult outfit/g, 'rebuilt as a modest, faithful costume');
    return l;
  }
  /* 수위 낮춤 코스프레 컷(2026-12-01) — 노출 보통(moderate) · 상황 노출 없음(놀이터 kidsScene 과 같은 꼴) */
  function cosModestScene(t, sc, data) { return isCosplay(t, sc) && cosInfo(data, sc.cosplay).modest ? Object.assign({}, sc, { axes: Object.assign({}, sc.axes || {}, { skin_exposure: 'moderate' }), situ: '' }) : sc; }
  /* 버전2 장면 → SCENE 줄들. 손·소품·받침의 관계는 PROP 한 줄에서만, 오른손·왼손은 인물 본인 기준 */
  /* 나라 안 장소의 그 세계 글(트리 장소 worlds.<세계>.en — 2026-11-24 탈 것: 하늘배 · 비행선 · 스카이 요트). 없으면 장소 글 그대로 — 삼국지 공방 placeEn 과 같다 */
  function placeEn(p, world) { var w = p && p.worlds && world && p.worlds[world]; return w && w.en ? w.en : (p ? p.en : ''); }
  /* 장소 세부 조각(2026-12-17 일상컷 반복 줄이기 5단계 — 신수 공방에서 옮김, 사용자 「같은 옵션이 배정되더라도 장면이 다르게 구성되도록 생성룰을 개선」 → 「원소공방에도 5단계까지 적용해줘」):
     같은 장소가 뽑혀도 Place 줄이 늘 같은 한 문장이던 것을 필수(core) · 공간 구조(layout — 하나) · 선택 요소(details — 둘이나 셋)로. 표는 data/casual-variety.json place_parts(계획기만 읽는다) —
     계획기 partize 가 고른 조각을 장면 칸 placeParts 에 글 그대로 남기고, 여기서는 그 글을 「core, layout — d1, d2 and d3」 로 잇기만 한다(마침표 없이 — 원소 Place 줄 꼴). 칸이 없는 옛 컷은 지금 문장 그대로 */
  function partsText(pp) {
    pp = pp || {};
    var d = [].concat(pp.details || []).map(trim).filter(Boolean), list = d.length > 1 ? d.slice(0, -1).join(', ') + ' and ' + d[d.length - 1] : d.join('');
    return trim(pp.core) + (trim(pp.layout) ? ', ' + trim(pp.layout) : '') + (list ? ' — ' + list : '');
  }
  /* 놀이터(장소 특징 k_kids, 2026-11-25 사용자 — 아이들이 배경에 나올 수 있다): 노출은 적게 · 상황 노출 · 드러내기 없음, 장면 줄 Place 뒤에 배경 아이들 · 덮인 옷 두 줄(표 kids_place) */
  /* 2026-12-03(삼국 유선 일상7 — 놀이터에 누운 비치는 레오타드 곁 배경에 아이들): 놀이터엔 배경 사람을 두지 않는다(표 kids_place.people). 아이들 자리인 캐릭터만의 컷 장소 글
     (유치원 · 어린이집 · 보육실 · 장난감 가게 · 어린이 …)도 빈 곳으로. 아이가 나오는 사건(표 events kids)은 놀이터처럼 덮인 옷 · 노출 적게, 배경 사람 줄은 빼고 덮인 옷 줄만 */
  var KIDS_TEXT = /\b(kindergarten|daycare|day-care|nursery room|playground|toy (?:shop|store)|children's|school ?yard|kids'? (?:zone|corner|room|club|area))\b/i;
  function kidsPlace(t, sc) { var C = root.AtelierCasualTreeV2; return !!(sc && C && sc.place && C.placeHas(t, sc.place).indexOf('k_kids') >= 0); }
  function kidsEvent(t, sc) { var C = root.AtelierCasualTreeV2, r = sc && sc.event && !sc.sfree && C && C.eventRowOf ? C.eventRowOf(t, sc.event) : null; return !!(r && r.kids); }
  function kidsAt(t, sc) { return kidsPlace(t, sc) || kidsEvent(t, sc); }
  function kidsScene(t, sc) { return kidsAt(t, sc) ? Object.assign({}, sc, { axes: Object.assign({}, sc.axes || {}, { skin_exposure: 'low' }), situ: '', ofreeSitu: '', expose: '', denier: '' }) : sc; }   /* 비치는 데니어도 뺀다 — Coverage 줄(sheer 없음)과 부딪혔다(2026-12-03) */
  function kidsLines(t, sc) { var K = (t.v2 && t.v2.kids_place) || {}, ev = kidsEvent(t, sc), own = !!(sc && sc.placeText && KIDS_TEXT.test(sc.placeText)); return ev ? [K.cover].filter(Boolean) : kidsPlace(t, sc) ? [K.people, K.cover].filter(Boolean) : own ? [K.people_own || K.people].filter(Boolean) : []; }
  /* 방향형 컷의 순간 글(2026-12-17 일상컷 반복 줄이기 4단계 — 신수 공방에서 옮김) — 추천의 손 값 가운데 뜻이 있는 것(표 T.CASUAL.stagingNoMoment 말고)을 어느 손인지 말하지 않는 글로.
     한 손 글은 「her own {side} 손 …」 → 「one 손 …」(둘째는 「her other 손 …」), 두 손 값(both)은 글 그대로, 좌우가 박힌 두 손 값은 표 stagingMomentEn. 소품(prop)은 PROP 줄 몫.
     skip — 기질 반응(REACTION)이 맡은 손(dropSides 의 drop — 그 손은 반응 글이 정한다) */
  var ONE_PART = { fingertips: ['the fingertips of one hand', 'the fingertips of her other hand'], fingertip: ['one fingertip', 'a fingertip of her other hand'], 'index finger': ['one index finger', 'the index finger of her other hand'],
    finger: ['one finger', 'a finger of her other hand'], thumb: ['one thumb', 'the thumb of her other hand'], 'thumb and index finger': ['the thumb and index finger of one hand', 'the thumb and index finger of her other hand'] };
  function oneHand(en, second) {
    var x = /^her own \{side\} (thumb and index finger|index finger|fingertips|fingertip|finger|thumb|hand|arm|palm|forearm|elbow|wrist)\b/.exec(en);
    if (!x) return String(en).replace(/\s*\{side\}\s*/g, ' ');
    return (ONE_PART[x[1]] ? ONE_PART[x[1]][second ? 1 : 0] : (second ? 'her other ' : 'one ') + x[1]) + en.slice(x[0].length);
  }
  function stagingMoment(t, sc, skip) {
    var C = root.AtelierCasualTreeV2, CL = T.CASUAL, no = CL.stagingNoMoment || [], over = CL.stagingMomentEn || {}, out = [], sides = [];
    if (sc.right && sc.right === sc.left) { if ((skip || []).length < 2) sides.push(sc.right); }
    else ['right', 'left'].forEach(function (s) { if ((skip || []).indexOf(s) < 0) sides.push(sc[s]); });
    sides.forEach(function (k) {
      if (!k || k === 'prop' || no.indexOf(k) >= 0) return;
      var h = C.hand(t, k); if (!h) return;
      out.push(over[k] || (h.both ? h.en : oneHand(h.en, out.length > 0)));
    });
    return out;
  }
  function casualDetailsV2(sc, t, m, ex) {
    if (sc.sfree && T.FREE_DESIGN) return freeDesignLines(sc, t, m);
    var C = root.AtelierCasualTreeV2, CL = T.CASUAL, out = [], f = C.frame(t, sc.frame);
    var p = C.place(t, sc.place), fam = C.family(t, sc.ofam), it = C.item(t, sc.ofam, sc.item);
    var po = C.posture(t, sc.posture), su = C.support(t, sc.support), u = C.use(t, sc.use), pr = u && C.prop(t, u.prop);
    var by = function (list, k) { return (list || []).filter(function (r) { return r.key === k; })[0]; };
    var body = by(t.v2.body, sc.body), head = by(t.v2.head, sc.head), cam = by(t.v2.camera, sc.camera);
    var bl = C.backLook(t, sc);   /* 뒷모습 돌아보기 — 돌아보는 어깨 · 손의 화면 쪽 · 얼굴 손의 팔(lib/casual-tree-v2.js) */
    var gaze = by(t.v2.gaze, sc.gaze || (u && u.gaze) || '');
    /* 세계 안 시대의 「그 세계의 자리」 장소는 WORLD 줄이 정한다 */
    /* 캐릭터만의 컷(own)은 그 컷의 장소 글(placeText) — 받침 · 장소 종류만 트리 장소(base)에서 빌린다(2026-11-13) */
    if (trim(sc.placeText)) out.push('Place: ' + trim(sc.placeText)); else if (p && !p.world_place && sc.placeParts && trim(sc.placeParts.core)) out.push('Place: ' + partsText(sc.placeParts)); else if (p) out.push('Place: ' + (p.world_place ? CL.worldPlace : placeEn(p, m && m.world_key)));   /* placeParts — 장소 세부 조각(2026-12-17 5단계) */
    kidsLines(t, sc).forEach(function (l) { out.push(l); });
    var ev = eventRow(t, sc), EV = CL.event || {};   /* 사건 컷(2026-11-29): 몸 쪽 줄(자세 · 받침 · 손 · 소품 · 다리 · 시선) 대신 EVENT · ACTION · 사건 시선 */
    /* 기질 반응(2026-12-03, lib/temper.js · data/temper.json — 네 공방 같은 사본) — 계획의 reaction(행 id)을 표에서 다시 지어, 그 행이 대신하는 손 · 시선 · 표정 줄을 빼고 REACTION 한 줄.
       지금 카드 기질(data/temper-cast.json — m.temper_id 는 카드 열쇠)과 맞을 때만 — 없으면 지시문 그대로. 사건 글의 기질 말(「with a squeak」 · 「in surprise」 …)은 뺀다 */
    var TM = root.AtelierTemper, RX = TM && m && m.temper_id ? TM.forScene(sc, m.temper_id) : null, RD = RX ? TM.dropSides(RX, sc, !!ev, t.v2) : null, rAt = -1;
    if (ev) out.push(fill(EV.line, { event: RX ? TM.stripEvent(ev.en, RX) : ev.en }));
    var wt = (t.v2.weather || []).filter(function (r) { return r.key === sc.weather; })[0];
    if (wt) out.push('Weather / season: ' + wt.en + '.');
    var tm = byKey(CL.times, sc.time), lk = tm ? C.extras(t, sc).look : ''; if (tm) out.push('Time of day: ' + tm.en + (lk ? '; ' + lk : '') + '.');   /* 빛 모습(2026-11-18 G — 표 ambience.looks) */
    var hr = byKey(CL.hairs, sc.hair); if (hr) out.push('Hair: ' + hr.en + '.');
    var X = C.extras(t, sc);   /* 빛의 방향 · 화면 안 자리 · 옆모습의 가까운 팔 · 실내 여부(lib/casual-tree-v2.js extras, 2026-11-13) */
    if (X.light) out.push('Light direction: ' + X.light + '.');
    if (X.moment && !ev) out.push('Small moment: ' + X.moment + '.');   /* 순간(2026-11-18 D — 표 moments) */
    var specs = (sc.ofeat || []).indexOf('glasses') >= 0 ? CL.glasses : '';
    /* 옷 색 · 데니어 · 상황 노출(2026-11-09 삼국지 공방에서) — 맞는 옷에만 Outfit 줄 끝에 */
    /* 게임 코스프레 컷은 목록 글 — 옷 색 · 데니어 · 상황은 얹지 않는다(2026-11-15) */
    var cos = fam && fam.cosplay, oen = (cos && !trim(sc.outfit) ? cosplayText((m || {}).cosplay, sc.cosplay, it) : '') || trim(sc.outfit) || (it && it.en) || (fam && fam.en) || '';
    var wc = worldCutOf(t, sc, oen), col = cos || colorFixed(oen) || wc.col ? null : m && m.shade !== undefined ? m.shade : byKey(CL.colors, sc.color);   /* 옷 색은 묶음 안 shade 하나(buildCasual 이 m.shade 로 — 2026-11-16) · 세계컷 색 컷은 옷 색 줄 없이(2026-12-11) */
    var dn = !cos && denierFits(oen) ? byKey(CL.deniers, sc.denier) : null, si = (!cos || !cosInfo((m || {}).cosplay, sc.cosplay).modest) && situFits(sc.situ, oen) ? byKey(CL.situations, sc.situ) : null;   /* 성인 캐릭터 코스프레 컷은 상황을 받는다(2026-12-01) */
    if (sc.ofree && T.OUTFIT_FREE) out.push(T.OUTFIT_FREE + specs + '.');   /* 옷 자유 컷(2026-11-09) — GPT · Claude 가 노출 의상을 짓는다 */
    /* 여러 색 묶음(2026-12-07 — 투톤 · 톤온톤 · 포인트 · 컬러 블록)은 제 line, 없으면 colorLine(옛 묶음 글 그대로) */
    else if (oen) out.push('Outfit: ' + fitO(t, sc, oen) + (col ? fill((byKey(CL.colors, sc.color) || {}).line || CL.colorLine, { color: col.en + patWith(C, t, sc, col.en) }) : '') + (dn ? fill(CL.denierLine, dn) : '') + (C.styleText && C.styleText(t, sc) ? '; ' + C.styleText(t, sc) : '') + (si ? fill(CL.situLine, { en: (X.indoor && si.enIn) || si.en }) : '') + specs);   /* 옷 꾸밈(scene.ostyle, 2026-11-23 — 공용 모듈 styleText) */
    if (cos && oen && !sc.ofree) { var sig = cosSignature((m || {}).cosplay, sc.cosplay); if (sig) out.push(sig + (root.AtelierCasualTreeV2 && root.AtelierCasualTreeV2.farSignTail ? root.AtelierCasualTreeV2.farSignTail(t, sc) : '')); }   /* 뒤쪽 몸은 뒤에서 보이는 상징만(2026-12-15) */   /* 상징 소품 줄(2026-12-01) */
    worldCutLines(wc, m).forEach(function (l) { out.push(l); });   /* 세계컷 색 · 디테일(2026-12-11) — Outfit 줄 바로 뒤 */
    if (ev) { var act = EV.actionClose && T.CLOSE_FRAMES.indexOf(trim(sc.frame)) >= 0 ? EV.actionClose : EV.action; out.push(RX && RX.replaces.indexOf('expr') >= 0 && TM.stripAction ? TM.stripAction(act) : act);   /* 반응이 표정을 맡으면 「Her face shows …」 는 뺀다(기질 2판) */   /* 가까운 사건 컷(2026-11-30 거리 섞기)은 다리 · 몸무게 말 없이 프레이밍 안의 얼굴 · 손 · 어깨로 */
      if (RX) rAt = out.length; else out.push(EV.gaze); }   /* 기질 반응이 사건 시선 줄 자리에 */
    /* 방향형 컷(sc.staging 'free', 2026-12-17 4단계) — 두 손 · 다리 · 받침 세부 줄 대신 MOMENT(손동작이 뜻인 추천 — 어느 손인지 말하지 않는다) · STAGING 한 줄.
       소품은 「무엇을 든다」 만(어느 손 · 「그것만 든다」 없음 — 사용자 「시키지 않은 소품 방지는 빼줘봐」). 사건 컷은 늘 고정형(ACTION 줄). 기질 반응은 어느 손인지 말하지 않고(one hand · her other hand) 팔 줄 없이 */
    var stg = sc.staging === 'free' && !ev && CL.staging;
    if (po && !ev) out.push('POSTURE: ' + po.en + '.');
    if (su && su.en && !ev && !stg) out.push('SUPPORT: ' + su.en + '.');
    /* 몸이 옆모습이면 얼굴도 옆모습, 뒤 3/4 도 몸 표의 turned_face 를 붙인다 — 머리가 몸을 따를 때만. 카메라를 보면 눈만 */
    /* 바로 위 카메라(camera no_body)엔 몸 방향 글을 뺀다 — 엎드린 몸에 「body facing the camera」 가 붙어 몸이 뒤집혔다(2026-11-26) */
    var bodyText = body && !(cam && cam.no_body && !body.far) && body.en + (body.profile_face && head && head.key === 'with_body' ? (gaze && gaze.key === 'camera' ? ', her face in profile too — only her eyes turn toward the camera' : ', her face in profile too, not turned toward the camera') : '')
      + (body.turned_face && head && head.key === 'with_body' ? ', ' + body.turned_face : '')
      + (X.side ? ', ' + X.side.body : '');
    var TT = C.turnText ? C.turnText(t, sc) : null;   /* 고개 · 몸 좌우(scene.turn, 2026-11-20 — 공용 모듈 turnText) */
    if (ev) { var lockText = C.backLock ? C.backLock(t, sc) : '';   /* 사건 컷 — 프레이밍 · 카메라 · 화면 자리만(몸 방향 · 고개 · 뒤쪽 몸 줄 없음), 환경 컷은 인물이 삼분의 일까지 */
      out.push('COMPOSITION: ' + [(f && f.en) || sc.frame, cam && cam.en].concat(X.comp.filter(function (x) { return x !== lockText; }), sc.frame === 'environmental' ? [EV.wide] : []).filter(Boolean).join('; ') + '.'); }
    else out.push('COMPOSITION: ' + [(f && f.en) || sc.frame, (TT && TT.body) || bodyText, TT ? TT.head : head && head.key !== 'with_body' && (bl ? bl.head : head.en), cam && cam.en].concat(X.comp, TT ? [TT.lock] : []).filter(Boolean).join('; ') + '.');
    var lens = C.lens(t, sc.frame);
    if (lens) out.push('Lens / perspective: ' + ((T.LENS_GUIDES[lens] || [])[1] || lens));
    var r = C.hand(t, sc.right), both = r && r.both && sc.right === sc.left;
    var mo = stg ? stagingMoment(t, sc, RD ? RD.drop : []) : [];
    if (mo.length) out.push('MOMENT: ' + mo.join('; ') + '.');
    if (ev || stg) { /* 사건 컷 — 손 · 소품 · 다리 · 시선은 사건이 정한다 · 방향형 컷 — 손 · 다리는 STAGING 줄이 모델에 맡긴다 */ }
    else if (both) out.push('BOTH HANDS: ' + r.en + '.');
    else ['right', 'left'].forEach(function (side) {
      var k = sc[side], h = C.hand(t, k), text;
      if (k === 'prop') text = fill(CL.handBusy, { side: side });
      else if (h) text = h.en.replace('{side}', side) + (h.elbow && sc.frame !== 'face_close' ? ', her elbow ' + h.elbow : '');
      if (text && RD && RD.drop.indexOf(side) >= 0) { if (rAt < 0) rAt = out.length; return; }   /* 기질 반응이 이 손을 맡는다 */
      if (text) out.push(side.toUpperCase() + ' HAND: ' + text + X.where(side) + '.');
    });
    if (bl && bl.arm && !both && !ev && !stg) out.push(bl.arm);
    if (u && pr && !ev) {
      var thing = pr.signature ? (trim(sc.ownProp) || fill(CL.signatureProp, m)) : pr.en,   /* 캐릭터만의 컷은 그 직업의 도구(ownProp) */ action = (root.AtelierCasualTreeV2 && root.AtelierCasualTreeV2.propAction ? root.AtelierCasualTreeV2.propAction(u.en, thing) : u.en.replace('{prop}', thing));   /* 꾸밈은 문장 끝으로(2026-12-15 검토 C433) */
      var side = sc.right === 'prop' ? 'right' : 'left';
      out.push('PROP: ' + (u.hands === 'both' ? fill(CL.propBoth, { action: action, right: (u.grip || {}).right, left: (u.grip || {}).left }) : fill(stg ? CL.propStage : CL.propOne, { side: side, action: action })) + '.');
    }
    if (stg) out.push(CL.staging);
    var lgt = C.legText ? C.legText(t, sc) : ((C.leg(t, sc.legs) || {}).en || '');   /* 다리 줄 — 누운 자세는 그 자세의 다리 글 · 몸 방향(공용 모듈 legText, 2026-12-03) */
    if (lgt && f && f.legs && !ev && !stg) out.push('LEGS: ' + lgt + '.');
    if (gaze && !ev && !RX) out.push('GAZE: ' + gaze.en + '.');
    /* 표정은 버전2 표(눈썹·눈꺼풀·입만), 없으면 표정 문장에서 시선 말을 뗀 것. 몸이 「뒤」 이고 고개를 안 돌리면 얼굴이 안 보여 싣지 않는다 */
    var faceHidden = !ev && body && body.face_hidden && !(head && head.look_back);
    if (trim(sc.expr) && !faceHidden && !RX) out.push('EXPRESSION: ' + ((ex || {})[sc.expr] || (t.v2.expressions || {})[sc.expr] || exprNoGaze(T.EXPRESSION_DETAIL[sc.expr] || sc.expr)) + '.');   /* 기질 반응이 있으면 표정 줄(과 그 꼬리 — refLock REF_EXPR · 사건 expr · 짧은 판 exprShort)은 반응이 맡는다 */
    if (RX) out.splice(rAt >= 0 ? rAt : out.length, 0, stg ? TM.reactionLine(Object.assign({}, RX, { en: String(RX.en || '').replace(/\{hand\}/g, mo.length ? 'her other hand' : 'one hand').replace(/\{other\}/g, 'her other hand') }), { drop: [], hand: '', other: '', close: !!(RD && RD.close) }) : TM.reactionLine(RX, RD));   /* 방향형 — 손 좌우 · 팔 줄 없이(순간 글이 한 손을 쓰면 반응은 다른 손) */   /* 처음 뺀 줄 자리(브이 손 · 빈손 · 사건 시선), 없으면 표정 자리 */
    if (trim(sc.scene)) out.push('Scene note: ' + quoted(RX && TM.stripScene ? TM.stripScene(trim(sc.scene)) : sc.scene));   /* 반응이 있으면 장면 메모의 기분 말은 뺀다(기질 2판) */
    if (trim(sc.custom)) out.push('Note: ' + quoted(sc.custom));
    T.LOCAL_AXES.forEach(function (k) {
      var v = sc.axes && sc.axes[k];
      if (!v || v === 'AUTO' || (T.ADVANCED_OPTIONS[k] || []).indexOf(v) < 0) return;
      var closeGuide = f && f.close && T.CLOSE_AXIS_GUIDES[k] && T.CLOSE_AXIS_GUIDES[k][v];
      out.push(k + ': ' + v + ' — ' + (closeGuide || T.SCENE_AXIS_GUIDES[k][v][1]));
    });
    return out;
  }

  /* 고정값 — 두 축과 화면비는 비었거나 AUTO 면 고정값(IMAGE_RULES 일상컷 고정값). 손으로 고른 값은 그대로 */
  function casualFixed(scene) {
    var F = T.CASUAL_FIXED, axes = Object.assign({}, scene.axes || {});
    Object.keys(F.axes).forEach(function (k) { if (!axes[k] || axes[k] === 'AUTO') axes[k] = F.axes[k]; });
    /* 자유 설계 칸은 늘 2:3(2026-11-23 — 화면비는 계획의 자세 · 프레이밍이 정하는데 자유 칸은 그것을 맡은 쪽이 짓는다) */
    return { axes: axes, aspect: !(scene.sfree || scene.ofree) && T.ASPECT_FRAME[trim(scene.aspect)] ? trim(scene.aspect) : F.aspect };
  }

  /* 참고 그림의 세계 — 그 카드가 사는 세계여야 한다. 아니면 '' */
  function casualWorld(D, key, world) { return worldsOf(D, key).indexOf(world) >= 0 ? world : ''; }
  function worldRow(world) { return T.WORLDS.filter(function (w) { return w.key === world; })[0] || null; }

  /* 일상컷 지시문 — opts = { world, style, tree, tree2 }. world 는 참고 그림(그 카드의 세계 그림)의 세계 — 없거나 그 카드가 안 사는 세계면 ''. 차례는 game 의 buildCasualV2 와 같다:
     INPUT → CHARACTER → DESIGN → STYLE → AGE → OUTPUT → FRAME·CROP → 시대 줄 → (SCREENS) → SCENE (chosen) → WARDROBE → ANGLE → (LOOK-BACK) → ONE MAIN FIGURE → ANATOMY → BODY → HANDS */
  /* 일상컷 — 얼굴 · 화풍은 첨부 그림에 맡긴다(2026-11-03). 화풍 문장 · 얼굴 문장을 새로 주면 GPT 세션이 첨부 그림의 얼굴을 그 말대로 다시 그렸다
     (헬륨 메카 일상 — 사용자 「일상컷 저거 너무 이상해」 → 이 세 줄로 「이제 좀 낫네」). STYLE 은 「첨부 그림 그대로」, FACE 줄을 넣고, 표정은 얼굴 안에서 살짝만 */
  var REF_STYLE = "STYLE: keep the attached image's rendering exactly — the same finish, skin rendering, line weight, colour palette, saturation and lighting quality. Do not restyle her: no more realistic, no more painterly, no more 2D than the attached image. Only the outfit, pose, expression, framing and place change.";
  var REF_FACE = "FACE: exactly the face of the attached image — the same face shape, jawline, eye shape and size, nose, lips and their proportions, and the same skin rendering. Do not add skin texture, pores, harder nose or lip modelling, or any facial definition the attached image does not have. Keep the same face proportions — the same short midface (eyes to mouth), jaw length and face length-to-width ratio; no camera angle or pose (low or high camera, chin on a hand, profile, looking back), bangs or headpiece may lengthen her face or lower face or make her jaw look heavier than in the attached image.";   /* 얼굴 길이 한 문장 — 삼국지 공방 REF_FACE 의 두 문장을 겹침 없이 줄여(일상컷 1200 낱말 상한)(2026-11-07 사용자 「원소공방에는 일상컷 근거리때 얼굴길이 줄이는게 없나?」 → 「응 적용해줘」). 구조판(mmorpg2d · semireal)은 STRUCT.casual.faceLock 이 따로 */
  var REF_EXPR = ' Show it mildly, only with her brows, eyelids and mouth corners; her face shape and features stay exactly as in the attached image.';
  function refLock(text) {
    var out = [], faced = false;
    String(text).split('\n\n').forEach(function (p) {
      if (/^STYLE: /.test(p)) { out.push(REF_STYLE); return; }
      if (/^FINAL CHECK: /.test(p)) return;
      if (/^AGE: the same adult woman as in the attached image/.test(p)) { out.push(REF_FACE); faced = true; return; }
      var rx = /^EVENT — /m.test(p) ? T.CASUAL.event.expr : REF_EXPR;   /* 사건 컷(EVENT 줄이 있는 SCENE, 2026-11-29)은 분명하게 */
      out.push(p.replace(/^EXPRESSION: .*$/m, function (l) { return l.replace(/\s+$/, '') + rx; }));
    });
    if (!faced) { var i = out.findIndex(function (p) { return /^CHARACTER: /.test(p); }); out.splice(i >= 0 ? i + 1 : 1, 0, REF_FACE); }
    return out.join('\n\n');
  }
  /* 옷 색 shade(2026-11-16) — 묶음 글의 「such as」 예시 대신 그 묶음 안 구체 색 하나. 장면 shade 가 그 묶음 것이면 그것,
     아니면(옛 계획 · 생성기에서 묶음만 고른 것) 카드 | 세계 | 번호로 늘 같은 하나 — 그 사람 머리색과 같은 갈래(hue)는 피한다(다 피하면 피하지 않는다) */
  function hairHue(c, world) {
    var hc = c ? ((lookOf(c, world) || {}).silhouette || {}).hair_color : '', text = hc ? en('hair_color', hc) : '', rows = T.CASUAL.hairHue || [];
    for (var i = 0; text && i < rows.length; i++) if (new RegExp(rows[i][1], 'i').test(text)) return rows[i][0];
    return '';
  }
  function shadesOf(color) { var g = byKey(T.CASUAL.colors, color); return (g && g.shades) || []; }
  function autoShade(color, key, world, n, avoid) {
    var all = shadesOf(color), pool = all.filter(function (s) { return (s.hues || [s.hue]).indexOf(avoid) < 0; }); if (!pool.length) pool = all;   /* 여러 색 shade(2026-12-07)는 든 갈래(hues) 어느 것이든 머리 갈래면 피한다 */
    return pool.length ? pool[hashKey(key + '|' + world + '|' + (n || 1)) % pool.length] : null;
  }
  function shadeFor(c, world, sc, n) {
    sc = sc || {}; if (!sc.color || !c) return null;
    return byKey(shadesOf(sc.color), sc.shade) || autoShade(sc.color, c.key, world, n, hairHue(c, world));
  }
  function colorFixed(en) { return !!(T.CASUAL.colorFixed && new RegExp(T.CASUAL.colorFixed, 'i').test(en || '')); }
  /* 세계컷 색 · 디테일(2026-12-11 사용자 「1,2,3 다 해줘」) — 계획 컷의 wcol · wdet(tools/casual-plan.cjs worldize). 코스프레(캐릭터 색) · 자유 설계 · 옷 자유 컷엔 없고, 세계컷 색은 색 고정 옷에도 없다.
     표시 없는 옛 장면은 그대로. 글은 표 T.CASUAL.worldCut — 세계컷 색은 m.wpal(고른 안의 팔레트 글 — buildCasual, GPT 설계면 '')이 있으면 colour, 없으면 colourFree */
  function worldCutOf(t, sc, oen) { var ok = !!sc && !sc.sfree && !sc.ofree && !isCosplay(t, sc) && !!trim(oen); return { col: ok && !!sc.wcol && !colorFixed(oen), det: ok && !!sc.wdet }; }
  function worldCutLines(wc, m) {
    var WC = T.CASUAL.worldCut || {}, pal = trim((m || {}).wpal), out = [];
    if (wc.col && WC.colour) out.push(pal ? fill(WC.colour, { palette: pal }) : WC.colourFree);
    if (wc.det && WC.detail) out.push(WC.detail);
    return out;
  }
  /* 무늬(2026-11-29 「1~5 다 해줘」 4 — 옷 꾸밈 무늬 축, 공용 모듈 patternText): 옷 색 줄에 「<색> with <무늬>」 로 엮는다(줄 수 그대로). 색 묶음이 무늬(pattern)면 없음 */
  function patWith(C, t, sc, color) { var p = C && C.patternText ? C.patternText(t, sc, sc.color || sc.ocolor) : ''; return p ? (/ with /.test(color || '') ? ' and ' : ' with ') + p : ''; }   /* 색 글에 이미 with 가 있으면(데님과 흰색) and */
  function denierFits(en) { var C = T.CASUAL; return !!(C.denierFit && new RegExp(C.denierFit, 'i').test(en || '') && !(C.denierSkip && new RegExp(C.denierSkip, 'i').test(en || ''))); }
  function situsFor(en) { return (T.CASUAL.situations || []).filter(function (s) { return new RegExp(s.fit || '.', 'i').test(en || '') && !(s.skip && new RegExp(s.skip, 'i').test(en || '')); }).map(function (s) { return s.key; }); }
  function situFits(key, en) { return situsFor(en).indexOf(key) >= 0; }
  function casualShortOn(S, styleKey) { var row = styleVer(S, styleKey) || {}; return row.casualShort === false || row.format === 'structured' ? false : !!(row.casualShort || T.CASUAL.shortAll); }
  /* 짧은 판의 화풍 단락 — 일상 글 > 세계 글, kv 판은 1절에서 머리 · 장르 고정을 뗀 앞 문장들(120낱말까지) */
  function shortStyle(S, styleKey) {
    var row = styleVer(S, styleKey) || {};
    var t = trim((row.casualKit || {}).style) || styleText(S, styleKey, 'casual') || styleText(S, styleKey, 'text') || String(row.section1 || '');
    t = String(t).replace(/^1\. RENDERING STYLE[^\n]*\n/, '').replace(/^STYLE:\s*/, '').split('GENRE LOCK')[0].replace(/\s+/g, ' ').trim();
    t = t.replace(/\s*[—-]\s*the same rendering quality as the attached image\.?/i, '.');
    var w = t.split(' ');
    var cap = +row.shortMax || 120;   /* 화풍 판이 shortMax 를 주면 그만큼(2026-12-01 anime_25d_paint — 시험한 글 그대로) */
    if (w.length > cap) { var cut = w.slice(0, cap).join(' '); t = cut.lastIndexOf('.') > 0 ? cut.slice(0, cut.lastIndexOf('.') + 1) : cut; }
    return t;
  }
  /* 짧은 일상컷 — 화풍 단락 + 계획 칸 + 꼭 필요한 줄만(T.CASUAL.short) */
  /* 일상컷 체형 줄(2026-11-15 — 삼국지와 같이). refFree — 참고 그림이 GPT 임의 설계(몸이 GPT 것)면 체형 글 없이 그림의 몸만 */
  function figureLine(c, world, long, refFree) {
    var head = long ? 'FIGURE' : 'Figure', CL = T.CASUAL;
    if (refFree) return CL.bodyKeepFree ? fill(CL.bodyKeepFree, { head: head }) : '';
    var b = ((lookOf(c, world) || {}).silhouette || {}).body, x = b ? en('body', b) : ''; return x && CL.bodyKeep ? fill(CL.bodyKeep, { head: head, body: x }) : '';
  }
  function buildCasualShort(S, opts, c, wr, t, sc, m, close, aspect) {
    var C = root.AtelierCasualTreeV2, CL = T.CASUAL, SH = CL.short, row = styleVer(S, opts.style) || {};
    var ex = SH.expose[((sc.axes || {}).skin_exposure) || 'bold'] || SH.expose.bold, ev = eventRow(t, sc);   /* 사건 컷(2026-11-29) */
    var det = casualDetailsV2(sc, t, m, row.expr).filter(function (l) { return !/^(?:overall_intensity|skin_exposure|action_level|source_influence|separates_preference):/.test(l); }).map(function (l) {
      if (/^Outfit: /.test(l)) return l.replace(/\.?\s*$/, '') + ', ' + ex + ', ' + SH.body + '.';
      if (/^EXPRESSION: /.test(l)) { var i = l.indexOf('. '); return (i > 0 ? l.slice(0, i + 1) : l) + (ev ? CL.event.exprShort : ''); }   /* 사건 컷은 분명하게(2026-11-29) */
      return l;
    });
    var who = fill((SH.who || {})[c.tier] || SH.who.root, m);
    var lines = [fill(SH.input, Object.assign({}, m, { who: who })), (SH.outputs || {})[aspect] || SH.output || '', SH.face, 'Style: ' + shortStyle(S, opts.style).replace(/her own Face line below/g, 'her own Face line') + ' ' + SH.keep];   /* 일상컷 짧은 꼴은 Face 줄이 Style 위 — 화풍 글의 「Face line below」 에서 방향을 뺀다(2026-12-15 지시문 검토, 세계컷은 그대로) */
    var wp = det.some(function (l) { return l.indexOf(CL.worldPlace) >= 0; }), era = C.era(t, sc.era);
    if (wp && era) lines.push(casualEraLine(c, era, m, wr.key));   /* 「그 세계의 자리」 장소일 때만 세계 글 */
    lines.push(det.join('\n'));
    if (close) lines.push(fill(CL.crop, { edge: T.CROP_EDGE[trim(sc.frame)] }));   /* 짧은 꼴도 CROP 줄(2026-12-15 지시문 검토 C001 · E005 — 「Framing:」 만으론 가까운 컷에 치마 · 부츠 · 등트임이 남았다) */
    /* 게임 코스프레 컷 — 머리 장식 줄 대신 코스튬 줄, 「원소가 옷의 디테일에」 줄은 뺀다(옷은 그 게임 캐릭터 것, 2026-11-15) */
    var cos = isCosplay(t, sc);
    /* 세계컷 디테일 컷(2026-12-11) — 머리 장식 줄을 「물건은 두고 무늬 하나만」 판으로(두 줄이 부딪치지 않게) */
    var wdet = (CL.worldCut || {}).detail && det.indexOf(CL.worldCut.detail) >= 0;
    if (cos && (CL.cosplay || {}).short) lines.push(cosLine(CL.cosplay.short, m.cosplay, sc.cosplay)); else if (wdet && CL.worldCut.headwear) lines.push(CL.worldCut.headwear); else if (SH.headwear) lines.push(SH.headwear);
    if (m.traits && !cos) lines.push(fill(SH.legend, m));
    lines.push(figureLine(c, wr.key, false, opts.refFree));   /* 체형 줄(2026-11-15) */
    var evEnd = ev && ev.world && creatureKind(t, sc) !== 'companion' ? fill(CL.event.endShort, { world: ev.world }) : '';   /* 사건 컷 — 주변이 같은 사건에 반응(2026-11-29) */
    lines.push(trim(row.casualLight) || SH.light, creatureEnd(t, sc, evEnd || SH.end));
    return lines.filter(Boolean).join('\n\n');
  }
  function buildCasual(D, S, key, scene, opts) {
    opts = opts || {}; scene = scene || {};
    var C = root.AtelierCasualTreeV2, C1 = root.AtelierCasualTree, CL = T.CASUAL;
    if (!C || !C1 || !opts.tree || !opts.tree2) throw new Error('Casual tree v2 needs lib/casual-tree.js, lib/casual-tree-v2.js, data/casual-tree.json and data/casual-tree-v2.json');
    var c = card(D, key, opts); if (!c) return '';
    var wr = worldRow(casualWorld(D, key, opts.world)); if (!wr) return '';
    var t = C.make(opts.tree2, opts.tree), g = casualCard(c, opts.tree2, wr.key), m = Object.assign(casualVars(c), { world_key: wr.key, world_en: wr.en.charAt(0) + wr.en.slice(1).toLowerCase(), cosplay: opts.cosplay || null, temper_id: key }), fx = casualFixed(scene);   /* cosplay — 게임 코스프레 목록(data/game-cosplay.json, 2026-11-15) */
    /* 자유 설계 칸은 장면 칸을 짜지 않는다 — 트리로 채우지(repair) 않는다(2026-11-11) */
    var sc = scene.sfree ? Object.assign(sceneV2(scene), { treeV: 2, axes: fx.axes }) : cosModestScene(t, kidsScene(t, C.repair(t, Object.assign(sceneV2(scene), { axes: fx.axes }), g)), m.cosplay), f = C.frame(t, sc.frame);
    var body = (t.v2.body || []).filter(function (r) { return r.key === sc.body; })[0] || {};
    var head = (t.v2.head || []).filter(function (r) { return r.key === sc.head; })[0] || {};
    var close = !sc.sfree && T.CLOSE_FRAMES.indexOf(trim(sc.frame)) >= 0, lines = [];
    m.shade = shadeFor(c, wr.key, sc, opts.n);   /* 옷 색 shade — opts.n 은 일상컷 번호(casualRecord · 생성기가 준다, 없으면 1) */
    /* 세계컷 색(2026-12-11) — 고른 세계컷의 팔레트 글. 안은 card(opts.variant — 기록 ours2 면 2) → 설계표 look.pick, GPT 설계(refFree)면 글 없이 첨부 그림만 */
    m.wpal = opts.refFree ? '' : paletteText(c, wr.key);
    if (casualShortOn(S, opts.style)) return buildCasualShort(S, opts, c, wr, t, sc, m, close, fx.aspect);   /* 짧은 일상컷(2026-11-09) · 화면비 — Output 줄(2026-11-23) */
    var sv = structVer(S, opts.style);
    if (sv) { var era0 = C.era(t, sc.era); return casualStructured(c, wr, sc, t, m, fx, sv, styleVer(S, opts.style).expr, [era0 ? bare(casualEraLine(c, era0, m, wr.key)) : '', C1.screens(t.v1, sc.place) ? bare(fill(CL.screens, m)) : '']); }
    /* 게임 코스프레 컷(2026-11-15) — CHARACTER 끝의 「원소는 장신구로만」 문장 · DESIGN · OUTPUT · WARDROBE 를 코스튬 줄로 */
    var cos = isCosplay(t, sc) && CL.cosplay;
    lines.push(fill(CL.input, m));
    lines.push(cos ? fill(CL.character[c.tier], m).replace(/ (?:Her element|The substance|That object) shows ONLY [\s\S]*$/, ' ' + cosLine(cos.element, m.cosplay, sc.cosplay)) : fill(CL.character[c.tier], m));
    if (m.traits && !cos) lines.push(fill(CL.design, m));
    var st = styleText(S, opts.style, 'casual') || styleText(S, opts.style, 'text'); if (st) lines.push('STYLE: ' + st);
    lines.push(CL.age);
    lines.push(cos ? cosLine(cos.output, m.cosplay, sc.cosplay) : CL.output);
    lines.push(fill(CL.frame, { frame: T.ASPECT_FRAME[fx.aspect] }));
    if (close) lines.push(fill(CL.crop, { edge: T.CROP_EDGE[trim(sc.frame)] }));
    var era = C.era(t, sc.era); if (era) lines.push(casualEraLine(c, era, m, wr.key));
    if (C1.screens(t.v1, sc.place)) lines.push(fill(CL.screens, m));
    var scl = casualDetailsV2(sc, t, m, styleVer(S, opts.style).expr), WC = CL.worldCut || {};
    lines.push('SCENE (chosen):\n' + scl.join('\n'));
    var csk = styleVer(S, opts.style).casualSkin; if (csk) lines.push(csk);   /* 삼국지에서 옮긴 판(kv_kmmo_23d · lock · 애니 광택)의 일상컷 피부 광택 줄 — 그 판만(2026-11-07) */
    lines.push(cos ? cosLine(cos.wardrobe, m.cosplay, sc.cosplay) : close ? CL.wardrobeClose : CL.wardrobe);
    if (WC.long && scl.some(function (l) { return l === WC.detail || /^World colours: /.test(l); })) lines.push(WC.long);   /* 세계컷 색 · 디테일(2026-12-11) — 위 줄들의 「옷에 팔레트 · 무늬 금지」 의 예외 한 줄 */
    lines.push(CL.angle);
    /* 등이 카메라 쪽이고 고개를 어깨 너머로 돌렸을 때만 — 눈은 GAZE 줄이 정한다 */
    var evR = eventRow(t, sc);   /* 사건 컷(2026-11-29) — 돌아보기 줄 없음, 주변이 사건에 반응(world) */
    if (body.far && head.look_back && !evR) lines.push(CL.lookBack);
    lines.push(creatureKind(t, sc) === 'companion' ? fill(CL.figureCompanion, m) : (evR && evR.world ? fill(CL.event.figure, Object.assign({}, m, { world: evR.world })) : fill(CL.figure, m)) + ' ' + CL.creatures[creatureKind(t, sc)], close ? CL.anatomyClose : CL.anatomy);
    var fig = figureLine(c, wr.key, true, opts.refFree); if (fig) lines.push(fig);   /* 체형 줄 — ANATOMY 다음(2026-11-15) */
    lines.push(CL.body, CL.hands);
    return refLock(lines.join('\n\n'));
  }

  /* 올릴 파일 이름 — <카드>_<세계>_<화풍>_f_casual<n>.webp (IMAGE_RULES.md 3절). 세계는 참고 그림의 세계 */
  function casualFile(key, world, styleKey, n) { return fileName(key, world, styleKey, n || 1); }

  /* 기록 내보내기 — 그림 저장소 records/<카드>/<세계>-casual<n>.<화풍>-ui.json. ref 는 참고 그림(그 세계 그림) 파일 이름. 장면은 다시 검사한 뒤의 값(생성기가 보인 것과 같다) */
  function casualRecord(D, S, key, scene, opts, n) {
    opts = opts || {}; n = n || 1;
    var styleKey = opts.style || (S && S['default']), c = card(D, key, opts), C = root.AtelierCasualTreeV2, world = casualWorld(D, key, opts.world);
    var fx = casualFixed(scene || {}), sc = sceneV2(scene);
    sc.axes = fx.axes; sc.aspect = fx.aspect;
    if (C && opts.tree && opts.tree2 && !sc.sfree) sc = Object.assign(C.repair(C.make(opts.tree2, opts.tree), sc, c ? casualCard(c, opts.tree2, world) : null), { aspect: fx.aspect });
    else if (sc.sfree) sc.treeV = 2;
    var rec = { atelier: 'element', card: key, tier: c ? c.tier : '', slot: 'casual' + n, treeV: 2, world: world, style: styleKey, styleVersion: styleVersion(S, styleKey),
      ref: world ? fileName(key, world, styleKey) : '', scene: sc, file: world ? casualFile(key, world, styleKey, n) : '', prompt: buildCasual(D, S, key, scene, Object.assign({}, opts, { n: n })), date: new Date().toISOString().slice(0, 10) };
    if (opts.refFree) rec.refDesign = 'gpt_free';   /* 참고 그림이 GPT 임의 설계 — 체형 줄이 그림의 몸만(2026-11-15) */
    return rec;
  }

  /* ══ 전경(2026-11-24 — city-atelier 의 전경을 옮김, 철 시험) ══ 나라 × 세계 × 화풍마다 풍경 한 장 — 사람 없음 · 글자 없음 · 3:2(나라 층 궤도의 배경).
     글은 T.VISTA(lib/prompt-spec.js). 장소 = 설계표 worlds.<세계>.en, 곁 장소 = scenes, 원소 결 = traits.en 의 첫 마디, 색 = palette.en,
     화풍 줄 = 화풍 판의 vista 칸(없으면 화풍 글 첫 문장으로 T.VISTA.styleFallback), Avoid = 그 세계 옷 줄의 「No …」(splitNo)에서 옷 낱말을 뺀 것.
     나라(근본 열쇠)에만 — 가문 · 주민 카드에는 전경이 없다 */
  function escRe(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var CLOTH_RE = null, HER_RE = /\b(?:she|her|hers|herself)\b/i;
  function clothRe() { return CLOTH_RE || (CLOTH_RE = new RegExp('\\b(?:' + T.VISTA.cloth.map(escRe).join('|') + ')s?\\b', 'i')); }
  /* 설계표 글에서 그녀를 가리키는 마디를 덜어 장소만 남긴다 — 꼬리 마디(behind her …)는 지우고, 그래도 she · her 가 남은 「;」 마디는
     첫 마디가 아니면 통째로, 첫 마디면 그 안의 「,」 조각만 뺀다 */
  function herCut(text) {
    var t = trim(text).replace(T.VISTA.herTail, '');
    var segs = t.split(/;\s*/), out = [];
    segs.forEach(function (s, i) {
      if (!HER_RE.test(s)) { out.push(s); return; }
      if (i) return;
      var keep = s.split(/,\s+/).filter(function (x) { return !HER_RE.test(x); });
      if (keep.length) out.push(keep.join(', '));
    });
    return trim(out.join('; '));
  }
  function vistaAvoid(world) {
    var w = (T.WORLDS || []).filter(function (x) { return x.key === world; })[0] || {};
    return splitNo(w.tail || '').avoid.filter(function (b, i, a) { return !clothRe().test(b) && a.indexOf(b) === i; });
  }
  function vistaStyle(S, styleKey) { var v = styleVer(S, styleKey), t = trim(v.vista), txt = trim(v.text), i = txt.indexOf('. '), head = noDot(i > 0 ? txt.slice(0, i) : txt); return t || (head ? fill(T.VISTA.styleFallback, { head: head }) : ''); }
  /* 원소 결 — traits.en 의 첫 마디(; 앞). 뒤 나라들의 성질 글은 「<원소>: …」 로 시작하는 내력 글이라 이름 머리를 떼고 T.VISTA.traitsMax 낱말 안에서 「,」 조각까지만(옅은 실마리) */
  function vistaTraits(n, e) {
    var t = herCut(String((n.traits || {}).en || '').split(';')[0]), max = T.VISTA.traitsMax || 30, out = [], k = 0;
    t = noDot(t.replace(new RegExp('^' + escRe(e.en) + ':\\s*', 'i'), ''));
    if (t.split(/\s+/).length <= max) return t;
    t.split(/,\s+/).some(function (x) { var m = x.split(/\s+/).length; if (out.length && k + m > max) return true; out.push(out.length ? x : x.split(/\s+/).slice(0, max).join(' ')); k += m; return false; });
    return noDot(out.join(', '));
  }
  function vistaFile(key, world, styleKey) { return fill(T.FILES.vista, { card: key, world: world, style: styleKey }); }
  function needVistaWorld(world) { if (!(T.VISTA.genre || {})[world]) throw new Error('unknown world: ' + world); }
  function buildVista(D, S, key, world, opts) {
    opts = opts || {}; needVistaWorld(world);
    var n = nationOf(D, key), e = element(D, key); if (!n || !e) throw new Error('unknown nation: ' + key + ' (vista — nation keys only, no house or citizen cards)');
    var b = (n.worlds || {})[world]; if (!b || !trim(b.en)) return '';
    var V = T.VISTA, st = vistaStyle(S, opts.style || (S && S['default'])), ban = vistaAvoid(world);
    var scenes = (b.scenes || []).map(function (s) { return noDot(herCut(s.en)); }).filter(Boolean);
    var traits = vistaTraits(n, e), pal = noDot((n.palette || {}).en);
    return [fill(V.head, { nation_en: e.en, symbol: e.symbol, genre: V.genre[world] }), fill(V.place, { place: noDot(herCut(b.en)) }),
      scenes.length ? fill(V.scenes, { list: scenes.join('; ') }) : '', traits ? fill(V.traits, { traits: traits }) : '', pal ? fill(V.palette, { palette: pal }) : '',
      V.composition, st ? fill(V.style, { style: st }) : '', V.none, ban.length ? fill(V.avoid, { list: ban.join(', ') }) : '', V.output].filter(Boolean).join('\n\n');
  }
  /* 전경 기록 — 그림 저장소 records/<나라>/<세계>-vista.<화풍>-api.json 의 바탕(그린 뒤 generation 을 더한다) */
  function vistaRecord(D, S, key, world, opts) {
    opts = opts || {};
    var styleKey = opts.style || (S && S['default']);
    return { atelier: 'element', card: key, kind: 'vista', world: world, style: styleKey, styleVersion: styleVersion(S, styleKey), file: vistaFile(key, world, styleKey),
      size: T.VISTA.size.slice(), prompt: buildVista(D, S, key, world, opts), date: new Date().toISOString().slice(0, 10) };
  }

  root.AtelierPrompt = { SEP: SEP, buildVista: buildVista, vistaFile: vistaFile, vistaRecord: vistaRecord, vistaAvoid: vistaAvoid, vistaStyle: vistaStyle, herCut: herCut, worldFillFace: function (D, key, world) { var c = card(D, key); return c ? faceOpts(c, world) : {}; }, worldFillTemplate: worldFillTemplate, worldFillErrors: worldFillErrors, worldFillPicks: worldFillPicks, designKeys: designKeys, designSummary: designSummary, card: card, cards: cards, worldsOf: worldsOf, element: element, nationOf: nationOf,
    build: build, buildKv: buildKv, kvVer: kvVer, worldLines: worldLines, fileName: fileName, record: record, styleText: styleText, styleVersion: styleVersion, worldCap: worldCap, structVer: structVer,
    lookOf: lookOf, normLook: normLook, scenesOf: scenesOf, normShot: normShot, holdOf: holdOf, faceItems: faceItems, silhouetteItems: silhouetteItems, identityParams: identityParams, paramValues: paramValues, exposureLine: exposureLine, chestOf: chestOf, chestCut: chestCut, exposureFor: exposureFor,
    buildCasual: buildCasual, hairFamilyPlan: hairFamilyPlan, casualCard: casualCard, casualWorld: casualWorld, casualFile: casualFile, casualRecord: casualRecord, casualDetailsV2: casualDetailsV2, stagingMoment: stagingMoment, placeEn: placeEn, partsText: partsText, freeDesignLines: freeDesignLines, exprNoGaze: exprNoGaze, sceneV2: sceneV2, casualFixed: casualFixed,
    silOf: silOf, worldFillDetail: function (D, key, world) { var c = card(D, key); if (!c) return null; var o = fillOpts(D, c, world); return { tab: o.detailTab, ours: o.detailsOurs }; }, detailKeys: detailKeys, detailsOf: detailsOf, paletteParts: paletteParts, paletteClash: paletteClash, palFam: palFam, paletteAlt: paletteAlt, paletteAltErrors: paletteAltErrors, paletteText: paletteText, detailRow: detailRow, detailLine: detailLine, paletteColors: paletteColors, lookFor: lookFor, pickOf: pickOf, variantOf: variantOf, altOf: altOf, buildWorldFree: buildWorldFree, worldFillLists: worldFillLists, hairKey: hairKey, silPool: silPool, worldShortOn: worldShortOn, worldSectionsOn: worldSectionsOn, splitNo: splitNo, casualShortOn: casualShortOn, shortStyle: shortStyle, colorFixed: colorFixed, hairHue: hairHue, shadesOf: shadesOf, autoShade: autoShade, shadeFor: shadeFor, denierFits: denierFits, situsFor: situsFor, situFits: situFits, cosplayText: cosplayText, isCosplay: isCosplay, cosInfo: cosInfo, cosSignature: cosSignature };
})(typeof window !== 'undefined' ? window : globalThis);
