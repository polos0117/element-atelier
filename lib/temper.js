/* 기질(2026-12-03 — 사용자 「이대로 분배기랑 성향 만들어서 다른 공방에도 같이 적용해줘」). pkm · sam · element · city 네 공방이 글자 하나 다르지 않은 사본을 쓴다 —
   표 data/temper.json 과 이 파일. 공방마다 다른 것은 캐릭터 기질(data/temper-cast.json { <계획기 캐릭터 id>: { base, second, src } })과 부르는 자리(계획기 · 조립부)뿐.
   한 곳에서 고치면 넷 다 고친다.

   캐릭터는 기질 둘(base 기본 · second 둘째)을 가진다. 컷마다 그 둘에 맞는 반응 하나(REACTION 줄)가 고정 손 · 시선 · 표정 줄을 대신한다 — 덧붙이면 고정 줄에 졌다(3차 시험).
   - 자리(situation): camera(브이 손이 있는 컷) · stranger(남들 앞) · familiar(자기 소품 · 취미 · 집) · event:<종류>(표 event_kinds — 다섯 갈래로) · world:<든 것>(세계컷 weapon · tool · empty)
   - 이끄는 쪽: base 0.7 · second 0.3, 남들 앞 · 만남 · 실수 갈래면 base 쪽 +0.2, familiar · 그 캐릭터 사건이면 second 쪽 +0.3, camera 는 반반, 사건 줄의 lead 칸이 있으면 그것.
     열두 컷에 한 컷쯤 기분 반전(gap — 그 기질과 반대인데 그럴 법한 반응). 씨앗으로, 한 묶음 안에서 같은 행 되풀이 없음.
   - base 가 이끌면 그 행(몸)에 둘째의 덧손(accent — 소품 · 따로 된 손 하나)을 반쯤 붙인다. second 가 이끌면 그 기질의 행(없으면 base 로 돌아온다)
   - 손: 반응이 쓰는 손({hand} · {other})은 대신할 수 있는 손 줄(브이 · 빈손 — 표 hands)에서. 사건 컷은 손이 사건 줄 몫이라 몸만 된 행(손 0 — 상체 · 어깨 · 고개)만. 손이 모자라는 행은 고르지 않는다(앉거나 손이 다 찬 컷도 몸만 된 행)
   브라우저(window.AtelierTemper — 화면이 표 · 기질을 받아 use 로 넣는다)와 node(module.exports — 표 · 기질을 data/ 에서 읽는다)가 같이 쓴다. 기질이 없거나 그 캐릭터가 없으면 아무것도 안 한다(지시문 그대로) */
