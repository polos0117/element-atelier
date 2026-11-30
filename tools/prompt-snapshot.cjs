#!/usr/bin/env node
/* 1안 대조 도구(2026-11-30 — 사용자 「추천대로 1, 2랑 GPT 막기 먼저 만들어줘」). 설계 · 낱말을 고치기 전후로 이 공방이 지을 수 있는 지시문을
   다 지어 sha256 으로 적어 두고, 둘을 견준다 — 그날그날 세션마다 따로 짜던 「그린 카드 1안 지시문 전후 대조」 를 한 곳에.
   조립부는 생성기 · tools/prompt-pack.cjs 와 같은 lib 파일을 vm 으로 싣는다(글자 하나 다르지 않은 지시문).

   node tools/prompt-snapshot.cjs save <out.json> [--styles live|all|default] [--kinds world,casual,gpt] [--scenes <앞 스냅샷.json>]
     world  — 카드 × 사는 세계 × 화풍 × 안(1 · 2 — 2안은 look.alt 가 있을 때) × 노출(EXPOSURE_KEYS 넷)  — build
     casual — 카드 × 사는 세계 × 안 × 표본 장면 여덟(2026-11-30 — 전엔 일곱) + 캐릭터만의 컷(90, data/casual-own.json 에 줄이 있으면), 기본 화풍만 — buildCasual
              표본 장면은 세계 × 층(근본 · 가문주 · 주민)마다 그 층 첫 카드로 계획기(tools/casual-plan.cjs plan, 씨앗 고정 · 쓴 기록 없이)를 한 번 돌린 여덟 장(일상컷 묶음 장수 — tools/casual-plan.cjs CASUAL_N).
              --scenes 를 주면 그 스냅샷의 장면을 그대로 쓴다 — 전후 대조는 늘 「save after.json --scenes before.json」(표본 카드의 설계를 고쳐도 장면이 안 흔들린다)
     gpt    — 카드 × 사는 세계 × 화풍의 GPT 설계 주문(<세계>-free.txt — buildWorldFree, 비슷한 등록작 near · 앞 설계 prior 없이)
     --styles live(기본 — retired 아닌 화풍) · all(옛 판까지) · default(기본 화풍 하나)
     열쇠 = 카드|세계|화풍|안|갈래|칸 (안은 1 · 2, GPT 주문은 -) — 예 fe|fantasy|jp_paint_anime_r2|1|world|bold · fe-steel|mecha|jp_paint_anime_r2|2|casual|c3 · fe|fantasy|jp_paint_anime_r2|-|gpt|brief
     카드마다 drawn_any(어느 판이든 그림 — 1안 잠금) · drawn_new(기본 화풍 새 판에 그림 — 2안 잠금)를 data/img.json 에서 같이 적는다(tools/element-design.py drawn_any · drawn_new 와 같은 뜻)
     ELEMENT_DESIGN_FILE=<사본.json> 이면 설계표를 그 사본에서(검사용)
   node tools/prompt-snapshot.cjs diff <a.json> <b.json> [--drawn | --undrawn] [--variant 1|2] [--kind world|casual|gpt] [--style <화풍>] [--card <카드>] [--n 20] [--expect-none]
     바뀜 · 새로 · 없어짐을 잠김 × 안 × 갈래로 세고 바뀐 열쇠 앞 N 개(표본 글이 있으면 처음 다른 줄)를 보인다.
     잠김 = 1안은 drawn_any, 2안 · GPT 주문은 drawn_new(b 쪽 표 — 없으면 a). --drawn 은 잠긴 것만, --undrawn 은 열린 것만.
     --expect-none — 거른 묶음에 바뀜 · 없어짐이 하나라도 있으면 1 로 끝난다. 「diff before.json after.json --drawn --variant 1 --expect-none」 이 설계 확장의 문(.claude/skills/design-expand)
   걸리는 때(2026-11-30, 카드 198 · 자리 549): live 화풍 다섯 — 열쇠 33,489(world 21,960 · casual 8,784 · gpt 2,745) 약 18초 · 3.6MB,
     --scenes 를 주면 계획기를 안 돌려 5초쯤 빠르다 · --styles default 4.5초(13,725) · --styles all(19) 36초(102,663) · diff 1초 안 */
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const HASH_LEN = 24;   /* sha256 앞 24자(96비트) — 열쇠 3만여 개에 겹칠 일이 없고 파일이 작다 */
const SEED = 20261130, KINDS = ['world', 'casual', 'gpt'];

