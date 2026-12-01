/* 전체 목록 도감(list.html, 2026-12-01 — 사용자 「원소공방도 전체 목록형 도감이 하나 있었으면 좋겠어. 지금은 탭을 눌러서 다 들어가봐야 이미지 조회가 되서 한번에 뭔가를 보기가 어렵네」).
   삼국지 공방 dex.html(「목록 도감 정리판」)의 생각을 옮김 — 첫 화면이 바로 카드 줄: 나라(주기율표 번호 차례) → 가문주 → 주민, 줄마다 기호 · 이름 · 갈래와 세계 그림 셋(판타지 · 스팀펑크 · 메카 자리 고정, 안 사는 세계는 빈 자리).
   찾기 · 세계 · 갈래(나라 · 가문 · 주민) · 그림 있는 것만 · 없는 것만 · 새 그림만(walk-data isFresh — 등록 1일 안) · 화풍 고르개(기본 → 그림 있는 화풍 → 모든 판).
   모든 판 = 세계마다 판 줄(기본 → edition.of → …) 차례로 가장 새 판의 그림, 없으면 다른 화풍 — 기본이 아닌 그림엔 화풍 이름 표.
   줄을 누르면 일상컷(세계마다, 고유 컷 90 포함)이 펼쳐진다. 그림을 누르면 공방의 한 장 층(index.html — walk-core routeSearch 주소 그대로)으로, 그 층의 닫기 · 뒤로 가기는 이 목록 제자리로
   (넘기기 표 element_list_to — lib/walk.js 가 받아 조상 층을 심지 않는다. 스크롤 · 펼친 줄은 element_list_back). 거르기는 주소 ?q=&w=&tier=&only=&st= */
import { h } from 'https://esm.sh/preact@10.24.3';
import { useState, useEffect, useLayoutEffect, useMemo } from 'https://esm.sh/preact@10.24.3/hooks';
import { loadDocs, cardsOf, styleList, fileOf, isFresh, imgFail } from './walk-data.js?v=7';

const W = window.W, IMG = window.AtelierImg, R = window.AtelierWalk;
const ALL = 'all', TIERS = ['root', 'lord', 'citizen'], ONLY = ['art', 'none', 'new'];
const TO = 'element_list_to', BACK = 'element_list_back';
let OPEN = [];   /* 펼친 줄 — 한 장으로 갈 때 BACK 에 적는다 */
const q0 = k => { try { return new URLSearchParams(location.search).get(k) || ''; } catch (e) { return ''; } };
const styleName = (doc, k) => { const s = doc.s.styles && doc.s.styles[k]; return s && s.name || k; };

/* 판 줄 — 기본 화풍에서 edition.of 를 따라 옛 판으로(돌면 멈춘다) */
export function chainOf(doc) {
  const out = []; let k = doc.s.default;
  while (k && out.indexOf(k) < 0) { out.push(k); k = (((doc.s.styles || {})[k] || {}).edition || {}).of; }
  return out;
}
/* 모든 판의 차례 — 판 줄 → 화풍 판 차례 → 등록부에만 있는 화풍 */
function orderOf(doc) {
  const seen = new Set(), out = [], add = k => { if (k && !seen.has(k)) { seen.add(k); out.push(k); } };
  chainOf(doc).forEach(add); styleList(doc).forEach(add);
  for (const k in doc.img) for (const st in IMG.styleMap(doc.img[k])) add(st);
  return out;
}
const casualsIn = (doc, key, st, w) => { const b = IMG.styleMap(doc.img[key])[st]; return b ? IMG.casualsOf(b, [w], 'f').filter(c => c.world === w).map(c => c.file) : []; };
const draftsIn = (doc, key, st) => { const b = IMG.styleMap(doc.img[key])[st]; return b ? IMG.cuts(b, 'casual', 'f') : []; };

/* 한 카드의 세계 칸 — 고른 화풍(sel) 또는 모든 판. 세계마다 {world, lives, file, style, casuals} */
function slotsOf(doc, card, sel, order) {
  return doc.d.vocab.worlds.map(w => {
    if (!card.worlds.includes(w)) return { world: w, lives: false, file: null, style: '', casuals: [] };
    if (sel !== ALL) return { world: w, lives: true, file: fileOf(doc, card.key, w, sel), style: sel, casuals: casualsIn(doc, card.key, sel, w) };
    for (const st of order) { const f = fileOf(doc, card.key, w, st), c = casualsIn(doc, card.key, st, w); if (f || c.length) return { world: w, lives: true, file: f, style: st, casuals: c }; }
    return { world: w, lives: true, file: null, style: '', casuals: [] };
  });
}
/* 그림이 하나라도 있는 화풍과 세계 그림 장수(사는 세계만) — 기본은 늘 먼저 */
function artStyles(doc, cards) {
  const n = {}, any = {};
  for (const c of cards) { const sm = IMG.styleMap(doc.img[c.key]);
    for (const st in sm) { for (const w of c.worlds) { if (fileOf(doc, c.key, w, st)) n[st] = (n[st] || 0) + 1; if (casualsIn(doc, c.key, st, w).length) any[st] = 1; } if (draftsIn(doc, c.key, st).length) any[st] = 1; } }
  return orderOf(doc).filter(k => k === doc.s.default || n[k] || any[k]).map(k => ({ key: k, n: n[k] || 0 }));
}
/* 모든 카드 — 주기율표 번호 차례로 나라마다 근본 → 가문주 → 주민 */
function allCards(doc) {
  const by = new Map(doc.d.nations.map(n => [n.key, n]));
  return R.nationOrder(doc.d).flatMap(k => cardsOf(doc, by.get(k)));
}
const casNo = f => { const m = /_casual(\d+)\.\w+$/.exec(f); return m ? +m[1] : 0; };

