/* 일상컷 장면 풀이(2026-11-25) — 색인 한 줄(data/casual-index.json rows[].s)에 「이 그림이 어떤 장면으로 그려졌나」 를 한글로.
   사용자 2026-11-25 「크게보기에서 이 그림이 어떤 갈래에 어떤 의상과 색상으로 만들어졌는지 … 조금 더 세부내용을 추가해줬으면 해. 가령, 장소나 포즈, 표정, 구도 등인데
   어디까지 하는게 좋을지 검토해줘」 → 「응 그 범위로 진행해줘」:
     늘 보이는 둘째 줄 — pl 장소 · act 하는 일(소품 동작 → 자세 이름 → 자세) · fr 구도
     「더 보기」 — ex 표정 · gz 시선 · bd 몸 방향 · cam 카메라 · ln 렌즈 · lt 빛 · tm 시간대 · ss 계절 · wt 날씨 · mo 순간 · cp 화면 구성 · si 상황 노출 · os 옷 꾸밈 · era 시대 · ar 화면비
     뺀 것 — 왼손 · 오른손 따로 · 받침 · 고개 방향 같은 속 값.
   사건 컷(2026-11-29 — scene.event, 표 data/casual-tree-v2.json events): 지시문이 자세 · 손 · 시선 · 몸 방향 줄 대신 사건 줄로 그리니(lib/prompt-anthro.js) 하는 일은 사건 이름,
     시선 · 몸 방향은 싣지 않는다(사용자 「사건이 있는 컷에 바닥에 앉기 같은 자세 설명이 들어가 있어 … 내용이 헷갈릴거 같아」). 계획의 몸 칸은 장부 비교용으로만 남은 값이다.
   자유 설계 컷(장소 · 하는 일 · 구도를 GPT 가 지은 컷)은 우리 장면 값이 그림자라 싣지 않고, 기록에 GPT 가 채운 줄(Place · Activity · Framing)이 있으면 그 영어 그대로(en: 1).
   옛 기록은 있는 칸만 — 표에 없는 값 · 빈 값은 칸째 뺀다(화면에 undefined 가 나오지 않게).
   네 공방(sam · element · pkm · city)이 글자 하나 다르지 않게 같이 쓴다 — 공방마다 다른 것은 표(lib/prompt-spec.js · data/casual-tree*.json · 도시 data/city-life.json)가 정한다.

     const detail = require('./casual-detail.cjs')(ROOT);   // 표를 한 번 읽는다
     row.s = detail(scene, rec, card, more) || undefined;   // 보일 것이 없으면 null. more — 곁 파일 글(배열 · 배열을 주는 함수, 없어도 된다) */
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');

const FRAME_KO = { face_close: '얼굴 클로즈업', detail: '디테일', chest_up: '가슴 위', waist_up: '허리 위', three_quarter: '3/4', full_body: '전신', environmental: '환경' };
const AXES = ['material', 'wear', 'fit', 'layer', 'acc'];