function load() {
  const ctx = { window: {}, console }; vm.createContext(ctx);
  for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/casual-tree.js', 'lib/casual-tree-v2.js', 'lib/prompt-element.js']) vm.runInContext(read(f), ctx);
  const designFile = process.env.ELEMENT_DESIGN_FILE || path.join(ROOT, 'data/element-design.json');
  return { T: ctx.window.AtelierSpec, P: ctx.window.AtelierPrompt, designFile, D: JSON.parse(fs.readFileSync(designFile, 'utf8')), S: JSON.parse(read('data/style.json')),
    tree: JSON.parse(read('data/casual-tree.json')), tree2: JSON.parse(read('data/casual-tree-v2.json')), img: (JSON.parse(read('data/img.json')).img || {}) };
}
/* tools/element-design.py drawn_any · drawn_new 와 같은 뜻 */
const drawnAny = (img, key) => !!(img[key] && Object.keys(img[key]).length);
function drawnNew(img, key, style) {
  const b = (((img[key] || {}).byStyle || {})[style]) || {};
  return Object.values(b.byForm || {}).some(f => (f || {}).f || ((f || {}).casual || {}).f) || !!(b.f || b.casual);
}
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const stylesOf = (S, which) => which === 'all' ? Object.keys(S.styles) : which === 'default' ? [S['default']] : Object.keys(S.styles).filter(k => !S.styles[k].retired);
const arg = (o, k, d) => (k in o ? o[k] : d);

/* 표본 장면 — 세계 × 층마다 그 층의 첫 카드로 계획기 한 번(씨앗 고정, 쓴 기록 · 다른 묶음 없이) */
function planScenes(L, PLAN) {
  const out = {};
  for (const w of L.D.vocab.worlds) {
    out[w] = {};
    for (const tier of ['root', 'lord', 'citizen']) {
      const ref = L.P.cards(L.D).find(k => L.P.card(L.D, k).tier === tier && L.P.worldsOf(L.D, k).includes(w));
      if (!ref) continue;
      const cd = PLAN.cardOf(ref); cd.world = w;
      const res = PLAN.plan(cd, Array.from({ length: PLAN.CASUAL_N }, (_, i) => i + 1), [], { seed: SEED, usage: {}, others: [], recent: [], cosplayUsed: [], shadeUsed: {} });
      out[w][tier] = { ref, cuts: (res.cuts || []).map(c => JSON.parse(JSON.stringify(c))) };
    }
  }
  return out;
}

