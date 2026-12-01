/* 전체 목록 도감(list.html · lib/list-view.js, 2026-12-01) — 카드 전부 한 줄씩(주기율표 차례, 나라 → 가문주 → 주민) · 화풍 고르개(기본 → 그림 있는 화풍 → 모든 판) ·
   찾기 · 세계 · 갈래 · 그림 있는/없는/새 그림 · 일상컷 펼치기 · 그림 → 한 장 층(walk-core routeSearch 주소) · 닫기 · 뒤로 가기는 목록 제자리(거르기 · 스크롤 · 펼친 줄) ·
   폰 폭 옆 스크롤 없음 · 도구 상자 · 주기율표에서 가는 길.
   Run: NODE_PATH=<playwright 가 든 node_modules> node tests/list-screen.cjs   (SHOT_DIR 이 있으면 폰 · 넓은 화면 사진 list-phone.png · list-desktop.png, 배율 2) */
const assert = require('node:assert/strict');
const { COVER, WIDE, serve, launch, open, noOverflow } = require('./lib/harness.cjs');
const path = require('node:path');
const D = require('../data/element-design.json'), S = require('../data/style.json'), IMGJ = require('../data/img.json');

/* 등록부에서 바로 센다 — 화면과 같은 규칙(사는 세계만, 고른 화풍 하나 · 모든 판은 판 줄 → 화풍 판 → 등록부에만 있는 화풍) */
const worlds = D.vocab.worlds, num = Object.fromEntries(D.elements.map(e => [e.key, e]));
const cards = D.nations.slice().sort((a, b) => num[a.key].number - num[b.key].number).flatMap(n => [{ key: n.key, tier: 'root', worlds, n, name: num[n.key].ko, fam: null },
  ...(n.families || []).flatMap(f => [{ key: n.key + '-' + f.key, tier: 'lord', worlds, n, name: f.ko + ' 가문주', fam: f },
    ...(f.citizens || []).map(c => ({ key: n.key + '-' + f.key + '-' + c.key, tier: 'citizen', worlds: c.worlds || [], n, name: c.ko, fam: f }))])]);
const bucket = (k, st) => (((IMGJ.img[k] || {}).byStyle) || {})[st];
const wfile = (k, w, st) => { const b = bucket(k, st), f = b && (b.byForm || {})[w]; return f && f.f || null; };
const wcas = (k, w, st) => { const b = bucket(k, st), f = b && (b.byForm || {})[w]; return (f && f.casual && (Array.isArray(f.casual) ? f.casual : f.casual.f)) || []; };
const chain = []; for (let k = S.default; k && !chain.includes(k); k = ((S.styles[k] || {}).edition || {}).of) chain.push(k);
const order = [...new Set([...chain, S.default, ...Object.keys(S.styles), ...Object.values(IMGJ.img).flatMap(e => Object.keys(e.byStyle || {}))])];
const slots = (c, sel) => c.worlds.map(w => { if (sel !== 'all') return { w, file: wfile(c.key, w, sel), st: sel, cas: wcas(c.key, w, sel) };
  for (const st of order) { const f = wfile(c.key, w, st), cs = wcas(c.key, w, st); if (f || cs.length) return { w, file: f, st, cas: cs }; } return { w, file: null, st: '', cas: [] }; });
const worldN = sel => cards.reduce((n, c) => n + slots(c, sel).filter(s => s.file).length, 0);
const addedAt = s => !s ? 0 : Date.parse(/T/.test(s) ? s : s + 'T23:59+09:00') || 0;