(function (root) {
  'use strict';
  var TABLE = null, CAST = null, LOADED = false;
  function has(a, x) { return (a || []).indexOf(x) >= 0; }
  function load() {
    if (LOADED) return; LOADED = true;
    if (typeof require !== 'function' || typeof __dirname === 'undefined') return;
    var fs = require('fs'), path = require('path'), rd = function (f) { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8')); } catch (e) { return null; } };
    if (!TABLE) TABLE = rd('temper.json');
    if (!CAST) CAST = rd('temper-cast.json');
  }
  /* 표 · 기질 넣기 — 화면(fetch 한 것) · 검사(임시 기질). 준 칸만 바꾼다(null 은 비우기) */
  function use(o) { o = o || {}; LOADED = true; if (o.table !== undefined) TABLE = o.table; if (o.cast !== undefined) CAST = o.cast; return api; }
  function table() { load(); return TABLE; }
  function castAll() { load(); return CAST; }
  /* 캐릭터 기질 — 열쇠가 표에 있어야 한다(second 는 둘째 열쇠 또는 자기 것 아닌 base 열쇠). 없거나 틀리면 null */
  function castOf(id) {
    var T = table(), C = castAll(), c = T && C && id != null && C[String(id)];
    if (!c || !T.base[c.base]) return null;
    var s = c.second && c.second !== c.base && (T.second[c.second] || T.base[c.second]) ? c.second : '';
    return { base: c.base, second: s };
  }
  function sameCast(a, b) { return !!(a && b && a.base === b.base && (a.second || '') === (b.second || '')); }

  /* 씨앗 난수 — 같은 씨앗이면 같은 차례(mulberry32 · fnv) */
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = hash(seed); return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* 자리 → 갈래(표 families) — 'event:<종류>' 는 ev.<갈래>, 'world:<든 것>' 은 world.<든 것> */
  function familyOf(situation) {
    var T = table(), s = String(situation || ''), m;
    if ((m = /^event:(.+)$/.exec(s))) { var f = Object.keys(T.families).filter(function (k) { return has(T.families[k].kinds, m[1]); })[0]; return f || 'ev.wonder'; }
    if ((m = /^world:(.+)$/.exec(s))) return 'world.' + m[1];
    return s;
  }
  function rowsOf(trait, fam) {
    var T = table(), ev = /^ev\./.test(fam), any = ev || fam === 'stranger' || fam === 'familiar';
    return T.rows.filter(function (r) { return r.trait === trait && (r.sit === fam || (ev && r.sit === 'ev') || (any && r.sit === 'any')); });
  }
  function rowById(id) { var T = table(); return T ? T.rows.filter(function (r) { return r.id === id; })[0] || null : null; }

  /* 고르기 — o = { cast:{base,second}, situation, rng, used:{ids,exprs} | [ids], free(대신할 수 있는 손 수 — 기본 2), own(그 캐릭터 사건), lead('base' | 'second' — 사건 줄의 lead) }.
     돌려주는 것 { id, ids, lead, gap, row, en(틀 — {hand} · {other} 그대로), ko, expr, replaces, hands, keepV } 또는 null(표 · 기질 · 자리 없음) */
  function pickReaction(o) {
    var T = table(), c = o && o.cast;
    if (!T || !c || !T.base[c.base] || !o.situation) return null;
    var R = o.rng || Math.random, fam = familyOf(o.situation), L = T.lead, world = /^world\./.test(fam);
    if (!T.families[fam]) return null;
    var used = Array.isArray(o.used) ? { ids: o.used, exprs: [] } : (o.used || {}), uIds = used.ids || [], uEx = used.exprs || [];
    var free = o.free == null ? 2 : o.free;
    var choose = function (list) {
      var a = list.filter(function (r) { return (r.hands || 0) <= free; });   /* 손이 모자라면 그 행은 안 된다(되돌림 없음 — 손 줄과 부딪힌다) */
      var u = a.filter(function (r) { return !has(uIds, r.id); }); if (u.length) a = u;   /* 한 묶음 안 되풀이 없음 — 다 썼을 때만 되풀이 */
      var sp = a.filter(function (r) { return r.sit !== 'any'; }); if (sp.length) a = sp;   /* 그 자리 행 먼저, 두루(any) 행은 그다음 */
      var d = a.filter(function (r) { return !r.expr || !has(uEx, r.expr); }); if (d.length) a = d;
      return a.length ? a[Math.floor(R() * a.length)] : null;
    };
    var pick = function (lead, row, gap) {
      var acc = null, sec = c.second;
      if (lead === 'base' && !gap && !world && sec && (row.hands || 0) + 1 <= free && (row.hands || 0) < 2 && R() < L.accent) acc = rowsOf(sec, 'accent')[0] || null;
      var en = row.en + (acc ? '; ' + acc.en : '');
      return { id: row.id + (acc ? '+' + acc.id : ''), ids: [row.id].concat(acc ? [acc.id] : []), lead: lead, gap: !!gap, row: row, en: en,
        ko: row.ko + (acc ? ' · ' + acc.ko : ''), expr: row.expr || '', replaces: row.replaces.concat(acc ? acc.replaces : []).filter(function (x, i, a) { return a.indexOf(x) === i; }),
        hands: (row.hands || 0) + (acc ? 1 : 0), keepV: !!row.keepV, grip: row.grip || '' };
    };
    if (world) { var w = choose(rowsOf(c.base, fam)); return w ? pick('base', w, false) : null; }
    /* 기분 반전 — 열두 컷에 한 컷쯤(그 갈래에 맞는 gap 행이 있을 때만) */
    var gapRow = rowsOf(c.base, 'gap').filter(function (r) { return (has(r.fits, fam) || (/^ev\./.test(fam) && has(r.fits, 'ev'))) && (r.hands || 0) <= free; })[0];
    var g = R();
    if (gapRow && g < L.gap && !has(uIds, gapRow.id)) return pick('base', gapRow, true);
    /* 이끄는 쪽 */
    var p = fam === 'camera' ? L.camera : L.base;
    if (fam === 'stranger' || has(L.base_events, fam)) p += L.to_base;
    if (fam === 'familiar' || o.own) p -= L.to_second;
    if (o.lead === 'base') p = 1; else if (o.lead === 'second') p = 0;
    p = Math.max(0, Math.min(1, p));
    var lead = !c.second || R() < p ? 'base' : 'second';
    var row = null;
    if (lead === 'second') { row = choose(rowsOf(c.second, fam)); if (!row) lead = 'base'; }
    if (!row) row = choose(rowsOf(c.base, fam));
    return row ? pick(lead, row, false) : null;
  }
  /* 행 id(「a+b」 — 이끄는 행 + 덧손)로 다시 짓기 — 조립부가 계획의 reaction.id 를 표에서 다시 읽는다(주소로 임의 글이 들어오지 않게). 틀린 id 면 null */
  function compose(id) {
    var parts = String(id || '').split('+'), rows = parts.map(rowById);
    if (!parts[0] || rows.some(function (r) { return !r; }) || rows.length > 2 || (rows[1] && rows[1].sit !== 'accent') || rows[0].sit === 'accent') return null;
    var r = rows[0], a = rows[1];
    return { id: String(id), ids: parts, row: r, en: r.en + (a ? '; ' + a.en : ''), ko: r.ko + (a ? ' · ' + a.ko : ''), expr: r.expr || '',
      replaces: r.replaces.concat(a ? a.replaces : []).filter(function (x, i, l) { return l.indexOf(x) === i; }), hands: (r.hands || 0) + (a ? 1 : 0), keepV: !!r.keepV, grip: r.grip || '' };
  }

  /* 컷의 손 — 반응이 대신할 수 있는 쪽(브이 손은 camera 반응만, 빈손은 누구나). both 는 두 손 한 줄(BOTH HANDS — 대신하지 않는다) */
  function sidesOf(cut, keepV) {
    var T = table(), H = T.hands, out = [];
    if (!cut || (cut.right && cut.right === cut.left && !has(H.idle, cut.right))) return out;
    if (keepV) ['right', 'left'].forEach(function (s) { if (has(H.v, cut[s])) out.push(s); });
    ['right', 'left'].forEach(function (s) { if (has(H.idle, cut[s]) && !has(out, s)) out.push(s); });
    return out;
  }
  /* 대신할 수 있는 손 수 — 고르기의 free(사건 컷은 0 — 손은 사건 줄 몫) */
  function freeHands(cut, situation) { return /^event:/.test(String(situation)) ? 0 : sidesOf(cut, String(situation) === 'camera').length; }
  /* 반응이 대신하는 손 줄 — { drop:[쪽], hand, other } */
  function dropSides(r, cut, event) {
    if (!r || event || !has(r.replaces, 'hand')) return { drop: [], hand: '', other: '' };
    var s = sidesOf(cut, r.keepV).slice(0, r.hands || 0), en = String(r.en || '');
    /* 글에 나오는 손 자리({hand} · {other}) 차례대로 빈 손을 준다 — 몸만 된 행 + 둘째 덧손이면 {other} 가 첫 빈 손 */
    if (en.indexOf('{hand}') < 0 && en.indexOf('{other}') >= 0) return { drop: s, hand: '', other: s[0] || '' };
    return { drop: s, hand: s[0] || '', other: s[1] || '' };
  }
  /* {hand} · {other} 풀기 — 쪽을 모르면(사건 컷) 「one hand」 · 「her other hand」 */
  function resolve(en, sides) {
    sides = sides || {};
    return String(en || '').replace(/\{hand\}/g, sides.hand ? 'her ' + sides.hand + ' hand' : 'one hand').replace(/\{other\}/g, sides.other ? 'her ' + sides.other + ' hand' : 'her other hand');
  }
  /* REACTION 줄 — 반응 글 + 팔 한 줄(일을 맡은 손 줄을 대신했으면) + 얼굴 지킴 */
  function reactionLine(r, sides, opt) {
    var T = table(), Ln = T.lines, d = sides || {}, en = resolve(r.en, d), arm = '';
    var job = (d.drop || []).filter(function (s) { return (s === d.hand && /\{hand\}/.test(r.en)) || (s === d.other && /\{other\}/.test(r.en)); });
    if (!job.length && (d.drop || []).length === 2 && r.hands === 2 && !/\{hand\}|\{other\}/.test(r.en)) job = d.drop;   /* 「both hands」 행 */
    if (job.length === 2) arm = Ln.arm_both; else if (job.length === 1) arm = Ln.arm.replace('{side}', job[0]);
    var guard = opt && opt.guard === false ? '' : Ln.guard;
    return Ln.reaction.replace('{en}', en) + (arm ? ' ' + arm : '') + (guard ? ' ' + guard : '');
  }
  /* 사건 글에서 기질 말 빼기(표 strip — 반응이 있을 때만 부른다) */
  function stripEvent(text) {
    var T = table(), t = String(text || '');
    (T.strip || []).forEach(function (rx) { t = t.replace(new RegExp(rx, 'gi'), ''); });
    return t.replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/—\s*,\s*/g, '— ').replace(/,\s*—/g, ' —').replace(/\s*[,—;]\s*$/, '').replace(/^\s*[,—]\s*/, '').replace(/\s{2,}/g, ' ').trim();
  }
  /* 자유 장면(GPT 설계 칸) 한 줄 — 쌍 이름 + 몸 동작 하나로 */
  function pairLine(cast) {
    var T = table(); if (!T || !cast || !T.base[cast.base]) return '';
    var w = function (k) { var v = T.base[k] || T.second[k]; return v ? v.word : ''; };
    return cast.second ? T.lines.pair.replace('{base}', w(cast.base)).replace('{second}', w(cast.second)) : T.lines.pair.replace('{base}', w(cast.base)).replace(/, with a streak of \{second\}/, '');
  }

  /* 컷의 자리 — o = { tree2(공방 표 data/casual-tree-v2.json), eventRow(그 컷 사건 줄 — 없으면 null), own(그 캐릭터 사건이면 참) }.
     자유 장면(sfree · xfree)은 'free', 얼굴이 안 보이는 뒷모습은 null(반응 없음) */
  function situationOf(cut, o) {
    var T = table(); o = o || {};
    if (!T || !cut) return null;
    if (cut.sfree || cut.xfree) return 'free';
    if (cut.event) return o.eventRow && o.eventRow.kind ? 'event:' + o.eventRow.kind : null;
    var t2 = o.tree2 || {}, bd = (t2.body || []).filter(function (b) { return b.key === cut.body; })[0], hd = (t2.head || []).filter(function (h) { return h.key === cut.head; })[0];
    if (bd && bd.face_hidden && !(hd && hd.look_back)) return null;
    if (cut.own) return 'familiar';
    if (has(T.hands.v, cut.right) || has(T.hands.v, cut.left)) return 'camera';
    var u = cut.use && (t2.prop_uses || []).filter(function (x) { return x.key === cut.use; })[0];
    if (u && u.role) return 'familiar';
    var pl = ((t2.places || {})[cut.place]) || [];
    if (pl.some(function (k) { return has(T.places.stranger, k); }) && !pl.some(function (k) { return has(T.places.familiar, k); })) return 'stranger';
    return 'familiar';
  }

  /* 계획기 손 — 한 캐릭터 묶음의 컷마다 기질 · 반응을 적는다(o.cuts 를 고친다).
     o = { cast, cuts, seed, tree2, eventRowOf(key), isCharEvent(row), avoid(cut, field, value) }.
     얼굴이 보이는 컷의 표정(expr)은 반응의 표정으로 — 묶음 안에서 같은 표정이 겹치면 원래 표정, 그것도 겹치면 비운다(장부 「표정은 서로 다르게」). 남겨 둔 컷(kept)은 그대로 */
  function assignCuts(o) {
    var c = o && o.cast; if (!c || !table()) return o && o.cuts;
    var R = rng(o.seed || 'temper'), cuts = o.cuts || [], ids = [], taken = cuts.map(function (x) { return x.expr; }).filter(Boolean);
    var avoid = o.avoid || function () { return false; };
    var combos = [];
    cuts.forEach(function (x) { if (x.kept && x.reaction && x.reaction.id) { ids = ids.concat(String(x.reaction.id).split('+')); combos.push(String(x.reaction.id)); } });
    /* 손이 덜 빈 컷(사건 · 두 손이 찬 컷 — 몸만 된 행만 된다)부터 — 몇 안 되는 몸 행을 먼저 나눠 한 묶음 되풀이를 줄인다 */
    var todo = cuts.filter(function (x) { return !x.kept; }).map(function (x, i) {
      var ev = x.event && o.eventRowOf ? o.eventRowOf(x.event) : null, sit = situationOf(x, { tree2: o.tree2, eventRow: ev });
      return { x: x, i: i, ev: ev, sit: sit, free: sit && sit !== 'free' ? freeHands(x, sit) : 9 };
    }).sort(function (a, b) { return a.free - b.free || a.i - b.i; });
    todo.forEach(function (t) {
      var x = t.x, ev = t.ev, sit = t.sit;
      if (!sit) return;
      x.temper = { base: c.base, second: c.second };
      if (sit === 'free') return;
      var r = null;
      for (var k = 0; k < 6 && (!r || has(combos, r.id)); k++)   /* 행을 다 써 되풀이할 땐 덧손을 달리해 같은 반응(행 + 덧손)은 피한다 */
        r = pickReaction({ cast: c, situation: sit, rng: R, used: { ids: ids, exprs: taken.filter(function (e) { return e !== x.expr; }) }, free: t.free,
          own: !!(ev && o.isCharEvent && o.isCharEvent(ev)), lead: ev && ev.lead });
      if (!r) return;
      combos.push(r.id);
      ids = ids.concat(r.ids);
      var i = taken.indexOf(x.expr); if (x.expr && i >= 0) taken.splice(i, 1);
      if (r.expr && !has(taken, r.expr) && !avoid(x, 'expr', r.expr)) x.expr = r.expr;
      else if (x.expr && has(taken, x.expr)) x.expr = '';
      if (x.expr) taken.push(x.expr);
      var d = dropSides(r, x, !!x.event);
      x.reaction = { id: r.id, sit: familyOf(sit), lead: r.lead, gap: r.gap, ko: r.ko, en: resolve(r.en, d) };
    });
    return cuts;
  }
  /* 조립부 손 — 장면(sc)의 반응이 지금 캐릭터 기질과 맞을 때만 다시 지은 반응. 옛 저장값 · 다른 캐릭터 값 · 틀린 id 는 null(지시문 그대로) */
  function forScene(sc, id) {
    var cast = castOf(id);
    if (!cast || !sc || !sc.reaction || !sc.reaction.id || !sameCast(sc.temper, cast)) return null;
    var r = compose(sc.reaction.id);
    if (!r || (r.row.trait !== cast.base && r.row.trait !== cast.second)) return null;
    return r;
  }
  /* 자유 장면 한 줄 — 장면의 기질이 지금 캐릭터 기질과 맞을 때만 */
  function pairFor(sc, id) { var cast = castOf(id); return cast && sc && sameCast(sc.temper, cast) ? pairLine(cast) : ''; }
  /* 세계컷 — 그 캐릭터 base 의 world.<든 것> 행(씨앗은 캐릭터 id — 다시 지어도 같다). held 는 weapon · tool · empty */
  function worldFor(id, held) {
    var cast = castOf(id); if (!cast) return null;
    return pickReaction({ cast: { base: cast.base, second: '' }, situation: 'world:' + (held || 'empty'), rng: rng('world|' + id) });
  }
  /* 세계컷 자세 글 — {held} 를 「her weapon/tool/open hand + 쥐는 법」 으로(gripElsewhere 면 쥐는 법은 다른 줄이 맡는다 — pkm 타입 효과 줄) */
  function worldPose(r, held, gripElsewhere) {
    var T = table(), noun = { weapon: 'her weapon', tool: 'her tool', empty: 'her open hand' }[held || 'empty'] || 'her open hand';
    var en = String(r.en).replace('{held}', noun + (r.grip && !gripElsewhere ? ' ' + r.grip : gripElsewhere ? ' casting the type effect below' : ''));
    return T.lines.world.replace('{en}', en);
  }

  var api = { use: use, table: table, castAll: castAll, castOf: castOf, sameCast: sameCast, rng: rng, hash: hash, familyOf: familyOf, rowsOf: rowsOf, rowById: rowById,
    pickReaction: pickReaction, compose: compose, sidesOf: sidesOf, freeHands: freeHands, dropSides: dropSides, resolve: resolve, reactionLine: reactionLine,
    stripEvent: stripEvent, pairLine: pairLine, situationOf: situationOf, assignCuts: assignCuts, forScene: forScene, pairFor: pairFor, worldFor: worldFor, worldPose: worldPose };
  root.AtelierTemper = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
