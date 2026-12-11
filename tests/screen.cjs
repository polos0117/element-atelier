/* 화면 검사 — 화풍 비교·생성기를 브라우저로 연다(전시관 · 도감은 2026-11-12 「들어가는 곳」 층으로 — tests/walk-orbit · walk-family · walk-list · walk-card.cjs). 폰(390)과 PC(1280) — 깊은 흐름은 폰에서만, PC 는 열고 칸 수 · 넘침 · 콘솔 + 생성기 걸음(2026-11-12).
   생성기(공방 모음 통합 생성기 꼴): 나라 › 카드 › 갈래 › 단계. 세계 그림은 세계 → 덧붙임 → 지시문. 일상컷은 트리 버전2 — 시대 → 장소 → … 한 칸씩,
   해방(트리 밖 + 까닭), 랜덤(처음부터), 여기부터 다시, 다 골랐다 결과(지시문·파일 이름), 폰은 칩 레일 + 아래 막대 + 시트. 주소 ?card=&o=. 콘솔 오류 없음. 옆으로 넘치지 않음.
   Run: ESM_DIR=<preact 가 든 node_modules> CHROMIUM_PATH=<chrome> node tests/screen.cjs   (PORT 로 자리 바꾸기, 기본 8794) */
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require('playwright');
process.env.ESM_DIR = process.env.ESM_DIR || require('./lib/harness.cjs').ESM_DIR;   /* ESM_DIR 이 비면 공용 손(tests/lib/harness.cjs)의 기본 자리 — 맨 실행으로도 돈다(최종 검토 B12) */
const ROOT = path.resolve(__dirname, '..'), PORT = +(process.env.PORT || 8794), BASE = 'http://127.0.0.1:' + PORT;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.md': 'text/markdown', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((q, s) => {
  const p = decodeURIComponent(new URL(q.url, BASE).pathname), file = path.join(ROOT, p === '/' ? 'index.html' : p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(s);
});
const ESM = { 'https://esm.sh/preact@10.24.3': 'preact/dist/preact.mjs', 'https://esm.sh/preact@10.24.3/hooks': 'preact/hooks/dist/hooks.mjs' };
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/element-design.json'), 'utf8'));
const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/style.json'), 'utf8'));
const IMGJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/img.json'), 'utf8'));
/* 지시문 표 · 조립기(node 쪽) — 생성기는 기본 화풍(짧은 판 — 2026-11-09)으로 짓는다. 구조판 mmorpg2d · semireal 은 2026-11-11 내렸다(그림 없는 화풍) */
const { T, P } = (() => { const c = { window: {} }; require('node:vm').createContext(c); for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/prompt-element.js']) require('node:vm').runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), c); return { T: c.window.AtelierSpec, P: c.window.AtelierPrompt }; })();
const RETIRED = Object.keys(S.styles).filter(k => S.styles[k].retired), LIVE = Object.keys(S.styles).filter(k => !S.styles[k].retired);
const lineOf = (txt, head) => (String(txt).split('\n').find(l => l.startsWith(head)) || '');   /* 짧은 판의 줄 하나(단락도 한 줄) */

(async () => {
  await new Promise(r => server.listen(PORT, r));
  const br = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  let checks = 0;
  const open = async (url, viewport) => {
    const ctx = await br.newContext({ viewport });
    await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => {
      const file = process.env.ESM_DIR && ESM[r.request().url().split('?')[0]];
      if (!file || !fs.existsSync(path.join(process.env.ESM_DIR, file))) return r.abort();
      return r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(process.env.ESM_DIR, file), 'utf8').replace(/from"preact"/g, 'from"https://esm.sh/preact@10.24.3"') });
    });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|net::|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await page.goto(BASE + url); return { ctx, page, errors };
  };
  const noOverflow = async (page, w) => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), w + ' 옆으로 넘친다');
  const state = pg => pg.evaluate(() => window.AtelierStudio.state());
  const openOf = async pg => (await state(pg)).open;
  const promptOf = pg => pg.evaluate(() => window.AtelierStudio.prompt());
  /* 폰은 🎲 메뉴 안, PC 는 판 밑 — 같은 data-* */
  const menu = async pg => { const m = pg.locator('[data-menu="rand"]'); if (await m.count()) await m.click(); };
  const randAll = async (pg, k) => { await menu(pg); await pg.click('[data-rand-all="' + k + '"]'); };
  /* 다 골랐다로 — 「다 골랐다로」 단추가 있으면 그것(PC 판 밑 · 폰 🎲 메뉴), 없으면 남은 칸(골라도 되는 칸)을 다음·건너뛰기로 넘긴다 */
  const toDone = async pg => {
    for (let i = 0; i < 12 && (await openOf(pg)) !== 'done'; i++) {
      if (await pg.locator('#panel [data-open="done"]').count()) { await pg.click('#panel [data-open="done"]'); continue; }
      const m = pg.locator('[data-menu="rand"]');
      if (await m.count()) { await m.click(); if (await pg.locator('#hbar .hmenu [data-open="done"]').count()) { await pg.click('#hbar .hmenu [data-open="done"]'); continue; } await m.click(); }
      const nx = pg.locator('#hbar [data-skip], #hbar [data-next], #panel [data-next]').first();
      assert(await nx.count(), '넘길 단추가 없다 — ' + (await openOf(pg)));
      await nx.click();
    }
    assert.equal(await openOf(pg), 'done', '다 골랐다에 못 갔다');
  };

  for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 900 }]) {
    const mob = vp.width <= 768;
    let v;
    /* 화풍 비교(2026-11-07 — 삼국지 공방과 같이) — 도구 막대에 화풍(2026-11-12 「들어가는 곳」), 묶음이 없으면 빈 안내, 있으면 화풍마다 칸 */
    { const SC = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/style-compare.json'), 'utf8')), sv = await open('/styles.html', vp);
      await sv.page.waitForSelector('.sc-lede');
      assert.equal(await sv.page.locator('h1.tb-name').textContent(), '화풍', '화풍 도구 막대');
      if (!SC.rounds.length) assert.equal(await sv.page.locator('.sc-cell').count(), 0, '묶음 없음 — 빈 안내');
      else { await sv.page.waitForSelector('.sc-cell'); const R0 = SC.rounds.slice().sort((a, b) => a.key < b.key ? 1 : -1)[0]; assert.equal(await sv.page.locator('.sc-style').count(), R0.styles.length, '화풍마다 한 칸'); }
      await noOverflow(sv.page, vp.width + ' 화풍 비교'); assert.deepEqual(sv.errors, [], '화풍 비교 콘솔'); checks += 4; await sv.ctx.close(); }
    /* 생성기 화풍 고르개 — 맨 위 기본(''), 고르면 지시문 · 파일 이름이 그 화풍. 내린 화풍(retired — 2026-11-11 그림 없는 화풍)은 목록 · 주소에서 빠진다 */
    if (mob) { { assert(RETIRED.includes('kv_jp_paint') && RETIRED.includes('mmorpg2d') && LIVE.includes('game_keyart') && LIVE.includes('cinematic_keyart') && LIVE.includes(S.default), '내린 화풍 · 살아 있는 화풍(설계)');
      const gv = await open('/prompt.html?card=fe&o=world&world=fantasy', vp), gp = gv.page; await gp.waitForSelector('.hchip');
      const ov = await gp.$$eval('#st-style option', os => os.map(o => o.value));
      assert.equal(ov[0], '', '화풍 맨 위는 기본'); assert.deepEqual(ov.slice(1).sort(), LIVE.filter(k => k !== S.default).sort(), '화풍 목록 — 살아 있는 화풍만(기본은 맨 위 한 칸)');
      assert(ov.includes('game_keyart') && ov.includes('cinematic_keyart') && !ov.includes(S.default) && !RETIRED.some(k => ov.includes(k)), '화풍 목록 — 내린 화풍(kv_jp_paint · mmorpg2d …)이 없다');
      const d0 = await promptOf(gp);
      assert(d0.startsWith('A full-body vertical 2:3 (1024×1536) character card image of an adult woman — ') && d0.includes('\n1. STYLE\n' + P.splitNo(P.shortStyle(S, S.default)).text + '\n'), '기본 화풍 지시문(칸 꼴 — 2026-11-11 3단계)');
      await gp.selectOption('#st-style', 'game_keyart'); { const pk = await promptOf(gp); assert(/^A full-body vertical 2:3 \(1024×1536\)/.test(pk) && pk !== d0 && pk.includes('\n1. STYLE\n' + P.splitNo(P.shortStyle(S, 'game_keyart')).text + '\n'), '고른 화풍 지시문(짧은 판 — 2026-11-09, 화풍 단락만 바뀐다)'); }
      assert.equal(await gp.locator('#st-style').inputValue(), 'game_keyart'); assert.equal((await state(gp)).style, 'game_keyart', '고른 화풍으로 짓는다');
      await gp.selectOption('#st-style', ''); assert.equal(await promptOf(gp), d0, '기본으로 돌아옴');
      assert.deepEqual(gv.errors, [], '생성기 화풍 콘솔'); checks += 9; await gv.ctx.close(); }
    /* 내린 화풍은 주소 ?style= 로도 안 고른다 — 기본으로 */
    { const rv = await open('/prompt.html?card=fe&o=world&world=fantasy&style=mmorpg2d', vp), rp = rv.page; await rp.waitForSelector('.hchip');
      assert.equal(await rp.locator('#st-style').inputValue(), '', '내린 화풍 주소 — 고르개는 기본'); assert.equal((await state(rp)).style, S.default, '내린 화풍 주소 — 기본 화풍으로 짓는다');
      assert((await promptOf(rp)).startsWith('A full-body vertical 2:3 (1024×1536)'), '내린 화풍 주소 — 칸 꼴(구조판 아님)');
      /* 이 기기에 기억된 고른 화풍이 내린 것이어도 — 기본으로 */
      await rp.evaluate(() => { const k = 'element_studio_v1', o = JSON.parse(localStorage.getItem(k) || '{}'); o.stylePick = 'kv_jp_paint'; localStorage.setItem(k, JSON.stringify(o)); });
      await rp.goto(BASE + '/prompt.html?card=fe&o=world&world=fantasy'); await rp.waitForSelector('.hchip');
      assert.equal(await rp.locator('#st-style').inputValue(), '', '내린 화풍 기억값 — 고르개는 기본'); assert.equal((await state(rp)).style, S.default, '내린 화풍 기억값 — 기본 화풍으로 짓는다');
      assert.deepEqual(rv.errors, [], '내린 화풍 주소 콘솔'); checks += 6; await rv.ctx.close(); }
    }
    /* 생성기 — 세계 그림: 주소대로 카드·세계 → 덧붙임 → 다 골랐다. 기본 화풍(짧은 판 — 2026-11-09)으로 걷는다(구조판 mmorpg2d 는 2026-11-11 내렸다) */
    const SH = T.WORLD_SHORT, CS = T.CASUAL.short, DEF = S.default, row = (list, k) => list.find(r => r.key === k);
    v = await open('/prompt.html?card=fe-steel-sword&o=world&world=mecha', vp);
    const p = v.page; await p.waitForSelector('.hchip'); assert.equal((await state(p)).style, DEF, '생성기는 기본 화풍');
    assert.equal(await openOf(p), 'world', '처음 밟는 갈래는 첫 단계부터(세계는 주소대로 눌려 있다)');
    assert.equal(await p.locator('#panel .opt[data-pick="mecha"][aria-pressed="true"]').count(), 1, '주소의 세계가 눌려 있다');
    await p.click('#panel .opt[data-pick="mecha"]'); assert.equal(await openOf(p), 'scene', '세계 다음 장면');
    /* 장면 — 세계 글대로 + 설계표 scenes, 시간대 고르개. 자세·표정 — 카드 자세 + 자세 일곱, 표정 고르개 */
    assert.equal(await p.locator('#panel .opt[data-pick]').count(), 1 + D.nations.find(n => n.key === 'fe').worlds.mecha.scenes.length, '장면 선택지');
    await p.selectOption('#panel select[data-shot="time"]', 'night');
    await p.click('#panel .opt[data-pick="foundry"]'); assert.equal(await openOf(p), 'pose', '장면 다음 자세');
    assert.match(await p.locator('.hchip[data-open="scene"]').textContent(), /궤도 주조소 · 밤/, '장면 칩');
    await p.selectOption('#panel select[data-shot="expr"]', 'confident');
    await p.click('#panel .opt[data-pick="stride"]'); assert.equal(await openOf(p), 'sil', '자세 다음 실루엣(2026-11-09)');
    assert.match(await p.locator('#panel .opt[data-pick=""]').textContent(), /카드 설계값/, '실루엣 첫 선택지는 카드 설계값');
    await p.click('#panel .opt[data-pick=""]'); assert.equal(await openOf(p), 'design', '실루엣 다음 설계 줄');
    assert.equal(await p.locator('.hchip[data-open="world"]').count(), 1, '세계 칩');
    /* 설계 줄 — 실루엣·얼굴 싣기 체크(설계표 look 값 목록), 노출. 얼굴을 끄면 FACE 줄이 빠진다 */
    assert.equal(await p.locator('#panel [data-lookcheck]').count(), 2, '실루엣·얼굴 싣기');
    assert((await p.locator('#panel .design-list').first().textContent()).includes('mirror-polished steel-silver'), '설계표 머리색(검 주민 — 물건 재질)이 목록에');
    await p.selectOption('#panel select[data-exposure]', 'moderate');
    await p.uncheck('#panel [data-lookcheck="face"]');
    if (mob) await p.click('#hbar [data-next="design"]'); else await p.click('[data-next="design"]');
    assert.equal(await openOf(p), 'look', '설계 줄 다음 외형');
    assert.equal(await p.locator('#panel details.grp').count(), 4, '외형 네 묶음');
    await p.evaluate(() => { document.querySelector('#panel details.grp[data-grp="hair"]').open = true; });   // 머리 묶음은 접혀 있다
    await p.selectOption('#panel select[data-param="hair color"]', 'silver');
    if (mob) await p.click('#hbar [data-next="look"]'); else await p.click('[data-next="look"]');
    assert.equal(await openOf(p), 'notes', '외형 다음 덧붙임');
    assert.match(await p.locator('.hchip[data-open="look"]').textContent(), /1칸/, '외형 칩');
    await p.fill('textarea[data-note="scene"]', 'a windy ridge');
    if (mob) await p.click('#hbar [data-next="notes"]'); else await p.click('[data-next="notes"]');
    assert.equal(await openOf(p), 'done');
    let t0 = await promptOf(p);
    const first = x => { const i = x.indexOf('. '); return i > 0 ? x.slice(0, i + 1) : x; };
    assert(t0.startsWith(SH.head.split('{')[0] + 'a citizen of the Iron Nation, of the Steel House.') && t0.includes('\n1. STYLE\n' + P.splitNo(P.shortStyle(S, DEF)).text + '\n') && t0.includes('\n' + SH.face.replace('described above', 'described below') + '\n\n') && t0.includes('\nScene note: a windy ridge\n'), '세계 지시문(칸 꼴) ' + t0.slice(0, 80));
    assert(t0.includes('\nExposure (moderate): the costume above opens at the collarbone') && !/Exposure \(bold\)/.test(t0) && !lineOf(t0, 'Face — her own: ') && !/first impression/.test(t0) && !t0.includes('tempered-blue') && /\bhair\b/.test(lineOf(t0, 'Body and hair: ')) && /^World: year 2150/.test(lineOf(t0, 'World: ')) && lineOf(t0, 'Costume: ').includes('she is a female mecha personification'), '설계 칸(노출 · 얼굴 끔 · 실루엣 · 메카 설계)이 지시문에 ' + lineOf(t0, 'Body and hair: '));
    assert(lineOf(t0, 'This card: ').includes('the orbital foundry floor') && t0.includes('\n' + row(T.WORLD_TIMES, 'night').en.replace(/^TIME & WEATHER:/, 'Time & weather:') + '\n') && lineOf(t0, 'Pose: ') === 'Pose: ' + row(T.WORLD_POSES, 'stride').en.replace(/[.;:]+$/, '') + '.' && [T.EXPRESSION_DETAIL.serious, T.EXPRESSION_DETAIL.confident].some(e => lineOf(t0, 'Expression: ').startsWith('Expression: ' + first(e).replace(/\.$/, ''))), '장면·시간대·자세·표정이 지시문에 ' + lineOf(t0, 'Expression: '));
    assert(t0.includes('\n' + SH.end.replace('{symbol}', 'Fe').replace('{number}', '26').replace('One figure only, natural hands with five fingers; ', 'One figure only; ')) && t0.includes('\n' + SH.composition + '\n') && /\nAvoid: [^\n]+$/.test(t0), '구도 · 끝 줄(기호 · 번호) · Avoid');
    assert((await p.locator(mob ? '.hres .file' : '#file-name').textContent()).includes('fe-steel-sword_mecha_' + DEF + '_f.webp'), '파일 이름');
    await p.click('[data-open="world"]'); await p.click('[data-pick="fantasy"]');
    assert.equal(await openOf(p), 'scene', '다 고른 뒤 고쳐도 바로 다음 칸(건너뛰지 않는다)');
    await toDone(p); assert.equal(await openOf(p), 'done', '「다 골랐다로」');
    const tf = await promptOf(p);
    /* 기질 세계컷(2026-12-03) — 그 카드 기질이 있으면 자세 줄은 world.empty 행. 2026-12-04(「기본서기도 이전 자세로 해줘」)부터 행은 「{pose}, {held}, <표정>」 —
       몸 자세 {pose} 는 기질 전 기본 자세(SH.pose) 그대로라 줄은 늘 기본 자세로 시작하고, 기질 행이면 그 뒤에 행의 손({held} — 빈손 + 쥐는 법)이 붙는다(낱말 상한에 따라 표정 마디는 빠질 수 있다) */
    const tmHeld = await p.evaluate(() => { const TM = window.AtelierTemper, r = TM && (TM.worldFor('fe-steel-sword', 'empty') || TM.worldFor('fe', 'empty')); if (!r) return '';
      const tail = String(TM.table().lines.world).split('{en}')[1] || '', w = TM.worldPose(Object.assign({}, r, { en: '{held}' }), 'empty', false, null, false, '');
      return tail && w.endsWith(tail) ? w.slice(0, w.length - tail.length) : w; });
    assert(!tf.includes('plating') && !tf.includes('MECHA DESIGN') && /\beyes\b/.test(lineOf(tf, 'Face — her own: ')) && /^World: a fantasy kingdom/.test(lineOf(tf, 'World: ')) && !tf.includes('hair color: silver') && !tf.includes('\nThis card: ') && !tf.includes('Scene note: ') && (tmHeld ? lineOf(tf, 'Pose: ').startsWith('Pose: ' + SH.pose + ', ' + tmHeld) && !lineOf(tf, 'Pose: ').includes('{') : lineOf(tf, 'Pose: ').startsWith('Pose: ' + SH.pose + '.')) && tf.includes('\nExposure (bold)'), '세계가 바뀌면 외형·장면 칸도 그 세계 것(판타지는 아직 설계표대로) ' + lineOf(tf, 'Pose: '));
    assert.match(p.url(), /card=fe-steel-sword&o=world&world=fantasy/, '주소에 적힌다');
    checks += 22;

    /* 갈래 → 일상컷(버전2): 세계(참고 그림이 되는 세계 그림 — 세계 그림 갈래에서 고른 판타지가 눌려 있다)부터 한 칸씩 */
    await p.click('[data-open="out"]'); await p.click('[data-out="casual"]');
    assert.equal(await openOf(p), 'world', '일상컷은 참고 그림의 세계부터');
    assert.equal(await p.locator('#panel .opt[data-pick="fantasy"][aria-pressed="true"]').count(), 1, '세계 그림 갈래에서 고른 세계가 눌려 있다');
    assert.match(await p.locator('#panel .note').first().textContent(), /참고 그림/, '세계 칸의 안내가 참고 그림을 말한다');
    await p.click('#panel .opt[data-pick="mecha"]'); assert.equal(await openOf(p), 'era', '세계 다음 시대');
    await p.click('[data-pick="now"]'); assert.equal(await openOf(p), 'place', '다음은 장소');
    assert((await p.locator('#panel .opt[data-pick]').count()) > 20, '장소 목록');
    const placeKey = await p.locator('#panel .opt[data-pick]:not([data-out])').first().getAttribute('data-pick');
    await p.click('#panel .opt[data-pick="' + placeKey + '"]'); assert.equal(await openOf(p), 'weather', '다음은 계절·날씨');
    await p.click('#panel .opt[data-pick=""]'); assert.equal(await openOf(p), 'time', '날씨 다음 시간대');
    await p.click('#panel .opt[data-pick="neon"]'); assert.equal(await openOf(p), 'ofam');
    await p.click('#panel .opt[data-pick="everyday"]'); assert.equal(await openOf(p), 'item');
    await p.click('#panel .opt[data-pick=""]'); assert.equal(await openOf(p), 'color', '옷 다음 옷 색(2026-11-09)');
    /* 옷 색 묶음을 고르면 그 아래 「색」(shade — 2026-11-16): 자동 + 그 묶음의 구체 색. 자동이면 장면에 shade 가 없다(조립부가 카드 · 세계 · 번호로) */
    await p.click('#panel .opt[data-pick="pastel"]'); assert.equal(await openOf(p), 'shade', '옷 색 다음 색(shade)');
    assert.equal(await p.locator('#panel .opt[data-pick]').count(), 7, '자동 + 파스텔 여섯');
    assert.match(await p.locator('#panel .opt[data-pick=""]').textContent(), /자동/, '자동이 첫 선택지');
    await p.click('#panel .opt[data-pick="mint"]'); assert.equal(await openOf(p), 'denier', '색 다음 데니어');
    assert.equal((await state(p)).scene.shade, 'mint', '고른 shade');
    await p.click('[data-open="color"]'); await p.click('#panel .opt[data-pick=""]');
    assert(!(await state(p)).scene.shade && await p.locator('.hchip[data-open="shade"]').count() === 0, '옷 색을 비우면 shade 칸도 없다');
    if (await openOf(p) !== 'denier') await p.click('[data-open="denier"]');
    assert.equal(await openOf(p), 'denier', '옷 색 다음 데니어');
    await p.click('#panel .opt[data-pick=""]'); assert.equal(await openOf(p), 'situ', '데니어 다음 상황');
    await p.click('#panel .opt[data-pick=""]'); assert.equal(await openOf(p), 'wcol', '상황 다음 세계컷 색(2026-12-11)');
    /* 세계컷 색 · 디테일(2026-12-11) — 끄기가 첫 선택지, 켜면 장면에 표시(세계컷 색은 옷 색 묶음 · shade 를 지우고 옷 색 칩이 숨는다), 끄면 표시가 빠진다 */
    assert.match(await p.locator('#panel .opt[data-pick=""]').textContent(), /세계컷 색 없음/, '세계컷 색 없음이 첫 선택지');
    await p.click('#panel .opt[data-pick="on"]'); assert.equal(await openOf(p), 'wdet', '세계컷 색 다음 세계컷 디테일');
    { const s0 = (await state(p)).scene; assert(s0.wcol === true && !s0.color && !s0.shade && await p.locator('.hchip[data-open="color"]').count() === 0, '세계컷 색 — 표시 · 옷 색 칩 숨김 ' + JSON.stringify(s0)); }
    assert.match(await p.locator('.hchip[data-open="wcol"]').textContent(), /세계컷 색/, '세계컷 색 칩 글');
    await p.click('#panel .opt[data-pick="on"]'); assert((await state(p)).scene.wdet === true, '세계컷 디테일 표시');
    await p.click('[data-open="wdet"]'); await p.click('#panel .opt[data-pick=""]'); await p.click('[data-open="wcol"]'); await p.click('#panel .opt[data-pick=""]');
    { const s1 = (await state(p)).scene; assert(!s1.wcol && !s1.wdet && await p.locator('.hchip[data-open="color"]').count() === 1, '끄면 표시가 빠지고 옷 색 칩이 돌아온다'); }
    if (await openOf(p) !== 'wdet') await p.click('[data-open="wdet"]');
    await p.click('#panel .opt[data-pick=""]'); assert.equal(await openOf(p), 'hair', '세계컷 디테일 다음 머리 변화');
    assert.match(await p.locator('#panel .opt[data-pick=""]').textContent(), /그대로/, '머리 그대로가 첫 선택지');
    await p.click('#panel .opt[data-pick="tied"]'); assert.equal(await openOf(p), 'preset', '머리 다음 자세 추천');
    /* 추천 하나 → 몸 쪽이 다 차고 시선으로 뛴다 */
    const presetKey = await p.locator('#panel .opt[data-pick]:not([data-out])').nth(1).getAttribute('data-pick');
    await p.click('#panel .opt[data-pick="' + presetKey + '"]');
    let sc = (await state(p)).scene;
    assert(sc.posture && sc.support && sc.frame && sc.body && sc.head && sc.camera, '추천이 몸 쪽을 채웠다 ' + JSON.stringify(sc));
    assert(['gaze', 'legs', 'expr', 'notes', 'use'].includes(await openOf(p)), '추천 뒤 열린 칸 ' + (await openOf(p)));
    assert.equal(await p.locator('.hchip[data-open="posture"]').count(), 1, '몸 자세 칩이 찼다');
    /* 해방 — 몸 자세에서 트리 밖이 흐리게, 까닭이 붙는다 */
    await p.click('[data-open="posture"]');
    const unlock = p.locator('#unlock'); if (await unlock.count()) { await unlock.check(); assert((await p.locator('#panel .opt.out .why').count()) >= 1, '트리 밖 까닭'); await unlock.uncheck(); }
    await toDone(p);
    assert.equal(await openOf(p), 'done');
    /* 덧붙임 칸의 두 축 — 기본은 고정값(가장 강함·많이), 바꾸면 지시문이 따라오고 칩에 보인다 */
    await p.click('[data-open="notes"]');
    assert.equal(await p.locator('#panel select[data-axis]').count(), 2, '전체 강도·피부 노출 고르개');
    assert.equal(await p.locator('#panel select[data-axis="skin_exposure"]').inputValue(), 'bold', '기본은 고정값');
    await p.selectOption('#panel select[data-axis="skin_exposure"]', 'moderate');
    assert.match(await p.locator('.hchip[data-open="notes"]').textContent(), /보통/, '덧붙임 칩에 축');
    assert(lineOf(await promptOf(p), 'Outfit: ').includes(', ' + CS.expose.moderate + ', ') && !(await promptOf(p)).includes(CS.expose.bold), '바꾼 축이 지시문(옷 줄)에');
    await p.selectOption('#panel select[data-axis="skin_exposure"]', 'bold');
    await toDone(p); assert.equal(await openOf(p), 'done');
    const t1 = await promptOf(p);
    assert(lineOf(t1, 'POSTURE: ') && lineOf(t1, 'COMPOSITION: ') && Object.values(CS.outputs || { a: CS.output }).some(o => t1.includes('\n\n' + o + '\n\n')) && lineOf(t1, 'Outfit: ').includes(', ' + CS.expose.bold + ', ' + CS.body + '.') && !/overall_intensity|skin_exposure/.test(t1) && t1.startsWith(CS.input.split('{who}')[0] + 'a citizen of the Iron Nation, a personification of ') && t1.includes('\n\n' + CS.face + '\n\n') && t1.includes('\n\nStyle: ' + P.shortStyle(S, DEF) + ' ' + CS.keep + '\n\n') && t1.endsWith(CS.end + ' ' + T.CASUAL.creatures.none), '일상컷 지시문(짧은 판) ' + t1.slice(0, 120));
    assert(lineOf(t1, 'Time of day: ') === 'Time of day: ' + row(T.CASUAL.times, 'neon').en + '.' && lineOf(t1, 'Hair: ') === 'Hair: ' + row(T.CASUAL.hairs, 'tied').en + '.', '시간대·머리가 일상컷 줄에');
    assert.match(await p.locator('.hchip[data-open="time"]').textContent(), /네온 밤/, '시간대 칩'); assert.match(await p.locator('.hchip[data-open="hair"]').textContent(), /묶음/, '머리 칩');
    /* 손에 드는 그 원소의 물건 — 오른손을 「소품 동작」 으로 하면 소품 동작 칸에 「그 물건을 든다」 가 보인다(검의 주민은 검) */
    await p.click('[data-open="right"]'); await p.click('#panel .opt[data-pick="prop"]'); assert.equal(await openOf(p), 'left', '오른손 다음 왼손');
    await p.click('#panel .opt[data-pick=""]'); assert.equal(await openOf(p), 'use', '소품 동작 칸');
    if (!(await p.locator('#panel .opt[data-pick^="sig_"]').count()) && mob) { await p.click('#panel [data-gtab=""]'); }
    assert((await p.locator('#panel .opt[data-pick^="sig_"]').count()) >= 1, '그 물건을 드는 동작 선택지(컷에 맞는 꼴 — 얼굴 클로즈업이면 얼굴 옆에)');
    await p.click('#panel .opt[data-pick^="sig_"]'); await toDone(p);
    assert(/^PROP: with her own right hand she holds a forged/.test(lineOf(await promptOf(p), 'PROP: ')), '검의 주민이 검을 든다 ' + lineOf(await promptOf(p), 'PROP: ').slice(0, 80));
    assert((await p.locator(mob ? '.hres .file' : '#file-name').textContent()).includes('fe-steel-sword_mecha_' + DEF + '_f_casual1.webp'), '일상컷 파일 이름(세계를 탄다)');
    const refT = await p.locator(mob ? '.hres .ref' : '#ref .ref').textContent();
    /* 등록돼 있으면 작은 그림, 없으면 「아직 없다」 — 등록부를 보고 판정한다(그림이 차면 바뀐다) */
    const refHave = !!((((((IMGJ.img['fe-steel-sword'] || {}).byStyle || {})[DEF] || {}).byForm || {}).mecha || {}).f);
    assert(refT.includes('fe-steel-sword_mecha_' + DEF + '_f.webp') && /아직 없다/.test(refT) === !refHave, '참고 그림 줄 — 그 세계 그림 이름, 등록 ' + refHave + ' ' + refT);
    assert.equal(await p.locator((mob ? '.hres' : '#ref') + ' .ref img').count(), refHave ? 1 : 0, '등록된 참고 그림은 작은 그림으로');
    assert.match(p.url(), /card=fe-steel-sword&o=casual&world=mecha/, '일상컷도 주소에 세계');
    checks += 28;
    /* 게임 코스프레(2026-11-15) — 코스프레 장소(거실)에서 계열을 고르면 옷 = 재단 열하나 → 게임 칸(목록의 게임 수) · 옷 색 · 데니어 · 상황 칸은 없다 · Outfit 줄에 게임 · 캐릭터, 등장인물 많은 게임은 목록에서 고른 캐릭터(2026-11-16 — 전엔 「…」 자리) */
    await p.click('[data-open="place"]');
    if (!(await p.locator('#panel .opt[data-pick="home_living"]').count()) && mob) await p.click('#panel [data-gtab=""]');
    await p.click('#panel .opt[data-pick="home_living"]');
    await p.click('[data-open="ofam"]'); await p.click('#panel .opt[data-pick="game_cosplay"]'); assert.equal(await openOf(p), 'item', '코스프레 계열 다음 옷(재단)');
    /* 재단 → 실제 의상 후보(2026-12-07) — 옛 재단 옷 gc_<재단> · 성인 판은 기록용이라 안 보이고(고른 장면이 그 옷이면만), 고르는 옷은 의상 후보 gc_<재단>__<옷> + 원작 그대로 gc_faithful */
    const GCJ = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game-cosplay.json'), 'utf8')), gcItems = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/casual-tree.json'), 'utf8')).outfits.find(o => o.key === 'game_cosplay').items;
    const itO = GCJ.cuts.find(c => c.key === 'knit').outfits[0];
    assert.equal(await p.locator('#panel .opt[data-pick^="gc_"]').count(), gcItems.filter(i => !i.legacy).length, '재단 — 트리 옷 중 새로 고르는 옷 수(의상 후보 + 원작 그대로)');
    assert.equal(await p.locator('#panel .opt[data-pick="gc_bikini"], #panel .opt[data-pick="gc_street_adult"]').count(), 0, '옛 재단 옷은 안 보인다');
    if (!(await p.locator('#panel .opt[data-pick="' + itO.key + '"]').count()) && mob) await p.click('#panel [data-gtab=""]');
    await p.click('#panel .opt[data-pick="' + itO.key + '"]'); assert.equal(await openOf(p), 'cosplay', '옷 다음 게임');
    assert.equal(await p.locator('#panel .opt[data-pick]').count(), JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game-cosplay.json'), 'utf8')).games.length + JSON.parse(fs.readFileSync(path.join(ROOT, 'data/anime-cosplay.json'), 'utf8')).games.length + 1, '목록의 게임 + 애니 · 만화 작품(2026-12-01) + 안 고름');   /* 게임 수는 목록에서(2026-11-17 — 열아홉 → 스물넷, 박아 둔 20 이 깨졌다) */
    await p.click('#panel .opt[data-pick="legend_of_zelda"]'); assert.equal(await openOf(p), 'hair', '게임 다음은 머리 — 옷 색 · 데니어 · 상황 칸이 없다');
    assert.equal(await p.locator('.hchip[data-open="color"], .hchip[data-open="denier"], .hchip[data-open="situ"]').count(), 0, '코스프레엔 옷 색 · 데니어 · 상황 칩이 없다');
    await randAll(p, 'hair'); await toDone(p);   /* 장소 · 계열이 바뀌어 몸 쪽이 비었다 — 머리부터 랜덤(앞 칸 · 게임은 잠긴다) */
    assert.equal((await state(p)).scene.cosplay.game, 'legend_of_zelda', '랜덤이 고른 게임을 지킨다');
    assert((await state(p)).scene.frame !== 'face_close', '코스프레엔 얼굴 클로즈업이 없다');
    const tc = await promptOf(p);
    assert(lineOf(tc, 'Outfit: ').startsWith('Outfit: ' + GCJ.text.variant.replace('{character}', 'Link').replace('{game}', 'The Legend of Zelda').replace('{outfit}', itO.en)) && tc.includes('\n\n' + T.CASUAL.cosplay.short + '\n\n') && !tc.includes(CS.headwear), '코스프레 지시문(의상 후보 — reinterpreted as <옷>) ' + lineOf(tc, 'Outfit: ').slice(0, 160));
    await p.click('[data-open="cosplay"]'); await p.click('#panel .opt[data-pick="overwatch"]'); await toDone(p);
    { const ow = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game-cosplay.json'), 'utf8')).games.find(g => g.key === 'overwatch'), ch = (await state(p)).scene.cosplay.character;   /* 등장인물 많은 게임도 캐릭터를 정한다(2026-11-16) */
      assert(ow.characters.some(x => x.name === ch) && lineOf(await promptOf(p), 'Outfit: ').startsWith('Outfit: a daring adult cosplay of ' + ch + ' from Overwatch, reinterpreted as ' + itO.en + '; retain '), '등장인물 많은 게임은 목록의 캐릭터 ' + ch); }
    { const sc2 = (await state(p)).scene; assert(sc2.cosplay.cut === 'knit' && sc2.item === itO.key && sc2.cosplay.outfit && sc2.cosplay.outfit.key === itO.key && sc2.cosplay.outfit.en === itO.en, '장면의 코스프레 재단 = 옷의 재단 · 의상 후보 스냅샷 = 옷 ' + JSON.stringify(sc2.cosplay)); }
    checks += 11;
    /* 랜덤 처음부터 — 다 찬다. 여기부터 다시 — 장소를 열면 뒤가 빈다 */
    await randAll(p, 'world');
    assert.equal(await openOf(p), 'done', '랜덤 뒤 다 골랐다');
    sc = (await state(p)).scene; assert(sc.era && sc.place && sc.ofam && sc.posture && sc.frame, '랜덤이 다 채운다');
    await p.click('[data-open="place"]'); await menu(p); await p.click('[data-restart="place"]');
    sc = (await state(p)).scene; assert.equal(await openOf(p), 'place'); assert(!sc.posture && !sc.frame && sc.era && sc.place, '뒤 칸을 비웠다 ' + JSON.stringify(sc));
    assert.match(await p.locator('#status').textContent(), /여기부터 다시/);
    await randAll(p, 'place'); assert.equal(await openOf(p), 'done');
    /* 처음부터 다시 — 카드·갈래는 그대로 */
    await p.click('[data-reset]'); assert.equal(await openOf(p), 'world'); sc = (await state(p)).scene; assert(!sc.place && !sc.posture && !(await state(p)).world, '모든 칸을 비웠다(세계도)');
    await randAll(p, 'world'); assert((await state(p)).world && (await state(p)).scene.era, '랜덤이 세계도 채운다'); await p.click('[data-reset]'); await randAll(p, 'world');
    assert.equal((await state(p)).card, 'fe-steel-sword'); assert.equal((await state(p)).out, 'casual');
    /* 폰 — 레일 한 줄·아래 막대·시트 */
    if (mob) {
      await randAll(p, 'world');
      const mb = await p.evaluate(() => { const hb = document.getElementById('hbar'), r = hb.getBoundingClientRect(); return { rail: document.querySelector('.hrail') ? document.querySelector('.hrail').getBoundingClientRect().height : 0, barIn: !hb.hidden && r.bottom <= innerHeight + 0.5, path: document.querySelectorAll('.hpath .hcrumb').length, hres: !!document.querySelector('.hres') }; });
      assert(mb.rail > 0 && mb.rail <= 60, '칩 레일 한 줄 ' + mb.rail); assert(mb.barIn, '아래 막대'); assert.equal(mb.path, 3, '경로 나라·카드·갈래'); assert(mb.hres, '결과 상자');
      await p.click('[data-open="world"]'); await p.click('#hbar [data-act="sheet"]'); assert((await p.locator('#hsheet textarea').inputValue()).length > 200, '시트에 지시문'); await p.click('#hsheet [data-act="sheet-close"]');
      checks += 3;
    }
    /* 새로 고쳐도 남는다 */
    await p.reload(); await p.waitForSelector('.hchip');
    assert.equal((await state(p)).card, 'fe-steel-sword'); assert.equal((await state(p)).out, 'casual');
    await noOverflow(p, vp.width); assert.deepEqual(v.errors, []); checks += 6; await v.ctx.close();
  }
  await br.close(); server.close();
  console.log('PASS 화면: 화풍 비교 · 생성기(세계 그림·일상컷 버전2 한 칸씩·자세 추천·해방·랜덤·여기부터 다시·처음부터·주소·저장·폰 레일/막대/시트) · 폰·PC — ' + checks + '가지');
})().catch(e => { console.error(e); server.close(); process.exit(1); });
