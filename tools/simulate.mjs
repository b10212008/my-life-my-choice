#!/usr/bin/env node
// 模擬大量人生：node tools/simulate.mjs [每種組合的次數，預設 40]
// 檢查：會不會卡住、題數對不對、每個階段都有走到、金錢與數值是否合理、結局分布、種子是否可重現。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const at = p => fileURLToPath(new URL(p, import.meta.url));
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['../js/game.js', '../data/events.js', '../data/endings.js']) vm.runInContext(readFileSync(at(f), 'utf8'), ctx);
const { createEngine, CARDS, LENGTHS, STAGES, STAT_KEYS, roll } = ctx.LifeGame;
const eng = createEngine({ events: ctx.GAME_EVENTS, jobs: ctx.GAME_JOBS, flags: ctx.GAME_FLAGS, endings: ctx.GAME_ENDINGS, version: ctx.GAME_EVENTS_VERSION });
const N = Number(process.argv[2]) || 40;

// 不同玩法：給每個選項打分數，選最高的
const sum = (c, w) => Object.entries(w).reduce((a, [k, v]) => a + (k === 'money' ? c.money : c.effects[k] || 0) * v, 0);
const wants = (c, list) => (list.some(f => (c.flagsAdd || []).includes(f)) ? 30 : 0);
const STYLES = {
  隨意選: () => 0,
  認真讀書: c => sum(c, { skill: 2 }) + wants(c, ['track_high', 'study_uni', 'major_stem', 'job_engineer']),
  享受當下: c => sum(c, { happy: 2, finance: -1, money: -0.2 }) + wants(c, ['credit_debt']),
  重視健康: c => sum(c, { health: 2 }),
  重視人際家庭: c => sum(c, { social: 2 }) + wants(c, ['partner', 'child', 'family_time']),
  精打細算: c => sum(c, { finance: 2, money: 0.3 }) + wants(c, ['saving_habit', 'invest_index', 'insurance']),
  技職職人: c => sum(c, { skill: 1, happy: 1 }) + wants(c, ['track_voc', 'study_train', 'study_tech', 'major_craft', 'cert', 'job_electrician', 'job_chef']),
  創業: c => sum(c, { finance: 1 }) + wants(c, ['major_biz', 'job_shop', 'founder_win', 'leader']),
  藝術: c => sum(c, { happy: 1 }) + wants(c, ['art_practice', 'art_show', 'major_art', 'job_musician', 'job_designer']),
  不顧健康: c => sum(c, { health: -2 }),
  均衡: c => sum(c, { health: 1, skill: 1, social: 1, happy: 1, finance: 1 })
};
const ids = k => CARDS[k].map(c => c.id);
const pickOne = (a, r) => a[Math.floor(r * a.length)];
const pct = (arr, p) => [...arr].sort((a, b) => a - b)[Math.min(arr.length - 1, Math.floor(arr.length * p))];
const count = {}, bad = [], rows = [], usedEvents = new Set(), usedChoices = new Set();

for (const length of Object.keys(LENGTHS)) for (const [style, score] of Object.entries(STYLES)) for (let n = 0; n < N; n++) {
  const seed = `sim-${length}-${style}-${n}`, r = t => roll(seed + t);
  let S = eng.newGame({ seed, length, cards: { region: pickOne(ids('region'), r('r')), family: pickOne(ids('family'), r('f')), talent: pickOne(ids('talent'), r('t')) } });
  let guard = 0, low = 99, minMoney = 0, jobs = new Set();
  while (S.phase !== 'end' && guard++ < 300) {
    const ev = eng.byId.get(S.cur.id);
    const open = ev.choices.map((c, i) => i).filter(i => eng.isOpen(S, ev, i));
    if (!open.length) { bad.push(seed + ' 沒有可選的選項 ' + ev.id); break; }
    const best = open.map(i => ({ i, s: score(ev.choices[i]) + r(`c${S.i}-${i}`) * 2 })).sort((a, b) => b.s - a.s)[0].i;
    usedEvents.add(ev.id); usedChoices.add(ev.id + '#' + best);
    if (!eng.choose(S, best)) { bad.push(seed + ' 選擇失敗'); break; }
    if (eng.choose(S, best)) bad.push(seed + ' 同一題可以選兩次');
    low = Math.min(low, S.stats.health); minMoney = Math.min(minMoney, S.money);
    for (const f in S.flags) if (f.startsWith('job_')) jobs.add(f);
    if (guard % 9 === 0) S = eng.restore(JSON.stringify(S)); // 模擬中途離開再回來
    eng.next(S);
  }
  if (S.phase !== 'end') { bad.push(seed + ' 沒有走到結局'); continue; }
  if (S.history.length !== LENGTHS[length].total) bad.push(`${seed} 題數 ${S.history.length}`);
  if (new Set(S.history.map(h => h.stage)).size !== STAGES.length) bad.push(seed + ' 有人生階段沒有題目');
  if (!Number.isFinite(S.money) || STAT_KEYS.some(k => !(S.stats[k] >= 0 && S.stats[k] <= 100))) bad.push(seed + ' 數值錯誤');
  if (!S.result.ending || S.result.turning.length < 3) bad.push(seed + ' 沒有結局或轉折點');
  count[S.result.ending] = (count[S.result.ending] || 0) + 1;
  rows.push({ length, style, money: S.money, minMoney, low, stats: S.stats, avg: S.work.years ? S.work.earned / S.work.years : 0, ending: S.result.ending, all90: STAT_KEYS.every(k => S.stats[k] >= 90), jobs });
}

