/* 일상컷 옷 색 shade(2026-11-16 — 사용자 「수영복 중에 색이 분홍색으로 지정되어 있는게 있어?」 → 「응 너무 많아」 → 「응 그렇게 진행해줘」).
   색 묶음(CASUAL.colors)마다 구체 색 여럿 · 계획기가 묶음 안 하나(덜 쓴 것 먼저 · 머리색 갈래 피함 · 묶음 안 겹침 없음) · 지시문은 「such as」 예시 대신 그 shade 글 ·
   shade 없는 옛 장면은 조립부가 카드 | 세계 | 번호로 늘 같은 하나 · 색 고정 옷 · 코스프레엔 없음 · 기록 · 계획 파일에서 쓴 수 읽기 · 옛 기록 · 옛 계획 통과. node tests/casual-shade.cjs */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), os = require('node:os'), vm = require('node:vm');
const C = require('../tools/casual-plan.cjs'), PK = require('../tools/prompt-pack.cjs');
const R = path.join(__dirname, '..');
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/casual-tree.js', 'lib/casual-tree-v2.js', 'lib/prompt-element.js']) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx);
const P = ctx.window.AtelierPrompt, T = ctx.window.AtelierSpec, CL = T.CASUAL;
const J = f => JSON.parse(fs.readFileSync(path.join(R, f), 'utf8'));
const D = J('data/element-design.json'), S = J('data/style.json'), tree = J('data/casual-tree.json'), tree2 = J('data/casual-tree-v2.json');
const SEVEN = [1, 2, 3, 4, 5, 6, 7];
/* 무늬(2026-11-29) — 옷 색 줄에 「with <무늬>」(색 글에 with 가 있으면 and) */
const C2W = ctx.window.AtelierCasualTreeV2, T2W = C2W.make(tree2, tree), patOf = (c, en) => { const p = C2W.patternText(T2W, c, c.color); return p ? (/ with /.test(en) ? ' and ' : ' with ') + p : ''; };

/* 1. 표 — 열여섯 묶음(2026-11-29 +4 · 2026-12-07 여러 색 +4), shade 마다 key · ko · en(그 색 하나, such as 없음 — 포인트의 「piece or trim」 은 색 나열이 아니다) · hue(열둘 중 하나), 열쇠는 묶음 안에서 하나.
   여러 색 묶음(multi — 무늬 + 새 넷) · 새 넷은 line({color}) · shade 마다 hues(첫 갈래 = hue) */
assert.deepEqual([...CL.colors.map(g => g.key)], ['pastel', 'vivid', 'earth', 'mono', 'jewel', 'denim', 'pattern', 'neutral', 'metallic', 'neon', 'dusty', 'deep', 'sorbet', 'cozy', 'aurora', 'twotone', 'tonal', 'pop', 'block']);   /* 열둘 — 2026-11-29 메탈릭 · 네온 · 더스티 · 딥 다크 · 2026-12-07 투톤 · 톤온톤 · 포인트 · 컬러 블록 */
assert.deepEqual([...CL.colors.filter(g => g.multi).map(g => g.key)], ['pattern', 'twotone', 'tonal', 'pop', 'block'], '여러 색 묶음');
assert(!CL.colors.some(g => 'weight' in g), '무게 칸 없음(명세 2판 — 반반)');
assert.deepEqual([...CL.colors.filter(g => g.line).map(g => g.key)], ['twotone', 'tonal', 'pop', 'block'], '새 넷만 line — 무늬는 colorLine 그대로');
for (const g of CL.colors.filter(g => g.line)) assert(g.line.startsWith(' — ') && g.line.split('{color}').length === 2 && /at first glance$/.test(g.line), g.key + ' line');
[8, 6, 7, 5].forEach((n, i) => assert(CL.colors.filter(g => g.line)[i].shades.length >= n, '새 넷 shade 수'));   /* 2026-12-28 색 더하기 — 모자라지 않은지만 */
for (const g of CL.colors) for (const s of g.shades) {
  if (g.line) assert(Array.isArray(s.hues) && s.hues.length && s.hues[0] === s.hue && s.hues.every(h => CL.hues.includes(h)) && new Set(s.hues).size === s.hues.length, g.key + ' hues ' + s.key);
  else assert(!('hues' in s), g.key + ' 옛 shade 는 hues 없이(글자 그대로) ' + s.key);
}
for (const g of CL.colors) {
  assert(g.shades.length >= 4, g.key + ' shade 넷 넘게');
  assert.equal(new Set(g.shades.map(s => s.key)).size, g.shades.length, g.key + ' 열쇠 겹침 없음');
  for (const s of g.shades) assert(s.key && s.ko && s.en && !/such as|\bor\b/.test(s.en.replace(/ piece or trim$/, ' piece')) && CL.hues.includes(s.hue), g.key + ' ' + JSON.stringify(s));
}
assert.deepEqual([...CL.hairHue.map(r => r[0])], [...CL.hues], '머리색 정규식 차례 = hue 열쇠');

