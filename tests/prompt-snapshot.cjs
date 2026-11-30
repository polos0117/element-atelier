/* 1안 대조 도구(tools/prompt-snapshot.cjs, 2026-11-30) — 두 번 찍으면 같다 · 설계표 사본에서 값 하나를 바꾸면 그 카드만 바뀐다 · --expect-none · 거르기.
   Run: node tests/prompt-snapshot.cjs   (기본 화풍 하나로 세 번 찍는다 — 30초쯤) */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), TOOL = path.join(ROOT, 'tools/prompt-snapshot.cjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'snap-'));
const run = (args, env) => spawnSync(process.execPath, [TOOL, ...args], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...(env || {}) } });
const ok = (r, what) => { assert.equal(r.status, 0, what + '\n' + r.stdout + r.stderr); return r.stdout; };
const A = path.join(tmp, 'a.json'), B = path.join(tmp, 'b.json'), C = path.join(tmp, 'c.json');
try {
  /* 1. 두 번 찍으면 같다(계획기 씨앗 고정 — 둘째는 장면 표본을 다시 짠다) */
  ok(run(['save', A, '--styles', 'default']), 'save a');
  ok(run(['save', B, '--styles', 'default']), 'save b');
  const sa = JSON.parse(fs.readFileSync(A, 'utf8'));
  assert(sa.count > 10000 && sa.kinds.join() === 'world,casual,gpt', '열쇠 수 ' + sa.count);
  const keys = Object.keys(sa.hashes);
  for (const k of ['world', 'casual', 'gpt']) assert(keys.some(x => x.split('|')[4] === k), k + ' 열쇠가 있다');
  assert(keys.every(k => k.split('|').length === 6), '열쇠는 카드|세계|화풍|안|갈래|칸');
  assert(keys.some(k => /\|2\|world\|/.test(k)) && keys.some(k => /\|1\|world\|bold$/.test(k)) && keys.some(k => /\|1\|world\|none$/.test(k)), '안 둘 · 노출 넷');
  assert(keys.some(k => /\|casual\|c90$/.test(k)), '캐릭터만의 컷');
  assert(Object.values(sa.cards).every(c => typeof c.drawn_any === 'boolean' && typeof c.drawn_new === 'boolean'), '카드마다 drawn_any · drawn_new');
  assert(Object.keys(sa.sample).length > 0 && sa.scenes && sa.scenes.fantasy && sa.scenes.fantasy.root.cuts.length === 8, '표본 글 · 장면 표본 여덟(2026-11-30 일상컷 여덟 장)');
  const same = ok(run(['diff', A, B, '--expect-none']), 'diff a b');
  assert(/바뀜 0 · 새로 0 · 없어짐 0/.test(same) && !/경고/.test(same), '두 번 찍으면 같다\n' + same);

  /* 2. 설계표 사본에서 주민 하나의 1안 눈썹을 바꾼다 → 그 카드만 바뀐다(ELEMENT_DESIGN_FILE) */
  const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/element-design.json'), 'utf8'));
  const fam = D.nations[0].families.find(f => (f.citizens || []).length), cit = fam.citizens[0], key = [D.nations[0].key, fam.key, cit.key].join('-');
  const was = cit.look.face.brows, altB = ((cit.look.alt || {}).face || {}).brows;
  const vm = require('node:vm'), ctx = { window: {} }; vm.createContext(ctx);
  for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
  const next = Object.keys(ctx.window.AtelierSpec.VOCAB_EN.brows).find(b => b !== was && b !== altB);
  cit.look.face.brows = next;
  const copy = path.join(tmp, 'design.json'); fs.writeFileSync(copy, JSON.stringify(D, null, 1) + '\n');
  ok(run(['save', C, '--styles', 'default', '--scenes', A], { ELEMENT_DESIGN_FILE: copy }), 'save c');
  const sc = JSON.parse(fs.readFileSync(C, 'utf8'));
  const changed = Object.keys(sa.hashes).filter(k => sa.hashes[k] !== sc.hashes[k]);
  assert(changed.length > 0, '바꾼 카드가 바뀐다');
  assert(changed.every(k => k.split('|')[0] === key), '그 카드만 바뀐다: ' + [...new Set(changed.map(k => k.split('|')[0]))].join(' '));
  assert(changed.some(k => /\|1\|world\|/.test(k)), '1안 세계 그림이 바뀐다');
  assert(!changed.some(k => /\|casual\|/.test(k)), '일상컷은 얼굴을 첨부 그림에서 받아 눈썹 글이 없다 — 그대로');
  assert(!changed.some(k => /\|2\|world\|/.test(k)), '2안 세계 그림은 그대로(2안 눈썹은 look.alt)');
  assert.equal(Object.keys(sc.hashes).length, Object.keys(sa.hashes).length, '열쇠 수 그대로');

  /* 3. diff 출력 · 거르기 · --expect-none */
  const out = ok(run(['diff', A, C, '--n', '3']), 'diff a c');
  assert(out.includes('카드 1: ' + key) && out.includes('안 1 · world') && out.includes('~ ' + key + '|'), 'diff 가 그 카드 · 묶음을 보인다\n' + out);
  const r1 = run(['diff', A, C, '--variant', '1', '--kind', 'world', '--expect-none']);
  assert.equal(r1.status, 1, '거른 묶음이 바뀌면 --expect-none 은 1');
  const lockedAny = sc.cards[key].drawn_any;
  const r2 = run(['diff', A, C, lockedAny ? '--undrawn' : '--drawn', '--variant', '1', '--expect-none']);
  assert.equal(r2.status, 0, '반대쪽 잠김 묶음은 그대로\n' + r2.stdout);
  ok(run(['diff', A, C, '--variant', '2', '--kind', 'world', '--expect-none']), '2안 세계 그림은 --expect-none 통과');
  ok(run(['diff', A, C, '--card', 'fe', '--expect-none']), '다른 카드로 거르면 통과');
  if (sa.sample[changed.find(k => sa.sample[k])]) assert(/\d+줄 - /.test(out), '표본 글이 있으면 처음 다른 줄');
  assert.equal(run(['nope']).status, 2, '모르는 명령은 쓰는 법 · 2');
  console.log(`prompt-snapshot: PASS — 열쇠 ${sa.count} · 바꾼 카드 ${key}(눈썹 ${was} → ${next}) 바뀐 열쇠 ${changed.length}`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