module.exports = function make(root) {
  const read = f => { try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch (e) { return null; } };
  const json = f => { const t = read(f); try { return t ? JSON.parse(t) : null; } catch (e) { return null; } };
  const ctx = { window: {}, console }; vm.createContext(ctx);
  for (const f of ['lib/prompt-spec.js', 'lib/casual-tree.js', 'lib/casual-tree-v2.js']) { const t = read(f); if (t) vm.runInContext(t, ctx); }
  const S = ctx.window.AtelierSpec || {}, C2 = ctx.window.AtelierCasualTreeV2;
  const tree = json('data/casual-tree.json') || {}, tree2 = json('data/casual-tree-v2.json') || {}, life = json('data/city-life.json'), own = (json('data/casual-own.json') || {}).cards || {};
  let T2 = null; try { T2 = C2 && C2.make(tree2, tree); } catch (e) { T2 = null; }
  const CA = S.CASUAL || {};

  const str = v => (typeof v === 'string' ? v.trim() : '');
  const by = (list, k) => (Array.isArray(list) && k ? list.find(x => x && x.key === k) : null) || null;
  const ko = x => (x && str(x.ko)) || '';
  const first = (...xs) => xs.find(Boolean) || '';
  const head = s => String(s || '').split(' — ')[0].trim();   /* 「젖은 옷 — 비 · 물 튐」 → 앞 이름 */

  const cityOf = card => { const c = life && life.cities || {}; return c[card] ? card : c[String(card || '').split('-')[0]] ? String(card).split('-')[0] : ''; };
  function placeKo(k, card) {
    if (!k) return '';
    if (life && life.cities) for (const [city, c] of Object.entries(life.cities)) { const sc = (c.scenes || []).find(x => city + '_' + x.key === k); if (sc) return ko(sc); }
    let p = null; try { p = T2 && C2.place(T2, k); } catch (e) { p = null; }
    return first(ko(p), ko(by(tree.places, k)), ko(by(tree2.extra_places, k)));
  }
  const exprKo = k => { if (!k) return ''; const o = (S.EXPRESSION_OPTIONS || []).find(x => x[0] === k); return o ? (String(o[1]).split(' — ')[1] || '').trim() : ''; };
  const lensKo = k => { const g = (S.LENS_GUIDES || {})[k]; return g ? String(g[0]).split(':')[0].trim() : ''; };
  const list = name => [CA[name], S[name.toUpperCase()], tree2[name], tree[name]].filter(Array.isArray);
  const inLists = (name, k) => { for (const l of list(name)) { const x = by(l, k); if (ko(x)) return ko(x); } return ''; };
  function actKo(s) {
    const u = s.use && by(tree2.prop_uses, s.use), pr = s.preset && by(tree2.presets, s.preset), po = s.posture && by(tree2.postures, s.posture);
    return first(ko(u), ko(pr), ko(po), ko(by(tree.activities, s.act)));
  }
  function ostyleKo(o) {
    if (!o || typeof o !== 'object') return '';
    const ax = (tree2.outfit_style || {}).axes || {};
    /* 글이 빈 값(무늬 「민무늬」 — 2026-11-29)은 풀이에 안 적는다 — 거의 모든 컷이 민무늬라 */
    return AXES.concat(Object.keys(o).filter(k => !AXES.includes(k))).map(a => { const x = o[a] && by((ax[a] || {}).options, o[a]); return x && x.en !== '' ? ko(x) : ''; }).filter(Boolean).join(' · ');
  }
  function eraKo(k) { if (!k) return ''; let e = null; try { e = T2 && C2.era(T2, k); } catch (x) { e = null; } return first(ko(e), ko(by(tree.eras, k))); }

  /* GPT 가 칸 이름 없이 · 다른 칸 이름으로 쓴 장면 글(2026-12-03 — pkm 자유 칸 646 컷 가운데 440 컷이 하는 일이 비었다):
     「Place and event: …」 · 「Event: …」 · 「Scene note: …」 · 「Activity and pose: …」 · 「Composition: …」, 한 줄에 이은 칸, 칸 이름 없는 글 덩이(SCENE (chosen) 아래 · manual_inputs.scene · 곁 파일 casualN-*.txt).
     우리 글(주문 FREE_SCENE · 표의 장소 · 자세 · 구도 글 — lib/prompt-spec.js · data/casual-tree*.json)과 같은 줄, 괄호 붙은 우리 칸 이름(「Outfit (yours)」 · 「Event (required — …)」 · 「Time of day (fixed)」)은 버린다.
     장소 = Place 칸 첫 문장(또는 글 첫머리 「On a … ,」), 하는 일 = 사건 · 활동 칸 → 장소 칸 뒤 문장 → 글 덩이 → 자세 칸의 첫 한두 문장(팔 · 손 자리 · 옷 안전 문장은 뺀다), 구도 = Composition 칸 · 구도 낱말이 든 문장.
     위 Place · Activity 줄로 하는 일이 나온 컷은 예전 그대로다 */
  const norm = s => String(s || '').toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
  const TPL = (() => {
    const out = [], seen = new Set();
    (function walk(x, d) {
      if (d > 12 || x == null) return;
      if (typeof x === 'string') { if (x.length >= 24) String(x).split(/\{[^}]*\}/).forEach(p => { p = norm(p); if (p.length >= 24) out.push(p); }); return; }
      if (typeof x !== 'object' || seen.has(x)) return;
      seen.add(x); for (const k of Object.keys(x)) walk(x[k], d + 1);
    })([S, tree, tree2, life], 0);
    return '\n' + out.join('\n') + '\n';
  })();
  const ours = v => { const n = norm(v).replace(/^[-*]\s*/, ''); return n.length >= 24 && TPL.includes(n.slice(0, 60)); };
  const BOILER = /^(?:free design —|avoid scenes similar|keep every rule|write your own detailed|show it mid-way|compose it wide|event distance)|^[A-Z][\w /]{0,30}\s\((?:required|yours|fixed|chosen)\b/i;
  const VERB = /\b(?:she|he|they|has|have|had|is|are|was|were|been|being|does|did)\b/i;
  /* 하는 일에서 빼는 문장 — 팔다리 자리(「Her right arm …」 · 「Both arms visibly join …」), 옷 안전 · 덧붙임(「This is not …」 · 「… her only species motif」) */
  const ARMS = /^(?:her|both|each|one|the other)\s+(?:own\s+)?(?:(?:right|left|other|near|far)\s+)?(?:upper\s+)?(?:arms?|hands?|forearms?|elbows?|palms?|wrists?|shoulders?|knees?|legs?|feet|foot)\b|\b(?:arms?|hands?)\s+(?:\w+\s+)?(?:visibly|clearly)\b|\b(?:visibly|clearly)\s+(?:join|connect|start|continuous|from)/i;
  const SAFE = /\b(?:transparent|see-through|slipp(?:ed|ing|s)?|wardrobe|chest and pelvis|opaque|no text|no lettering|without writing|securely covered|not a repair|not a posed|not wind|wet clothing|loosen(?:ed|ing)?|shifted strap|clothing (?:failure|accident))\b/i;
  const META = /^(?:this is|this exact|it is|no |nothing|neither|not |compose\b|keep\b|(?:any|all) (?:luminous )?(?:signs?|text|writing))|\bcatalog\b|\bmotif\b|\b(?:source|species) accessor|\bspecified below\b|\b(?:recalls?|echo(?:es)?|evokes?) her (?:species|source)\b|\billustration\b|\banime_|\b1024\b|\battached (?:image|reference|selected)|^(?:a|an|one) (?:single |tiny |small |little )*[\w -]*\b(?:charm|keyring|key charm|pin|brooch|clasp|earring|pendant|bracelet)s? (?:hangs?|lies|rests|sits|is)\b/i;
  const DOES = s => /\b(?:she|her|he|they|it|has|have|had|is|are|was|were)\b/i.test(s) || /\b\w{3,}ed\b/.test(s);   /* 움직씨가 없는 문장(빛 · 장소 묘사)은 하는 일이 아니다 */
  const FRAMEW = /\b(?:wide|environmental|vertical|close|medium|long|full[- ]body|three-quarter|overhead|low-angle|high-angle)\s+(?:view|shot|frame|framing|composition|image)\b|\b(?:close-up|waist-up|chest-up|knees?-up|full-length|portrait)\b|(?<!outside the |out of (?:the )?)\bframe\b|\bframing\b|\bcomposition\b|\bof the (?:image|picture)\b|\bhead to (?:knees?|toe|mid-|shins?|ankles?|lower)|^compose\b/i;
  const TIMEEND = /\b(?:day|morning|afternoon|evening|night|dusk|dawn|hour|midday|noon|sunset|sunrise|weather|sky|rain)$/i;
  const sentences = v => String(v || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[A-Z"'(])/).map(s => s.trim()).filter(Boolean);
  const placeLike = s => !VERB.test(s) && s.length <= 260;
  /* 글 첫머리의 장소 — 「At midday on a riverside promenade, …」 · 「a park under an overcast sky; she has …」 */
  function leadPlace(s) {
    const semi = /^([^;:—]{8,200})\s*[;:—]\s*\S/.exec(s);
    if (semi && placeLike(semi[1]) && /\b(?:a|an|the)\b/i.test(semi[1]) && !/\d$/.test(semi[1].trim()) && !META.test(semi[1]) && !FRAMEW.test(semi[1])) return semi[1].trim();
    const m = /^([^,;:]{8,140}),/.exec(s);
    if (!m) return '';
    const c = m[1].trim();
    if (!/^(?:(?:early |late )?(?:morning|midday|noon|afternoon|evening|night|dusk|dawn|sunset|sunrise|daytime)\s+)?(?:at|on|in|inside|beside|by|under|near|along|across|atop|within|outside|aboard|beneath)\s/i.test(c)) return '';
    return /\b(?:a|an|the)\b/i.test(c) && !VERB.test(c) && !TIMEEND.test(c) ? c : '';
  }
  /* 문장들 → 하는 일 한두 문장(팔 · 손 자리 · 옷 안전 · 구도 문장은 뺀다 — 다 그런 문장이면 첫 문장) */
  /* 문장 안의 덧붙임 마디(「…; no wardrobe failure」 · 「…, framed head to mid-thigh …」 · 「…, without any garment slipping」)를 걷어 낸다 */
  const trim = s => s.split(/;\s+/).filter((c, i) => i === 0 || (!SAFE.test(c) && !FRAMEW.test(c) && !META.test(c))).join('; ')
    .split(/,\s+/).filter((c, i) => i === 0 || (!SAFE.test(c) && !FRAMEW.test(c))).join(', ')
    .replace(/,\s*(?:framed|shown|seen)\b[^,;]*/gi, '').replace(/,?\s*(?:without|with no) (?:any )?(?:garment|fabric|anything|clothing|wardrobe)[^,;]*/gi, '').replace(/\s*[,;]\s*$/, '').replace(/([^.!?])$/, '$1.').trim();
  function actOf(ss) {
    const ok = ss.map(trim).filter(s => !ARMS.test(s) && !SAFE.test(s.split(/[;,]/)[0]) && !META.test(s) && !FRAMEW.test(s) && DOES(s));
    if (!ok.length) return '';
    return ok[0].length < 160 && ok[1] ? ok[0] + ' ' + ok[1] : ok[0];
  }
  function sceneBlock(t) {
    const h = /\bSCENE(?: \(chosen\))?:[ \t]*\n/.exec(t);
    let b;
    if (h) b = t.slice(h.index + h[0].length);
    else if (/(?:^|\n)(?:CHARACTER|FACE|STYLE|OUTPUT):/.test(t)) return '';   /* 장면 칸이 없는 지시문 통째 */
    else b = t;
    const e = /\n[ \t]*(?:EXPRESSION|WARDROBE|ANGLE|ANATOMY|BODY|HANDS|ONE (?:WOMAN|MAIN)|overall_intensity|skin_exposure|action_level|source_influence|separates_preference)\b/.exec(b);
    return e ? b.slice(0, e.index) : b;
  }
  const SKIP = /outfit|wardrobe|\bcut\b|category|expression|\bface\b|\bhair|time|weather|season|light|companion|\bhands?\b|lens|exposure|reveal|intensity|style|colou?r|edit|avoid|negative|keep|accent|accessor|object|\bprops?\b|motif|species|source/i;
  function proseDesign(t) {
    const segs = [];
    sceneBlock(String(t || '').replace(/\r\n?/g, '\n')).split(/\n+/).forEach(l => {
      l = l.replace(/^\s*[-*•]\s*/, '').trim();
      if (l) l.split(/(?<=[.;!?])\s+(?=[A-Z][A-Za-z /&'’-]{0,38}:\s)/).forEach(x => segs.push(x.trim()));
    });
    const f = { place: [], strong: [], combo: [], rest: [], prose: [], weak: [], frame: [] };
    for (const seg of segs) {
      if (BOILER.test(seg) || ours(seg)) continue;
      const m = /^([A-Za-z][A-Za-z /&'’-]{0,38}?(?:\s*\([^)]*\))?)\s*:\s+([\s\S]+)$/.exec(seg);
      const L = m ? m[1] : '', v = m ? m[2].trim() : seg;
      if (m && (/\(/.test(L) || ours(v))) continue;
      const caps = m && L === L.toUpperCase();   /* 우리 지시문 칸 이름(POSTURE · COMPOSITION · GAZE · LEGS · SUPPORT …) — 대문자 칸은 장소 · 사건 칸만 GPT 글로 본다 */
      const isPl = /^(?:the )?(?:place|setting|location|where|venue)\b/i.test(L), isAct = /event|activit|moment|scene|discover|happen|mishap|story/i.test(L) && !/situation/i.test(L),   /* 「Activity and situation」 · 「Momentary situation」 — 옷이 드러나는 순간이라 뒤로 */
        isWeak = /action|pose|posture|situation/i.test(L), isFr = /composition|framing|\bframe\b|camera|\bshot\b|\bview\b|angle/i.test(L);
      if (!m) { f.prose.push(seg); continue; }
      if (caps && !isPl && !isAct) continue;
      if (!isPl && !isAct && !isWeak && !isFr) { if (!SKIP.test(L)) f.prose.push(seg); continue; }   /* 모르는 칸 이름 — 쌍점이 든 문장일 수 있어 글로 */
      const ss = sentences(v);
      if (isPl) {
        if (isAct || isWeak) {
          const s0 = ss[0] || '';
          if (placeLike(s0)) { f.place.push(s0); f.combo.push(ss.slice(1)); }
          else {
            const lp = leadPlace(s0), tail = lp ? s0.slice(lp.length) : '';
            if (lp) f.place.push(lp);
            f.combo.push(/^\s*[;:—]\s*\S/.test(tail) ? [tail.replace(/^\s*[;:—]\s*/, '')].concat(ss.slice(1)) : ss);   /* 「<장소>; she has …」 은 뒤만, 「At … on <장소>, her … has …」 은 문장 통째 */
          }
        } else { f.place.push(ss[0] || v); f.rest.push(ss.slice(1)); }
      } else if (isAct) f.strong.push(ss);
      else if (isWeak) f.weak.push(ss);
      else if (isFr) f.frame.push(ss);
    }
    const prose = sentences(f.prose.join(' '));
    const out = { pl: f.place[0] || '', act: '', fr: '' };
    for (const ss of [].concat(f.strong, f.combo, f.rest, [prose], f.weak)) { if (ss.length) { out.act = actOf(ss); if (out.act) break; } }
    if (!out.pl && prose.length) out.pl = leadPlace(prose[0]) || (/^(?:a|an|the)\s/i.test(prose[0]) && placeLike(prose[0]) && !DOES(prose[0]) && !META.test(prose[0]) && prose[0].length <= 200 ? prose[0] : '');
    if (f.frame.length && f.frame[0].length) out.fr = f.frame[0][0];
    else {
      const all = [].concat(...f.strong, ...f.combo, ...f.rest, prose, ...f.weak).filter(s => out.act.indexOf(s.slice(0, 40)) < 0);   /* 하는 일에 쓴 문장은 빼고 */
      const hit = all.find(s => FRAMEW.test(s) && !ARMS.test(s)) || '';
      out.fr = hit.split(/;\s+/).find(c => FRAMEW.test(c)) || '';   /* 구도 낱말이 든 마디만 */
    }
    return out;
  }

  /* GPT 가 채운 자유 설계 줄 — free_design { Place … } · [Place, Activity, Pose, Framing, Outfit] · 글 속 「Place: …」. 「…」 로 시작하는 빈 틀은 건너뛴다 */
  const filled = v => { v = str(v); return v && !/^…/.test(v) ? v : ''; };
  function gptDesign(r, more) {
    const g = r.generation || {}, fd = g.free_design, out = { pl: '', act: '', fr: '' };
    if (fd && typeof fd === 'object' && !Array.isArray(fd)) { out.pl = filled(fd.Place || fd.place); out.act = filled(fd.Activity || fd.activity) || filled(fd.Pose || fd.pose); out.fr = filled(fd.Framing || fd.framing); }
    else if (Array.isArray(fd)) { out.pl = filled(fd[0]); out.act = filled(fd[1]) || filled(fd[2]); out.fr = filled(fd[3]); }
    const texts = [typeof fd === 'string' ? fd : '', g.free_prompt, g.prompt, r.prompt].filter(t => typeof t === 'string');
    /* 한 줄에 칸 여럿을 이은 꼴(「Place: a bath. Composition: … Outfit: …」)은 다음 「Xxx:」 앞까지 */
    const cut = v => String(v).replace(/\s+[A-Z][A-Za-z ]{0,24}:\s[\s\S]*$/, '').trim();
    const line = name => { for (const t of texts) for (const m of t.matchAll(new RegExp('(?:^|\\n)[ \\t]*' + name + ':[ \\t]*([^\\n]*)', 'g'))) { const v = filled(cut(m[1])); if (v) return v; } return ''; };
    if (!out.pl) out.pl = line('Place');
    if (!out.act) out.act = line('Activity') || line('Pose');
    if (!out.fr) out.fr = line('Framing');
    if (out.act) return out;
    /* 하는 일이 비면 — 다른 꼴의 장면 글(proseDesign). 곁 파일(more — 색인이 casualN-*.txt 를 준다) · manual_inputs.scene 까지 */
    const mi = (r.manual_inputs || {}).scene;
    let side = []; try { side = (typeof more === 'function' ? more() : more) || []; } catch (e) { side = []; }
    const all = [typeof fd === 'string' ? fd : '', g.free_prompt].concat(side, [g.prompt, r.prompt, mi]).filter(t => typeof t === 'string' && t.trim().length >= 30 && /\s/.test(t.trim()));   /* 「casual8-prompt.txt」 같은 파일 이름만 적힌 칸은 빼고 */
    const ps = all.map(proseDesign), best = ps.find(p => p.act);
    if (!best) return out;
    out.act = best.act;
    /* 장소 — Place 줄 하나에 장면이 통째 들어간 꼴(「Place: <장소>. <사건> …」)은 첫 문장만 */
    if (best.pl && out.pl && out.pl !== best.pl && (out.pl.indexOf(best.pl) === 0 || ours(out.pl))) out.pl = best.pl;   /* 우리 장소 글이 남은 Place 줄(GPT 가 장면을 따로 지은 컷)도 GPT 장소로 */
    if (!out.pl) out.pl = best.pl || (ps.find(p => p.pl) || {}).pl || '';
    if (!out.fr) out.fr = best.fr || (ps.find(p => p.fr) || {}).fr || '';
    return out;
  }
  const promptText = r => { const g = r.generation || {}; return [g.free_design, g.free_prompt, g.prompt, r.prompt].filter(t => typeof t === 'string').join('\n'); };

  return function detail(scene, rec, card, more) {
    const s = scene && typeof scene === 'object' ? scene : {}, r = rec || {};
    const fd = (r.generation || {}).free_design, gpt = !!(s.sfree || s.xfree) || !!(fd && typeof fd === 'object') || /design the place/i.test(promptText(r));
    const city = cityOf(card), out = {};
    const put = (k, v) => { v = str(v); if (v) out[k] = v; };
    const ownCut = !gpt && !!(s.own || s.placeText);
    const ev = !gpt && !ownCut && s.event ? (C2 && C2.eventRowOf ? C2.eventRowOf(tree2, s.event) : by(tree2.events, s.event)) : null;   /* 사건 컷 — 그 공방 표에 사건이 있을 때만(없으면 예전대로). 틀 사건(「<틀>.<소품>」)도 공용 모듈 eventRowOf 로 푼다 */
    if (gpt) {
      const d = gptDesign(r, more);
      put('pl', d.pl); put('act', d.act); put('fr', d.fr);
      if (out.pl || out.act || out.fr) out.en = 1;
    } else {
      if (ownCut) {
        /* 캐릭터만의 컷 — 장소는 직업 표의 글(영어)이 정하고 장면 장소는 받침일 뿐이라 싣지 않는다. 하는 일은 그 직업 */
        const w = (own[card] || {}).worlds || {}, job = str((r.own || {}).job_ko) || str((w[r.world] || w.all || {}).job_ko);
        put('act', job ? job + ' 일' : '');
      } else { put('pl', placeKo(s.place, card)); put('act', ev ? ko(ev) : actKo(s)); }
      put('fr', FRAME_KO[s.frame] || '');
      put('ex', exprKo(s.expr)); if (!ev) { put('gz', ko(by(tree2.gaze, s.gaze))); put('bd', ko(by(tree2.body, s.body))); } put('cam', ko(by(tree2.camera, s.camera)));
      put('ln', lensKo(s.lens || (s.frame && (tree2.lens || {})[s.frame]) || ''));
      put('lt', ko(by(tree2.light, s.light)));
      if (!ev) put('mo', ko(by(tree2.moments, s.moment)));
      put('cp', ['spot', 'depth', 'view'].map(k => ko(by(tree2[k], s[k]))).filter(Boolean).join(' · '));
      if (s.situ && s.situ !== 'free') put('si', head(inLists('situations', s.situ)));
      if (!ownCut) put('os', ostyleKo(s.ostyle));
    }
    /* 시간 · 철 · 날씨는 자유 설계 컷에도 우리가 정해 싣는다(「Time of day (fixed)」) */
    put('tm', first(city && ko(by(life.times, s.time)), inLists('times', s.time)));
    if (city) { put('ss', ko(by((life.seasons || {})[city], s.season))); put('wt', ko(by((life.weather || {})[city], s.cityWeather))); }
    if (!out.wt) put('wt', ko(by(tree2.weather, s.weather)));
    if (!gpt && !ownCut) put('era', eraKo(s.era));
    put('ar', /^\d+:\d+$/.test(str(s.aspect)) ? s.aspect : '');
    return Object.keys(out).length ? out : null;
  };
};