/* 2. 머리색 hue — 설계 머리색 영어 글에서 위부터 처음 걸린 것 */
const he = P.card(D, 'he');
assert.equal(P.hairHue(he, 'fantasy'), 'pink', '헬륨 — pale peach-pink');
assert.equal(P.hairHue(P.card(D, 'fe'), 'fantasy'), 'grey', '철 — iron-grey');
assert.equal(P.hairHue(P.card(D, 'hg'), 'steampunk'), '', '못 읽으면 빈 칸(quicksilver — 판타지는 이제 moon_silver)');

/* 3. 계획기 — 분홍 머리 캐릭터: shade 는 그 묶음 안 · 묶음 안 겹침 없음 · 분홍 갈래 없음 · 같은 hue 도 되도록 · 기록에 scene.shade · 지시문은 shade 글 */
{ const card = C.cardOf('he'); let pinkSeen = 0, sh = 0, wc = 0;
  for (const w of card.worlds) for (const seed of [1, 2, 3]) {
    card.world = w;
    const res = C.plan(card, SEVEN, [], { seed });
    assert.deepEqual(C.check(res.cuts, card, []), [], 'he ' + w + ' 묶음 규칙');
    const col = res.cuts.filter(c => c.color);
    assert(col.every(c => c.shade && P.shadesOf(c.color).some(s => s.key === c.shade)), 'he ' + w + ' shade 는 그 묶음 안');
    assert.equal(new Set(col.map(c => c.shade)).size, col.length, 'he ' + w + ' shade 겹침 없음');
    const hues = col.flatMap(c => { const s = P.shadesOf(c.color).find(s => s.key === c.shade); return s.hues || [s.hue]; });   /* 여러 색 shade 는 든 갈래 전부 */
    pinkSeen += hues.filter(h => h === 'pink').length; sh += col.length; wc += res.cuts.filter(c => c.wcol).length;   /* 세계컷 색 컷(2026-12-11)은 옷 색 묶음 · shade 가 없다 */
    for (const c of res.cuts) {
      if (C.isCosplay(c) || P.colorFixed(C.outfitEn(c)) || c.sfree || c.wcol) assert(!c.shade && !(c.wcol && c.color), 'he 코스프레 · 색 고정 옷 · 자유 칸 · 세계컷 색 컷엔 shade 없음');
      if (!c.shade) continue;
      const rec = C.record(card, w, c), ol = (rec.prompt.match(/^Outfit: .*$/m) || [''])[0], row = P.shadesOf(c.color).find(s => s.key === c.shade);
      const line = (CL.colors.find(g => g.key === c.color).line || CL.colorLine).replace('{color}', row.en + patOf(c, row.en));   /* 여러 색 묶음은 제 line(2026-12-07) */
      assert(rec.scene.shade === c.shade && ol.includes(line) && !/such as/.test(rec.prompt), 'he 기록 · 지시문 shade ' + ol);
    }
  }
  assert(sh + wc > 10 && wc > 0 && pinkSeen === 0, `분홍 머리 — 분홍 shade 없음(${pinkSeen}/${sh}, 세계컷 색 ${wc})`); }   /* 세계컷 색(2026-12-11)이 묶음마다 넷 — 옷 색 컷이 줄어 shade 수는 둘을 합쳐 센다 */

