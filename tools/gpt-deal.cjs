'use strict';
/* GPT 설계(시트 5 · 6)에 안마다 다른 방향을 나눠 준다 — 2026-12-28 사용자 「gpt 설계컷 (5,6번) 도 이전에 설계한 이미지랑 비슷하게 만드는 경우가 많아. … 좀 다양화 시켜줬으면 해」 →
   「원소,도시공방에도 gpt 설계 관련 수정해줘」(신수 공방에서 옮김). 도시 · 원소 공방이 글자 하나 다르지 않은 사본을 쓴다 — 다른 것은 표 data/gpt-deal.json 뿐, 한 곳에서 고치면 둘 다 고친다.
   설계 주문(buildWorldFree)이 긴 목록만 주고 「다르게」 라고 해서 앞쪽 · 무난한 값에 몰렸다. 이제 얼굴 칸은 하나씩 정해 주고 머리 · 체형 · 실루엣 · 디테일은 몇 개씩만 준다.
   몫은 설계표의 카드 차례 × 세계 × 안으로만 정해진다 — 기록 · 폴더를 안 읽어 언제 뽑아도 같고, 검사(world-fill-check)가 같은 몫을 다시 뽑아 견준다. */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const DT = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'gpt-deal.json'), 'utf8'));
const MUST = ['impression', 'face_shape', 'eyes', 'brows', 'nose', 'lips'], EXTRA = ['cheeks', 'eye_spacing', 'eye_detail'], SAME_MAX = 2;   /* 검사는 넷부터 막는다 — 피부 · 눈 색이 겹칠 몫을 남긴다 */
const NUM = new Map(), num = s => { let v = NUM.get(s); if (v === undefined) NUM.set(s, v = parseInt(crypto.createHash('sha256').update(s).digest('hex').slice(0, 12), 16)); return v; };
const ORD = new Map();
function shuffled(list, seed) { const k = seed + '\n' + list.join('\n'); let v = ORD.get(k); if (!v) ORD.set(k, v = list.slice().sort((a, b) => num(seed + '|' + a) - num(seed + '|' + b))); return v; }
/* 섞은 줄에서 n 번째 몫 k 개 — 못 쓰는 것은 건너뛰고 뒤에서 채운다 */
function take(list, seed, n, k, ok) { const L = shuffled(list, seed), out = []; for (let i = 0; i < L.length && out.length < k; i++) { const x = L[(n * k + i) % L.length]; if (ok(x)) out.push(x); } return out; }
/* 어두운 피부엔 도톰한 입술 없음(사용자 2026-12-07) — 우리 피부가 어두우면 그런 입술을 몫에서 빼고, 도톰한 입술 몫이면 어두운 피부를 안 준다 */
const darkOf = T => ({ skin: DT.dark.skin.map(k => nd(T.FACE_DESIGN.skin_tone[k])), lips: DT.dark.lips.map(k => nd(T.VOCAB_EN.lips[k])) });
const skins = (env, L, d) => { const K = darkOf(env.T); return L.face.skin_tone.filter(x => !(K.lips.includes(d.face.lips) && K.skin.includes(x))); };
const nd = s => String(s || '').trim().replace(/\.$/, ''), low = s => nd(s).toLowerCase();

