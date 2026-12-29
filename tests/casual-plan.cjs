/* 일상컷 묶음 계획기(tools/casual-plan.cjs — 2026-11-09 삼국지 공방 계획기를 원소 꼴로) — 대표 카드 넷 × 사는 세계 × 씨앗 하나가 묶음 규칙을 지키고, 기록이 생성기 꼴이다.
   여덟 장(2026-11-30 — 보통 장면 컷 하나 더 · 전엔 일곱, 2026-11-11) · 정해 둔 세 갈래(노출 한 장 · 나라 안 한 장 · 게임 코스프레 한 장(2026-11-15 — 전엔 상황 노출), 서로 다른 컷) · 네 시대 · 옷 색 · 데니어 · 상황 줄(이제 필수 아님) · 짧은 일상컷 ·
   게임 코스프레 고르기(1회차 assigned — 계획기가 캐릭터를 정한다 · 여자 무게 · 예약도 쓴 것 · 2회차 again · 주인공 하나 재단 겹침 없음 · 다 찬 게임 빠짐 · 세 공방 기록 읽기 · --check 의 generation.cosplay ·
   옛 pick 칸 지시문 그대로 · --recosplay 는 안 그린 칸만 · --recosplay-list) · 옛 묶음(상황 노출 필수 시절) 통과 ·
   자유 설계 칸 둘(옷 자유 · 갈래 자유 — FREE DESIGN 덩어리, 갈래 자유는 노출 갈래 컷과 다른 갈래 · 상황 노출 컷과 다른 상황) · 옛 여섯 장 묶음은 그대로 통과하고 일곱째만 짜진다.
   이미 있는 컷(기록) 위에 모자란 번호만 짜는 것도. node tests/casual-plan.cjs */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), os = require('node:os'), vm = require('node:vm');
const C = require('../tools/casual-plan.cjs');
const R = path.join(__dirname, '..');
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/casual-tree.js', 'lib/casual-tree-v2.js', 'lib/prompt-element.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx);
const P = ctx.window.AtelierPrompt, TS = ctx.window.AtelierSpec;
const D = JSON.parse(fs.readFileSync(path.join(R, 'data/element-design.json'), 'utf8'));
const SJ = JSON.parse(fs.readFileSync(path.join(R, 'data/style.json'), 'utf8')), SHORT = P.casualShortOn(SJ, C.STYLE);
/* 대표 카드 넷 × 씨앗 하나(2026-11-12 검사 정리 — 전엔 카드 열 × 씨앗 둘, 52 묶음 40초). 상황 넷(strap · wet · undone · wind) · adventure · drape 계열 · 데니어 비율이 이 넷에서 다 나온다 */
const keys = P.cards(D), pickKeys = ['fe-magnet', 'h-oil', 'c-graphite', 'c-oil-oillamp'];
for (const k of pickKeys) assert(keys.includes(k), '대표 카드 ' + k);
const SIX = [1, 2, 3, 4, 5, 6], SEVEN = [1, 2, 3, 4, 5, 6, 7], EIGHT = [1, 2, 3, 4, 5, 6, 7, 8], FD = TS.FREE_DESIGN;   /* 새 계획은 여덟 장(2026-11-30) · 일곱 · 여섯은 옛 묶음 */
/* 무늬(2026-11-29 「1~5 다 해줘」 4 — 옷 꾸밈 무늬 축): 옷 색 줄에 「with <무늬>」(색 글에 with 가 있으면 and) — 공용 모듈 patternText */
const C2W = ctx.window.AtelierCasualTreeV2, T2W = C2W.make(JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree-v2.json'), 'utf8')), JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree.json'), 'utf8')));
const patOf = (c, en) => { const p = C2W.patternText(T2W, c, c.color); return p ? (/ with /.test(en) ? ' and ' : ' with ') + p : ''; };
const VARY_SEEN = [];
let n = 0; const wcSeen = { col: 0, det: 0, both: 0 }; const dn = { fit: 0, set: 0 }, situSeen = new Set(), famSeen = new Set(), cosSeen = new Set(), srcSeen = { game: 0, anime: 0 };
for (const key of pickKeys) {
  const card = C.cardOf(key);
  for (const w of card.worlds) for (const seed of [3]) {
    card.world = w;
    const res = C.plan(card, EIGHT, [], { seed, recent: ['a test place — standing'] });
    assert.equal(res.cuts.length, 8, key + ' ' + w + ' 여덟 장(2026-11-30)');
    assert.equal(res.cuts.filter(c => !c.sfree).length, 6, key + ' ' + w + ' 장면 컷 여섯(필수 셋 + 보통 셋)');
    assert.equal(res.cuts.filter(C.isCharEvent).length, 1, key + ' ' + w + ' 인물 사건 딱 한 장(2026-11-30)');
    assert.deepEqual(C.check(res.cuts, card, []), [], key + ' ' + w + ' 묶음 규칙');
    VARY_SEEN.push({ card: { ...card }, world: w, cuts: res.cuts });   /* 새 묶음 판(2026-12-17) — 끝에서 본다 */
    /* 세계컷 색 · 디테일(2026-12-11) — 묶음마다 셋 · 둘(모자라면 있는 만큼), 따로 고른다 · 코스프레 · 자유 설계 칸 없음 · 세계컷 색은 색 고정 옷 없음 · 옷 색 · shade · 무늬 지움 · 한 갈래로 안 몰림 */
    { const okC = res.cuts.filter(C.wcolOk), okD = res.cuts.filter(C.worldOk), col = res.cuts.filter(c => c.wcol), det = res.cuts.filter(c => c.wdet), kinds = xs => new Set(xs.map(C.worldKind)).size;
      assert.equal(col.length, Math.min(C.WCOL_N, okC.length), key + ' ' + w + ' 세계컷 색 넷(되는 컷 ' + okC.length + ')');
      assert.equal(det.length, Math.min(C.WDET_N, okD.length), key + ' ' + w + ' 세계컷 디테일 셋(되는 컷 ' + okD.length + ')');
      assert(col.every(C.wcolOk) && det.every(C.worldOk) && res.cuts.filter(c => c.sfree || C.isCosplay(c)).every(c => !c.wcol && !c.wdet), key + ' ' + w + ' 세계컷 — 코스프레 · 자유 설계 칸 · 색 고정 옷 없음');
      assert(col.every(c => !c.color && !c.shade && !(c.ostyle && c.ostyle.pattern)), key + ' ' + w + ' 세계컷 색 컷엔 옷 색 · shade · 무늬 없음');
      assert(kinds(col) >= Math.min(2, kinds(okC)) && kinds(det) >= Math.min(2, kinds(okD)), key + ' ' + w + ' 세계컷 — 한 갈래로 안 몰림');
      wcSeen.col += col.length; wcSeen.det += det.length; if (col.some(c => c.wdet)) wcSeen.both++; }
    const ex = res.cuts.filter(c => C.EXPOSE_TYPES.includes(C.requiredType(c))), inw = res.cuts.filter(c => C.requiredType(c) === 'nation');
    assert(ex.length && inw.length, key + ' ' + w + ' 정해 둔 갈래 — 노출 한 장 · 나라 안 한 장');
    /* 셋째 필수 — 게임 코스프레 한 장(2026-11-15): 지금 현실 · 무대·환상, 표의 코스프레 장소, 얼굴 클로즈업 아님, 재단 = 옷, 물가면 수영복 재단, 옷 색 · 데니어 · 상황 없음 */
    const cos = res.cuts.filter(C.isCosplay);
    assert.equal(cos.length, 1, key + ' ' + w + ' 게임 코스프레 한 장');
    { const c = cos[0], g = C.cosGame(c.cosplay.game);   /* 게임 / 애니 · 만화 작품(2026-12-01) — 상황 노출은 성인 캐릭터만 받는다 */
      assert(g && ['now', 'fantasy'].includes(c.era) && C.cosPlace(c.place) && c.frame !== 'face_close' && c.cosplay.cut === C.cutOfItem(c.item) && c.item === C.cosItemOf(c.cosplay) && !c.color && !c.denier && !(c.situ && C.cosModest(c.cosplay)) && !c.hair, key + ' ' + w + ' 코스프레 컷 ' + JSON.stringify(c.cosplay) + ' ' + c.place);
      assert.equal(c.cosplay.source, C.cosSourceOf({ game: c.cosplay.game }), key + ' ' + w + ' 코스프레 출처'); srcSeen[c.cosplay.source]++;
      assert(g.many ? (g.characters.some(x => x.name === c.cosplay.character) && !c.cosplay.used) : c.cosplay.character === g.character, key + ' ' + w + ' 코스프레 캐릭터 — 등장인물 많은 게임도 계획기가 정한다(2026-11-16)');
      if (/^water_/.test(c.place)) assert(C.COS_SWIM.includes(c.cosplay.cut), key + ' 물가엔 수영복 재단'); cosSeen.add(c.cosplay.game); }   /* 상황 노출 — 장면 컷 한 장(성인 캐릭터 코스프레 컷도 — 2026-12-01) */
    /* 상황 노출은 필수가 아니다 — 있으면 한 장, 정해 둔 칸 · 코스프레가 아닌 장면 컷에 */
    const si = res.cuts.filter(c => c.situ);
    assert(si.length <= 1, key + ' ' + w + ' 상황 노출 한 장까지');
    if (si.length) { assert(!C.requiredType(si[0]) && (!C.isCosplay(si[0]) || C.cosSituOk(si[0])) && si[0].frame !== 'face_close' && P.situFits(si[0].situ, C.outfitEn(si[0])), key + ' ' + w + ' 상황 컷'); situSeen.add(si[0].situ); }
    res.cuts.forEach(c => famSeen.add(c.ofam));
    { const fr = res.cuts.filter(c => c.ofree); assert.equal(fr.length, 1, key + ' ' + w + ' 옷 자유 한 장(2026-11-09)');
      assert(fr[0].sfree && !fr[0].gfree && !fr[0].situ && !fr[0].place && !fr[0].frame && !fr[0].color && !fr[0].denier, key + ' ' + w + ' 옷 자유 컷 — 장면 통째 자유(2026-11-11)'); }
    { const gf = res.cuts.filter(c => c.gfree); assert.equal(gf.length, 1, key + ' ' + w + ' 갈래 자유 한 장(2026-11-11)');
      const g = gf[0]; assert(g.sfree && !g.ofree && !g.situ && !g.place && !g.color && C.EXPOSE_TYPES.includes(g.gfree) && g.gsitu === 'free', key + ' ' + w + ' 갈래 자유 컷 — 상황은 열기(2026-11-11 「상황도 열어주자」)');
      assert(!ex.some(c => c.ofam === g.gfree), key + ' ' + w + ' 갈래 자유는 노출 갈래 컷과 다른 갈래');
      assert.deepEqual(res.cuts.filter(c => c.sfree).map(c => c.n), [7, 8], '자유 설계 칸은 맨 뒤 번호(여덟 장 — 7 옷 자유 · 8 갈래 자유)');
      assert(g.recent.includes('a test place — standing') && g.recent.length === 7, key + ' 최근 장면 + 같은 묶음 장면 여섯'); }
    assert.equal(new Set(res.cuts.filter(c => !c.sfree).map(c => c.era)).size, 4, key + ' ' + w + ' 네 시대 다');
    { const cs = res.cuts.map(c => c.color).filter(Boolean); assert.equal(new Set(cs).size, cs.length, key + ' ' + w + ' 옷 색 갈래가 겹치지 않는다');
      const sh = res.cuts.map(c => c.shade).filter(Boolean); assert.equal(sh.length, cs.length, key + ' ' + w + ' 색 묶음마다 shade'); assert.equal(new Set(sh).size, sh.length, key + ' ' + w + ' shade 가 겹치지 않는다'); }
    dn.fit += res.cuts.filter(c => P.denierFits(C.outfitEn(c))).length; dn.set += res.cuts.filter(c => c.denier).length;
    for (const c of res.cuts) {
      const rec = C.record(card, w, c);
      assert.equal(rec.file, `${key}_${w}_${C.STYLE}_f_casual${c.n}.webp`);
      assert.equal(rec.record, `records/${key}/${w}-casual${c.n}.${C.STYLE}-ui.json`);
      assert.equal(rec.ref, `${key}_${w}_${C.STYLE}_f.webp`, '참고 그림은 그 세계 그림');
      assert(rec.prompt.length > 500 && rec.treeV === 2 && rec.world === w);
      assert.equal(c.aspect, C.aspectOf(c), key + ' ' + w + ' 칸 ' + c.n + ' 화면비는 aspectFor(2026-11-23)');
      if (SHORT) assert(rec.prompt.includes(TS.CASUAL.short.face) && rec.prompt.includes(TS.CASUAL.short.outputs[c.aspect || '2:3']) && /\n\nStyle: /.test(rec.prompt) && (C.isCosplay(c) ? rec.prompt.includes(TS.CASUAL.cosplay.short.slice(0, 30)) && rec.prompt.includes(C.cosSourceOf(c.cosplay) === 'anime' ? 'that anime or manga character' : 'that game character') : rec.prompt.includes(c.wdet ? TS.CASUAL.worldCut.headwear : TS.CASUAL.short.headwear)) && !/^(?:WARDROBE|ANGLE|OUTPUT|AGE|ANATOMY):/m.test(rec.prompt), '짧은 일상컷');
      const ol = (rec.prompt.match(/^Outfit: .*$/m) || [''])[0], CL = TS.CASUAL.colors.find(x => x.key === c.color);
      if (C.isCosplay(c)) {   /* 코스프레 Outfit 줄 — 목록 글(게임 이름), 원소 옷 줄 없음 */
        const g = C.cosGame(c.cosplay.game), sig = TS.CASUAL.cosplay.signature.replace('{character}', c.cosplay.character);
        assert(ol.includes(' from ' + g.en) && ol.includes(c.cosplay.character) && !ol.startsWith('Outfit: … (') && !rec.prompt.includes('always shows in one small detail') && !/^World (?:colours|detail): /m.test(rec.prompt) && !/-denier yarn|reads clearly at first glance/.test(ol) && /; right now — /.test(ol) === !!c.situ, key + ' 코스프레 Outfit 줄 ' + ol.slice(0, 120));
        assert(rec.prompt.includes(ol + '\n' + sig + C2W.farSignTail(T2W, c) + '\n'), key + ' 상징 소품 줄 — Outfit 줄 바로 뒤(2026-12-01)');   /* 뒤쪽 몸 컷은 줄 끝에 「뒤에서 보이는 것으로만」 꼬리(farSignTail, 2026-12-15 자세 모순 고치기 4) — 그 꼬리를 모르고 깨져 있었다 */
        continue;
      }
      if (c.sfree) {   /* 자유 설계 덩어리 — 장면 줄 없이, 얼굴 · 화풍 · 몸 줄은 그대로 */
        assert(rec.prompt.includes(FD.head + '\nRecent scenes to avoid: ' + c.recent.join('; ') + '.\n' + FD.lines.join('\n') + '\n'), key + ' 자유 설계 덩어리');
        assert(!/^(?:POSTURE|COMPOSITION|PROP|RIGHT HAND|LEFT HAND|BOTH HANDS|EXPRESSION|GAZE|Place: [^…]|Lens)/m.test(rec.prompt), key + ' 장면 줄 없음');
        assert(rec.scene.sfree && !rec.scene.place && !rec.scene.era, key + ' 기록 장면은 트리로 채우지 않는다');
        if (c.ofree) assert(ol.startsWith(FD.outfitFree + ', ') && !rec.prompt.includes('Outfit family (required)'), key + ' 옷 자유 Outfit 줄');
        else {
          assert(ol.startsWith(FD.outfit + ', '), key + ' 갈래 자유 Outfit 줄');
          const fam = JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree.json'), 'utf8')).outfits.find(o => o.key === c.gfree);
          assert(rec.prompt.includes('\nOutfit family (required): ' + TS.FREE_DESIGN.familyNames[c.gfree] + ' — any ' + TS.FREE_DESIGN.familyNames[c.gfree] + ' outfit; ') && rec.prompt.includes('\n' + FD.situFree + '\nOutfit: ') && rec.prompt.includes('prefer one that is not in it'), key + ' 갈래(큰 범위) · 열린 상황 줄(2026-11-11)');
        }
        assert(!/-denier yarn|reads clearly at first glance/.test(ol), key + ' 자유 칸엔 옷 색 · 데니어 없음');
        continue;
      }
      if (P.colorFixed(C.outfitEn(c))) assert(!c.color && !c.shade && !c.wcol, key + ' 색이 박힌 옷엔 색 · 세계컷 색 없음');
      else if (c.wcol) assert(!c.color && !c.shade && !(c.ostyle && c.ostyle.pattern) && rec.scene.wcol === true && !/reads clearly at first glance/.test(ol) && rec.prompt.includes('\n' + (C.refFree(key, w) ? TS.CASUAL.worldCut.colourFree : TS.CASUAL.worldCut.colour.replace('{palette}', P.paletteText(P.card(D, key, { variant: C.refVariant(key, w) }), w))) + '\n'), key + ' 세계컷 색 컷 — 옷 색 줄 대신 World colours 줄(2026-12-11) ' + ol.slice(0, 100));
      else { const SH = CL && CL.shades.find(x => x.key === c.shade);   /* 옷 색은 묶음 안 shade 하나 — 「such as」 예시 나열 없이(2026-11-16) */
        const LN = SH && (CL.line || TS.CASUAL.colorLine).replace('{color}', SH.en + patOf(c, SH.en));   /* 여러 색 묶음(2026-12-07)은 제 line — 옛 묶음은 colorLine */
        assert(SH && ol.includes(LN) && !ol.includes(CL.en) && !/such as/.test(ol) && rec.scene.shade === c.shade, key + ' 옷 색 줄 — shade ' + c.shade + ' ' + ol.slice(0, 160)); }
      assert.equal(rec.prompt.includes('\n' + TS.CASUAL.worldCut.detail + '\n'), !!c.wdet, key + ' ' + c.n + ' 세계컷 디테일 줄은 wdet 컷에만');
      if (c.denier) assert(ol.includes(TS.CASUAL.deniers.find(x => x.key === c.denier).top + '-denier yarn'), key + ' 데니어 줄'); else assert(!/-denier yarn/.test(ol));
      if (c.situ) { const SI = TS.CASUAL.situations.find(x => x.key === c.situ); assert(ol.includes('; right now — ' + SI.en) || (!!SI.enIn && ol.includes('; right now — ' + SI.enIn)), key + ' 상황 줄(실내면 물 튐 글 enIn — 2026-11-13)'); } else assert(!/; right now — /.test(ol));
    }
    n++;
  }
}
assert(situSeen.size >= 2, '상황 둘 넘게(2026-11-15 필수에서 빠짐 · 2026-11-16 일반 컷 한 장에 늘) — ' + [...situSeen]);
assert(cosSeen.size >= 3, '코스프레 게임이 여럿 — ' + [...cosSeen]);
assert(srcSeen.game >= 2 && srcSeen.anime >= 2, '코스프레 출처 — 게임 · 애니 둘 다(2026-12-01) ' + JSON.stringify(srcSeen));
assert(['adventure', 'drape', 'resort', 'workwear'].filter(f => famSeen.has(f)).length >= 1, '새 계열 넷 가운데 하나 넘게(2026-11-13 — 계열이 늘고 장소 종류 조건이 생겨 표본 묶음에 넷이 다 들지는 않는다 · 2026-11-15 장면 컷 한 장이 코스프레로 정해져 둘 → 하나) — ' + [...famSeen]);
assert(dn.fit >= 5 && dn.set / dn.fit > 0.3 && dn.set / dn.fit < 0.9, '데니어 비율 ' + dn.set + '/' + dn.fit);   /* 5 이상(2026-11-27 — 추천이 늘어 난수 길이 바뀌자 카드 넷 · 씨앗 하나 표본에서 딱 5) */
/* 셋째 필수 — 코스프레가 없으면 잡는다 · 옛 묶음(상황 노출 필수 시절 — 코스프레 없이 상황 노출 컷)은 통과 · 옛 다섯 장 묶음은 셋째 없이 맞다 */
{ const cd = C.cardOf('fe'); cd.world = 'fantasy'; const cuts = C.plan(cd, SIX, [], { seed: 4 }).cuts, gen = cuts.find(c => !c.sfree && !C.requiredType(c) && !C.isCosplay(c) && !c.event && c.frame !== 'face_close' && P.situFits('wet', C.outfitEn(c)));   /* 사건 컷은 상황 노출을 안 받는다 — 옛 묶음의 상황 컷도 사건 없음(2026-11-30 가까운 컷도 사건을 받아 사건 컷이 늘었다) */
  assert(cuts.some(C.isCosplay), '여섯 장 묶음에 코스프레');
  const noCos = cuts.filter(c => !C.isCosplay(c)).map(c => { const x = { ...c }; delete x.situ; return x; });
  assert(C.check([...noCos, { ...noCos[0], n: 9, place: noCos[0].place }].slice(0, 6), cd, []).some(e => /게임 코스프레 컷이 없다/.test(e)), '코스프레(옛 묶음은 상황 노출)가 없으면 잡는다');
  /* 옛 묶음 — 코스프레 자리에 상황 노출을 얹은 장면 컷(그때 꼴) */
  const oldSix = cuts.map(c => C.isCosplay(c) ? null : c === gen ? { ...c, situ: 'wet' } : (() => { const x = { ...c }; delete x.situ; return x; })()).filter(Boolean);
  assert(gen, '상황을 얹을 장면 컷');
  assert.deepEqual(C.check(oldSix, cd, []).filter(e => /코스프레|상황/.test(e)), [], '옛 묶음(상황 노출 필수 시절) 통과');
  const more = C.plan(cd, [7, 8], oldSix.map(c => ({ ...c, old: true })), { seed: 6 });
  assert(!more.cuts.some(C.isCosplay), '옛 묶음 위에 더 짜도 코스프레를 더하지 않는다');
  assert.deepEqual(C.check(cuts.filter(c => !C.isCosplay(c)).slice(0, 5).map(c => { const x = { ...c }; delete x.situ; return x; }), cd, []).filter(e => /상황|코스프레/.test(e)), [], '옛 다섯 장 묶음');
  /* 코스프레 컷 규칙 — 얼굴 클로즈업 · 옷 색 · 물가의 코르셋 · 표에 없는 장소 · 재단과 옷이 다름 */
  const cc = cuts.find(C.isCosplay), rest = cuts.filter(c => c !== cc);
  const errs = x => C.check([{ ...cc, ...x }], cd, rest);
  assert.deepEqual(errs({}), [], '코스프레 컷 그대로는 통과');
  assert(errs({ frame: 'face_close' }).some(e => /코스튬이 안 보인다/.test(e)), '얼굴 클로즈업을 잡는다');
  assert(errs({ color: 'vivid' }).some(e => /옷 색 · 데니어/.test(e)), '옷 색을 잡는다');
  assert(errs({ place: 'water_pool', item: 'gc_corset', cosplay: { ...cc.cosplay, cut: 'corset' } }).some(e => /수영복 재단/.test(e)), '물가의 코르셋을 잡는다');
  assert(errs({ place: 'car_seat' }).some(e => /표에 그 계열이 없다/.test(e)), '표에 없는 장소를 잡는다');
  assert(errs({ cosplay: { ...cc.cosplay, cut: cc.cosplay.cut === 'knit' ? 'idol' : 'knit' } }).some(e => /재단/.test(e)), '재단과 옷이 다르면 잡는다');
  assert(C.check([cc, { ...cc, n: 9 }], cd, rest).some(e => /게임 코스프레 cosplay 가 2 번/.test(e)), '코스프레는 묶음에 한 장'); }