/* 4. shadeize — 덜 쓴 shade 먼저(분포). 빈 기록이면 고르게, 앞서 많이 쓴 shade 는 덜 */
{ const card = C.cardOf('fe'); card.world = 'fantasy';   /* 철 — grey 머리(파스텔엔 grey 가 없다) */
  let x = 11; const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  const run = counts => { const cnt = {}; for (let i = 0; i < 1000; i++) { const c = { n: 1, color: 'pastel' }; C.shadeize([c], card, [], counts, rnd); cnt[c.shade] = (cnt[c.shade] || 0) + 1; } return cnt; };
  const even = run({}), keys = P.shadesOf('pastel').map(s => s.key);
  assert.deepEqual(Object.keys(even).sort(), [...keys].sort(), '빈 기록 — 여섯 다 ' + JSON.stringify(even));
  assert(keys.every(k => even[k] > 1000 / keys.length * 0.7 && even[k] < 1000 / keys.length * 1.3), '빈 기록 — 고르게 ' + JSON.stringify(even));
  const lean = run({ powder_pink: 5, baby_blue: 2, mint: 1 });
  assert(!lean.powder_pink && !lean.baby_blue && !lean.mint && ['lavender', 'butter', 'peach'].every(k => lean[k] > 750 / (keys.length - 3)), '많이 쓴 shade 는 덜 ' + JSON.stringify(lean));
  /* 같은 batch 안에서 쓴 수를 더해 가면 shade 가 돌아간다 */
  const counts = {}, got = []; for (let i = 0; i < keys.length * 2; i++) { const c = { n: 1, color: 'pastel' }; C.shadeize([c], card, [], counts, rnd); counts[c.shade] = (counts[c.shade] || 0) + 1; got.push(c.shade); }
  assert(keys.every(k => counts[k] === 2), '개수의 두 배 번 — 저마다 두 번씩 ' + got.join(','));
  /* 분홍 머리 — 1000 번에 분홍 갈래 없음 · 다 피하면 피하지 않는다(데님은 다 blue — 파란 머리여도 고른다) */
  const hc = C.cardOf('he'); hc.world = 'fantasy'; const pk = {}; for (let i = 0; i < 1000; i++) { const c = { n: 1, color: 'vivid' }; C.shadeize([c], hc, [], {}, rnd); pk[c.shade] = (pk[c.shade] || 0) + 1; }
  assert(!pk.fuchsia && Object.keys(pk).length === P.shadesOf('vivid').filter(x => !(x.hues || [x.hue]).includes('pink')).length, '분홍 머리 — 비비드에서 푸크시아 없음 ' + JSON.stringify(pk));
  const blue = P.cards(D).map(k => C.cardOf(k)).flatMap(cd => cd.worlds.map(w => ({ cd, w }))).find(({ cd, w }) => P.hairHue(cd.c, w) === 'blue');
  blue.cd.world = blue.w; const dc = { n: 1, color: 'denim' }; C.shadeize([dc], blue.cd, [], {}, rnd); assert(dc.shade, '파란 머리 — 데님(다 blue)도 고른다');
  /* 한 묶음 안 — 같은 shade 금지 · 같은 hue 되도록(옛 컷 포함) */
  const two = [{ n: 1, color: 'denim' }, { n: 2, color: 'denim' }]; C.shadeize(two, card, [{ n: 9, color: 'denim', shade: 'indigo' }], {}, rnd);
  assert(two[0].shade !== two[1].shade && !two.some(c => c.shade === 'indigo'), '옛 컷 · 같은 묶음과 shade 겹침 없음 ' + two.map(c => c.shade));
  const hv = [{ n: 1, color: 'vivid' }, { n: 2, color: 'jewel' }]; for (let i = 0; i < 200; i++) { C.shadeize(hv, card, [], {}, rnd); const h = hv.map(c => P.shadesOf(c.color).find(s => s.key === c.shade).hue); assert(h[0] !== h[1], '같은 hue 되도록 피함 ' + h); }
  /* 색 묶음 없는 칸은 shade 없음 */
  const nc = { n: 1 }; C.shadeize([nc], card, [], {}, rnd); assert(!('shade' in nc)); }

