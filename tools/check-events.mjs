#!/usr/bin/env node
// 事件檢查工具：node tools/check-events.mjs [事件檔路徑]
// 不需要安裝任何套件（Node.js 18 以上）。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const at = p => fileURLToPath(new URL(p, import.meta.url));
const eventsPath = process.argv[2] || at('../data/events.js');
const source = readFileSync(eventsPath, 'utf8');

const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(readFileSync(at('../js/game.js'), 'utf8'), ctx);

try {
  new vm.Script(source, { filename: 'events.js' }).runInContext(ctx);
} catch (e) {
  // 語法錯誤：找出錯在第幾行、最靠近哪個事件
  const line = Number((String(e.stack).match(/events\.js:(\d+)/) || [])[1]) || 0;
  const ids = [...source.split('\n').slice(0, line).join('\n').matchAll(/\bid\s*:\s*['"]([^'"]+)['"]/g)];
  console.error(`✗ events.js 第 ${line} 行有語法錯誤：${e.message}`);
  if (ids.length) console.error(`  最接近的事件是「${ids[ids.length - 1][1]}」，請檢查它和前一個事件有沒有少逗號、引號或括號。`);
  process.exit(1);
}
vm.runInContext(readFileSync(at('../data/endings.js'), 'utf8'), ctx);

const { checkEvents, ENGINE_FLAGS, STAGES } = ctx.LifeGame;
const list = ctx.GAME_EVENTS;
const { good, errors } = checkEvents(list);
const problems = errors.map(e => ({ id: e.id, messages: [...e.messages] }));
const warn = [];
const add = (id, m) => { const p = problems.find(x => x.id === id); if (p) { if (!p.messages.includes(m)) p.messages.push(m); } else problems.push({ id, messages: [m] }); };

// 收集所有會被新增的標記，再檢查條件裡用到的標記是否存在
const known = new Set(ENGINE_FLAGS);
const outcomes = ev => (ev.choices || []).flatMap(c => [c, ...(c.probability || [])]).flatMap(o => [o, ...(o.delayedEffects || [])]);
for (const ev of good) for (const o of outcomes(ev)) for (const f of o.flagsAdd || []) known.add(f);
const flagsIn = c => (c ? [...(c.flagsAll || []), ...(c.flagsAny || []), ...(c.flagsNone || [])] : []);
for (const ev of good) {
  const used = new Set([
    ...flagsIn(ev.conditions),
    ...ev.choices.flatMap(c => flagsIn(c.requires)),
    ...outcomes(ev).flatMap(o => [...flagsIn(o.conditions), ...(o.flagsRemove || []), ...(o.adjust || []).flatMap(a => flagsIn(a.conditions))])
  ]);
  for (const f of used) if (!known.has(f)) add(ev.id, `用到不存在的標記「${f}」（沒有任何事件會新增它，可能打錯字）`);
  for (const o of outcomes(ev)) for (const f of o.flagsAdd || []) if (f.startsWith('job_') && !ctx.GAME_JOBS[f]) add(ev.id, `職業「${f}」不在 GAME_JOBS 裡`);
  if (ev.milestone !== 'final') ev.choices.forEach((c, i) => { // 每個選項都要有取捨
    const cost = o => Object.values(o.effects || {}).some(v => v < 0) || o.money < 0 || o.loan || o.relief || o.transfer || Object.entries(o.accounts || {}).some(([k, v]) => (k === 'debt' ? v > 0 : v < 0));
    if (![c, ...(c.probability || []), ...(c.delayedEffects || [])].some(cost)) warn.push(`${ev.id} 選項${i + 1}「${c.text}」只有好處、沒有代價`);
  });
  if (ev.text.length > 90) warn.push(`${ev.id} 的內容有 ${ev.text.length} 個字，學生可能讀太久`);
  if (ev.choices.some(c => c.requires && !c.lockedText)) warn.push(`${ev.id} 有選項用了 requires 但沒有 lockedText`);
}
for (const en of ctx.GAME_ENDINGS) for (const f of [...flagsIn(en.conditions), ...Object.keys(en.bonus || {})]) if (!known.has(f)) add('結局 ' + en.id, `用到不存在的標記「${f}」`);

const linked = good.filter(ev => Object.keys(ev.conditions).length || outcomes(ev).some(o => (o.delayedEffects || []).length) || ev.choices.some(c => c.requires));
console.log(`事件 ${list ? list.length : 0} 個（可用 ${good.length}）；其中使用條件、標記或延後影響的有 ${linked.length} 個；結局 ${ctx.GAME_ENDINGS.length} 種`);
console.log('各階段可出現的事件數：' + STAGES.map(s => `${s.name} ${good.filter(e => e.ageMin <= s.to && e.ageMax >= s.from).length}`).join('、'));
for (const w of warn) console.log('⚠ ' + w);
if (problems.length) {
  for (const p of problems) { console.error(`✗ ${p.id}`); for (const m of p.messages) console.error('    ' + m); }
  console.error(`\n共有 ${problems.length} 個項目需要修正。`);
  process.exit(1);
}
console.log('✓ 全部通過檢查');