/* 주소 · 기억 */
function readQuery() {
  const tier = q0('tier'), only = q0('only'), w = q0('w');
  return { q: q0('q'), w, tier: TIERS.includes(tier) ? tier : '', only: ONLY.includes(only) ? only : '', st: q0('st') };
}
function writeQuery(f) {
  const p = new URLSearchParams();
  for (const k of ['q', 'w', 'tier', 'only', 'st']) if (f[k]) p.set(k, f[k]);
  const s = p.toString() ? '?' + p.toString() : '';
  if (s !== location.search) try { history.replaceState(history.state, '', location.pathname + s); } catch (e) {}
}
const takeBack = () => { try { const j = JSON.parse(sessionStorage.getItem(BACK) || 'null'); sessionStorage.removeItem(BACK); return j && j.s === location.search ? j : null; } catch (e) { return null; } };

const Thumb = ({ file }) => h('img', { loading: 'lazy', decoding: 'async', src: IMG.thumbURL(file), alt: '', onError: imgFail(file) });
const NewMark = ({ file }) => isFresh(file) ? h('span', { class: 'ls-new', title: W('dex.new.title') }, W('dex.new')) : null;

/* 그림 한 장 — 누르면 공방의 한 장 층. 같은 주소(walk-core routeSearch)를 쓰고, 넘기기 표를 남겨 둔다 */
function PicLink({ doc, card, file, style, world, cls, label, children }) {
  const r = { n: card.nation.key, mode: 'list', card: card.key, pic: file, st: style, w: world || '' }, s = R.routeSearch(r);
  const go = e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    try { sessionStorage.setItem(TO, s); sessionStorage.setItem(BACK, JSON.stringify({ s: location.search, y: scrollY, open: OPEN })); } catch (x) {}
    location.assign('index.html' + s);
  };
  return h('a', { class: cls, href: 'index.html' + s, onClick: go, 'aria-label': label, 'data-pic': file }, children);
}

function Slot({ doc, card, sl, sel, name }) {
  const ko = W('world.' + sl.world), cas = sl.casuals.length;
  const cap = h('span', { class: 'ls-cap' }, cas ? W('list.cas', { n: cas }) : '');
  if (!sl.lives) return h('span', { class: 'ls-slot off', 'aria-hidden': 'true' });
  if (!sl.file) return h('span', { class: 'ls-slot none', 'data-w': sl.world, title: W('list.slot.none', { world: ko }) }, h('span', { class: 'ls-face' }, h('i', { 'aria-hidden': 'true' }, card.el.symbol)), cap);
  const badge = sel === ALL && sl.style !== doc.s.default;
  return h('span', { class: 'ls-slot', 'data-w': sl.world },
    h(PicLink, { doc, card, file: sl.file, style: sl.style, world: sl.world, cls: 'ls-face', label: W('list.slot.open', { name, world: ko }) },
      h(Thumb, { file: sl.file }), h(NewMark, { file: sl.file }), badge && h('span', { class: 'ls-badge', title: styleName(doc, sl.style) }, styleName(doc, sl.style))),
    cap);
}

/* 펼친 일상컷 — 세계마다 한 줄(고유 컷 90 은 「고유」), 고른 화풍이면 세계 없는 옛 시안도 */
function Casuals({ doc, card, slots, sel, drafts }) {
  const groups = slots.filter(s => s.casuals.length).map(s => ({ key: s.world, label: W('world.' + s.world) + (sel === ALL && s.style !== doc.s.default ? ' · ' + styleName(doc, s.style) : ''), files: s.casuals, style: s.style, world: s.world }));
  if (drafts.length) groups.push({ key: 'draft', label: W('dex.casual.draft'), files: drafts, style: sel, world: '' });
  return h('div', { class: 'ls-cas' }, groups.map(g => h('div', { key: g.key, class: 'ls-cas-g', 'data-w': g.world || 'draft' },
    h('p', null, g.label),
    h('div', { class: 'ls-cas-grid' }, g.files.map((f, i) => { const no = casNo(f), t = no === 90 ? W('list.own') : String(no || i + 1);
      return h(PicLink, { key: f, doc, card, file: f, style: g.style, world: g.world, cls: 'ls-cpic' + (no === 90 ? ' own' : ''), label: card.name + ' · ' + g.label + ' ' + t },
        h('span', { class: 'ls-cface' }, h(Thumb, { file: f }), h(NewMark, { file: f })), h('span', { class: 'ls-ccap' }, t)); })))));
}