/* 5. check — 그 묶음에 없는 shade · 겹침 · 코스프레 · 색 고정 옷 · 머리 갈래 */
{ const card = C.cardOf('he'); card.world = 'fantasy'; const cuts = C.plan(card, SEVEN, [], { seed: 4 }).cuts;
  /* 세계컷 색 컷(2026-12-11 — 묶음마다 넷)은 옷 색이 없다 — 이 검사는 옷 색 컷을 보니 표시를 떼고 색 · shade 를 다시 준다 */
  { const unw = cuts.filter(c => c.wcol); unw.forEach(c => { delete c.wcol; }); C.colorize(unw, cuts.filter(c => !unw.includes(c)), [], () => 0.42); C.shadeize(unw, card, cuts.filter(c => !unw.includes(c)), {}, () => 0.42); }
  const c0 = cuts.find(c => c.shade), rest = cuts.filter(c => c !== c0);
  const errs = x => C.check([{ ...c0, ...x }], card, rest);
  assert.deepEqual(errs({}), [], 'shade 그대로 통과');
  assert(errs({ shade: 'nope' }).some(e => /묶음 .* 에 없다/.test(e)), '묶음에 없는 shade');
  const pink = P.shadesOf(c0.color).find(s => s.hue === 'pink'); if (pink) assert(errs({ shade: pink.key }).some(e => /머리색과 같은 갈래/.test(e)), '머리색 갈래');
  assert(C.check([c0, { ...c0, n: 9, place: 'x_other' }], card, rest).some(e => /옷 색 shade .* 2 번/.test(e)), 'shade 겹침');
  const cc = cuts.find(C.isCosplay); assert(C.check([{ ...cc, shade: 'cobalt' }], card, cuts.filter(c => c !== cc)).some(e => /옷 색 · 데니어/.test(e)), '코스프레의 shade');
  /* 옛 기록 · 옛 계획(shade 없이 color 만) 통과 */
  assert.deepEqual(C.check(cuts.map(c => { const x = { ...c }; delete x.shade; return x; }), card, []), [], '옛 묶음(shade 없음) 통과'); }

/* 6. 조립부 — shade 없는 옛 장면은 결정적(카드 | 세계 | 번호) · 머리 hue 피함 · 직접 고른 shade · 묶음에 없는 shade 는 결정적 · 색 묶음 없는 장면은 그대로 */
{ const opts = (w, n) => ({ world: w, style: S['default'], tree, tree2, n });
  const scene = C.plan((() => { const cd = C.cardOf('he'); cd.world = 'fantasy'; return cd; })(), SEVEN, [], { seed: 5 }).cuts.find(c => c.shade);
  const old = { ...scene, color: 'pastel' }; delete old.n; delete old.shade;
  if (old.ostyle) { old.ostyle = { ...old.ostyle }; delete old.ostyle.pattern; }   /* 옛 장면엔 무늬(2026-11-29)가 없다 */
  const ol = t => (t.match(/^Outfit: .*$/m) || [''])[0];
  const a = P.buildCasual(D, S, 'he', old, opts('fantasy', 3)), b = P.buildCasual(D, S, 'he', old, opts('fantasy', 3));
  assert.equal(a, b, '같은 입력 같은 색');
  const auto = P.autoShade('pastel', 'he', 'fantasy', 3, 'pink');
  assert(auto && auto.hue !== 'pink' && ol(a).includes(' — in ' + auto.en + '; ') && !/such as/.test(a), '옛 장면 — 결정적 shade(머리 hue 피함) ' + ol(a));
  const seen = new Set(); for (let n = 1; n <= 40; n++) { const s = P.shadeFor(he, 'fantasy', old, n); assert(s.hue !== 'pink'); seen.add(s.key); }
  assert(seen.size >= 4, '번호마다 다른 색 ' + [...seen]);
  assert(ol(P.buildCasual(D, S, 'he', { ...old, shade: 'butter' }, opts('fantasy', 3))).includes(' — in soft pastel butter yellow; '), '직접 고른 shade');
  assert(ol(P.buildCasual(D, S, 'he', { ...old, shade: 'cobalt' }, opts('fantasy', 3))).includes(' — in ' + auto.en + '; '), '그 묶음에 없는 shade 는 결정적으로');
  const rec = P.casualRecord(D, S, 'he', old, opts('fantasy'), 3); assert(rec.prompt === a && !rec.scene.shade, '기록(번호 3) — 같은 글, 장면엔 정한 shade 를 적지 않는다(옛 계획 그대로)');
  const nocol = { ...old }; delete nocol.color; assert(!/reads clearly at first glance/.test(ol(P.buildCasual(D, S, 'he', nocol, opts('fantasy', 3)))), '색 묶음 없는 장면은 그대로(색 줄 없음)');
  /* 긴 꼴 · 구조판도 같은 shade 글 */
  for (const st of Object.keys(S.styles).filter(k => !S.styles[k].retired)) {
    const t = P.buildCasual(D, S, 'he', { ...old, shade: 'mint' }, { ...opts('fantasy', 3), style: st });
    if (!t || P.colorFixed(C.outfitEn(old))) continue;
    assert(t.includes('soft pastel mint green') && !t.includes('such as powder pink'), st + ' — shade 글');
  } }