/* 게임 코스프레 고르기 — 이 공방 그림 저장소의 기록 + 계획 예약(2026-11-16 「공방별로 따로」 — 읽는 함수는 저장소 목록을 받으니 아래 표본은 여럿 그대로)(pickCosplay · cosplayAgain · cosplayUsage) */
{ const G = C.COSPLAY.games, CUTS = C.COSPLAY.cuts.map(c => c.key);
  /* 다른 게임을 다 채운 기록 — 남은 게임 하나만 고를 수 있게 */
  const full = g => (g.many ? g.characters.map(x => x.name) : [g.character]).flatMap(name => CUTS.map(cut => ({ game: g.key, character: name, cut })));
  const fill = keep => G.filter(g => g.key !== keep).flatMap(full);
  const r0 = () => 0.42, zelda = G.find(g => g.key === 'legend_of_zelda'), sf = G.find(g => g.key === 'street_fighter_2'), SFN = sf.characters.map(x => x.name);
  assert(G.filter(g => g.many).every(g => g.characters.length === g.roster && g.characters.every(x => x.name && typeof x.female === 'boolean')), '등장인물 많은 게임의 목록 — roster = characters 수');
  /* 1. 캐릭터 위주(2026-12-14 사용자 「케릭터 위주로 변경해줘」) — 빈 기록에서 게임이 나오는 비율은 그 게임 캐릭터 무게의 합(여자 2 · 남자 1) 비율.
     LoL 은 주인공 하나 게임(링크 — 남자 1)보다 캐릭터 무게 합만큼 자주, 여자 주인공(라라)은 링크의 두 배쯤 */
  { let x = 123; const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280, cnt = {}, N = 20000; for (let i = 0; i < N; i++) { const k = C.pickCosplay([], rnd).game; cnt[k] = (cnt[k] || 0) + 1; }
    const wOf = g => g.many ? g.characters.reduce((s, c) => s + (c.female ? 2 : 1), 0) : (g.female ? 2 : 1), W = G.reduce((s, g) => s + wOf(g), 0);
    for (const k of ['league_of_legends', 'street_fighter_2', 'tomb_raider']) { const want = wOf(G.find(g => g.key === k)) / W, got = (cnt[k] || 0) / N; assert(Math.abs(got - want) < Math.max(0.01, want * 0.25), `캐릭터 위주 ${k} ${(got * 100).toFixed(2)}% · 기대 ${(want * 100).toFixed(2)}%`); }
    assert(G.every(g => g.many || typeof g.female === 'boolean'), '주인공 하나 게임에 female'); }
  assert.equal(C.pickCosplay(fill('legend_of_zelda'), r0).game, 'legend_of_zelda', '다른 게임이 다 차면 남은 게임');
  /* 2. 주인공 하나 — 안 입은 재단만(하나 빼고 다 입었으면 남은 하나) · 다 입으면 빠진다(재단 스물넷 — 2026-12-01).
     새 선택은 활성 재단만(2026-12-07 재단 → 실제 의상 후보 — 옛 수영복 재단 bikini · one_piece · micro_bikini 는 기록용, 셀 때는 swim 하나로) */
  const ACT = C.COSPLAY.cuts.filter(c => !c.legacy).map(c => c.key), LEG = C.COSPLAY.cuts.filter(c => c.legacy).map(c => c.key);
  assert(JSON.stringify(LEG) === JSON.stringify(['bikini', 'one_piece', 'micro_bikini']) && ACT.includes('swim'), '옛 수영복 재단 셋 · 새 swim');
  const ten = ACT.slice(0, ACT.length - 1).map(cut => ({ game: 'legend_of_zelda', character: 'link', cut }));
  for (let i = 0; i < 5; i++) { const p = C.pickCosplay([...fill('legend_of_zelda'), ...ten], () => (i + 0.5) / 5); assert(p.game === 'legend_of_zelda' && p.character === zelda.character && p.cut === ACT[ACT.length - 1] && p.round === 1, '주인공 하나 재단 겹침 없음 ' + JSON.stringify(p)); }
  /* 옛 수영복 재단 기록(bikini)은 swim 을 입은 것 — 남은 재단은 swim 이 아니다 */
  { const lastNotSwim = ACT.filter(k => k !== 'swim').pop(), oldSwim = [...ACT.filter(k => k !== 'swim' && k !== lastNotSwim), 'bikini'].map(cut => ({ game: 'legend_of_zelda', character: 'Link', cut }));
    for (let i = 0; i < 5; i++) { const p = C.pickCosplay([...fill('legend_of_zelda'), ...oldSwim], () => (i + 0.5) / 5); assert(p.game === 'legend_of_zelda' && p.cut === lastNotSwim, '옛 bikini 기록 = swim 입음 ' + JSON.stringify(p)); } }
  const eleven = CUTS.map(cut => ({ game: 'legend_of_zelda', character: 'Link', cut }));
  assert(C.cosplayFull(zelda, C.cosplayTally(eleven).legend_of_zelda) && C.pickCosplay([...fill('street_fighter_2'), ...eleven], r0).game !== 'legend_of_zelda', '다 찬 게임은 빠진다');
  /* 3. 등장인물 많은 게임 1회차 — 계획기가 목록에서 안 쓴 캐릭터를 정한다(2026-11-16) · 재단은 그 게임에서 덜 쓴 것 · 이름은 글자 크기 · 빈칸 무시 */
  const sfUsed = [{ game: 'street_fighter_2', character: 'chun-li ', cut: CUTS[0] }, { game: 'street_fighter_2', character: 'Cammy', cut: CUTS[1] }];
  for (let i = 0; i < 20; i++) { const p1 = C.pickCosplay([...fill('street_fighter_2'), ...sfUsed], () => (i + 0.5) / 20);
    assert(p1.game === 'street_fighter_2' && SFN.includes(p1.character) && !['Chun-Li', 'Cammy'].includes(p1.character) && p1.round === 1 && !p1.used && !CUTS.slice(0, 2).includes(p1.cut), '1회차 assigned ' + JSON.stringify(p1)); }
  /* 여자 무게 2 · 남자 1 — 4000 번에 여자 비율이 목록 비율보다 높다 */
  { let x = 7; const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280, rest = fill('street_fighter_2'); let fem = 0;
    for (let i = 0; i < 4000; i++) { const p = C.pickCosplay(rest, rnd); if (sf.characters.find(c => c.name === p.character).female) fem++; }
    const listRate = sf.characters.filter(c => c.female).length / sf.characters.length;
    assert(fem / 4000 > listRate * 1.5, `여자 무게 — ${(fem / 40).toFixed(1)}% · 목록 ${(listRate * 100).toFixed(1)}%`); }
  /* 빈 기록에서 오버워치를 20 번 차례로 뽑으면 캐릭터가 겹치지 않는다(같은 배치의 앞 칸을 센다) */
  { const used = fill('overwatch'), got = []; for (let i = 0; i < 20; i++) { const p = C.pickCosplay(used, () => ((i * 0.618) % 1)); got.push(p.character); used.push(p); }
    assert.equal(new Set(got).size, 20, '오버워치 20 번 — 겹침 없음 ' + got.join(', ')); }
  /* 4. 2회차 — 목록을 다 쓰거나 예약했을 때: 덜 입은 캐릭터 · 안 입은 재단 → again · 다 차면 빠진다 */
  const roster = sf.characters.map((c, i) => ({ game: 'street_fighter_2', character: c.name, cut: CUTS[i % 3] })).concat([{ game: 'street_fighter_2', character: SFN[0].toUpperCase(), cut: CUTS[5] }]);
  const p2 = C.pickCosplay([...fill('street_fighter_2'), ...roster], r0), i2 = SFN.indexOf(p2.character);
  assert(p2.game === 'street_fighter_2' && p2.round === 2 && i2 > 0 && p2.cut !== CUTS[i2 % 3], '2회차 again ' + JSON.stringify(p2));
  assert(C.cosplayFull(sf, C.cosplayTally(full(sf)).street_fighter_2) && C.pickCosplay([...fill('overwatch'), ...full(sf)], r0).game === 'overwatch' && C.pickCosplay([...fill(''), ...full(sf)], r0).source === 'anime' && !C.pickCosplay([...fill(''), ...full(sf), ...C.ANIME.games.flatMap(full)], r0), '다 찬 게임은 빠진다 · 게임이 다 차면 애니 · 만화로(2026-12-01) · 둘 다 차면 null');
  /* 지시문 — 계획기가 정한 1회차는 assigned(캐릭터 이름), 2회차는 again */
  const cd = C.cardOf('fe'); cd.world = 'fantasy';
  const cut = C.plan(cd, SEVEN, [], { seed: 3, cosplayUsed: [...fill('street_fighter_2'), ...sfUsed] }).cuts.find(C.isCosplay);
  assert(cut.cosplay.game === 'street_fighter_2' && SFN.includes(cut.cosplay.character) && !['Chun-Li', 'Cammy'].includes(cut.cosplay.character) && cut.cosplay.round === 1 && !cut.cosplay.again && !C.againPrompt(cd, 'fantasy', cut), '계획기가 쓴 기록대로 — 1회차 칸에 캐릭터');
  const pp = C.record(cd, 'fantasy', cut).prompt;
  /* 의상 후보(2026-12-07) — 옷은 고른 후보 gc_<재단>__<옷>(cosplay.outfit 스냅샷), 지시문은 「… cosplay of X from Y, reinterpreted as <옷>; retain …」(variant). 원작 그대로(faithful)는 후보가 없어 assigned 꼴 */
  const co = cut.cosplay.outfit, sfx = { '{character}': cut.cosplay.character, '{game}': 'Street Fighter II', '{outfit}': co && co.en, '{cut}': C.COSPLAY.cuts.find(c => c.key === cut.cosplay.cut).en }, fillT = t => t.replace(/\{\w+\}/g, k => sfx[k]);
  assert(cut.cosplay.cut === 'faithful' ? !co && cut.item === 'gc_faithful' : co && cut.item === co.key && cut.item.startsWith('gc_' + cut.cosplay.cut + '__'), '1회차 칸의 옷 = 고른 의상 후보 ' + cut.item);
  assert(pp.includes('\nOutfit: ' + fillT(co ? C.COSPLAY.text.variant : C.COSPLAY.text.assigned)) && !pp.includes('of your choice'), '1회차 assigned 지시문(의상 후보면 variant)');
  /* 옛 계획의 pick 칸(캐릭터 빈 칸) — 지시문 · 2회차 몫은 그대로. 옛 계획이라 옷은 옛 재단 옷 gc_<재단>(의상 후보 없음) */
  const { event: _ev, ...cut0 } = cut;   /* 옛 칸은 사건 없이(2026-12-14 — 캐릭터 위주로 씨앗이 바뀌니 이 칸에 무대 인이어 사건이 얹혀, 옛 재단 옷과 사건 옷 조건이 어긋났다) */
  const oldPick = { ...cut0, item: 'gc_' + cut.cosplay.cut, cosplay: { game: 'street_fighter_2', character: '', cut: cut.cosplay.cut, round: 1, used: ['Cammy', 'Chun-Li'] } };
  const a1 = { ...oldPick, cosplay: C.withAgain(oldPick.cosplay, sfUsed, cut.place, r0) };
  assert(a1.cosplay.again && ['chun-li', 'Cammy'].includes(a1.cosplay.again.character), '옛 pick 칸의 2회차 몫');
  assert(C.record(cd, 'fantasy', oldPick).prompt.includes('Outfit: … (a daring adult cosplay of one character of your choice from Street Fighter II — not any of these already used: Cammy, Chun-Li;') && C.againPrompt(cd, 'fantasy', a1).includes('a daring adult cosplay of ' + a1.cosplay.again.character + ' from Street Fighter II'), '옛 pick 칸 지시문 그대로 · 2회차 몫 지시문');
  /* 세 공방 기록 + 예약 읽기 — generation.cosplay 먼저, 없으면 scene.cosplay 의 character 가 찬 것 · 계획 파일의 cosplay(그린 번호는 빼고, replan 이 이긴다) · pkm 예약(나이와 상관없이 — 2026-11-16, 등록된 캐릭터는 빼고) */
  const tmpR = fs.mkdtempSync(path.join(os.tmpdir(), 'cosplay-use-'));
  try {
    const put = (f, x) => { fs.mkdirSync(path.dirname(path.join(tmpR, f)), { recursive: true }); fs.writeFileSync(path.join(tmpR, f), JSON.stringify(x)); };
    put('a-img/records/x/fantasy-casual3.s-ui.json', { scene: { cosplay: { game: 'overwatch', character: '', cut: 'idol' } }, generation: { cosplay: { game: 'overwatch', character: 'Tracer', cut: 'idol' } } });
    put('a-img/records/x/mecha-casual3.s-ui.json', { scene: { cosplay: { game: 'overwatch', character: '', cut: 'knit' } } });
    put('b-img/records/y-2026/casual4-ui.json', { scene: { cosplay: { game: 'tomb_raider', character: 'Lara Croft', cut: 'corset' } } });
    const pc = (n, game, character, cut) => ({ n, ofam: 'game_cosplay', cosplay: { game, character, cut, round: 1 } });
    put('a-img/records/x/fantasy-casual-plan.json', { card: 'x', world: 'fantasy', cuts: [pc(3, 'overwatch', 'Mercy', 'idol')] });   /* 3번은 그렸다 — 안 센다 */
    put('a-img/records/x/steampunk-casual-plan.json', { card: 'x', world: 'steampunk', cuts: [pc(3, 'overwatch', 'Kiriko', 'knit'), pc(4, 'overwatch', '', 'knit')] });   /* 빈 캐릭터(옛 pick)는 안 센다 */
    put('a-img/records/x/steampunk-casual3-replan.json', { card: 'x', world: 'steampunk', cuts: [pc(3, 'street_fighter_2', 'Ryu', 'bikini')] });   /* 다시 짠 것이 이긴다 */
    put('a-img/records/x/steampunk-casual-plan.initial.json', { card: 'x', world: 'steampunk', cuts: [pc(5, 'overwatch', 'Ana', 'knit')] });   /* 지난 판 */
    put('a-img/records/z/mecha-casual-plan.json', { card: 'z', world: 'mecha', cuts: [pc(2, 'overwatch', 'Sombra', 'lingerie')] });
    const now = Date.parse('2026-11-16T10:00:00Z');
    put('b-img/records/casual-ledger.json', { entries: [{ card: '등록됨', status: 'done', cuts: [] }] });
    put('b-img/records/casual-reservations/s1.json', { session: 's1', characters: [{ card: '피카', at: '2026-11-16T09:00:00Z', cuts: [{ cut: 2, cosplay: { game: 'overwatch', character: 'D.Va', cut: 'bikini' } }] },
      { card: '등록됨', at: '2026-11-16T09:00:00Z', cuts: [{ cut: 2, cosplay: { game: 'overwatch', character: 'Ashe', cut: 'bikini' } }] },
      { card: '옛예약', at: '2026-11-14T09:00:00Z', cuts: [{ cut: 2, cosplay: { game: 'overwatch', character: 'Echo', cut: 'bikini' } }] }] });
    const roots = [path.join(tmpR, 'a-img'), path.join(tmpR, 'b-img'), path.join(tmpR, 'none')], row = x => x.game + '/' + x.character + '/' + x.cut + (x.plan ? '*' : '');
    const u = C.cosplayUsage(roots, { now });
    assert.deepEqual(u.map(row).sort(), ['overwatch/D.Va/bikini*', 'overwatch/Echo/bikini*', 'overwatch/Sombra/lingerie*', 'overwatch/Tracer/idol', 'street_fighter_2/Ryu/bikini*', 'tomb_raider/Lara Croft/corset'], '기록 + 예약 읽기(오래된 pkm 예약 Echo 도 센다 — 2026-11-16 pkm · 삼국지와 같게) ' + JSON.stringify(u.map(row)));
    assert.deepEqual(C.cosplayUsage(roots, { now, plans: false }).map(row).sort(), ['overwatch/Tracer/idol', 'tomb_raider/Lara Croft/corset'], '기록만');
    assert(!C.cosplayUsage(roots, { now, skip: ['z|mecha'] }).some(x => x.character === 'Sombra'), '지금 다시 짜는 카드 · 세계의 옛 계획은 안 센다');
    /* 예약 — 계획 파일에만 있는 캐릭터가 빠진다: 스트리트 파이터의 남은 둘(Ryu · Guile) 가운데 Ryu 는 예약 → 늘 Guile */
    const sfRest = SFN.filter(nm => !['Ryu', 'Guile'].includes(nm)).map(nm => ({ game: 'street_fighter_2', character: nm, cut: 'knit' }));
    for (let i = 0; i < 6; i++) assert.equal(C.pickCosplay([...fill('street_fighter_2'), ...sfRest, ...u], () => (i + 0.5) / 6).character, 'Guile', '예약한 캐릭터는 빠진다');
    { const recOnly = C.cosplayUsage(roots, { now, plans: false }), got = new Set(); for (let i = 0; i < 12; i++) got.add(C.pickCosplay([...fill('street_fighter_2'), ...sfRest, ...recOnly], () => (i + 0.5) / 12).character);
      assert.deepEqual([...got].sort(), ['Guile', 'Ryu'], '예약을 빼면 Ryu 도 후보'); }
    assert.deepEqual(C.COSPLAY_ROOTS.map(d => path.basename(d)), ['element-atelier-img'], '이 공방 그림 저장소만');
    assert(C.cosplayReposOk({ 'cosplay-usage': 'none' }), '--cosplay-usage 를 주면 저장소 확인을 건너뛴다');
    /* 주인공 하나 게임은 기록 이름이 달라도(Geralt · Geralt of Rivia) 그 주인공으로 센다 — 같은 재단이 다시 안 나온다 */
    { const T = C.cosplayTally([{ game: 'witcher_3', character: 'Geralt', cut: 'one_piece' }, { game: 'witcher_3', character: 'Geralt of Rivia', cut: 'bikini' }]).witcher_3;
      assert.equal(Object.keys(T.chars).length, 1, '주인공 이름 하나로 ' + JSON.stringify(Object.keys(T.chars))); }
  } finally { fs.rmSync(tmpR, { recursive: true, force: true }); }
  /* --check — 코스프레 칸은 그린 코스프레(generation.cosplay)가 기록에 있어야 한다 */
  const tmpC = fs.mkdtempSync(path.join(os.tmpdir(), 'cosplay-check-'));
  try {
    const all = C.plan(cd, SEVEN, [], { seed: 3, cosplayUsed: [...fill('street_fighter_2'), ...sfUsed] }).cuts;
    const put = (gen, swap = null) => { for (const c0 of all) { const c = swap && C.isCosplay(c0) ? swap : c0, rec = C.record(cd, 'fantasy', c); rec.generation = c.sfree ? { free_prompt: 'FREE DESIGN: x\nPlace: a pier.\nActivity: fishing\nPose: sitting\nFraming: wide\nOutfit: a dress' } : C.isCosplay(c) ? gen : {}; fs.writeFileSync(path.join(tmpC, `fantasy-casual${c.n}.${C.STYLE}-ui.json`), JSON.stringify(rec)); } };
    const run = () => require('node:child_process').spawnSync(process.execPath, [path.join(R, 'tools/casual-plan.cjs'), 'fe', '--world', 'fantasy', '--check', tmpC], { encoding: 'utf8' });
    put({}); let o = run(); assert(o.status === 1 && /그린 코스프레가 기록에 없다/.test(o.stdout), '--check 가 빈 generation.cosplay 를 잡는다');
    const other = SFN.find(nm => nm !== cut.cosplay.character);
    put({ cosplay: { game: 'street_fighter_2', character: other, cut: cut.cosplay.cut } }); o = run(); assert(o.status === 1 && /정해 둔 코스프레는/.test(o.stdout), '--check 가 정해 둔 것과 다른 캐릭터를 잡는다');
    put({ cosplay: { game: 'street_fighter_2', character: cut.cosplay.character, cut: cut.cosplay.cut } }); o = run(); assert.equal(o.status, 0, '--check 통과(정해 둔 캐릭터) ' + o.stdout);
    /* 옛 pick 칸 — 그리는 쪽이 채운 새 캐릭터 · 2회차 몫 */
    put({ cosplay: { game: 'street_fighter_2', character: a1.cosplay.used.find(x => x.toLowerCase() !== a1.cosplay.again.character.toLowerCase()), cut: cut.cosplay.cut } }, a1); o = run(); assert(o.status === 1 && /이미 쓴 캐릭터/.test(o.stdout), '--check 가 옛 pick 칸의 이미 쓴 캐릭터를 잡는다');
    put({ cosplay: { game: 'street_fighter_2', character: 'Ryu', cut: cut.cosplay.cut } }, a1); o = run(); assert.equal(o.status, 0, '--check 통과(옛 pick — 새 캐릭터) ' + o.stdout);
  } finally { fs.rmSync(tmpC, { recursive: true, force: true }); }
  /* --recosplay — 계획 파일의 안 그린 코스프레 칸만 다시 정한다(장소가 받는 재단) · 그린 칸 · 다른 칸은 그대로 · --recosplay-list */
  const tmpP = fs.mkdtempSync(path.join(os.tmpdir(), 'recosplay-'));
  try {
    const dir = path.join(tmpP, 'img', 'records', 'fe'), out = path.join(tmpP, 'out'); fs.mkdirSync(dir, { recursive: true });
    const plans = {};
    for (const [w, seed] of [['fantasy', 3], ['steampunk', 4]]) { const cw = C.cardOf('fe'); cw.world = w;
      const cuts = C.plan(cw, SEVEN, [], { seed }).cuts.map(c => C.isCosplay(c) ? { ...c, cosplay: { game: 'overwatch', character: '', cut: c.cosplay.cut, round: 1, used: ['Tracer'] } } : c);
      plans[w] = { card: 'fe', world: w, seed, tree: 2, style: C.STYLE, required: '', slots: SEVEN, fresh: false, cuts };
      fs.writeFileSync(path.join(dir, `${w}-casual-plan.json`), JSON.stringify(plans[w], null, 1) + '\n'); }
    const sn = plans.steampunk.cuts.find(C.isCosplay).n;
    fs.writeFileSync(path.join(dir, `steampunk-casual${sn}.${C.STYLE}-ui.json`), JSON.stringify({ scene: plans.steampunk.cuts.find(C.isCosplay), generation: { cosplay: { game: 'overwatch', character: 'Mercy', cut: 'idol' } } }));   /* 스팀펑크 코스프레 칸은 그렸다 */
    const cli = (...a) => require('node:child_process').spawnSync(process.execPath, [path.join(R, 'tools/casual-plan.cjs'), ...a], { encoding: 'utf8' });
    let o = cli('--recosplay-list', '--img', path.join(tmpP, 'img'));
    assert(o.status === 0 && o.stdout.includes(`fe\tfantasy\t${plans.fantasy.cuts.find(C.isCosplay).n}\toverwatch/`) && !o.stdout.includes('steampunk'), '--recosplay-list — 안 그린 pick 칸만 ' + o.stdout);
    o = cli('fe', '--world', 'all', '--recosplay', '--records', dir, '--cosplay-usage', 'none', '--seed', '5', '--out', out);
    assert.equal(o.status, 0, '--recosplay ' + o.stderr);
    const after = w => JSON.parse(fs.readFileSync(path.join(dir, `${w}-casual-plan.json`), 'utf8'));
    const fa = after('fantasy'), was = plans.fantasy.cuts.find(C.isCosplay), now = fa.cuts.find(C.isCosplay), gm = G.find(g => g.key === now.cosplay.game);
    assert(now.n === was.n && now.cosplay.character && (gm.many ? gm.characters.some(x => x.name === now.cosplay.character) : now.cosplay.character === gm.character) && now.item === C.cosItemOf(now.cosplay) && (now.cosplay.outfit ? now.item === now.cosplay.outfit.key && now.item.startsWith('gc_' + now.cosplay.cut + '__') : now.item === 'gc_' + now.cosplay.cut) && now.place === was.place && now.preset === was.preset && !now.cosplay.used, '안 그린 칸 — 새 규칙의 캐릭터 ' + JSON.stringify(now.cosplay));
    assert(C.cosPlace(now.place) && (!/^water_/.test(now.place) || C.COS_SWIM.includes(now.cosplay.cut)), '장소가 받는 재단');
    assert.deepEqual(fa.cuts.filter(c => c.n !== was.n), JSON.parse(JSON.stringify(plans.fantasy.cuts.filter(c => c.n !== was.n))), '다른 칸은 그대로');
    assert(fa.recosplay && fa.recosplay[0].n === was.n && fa.recosplay[0].was.character === '', '다시 정한 기록');
    assert.deepEqual(after('steampunk'), JSON.parse(JSON.stringify(plans.steampunk)), '그린 칸만 있는 계획은 그대로');
    const pr = fs.readFileSync(path.join(out, `fantasy-casual${was.n}-prompt.txt`), 'utf8');
    assert(pr.includes(' a daring adult cosplay of ' + now.cosplay.character + ' from ' + gm.en) && !pr.includes('of your choice'), '--out 에 새 지시문');
    o = cli('--recosplay-list', '--img', path.join(tmpP, 'img')); assert(/pick 칸 없음/.test(o.stdout), '다시 정한 뒤 목록이 빈다');
    /* 물가 장소면 수영복 재단만 */
    const wc = C.recosplayCut(cd, 'fantasy', { ...was, place: 'water_pool', era: 'now' }, [], r0); assert(wc && C.COS_SWIM.includes(wc.cosplay.cut), '물가면 수영복 재단 ' + JSON.stringify(wc && wc.cosplay));
  } finally { fs.rmSync(tmpP, { recursive: true, force: true }); }
  console.log('PASS 게임 코스프레 고르기: 무게 고르기 · 주인공 하나 재단 겹침 없음 · 다 찬 게임 빠짐 · 1회차 assigned(목록 안 · 쓴/예약 아님) · 여자 무게 · 오버워치 20 번 겹침 없음 · 2회차 again · 기록 + 예약 읽기 · 옛 pick 지시문 · --check · --recosplay(안 그린 칸만) · --recosplay-list');
}
/* 옛 여섯 장 묶음(갈래 자유 없이)은 그대로 통과하고, 다음 계획 때 일곱째 칸만 짜진다 · 새 규칙을 잡는다 */
{ const cd = C.cardOf('au'); cd.world = 'fantasy'; const all = C.plan(cd, SEVEN, [], { seed: 8 }).cuts, six = all.filter(c => !c.gfree);
  assert.deepEqual(C.check(six, cd, []), [], '옛 여섯 장 묶음 통과');
  const old = six.map(c => ({ ...c, old: true })), more = C.plan(cd, [7], old, { seed: 2 });
  assert.equal(more.cuts.length, 1); assert(more.cuts[0].n === 7 && more.cuts[0].gfree && more.cuts[0].sfree, '일곱째 칸만 — 갈래 자유');
  assert.deepEqual(C.check(more.cuts, cd, old), [], '옛 여섯 장 + 일곱째');
  /* 옛 일곱 장 묶음(2026-11-30 전 — 장면 컷 다섯 + 6 옷 자유 · 7 갈래 자유)은 그대로 통과 · 여덟 장 새 묶음은 장면 컷 여섯 + 7 · 8 자유 설계 */
  assert.deepEqual(C.check(all, cd, []), [], '옛 일곱 장 묶음 통과'); assert.deepEqual(all.filter(c => c.sfree).map(c => c.n), [6, 7], '옛 일곱 장 — 자유 설계 칸 6 · 7');
  assert.equal(C.CASUAL_N, 8, '새 계획 여덟 장');
  { const reg = C.registered(cd, 'fantasy'); if (!reg.length) assert.deepEqual(C.freeSlots(cd, 'fantasy'), EIGHT, '새 판에 일상컷이 없는 세계 — 빈 칸 여덟'); }
  const g = all.find(c => c.gfree), ex = all.find(c => C.EXPOSE_TYPES.includes(C.requiredType(c)));
  assert(C.check([{ ...g, gfree: ex.ofam }], cd, six).some(e => /노출 갈래 컷과 같다/.test(e)), '같은 갈래를 잡는다');
  const sixS = six.map(c => ({ ...c })), gen = sixS.find(c => !c.sfree && !C.requiredType(c) && !C.isCosplay(c)); sixS.forEach(c => delete c.situ); gen.situ = 'wet';
  assert(C.check([{ ...g, gsitu: 'wet' }], cd, sixS).some(e => /상황 노출 컷과 같다/.test(e)), '같은 상황을 잡는다');
  assert(C.check(six.concat([{ ...six[0], n: 7, place: 'x' }]).slice(0, 7).map((c, i) => ({ ...c, n: i + 1 })), cd, []).some(e => /갈래 자유 컷이 없다/.test(e)), '일곱 장에 갈래 자유가 없으면 잡는다');
  /* 실제 그림 저장소의 여섯 장 묶음 */
  const img = path.join(R, '../element-atelier-img/records/cl');
  if (fs.existsSync(img)) { const c2 = C.cardOf('cl'); c2.world = 'fantasy'; const o = C.oldCuts(img, c2, 'fantasy'); if (o.length === 6) { const m = C.plan(c2, [7], o, { seed: 1 }); assert(m.cuts.length === 1 && m.cuts[0].gfree, '그림 저장소의 여섯 장 위에 일곱째'); } }
  assert.equal(C.freeText('FREE DESIGN: x\nPlace: a rooftop greenhouse.\nActivity: repotting a fern\nPose: …'), 'a rooftop greenhouse — repotting a fern'); assert.equal(C.freeText('Place: …\nActivity: …'), ''); }