function save(outFile, o) {
  const t0 = Date.now(), L = load(), { P, T, D, S } = L;
  const PLAN = require('./casual-plan.cjs');
  const styles = stylesOf(S, arg(o, 'styles', 'live')), kinds = String(arg(o, 'kinds', KINDS.join(','))).split(',').filter(Boolean);
  for (const k of kinds) if (!KINDS.includes(k)) throw new Error('갈래는 ' + KINDS.join(' · ') + ' — ' + k);
  if (!styles.length) throw new Error('화풍이 없다 — --styles live · all · default');
  const DEF = S['default'], hashes = {}, sample = {}, cards = {};
  const all = P.cards(D), sampleCards = new Set(['root', 'lord', 'citizen'].map(t => all.find(k => P.card(D, k).tier === t)));
  const put = (k, text, card) => { if (typeof text !== 'string' || !text) throw new Error(k + ' 지시문이 비었다'); hashes[k] = sha(text).slice(0, HASH_LEN); if (sampleCards.has(card) && (k.split('|')[2] === DEF)) sample[k] = text; };
  let scenes = null;
  if (kinds.includes('casual')) scenes = o.scenes ? JSON.parse(fs.readFileSync(o.scenes, 'utf8')).scenes : planScenes(L, PLAN);
  if (kinds.includes('casual') && !scenes) throw new Error('--scenes 파일에 장면 표본이 없다: ' + o.scenes);
  const copts = { tree: L.tree, tree2: L.tree2, cosplay: PLAN.COSPLAY };
  for (const key of all) {
    const c = P.card(D, key), ws = P.worldsOf(D, key), alt = !!P.altOf(c), vs = alt ? [1, 2] : [1];
    cards[key] = { tier: c.tier, worlds: ws, alt, drawn_any: drawnAny(L.img, key), drawn_new: drawnNew(L.img, key, DEF) };
    for (const w of ws) {
      if (kinds.includes('world')) for (const st of styles) for (const v of vs) for (const ex of T.EXPOSURE_KEYS)
        put([key, w, st, v, 'world', ex || 'none'].join('|'), P.build(D, S, key, w, { style: st, variant: v, look: { params: {}, faceDesignOn: true, silhouetteOn: true, exposure: ex } }), key);
      if (kinds.includes('gpt')) for (const st of styles) put([key, w, st, '-', 'gpt', 'brief'].join('|'), P.buildWorldFree(D, S, key, w, { style: st }), key);
      if (kinds.includes('casual')) {
        const sc = (scenes[w] || {})[c.tier];
        const cd = PLAN.cardOf(key); cd.world = w;
        const own = PLAN.ownCut ? (() => { try { return PLAN.ownCut(cd, w, PLAN.OWN_LEVELS[0], rng(SEED ^ 0x51ed270b)); } catch (e) { return null; } })() : null;
        for (const v of vs) {
          for (const cut of (sc ? sc.cuts : [])) { const { n, ...scene } = cut; put([key, w, DEF, v, 'casual', 'c' + n].join('|'), P.buildCasual(D, S, key, scene, { ...copts, world: w, style: DEF, variant: v, n }), key); }
          if (own) { const { n, ...scene } = own; put([key, w, DEF, v, 'casual', 'c' + n].join('|'), P.buildCasual(D, S, key, scene, { ...copts, world: w, style: DEF, variant: v, n }), key); }
        }
      }
    }
  }
  const ms = Date.now() - t0;
  const snap = { tool: 'prompt-snapshot', v: 1, made: new Date().toISOString(), design: path.relative(ROOT, L.designFile) || L.designFile, designSha: sha(fs.readFileSync(L.designFile, 'utf8')).slice(0, HASH_LEN),
    defaultStyle: DEF, styles, kinds, seed: SEED, count: Object.keys(hashes).length, ms, cards, scenes, hashes, sample };
  fs.writeFileSync(outFile, JSON.stringify(snap) + '\n');
  const by = {}; for (const k of Object.keys(hashes)) { const g = k.split('|')[4]; by[g] = (by[g] || 0) + 1; }
  console.log(`스냅샷 ${outFile} — 열쇠 ${snap.count}(${Object.entries(by).map(([g, n]) => g + ' ' + n).join(' · ')}) · 화풍 ${styles.length} · 카드 ${all.length} · 그린 카드 ${Object.values(cards).filter(x => x.drawn_any).length}(새 판 ${Object.values(cards).filter(x => x.drawn_new).length}) · ${(ms / 1000).toFixed(1)}초 · ${(fs.statSync(outFile).size / 1048576).toFixed(1)}MB${o.scenes ? ' · 장면 표본 ' + o.scenes : ''}`);
  return 0;
}