/* 6-2. 여러 색 조합(2026-12-07) — (a) 여러 색 묶음이면 제 line 글 · 무늬는 colorLine 그대로 (b) hues 에 머리 갈래가 든 shade 는 피한다(계획기 · 조립부 · check) · 한 묶음 안 든 갈래도 되도록 안 겹침
   (c) 색 고정 옷엔 안 붙는다 (d) 계획기는 한 묶음 안 여러 색 · 단색 반반(명세 2판) (e) line 앞말이 {color} 안에 또 나오지 않음 */
{ const opts = (w, n) => ({ world: w, style: S['default'], tree, tree2, n }), ol = t => (t.match(/^Outfit: .*$/m) || [''])[0];
  const cd = C.cardOf('he'); cd.world = 'fantasy';
  const base = { ...C.plan(cd, SEVEN, [], { seed: 5 }).cuts.find(c => c.shade) }; delete base.n;
  if (base.ostyle) { base.ostyle = { ...base.ostyle }; delete base.ostyle.pattern; }
  const L = k => CL.colors.find(g => g.key === k).line;
  /* (a) */
  assert(ol(P.buildCasual(D, S, 'he', { ...base, color: 'twotone', shade: 'navy_white' }, opts('fantasy', 3))).includes(L('twotone').replace('{color}', 'navy blue and crisp white')), '투톤 line');
  assert(ol(P.buildCasual(D, S, 'he', { ...base, color: 'tonal', shade: 'tonal_green' }, opts('fantasy', 3))).includes(' — in layered greens — sage, olive and deep pine, lighter and darker shades of one colour on different pieces; the tonal layering reads clearly at first glance'), '톤온톤 line');
  assert(ol(P.buildCasual(D, S, 'he', { ...base, color: 'pop', shade: 'black_cobalt' }, opts('fantasy', 3))).includes(' — mostly black with one cobalt-blue piece or trim; the single accent piece stands out clearly at first glance'), '포인트 line');
  assert(ol(P.buildCasual(D, S, 'he', { ...base, color: 'block', shade: 'block_red' }, opts('fantasy', 3))).includes(' — colour-blocked in red, navy and white, bold separate panels of each; every colour reads clearly at first glance'), '컬러 블록 line');
  const pt = ol(P.buildCasual(D, S, 'he', { ...base, color: 'pattern', shade: 'stripe' }, opts('fantasy', 3)));
  assert(pt.includes(' — in bold navy-and-white stripes; the outfit colour reads clearly at first glance'), '무늬는 colorLine 그대로 ' + pt);
  const single = ol(P.buildCasual(D, S, 'he', { ...base, color: 'vivid', shade: 'cobalt' }, opts('fantasy', 3)));
  assert(single.includes(' — in bright cobalt blue; the outfit colour reads clearly at first glance'), '단색 묶음 글 그대로');
  /* 무늬 덧말(ostyle.pattern)은 line 의 {color} 뒤에 그대로 */
  const pat = { ...base, ostyle: { ...(base.ostyle || {}), pattern: 'stripe' }, color: 'twotone', shade: 'navy_white' }, pw = patOf(pat, 'navy blue and crisp white');
  if (pw) assert(ol(P.buildCasual(D, S, 'he', pat, opts('fantasy', 3))).includes(L('twotone').replace('{color}', 'navy blue and crisp white' + pw)), '투톤 + 무늬 덧말');
  /* (b) 분홍 머리(헬륨) — 계획기 · 조립부 둘 다 hues 에 pink 든 shade 를 안 고른다 */
  let x = 7; const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  const PINKY = new Set(CL.colors.flatMap(g => g.shades.filter(s => (s.hues || [s.hue]).includes('pink')).map(s => s.key)));
  assert(['choc_pink', 'burgundy_blush', 'tonal_pink', 'grey_pink', 'block_fuchsia'].every(k => PINKY.has(k)), 'pink 든 여러 색 shade');
  for (const g of ['twotone', 'tonal', 'pop', 'block']) {
    const got = {}; for (let i = 0; i < 400; i++) { const c = { n: 1, color: g }; C.shadeize([c], cd, [], {}, rnd); got[c.shade] = 1; }
    assert(!Object.keys(got).some(k => PINKY.has(k)) && Object.keys(got).length === CL.colors.find(r => r.key === g).shades.filter(s => !PINKY.has(s.key)).length, '계획기 — 분홍 머리 ' + g + ' ' + Object.keys(got));
    for (let n = 1; n <= 60; n++) { const a = P.autoShade(g, 'he', 'fantasy', n, 'pink'); assert(a && !PINKY.has(a.key), '조립부 자동 — 분홍 머리 ' + g + ' ' + a.key); }
  }
  for (let n = 1; n <= 30; n++) assert(!PINKY.has(P.shadeFor(he, 'fantasy', { color: 'block' }, n).key), 'shadeFor — 머리 갈래 hues 피함');
  const c0 = C.plan(cd, SEVEN, [], { seed: 4, world: false }).cuts.find(c => c.shade), rest0 = C.plan(cd, SEVEN, [], { seed: 4, world: false }).cuts.filter(c => c.n !== c0.n);   /* world: false — 옷 색 컷이 남게(2026-12-11 세계컷 색) */
  assert(C.check([{ ...c0, color: 'twotone', shade: 'choc_pink' }], cd, rest0).some(e => /머리색과 같은 갈래/.test(e)), 'check — 둘째 색이 머리 갈래');
  assert(!C.check([{ ...c0, color: 'twotone', shade: 'navy_white' }], cd, rest0).some(e => /머리색과 같은 갈래/.test(e)), 'check — 머리 갈래 없는 투톤 통과');
  /* 한 묶음 안 — 든 갈래 하나라도 겹치면 뒤로(철 — grey 머리) */
  const fe = C.cardOf('fe'); fe.world = 'fantasy';
  for (let i = 0; i < 200; i++) { const two = [{ n: 1, color: 'twotone' }, { n: 2, color: 'pop' }]; C.shadeize(two, fe, [], {}, rnd);
    const h = two.map(c => { const r = P.shadesOf(c.color).find(s => s.key === c.shade); return r.hues; });
    assert(!h[1].some(k => h[0].includes(k)) && !h.flat().includes('grey'), '든 갈래 안 겹침 · 머리 grey 피함 ' + JSON.stringify(h)); }
  /* (c) 색 고정 옷 — 여러 색 묶음이어도 색 줄 없음 */
  const fx = ol(P.buildCasual(D, S, 'he', { ...base, outfit: 'a black leather biker jacket over a fitted top and jeans', color: 'block', shade: 'block_red' }, opts('fantasy', 3)));
  assert(fx && !/colour-blocked|reads clearly at first glance|stands out clearly/.test(fx), '색 고정 옷엔 안 붙는다 ' + fx);
  /* (d) colorize — 한 묶음 안 여러 색 · 단색 반반(짝수면 딱 반, 홀수면 하나 차이) · 한 칸이면 반반 난수 · 묶음 겹침 없음 */
  const MULTI = new Set(CL.colors.filter(g => g.multi).map(g => g.key));
  for (const n of [4, 5, 6]) for (let i = 0; i < 300; i++) { const cs = Array.from({ length: n }, (_, j) => ({ ...base, n: j + 1 })); C.colorize(cs, [], [], rnd);
    const m = cs.filter(c => MULTI.has(c.color)).length; assert(Math.abs(2 * m - n) <= 1 && new Set(cs.map(c => c.color)).size === n, '반반 ' + n + ' 칸 — multi ' + m); }
  { let m = 0; const N = 2000; for (let i = 0; i < N; i++) { const c = { ...base }; C.colorize([c], [], [], rnd); if (MULTI.has(c.color)) m++; } assert(m / N > 0.45 && m / N < 0.55, '한 칸 반반 ' + (m / N).toFixed(3)); }
  /* 이미 쓴 묶음은 뒤로 — 그 쪽 안에서 그대로(쓴 것 빼고 남은 하나면 그것). 다른 세계 묶음(others)으로 준다 — 이 묶음의 옛 컷(old)은 반반 셈에도 들어 한쪽만 나온다 */
  const used = CL.colors.map(g => g.key).filter(k => k !== 'tonal' && k !== 'vivid').map(k => ({ color: k })), got = new Set();
  for (let i = 0; i < 60; i++) { const c = { ...base }; C.colorize([c], [], used, rnd); assert(['tonal', 'vivid'].includes(c.color), '쓴 묶음은 뒤로 ' + c.color); got.add(c.color); }
  assert.equal(got.size, 2, '두 쪽 다');
  { const c = { ...base }; C.colorize([c], [{ color: 'pastel' }, { color: 'vivid' }], [], rnd); assert(MULTI.has(c.color), '옛 단색 둘 뒤엔 여러 색 ' + c.color); }
  /* (e) 새 넷 × shade 전부 — line 앞말(「in two clearly contrasting colours」 · 「colour-blocked in」 …)이 {color} 글에 또 나오지 않고, 묶음 글(en · such as)이 지시문에 안 들어간다 */
  for (const g of CL.colors.filter(g => g.line)) { const head = g.line.split('{color}')[0].replace(/^ — /, '').replace(/^in /, '').replace(/,\s*$/, '').trim();
    for (const sh of g.shades) { const o = ol(P.buildCasual(D, S, 'he', { ...base, color: g.key, shade: sh.key }, opts('fantasy', 3)));
      assert(o.includes(g.line.replace('{color}', sh.en)) && !o.includes(g.en) && !/such as/.test(o) && (!head || o.split(head).length === 2) && !sh.en.includes(head || '\u0000'), '말 겹침 없음 ' + g.key + ' ' + sh.key + ' ' + o); } } }