/* 한 카드 — 사는 세계마다 두 안. 세계끼리도 머리 모양 · 실루엣 · 얼굴이 안 겹친다 */
const MEMO = new WeakMap();
function dealCard(env, key) {
  const { P, D, T } = env; let m = MEMO.get(D); if (!m) MEMO.set(D, m = {}); if (m[key]) return m[key];
  const at = P.cards(D).indexOf(key), worlds = P.worldsOf(D, key), K = DT.pick, V = T.VOCAB_EN, FD = T.FACE_DESIGN, all = [], out = {};
  const dark = darkOf(T), tab = k => V[k] || FD[k] || {}, keyIn = (k, x) => Object.keys(tab(k)).find(q => typeof tab(k)[q] === 'string' && nd(tab(k)[q]) === x), no = {}, vals = {};
  for (const k of [...MUST, ...EXTRA, 'eye_color', 'body']) { no[k] = (DT.no[k] || []).map(x => nd(tab(k)[x])).filter(Boolean); vals[k] = Object.values(tab(k)).filter(x => typeof x === 'string' && x).map(nd); }
  const hairs = Object.keys(V.hair).filter(k => !(DT.no.hair || []).includes(k)).map(k => nd(V.hair[k])), bangs = Object.values(FD.bangs).map(nd);
  worlds.forEach((world, wi) => {
    const L = P.worldFillLists(D, key, world); if (!L) return;
    const oursHair = L.ours.map(x => low(x.hair)).filter(Boolean), two = []; out[world] = two;
    for (const g of [0, 1]) {
      const n = at * 2 + g, nw = (at * 3 + wi) * 2 + g, prev = two[0], w = world + '|', d = { g: g + 1, world }, free = (ax, x) => !prev || !prev[ax].includes(x);
      d.hair = take(hairs, 'hair', nw, K.hair, x => !oursHair.some(h => low(x).includes(h)) && ![...all, ...two].some(o => o.hair.some(h => low(x).includes(low(h)) || low(h).includes(low(x)))));
      d.bangs = take(bangs, w + 'bangs', n, K.bangs, x => free('bangs', x));
      const body = L.bodies.filter(x => !no.body.some(b => x === b || x === b + ' build')); d.body = take(body, w + 'body', n, K.body, x => free('body', x));
      d.hcol = L.hcolByDesign ? (L.hcols[g] ? [L.hcols[g]] : []) : take(L.hcols, w + 'hcol', n, K.hcol, x => free('hcol', x));
      const silKo = L.sils.map(x => x.en), silNo = L.ours.map(x => x.sil).filter(Boolean);
      d.sil = take(silKo, w + 'sil', n, Math.min(K.sil, Math.floor(silKo.length / 2)), x => free('sil', x) && !silNo.includes(x));
      d.eye_color = take(L.face.eye_color, w + 'eye', n, K.eye_color, x => !no.eye_color.includes(x) && !L.ours.some(o => o.face.eye_color === x) && free('eye_color', x));
      /* 의상 디테일 — 부위 셋에서 둘씩, 받은 실루엣마다 맞는 짝이 하나는 있을 때까지 민다 */
      const parts = [...new Set(L.details.map(r => r.part))], keyOf = Object.fromEntries(L.sils.map(x => [x.en, x.key]));
      for (let s = 0; s < 60 && !d.detail; s++) {
        const ps = take(parts, w + 'part', n + s, Math.min(3, parts.length), () => true);
        const rows = ps.flatMap(p => { const R = L.details.filter(r => r.part === p); return take(R.map(r => r.en), w + 'det' + p, n + s, 2, x => !prev || !prev.detail.some(r => r.en === x)).map(x => R.find(r => r.en === x)); });
        const fits = k => new Set(rows.filter(r => !r.not.includes(k)).map(r => r.part)).size >= 2;
        if (rows.length >= 4 && (d.sil.length ? d.sil.every(x => fits(keyOf[x])) : true)) d.detail = rows;
      }
      if (!d.detail) throw new Error('의상 디테일 몫을 못 나눴다: ' + key + ' ' + world);
      for (const ax of ['where', 'how', 'mood', 'hand', 'touch']) d[ax] = take(DT[ax], w + ax, n, K[ax], x => free(ax, x));
      /* 얼굴 — 칸마다 섞은 줄에서 하나씩. 우리 설계 전부 · 이 사람의 다른 GPT 안과 둘까지만 같게 한 칸씩 민다 */
      const pool = {};
      for (const k of MUST) { const l = L.face[k], soft = l.filter(x => !no[k].includes(x)); pool[k] = (soft.length >= 2 ? soft : l); }
      const darkOurs = L.ours.some(o => o.world === world && dark.skin.includes(o.face.skin_tone));
      if (darkOurs) { const l = pool.lips.filter(x => !dark.lips.includes(x)); pool.lips = l.length >= 2 ? l : L.face.lips.filter(x => !dark.lips.includes(x)); }
      for (const k of EXTRA) { const l = L.face[k].filter(x => !no[k].includes(x) && x !== L.plain[k]); pool[k] = l.concat(k === 'cheeks' ? [] : [L.plain[k], L.plain[k]]); }   /* 볼은 늘 적고, 눈 간격 · 눈매 디테일은 수수한 값이 절반쯤 */
      const same = (a, b) => [...MUST, ...EXTRA].filter(k => a[k] && a[k] === b[k] && a[k] !== L.plain[k]).length, eye = f => (d.eye_color.includes(f.eye_color) ? 1 : 0);
      for (const wide of [false, true]) {   /* 그래도 안 나뉘면(우리 설계가 여섯이라 값이 모자란 사람) 덜 뽑힌 값까지 넓힌다 — 눈 · 눈썹은 안 넓힌다 */
        if (d.face) break; if (wide) for (const k of ['impression', 'face_shape', 'nose', 'lips']) pool[k] = L.face[k].filter(x => k !== 'lips' || !darkOurs || !dark.lips.includes(x));
      const ks = [...MUST, ...EXTRA], line = {};   /* 칸마다 이 카드 차례에서 시작하는 값 줄(같은 사람의 앞 안이 쓴 값은 뺀다) */
      for (const k of ks) {
        const S = shuffled([...new Set(vals[k].concat(L.plain[k] || []))], w + k).concat(k === 'eye_spacing' || k === 'eye_detail' ? [L.plain[k]] : []), r = S.map((_, i) => S[(n + i) % S.length]).filter((x, i, a) => pool[k].includes(x) && a.indexOf(x) === i);
        const r2 = prev ? r.filter(x => x === L.plain[k] || x !== prev.face[k]) : r; line[k] = r2.length ? r2 : r;
      }
      for (let s = 0; s < 20000 && !d.face; s++) {
        const F = {}; let q = s;
        for (const k of ks) { F[k] = line[k][q % line[k].length]; q = Math.floor(q / line[k].length); }
        const ck = DT.cheek[keyIn('face_shape', F.face_shape)]; if (ck && !ck.some(c => (c ? nd(tab('cheeks')[c]) : L.plain.cheeks) === F.cheeks)) { const c = ck.map(c => (c ? nd(tab('cheeks')[c]) : L.plain.cheeks)).filter(x => L.face.cheeks.includes(x) && !(prev && x === prev.face.cheeks && x !== L.plain.cheeks)); F.cheeks = c.length ? c[n % c.length] : L.plain.cheeks; }
        if (prev && F.cheeks === prev.face.cheeks) F.cheeks = L.plain.cheeks;
        if (L.ours.every(o => same(F, o.face) + eye(o.face) <= SAME_MAX) && all.every(o => same(F, o.face) <= SAME_MAX)) d.face = F;
      }
      }
      if (!d.face) throw new Error('얼굴 몫을 못 나눴다: ' + key + ' ' + world + ' gpt' + d.g);
      two.push(d);
    }
    all.push(...two);
  });
  return (m[key] = out);
}
const deal = (env, key, world) => dealCard(env, key)[world];