(async () => {
  const { base, close } = await serve(), br = await launch();
  let checks = 0;
  try {
    /* 「새 그림」 은 등록 1일 안 — 가장 늦은 등록 한 시간 뒤로 시계를 옮긴다 */
    const last = Math.max(...Object.values(IMGJ.added).map(addedAt)), NOW = last + 3600e3;
    const newRows = cards.filter(c => slots(c, 'all').some(s => [s.file, ...s.cas].filter(Boolean).some(f => { const t = addedAt(IMGJ.added[f]); return t && NOW - t < 864e5; }))).length;
    const v = await open(br, base, '/list.html', { now: NOW }), p = v.page;
    await p.waitForSelector('.ls-row');
    assert.equal(await p.locator('.ls-row').count(), cards.length, '카드 전부 ' + cards.length);
    assert.deepEqual(await p.locator('.ls-row').evaluateAll(es => es.map(e => e.dataset.card)), cards.map(c => c.key), '주기율표 차례 · 나라 → 가문주 → 주민');
    assert.equal(await p.locator('.ls-nation').count(), D.nations.length, '나라 묶음');
    assert.equal(await p.locator('h1.tb-name').textContent(), '전체 목록');
    assert.match(await p.locator('#ls-n').textContent(), new RegExp('카드 ' + cards.length + ' / ' + cards.length));
    assert(await noOverflow(p), '폰 폭 옆 스크롤 없음'); checks += 6;
    /* 화풍 고르개 — 기본이 먼저, 그다음 그림 있는 화풍, 끝에 모든 판. 기본 판이 아직 비었으면 처음은 모든 판 */
    const opts = await p.locator('#ls-style option').evaluateAll(es => es.map(e => e.value));
    assert.equal(opts[0], S.default, '기본 화풍이 먼저'); assert.equal(opts[opts.length - 1], 'all', '끝에 모든 판');
    assert.match(await p.locator('#ls-style option').first().textContent(), /^기본 — /);
    const first = worldN(S.default) ? S.default : 'all';
    assert.equal(await p.locator('#ls-style').inputValue(), first, '처음 화풍 ' + first);
    assert.equal(await p.locator('.ls-slot a.ls-face img').count(), worldN('all') && first === 'all' ? worldN('all') : worldN(S.default), '처음 보이는 세계 그림');
    /* 사는 세계만 — 안 사는 자리는 빈 자리(자리 차례 고정) */
    assert.equal(await p.locator('.ls-slot.off').count(), cards.reduce((n, c) => n + 3 - c.worlds.length, 0), '안 사는 세계 자리');
    assert.equal(await p.locator('.ls-row').first().locator('.ls-slot').count(), 3);
    await p.selectOption('#ls-style', 'all');
    const badged = cards.reduce((n, c) => n + slots(c, 'all').filter(s => s.file && s.st !== S.default).length, 0);
    assert.equal(await p.locator('.ls-slot a.ls-face img').count(), worldN('all'), '모든 판 ' + worldN('all'));
    assert.equal(await p.locator('.ls-badge').count(), badged, '기본이 아닌 판엔 화풍 이름 표');
    assert.match(p.url(), /st=all/); checks += 9;
    for (const st of opts.filter(k => k !== 'all' && k !== S.default)) {
      await p.selectOption('#ls-style', st);
      assert.equal(await p.locator('.ls-slot a.ls-face img').count(), worldN(st), st + ' 그림만 ' + worldN(st));
      assert.equal(await p.locator('.ls-badge').count(), 0, st + ' — 고른 화풍이면 표 없음');
      assert.match(await p.locator('#ls-imgs').textContent(), new RegExp('세계 그림 ' + worldN(st) + ' '));
      assert(worldN(st) > 0 || cards.some(c => order.includes(st)), st); checks += 3;
    }
    await p.selectOption('#ls-style', 'all');
    /* 찾기 — 이름 · 기호 · 열쇠 */
    await p.fill('#ls-find', '철'); await p.waitForTimeout(50);
    assert((await p.locator('#c-fe').count()) === 1, '철 → 철나라'); assert.match(p.url(), /q=%EC%B2%A0/);
    await p.fill('#ls-find', 'Fe'); await p.waitForTimeout(50);
    assert((await p.locator('.ls-row').evaluateAll(es => es.map(e => e.dataset.card))).includes('fe'), '기호로');
    await p.fill('#ls-find', ''); checks += 3;
    /* 갈래 — 주민만: 근본이 빠진 나라는 가는 머리 줄 */
    await p.click('.ls-chips [data-k="citizen"]');
    const cit = cards.filter(c => c.tier === 'citizen');
    assert.equal(await p.locator('.ls-row').count(), cit.length); assert.equal(await p.locator('.ls-row.tier-citizen').count(), cit.length);
    assert.equal(await p.locator('.ls-nhead').count(), new Set(cit.map(c => c.n.key)).size, '나라 머리 줄'); assert.match(p.url(), /tier=citizen/);
    await p.click('[aria-label="갈래"] [data-k="all"]'); checks += 4;
    /* 세계 — 메카: 메카에 사는 카드만, 칸 하나 */
    await p.click('[aria-label="세계"] [data-k="mecha"]');
    const mech = cards.filter(c => c.worlds.includes('mecha'));
    assert.equal(await p.locator('.ls-row').count(), mech.length, '메카에 사는 카드');
    assert.equal(await p.locator('.ls-slot').count(), mech.length, '세계 칸 하나씩'); assert.equal(await p.locator('.ls-cols span').count(), 2);
    assert(await noOverflow(p)); checks += 4;
    /* 그림 있는 것만 · 없는 것만(고른 세계 · 화풍의 세계 그림) */
    await p.click('[data-k="art"]');
    const artM = mech.filter(c => slots(c, 'all').some(s => s.w === 'mecha' && s.file)).length;
    assert.equal(await p.locator('.ls-row').count(), artM, '메카 그림 있는 카드');
    await p.click('[data-k="none"]'); assert.equal(await p.locator('.ls-row').count(), mech.length - artM, '없는 것만');
    await p.click('[aria-label="세계"] [data-k="all"]');
    const artAll = cards.filter(c => slots(c, 'all').some(s => s.file)).length;
    assert.equal(await p.locator('.ls-row').count(), cards.length - artAll, '없는 것만(세계 전부)');
    await p.click('[data-k="new"]'); assert.equal(await p.locator('.ls-row').count(), newRows, '새 그림만 ' + newRows);
    if (newRows) assert(await p.locator('.ls-new').count() > 0, 'N 표');
    await p.click('.ls-reset'); assert.equal(await p.locator('.ls-row').count(), cards.length, '거르기 지우기');
    assert.doesNotMatch(p.url(), /only=|w=|tier=/); checks += 7;
    /* 일상컷 펼치기 — 접혀 있다가 이름 칸을 누르면 세계마다(고유 컷 90 은 「고유」) */
    assert.equal(await p.locator('.ls-cas').count(), 0, '처음엔 접힘');
    const fe = cards.find(c => c.key === 'fe'), feCas = slots(fe, 'all').reduce((n, s) => n + s.cas.length, 0);
    assert.match(await p.locator('#c-fe .ls-more').textContent(), new RegExp('일상 ' + feCas));
    await p.click('#c-fe .ls-who');
    assert.equal(await p.locator('#c-fe .ls-cas .ls-cpic').count(), feCas, '철 일상컷 ' + feCas);
    const own = slots(fe, 'all').reduce((n, s) => n + s.cas.filter(f => /_casual90\./.test(f)).length, 0);
    assert.equal(await p.locator('#c-fe .ls-cpic.own').count(), own, '고유 컷');
    assert.equal(await p.locator('#c-fe .ls-cas-g').count(), slots(fe, 'all').filter(s => s.cas.length).length, '세계마다 한 줄'); checks += 5;
    /* 44px — 조작 · 이름 칸 */
    for (const b of await p.locator('.ls-ctrl button, .ls-ctrl select, .ls-ctrl input, .ls-who').all()) assert((await b.boundingBox()).height >= 44, await b.evaluate(e => e.outerHTML.slice(0, 60)));
    /* 그림 → 한 장 층(같은 주소) → 닫기 · Esc · 뒤로 가기는 목록 제자리 */
    await p.click('[aria-label="갈래"] [data-k="lord"]');
    const target = await p.locator('.ls-row a.ls-face').nth(6);
    await target.scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 40));
    const y0 = await p.evaluate(() => scrollY), href = await target.getAttribute('href'), listURL = p.url();
    const pic = await target.getAttribute('data-pic'), card = await target.evaluate(e => e.closest('.ls-row').dataset.card);
    const st = order.find(s => cards.find(c => c.key === card).worlds.some(w => wfile(card, w, s) === pic));
    const w = worlds.find(x => wfile(card, x, st) === pic);
    assert.equal(href, 'index.html?n=' + card.split('-')[0] + '&mode=list&card=' + card + '&pic=' + encodeURIComponent(pic) + '&w=' + w + '&st=' + st, '한 장 주소 ' + href);
    await target.click(); await p.waitForURL(/index\.html/); await p.waitForSelector('.lightbox .lb-stage img');
    assert.equal(await p.evaluate(() => history.state && history.state.list), 1, '목록에서 온 한 장 칸');
    assert.match(p.url(), new RegExp('card=' + card + '&pic='));
    await p.keyboard.press('Escape'); await p.waitForURL(/list\.html/); await p.waitForSelector('.ls-row');
    assert.equal(p.url(), listURL, '거르기 그대로'); await p.waitForFunction(y => Math.abs(scrollY - y) < 4, y0, { timeout: 3000 });
    assert.equal(await p.locator('.ls-row.tier-lord').count(), cards.filter(c => c.tier === 'lord').length);
    checks += 6;
    /* 펼친 줄도 되살린다 · 브라우저 뒤로 가기 · 닫기 단추 */
    await p.click('[aria-label="갈래"] [data-k="all"]'); await p.waitForSelector('#c-fe .ls-cas');   // 한 장으로 가기 전에 펼친 철 줄이 되살아났다
    assert.equal(await p.locator('#c-fe .ls-who').getAttribute('aria-expanded'), 'true');
    const cp = p.locator('#c-fe .ls-cpic').first(); await cp.scrollIntoViewIfNeeded(); const y1 = await p.evaluate(() => scrollY);
    await cp.click(); await p.waitForSelector('.lightbox .lb-stage img');
    await p.goBack(); await p.waitForURL(/list\.html/); await p.waitForSelector('#c-fe .ls-cas');
    await p.waitForFunction(y => Math.abs(scrollY - y) < 4, y1, { timeout: 3000 });
    await p.locator('#c-fe .ls-cpic').nth(1).click(); await p.waitForSelector('.lightbox .lb-close');
    await p.click('.lightbox .lb-close'); await p.waitForURL(/list\.html/); await p.waitForSelector('#c-fe .ls-cas'); checks += 3;
    assert.deepEqual(v.errors, []);
    /* 도구 상자 — 전체 목록이 첫 칸, 이 화면이면 눌림 */
    await p.click('button.tb-open');
    assert.equal(await p.locator('.tb-sheet a[data-tool="list"]').getAttribute('aria-current'), 'page');
    assert.equal(await p.locator('.tb-sheet a[data-tool]').first().getAttribute('href'), 'list.html'); checks += 2;
    await v.ctx.close();
    /* 주기율표에서 가는 길 */
    {
      const a = await open(br, base, '/index.html'); await a.page.waitForSelector('a.w-alllist');
      assert((await a.page.locator('a.w-alllist').boundingBox()).height >= 44);
      await a.page.click('a.w-alllist'); await a.page.waitForSelector('.ls-row');
      await a.page.click('a.tb-back'); await a.page.waitForURL(/index\.html/); await a.page.waitForSelector('.w-table');
      assert.deepEqual(a.errors, []); await a.ctx.close(); checks += 2;
    }
    /* 넓은 화면 · 어두운 공간 — 옆 스크롤 없음, 바탕은 공간 토큰 */
    {
      const a = await open(br, base, '/list.html?st=all', { viewport: WIDE, now: NOW }); await a.page.waitForSelector('.ls-row');
      assert(await noOverflow(a.page)); assert((await a.page.locator('.ls-face').first().boundingBox()).width > 100, '넓은 화면은 칸이 크다');
      await a.page.evaluate(() => window.AtelierAppearance.set('theme', 'moonlit'));
      assert.equal(await a.page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(14, 16, 32)', '어두운 공간');
      await a.page.evaluate(() => window.AtelierAppearance.set('theme', 'sunlit'));
      assert.deepEqual(a.errors, []); await a.ctx.close(); checks += 3;
    }
    /* 사진 — 폰(390) · 넓은 화면, 배율 2 */
    if (process.env.SHOT_DIR) {
      for (const [name, vp] of [['list-phone', { width: 390, height: 844 }], ['list-desktop', { width: 1280, height: 900 }]]) {
        const a = await open(br, base, '/list.html', { viewport: vp, scale: 2, now: NOW }); await a.page.waitForSelector('.ls-row');
                await a.page.waitForTimeout(600);
        await a.page.screenshot({ path: path.join(process.env.SHOT_DIR, name + '.png') }); await a.ctx.close();
      }
    }
    console.log('list-screen ok —', checks, '가지');
  } finally { await br.close(); close(); }
})().catch(e => { console.error(e); process.exit(1); });
