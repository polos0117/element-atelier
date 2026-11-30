/* GPT 막기(tools/guard-check.cjs · .github/workflows/guard.yml, 2026-11-30) — 임시 git 저장소에서 가드 몫을 돌린다.
   polos0117 이 글 원본을 바꾸면 되돌림 · Claude 는 그대로 · polos0117 의 일상컷 파일은 그대로 · [allow-text] 는 그대로 ·
   뒤 Claude 커밋이 같은 파일을 또 고쳤으면 GPT 몫만 거꾸로 · GPT 커밋 둘이 같은 파일이면 맨 앞 모습 · 봇 커밋 · 워크플로 꼴 · 로컬 검사.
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
const subjects = () => git('log', '--format=%an|%s').split('\n');

try {
  assert.deepEqual(G.PROTECTED, ['data/element-design.json', 'data/style.json', 'lib/prompt-spec.js', 'lib/look-spec.js'], '글 원본 넷');
  for (const f of G.PROTECTED) assert(fs.existsSync(path.join(ROOT, f)), f + ' 가 이 공방에 있다');
  git('init', '-q', '-b', 'main');
  const base = commit('claude', '처음', { 'data/element-design.json': lines(60), 'data/style.json': '{"a":1}\n', 'lib/prompt-spec.js': 'var A = 1;\n', 'lib/look-spec.js': 'var L = 1;\n', 'data/casual-own.json': '{}\n', 'data/img.json': '{}\n', 'tools/casual-plan.cjs': '// x\n' });

  /* 1. 한 번의 push — 여러 경우를 차례로 */
  const c1 = commit('gpt', 'Fix style text', { 'data/style.json': '{"a":2}\n' });                          // GPT → 되돌림
  const c2 = commit('claude', '표 고침', { 'lib/prompt-spec.js': 'var A = 2;\n' });                         // Claude → 그대로
  const c3 = commit('gpt2', 'Fix own-cut pose', { 'data/casual-own.json': '{"x":1}\n', 'data/img.json': '{"r":1}\n' });   // GPT 일상컷 · 등록 → 그대로
  const c4 = commit('gpt', 'Hand edit [allow-text]', { 'lib/look-spec.js': 'var L = 2;\n' });              // [allow-text] → 그대로
  const d0 = lines(60).split('\n'); d0[2] = 'gpt edit A'; const c5 = commit('gpt', 'Tweak design', { 'data/element-design.json': d0.join('\n') });   // GPT 설계표(뒤에 Claude 가 또 고침)
  const d1 = d0.slice(); d1[50] = 'claude edit'; const c6 = commit('claude', '설계 고침', { 'data/element-design.json': d1.join('\n') });
  const c7 = commit('gpt2', 'Mixed', { 'lib/prompt-spec.js': 'var A = 3;\n', 'tools/casual-plan.cjs': '// y\n' });   // GPT 섞인 커밋 → 글 원본만 되돌림
  const c8 = commit('bot', '자동 등록 [skip actions]', { 'data/element-design.json': d1.join('\n').replace('line 55', 'line 55 pick') });   // 봇 → 그대로

  const dry = G.guardRange(tmp, base, c8, { dry: true });
  assert.deepEqual(dry.map(d => d.sha), [c1, c5, c7], '되돌릴 커밋은 GPT 가 글 원본을 바꾼 셋(dry)');
  assert.equal(git('rev-parse', 'HEAD'), c8, 'dry 는 커밋하지 않는다');

  const done = G.guardRange(tmp, base, c8);
  assert.deepEqual(done.map(d => d.sha), [c1, c5, c7], '되돌린 커밋 셋');
  assert.equal(R('data/style.json'), '{"a":1}\n', 'GPT 의 style.json → 되돌림');
  assert.equal(R('lib/prompt-spec.js'), 'var A = 2;\n', 'GPT 의 prompt-spec.js → Claude 모습으로(c7 앞)');
  assert.equal(R('lib/look-spec.js'), 'var L = 2;\n', '[allow-text] → 그대로');
  assert.equal(R('data/casual-own.json'), '{"x":1}\n', 'GPT 의 일상컷 자료 → 그대로');
  assert.equal(R('data/img.json'), '{"r":1}\n', '그림 등록 → 그대로');
  assert.equal(R('tools/casual-plan.cjs'), '// y\n', '섞인 커밋의 일상컷 코드 → 그대로');
  const des = R('data/element-design.json').split('\n');
  assert(des[2] === 'line 2' && des[50] === 'claude edit' && des[55] === 'line 55 pick', 'GPT 몫만 거꾸로 — 뒤 Claude · 봇 몫은 남는다');
  assert.equal(done[1].how['data/element-design.json'], 'reverse-patch');
  const subj = subjects();
  assert.equal(subj.filter(s => s.startsWith('github-actions[bot]|가드: GPT 세션이 바꾼 글 원본을 되돌림 — ')).length, 3, '되돌림 커밋 셋 — 봇 이름');
  assert(subj.some(s => s === `github-actions[bot]|가드: GPT 세션이 바꾼 글 원본을 되돌림 — data/style.json (${c1.slice(0, 7)}) [skip actions]`), '메시지 꼴: ' + subj[0]);
  assert(subj.slice(0, 3).every(s => s.endsWith('[skip actions]')), '[skip actions] 로 끝난다');

  /* 2. 다시 돌려도(가드 자신의 커밋 · 봇) 되돌릴 것이 없다 — 돌지 않는다 */
  const head = git('rev-parse', 'HEAD');
  assert.equal(G.guardRange(tmp, c8, head).length, 0, '가드 커밋은 건너뛴다');

  /* 3. GPT 커밋 둘이 같은 파일 → 맨 앞 모습 */
  const g1 = commit('gpt', 'a', { 'data/style.json': '{"a":5}\n' }), g2 = commit('gpt', 'b', { 'data/style.json': '{"a":6}\n' });
  assert.equal(G.guardRange(tmp, head, g2).length, 2);
  assert.equal(R('data/style.json'), '{"a":1}\n', 'GPT 둘 → 그 앞 모습');
  assert.equal(git('status', '--porcelain'), '', '작업 트리가 깨끗하다');

  /* 4. 로컬 검사(GPT 세션이 push 전에) — 글 원본을 고치면 1, 일상컷만이면 0 */
  const cli = (...a) => spawnSync(process.execPath, [path.join(ROOT, 'tools/guard-check.cjs'), ...a], { cwd: tmp, encoding: 'utf8' });
  W('data/casual-own.json', '{"y":2}\n');
  assert.equal(cli('HEAD').status, 0, '일상컷만 바꾸면 0');
  W('lib/prompt-spec.js', 'var A = 9;\n');
  const r = cli('HEAD');
  assert(r.status === 1 && r.stdout.includes('lib/prompt-spec.js') && !r.stdout.includes('casual-own'), '글 원본을 바꾸면 그 파일 · 1\n' + r.stdout);
  assert.equal(cli('HEAD~1').status, 1, '<base> 를 받는다');

  /* 5. 워크플로 꼴 — push · main · 스크립트 · 봇 커밋 push · 이슈 없음 */
  const wf = fs.readFileSync(path.join(ROOT, '.github/workflows/guard.yml'), 'utf8');
  assert(/on:\s*\n\s+push:\s*\n\s+branches:\s*\[main\]/.test(wf), 'push to main');
  assert(wf.includes('node tools/guard-check.cjs --revert') && wf.includes('github.event.before') && wf.includes('fetch-depth: 0') && wf.includes('contents: write'), '가드 단계');
  assert(wf.includes("github.actor != 'github-actions[bot]'"), '봇이 깨운 일은 건너뛴다');
  assert(!/issues:\s*write|gh issue|create-issue/.test(wf), '이슈는 열지 않는다');
  console.log('guard: PASS — 되돌림 ' + done.length + '(style.json · design reverse-patch · 섞인 커밋) · Claude · 일상컷 · [allow-text] · 봇 그대로 · 로컬 검사');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