/* 이미 있는 두 장 위에 세 장 */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'casual-plan-'));
try {
  const card = C.cardOf(keys[1]); card.world = card.worlds[0];
  const first = C.plan(card, [1, 2], [], { seed: 5 });
  for (const c of first.cuts) fs.writeFileSync(path.join(tmp, `${card.world}-casual${c.n}.${C.STYLE}-ui.json`), JSON.stringify(C.record(card, card.world, c)));
  const old = C.oldCuts(tmp, card, card.world);
  assert.equal(old.length, 2);
  const more = C.plan(card, [3, 4, 5], old, { seed: 9 });
  assert.deepEqual(C.check(more.cuts, card, old), []);
  assert.equal(new Set([...old, ...more.cuts].map(c => c.place)).size, 5, '장소가 있는 컷과도 다르다');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
/* 같은 입력 · 씨앗이면 같은 답, 그림 저장소 기록에서 센다 */
{ const card = C.cardOf('fe'); card.world = 'fantasy';
  assert.deepEqual(C.plan(card, [1, 2, 3], [], { seed: 7 }).cuts, C.plan(card, [1, 2, 3], [], { seed: 7 }).cuts, '같은 답');
  const img = path.join(R, '../element-atelier-img/records');
  if (fs.existsSync(img)) { const u = C.sceneUsage(img, 'fe'); assert(Object.keys(u.place).length > 10 && Object.keys(u.preset).length > 10, '그림 저장소 기록에서 센다');
    const rc = C.recentScenes(img); assert(rc.length === 8 && rc.every(x => typeof x === 'string' && x.length < 300), '최근 장면 여덟 — ' + rc.join(' | ')); } }
/* 기질(2026-12-03 — data/temper-cast.json 에 있는 카드면 계획 끝에 반응을 적는다 · 보여 주는 줄에 「기질」 · 같은 씨앗 같은 답 · --check 그대로) */
/* 세계컷 색 · 디테일(2026-12-11 사용자 「1,2,3 다 해줘」) — 고른 안의 팔레트 글 · GPT 설계 글 · 디테일 컷 머리 장식 줄 · 표시 없는 옛 장면은 그대로 · 긴 꼴 · 구조판 · 이미 있는 컷의 표시 · 90번 · 계획 파일 */
{ const WC = TS.CASUAL.worldCut, tree = JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree.json'), 'utf8')), tree2 = JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree-v2.json'), 'utf8'));
  assert(wcSeen.col >= C.WCOL_N * n - C.WCOL_N && wcSeen.det >= C.WDET_N * n - C.WDET_N && wcSeen.both >= 1, '세계컷 색 · 디테일 표본 ' + JSON.stringify(wcSeen) + ' / ' + n + ' 묶음');
  const key = 'fe-steel', w = 'fantasy', cd = C.cardOf(key); cd.world = w;
  const base = C.plan(cd, EIGHT, [], { seed: 5 }).cuts.find(c => C.wcolOk(c) && !c.situ && !c.event);
  assert(base, '세계컷 표본 컷');
  const bare = { ...base }; delete bare.wcol; delete bare.wdet; delete bare.n;
  const opt = o => ({ world: w, style: C.STYLE, tree, tree2, cosplay: C.COSPLAY, n: 3, ...o }), build = (sc, o) => P.buildCasual(D, SJ, key, sc, opt(o));
  const old = build(bare, {});
  assert(!/^World (?:colours|detail): /m.test(old) && old.includes(TS.CASUAL.short.headwear) && !old.includes(WC.long), '표시 없는 옛 장면 — 세계컷 줄 없음 · 머리 장식 줄 그대로');
  /* 우리 1안 · 2안 — 그 안의 팔레트 글(paletteText), GPT 설계 — 글 없이 첨부 그림만 */
  const pal1 = P.paletteText(P.card(D, key, { variant: 1 }), w), pal2 = P.paletteText(P.card(D, key, { variant: 2 }), w);
  assert(pal1 && pal2 && pal1 !== pal2, '1안 · 2안 팔레트 글이 다르다');
  const sc = { ...bare, wcol: true }, v1 = build(sc, { variant: 1 }), v2 = build(sc, { variant: 2 }), gpt = build(sc, { refFree: true });
  assert(v1.includes('\n' + WC.colour.replace('{palette}', pal1) + '\n') && v2.includes('\n' + WC.colour.replace('{palette}', pal2) + '\n'), '세계컷 색 — 고른 안의 팔레트 글');
  assert(gpt.includes('\n' + WC.colourFree + '\n') && !gpt.includes(pal1) && !gpt.includes(pal2), '세계컷 색 — GPT 설계는 팔레트 글 없이 첨부 그림만');
  assert(/the attached image/.test(WC.colour) && /the attached image/.test(WC.colourFree), '팔레트 글이 있어도 첨부 그림의 옷 조합이라고 말한다');
  { const L = v1.split('\n'), i = L.findIndex(l => /^Outfit: /.test(l)); assert(i >= 0 && /^World colours: /.test(L[i + 1]) && !/reads clearly at first glance/.test(L[i]), '세계컷 색 — Outfit 줄 바로 뒤 · 옷 색 줄 없음'); }
  const withColor = build({ ...sc, color: bare.color || 'vivid', shade: bare.shade }, { variant: 1 });
  assert(!/reads clearly at first glance/.test((withColor.match(/^Outfit: .*$/m) || [''])[0]), '세계컷 색이면 남은 옷 색 묶음은 싣지 않는다(색 두 벌 없음)');
  /* 디테일 — 한 줄 + 머리 장식 줄이 「물건은 두고 무늬 하나만」 판. 옷 색은 그대로 */
  const dt = build({ ...bare, wdet: true }, {});
  assert(dt.includes('\n' + WC.detail + '\n') && dt.includes(WC.headwear) && !dt.includes(TS.CASUAL.short.headwear), '세계컷 디테일 줄 · 머리 장식 줄');
  assert.equal(dt.replace('\n' + WC.detail, '').replace(WC.headwear, TS.CASUAL.short.headwear), old, '세계컷 디테일 — 다른 줄은 한 글자도 안 바뀐다(옷 색 그대로)');
  /* 색 고정 옷 · 코스프레 · 자유 설계 칸엔 줄이 없다(장면에 표시가 남아 있어도) */
  assert(!/^World (?:colours|detail): /m.test(build({ ...bare, outfit: 'a black slip dress', wcol: true }, {})), '색 고정 옷 — 세계컷 색 없음');
  { const fr = C.plan(cd, EIGHT, [], { seed: 5 }).cuts.find(c => c.sfree); assert(!/^World (?:colours|detail): /m.test(build({ ...fr, wcol: true, wdet: true }, {})), '자유 설계 칸 — 세계컷 줄 없음'); }
  /* 긴 꼴(casualShort: false) — SCENE 에 두 줄 + WARDROBE 뒤 예외 줄, 구조판 — 색 칸 · 상의 칸 */
  { const SL = JSON.parse(JSON.stringify(SJ)), st = SL.styles[C.STYLE], ver = st.versions.find(x => x.v === st.current); ver.casualShort = false;
    const lg = P.buildCasual(D, SL, key, { ...sc, wdet: true }, opt({ variant: 1 })), lo = P.buildCasual(D, SL, key, bare, opt({}));
    assert(/^SCENE \(chosen\):/m.test(lg) && lg.includes('\n' + WC.colour.replace('{palette}', pal1) + '\n' + WC.detail + '\n') && lg.includes(WC.long) && !lo.includes(WC.long), '긴 꼴 세계컷 줄 · 예외 줄');
    assert(lo.includes('always shows in exactly one small accessory'), '긴 꼴 DESIGN — 늘 한 군데(3)');
    const sk = Object.keys(SJ.styles).find(k => P.casualShortOn(SJ, k) === false && (SJ.styles[k].versions.find(x => x.v === SJ.styles[k].current) || {}).format === 'structured');
    if (sk) { const sv = P.buildCasual(D, SJ, key, { ...sc, wdet: true }, opt({ style: sk, variant: 1 }));
      assert(sv.includes(WC.colour.replace('{palette}', pal1).replace(/^World colours: /, '').replace(/\.$/, '')) && sv.includes(WC.detail.replace(/^World detail: /, '').replace(/\.$/, '')) && !/World (?:colours|detail): /.test(sv), '구조판 — 세계컷 줄이 색 칸 · 상의 칸에'); } }
  /* 3 — 원소 줄은 늘 한 군데(짧은 꼴) */
  assert(old.includes(TS.CASUAL.short.legend.replace('{traits}', P.card(D, key).nation.traits.en.trim())) && /always shows in one small detail/.test(TS.CASUAL.short.legend), '원소 줄 — 늘 한 군데(2026-12-11 3)');
  /* 이미 있는 컷의 표시도 센다 · 한 갈래로 몰리지 않는다 · 같은 씨앗 같은 답 */
  { const mk = (k, i) => ({ n: i, ofam: 'everyday', item: '', frame: k === 'far' ? 'full_body' : 'chest_up' });
    const pool = [mk('far', 1), mk('far', 2), mk('far', 3), mk('near', 4)], cuts1 = JSON.parse(JSON.stringify(pool)), cuts2 = JSON.parse(JSON.stringify(pool));
    C.worldize(cuts1, [{ wcol: true }, { wcol: true }, { wdet: true }], () => 0.3); C.worldize(cuts2, [{ wcol: true }, { wcol: true }, { wdet: true }], () => 0.3);
    assert.deepEqual(cuts1, cuts2, '같은 난수 같은 답');
    assert.equal(cuts1.filter(c => c.wcol).length, C.WCOL_N - 2, '이미 있는 세계컷 색 둘 — 새 칸엔 남은 몫'); assert.equal(cuts1.filter(c => c.wdet).length, C.WDET_N - 1, '이미 있는 디테일 하나 — 새 칸엔 남은 몫');
    assert(cuts1.filter(c => c.wcol).some(c => c.frame === 'chest_up') && cuts1.filter(c => c.wdet).some(c => c.frame === 'chest_up'), '두 장이면 먼 컷 · 가까운 컷 하나씩(한 갈래로 안 몰림)');
    const few = [mk('far', 1)]; C.worldize(few, [], () => 0.5); assert(few[0].wcol && few[0].wdet, '되는 컷이 모자라면 있는 만큼'); }
  /* 90번 — 직업 옷 글이 색을 적었으면(colorFixed) 그대로, 아니면 늘 세계컷 색 */
  { const OWN = JSON.parse(fs.readFileSync(path.join(R, 'data/casual-own.json'), 'utf8')), rows = [];
    for (const [k, v] of Object.entries(OWN.cards)) for (const [ww, r] of Object.entries(v.worlds || {})) rows.push({ k, w: ww, fixed: P.colorFixed(r.outfit.bold) });
    for (const fx of [true, false]) { const r = rows.find(x => x.fixed === fx); if (!r) continue; const oc0 = C.cardOf(r.k); oc0.world = r.w; const oc = C.ownWorld(C.ownCut(oc0, r.w, 'bold', () => 0.4));
      assert.equal(!!oc.wcol, !fx, '90번 ' + r.k + ' ' + r.w + ' — 색 고정 옷이면 세계컷 색 없음(' + fx + ')'); assert(!oc.color && !oc.shade);
      if (!fx) assert(/^World colours: /m.test(C.record(oc0, r.w, oc).prompt) && C.record(oc0, r.w, oc).scene.wcol === true, '90번 기록 장면 · 지시문에 세계컷 색'); } }
  /* 계획 파일 · 기록 — 표시가 남는다 */
  { const cp = require('node:child_process'), tmpW = fs.mkdtempSync(path.join(os.tmpdir(), 'wcut-plan-'));
    try { fs.mkdirSync(path.join(tmpW, 'rec'));
      const r = cp.spawnSync(process.execPath, [path.join(R, 'tools/casual-plan.cjs'), key, '--world', w, '--fresh', '--records', path.join(tmpW, 'rec'), '--usage', 'none', '--cosplay-usage', 'none', '--shade-usage', 'none', '--seed', '5', '--out', path.join(tmpW, 'o')], { encoding: 'utf8' });
      assert.equal(r.status, 0, '세계컷 계획 ' + r.stderr);
      const pj = JSON.parse(fs.readFileSync(path.join(tmpW, 'o/plan.json'), 'utf8'));
      assert(pj.cuts.some(c => c.wcol) && pj.cuts.some(c => c.wdet) && / · 세계컷 색/.test(r.stdout) && / · 세계컷 디테일/.test(r.stdout), '계획 파일 · 보여 주는 줄에 세계컷 표시');
      for (const c of pj.cuts) { const rec = JSON.parse(fs.readFileSync(path.join(tmpW, 'o', `${w}-casual${c.n}.${C.STYLE}-ui.json`), 'utf8'));
        assert.equal(!!rec.scene.wcol, !!c.wcol, c.n + ' 기록 장면 wcol'); assert.equal(!!rec.scene.wdet, !!c.wdet, c.n + ' 기록 장면 wdet');
        assert.equal(/^World colours: /m.test(rec.prompt), !!c.wcol, c.n + ' 기록 지시문 세계컷 색'); }
    } finally { fs.rmSync(tmpW, { recursive: true, force: true }); } }
  console.log('PASS 세계컷 색 · 디테일: 묶음마다 셋 · 둘 · 되는 컷만 · 고른 안 팔레트 · GPT 글 · 디테일 머리 장식 줄 · 옛 장면 그대로 · 긴 꼴 · 구조판 · 옛 표시 세기 · 90번 · 계획 파일'); }
{ const cp = require('node:child_process'), tmpT = fs.mkdtempSync(path.join(os.tmpdir(), 'temper-plan-'));
  try {
    fs.mkdirSync(path.join(tmpT, 'rec'));
    const cli = o => cp.spawnSync(process.execPath, [path.join(R, 'tools/casual-plan.cjs'), 'mg', '--world', 'fantasy', '--fresh', '--records', path.join(tmpT, 'rec'), '--usage', 'none', '--cosplay-usage', 'none', '--shade-usage', 'none', '--seed', '3', '--out', path.join(tmpT, o)], { encoding: 'utf8' });
    const a = cli('a'), b = cli('b');
    assert(a.status === 0 && b.status === 0, '기질 계획 ' + a.stderr);
    assert(/\n\s+기질 \S+ · (기본|둘째)/.test(a.stdout) && / · 기질 shy\+cheerful/.test(a.stdout), '보여 주는 줄에 기질\n' + a.stdout);
    const pa = JSON.parse(fs.readFileSync(path.join(tmpT, 'a/plan.json'), 'utf8')), pb = JSON.parse(fs.readFileSync(path.join(tmpT, 'b/plan.json'), 'utf8'));
    assert.deepEqual(pa.cuts, pb.cuts, '기질 — 같은 씨앗 같은 답');
    /* 얼굴이 안 보이는 컷(등 돌림 · 뒤돌아보기 아님, 사건 없음)은 기질도 반응도 없다 — lib/temper.js situationOf, 삼국 검사와 같게 */
    const TV2 = JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree-v2.json'), 'utf8')), hidden = c => !c.sfree && !c.event && ((TV2.body || []).find(b => b.key === c.body) || {}).face_hidden && !((TV2.head || []).find(h => h.key === c.head) || {}).look_back;
    assert(pa.cuts.filter(hidden).every(c => !c.temper && !c.reaction), '얼굴이 안 보이면 기질 · 반응 없음');
    const seen = pa.cuts.filter(c => !hidden(c));
    assert(seen.every(c => c.temper && c.temper.base === 'shy' && c.temper.second === 'cheerful') && seen.filter(c => !c.sfree).every(c => (c.reaction && c.reaction.id && c.reaction.en) || (c.reaction === null && c.reactionWhy === 'rate')), '계획 파일의 칸마다 temper · 장면 컷마다 reaction(몫 밖은 null · rate)');
    { const el = pa.cuts.filter(c => !c.sfree && c.reaction !== undefined); assert.equal(el.filter(c => c.reaction === null).length, Math.round(el.length * 0.3), '몫 0.7 — 반응 없는 컷(사용자 「70%로 하고 카메라 앞 컷은 늘 안나와도 될 것 같아」)'); }
    const cd = C.cardOf('mg'); cd.world = 'fantasy';
    assert.deepEqual(C.check(pa.cuts, cd, []), [], '기질을 적은 묶음도 묶음 규칙 그대로');
    for (const c of pa.cuts) { const f = path.join(tmpT, 'a', `fantasy-casual${c.n}.${C.STYLE}-ui.json`), rec = JSON.parse(fs.readFileSync(f, 'utf8'));
      assert(c.sfree || !c.reaction || /^REACTION: /m.test(rec.prompt), c.n + '번 기록 지시문에 REACTION');
      rec.generation = c.sfree ? { free_prompt: 'FREE DESIGN: x\nPlace: a pier.\nActivity: fishing\nPose: sitting\nFraming: wide\nOutfit: a dress' } : C.isCosplay(c) ? { cosplay: { game: c.cosplay.game, character: c.cosplay.character, cut: c.cosplay.cut } } : {};
      fs.writeFileSync(f, JSON.stringify(rec)); }
    const ck = cp.spawnSync(process.execPath, [path.join(R, 'tools/casual-plan.cjs'), 'mg', '--world', 'fantasy', '--check', path.join(tmpT, 'a')], { encoding: 'utf8' });
    assert.equal(ck.status, 0, '기질 묶음 --check ' + ck.stdout);
    const cn = C.cardOf('fe-steel-sword'); cn.world = 'fantasy'; const raw = C.plan(cn, [1, 2], [], { seed: 4 }).cuts;
    if (!C.TM.castOf('fe-steel-sword')) assert(C.temperCuts(cn, raw, 'x').every(c => !c.temper && !c.reaction), '기질 없는 카드는 그대로');
  } finally { fs.rmSync(tmpT, { recursive: true, force: true }); }
  console.log('PASS 기질 계획: 보여 주는 줄 · 계획 파일 temper · reaction · 기록 지시문 REACTION · --check · 같은 씨앗 같은 답'); }