function Row({ doc, row, wf, sel, open, toggle }) {
  const { card } = row, slots = row.slots.filter(s => !wf || s.world === wf), drafts = sel === ALL || wf ? [] : row.drafts;
  const cas = slots.reduce((n, s) => n + s.casuals.length, 0) + drafts.length, nw = row.files(wf).filter(f => isFresh(f)).length, on = open && cas > 0;
  const tier = card.tier === 'root' ? W('list.num', { n: card.el.number }) : card.tier === 'lord' ? W('gallery.tier.lord') : W('gallery.tier.citizen') + ' · ' + W('list.of', { family: card.family.ko });
  return h('article', { class: 'ls-row tier-' + card.tier, id: 'c-' + card.key, 'data-card': card.key, 'data-open': on ? '1' : '0' },
    h('button', { type: 'button', class: 'ls-who', 'aria-expanded': cas ? on : undefined, disabled: !cas, onClick: () => toggle(card.key) },
      h('span', { class: 'ls-id' }, h('span', { class: 'ls-sym' }, card.el.symbol), h('b', null, card.name)),
      h('small', { class: 'ls-tier' }, tier),
      nw > 0 && h('small', { class: 'ls-fresh' }, W('list.fresh', { n: nw })),
      cas > 0 && h('small', { class: 'ls-more' }, on ? W('list.less') : W('list.more', { n: cas }))),
    h('div', { class: 'ls-slots' }, slots.map(sl => h(Slot, { key: sl.world, doc, card, sl, sel, name: card.name }))),
    on && h(Casuals, { doc, card, slots, sel, drafts }));
}

const Chips = ({ label, value, set, items, word, all }) => h('div', { class: 'ls-chips', role: 'group', 'aria-label': label },
  (all ? [''] : []).concat(items).map(k => h('button', { key: k || 'all', type: 'button', 'data-k': k || 'all', 'aria-pressed': value === k, onClick: () => set(all ? k : value === k ? '' : k) }, k ? W(word + k) : W('list.all'))));

