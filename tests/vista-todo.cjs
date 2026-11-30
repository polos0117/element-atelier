/* 전경은 옛 판 그대로(2026-11-30 사용자 「전경은 옛 판 그대로 둬」) — 다음 할 일을 고르는 곳이 새 판 전경을 빈 자리로 내지 않는다.
   판 줄(기본 화풍 → edition.of)의 어느 판에든 전경이 있으면 찬 자리 · 빈 자리는 새 판 파일 이름으로 · 찬 자리 지시문은 멈춤(--force 면 그대로) · 세계컷 빈 자리(image-claim)는 전경을 안 센다.
   Run: node tests/vista-todo.cjs */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const V = require('../tools/vista-prompt.cjs'), IC = require('../tools/image-claim.cjs');
const S = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/style.json'), 'utf8')), D = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/element-design.json'), 'utf8'));
const def = S['default'], old = (S.styles[def].edition || {}).of;
assert(old && V.editions(S, def)[0] === def && V.editions(S, def).includes(old), '판 줄 — 새 판 → 옛 판 ' + V.editions(S, def));
const vista = (st, w) => ({ byStyle: { [st]: { byForm: { [w]: { vista: 'x_' + w + '_' + st + '_vista.webp' } } } } });
const img = { fe: vista(old, 'fantasy'), h: vista(def, 'mecha'), o: vista('game_keyart', 'fantasy') };
assert.equal(V.vistaHas(img, S, 'fe', 'fantasy'), old, '옛 판 전경 = 찬 자리');
assert.equal(V.vistaHas(img, S, 'h', 'mecha'), def, '새 판 전경 = 찬 자리');
assert.equal(V.vistaHas(img, S, 'o', 'fantasy'), null, '판 줄 밖 화풍 전경은 세지 않는다');
const todo = V.vistaTodo(D, S, img), has = (n, w) => todo.some(x => x.nation === n && x.world === w);
assert(!has('fe', 'fantasy') && !has('h', 'mecha') && has('fe', 'steampunk') && has('o', 'fantasy'), '빈 자리 목록');
assert(todo.every(x => x.file === x.nation + '_' + x.world + '_' + def + '_vista.webp'), '빈 자리는 새 판 파일 이름');
/* 진짜 등록부 — 철 세 세계는 옛 판에 있다 → 빈 자리 아님 · 지시문은 멈춤(종료 3) · --force 면 그대로 */
const real = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/img.json'), 'utf8')).img || {};
const feOld = ['fantasy', 'steampunk', 'mecha'].filter(w => V.vistaHas(real, S, 'fe', w));
assert(feOld.length && !V.vistaTodo(D, S, real).some(x => x.nation === 'fe' && feOld.includes(x.world)), '철 전경은 옛 판에 있어 빈 자리가 아니다');
const err = console.error, log = console.log; let said = ''; console.error = m => { said += m; }; console.log = () => {};
try {
  assert.equal(V.main(['fe', feOld[0]]), 3, '찬 자리 지시문은 멈춘다'); assert(/옛 판 그대로/.test(said));
  assert.equal(V.main(['fe', feOld[0], '--force']), 0, '--force 면 그대로');
} finally { console.error = err; console.log = log; }
/* 세계컷 빈 자리(image-claim) — 전경은 늘 안 센다 */
for (const k of IC.order().slice(0, 20).map(x => x.key)) assert(!IC.missing(k).some(f => /_vista\.webp$/.test(f)), k + ' 빈 자리에 전경');
console.log('PASS 전경 빈 자리: 판 줄 ' + V.editions(S, def).join(' → ') + ' · 옛 판 = 찬 자리 · 빈 자리 ' + V.vistaTodo(D, S, real).length + ' (새 판 이름) · 찬 자리 지시문 멈춤 · 세계컷 빈 자리에 전경 없음');