/* 7. 쓴 수 읽기 — 그린 기록 scene.shade + 안 그린 계획 파일(그린 번호 · 지난 판 · 지금 다시 짜는 카드 세계는 빼고, replan 이 이긴다) */
{ const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shade-use-'));
  try {
    const put = (f, x) => { fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), JSON.stringify(x)); };
    put('img/records/x/fantasy-casual1.s-ui.json', { scene: { color: 'pastel', shade: 'mint' } });
    put('img/records/x/fantasy-casual2.s-ui.json', { scene: { color: 'pastel' } });   /* 옛 기록 — shade 없음 */
    put('img/records/x/fantasy-casual-plan.json', { card: 'x', world: 'fantasy', cuts: [{ n: 1, color: 'pastel', shade: 'peach' }, { n: 4, color: 'vivid', shade: 'cobalt' }] });   /* 1번은 그렸다 */
    put('img/records/x/mecha-casual-plan.json', { card: 'x', world: 'mecha', cuts: [{ n: 2, color: 'earth', shade: 'camel' }] });
    put('img/records/x/mecha-casual2-replan.json', { card: 'x', world: 'mecha', cuts: [{ n: 2, color: 'earth', shade: 'rust' }] });
    put('img/records/x/mecha-casual-plan.initial.json', { card: 'x', world: 'mecha', cuts: [{ n: 3, color: 'mono', shade: 'jet' }] });
    put('img/records/y/steampunk-casual-plan.json', { card: 'y', world: 'steampunk', cuts: [{ n: 5, color: 'mono', shade: 'jet' }] });
    const roots = [path.join(tmp, 'img'), path.join(tmp, 'none')];
    assert.deepEqual(C.shadeUsage(roots), { mint: 1, cobalt: 1, rust: 1, jet: 1 }, '기록 + 예약 ' + JSON.stringify(C.shadeUsage(roots)));
    assert.deepEqual(C.shadeUsage(roots, { plans: false }), { mint: 1 }, '기록만');
    assert.deepEqual(C.shadeUsage(roots, { skip: ['y|steampunk'] }), { mint: 1, cobalt: 1, rust: 1 }, '지금 다시 짜는 카드 · 세계는 안 센다');
    /* CLI — --shade-usage 로 읽고 plan.json 에 shade 가 적힌다. 여덟 장 · 씨앗 8 — 세계컷 색(2026-12-11)이 묶음마다 넷이라 옷 색 컷이 남는 씨앗 */
    const out = path.join(tmp, 'out'), o = require('node:child_process').spawnSync(process.execPath, [path.join(R, 'tools/casual-plan.cjs'), 'he', '--world', 'fantasy', '--slots', '1,2,3,4,5,6,7,8', '--records', path.join(tmp, 'none'), '--usage', 'none', '--cosplay-usage', 'none', '--shade-usage', roots[0], '--seed', '8', '--out', out], { encoding: 'utf8' });
    assert.equal(o.status, 0, o.stderr);
    const plan = JSON.parse(fs.readFileSync(path.join(out, 'plan.json'), 'utf8')), cs = plan.cuts.filter(c => c.color);
    assert(cs.length && cs.every(c => c.shade) && !cs.some(c => ['mint', 'cobalt', 'rust', 'jet'].includes(c.shade)) && plan.shadeRead === roots[0], '계획에 shade · 쓴 shade 는 뒤로 ' + cs.map(c => c.shade));
    const rec = JSON.parse(fs.readFileSync(path.join(out, `fantasy-casual${cs[0].n}.${C.STYLE}-ui.json`), 'utf8')); assert.equal(rec.scene.shade, cs[0].shade, '기록에 scene.shade');
    /* 지시문 묶음 — 계획 shade 그대로 · settings 로 묶음을 바꾸면 shade 를 버리고 조립부가 정한다 */
    fs.renameSync(path.join(out, 'plan.json'), path.join(tmp, 'plan-fantasy.json'));
    const card = PK.cardOf('he'), set = PK.initSettings(card, [path.join(tmp, 'plan-fantasy.json')]), pl = [{ ...plan, path: path.join(tmp, 'plan-fantasy.json') }];
    const s0 = PK.slots(card, pl).find(s => s.cut && s.cut.n === cs[0].n), r0 = PK.recordOf(card, set, s0);
    assert(r0.scene.shade === cs[0].shade && r0.storage.scenes.he.shade === cs[0].shade, '묶음 — 계획 shade');
    const other = CL.colors.map(g => g.key).find(k => k !== cs[0].color); set.casual[s0.slot].color = other;
    const r1 = PK.recordOf(card, set, s0), want = P.shadeFor(he, 'fantasy', { color: other }, cs[0].n);
    { const ol1 = (r1.prompt.match(/^Outfit: .*$/m) || [''])[0], at = ol1.indexOf(' — in ' + want.en);   /* 색 글 바로 뒤는 「; 」 이거나 무늬 · 꾸밈 자리(「 with … 」 · 「 and … 」 — 옷 꾸밈 축이 색 줄에 엮인다). 「; 」 만 받다가 꾸밈 축이 생긴 뒤 깨져 있었다(2026-12-15) */
      assert(!r1.scene.shade && r1.scene.color === other && at >= 0 && /^(?:; | with | and )/.test(ol1.slice(at + (' — in ' + want.en).length)), '묶음 — 갈래를 바꾸면 조립부가 정한 shade'); }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); } }

console.log('PASS 옷 색 shade: 표 열여섯 묶음(여러 색 다섯 — line · hues) · 여러 색 line · hues 머리 갈래 피함 · 색 고정 옷 · 한 묶음 반반 · 말 겹침 없음 · 머리 hue 읽기 · 계획(묶음 안 · 겹침 없음 · 분홍 머리에 분홍 없음 · 기록 · 지시문) · 덜 쓴 shade 먼저(1000 번) · 같은 hue 되도록 · check · 옛 장면 결정적 · 긴 꼴 · 구조판 · 쓴 수 읽기 · CLI · 지시문 묶음');
