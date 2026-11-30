#!/usr/bin/env node
/* GPT 막기(2026-11-30 — 사용자 「gpt는 저번에 텍스트 잘못고쳐서 사고친 이력이 있거든」 → 「추천대로 1, 2랑 GPT 막기 먼저 만들어줘」).
   지시문 글 원본(설계표 · 화풍 판 · 지시문 표 · 외형 낱말 — PROTECTED)은 Claude 세션만 고친다. GPT 세션은 사용자 이름(polos0117)으로 커밋하니
   커밋한 사람이 Claude(noreply@anthropic.com) · github-actions[bot] 이 아니면 그 커밋이 바꾼 PROTECTED 파일을 그 커밋 앞 모습으로 되돌린다(.github/workflows/guard.yml).
   일상컷 코드 · 자료(data/casual-*.json · tools/casual-*.cjs · data/casual-own.json) · 그림 등록(data/img.json · data/casual-index.json)은 막지 않는다.
   사용자가 손으로 고칠 때는 커밋 메시지에 [allow-text] 를 넣으면 지나간다.

   node tools/guard-check.cjs [<base>]
     작업 트리(커밋 안 한 것 포함)가 <base>(기본 origin/main, 없으면 HEAD) 와 견줘 바꾼 PROTECTED 파일을 적는다 — 있으면 1. GPT 세션은 push 전에 돌린다.
   node tools/guard-check.cjs --revert <before> <after> [--dry]
     워크플로 몫 — before..after 의 커밋을 차례로 보고, 되돌릴 것을 github-actions[bot] 이름으로 커밋한다(push 는 워크플로가). 되돌린 커밋 수를 적는다. */
'use strict';
const { execFileSync } = require('node:child_process');

const PROTECTED = [
  'data/element-design.json',   // 설계표 — 나라 · 가문 · 주민의 성질 · 세계 글 · 외형 look(1안 · 2안) · 구조판 손글 칸
  'data/style.json',            // 화풍 판 — 세계 그림 text · 일상컷 casual · 얼굴 낱말 face · 구조판 1절
  'lib/prompt-spec.js',         // 지시문 표 — WORLD_SHORT · SECTIONS · *_SILHOUETTES · OUTFIT_DETAILS · STRUCT · WORLD_FREE(GPT 주문) · FACE_DESIGN · core:vN 블록
  'lib/look-spec.js'            // 외형 낱말 VOCAB_EN · core:vN 블록(tools/port-look-spec.cjs 가 쓴다)
];
const KEEP = [/^Claude <noreply@anthropic\.com>$/, /^github-actions\[bot\] <41898282\+github-actions\[bot\]@users\.noreply\.github\.com>$/];
const ALLOW = '[allow-text]';
const BOT = ['-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com'];

const git = (cwd, args, opt) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], ...(opt || {}) });
const tryGit = (cwd, args, opt) => { try { return git(cwd, args, opt); } catch (e) { return null; } };
const isProtected = f => PROTECTED.includes(f);

/* 작업 트리가 base 와 견줘 바꾼 PROTECTED 파일 */
function changedVs(cwd, base) {
  const out = git(cwd, ['diff', '--name-only', base, '--', ...PROTECTED]);
  return out.split('\n').filter(Boolean);
}

/* 커밋 하나 — 누가 · 메시지 · 부모 · 바꾼 PROTECTED 파일 */
function commitInfo(cwd, sha) {
  const [who, parents, ...msg] = git(cwd, ['show', '-s', '--format=%an <%ae>%n%P%n%B', sha]).split('\n');
  const parent = (parents || '').split(' ').filter(Boolean)[0] || null;
  const files = parent ? git(cwd, ['diff', '--name-only', parent, sha]).split('\n').filter(Boolean) : [];
  return { sha, who, parent, msg: msg.join('\n'), files, prot: files.filter(isProtected) };
}
const kept = c => KEEP.some(re => re.test(c.who)) || c.msg.includes(ALLOW);

