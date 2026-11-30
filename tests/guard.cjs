/* GPT 막기(tools/guard-check.cjs · .github/workflows/guard.yml, 2026-11-30) — 임시 git 저장소에서 가드 몫을 돌린다.
   글 칸 가르기(실제 lib/prompt-spec.js · lib/look-spec.js 가 이어 붙이면 원래 글) · polos0117 이 지키는 칸을 바꾸면 그 칸만 되돌림 · Claude 는 그대로 ·
   GPT 가 CASUAL 을 고친 커밋은 그대로, 같은 커밋에서 VOCAB_EN 도 고쳤으면 VOCAB_EN 만 · 같은 파일 안 WORLD_SHORT 만 · core 블록 · 일상컷 파일 · [allow-text] · 봇 ·
   뒤 Claude 커밋 몫 남김(거꾸로) · 엉키면 그 칸만 커밋 앞 · GPT 둘 → 맨 앞 · 다시 돌려도 두 번 안 건드림 · 로컬 검사 · 워크플로 꼴.
   Run: node tests/guard.cjs */
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), assert = require('node:assert/strict');
const { execFileSync, spawnSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), G = require('../tools/guard-check.cjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-'));
const git = (...a) => execFileSync('git', a, { cwd: tmp, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
const W = (f, s) => { fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), s); };
const R = f => fs.readFileSync(path.join(tmp, f), 'utf8');
const ID = { claude: ['Claude', 'noreply@anthropic.com'], gpt: ['polos0117', 'jjshsin@gmail.com'], gpt2: ['polos0117', '87516005+polos0117@users.noreply.github.com'], bot: ['github-actions[bot]', '41898282+github-actions[bot]@users.noreply.github.com'] };
const commit = (who, msg, files) => { for (const [f, s] of Object.entries(files)) W(f, s); git('add', '-A'); git('-c', 'user.name=' + ID[who][0], '-c', 'user.email=' + ID[who][1], 'commit', '-q', '-m', msg); return git('rev-parse', 'HEAD'); };
const lines = n => Array.from({ length: n }, (_, i) => 'line ' + i).join('\n') + '\n';
const quiet = f => { const log = console.log; console.log = () => {}; try { return f(); } finally { console.log = log; } };

/* 이 공방 파일 꼴을 줄인 것 */
const SPEC = o => `/* 프롬프트 표 */
(function (root) {
  'use strict';

  /* 세계 짧은 판 */
  var WORLD_SHORT = {
    face: '${o.ws || 'A'}'
  };
  /* 일상컷 —
     여러 줄 주석 */
  var CASUAL = {
    rule: '${o.cas || 'c1'}'
  };
  var FACE_DESIGN = { age: '${o.fd || 'x'}' };   /* 뒤 주석 */
  var CASUAL_FIXED = { aspect: '2:3' };

  root.AtelierSpec = { WORLD_SHORT: WORLD_SHORT, CASUAL: CASUAL, FACE_DESIGN: FACE_DESIGN };
})(typeof window !== 'undefined' ? window : globalThis);

/* ── core:v11 begin abc123 — style-atelier core/v11/vocab.json 에서 core/sync.cjs 가 옮긴 것. 손으로 고치지 않는다 ── */
(function (S) { var C = {"FACE_DESIGN":{"age":"${o.core || 'k1'}"}}; })((typeof window !== "undefined" ? window : globalThis).AtelierSpec);
/* ── core:v11 end ── */
`;
const LOOK = o => `/* 외형 표 */
(function (root) {
  'use strict';
  var S = root.AtelierSpec = root.AtelierSpec || {};
  var L = {
    VOCAB_EN: {
 "hair": "${o.hair || 'h1'}"
},
    AGE_LINES: { a: '${o.age || 'a1'}' }
  };
  Object.keys(L).forEach(function (k) { S[k] = L[k]; });
})(typeof window !== 'undefined' ? window : globalThis);
`;