/* 주문서에 싣는 글(영어 — 주문 전체가 영어다) */
function brief(env, key, world) {
  const L = env.P.worldFillLists(env.D, key, world), lab = Object.fromEntries(L.slots), pick = l => l.map((x, i) => (i + 1) + ') ' + x).join('; '), keyOf = Object.fromEntries(L.sils.map(x => [x.en, x.key]));
  const one = d => ['Design ' + d.g + ' (-gpt' + d.g + ') — its own share:',
    '- Face line: ' + [...MUST, ...EXTRA].map(k => '[' + lab[k] + '] ' + d.face[k]).join('; ') + '. Paste these word for word.',
    '- [EYE COLOUR] one of: ' + pick(d.eye_color) + '. [SKIN TONE] ours as written' + (skins(env, L, d).length ? ', or one of: ' + pick(skins(env, L, d)) : '') + '.',
    '- [HAIRSTYLE] paste one of these word for word: ' + pick(d.hair) + ' — then one of these bangs, word for word: ' + pick(d.bangs) + ' — then its length and parting in your own words where they show.',
    d.hcol.length ? '- [HAIR COLOUR] ' + (d.hcol.length > 1 ? 'one of: ' : '') + (d.hcol.length > 1 ? pick(d.hcol) : d.hcol[0]) + '.' : '',
    '- [BUILD] one of: ' + pick(d.body) + '.',
    d.sil.length ? '- [COSTUME SILHOUETTE] one of: ' + pick(d.sil) + '.' : '',
    '- [COSTUME DETAILS] two of these from different parts, joined by a semicolon: ' + d.detail.map(r => { const bad = d.sil.map((x, i) => (r.not.includes(keyOf[x]) ? i + 1 : 0)).filter(Boolean); return r.part.toUpperCase() + ' — ' + r.en + (bad.length ? ' (not with silhouette ' + bad.join(', ') + ')' : ''); }).join(' | ') + '.',
    '- Design idea: build it into ' + d.where.map(x => x.en).join(' or ') + ', by ' + d.how.map(x => x.en).join(' or by ') + '.',
    '- Expression: ' + d.mood.map(x => x.en).join(', or ') + ' — mouth closed, nothing exaggerated.',
    '- Stance and hands (only when the Pose line leaves a hand free): her standing pose stays; the free hand ' + d.hand.map(x => x.en).join(', or ') + '.',
    '- Setting detail (only if it fits the World line): ' + d.touch.map(x => x.en).join(', or ') + '.'].filter(Boolean).join('\n');
  return ['Shares — our past GPT designs kept falling back on the same few safe choices, so each design gets its own share below. Fill every marked part ONLY from that design\'s share, never from the other design\'s. Among the options, choose the one that best tells her own story and make it plain to see at first glance; do not soften it into a neutral look.',
    ...deal(env, key, world).map(one)].join('\n\n');
}
/* 채운 글이 받은 몫을 지켰나 — got · other 는 worldFillPicks 값. 어느 안인지는 design(1 · 2)이나 얼굴이 가장 맞는 쪽 */
function miss(env, key, world, got, other, design) {
  const ds = deal(env, key, world), L = env.P.worldFillLists(env.D, key, world), lab = Object.fromEntries(L.slots), n = (g, d) => MUST.filter(k => nd(g['face_' + k]) === d.face[k]).length;
  const which = g => (n(g, ds[1]) > n(g, ds[0]) ? ds[1] : ds[0]), d = design ? ds[design - 1] : which(got), e = [], say = x => e.push('gpt' + d.g + ' 몫 — ' + x);
  for (const k of [...MUST, ...EXTRA]) if (got['face_' + k] != null && nd(got['face_' + k]) !== d.face[k]) say(lab[k] + ' 는 「' + d.face[k] + '」 로');
  if (got.face_eye_color != null && !d.eye_color.includes(nd(got.face_eye_color))) say('EYE COLOUR 는 ' + d.eye_color.join(' · ') + ' 가운데서');
  if (got.face_skin_tone != null && darkOf(env.T).lips.includes(d.face.lips) && darkOf(env.T).skin.includes(nd(got.face_skin_tone))) say('어두운 피부엔 도톰한 입술이 안 어울린다 — SKIN TONE 을 주문서에 적힌 것 가운데서');
  if (got.hair != null && !d.hair.some(x => low(got.hair).includes(low(x)))) say('HAIRSTYLE 은 ' + d.hair.join(' · ') + ' 가운데 하나를 글자 그대로');
  if (got.hair != null && !d.bangs.some(x => low(got.hair).includes(low(x)))) say('앞머리는 ' + d.bangs.join(' · ') + ' 가운데 하나를 글자 그대로');
  for (const [k, name] of [['hcol', 'HAIR COLOUR'], ['body', 'BUILD'], ['sil', 'COSTUME SILHOUETTE']]) if (got[k] != null && d[k].length && !d[k].includes(nd(got[k]))) say(name + ' 가 받은 것이 아니다: ' + nd(got[k]).slice(0, 60));
  if (got.detail != null) nd(got.detail).split(/\s*;\s*/).filter(Boolean).forEach(x => { if (!d.detail.some(r => r.en === nd(x))) say('COSTUME DETAILS 가 받은 것이 아니다: ' + x.slice(0, 60)); });
  if (other && which(other) === which(got)) e.push('두 GPT 설계가 같은 몫(gpt' + which(got).g + ')을 썼다');
  return e;
}
module.exports = { DT, MUST, EXTRA, deal, brief, miss };
