/* 기질 쌍 표(data/temper-cast.json, 2026-12-03 — tools/temper-cast.py 가 쓴다) —
   어휘(base 열둘 · second 열다섯 + 제 base 아닌 base) · base ≠ second · 출처 · 계획기 카드 다(근본 118 + 가문주 · 주민) · 열쇠 차례 */
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const BASE = ['shy', 'bold', 'calm', 'cheerful', 'haughty', 'gentle', 'mischievous', 'curious', 'drowsy', 'fiery', 'aloof', 'earnest'];
const SECOND = ['glutton', 'elegant', 'defiant', 'sulky', 'nimble', 'wary', 'bravado', 'frugal', 'charming', 'tenacious', 'clumsy', 'tidy', 'collector', 'timid', 'caring'];

const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['lib/prompt-spec.js', 'lib/look-spec.js', 'lib/prompt-element.js']) vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
const P = ctx.window.AtelierPrompt, D = JSON.parse(fs.readFileSync('data/element-design.json', 'utf8'));
const text = fs.readFileSync('data/temper-cast.json', 'utf8'), T = JSON.parse(text);

const cards = [...P.cards(D)], keys = Object.keys(T);   /* vm 쪽 배열을 이쪽 배열로 — deepEqual 은 원형까지 본다 */
assert.deepEqual(keys.slice().sort(), cards.slice().sort(), '카드와 표가 다르다');
assert.equal(cards.filter(k => !k.includes('-')).length, 118, '근본 118');
assert.deepEqual(keys, keys.slice().sort(), '열쇠는 사전 차례');
for (const [k, v] of Object.entries(T)) {
  assert.deepEqual(Object.keys(v).sort(), ['base', 'second', 'src'], k + ': 칸은 base · second · src');
  assert(BASE.includes(v.base), k + ': 없는 base ' + v.base);
  assert(SECOND.includes(v.second) || BASE.includes(v.second), k + ': 없는 second ' + v.second);
  assert.notEqual(v.base, v.second, k + ': base 와 second 가 같다');
  assert(typeof v.src === 'string' && v.src.trim().length >= 4, k + ': 출처가 비었다');
}
console.log('PASS 기질 쌍: 카드 ' + keys.length + ' · 어휘 · base ≠ second · 출처 · 차례');