/* 고른 세계 그림의 설계(2026-11-29 세계컷 여섯 장) — 기록 generation.design 이 gpt1 · gpt2 · gpt_free 면 그림의 몸만, ours2 면 일상컷도 우리 2안(체형 줄) */
{ const os = require('node:os'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ref-design-')), key = 'c-steel-charcoal', w = 'fantasy';
  const put = g => fs.writeFileSync(path.join(tmp, `${w}.${C.STYLE}-ui.json`), JSON.stringify({ generation: g ? { design: g } : {}, design: { face: {} } }));
  for (const [g, free, v] of [['gpt1', true, undefined], ['gpt2', true, undefined], ['gpt_free', true, undefined], ['ours2', false, 2], ['ours1', false, undefined], ['', false, undefined]]) {
    put(g); assert.equal(C.refFree(key, w, C.STYLE, tmp), free, 'refFree ' + g); assert.equal(C.refVariant(key, w, C.STYLE, tmp), v, 'refVariant ' + g); }
  fs.rmSync(tmp, { recursive: true }); }
/* 보이는 꼴 · 보조 축 · 쏠림 상한 · 기록 읽기(2026-12-17 사용자 「같은 옵션이 배정되더라도 장면이 다르게 구성되도록 생성룰을 개선」 → 「원소공방에도 5단계까지 적용해줘」 — 1 · 2 · 3단계):
   표 casual-variety similar_places 열쇠가 다 있는 장소 · 묶음은 둘 이상, 자세 꼴 열쇠, 위 새 묶음 — 판(vary)이 적히고 비슷한 장소 · 같은 꼴 둘 없음 · 보조 축 부딪힘 없음 · 되는 축은 늘 고름 · 순간은 묶음 두 장까지,
   판 없는 옛 컷엔 새 규칙이 안 걸린다(같은 묶음에서 판만 지우면 걸림이 사라진다), 쏠림 상한은 무게, 기록 폴더가 아닌 --usage · --cosplay-usage · --shade-usage 는 멈춘다 */
{ const T1 = JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree.json'), 'utf8')), T2J = JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree-v2.json'), 'utf8'));
  const places = new Set([...T1.places, ...(T2J.extra_places || [])].map(p => p.key)), WS = ['fantasy', 'steampunk', 'mecha'];
  assert(C.VARY >= 1, '표 casual-variety version');
  const seenP = new Map();
  for (const [k, g] of Object.entries(C.SIMILAR)) {
    assert(Array.isArray(g.places) && g.places.length >= 2 && String(g.why || '').trim(), 'similar_places ' + k + ' — 둘 이상 · why');
    for (const p of g.places) { assert(places.has(p), 'similar_places ' + k + ' — 없는 장소 ' + p); assert(!seenP.has(p), 'similar_places — ' + p + ' 가 ' + seenP.get(p) + ' · ' + k + ' 둘에'); seenP.set(p, k); }
    for (const w of g.worlds || []) assert(WS.includes(w), 'similar_places ' + k + ' — 세계 ' + w);
  }
  assert(C.looksSame('bike_riverside', 'street_bike_path', 'fantasy') && C.looksSame('home_bedroom', 'nation_room', 'mecha'), '강변 자전거 길 둘 · 침실 ~ 나라의 방은 한 묶음');
  assert(!C.looksSame('nation_mech_palm', 'nation_mech_catwalk', 'fantasy') && C.looksSame('nation_mech_palm', 'nation_mech_catwalk', 'mecha'), '세계가 정해진 묶음은 그 세계에서만');
  assert(C.SHAPE_OF.get('rail_rear') === C.SHAPE_OF.get('rail_rear_3q') && C.SHAPE_OF.get('shush_close') === C.SHAPE_OF.get('veye_close'), '난간 뒷모습 둘 · 얼굴 옆 손 클로즈업은 같은 꼴');
  assert.notEqual(C.SHAPE_OF.get('rail_rear'), C.SHAPE_OF.get('stand_rear_env'), '난간 기대기와 그냥 서기는 다른 꼴');
  { const multi = [...C.SHAPE_MEMBERS.values()].filter(x => x.length > 1); assert(multi.length > 10 && C.SHAPE_MEMBERS.size < T2J.presets.length, '같은 꼴로 묶인 추천이 있다 ' + multi.length); }
  let filled = 0, can = 0, mo = 0, looseN = 0;
  for (const { card, world, cuts } of VARY_SEEN) {
    const sc = cuts.filter(c => !c.sfree), at = card.key + ' ' + world + ' 새 묶음';
    card.world = world;
    assert(sc.every(c => c.vary === C.VARY) && cuts.filter(c => c.sfree).every(c => !c.vary), at + ': 판(vary) — 장면 컷만');
    assert(sc.filter(c => c.moment).length <= C.MOMENT_MAX, at + ': 순간은 묶음 ' + C.MOMENT_MAX + ' 장까지');
    if (sc.some(c => c.varyLoose)) { looseN++; continue; }   /* 셋째 판(풀어 짠 묶음)은 아래 규칙을 안 본다 */
    for (let i = 0; i < sc.length; i++) for (let j = i + 1; j < sc.length; j++) {
      assert(!C.looksSame(sc[i].place, sc[j].place, world), at + ': 비슷한 장소 ' + sc[i].place + ' · ' + sc[j].place);
      assert(sc[i].preset === sc[j].preset || C.shapeOfCut(sc[i]) !== C.shapeOfCut(sc[j]), at + ': 같은 자세 꼴 ' + sc[i].preset + ' · ' + sc[j].preset);
    }
    for (const c of sc) {
      assert.equal(C.auxClashFree(c), '', at + ' ' + c.n + ': 보조 축 부딪힘');
      if (c.moment) mo++;
      for (const ax of ['light', 'depth', 'spot']) { const l = C.auxCands(c, ax).filter(v => !C.auxClash({ ...c, [ax]: v }, ax)); if (!l.length || C.auxKept(c, ax) || (ax === 'depth' && (T2J.presets.find(p => p.key === c.preset) || {}).view_depth === false)) continue; can++; if (c[ax]) filled++; else assert.fail(at + ' ' + c.n + ': 되는 보조 축 ' + ax + ' 이 비었다'); }
    }
    /* 판을 지우면(옛 기록) 새 규칙이 안 걸린다 — 두 컷을 비슷한 장소로 만들어 본다 */
    const a = sc[3], b = sc[4];
    const twin = cuts.map(c => c === a ? { ...c, place: 'bike_riverside' } : c === b ? { ...c, place: 'street_bike_path' } : c);
    assert(C.check(twin, card, []).some(e => /similar_places/.test(e)), at + ': 비슷한 장소를 넣으면 잡는다');
    assert(!C.check(twin.map(c => { const { vary, staging, ...x } = c; return x; }), card, []).some(e => /casual-variety/.test(e)), at + ': 판 없는 옛 컷엔 안 걸린다');
  }
  assert(filled === can && can > 30, '되는 빛 · 깊이 · 화면 자리는 늘 고른다 ' + filled + '/' + can);
  assert(looseN < VARY_SEEN.length, '풀어 짠 묶음만 있지 않다');
  /* 부딪힘 — 뒤 3/4 에 역광, 유리 너머에 얕은 벽, 얼룩 그림자에 비 */
  assert(C.auxClash({ light: 'back', body: 'rear_3q' }) && C.auxClash({ view: 'glass', depth: 'flat' }) && C.auxClash({ light: 'dappled', weather: 'rain' }) && !C.auxClash({ light: 'side', body: 'rear_3q' }), '보조 축 부딪힘 표');
  /* 쏠림 상한은 무게 — 상한이 찬 꼴을 보통 칸이 고를 무게가 깎인다(필수 칸은 반만, 막지는 않는다) */
  { const fake = Array.from({ length: 5 }, (_, i) => ({ n: i + 1, posture: 'stand', support: 'none', camera: 'eye', gaze: 'camera', head: 'with_body', place: 'p' + i }));
    const p = { posture: 'stand', support: 'none', camera: 'eye', gaze: 'camera', head: 'with_body' }, q = { posture: 'sit', support: 'chair', camera: 'low', gaze: 'down', head: 'tilt' };
    const vr = C.varyRoom({ world: 'fantasy' }, fake, false), ve = C.varyRoom({ world: 'fantasy' }, fake, true);
    assert(vr.weight(p) < ve.weight(p) && ve.weight(p) < 1 && vr.weight(q) === 1 && vr.weight(p) > 0, '쏠림 상한 무게 ' + vr.weight(p) + ' · 필수 ' + ve.weight(p)); }
  /* 기록 읽기(1단계) — 기록 폴더가 아닌 사본 · 색인 폴더 · 없는 폴더는 멈춘다, --cosplay-usage · --shade-usage 를 줘도 본다 */
  { const tmpV = fs.mkdtempSync(path.join(os.tmpdir(), 'casual-read-'));
    try {
      const recs = path.join(tmpV, 'img', 'records'), idx = path.join(tmpV, 'index');
      fs.mkdirSync(path.join(recs, 'fe'), { recursive: true }); fs.mkdirSync(idx, { recursive: true });
      fs.writeFileSync(path.join(recs, 'fe', 'fantasy-casual1.' + C.STYLE + '-ui.json'), JSON.stringify({ scene: { place: 'home_bedroom' } }));
      fs.writeFileSync(path.join(idx, 'casual-index.json'), '{}');
      assert.deepEqual(C.readGaps(recs, C.sceneFiles, 'x', '--usage'), [], '기록 폴더는 통과');
      assert(C.readGaps(idx, C.sceneFiles, 'x', '--usage').some(e => /일상컷 기록.*없다/.test(e)) && C.readGaps(path.join(tmpV, 'nope'), C.sceneFiles, 'x', '--usage').some(e => /없는 폴더/.test(e)), '색인 · 없는 폴더는 멈춘다');
      assert.throws(() => C.cosplayReposOk({ 'cosplay-usage': idx }), /일상컷 기록.*없다/, '--cosplay-usage 를 줘도 본다');
      assert.throws(() => C.cosplayReposOk({ 'shade-usage': idx }, 'shade-usage'), /옷 색 기록.*없다/, '--shade-usage 도 본다');
      assert(C.cosplayReposOk({ 'cosplay-usage': path.join(tmpV, 'img') }) && C.cosplayReposOk({ 'cosplay-usage': 'none' }), '기록이 든 저장소 · none 은 통과');
      const run = (...a) => require('node:child_process').spawnSync(process.execPath, [path.join(R, 'tools/casual-plan.cjs'), 'fe', '--world', 'fantasy', ...a], { encoding: 'utf8' });
      const r1 = run('--usage', idx); assert(r1.status === 2 && /일상컷 기록.*없다/.test(r1.stderr), '--usage 색인 폴더면 계획기가 멈춘다 ' + r1.stderr);
      const r2 = run('--usage', recs, '--cosplay-usage', 'none', '--shade-usage', 'none'); assert(r2.status === 2 && /하나도 못 셌다/.test(r2.stderr), '그 카드 기록뿐이면 멈춘다 ' + r2.stderr);
    } finally { fs.rmSync(tmpV, { recursive: true, force: true }); } }
  console.log(`PASS 일상컷 반복 줄이기: 비슷한 장소 묶음 ${Object.keys(C.SIMILAR).length} · 자세 꼴 ${C.SHAPE_MEMBERS.size} · 새 묶음 ${VARY_SEEN.length}(풀어 짠 것 ${looseN}) · 되는 보조 축 ${filled}/${can} · 순간 ${mo} · 부딪힘 · 쏠림 무게 · 기록 읽기 구멍`); }
