#!/usr/bin/env node
/* GPT 막기(2026-11-30 — 사용자 「gpt는 저번에 텍스트 잘못고쳐서 사고친 이력이 있거든」 → 「추천대로 1, 2랑 GPT 막기 먼저 만들어줘」 · 같은 날 「응 일상컷 문구는 고칠 수 있게 풀어줘」).
   세계컷 지시문의 글 원본은 Claude 세션만 고친다. GPT 세션은 사용자 이름(polos0117)으로 커밋하니, 커밋한 사람이 Claude(noreply@anthropic.com) · github-actions[bot] 이 아니고
   메시지에 [allow-text] 가 없는 커밋이 「지키는 칸」 을 바꿨으면 그 칸만 그 커밋 앞 모습으로 되돌린다(.github/workflows/guard.yml).
   지키는 것(GUARD) — 칸 단위:
     data/element-design.json · data/style.json   파일 통째(설계표 · 화풍 판)
     lib/prompt-spec.js   최상위 「  var 이름 =」 칸 · 내보내기 · core:vN 블록 — OPEN(일상컷 표 · 글: CASUAL · FREE_DESIGN · OUTFIT_FREE · 화면비 · 크롭 · 일상컷 축 …)만 빼고 다 지킨다
                          (FACE_DESIGN · WORLD_SHORT · *_SILHOUETTES · OUTFIT_DETAILS · SIL_POOLS · WORLD_FREE(GPT 칸 채우기 주문) · STRUCT · EXPRESSION_* · VISTA … 새 칸도 지킨다)
     lib/look-spec.js     「    이름:」 칸(VOCAB_EN · PARAM_DEFS · AGE_LINES · EXPOSURE …) · core:vN 블록 — 다 지킨다(세계컷 외형 낱말뿐)
   칸 앞에 바로 붙은 주석은 그 칸 몫. 칸을 못 가르면(꼴이 바뀜) 파일 통째로 본다.
   되돌리기 — 그 뒤 커밋이 그 칸을 안 고쳤으면 그 커밋 앞 칸 그대로, 고쳤으면 그 커밋의 바뀜만 거꾸로(git merge-file), 엉키면 그 칸만 커밋 앞 모습으로(같은 파일의 일상컷 칸 바뀜은 산다).

   node tools/guard-check.cjs [<base>]
     작업 트리가 <base>(기본 origin/main, 없으면 HEAD) 와 견줘 바꾼 지키는 칸을 적는다 — 있으면 1. GPT 세션은 push 전에 돌린다.
   node tools/guard-check.cjs --revert [--from <rev>] [--max N]
     워크플로 몫 — from(기본 이 파일을 더한 커밋) 뒤 HEAD 까지 커밋(최근 N, 기본 300)을 새것부터 보고 되돌릴 것을 github-actions[bot] 이름으로 커밋한다(push 는 워크플로).
     이미 되돌린 커밋(가드 커밋 메시지의 sha)은 다시 안 본다 — 한 시간마다 다시 돌아도 같다. 합치기 커밋은 건너뛴다(그 안 커밋을 따로 본다). */