const parseKey = k => { const [card, world, style, variant, kind, slot] = k.split('|'); return { card, world, style, variant, kind, slot }; };
function lockedOf(cards, k) {
  const x = parseKey(k), c = cards[x.card];
  if (!c) return false;
  return x.variant === '1' ? !!c.drawn_any : !!c.drawn_new;
}
function firstDiff(a, b) {
  const A = a.split('\n'), B = b.split('\n');
  for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) return { line: i + 1, a: (A[i] || '').slice(0, 220), b: (B[i] || '').slice(0, 220) };
  return null;
}
function diff(aFile, bFile, o) {
  const A = JSON.parse(fs.readFileSync(aFile, 'utf8')), B = JSON.parse(fs.readFileSync(bFile, 'utf8'));
  const cards = { ...A.cards, ...B.cards };
  const keep = k => {
    const x = parseKey(k);
    if (o.variant && x.variant !== String(o.variant)) return false;
    if (o.kind && x.kind !== o.kind) return false;
    if (o.style && x.style !== o.style) return false;
    if (o.card && x.card !== o.card) return false;
    if ('drawn' in o && !lockedOf(cards, k)) return false;
    if ('undrawn' in o && lockedOf(cards, k)) return false;
    return true;
  };
  const warn = [];
  if (JSON.stringify(A.styles) !== JSON.stringify(B.styles) || JSON.stringify(A.kinds) !== JSON.stringify(B.kinds)) warn.push(`두 스냅샷의 화풍 · 갈래가 다르다(${A.styles.length}/${A.kinds} ↔ ${B.styles.length}/${B.kinds}) — 같은 --styles · --kinds 로 save`);
  if (A.scenes && B.scenes && JSON.stringify(A.scenes) !== JSON.stringify(B.scenes)) warn.push('일상컷 장면 표본이 다르다 — after 는 「save after.json --scenes before.json」 으로(표본 카드 설계가 바뀌면 장면이 흔들린다)');
  const keys = new Set([...Object.keys(A.hashes), ...Object.keys(B.hashes)]), res = { changed: [], added: [], removed: [] }, groups = {};
  for (const k of keys) {
    if (!keep(k)) continue;
    const a = A.hashes[k], b = B.hashes[k], what = a == null ? 'added' : b == null ? 'removed' : a !== b ? 'changed' : '';
    if (!what) continue;
    res[what].push(k);
    const x = parseKey(k), g = (lockedOf(cards, k) ? '잠김(그린)' : '열림(안 그린)') + ' · 안 ' + x.variant + ' · ' + x.kind;
    (groups[g] = groups[g] || { changed: 0, added: 0, removed: 0 })[what]++;
  }
  const filt = ['drawn', 'undrawn', 'variant', 'kind', 'style', 'card'].filter(k => k in o).map(k => k + (o[k] === true ? '' : '=' + o[k])).join(' ');
  for (const w of warn) console.log('경고: ' + w);
  console.log(`대조 ${aFile} → ${bFile}${filt ? ' [' + filt + ']' : ''} — 바뀜 ${res.changed.length} · 새로 ${res.added.length} · 없어짐 ${res.removed.length}`);
  for (const g of Object.keys(groups).sort()) { const x = groups[g]; console.log(`  ${g}: 바뀜 ${x.changed} · 새로 ${x.added} · 없어짐 ${x.removed}`); }
  const changedCards = [...new Set(res.changed.concat(res.added, res.removed).map(k => parseKey(k).card))];
  if (changedCards.length) console.log(`  카드 ${changedCards.length}: ${changedCards.slice(0, 30).join(' · ')}${changedCards.length > 30 ? ' …' : ''}`);
  const N = Number(o.n || 20);
  for (const k of res.changed.slice(0, N)) {
    const d = A.sample && B.sample && A.sample[k] && B.sample[k] ? firstDiff(A.sample[k], B.sample[k]) : null;
    console.log('  ~ ' + k + (d ? `\n      ${d.line}줄 - ${d.a}\n      ${d.line}줄 + ${d.b}` : ''));
  }
  for (const k of res.removed.slice(0, N)) console.log('  - ' + k);
  for (const k of res.added.slice(0, Math.min(N, 5))) console.log('  + ' + k);
  if ('expect-none' in o && (res.changed.length || res.removed.length)) { console.log('X 바뀌면 안 되는 묶음이 바뀌었다(--expect-none)'); return 1; }
  return 0;
}

function main(argv) {
  const cmd = argv[0], pos = [], o = {};
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) { const k = a.slice(2); if (['drawn', 'undrawn', 'expect-none'].includes(k)) o[k] = true; else o[k] = argv[++i]; } else pos.push(a);
  }
  if (cmd === 'save' && pos.length === 1) return save(pos[0], o);
  if (cmd === 'diff' && pos.length === 2) return diff(pos[0], pos[1], o);
  console.error(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 25).join('\n'));
  return 2;
}
module.exports = { save, diff, parseKey, drawnAny, drawnNew, HASH_LEN };
if (require.main === module) { try { process.exit(main(process.argv.slice(2))); } catch (e) { console.error(e.stack || e.message); process.exit(1); } }