try {
  /* 0. 지키는 파일 · 실제 파일 가르기 */
  assert.deepEqual(G.PROTECTED, ['data/element-design.json', 'data/style.json', 'lib/prompt-spec.js', 'lib/look-spec.js'], '글 원본 넷');
  for (const f of G.PROTECTED) {
    const t = fs.readFileSync(path.join(ROOT, f), 'utf8'), s = G.split(f, t);
    assert.equal(s.map(x => x.text).join(''), t, f + ' 칸을 이으면 원래 글');
    assert.equal(new Set(s.map(x => x.name)).size, s.length, f + ' 칸 이름이 겹치지 않는다');
  }
  const specNames = G.split('lib/prompt-spec.js', fs.readFileSync(path.join(ROOT, 'lib/prompt-spec.js'), 'utf8')).map(x => x.name);
  for (const n of ['FACE_DESIGN', 'WORLD_SHORT', 'FANTASY_SILHOUETTES', 'STEAMPUNK_SILHOUETTES', 'MECHA_SILHOUETTES', 'OUTFIT_DETAILS', 'SIL_POOLS', 'WORLD_FREE', 'STRUCT', 'CASUAL', 'FREE_DESIGN', 'OUTFIT_FREE']) assert(specNames.includes(n), 'prompt-spec 칸 ' + n);
  assert(specNames.some(n => /^core:v\d+$/.test(n)), 'prompt-spec core 블록 칸');
  for (const n of G.OPEN_SPEC) assert(specNames.includes(n), '푼 칸 ' + n + ' 가 실제로 있다');
  for (const n of ['FACE_DESIGN', 'WORLD_SHORT', 'OUTFIT_DETAILS', 'WORLD_FREE']) assert(!G.OPEN_SPEC.includes(n), n + ' 은 지킨다');
  const lookNames = G.split('lib/look-spec.js', fs.readFileSync(path.join(ROOT, 'lib/look-spec.js'), 'utf8')).map(x => x.name);
  assert(lookNames.includes('VOCAB_EN') && lookNames.includes('PARAM_DEFS') && lookNames.some(n => /^core:v\d+$/.test(n)), 'look-spec 칸');

  git('init', '-q', '-b', 'main');
  const base = commit('claude', '처음', { 'data/element-design.json': lines(60), 'data/style.json': '{"a":1}\n', 'lib/prompt-spec.js': SPEC({}), 'lib/look-spec.js': LOOK({}), 'data/casual-own.json': '{}\n', 'data/img.json': '{}\n', 'tools/casual-plan.cjs': '// x\n' });

  /* 1. 한 번에 여러 경우 */
  const c1 = commit('gpt', 'Fix style text', { 'data/style.json': '{"a":2}\n' });                                 // GPT 화풍 판 → 통째 되돌림
  const c2 = commit('claude', '짧은 판 고침', { 'lib/prompt-spec.js': SPEC({ ws: 'B' }) });                        // Claude → 그대로
  const c3 = commit('gpt2', 'Fix own-cut pose', { 'data/casual-own.json': '{"x":1}\n', 'data/img.json': '{"r":1}\n' });   // GPT 일상컷 · 등록 → 그대로
  const c4 = commit('gpt', 'Hand edit [allow-text]', { 'lib/look-spec.js': LOOK({ age: 'a2' }) });              // [allow-text] → 그대로
  const d0 = lines(60).split('\n'); d0[2] = 'gpt edit A'; const c5 = commit('gpt', 'Tweak design', { 'data/element-design.json': d0.join('\n') });
  const d1 = d0.slice(); d1[50] = 'claude edit'; const c6 = commit('claude', '설계 고침', { 'data/element-design.json': d1.join('\n') });
  const c7 = commit('gpt2', 'Casual text + vocab', { 'lib/prompt-spec.js': SPEC({ ws: 'B', cas: 'c2' }), 'lib/look-spec.js': LOOK({ age: 'a2', hair: 'h2' }), 'tools/casual-plan.cjs': '// y\n' });   // CASUAL 그대로 · VOCAB_EN 만
  const c8 = commit('gpt', 'Casual + world short', { 'lib/prompt-spec.js': SPEC({ ws: 'G', cas: 'c3' }) });      // 같은 파일 — WORLD_SHORT 만
  const c9 = commit('gpt', 'Core edit', { 'lib/prompt-spec.js': SPEC({ ws: 'G', cas: 'c3', core: 'k2' }) });    // core 블록
  const c10 = commit('gpt', 'Casual only', { 'lib/prompt-spec.js': SPEC({ ws: 'G', cas: 'c4', core: 'k2' }) });  // 일상컷 칸만 → 커밋 없음
  const c11 = commit('bot', '자동 등록 [skip actions]', { 'data/element-design.json': d1.join('\n').replace('line 55', 'line 55 pick') });

  const done = quiet(() => G.revert(tmp, { from: base }));
  assert.deepEqual(done.map(d => d.sha).sort(), [c1, c5, c7, c8, c9].sort(), '되돌린 커밋 다섯(일상컷 칸만 고친 커밋 · Claude · 봇 · [allow-text] 빼고)');
  assert.equal(R('data/style.json'), '{"a":1}\n', 'GPT 화풍 판 → 되돌림');
  assert.equal(R('lib/prompt-spec.js'), SPEC({ ws: 'B', cas: 'c4', core: 'k1' }), 'prompt-spec — WORLD_SHORT 는 Claude 모습(B) · core 는 처음 · CASUAL 은 GPT 마지막 글 그대로');
  assert.equal(R('lib/look-spec.js'), LOOK({ age: 'a2', hair: 'h1' }), 'look-spec — VOCAB_EN 만 되돌림 · [allow-text] 의 AGE_LINES 는 그대로');
  assert.equal(R('data/casual-own.json'), '{"x":1}\n', 'GPT 일상컷 자료 → 그대로');
  assert.equal(R('data/img.json'), '{"r":1}\n', '그림 등록 → 그대로');
  assert.equal(R('tools/casual-plan.cjs'), '// y\n', '섞인 커밋의 일상컷 코드 → 그대로');
  const des = R('data/element-design.json').split('\n');
  assert(des[2] === 'line 2' && des[50] === 'claude edit' && des[55] === 'line 55 pick', '설계표 — GPT 몫만 거꾸로, 뒤 Claude · 봇 몫은 남는다');
  const d7 = done.find(d => d.sha === c7);
  assert.deepEqual(d7.hit.map(h => h.f + ':' + h.names.join(',')), ['lib/look-spec.js:VOCAB_EN'], 'c7 은 look-spec VOCAB_EN 하나만');
  assert.deepEqual(done.find(d => d.sha === c8).hit.map(h => h.names.join(',')), ['WORLD_SHORT'], 'c8 은 WORLD_SHORT 하나만');
  assert.deepEqual(done.find(d => d.sha === c9).hit.map(h => h.names.join(',')), ['core:v11'], 'c9 는 core 블록');
  const log = git('log', '--format=%an|%s').split('\n');
  const guardLog = log.filter(s => s.startsWith('github-actions[bot]|가드: GPT 세션이 바꾼 글 원본을 되돌림 — '));
  assert.equal(guardLog.length, 5, '가드 커밋 다섯 — 봇 이름');
  assert(guardLog.includes(`github-actions[bot]|가드: GPT 세션이 바꾼 글 원본을 되돌림 — lib/look-spec.js(VOCAB_EN) (${c7.slice(0, 12)}) [skip actions]`), '메시지 꼴 — 파일(칸) (sha)\n' + guardLog.join('\n'));
  assert(guardLog.includes(`github-actions[bot]|가드: GPT 세션이 바꾼 글 원본을 되돌림 — data/style.json (${c1.slice(0, 12)}) [skip actions]`), '통째 파일은 이름만');
  assert(git('log', '-1', '--format=%B', '--grep', c7.slice(0, 12)).includes('남긴 일상컷 칸: lib/prompt-spec.js CASUAL'), '본문에 남긴 일상컷 칸');

  /* 2. 다시 돌려도(한 시간마다) 두 번 안 건드린다 */
  const head = git('rev-parse', 'HEAD');
  assert.equal(quiet(() => G.revert(tmp, { from: base })).length, 0, '되돌린 커밋은 가드 커밋 메시지의 sha 로 건너뛴다');
  assert.equal(git('rev-parse', 'HEAD'), head, '새 커밋 없음');

  /* 3. GPT 커밋 둘이 같은 칸 → 맨 앞 모습 */
  commit('gpt', 'a', { 'data/style.json': '{"a":5}\n' }); commit('gpt', 'b', { 'data/style.json': '{"a":6}\n' });
  assert.equal(quiet(() => G.revert(tmp, { from: base })).length, 2);
  assert.equal(R('data/style.json'), '{"a":1}\n', 'GPT 둘 → 그 앞 모습');

  /* 4. 엉킴 — GPT 가 FACE_DESIGN · CASUAL 을 고친 뒤 Claude 가 같은 줄을 또 고침 → FACE_DESIGN 만 GPT 커밋 앞 모습, CASUAL 은 산다 */
  const now = R('lib/prompt-spec.js');
  const t1 = commit('gpt', 'tangle', { 'lib/prompt-spec.js': now.replace("age: 'x'", "age: 'y'").replace("rule: 'c4'", "rule: 'c5'") });
  commit('claude', '같은 줄', { 'lib/prompt-spec.js': R('lib/prompt-spec.js').replace("age: 'y'", "age: 'z'") });
  const tg = quiet(() => G.revert(tmp, { from: base }));
  assert.equal(tg.length, 1); assert.equal(tg[0].sha, t1);
  assert.equal(tg[0].hit[0].how.FACE_DESIGN, 'before(엉킴)', '엉킴 표시');
  assert(R('lib/prompt-spec.js').includes("age: 'x'") && R('lib/prompt-spec.js').includes("rule: 'c5'"), '엉키면 그 칸만 커밋 앞 · 일상컷 칸은 산다');
  assert.equal(git('status', '--porcelain'), '', '작업 트리가 깨끗하다');

  /* 5. 로컬 검사(GPT 세션이 push 전에) */
  const cli = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'tools/guard-check.cjs'), ...a], { cwd: tmp, encoding: 'utf8' });
  W('data/casual-own.json', '{"y":2}\n'); W('lib/prompt-spec.js', R('lib/prompt-spec.js').replace("rule: 'c5'", "rule: 'c6'"));
  const r0 = cli('HEAD');
  assert(r0.status === 0 && r0.stdout.includes('일상컷 칸(고쳐도 됨): lib/prompt-spec.js — CASUAL'), '일상컷만 바꾸면 0\n' + r0.stdout);
  W('lib/look-spec.js', R('lib/look-spec.js').replace('"h1"', '"h9"'));
  const r1 = cli('HEAD');
  assert(r1.status === 1 && r1.stdout.includes('lib/look-spec.js — VOCAB_EN') && !r1.stdout.includes('  lib/prompt-spec.js'), '지키는 칸을 바꾸면 그 칸 · 1\n' + r1.stdout);
  assert.equal(cli('HEAD~1').status, 1, '<base> 를 받는다');

  /* 6. 워크플로 꼴 */
  const wf = fs.readFileSync(path.join(ROOT, '.github/workflows/guard.yml'), 'utf8');
  assert(/on:\s*\n\s+push:\s*\n\s+branches:\s*\[main\]/.test(wf) && /schedule:\s*\n\s+- cron: '\d+ \* \* \* \*'/.test(wf) && wf.includes('workflow_dispatch'), 'push · 한 시간마다 · 손으로');
  assert(wf.includes('node tools/guard-check.cjs --revert') && wf.includes('fetch-depth: 0') && wf.includes('contents: write'), '가드 단계');
  assert(!/issues:\s*write|gh issue|create-issue/.test(wf), '이슈는 열지 않는다');
  console.log('guard: PASS — 칸 가르기(실제 파일) · 되돌림 ' + done.length + '(화풍 판 · 설계표 거꾸로 · VOCAB_EN 만 · WORLD_SHORT 만 · core) · CASUAL 그대로 · Claude · 일상컷 · [allow-text] · 봇 · 두 번 안 건드림 · GPT 둘 · 엉킴 · 로컬 검사');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