console.log(`模擬 ${rows.length} 個人生（3 種長度 × ${Object.keys(STYLES).length} 種玩法 × ${N} 次）`);
const line = (name, a) => console.log(`  ${name.padEnd(8, '　')} 最低 ${Math.round(pct(a, 0))}｜10% ${Math.round(pct(a, .1))}｜中位 ${Math.round(pct(a, .5))}｜90% ${Math.round(pct(a, .9))}｜最高 ${Math.round(pct(a, 1))}`);
console.log('最後金錢（萬元）'); line('全部', rows.map(r => r.money));
for (const s of Object.keys(STYLES)) line(s, rows.filter(r => r.style === s).map(r => r.money));
const lowPay = rows.filter(r => r.avg && r.avg < 50); if (lowPay.length) line('低薪者', lowPay.map(r => r.money));
console.log('最後狀態'); for (const k of STAT_KEYS) line(ctx.LifeGame.statName(k), rows.map(r => r.stats[k]));
console.log(`曾經負債 ${rows.filter(r => r.minMoney < -0.5).length} 人；最後仍負債 ${rows.filter(r => r.money < -0.5).length} 人；健康曾低於 30 的 ${rows.filter(r => r.low < 30).length} 人；五項全部 90 以上 ${rows.filter(r => r.all90).length} 人`);
console.log('結局分布'); for (const e of eng.endings) console.log(`  ${e.name.padEnd(8, '　')} ${count[e.id] || 0}（${((count[e.id] || 0) / rows.length * 100).toFixed(1)}%）`);
const total = eng.events.reduce((a, e) => a + e.choices.length, 0);
console.log(`出現過的事件 ${usedEvents.size}/${eng.events.length}；選過的選項 ${usedChoices.size}/${total}`);
const miss = eng.events.filter(e => !usedEvents.has(e.id)).map(e => e.id); if (miss.length) console.log('  沒出現：' + miss.join(', '));

// 種子測試：相同種子的共同題完全相同；做相同選擇時整條人生完全相同；不同種子不同
const cards = { region: 'region_south', family: 'family_mid', talent: 'talent_art' };
const play = (seed, f, c = cards) => { const S = eng.newGame({ seed, length: 'standard', cards: c }); while (S.phase !== 'end') { const ev = eng.byId.get(S.cur.id); const o = ev.choices.map((_, i) => i).filter(i => eng.isOpen(S, ev, i)); eng.choose(S, o[f % o.length]); eng.next(S); } return S; };
const order = S => S.history.map(h => h.id);
const a = play('601', 0), b = play('601', 0), c = play('602', 0), d = play('601', 1, { region: 'region_north', family: 'family_low', talent: 'talent_tech' });
const same = (x, y) => order(x).filter(id => order(y).includes(id)).length;
if (order(a).join() !== order(b).join() || a.money !== b.money) bad.push('相同種子、相同選擇的結果不同');
if (order(a).join() === order(c).join()) bad.push('不同種子的題目相同');
const shared = S => S.slots.filter(s => s.kind === 'shared').map(s => s.id).join();
if (shared(a) !== shared(d)) bad.push('相同種子的共同題不同');
console.log(`種子測試：同種子同選擇 ${same(a, b)}/55 題相同；同種子但不同起始卡與選擇 ${same(a, d)}/55 題相同；不同種子 ${same(a, c)}/55 題相同`);
if (bad.length) { console.error(`✗ 發現 ${bad.length} 個問題`); console.error([...new Set(bad)].slice(0, 20).join('\n')); process.exit(1); }
console.log('✓ 模擬全部通過');