export function ListApp() {
  const [doc, setDoc] = useState(null), [f, setF] = useState(readQuery), [open, setOpen] = useState(() => new Set()), [back] = useState(takeBack);
  useEffect(() => { try { history.scrollRestoration = 'manual'; } catch (e) {} loadDocs().then(setDoc); }, []);
  const cards = useMemo(() => doc && !doc.failed ? allCards(doc) : [], [doc]);
  const styles = useMemo(() => doc && !doc.failed ? artStyles(doc, cards) : [], [doc, cards]);
  /* 고른 화풍 — 주소의 st(그림 있는 화풍 · all), 없으면 기본 화풍에 세계 그림이 있으면 기본, 아직 비었으면(새 판) 모든 판 */
  const sel = !doc || doc.failed ? '' : f.st === ALL || styles.some(s => s.key === f.st) ? f.st : (styles[0] && styles[0].n ? doc.s.default : ALL);
  const order = useMemo(() => doc && !doc.failed ? orderOf(doc) : [], [doc]);
  const allN = useMemo(() => slotsCount(doc, cards, order), [doc, cards, order]);
  const rows = useMemo(() => !sel ? [] : cards.map(card => {
    const slots = slotsOf(doc, card, sel, order), drafts = sel === ALL ? [] : draftsIn(doc, card.key, sel);
    return { card, slots, drafts, hay: [card.key, card.name, card.en, card.el.symbol, card.el.ko, card.el.en, card.family && card.family.ko].filter(Boolean).join(' ').toLowerCase(),
      files: wf => slots.filter(s => !wf || s.world === wf).flatMap(s => (s.file ? [s.file] : []).concat(s.casuals)).concat(sel !== ALL && !wf ? drafts : []) };
  }), [doc, cards, sel, order]);
  /* 돌아온 자리 — 펼친 줄을 되살리고 그려진 뒤 그 스크롤로 */
  useEffect(() => { if (back && back.open && back.open.length) setOpen(new Set(back.open)); }, []);
  useLayoutEffect(() => { if (back && rows.length) scrollTo(0, back.y || 0); }, [rows.length > 0]);
  useEffect(() => { OPEN = [...open]; }, [open]);
  if (!doc) return h('p', { class: 'ls-wait' }, W('list.loading'));
  if (doc.failed) return h('p', { class: 'ls-wait' }, W('list.fail'));

  const worlds = doc.d.vocab.worlds, wf = worlds.includes(f.w) ? f.w : '';
  const set = patch => { const nf = Object.assign({}, f, patch); setF(nf); writeQuery(nf); };
  const needle = f.q.trim().toLowerCase();
  const art = r => r.slots.some(s => (!wf || s.world === wf) && s.file);
  const ok = r => (!needle || r.hay.includes(needle)) && (!wf || r.card.worlds.includes(wf)) && (!f.tier || r.card.tier === f.tier) &&
    (!f.only || (f.only === 'art' ? art(r) : f.only === 'none' ? !art(r) : r.files(wf).some(x => isFresh(x))));
  const shown = rows.filter(ok);
  const nW = rows.reduce((n, r) => n + r.slots.filter(s => s.file).length, 0), nC = rows.reduce((n, r) => n + r.slots.reduce((x, s) => x + s.casuals.length, 0) + r.drafts.length, 0);
  const toggle = k => setOpen(o => { const n = new Set(o); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  /* 나라마다 묶는다 — 근본 줄이 걸러져 빠지면 가는 나라 머리 줄 */
  const groups = []; for (const r of shown) { const g = groups[groups.length - 1]; if (g && g.n === r.card.nation) g.rows.push(r); else groups.push({ n: r.card.nation, el: r.card.el, rows: [r] }); }
  const total = styles.reduce((n, s) => n + s.n, 0);
  const filtered = !!(f.q || f.w || f.tier || f.only);
  return h('div', { class: 'ls', 'data-one': wf ? '1' : '0', style: { '--nw': wf ? 1 : worlds.length } },
    h('div', { class: 'ls-ctrl' },
      h('input', { class: 'ls-find', id: 'ls-find', type: 'search', value: f.q, placeholder: W('list.find'), 'aria-label': W('list.find'), onInput: e => set({ q: e.target.value }) }),
      h('label', { class: 'ls-pick' }, h('span', null, W('list.style')),
        h('select', { id: 'ls-style', value: sel, onChange: e => set({ st: e.target.value }) },
          styles.map(s => h('option', { key: s.key, value: s.key }, W(s.key === doc.s.default ? 'list.style.default' : 'list.style.opt', { name: styleName(doc, s.key), n: s.n }))),
          h('option', { value: ALL }, W('list.style.all', { n: allN })))),
      h('div', { class: 'ls-line' }, h('span', { class: 'ls-lab' }, W('list.world')), h(Chips, { label: W('list.world'), value: wf, set: w => set({ w }), items: worlds, word: 'world.', all: true })),
      h('div', { class: 'ls-line' }, h('span', { class: 'ls-lab' }, W('list.tier')), h(Chips, { label: W('list.tier'), value: f.tier, set: t => set({ tier: t }), items: TIERS, word: 'list.tier.', all: true })),
      h('div', { class: 'ls-line' }, h('span', { class: 'ls-lab' }, W('list.only')), h(Chips, { label: W('list.only'), value: f.only, set: o => set({ only: o }), items: ONLY, word: 'list.only.' }))),
    h('p', { class: 'ls-count', role: 'status' }, h('b', { id: 'ls-n' }, W('list.count', { n: shown.length, all: rows.length })), ' · ', h('span', { id: 'ls-imgs' }, W('list.imgs', { w: nW, c: nC })),
      filtered && h('button', { type: 'button', class: 'ls-reset', onClick: () => set({ q: '', w: '', tier: '', only: '' }) }, W('list.reset'))),
    h('div', { class: 'ls-cols', 'aria-hidden': 'true' }, h('span'), worlds.filter(w => !wf || w === wf).map(w => h('span', { key: w }, W('world.' + w)))),
    !shown.length && h('p', { class: 'ls-empty', id: 'ls-empty' }, W('list.empty')),
    groups.map(g => h('section', { key: g.n.key + ':' + g.rows[0].card.key, class: 'ls-nation', 'data-n': g.n.key, 'data-cat': g.el.category, 'aria-label': g.el.ko },
      g.rows[0].card.tier !== 'root' && h('p', { class: 'ls-nhead' }, h('span', { class: 'ls-sym' }, g.el.symbol), g.el.ko, h('small', null, W('list.num', { n: g.el.number }))),
      g.rows.map(r => h(Row, { key: r.card.key, doc, row: r, wf, sel, open: open.has(r.card.key), toggle })))));
}
/* 모든 판으로 보면 걸릴 세계 그림 수(고르개의 수) */
function slotsCount(doc, cards, order) { return !doc || doc.failed ? 0 : cards.reduce((n, c) => n + slotsOf(doc, c, ALL, order).filter(s => s.file).length, 0); }