/* before..after 의 커밋을 차례로 — 되돌릴 커밋마다 github-actions 커밋 하나. 돌려준 값: [{ sha, files, how }] */
function guardRange(cwd, before, after, opt) {
  opt = opt || {};
  const zero = !before || /^0+$/.test(before) || tryGit(cwd, ['cat-file', '-e', before + '^{commit}']) === null;   /* 새 가지 · 못 받은 before 면 after 하나만(옛 역사를 통째로 되돌리지 않게) */
  const list = git(cwd, ['rev-list', '--reverse', '--topo-order', ...(zero ? ['-1', after] : [before + '..' + after])]).split('\n').filter(Boolean);
  const infos = list.map(s => commitInfo(cwd, s)), done = [];
  /* 새 커밋부터 거꾸로 — GPT 커밋 둘이 같은 파일을 고쳤어도 끝에 맨 앞 모습이 남는다 */
  infos.map((c, i) => [c, i]).reverse().forEach(([c, i]) => {
    if (kept(c) || !c.prot.length || !c.parent) return;
    const later = new Set(infos.slice(i + 1).filter(kept).flatMap(x => x.prot));   /* 뒤에 남는(Claude · 봇 · [allow-text]) 커밋이 또 고친 파일 */
    const files = [], how = {};
    for (const f of c.prot) {
      if (opt.dry) { files.push(f); how[f] = later.has(f) ? 'reverse-patch' : 'checkout'; continue; }
      if (!later.has(f)) {
        if (tryGit(cwd, ['cat-file', '-e', c.parent + ':' + f]) !== null) git(cwd, ['checkout', c.parent, '--', f]); else git(cwd, ['rm', '-q', '--', f]);
        files.push(f); how[f] = 'checkout';
      } else {
        /* 뒤 커밋이 같은 파일을 또 고쳤으면 그 커밋 몫은 두고 이 커밋 몫만 거꾸로 */
        const patch = git(cwd, ['diff', '--binary', c.parent, c.sha, '--', f]);
        if (tryGit(cwd, ['apply', '-R', '--3way', '--index'], { input: patch }) !== null) { files.push(f); how[f] = 'reverse-patch'; }
        else { tryGit(cwd, ['checkout', 'HEAD', '--', f]); console.log(`::warning::가드: ${c.sha.slice(0, 7)} 의 ${f} 는 뒤 커밋과 엉켜 못 되돌렸다 — Claude 세션에 맡긴다`); }
      }
    }
    if (!files.length) return;
    if (!opt.dry) {   /* checkout <커밋> -- · rm · apply --index 가 이미 올려 두었다 */
      if (tryGit(cwd, ['diff', '--cached', '--quiet']) !== null) return;   /* 되돌릴 것이 없다(이미 같은 모습) */
      git(cwd, [...BOT, 'commit', '-q', '-m', `가드: GPT 세션이 바꾼 글 원본을 되돌림 — ${files.join(' · ')} (${c.sha.slice(0, 7)}) [skip actions]`]);
    }
    done.unshift({ sha: c.sha, who: c.who, files, how });
  });
  return done;
}

function main(argv) {
  const cwd = process.cwd();
  if (argv[0] === '--revert') {
    const [before, after] = argv.slice(1).filter(a => !a.startsWith('--'));
    if (!after) { console.error('쓰는 법: node tools/guard-check.cjs --revert <before> <after> [--dry]'); return 2; }
    const done = guardRange(cwd, before, after, { dry: argv.includes('--dry') });
    for (const d of done) console.log(`되돌림 ${d.sha.slice(0, 7)} (${d.who}) — ${d.files.map(f => f + '(' + d.how[f] + ')').join(' · ')}`);
    console.log(`가드 — 되돌린 커밋 ${done.length}`);
    return 0;
  }
  const base = argv[0] || (tryGit(cwd, ['rev-parse', '--verify', '-q', 'origin/main']) ? 'origin/main' : 'HEAD');
  const files = changedVs(cwd, base);
  if (!files.length) { console.log(`가드 — ${base} 와 견줘 바꾼 글 원본 없음`); return 0; }
  console.log(`가드 — ${base} 와 견줘 바꾼 글 원본(GPT 세션은 손대지 않는다 · 올리면 워크플로가 되돌린다):`);
  for (const f of files) console.log('  ' + f);
  console.log('글을 고쳐야 하면 사용자에게 Claude 세션에 맡겨 달라고 한다. 되돌리기: git checkout ' + base + ' -- ' + files.join(' '));
  return 1;
}
module.exports = { PROTECTED, ALLOW, KEEP, changedVs, commitInfo, guardRange };
if (require.main === module) { try { process.exit(main(process.argv.slice(2))); } catch (e) { console.error(e.stderr || e.message); process.exit(1); } }