/* 방향형 컷(staging 'free', 2026-12-17 4단계 — 신수 공방에서 옮김, 사용자 「캐릭터 외형과 화풍은 엄격하게 고정하고, 장면 연출은 생성 모델에 좀 더 자유를 주는 방향」 → 「원소공방에도 5단계까지 적용해줘」):
   위 새 묶음 — 고정형 갈래(사건 · 운동 · 두 손 소품 동작 · 표 casual-variety staging)엔 없고, 방향형 컷의 지시문은 STAGING 하나 · 손 · 다리 · 받침 줄 없음 · 「그것만 든다」 없음,
   같은 장면에서 staging 만 지우면 옛 글(손 줄) 그대로 · 고정형 한 손 소품 컷엔 「그것만 든다」 가 남는다 · 순간 글은 어느 손인지 말하지 않는다 · 쏠림 상한이 찬 값은 다시 뽑지 않는다 ·
   기질 반응이 붙은 방향형 컷도 손 좌우 · 팔 줄이 없다 */
{ assert(C.STG && C.VARY >= 2, '표 casual-variety staging · 판 2');
  let stg = 0, all = 0, oneProp = 0, moment = 0, rx = 0;
  for (const { card, world, cuts } of VARY_SEEN) {
    card.world = world;
    const tc = cuts.map(c => JSON.parse(JSON.stringify(c))); C.temperCuts(card, tc, ['t', card.key, world].join('|'), []);
    for (const c of tc.filter(x => !x.sfree)) {
      all++; const at = card.key + ' ' + world + ' ' + c.n, u = C2W.use(T2W, c.use);
      if (c.staging) assert(C.stageable(c), at + ': 방향형은 고정형 갈래가 아닌 컷');
      if (c.event || c.sport || (u && u.hands === 'both')) assert(!c.staging, at + ': 사건 · 운동 · 두 손 소품 동작은 고정형');
      const p = C.record(card, world, c).prompt;
      if (c.staging) {
        stg++; if (/^REACTION:/m.test(p)) rx++;
        assert.equal((p.match(/^STAGING:/gm) || []).length, 1, at + ': STAGING 줄 하나');
        assert(!/^(?:RIGHT HAND|LEFT HAND|BOTH HANDS|LEGS|SUPPORT):/m.test(p), at + ': 손 · 다리 · 받침 줄 없음');
        assert(!/\bin PROP\b|\bnear arm\b|\bfar arm\b|it is all she holds|her own (?:right|left) hand|\bher (?:right|left) (?:hand|arm)\b/.test(p), at + ': 빠진 줄을 가리키는 글 · 「그것만 든다」 · 손 좌우 없음');
        if (/^MOMENT:/m.test(p)) { moment++; assert(!/^MOMENT:.*\b(?:right|left)\b/m.test(p), at + ': 순간 글에 좌우 없음'); }
        const { staging, ...fixed } = c, q = C.record(card, world, fixed).prompt;   /* 같은 장면 고정형 — 옛 글 그대로(손 줄) */
        assert(!/^STAGING:/m.test(q) && (/^(?:RIGHT HAND|LEFT HAND|BOTH HANDS):/m.test(q) || /^PROP:/m.test(q) || /^REACTION:/m.test(q)), at + ': staging 을 지우면 고정형 글');
      } else {
        assert(!/^STAGING:|^MOMENT:/m.test(p), at + ': 고정형엔 STAGING · MOMENT 없음');
        if (u && u.hands === 'one' && !c.event) { oneProp++; assert(/^PROP: with her own (?:right|left) hand .*it is all she holds/m.test(p), at + ': 고정형 한 손 소품은 「그것만 든다」 그대로'); }
      }
    }
  }
  assert(stg >= 4 && stg < all, '방향형 컷이 있다 ' + stg + '/' + all);
  /* 순간 글 — 한 손 값은 「one …」 · 둘째는 「her other …」 · 두 손 값은 글 그대로 · 좌우가 박힌 두 손 값은 표 · 뜻 없는 손 · 소품 손 · 반응이 맡은 손은 없다 */
  { const mo = (right, left, skip) => [...P.stagingMoment(T2W, { right, left }, skip)];   /* vm 안 배열 — 밖 배열로 */
    assert.deepEqual(mo('hair_tuck', 'natural'), ['one hand tucks hair behind her ear']);
    assert.deepEqual(mo('cheek', 'chin_table'), ['the fingertips of one hand rest lightly on her cheek', 'her other hand cups her chin, that elbow resting on the table']);
    assert.deepEqual(mo('cheek', 'chin_table', ['right']), ['one hand cups her chin, that elbow resting on the table'], '반응이 맡은 손은 빼고');
    assert.deepEqual(mo('arms_crossed', 'arms_crossed'), ['her arms are folded loosely across her chest']);
    assert(/^she lifts a slim conductor's baton/.test(mo('baton_beat', 'baton_beat')[0]), '좌우가 박힌 두 손 값은 표 stagingMomentEn');
    assert.deepEqual(mo('natural', 'down'), []); assert.deepEqual(mo('prop', 'rail'), []);
    for (const h of JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree-v2.json'), 'utf8')).hands) for (const x of mo(h.key, 'natural').concat(mo('natural', h.key))) assert(!/\{side\}|\b(?:right|left)\b|^one fingertips\b/.test(x), '순간 글 ' + h.key + ': ' + x); }
  /* 쏠림 상한 — 눈높이 · 카메라 보기 · 머리 = 몸 방향이 이미 찬 묶음에서 다시 뽑는 컷은 그 값을 안 고른다(후보가 있으면) */
  { const hit = VARY_SEEN.flatMap(x => x.cuts.filter(c => c.staging).map(c => ({ card: x.card, c }))).find(({ card, c }) => C.stageCombos(c, card.g).some(y => y.camera !== 'eye' && y.gaze !== 'camera' && y.head !== 'with_body'));
    assert(hit, '상한 시험 컷');
    const full = Array.from({ length: 4 }, (_, i) => ({ n: 20 + i, posture: 'sit_floor', support: 'none', body: ['front', 'front_3q', 'side', 'rear_3q'][i], head: 'with_body', camera: 'eye', gaze: 'camera', place: 'x' + i, preset: '' }));
    for (let s = 1; s <= 8; s++) { const one = { ...hit.c, staging: undefined }; C.stagize([one], full, (() => { let a = s * 7919; return () => ((a = (a * 1103515245 + 12345) % 2147483648) / 2147483648); })(), null, hit.card.g);
      assert(one.staging === 'free' && one.camera !== 'eye' && one.gaze !== 'camera' && one.head !== 'with_body', '상한이 찬 값은 다시 뽑지 않는다 ' + [one.camera, one.gaze, one.head]); } }
  /* 사건 컷 · 판 1 컷에 staging 을 붙이면 묶음 검사가 잡는다 */
  { const { card, world, cuts } = VARY_SEEN.find(x => x.cuts.some(c => c.event)); card.world = world; const ev = cuts.find(c => c.event), pl = cuts.find(c => C.stageable(c));
    assert(C.check(cuts.map(c => c === ev ? { ...c, staging: 'free' } : c), card, []).some(e => /방향형/.test(e)), '사건 컷에 staging — 잡는다');
    if (pl) assert(C.check(cuts.map(c => c === pl ? { ...c, vary: 1 } : c), card, []).some(e => /방향형/.test(e)), '판 1 컷에 staging — 잡는다'); }
  console.log(`PASS 방향형 컷: ${stg}/${all} 장(순간 글 ${moment} · 기질 반응 ${rx} · 고정형 한 손 소품 ${oneProp}) — STAGING 하나 · 손 · 다리 · 받침 줄 없음 · 「그것만 든다」 없음 · 순간 글 · 쏠림 상한 거르기 · 고정형 갈래`); }
/* 장소 세부 조각(2026-12-17 5단계 — 신수 공방에서 옮김, 사용자 「같은 옵션이 배정되더라도 장면이 다르게 구성되도록 생성룰을 개선」 → 「원소공방에도 5단계까지 적용해줘」):
   표 casual-variety place_parts — 꼴(core · layouts 둘~셋 · details 여섯~여덟), 쉼표 · 마침표 · 대시 없는 조각, core 와 같은 이름 · 선택 요소끼리 같은 이름(메아리) 없음, from 이 지금 장소 글,
   본 글에 없는 때 · 날씨 낱말 없음, 읽히는 글자가 될 물건은 no readable · blank · plain 과 함께, 그 장소 특징(난간 · 의자 · 창 …)은 core · implied · 조각 가운데 하나에, 조립한 줄이 낱말 몫 안에 들 수 있다.
   위 새 묶음 — 조각이 있는 장소의 판 3 컷엔 placeParts(표 그대로 · 표 차례), Place 줄은 조립한 글(조각을 지우면 본 문장 그대로) · 낱말 수가 몫 안 · 메아리 없음, 자세가 기대는 특징(난간 · 가장자리)은
   그 특징 낱말이 든 조각을 늘 싣는다, 사건 글이 이름을 댄 선택 요소는 싣는다, 덜 쓴 조각부터, 판 2 컷 · 자유 설계 · 직업컷엔 없다 */
{ const PP = C.PARTS, band = PP.len, wc = C.wordCount;
  assert(C.VARY >= C.PARTS_FROM && C.PARTS_FROM === 3 && PP.feature_words && PP.stop_words && PP.details, '판 3 · place_parts.from · feature_words · stop_words');
  const T1J = JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree.json'), 'utf8')), T2J = JSON.parse(fs.readFileSync(path.join(R, 'data/casual-tree-v2.json'), 'utf8'));
  const WEATHER = /\b(?:rain|rainy|snow|snowy|mist|misty|fog|foggy|frost|frosty|storm|stormy|drizzle|sunny|cloudy|overcast|puddles?)\b/gi, TIME = /\b(?:night|dusk|dawn|sunset|sunrise|evening|morning|noon|midnight|twilight|moonlit|moonlight)\b/gi;
  const TEXTY = /\b(?:signs?|signage|posters?|menus?|chalkboards?|newspapers?|labels?|labelled|maps?|charts?|banners?|scrolls?|parchments?)\b/i, NOTEXT = /no readable|without writing|blank|plain/i;
  const errs = [], ok = (c, m) => { if (!c) errs.push(m); };
  let sets = 0;
  for (const [k, ws] of Object.entries(PP.places)) for (const [w, x] of Object.entries(ws)) {
    sets++; const at = 'place_parts.' + k + '.' + w, p = C2W.place(T2W, k), { core, layouts = [], details = [], implied = [] } = x, pieces = [...layouts, ...details];
    ok(p && !p.world_place, at + ': 트리 장소가 아니다');
    ok(w === '*' || ['fantasy', 'steampunk', 'mecha'].includes(w), at + ': 세계 열쇠');
    for (const v of w === '*' ? ['fantasy', 'steampunk', 'mecha'] : [w]) { ok(p && P.placeEn(p, v) === x.from, at + ': from 이 지금 장소 글과 다르다(' + v + ')'); ok(C.partsOf(k, v) === x, at + ': 계획기가 ' + v + ' 에서 이 조각을 안 쓴다'); }
    ok(String(core || '').trim() && !/[.;—]/.test(core), at + ': core(마침표 · 대시 없이)');
    ok(layouts.length >= 2 && layouts.length <= 3, at + ': layouts 둘~셋 — ' + layouts.length);
    ok(details.length >= 6 && details.length <= 8, at + ': details 여섯~여덟 — ' + details.length);
    ok(new Set([core, ...pieces]).size === pieces.length + 1, at + ': 같은 조각이 둘');
    ok(pieces.every(t => typeof t === 'string' && t.trim() && !/[,.;—]/.test(t) && !/\band$/.test(t)), at + ': 공간 구조 · 선택 요소는 쉼표 · 마침표 · 대시 없는 구절(목록 안의 목록이 된다)');
    const cw = new Set(C.partWords(core));
    for (const t of pieces) { const e = C.partWords(t).filter(z => cw.has(z)); ok(!e.length, at + ': core 와 같은 이름 「' + e + '」 — ' + t); }
    for (let i = 0; i < details.length; i++) for (let j = i + 1; j < details.length; j++) { const a = new Set(C.partWords(details[i])), e = C.partWords(details[j]).filter(z => a.has(z)); ok(!e.length, at + ': 선택 요소끼리 같은 이름 「' + e + '」 — ' + details[i] + ' / ' + details[j]); }
    for (const t of [core, ...pieces]) {
      for (const m of t.match(WEATHER) || []) ok(new RegExp('\\b' + m, 'i').test(x.from), `${at}: 본 글에 없는 날씨 낱말 「${m}」 — ${t}`);
      for (const m of t.match(TIME) || []) ok(new RegExp('\\b' + m, 'i').test(x.from), `${at}: 본 글에 없는 때 낱말 「${m}」 — ${t}`);
      ok(!TEXTY.test(t) || NOTEXT.test(t), `${at}: 읽히는 글자가 될 물건엔 no readable writing — ${t}`);
    }
    for (const f of implied) ok(C.FEAT_RE[f] && (T2J.places[k] || []).includes(f), at + ': implied ' + f + ' 는 그 장소 특징 · 표 feature_words 에 있는 것');
    for (const f of (T2J.places[k] || []).filter(f => C.FEAT_RE[f])) ok(C.FEAT_RE[f].test(core) || implied.includes(f) || pieces.some(t => C.FEAT_RE[f].test(t)), at + ': 장소 특징 ' + f + ' 를 대는 조각이 없다');
    const O = wc(x.from), hi = Math.max(O * band[1], O + (PP.slack || 0)), minD = Math.min(...details.map(wc)), maxD = Math.max(...details.map(wc));
    ok(wc(core) + minD <= hi, `${at}: core + 가장 짧은 선택 요소가 ${wc(core) + minD} 낱말 — 위 ${hi.toFixed(1)}`);
    ok(wc(core) + Math.max(...layouts.map(wc)) + [...details].map(wc).sort((a, b) => b - a).slice(0, 4).reduce((a, b) => a + b, 0) >= O * band[0], `${at}: 다 실어도 아래 몫 ${(O * band[0]).toFixed(1)} 에 못 미친다`);
  }
  assert(!errs.length, '장소 세부 조각 ' + errs.length + ' 곳 — \n' + errs.slice(0, 40).join('\n'));
  assert(sets >= 30, '장소 세부 조각 30 곳 이상 — ' + sets);
  assert.equal(P.partsText({ core: 'a hall', layout: 'under a dome', details: ['a clock', 'benches', 'a stair'] }), 'a hall, under a dome — a clock, benches and a stair', '조립 꼴');
  assert.equal(C.partsEcho({ core: 'a room', layout: 'by the window', details: ['a tall window'] }), 'window', '메아리 잡기');
  /* 위 새 묶음 */
  let parted = 0, can = 0, over = 0;
  for (const { card, world, cuts } of VARY_SEEN) for (const c of cuts) {
    const at = card.key + ' ' + world + ' ' + c.n, pp = c.sfree || (c.placeText || '').trim() ? null : C.partsOf(c.place, world);
    if (!pp) { assert(!c.placeParts, at + ': 조각 없는 장소 · 자유 설계 · 직업컷엔 placeParts 없음'); continue; }
    can++; assert(c.placeParts, at + ': 조각이 있는 장소 ' + c.place + ' 인데 placeParts 가 없다'); parted++;
    const x = c.placeParts, cd = { ...card, world }, p = C.record(cd, world, c).prompt, orig = pp.from;
    assert.equal(x.core, pp.core, at + ': core 는 표 그대로');
    assert(!x.layout || pp.layouts.includes(x.layout), at + ': 공간 구조는 표에서');
    assert(x.details.length >= 1 && x.details.every(d => pp.details.includes(d)) && new Set(x.details).size === x.details.length, at + ': 선택 요소는 표에서 · 겹치지 않게');
    assert.deepEqual(x.details, pp.details.filter(d => x.details.includes(d)), at + ': 선택 요소는 표 차례');
    assert.equal(C.partsEcho(x), '', at + ': 메아리 ' + JSON.stringify(x));
    const line = (/^Place: (.+)$/m.exec(p) || [])[1] || '';
    assert.equal(line, P.partsText(x), at + ': Place 줄은 조립한 글');
    if (x.details.length <= 3) { const top = Math.ceil(Math.max(wc(orig) * band[1], wc(orig) + (PP.slack || 0))) + 1;   /* 꼭 싣는 조각(자세 · 사건이 기대는 것)은 계획기가 일부러 남겨 몇 낱말 넘을 수 있다(예전부터 백에 하나쯤 — 2026-12-29 표본에 처음 걸렸다): 넷까지, 드물게만 */
      if (wc(line) > top) { over++; assert(wc(line) <= top + 4, at + ': 낱말 수 ' + wc(line) + ' — 본 문장 ' + wc(orig)); } }
    const { placeParts, ...bare } = c; assert.equal(((/^Place: (.+)$/m.exec(C.record(cd, world, bare).prompt) || [])[1]), orig, at + ': 조각을 지우면 본 문장 그대로');
  }
  assert(over <= Math.max(1, Math.ceil(parted * 0.04)), '긴 장소 글이 너무 많다 ' + over + '/' + parted);
  assert(parted === can && parted >= 8, '조각이 있는 장소의 새 컷은 다 조각 ' + parted + '/' + can);
  /* 꼭 싣는 것 — 난간에 기대면(lean_rail) 난간 · 카운터 · 난간이 든 조각, 가장자리에 걸터앉으면(sit_edge) 가장자리 조각, 사건 글이 이름을 댄 선택 요소 */
  const card = { ...C.cardOf('fe'), world: 'fantasy' }, Rn = s => { let a = s * 7919 + 1; return () => ((a = (a * 1103515245 + 12345) % 2147483648) / 2147483648); };
  for (let s = 1; s <= 12; s++) {
    const lean = { n: 1, vary: 3, place: 'nation_roof', posture: 'lean_rail', support: 'none' };
    C.partize([lean], [], Rn(s), null, card);
    assert(lean.placeParts && [lean.placeParts.layout || '', ...lean.placeParts.details].some(d => C.FEAT_RE.rail_waist.test(d)), '난간에 기대면 난간 조각 ' + JSON.stringify(lean.placeParts));
    const edge = { n: 2, vary: 3, place: 'nation_bath', posture: 'sit_edge', support: 'hip_edge' };
    C.partize([edge], [], Rn(s), null, card);
    assert([edge.placeParts.layout || '', ...edge.placeParts.details].some(d => C.FEAT_RE.edge.test(d)), '걸터앉으면 가장자리 조각 ' + JSON.stringify(edge.placeParts));
  }
  { const ev = T2J.events.find(e => e.key === 'window_rush'); assert(ev && /\bwindow\b/.test(ev.en), '창으로 달려가는 사건');
    for (let s = 1; s <= 6; s++) { const c = { n: 1, vary: 3, place: 'nation_study', posture: 'stand', support: 'none', event: ev.key }; C.partize([c], [], Rn(s), null, card);
      assert([c.placeParts.layout || '', ...c.placeParts.details].some(d => /\bwindow\b/.test(d)) && C.partsEcho(c.placeParts) === '', '사건 글이 댄 물건(창)은 싣는다 · 메아리 없이 ' + JSON.stringify(c.placeParts)); } }
  /* 덜 쓴 것부터 — 기록에서 둘만 안 쓴 선택 요소면 그 둘 */
  { const pp = C.partsOf('site_lab', 'fantasy'), keep = pp.details.slice(2, 4);
    const usage = { place: {}, parts: Object.fromEntries(pp.details.filter(d => !keep.includes(d)).map(d => ['site_lab|' + d, 9])) };
    for (let s = 1; s <= 6; s++) { const c = { n: 1, vary: 3, place: 'site_lab', posture: 'stand', support: 'none' }; C.partize([c], [], Rn(s), usage, card);
      assert(keep.every(d => c.placeParts.details.includes(d)), '덜 쓴 선택 요소부터 ' + c.placeParts.details); } }
  /* 판 2 컷(4단계에 짠 계획) · 직접 쓴 장소 글엔 안 붙는다, 판 2 컷에 붙이면 묶음 검사가 잡는다 */
  { const a = { n: 1, vary: 2, place: 'site_lab', posture: 'stand' }, b = { n: 2, vary: 3, place: 'site_lab', posture: 'stand', placeText: 'x' };
    C.partize([a, b], [], Rn(1), null, card); assert(!a.placeParts && !b.placeParts, '판 2 · placeText 컷엔 조각 없음');
    const { card: cc, world, cuts } = VARY_SEEN.find(x => x.cuts.some(c => c.placeParts)), pc = cuts.find(c => c.placeParts); cc.world = world;
    assert(C.check(cuts.map(c => c === pc ? { ...c, vary: 2 } : c), cc, []).some(e => /장소 조각/.test(e)), '판 2 컷의 조각 — 잡는다');
    assert(C.check(cuts.map(c => c === pc ? { ...c, placeParts: { ...pc.placeParts, details: [...pc.placeParts.details, 'a, b'] } } : c), cc, []).some(e => /쉼표/.test(e)), '쉼표 든 조각 — 잡는다'); }
  console.log(`PASS 장소 세부 조각: 표 ${sets} 곳 · 새 묶음 조각 컷 ${parted}/${can} — 꼴 · 메아리 · 특징 · 길이 · 꼭 싣는 것 · 덜 쓴 것부터 · 옛 컷 그대로`); }
console.log(`PASS 일상컷 묶음 계획기: ${n} 묶음(카드 ${pickKeys.length} × 세계 × 씨앗 하나)이 여덟 장(장면 여섯 + 자유 설계 둘 · 인물 사건 한 장) · 옛 일곱 장 통과 · 묶음 규칙 · 정해 둔 세 갈래(노출 · 나라 안 · 게임 코스프레 — 옛 묶음은 상황 노출) · 자유 설계 칸 둘(옷 자유 · 갈래 자유) · 옛 여섯 장 + 일곱째 · 새 계열 · 네 시대 · 옷 색 · 데니어 · 상황 줄 · 짧은 일상컷 · 기록 꼴, 있는 두 장 위에 세 장 · 같은 씨앗 같은 답`);