'use strict';
const cp = require('node:child_process'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');

const OPEN_SPEC = ['CASUAL', 'CASUAL_FIXED', 'ASPECT_OPTIONS', 'ASPECT_FRAME', 'CROP_EDGE', 'CLOSE_FRAMES', 'CASUAL_HAND_WORDS', 'CLOSE_AXIS_GUIDES', 'LENS_GUIDES',
  'LOCAL_AXES', 'ADVANCED_OPTIONS', 'ADVANCED_LABELS', 'ADV_AXIS', 'ADV_VAL', 'SCENE_AXIS_GUIDES', 'OUTFIT_FREE', 'FREE_DESIGN'];
const CORE_BEGIN = /^\/\* ── core:(v\d+) begin/, CORE_END = /^\/\* ── core:v\d+ end ── \*\/\s*$/;
const GUARD = {
  'data/element-design.json': { whole: true },
  'data/style.json': { whole: true },
  'lib/prompt-spec.js': { start: [[/^  var ([A-Za-z_$][\w$]*)\s*=/, m => m[1]], [/^  root\.AtelierSpec\s*=/, () => '(내보내기)']], open: OPEN_SPEC },
  'lib/look-spec.js': { start: [[/^    ([A-Z][A-Z0-9_]*):/, m => m[1]], [/^  Object\.keys\(L\)/, () => '(내보내기)']], open: [] }
};
const PROTECTED = Object.keys(GUARD);
const KEEP = [/^Claude <noreply@anthropic\.com>$/, /^github-actions\[bot\] <41898282\+github-actions\[bot\]@users\.noreply\.github\.com>$/];
const ALLOW = '[allow-text]';
const BOT = ['-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com'];
const HANDLED_RE = /^가드: GPT 세션이 바꾼 글 원본을 되돌림 — .* \(([0-9a-f]{7,40})\) \[skip actions\]$/;

function git(cwd, args, opt) {
  opt = opt || {};
  const r = cp.spawnSync('git', args, { cwd, encoding: 'utf8', input: opt.input, maxBuffer: 1 << 28 });
  if (r.status !== 0 && !opt.ok) throw new Error('git ' + args.join(' ') + '\n' + r.stderr);
  return opt.ok ? r : r.stdout;
}
const lines = s => s.split('\n').filter(Boolean);
const show = (cwd, rev, f) => { const r = git(cwd, ['show', rev + ':' + f], { ok: true }); return r.status === 0 ? r.stdout : null; };

/* 파일 → [{ name, text }] — 차례대로 이으면 원래 글. 칸 앞 주석(블록 · 한 줄)과 빈 줄은 그 칸에 붙인다 */
function split(file, text) {
  const g = GUARD[file];
  if (text == null) return null;
  if (!g || g.whole) return [{ name: '*', text }];
  const L = text.split(/(?<=\n)/), starts = [];
  let inCore = false;
  L.forEach((l, i) => {
    if (inCore) { if (CORE_END.test(l)) { inCore = false; starts.push([i + 1, '(꼬리)']); } return; }
    const c = l.match(CORE_BEGIN); if (c) { starts.push([i, 'core:' + c[1]]); inCore = true; return; }
    for (const [re, nm] of g.start) { const m = l.match(re); if (m) { starts.push([i, nm(m)]); break; } }
  });
  if (!starts.length) return [{ name: '*', text }];
  /* 앞 주석 붙이기 — core 블록 · 꼬리는 그대로 */
  const at = starts.map(([i, n], q) => {
    if (n.startsWith('core:') || n === '(꼬리)') return [i, n];
    const floor = q ? starts[q - 1][0] + 1 : 0;   /* 앞 칸 머리줄은 넘지 않는다 */
    let j = i;
    for (;;) {
      const p = j - 1; if (p < floor) break;
      const t = L[p].trim();
      if (t === '') { j = p; continue; }
      if (t.startsWith('/*') && t.endsWith('*/')) { j = p; continue; }
      if (t.endsWith('*/') && !t.includes('/*')) {   /* 여러 줄 주석의 끝 — 시작 줄까지(코드 뒤 주석이면 멈춤) */
        let k = p - 1; while (k >= floor && !L[k].includes('/*') && !L[k].includes('*/')) k--;
        if (k < floor || !L[k].trim().startsWith('/*') || L[k].includes('*/')) break;
        j = k; continue;
      }
      break;
    }
    return [j, n];
  });
  const out = [], seen = {};
  if (at[0][0] > 0) out.push({ name: '(머리)', text: L.slice(0, at[0][0]).join('') });
  at.forEach(([i, n], k) => {
    const end = k + 1 < at.length ? at[k + 1][0] : L.length;
    if (end <= i) return;
    const name = seen[n] ? n + '#' + (++seen[n]) : (seen[n] = 1, n);
    out.push({ name, text: L.slice(i, end).join('') });
  });
  return out;
}
const isOpen = (file, name) => ((GUARD[file] || {}).open || []).includes(name.replace(/#\d+$/, ''));
const asMap = secs => Object.fromEntries((secs || []).map(s => [s.name, s.text]));
/* 두 모습에서 바뀐 지키는 칸 */
function guardedChanges(file, a, b) {
  const A = asMap(split(file, a)), B = asMap(split(file, b));
  return [...new Set([...Object.keys(A), ...Object.keys(B)])].filter(n => !isOpen(file, n) && A[n] !== B[n]);
}
function openChanges(file, a, b) {
  const A = asMap(split(file, a)), B = asMap(split(file, b));
  return [...new Set([...Object.keys(A), ...Object.keys(B)])].filter(n => isOpen(file, n) && A[n] !== B[n]);
}
/* 셋 비교 — cur 에 (base → other) 바뀜을 얹는다. 엉키면 null */
function merge3(cur, base, other) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-m-')), f = n => path.join(d, n);
  try {
    fs.writeFileSync(f('cur'), cur); fs.writeFileSync(f('base'), base); fs.writeFileSync(f('other'), other);
    const r = cp.spawnSync('git', ['merge-file', '-p', f('cur'), f('base'), f('other')], { encoding: 'utf8', maxBuffer: 1 << 28 });
    return r.status === 0 ? r.stdout : null;
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
}
/* 커밋 c(부모 p)가 바꾼 지키는 칸을 지금 글(cur)에서 되돌린다 → { text, names, how } */
function revertSections(file, P, C, cur) {
  const names = guardedChanges(file, P, C);
  if (!names.length) return null;
  const Ps = split(file, P) || [], Pm = asMap(Ps), Cm = asMap(split(file, C)), H = split(file, cur) || [];
  let Hs = H.map(s => ({ ...s })), how = {};
  for (const n of names) {
    const h = Hs.find(s => s.name === n);
    const hv = h ? h.text : null, pv = n in Pm ? Pm[n] : null, cv = n in Cm ? Cm[n] : null;
    let nv;
    if (hv === cv) { nv = pv; how[n] = 'before'; }
    else {
      const m = hv != null && pv != null && cv != null ? merge3(hv, cv, pv) : null;
      if (m != null) { nv = m; how[n] = 'reverse'; } else { nv = pv; how[n] = 'before(엉킴)'; }
    }
    if (nv == null) { Hs = Hs.filter(s => s.name !== n); continue; }
    if (h) { h.text = nv; continue; }
    /* GPT 가 지운 칸 — P 차례에서 바로 앞 칸 뒤에 다시 넣는다 */
    const order = Ps.map(s => s.name), prev = order.slice(0, order.indexOf(n)).reverse().find(x => Hs.some(s => s.name === x));
    Hs.splice(prev ? Hs.findIndex(s => s.name === prev) + 1 : 0, 0, { name: n, text: nv });
  }
  return { text: Hs.map(s => s.text).join(''), names, how };
}

function info(cwd, c) {
  const [parents, who, ...msg] = git(cwd, ['show', '-s', '--format=%P%n%an <%ae>%n%B', c]).split('\n');
  return { sha: c, parents: parents.split(' ').filter(Boolean), who, msg: msg.join('\n') };
}
const kept = x => KEEP.some(re => re.test(x.who)) || x.msg.includes(ALLOW);
function boundary(cwd) {
  const r = lines(git(cwd, ['log', '--diff-filter=A', '--format=%H', '--', 'tools/guard-check.cjs'], { ok: true }).stdout || '');
  return r.length ? r[r.length - 1] : '';
}

function revert(cwd, o) {
  o = o || {};
  const from = o.from || boundary(cwd);
  if (!from) throw new Error('경계 커밋을 못 찾았다(tools/guard-check.cjs 를 더한 커밋) — 옛 커밋을 되돌리지 않게 멈춘다. --from <rev> 로 준다');
  const range = lines(git(cwd, ['rev-list', '--topo-order', '-n', String(o.max || 300), from + '..HEAD']));   /* 새것부터 */
  const handled = new Set();
  for (const c of range) { const x = info(cwd, c); const m = x.msg.split('\n')[0].match(HANDLED_RE); if (m && KEEP.some(re => re.test(x.who))) handled.add(m[1]); }
  const done = [];
  for (const c of range) {
    if ([...handled].some(h => c.startsWith(h))) continue;
    const x = info(cwd, c);
    if (kept(x)) continue;
    if (x.parents.length !== 1) { console.log('  합치기 커밋 ' + c.slice(0, 12) + ' — 건너뜀(그 안의 커밋을 따로 본다)'); continue; }
    const touched = lines(git(cwd, ['diff-tree', '--no-commit-id', '--name-only', '-r', x.parents[0], c, '--', ...PROTECTED]));
    const hit = [];
    for (const f of touched) {
      const P = show(cwd, x.parents[0], f), C = show(cwd, c, f), cur = fs.existsSync(path.join(cwd, f)) ? fs.readFileSync(path.join(cwd, f), 'utf8') : null;
      if (P == null) { if (C != null && cur === C) { git(cwd, ['rm', '-q', '--', f]); hit.push({ f, names: ['*'], how: { '*': 'before' } }); } continue; }
      if (C == null) { if (cur == null) { git(cwd, ['checkout', x.parents[0], '--', f]); hit.push({ f, names: ['*'], how: { '*': 'before' } }); } continue; }   /* 지운 파일 — 통째로 되살린다 */
      const r = revertSections(f, P, C, cur == null ? '' : cur);
      if (!r) continue;
      fs.writeFileSync(path.join(cwd, f), r.text); git(cwd, ['add', '--', f]);
      hit.push({ f, names: r.names, how: r.how });
    }
    if (!hit.length) continue;
    if (git(cwd, ['diff', '--cached', '--quiet'], { ok: true }).status === 0) continue;   /* 이미 같은 모습 */
    const label = hit.map(h => h.names[0] === '*' ? h.f : h.f + '(' + h.names.join(' · ') + ')').join(' · ');
    const keptOpen = touched.flatMap(f => { const P = show(cwd, x.parents[0], f), C = show(cwd, c, f); return P != null && C != null ? openChanges(f, P, C).map(n => f + ' ' + n) : []; });
    git(cwd, [...BOT, 'commit', '-q', '-m', `가드: GPT 세션이 바꾼 글 원본을 되돌림 — ${label} (${c.slice(0, 12)}) [skip actions]`,
      '-m', `작성자 ${x.who} · 「${x.msg.split('\n')[0]}」 — 세계컷 글 칸은 Claude 세션만 고친다(tools/guard-check.cjs · AGENTS.md 8절). 손으로 고친 것이면 메시지에 ${ALLOW}.` + (keptOpen.length ? `\n남긴 일상컷 칸: ${keptOpen.join(' · ')}` : '')]);
    done.push({ sha: c, who: x.who, hit });
    console.log(`  되돌림 ${c.slice(0, 12)} (${x.who}) — ${hit.map(h => h.f + '[' + h.names.map(n => n + ':' + h.how[n]).join(', ') + ']').join(' · ')}`);
  }
  console.log(`가드 — 커밋 ${range.length} 개 봄 · 되돌린 커밋 ${done.length}`);
  return done;
}

function main(argv) {
  const o = {}, pos = [];
  for (let i = 0; i < argv.length; i++) { if (argv[i] === '--revert') o.revert = true; else if (argv[i].startsWith('--')) o[argv[i].slice(2)] = argv[++i]; else pos.push(argv[i]); }
  const cwd = o.repo || process.cwd();
  if (o.revert) { revert(cwd, o); return 0; }
  const base = pos[0] || (git(cwd, ['rev-parse', '--verify', '-q', 'origin/main'], { ok: true }).status === 0 ? 'origin/main' : 'HEAD');
  const bad = [], fine = [];
  for (const f of PROTECTED) {
    const a = show(cwd, base, f), b = fs.existsSync(path.join(cwd, f)) ? fs.readFileSync(path.join(cwd, f), 'utf8') : null;
    if (a === b) continue;
    if (a == null || b == null) { bad.push(f); continue; }
    const g = guardedChanges(f, a, b), op = openChanges(f, a, b);
    if (g.length) bad.push(g[0] === '*' ? f : f + ' — ' + g.join(' · '));
    if (op.length) fine.push(f + ' — ' + op.join(' · '));
  }
  for (const s of fine) console.log('일상컷 칸(고쳐도 됨): ' + s);
  if (!bad.length) { console.log(`가드 — ${base} 와 견줘 바꾼 세계컷 글 칸 없음`); return 0; }
  console.log(`가드 — ${base} 와 견줘 바꾼 세계컷 글 칸(GPT 세션은 손대지 않는다 · 올리면 워크플로가 그 칸을 되돌린다):`);
  for (const s of bad) console.log('  ' + s);
  console.log('글을 고쳐야 하면 사용자에게 Claude 세션에 맡겨 달라고 한다. 그 칸만 base 모습으로 돌려 놓고 다시 본다.');
  return 1;
}
module.exports = { GUARD, PROTECTED, OPEN_SPEC, ALLOW, KEEP, split, guardedChanges, openChanges, revertSections, revert, boundary };
if (require.main === module) { try { process.exit(main(process.argv.slice(2))); } catch (e) { console.error(e.message); process.exit(2); } }
