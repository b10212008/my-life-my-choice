#!/usr/bin/env node
// 模擬大量人生：node tools/simulate.mjs [每種組合的次數，預設 40]
// 檢查：會不會卡住、題數對不對、每個階段都有走到、金錢與數值是否合理、結局分布、種子是否可重現。
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const at = p => fileURLToPath(new URL(p, import.meta.url));
const ctx = {}; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['../js/game.js', '../data/events.js', '../data/endings.js']) vm.runInContext(readFileSync(at(f), 'utf8'), ctx);
const { createEngine, CARDS, LENGTHS, STAGES, STAT_KEYS, FOCUS_STAGE, STATES, SIMILAR, GENDERS, SERVICE_KEYS, assets, netWorth, readResultCode, makeClassCode, readClassCode, roll } = ctx.LifeGame;
const eng = createEngine({ events: ctx.GAME_EVENTS, jobs: ctx.GAME_JOBS, flags: ctx.GAME_FLAGS, endings: ctx.GAME_ENDINGS, version: ctx.GAME_EVENTS_VERSION });
const N = Number(process.argv[2]) || 40;

// 不同玩法：給每個選項打分數，選最高的
const sum = (c, w) => Object.entries(w).reduce((a, [k, v]) => a + (k === 'money' ? c.money : c.effects[k] || 0) * v, 0);
// 每種玩法偏好的生活重心，沒列出的就隨機
const FOCUS_PICK = { 認真讀書: ['study'], 享受當下: ['hobby', 'rest'], 重視健康: ['health'], 重視人際家庭: ['people'], 精打細算: ['money', 'study'], 創業: ['money'], 藝術: ['hobby'], 不顧健康: ['money', 'hobby'], 只顧賺錢: ['money'] };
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
  只顧賺錢: c => sum(c, { money: 1, finance: 1, health: -1, social: -2, happy: -1 }) + wants(c, ['major_stem', 'job_engineer', 'leader', 'invest_index', 'saving_habit', 'single_happy']),
  不顧健康: c => sum(c, { health: -2 }),
  均衡: c => sum(c, { health: 1, skill: 1, social: 1, happy: 1, finance: 1 })
};
const ids = k => CARDS[k].map(c => c.id);
const pickOne = (a, r) => a[Math.floor(r * a.length)];
const pct = (arr, p) => [...arr].sort((a, b) => a - b)[Math.min(arr.length - 1, Math.floor(arr.length * p))];
const chars = {}, families = {}, stateCount = {}, screens = {};
const count = {}, bad = [], rows = [], usedEvents = new Set(), usedChoices = new Set();

for (const length of Object.keys(LENGTHS)) for (const [style, score] of Object.entries(STYLES)) for (let n = 0; n < N; n++) {
  const seed = `sim-${length}-${style}-${n}`, r = t => roll(seed + t);
  let S = eng.newGame({ seed, length, cards: { region: pickOne(ids('region'), r('r')), family: pickOne(ids('family'), r('f')), talent: pickOne(ids('talent'), r('t')), gender: r('g') < 0.5 ? 'gender_m' : 'gender_f' } });
  let guard = 0, low = 99, minMoney = 0, read = 0, pages = 1, states = new Set(), similarHits = 0;
  while (S.phase !== 'end' && guard++ < 300) {
    if (S.phase === 'focus') { // 階段開始：選生活重心
      if (S.age > Math.max(1, STAGES[S.cur.stage].from)) bad.push(`${seed} 第 ${S.cur.stage + 1} 階段的重心太晚出現（${S.age} 歲）`);
      const keys = Object.keys(FOCUS_STAGE[S.cur.stage]), like = (FOCUS_PICK[style] || []).filter(k => keys.includes(k));
      pages++; read += 90;
      if (!eng.setFocus(S, pickOne(like.length ? like : keys, r('focus' + S.cur.stage)))) { bad.push(seed + ' 重心無法選擇'); break; }
      continue;
    }
    const ev = eng.byId.get(S.cur.id);
    if (!S.focus || S.age < STAGES[S.focus.stage].from || S.age > STAGES[S.focus.stage].to) bad.push(`${seed} ${S.age} 歲的題目沒有對應的生活重心`);
    const last = S.history.length ? eng.byId.get(S.history[S.history.length - 1].id) : null;
    if (last && !ev.follow && ctx.LifeGame.similarity(last, ev) > SIMILAR) similarHits++;
    for (const h of S.history) if (h.id === ev.id && S.age - h.age < (ev.gap || 8)) bad.push(`${seed} ${ev.id} 太快重複`);
    read += ev.title.length + ev.text.length + ev.choices.reduce((a, c) => a + c.text.length, 0); pages += 2;
    const open = ev.choices.map((c, i) => i).filter(i => eng.isOpen(S, ev, i));
    if (!open.length) { bad.push(seed + ' 沒有可選的選項 ' + ev.id); break; }
    const best = open.map(i => ({ i, s: score(ev.choices[i]) + r(`c${S.i}-${i}`) * 2 })).sort((a, b) => b.s - a.s)[0].i;
    usedEvents.add(ev.id); usedChoices.add(ev.id + '#' + best);
    if (!eng.choose(S, best)) { bad.push(seed + ' 選擇失敗'); break; }
    if (eng.choose(S, best)) bad.push(seed + ' 同一題可以選兩次');
    read += S.cur.outcome.result.length;
    low = Math.min(low, S.stats.health); minMoney = Math.min(minMoney, assets(S));
    for (const f in STATES) if (f in S.flags) states.add(f);
    if (Object.values(S.acc).some(v => !(v > -0.01))) bad.push(`${seed} 帳戶出現負數 ${JSON.stringify(S.acc)}`);
    if (guard % 9 === 0) S = eng.restore(JSON.stringify(S)); // 模擬中途離開再回來
    eng.next(S);
  }
  if (S.phase !== 'end') { bad.push(seed + ' 沒有走到結局'); continue; }
  for (const L of S.ledgers) { // 帳要對得起來：開始＋每一項收支＝結束
    const total = ['income', 'living', 'home', 'family', 'cover', 'medical', 'loan', 'interest', 'invest', 'study', 'aid', 'event', 'gift', 'support', 'smoke', 'drink', 'bet', 'kidedu'].reduce((a, k) => a + L[k], L.start);
    if (Math.abs(total - L.end) > 1) bad.push(`${seed} 第 ${L.stage + 1} 階段收支對不上：${total.toFixed(1)} / ${L.end}`);
  }
  for (const L of S.ledgers) { // 家裡的帳與學雜費也要對得起來
    if (Math.abs(L.fam_start + L.fam_in - L.fam_after - L.fam_school - L.fam_gift - L.fam_support - L.fam_end) > 0.5) bad.push(`${seed} 第 ${L.stage + 1} 階段家裡的教育儲蓄對不上`);
    if (Math.abs(L.tui_fam + L.tui_loan + L.tui_self - L.tui_sum) > 0.5) bad.push(`${seed} 第 ${L.stage + 1} 階段學雜費對不上`);
  }
  const male = 'gender_m' in S.flags, duty = S.history.filter(h => SERVICE_KEYS.includes(eng.byId.get(h.id).milestone)), work1 = S.history.find(h => eng.byId.get(h.id).milestone === 'first_job');
  if (male !== ('served' in S.flags) || (male ? duty.length < 2 : duty.length)) bad.push(`${seed} 兵役不正確（${male ? '男' : '女'}，${duty.length} 題）`);
  if (male && duty.some(h => h.age !== S.service.age)) bad.push(seed + ' 兵役題目不在服役那一年');
  if (male && work1 && 'edu_university' in S.flags && work1.age !== S.service.age + 1) bad.push(`${seed} 退伍後才開始工作的年齡不對（${work1.age}）`);
  if (S.history.some(h => (h.id === 'event_168' && h.age !== 65))) bad.push(seed + ' 退休題不在 65 歲');
  if ('job_retired' in S.flags && S.flags.job_retired < 65) bad.push(seed + ' 65 歲以前就退休');
  if (S.loans.some(l => l.study)) bad.push(seed + ' 學貸到最後還沒還完');
  const code = readResultCode(S.result.code);
  if (!code || eng.endings[code.ending].id !== S.result.ending || code.length !== length) bad.push(seed + ' 結局代碼讀不回來');
  if ('stay_home' in S.flags && eng.jobOf(S)) bad.push(seed + ' 在家休息卻有工作');
  if (S.history.some(h => h.age < 20 && /[喝乾]了?這杯|不醉不歸|下注|彩券/.test(h.title + h.choice))) bad.push(seed + ' 未成年出現喝酒或賭博');
  if (S.focusLog.length !== STAGES.length) bad.push(seed + ' 生活重心不是 8 次');
  if ((S.stats.health < 25 || S.stats.happy < 35 || S.stats.social < 32 || 'stay_broke' in S.flags) !== !!eng.endings.find(e => e.id === S.result.ending).hard) bad.push(seed + ' 失衡的人生拿到不合適的結局');
  (screens[length] = screens[length] || []).push(pages); (chars[length] = chars[length] || []).push(read);
  for (const f of states) stateCount[f] = (stateCount[f] || 0) + 1;
  const fam = Object.keys(S.flags).find(f => f.startsWith('family_') && CARDS.family.some(c => c.id === f));
  (families[fam] = families[fam] || []).push({ worth: netWorth(S), mean: STAT_KEYS.reduce((a, k) => a + S.stats[k], 0) / STAT_KEYS.length });
  if (S.history.length !== LENGTHS[length].total) bad.push(`${seed} 題數 ${S.history.length}`);
  if (new Set(S.history.map(h => h.stage)).size !== STAGES.length) bad.push(seed + ' 有人生階段沒有題目');
  if (!Number.isFinite(assets(S)) || STAT_KEYS.some(k => !(S.stats[k] >= 0 && S.stats[k] <= 100))) bad.push(seed + ' 數值錯誤');
  if (!S.result.ending || S.result.turning.length < 3) bad.push(seed + ' 沒有結局或轉折點');
  count[S.result.ending] = (count[S.result.ending] || 0) + 1;
  rows.push({ length, style, money: assets(S), worth: netWorth(S), minMoney, low, stats: S.stats, avg: S.work.years ? S.work.earned / S.work.years : 0, ending: S.result.ending, all90: STAT_KEYS.every(k => S.stats[k] >= 90), lifeEnd: S.lifeEnd, similarHits, heavy: ['stay_home', 'smoke_daily', 'drink_heavy', 'bet_addict'].some(f => states.has(f)) });
}

console.log(`模擬 ${rows.length} 個人生（3 種長度 × ${Object.keys(STYLES).length} 種玩法 × ${N} 次）`);
const line = (name, a) => console.log(`  ${name.padEnd(8, '　')} 最低 ${Math.round(pct(a, 0))}｜10% ${Math.round(pct(a, .1))}｜中位 ${Math.round(pct(a, .5))}｜90% ${Math.round(pct(a, .9))}｜最高 ${Math.round(pct(a, 1))}`);
console.log('最後淨資產（萬元，含房子）'); line('全部', rows.map(r => r.worth));
for (const [n, h] of [['沒有這些習慣', false], ['有其中一種', true]]) { const o = rows.filter(r => r.heavy === h); line(n, o.map(r => r.worth)); console.log(`      ${o.length} 人；「還在路上」等辛苦的結局 ${Math.round(o.filter(r => eng.endings.find(e => e.id === r.ending).hard).length / o.length * 100)}%`); }
console.log('  （習慣：曾經每天抽菸、常常喝醉、賭博停不下來，或在家休息）');
console.log('最後可動用的錢（現金＋存款＋投資－負債，萬元）'); line('全部', rows.map(r => r.money));
for (const s of Object.keys(STYLES)) line(s, rows.filter(r => r.style === s).map(r => r.money));
const lowPay = rows.filter(r => r.avg && r.avg < 50); if (lowPay.length) line('低薪者', lowPay.map(r => r.money));
console.log('最後狀態'); for (const k of STAT_KEYS) line(ctx.LifeGame.statName(k), rows.map(r => r.stats[k]));
console.log(`曾經負債 ${rows.filter(r => r.minMoney < -0.5).length} 人；最後仍負債 ${rows.filter(r => r.money < -0.5).length} 人；健康曾低於 30 的 ${rows.filter(r => r.low < 30).length} 人；六項全部 90 以上 ${rows.filter(r => r.all90).length} 人；壽命縮短 ${rows.filter(r => r.lifeEnd < 85).length} 人（最低 ${Math.min(...rows.map(r => r.lifeEnd))} 歲）`);
console.log('曾出現的狀態：' + Object.keys(STATES).map(f => `${STATES[f].name} ${((stateCount[f] || 0) / rows.length * 100).toFixed(1)}%`).join('、'));
console.log('家庭背景（淨資產中位數／六項平均的中位數）：' + CARDS.family.map(c => `${c.name} ${Math.round(pct(families[c.id].map(x => x.worth), .5))}／${pct(families[c.id].map(x => x.mean), .5).toFixed(0)}`).join('、'));
for (const l of Object.keys(LENGTHS)) console.log(`${LENGTHS[l].name}：開始後共 ${pct(screens[l], .5)} 個畫面，約 ${Math.round(pct(chars[l], .5))} 字；以每分鐘讀 350 字、每題想 5 秒估計，約 ${Math.round(pct(chars[l], .5) / 350 + LENGTHS[l].total * 5 / 60)} 分鐘`);
console.log(`相似事件緊接出現（不算刻意接續的題目）：${rows.reduce((a, r) => a + r.similarHits, 0)} 次`);
// 投資報酬校準：500 組、每組 40 年
const years = Array.from({ length: 500 }, (_, i) => { let v = 1, down = 0; for (let y = 25; y < 65; y++) { const m = eng.market({ seed: 'mk' + i }, y); v *= 1 + m; if (m < 0) down++; } return { a: (Math.pow(v, 1 / 40) - 1) * 100, down }; });
console.log(`投資 40 年的年化報酬：10% ${pct(years.map(y => y.a), .1).toFixed(1)}%｜中位 ${pct(years.map(y => y.a), .5).toFixed(1)}%｜90% ${pct(years.map(y => y.a), .9).toFixed(1)}%；平均有 ${(years.reduce((a, y) => a + y.down, 0) / 500).toFixed(0)} 年下跌`);
console.log('結局分布'); for (const e of eng.endings) console.log(`  ${e.name.padEnd(8, '　')} ${count[e.id] || 0}（${((count[e.id] || 0) / rows.length * 100).toFixed(1)}%）`);
const total = eng.events.reduce((a, e) => a + e.choices.length, 0);
console.log(`出現過的事件 ${usedEvents.size}/${eng.events.length}；選過的選項 ${usedChoices.size}/${total}`);
const miss = eng.events.filter(e => !usedEvents.has(e.id)).map(e => e.id); if (miss.length) console.log('  沒出現：' + miss.join(', '));

/* 路線對照：同一批種子、同樣隨意選，只固定其中一個決定，看差距是不是合理。
   pick 用標記指出要選哪一個選項；19 歲看當時的狀態，最後看結局。 */
function route(want, gender, n = 160, opt = {}) {
  const flagsOf = c => [c, ...c.probability || []].flatMap(o => o.flagsAdd || []);
  const out = [];
  for (let i = 0; i < n; i++) {
    const seed = `route-${i}`, r = t => roll(seed + t), ever = new Set();
    const S = eng.newGame({ seed, length: 'standard', cards: { region: pickOne(ids('region'), r('r')), family: pickOne(ids('family'), r('f')), talent: pickOne(ids('talent'), r('t')), gender: gender || (r('g') < 0.5 ? 'gender_m' : 'gender_f') } });
    let at19 = null;
    while (S.phase !== 'end') {
      if (!at19 && S.age >= 16) at19 = Object.assign({}, S.stats, { fam: S.home.save });
      if (S.phase === 'focus') { eng.setFocus(S, pickOne(Object.keys(FOCUS_STAGE[S.cur.stage]), r('f' + S.cur.stage))); continue; }
      const ev = eng.byId.get(S.cur.id), all = ev.choices.map((c, k) => k).filter(k => eng.isOpen(S, ev, k)), calm = all.filter(k => !flagsOf(ev.choices[k]).some(f => (opt.avoid || []).includes(f))), open = calm.length ? calm : all;
      const home = opt.stay != null && ('stay_home' in S.flags) && open.filter(k => flagsOf(ev.choices[k]).some(f => f.startsWith('job_')) === ((S.track.stay || 0) >= opt.stay));
      if (home && home.length && ev.milestone !== 'retire') { eng.choose(S, pickOne(home, r(ev.id))); for (const f in S.flags) ever.add(f); eng.next(S); continue; }
      const own = open.find(k => (ev.choices[k].flagsAdd || []).some(f => want.includes(f)));
      const hit = own != null ? own : open.find(k => [ev.choices[k], ...ev.choices[k].probability || []].some(o => (o.flagsAdd || []).some(f => want.includes(f))));
      eng.choose(S, hit != null ? hit : pickOne(open, r(ev.id))); for (const f in S.flags) ever.add(f); eng.next(S);
    }
    if (want.length && !want.every(f => ever.has(f))) continue; // 沒有真的走上這條路（例如公立沒錄取）
    out.push({ i, stay: S.track.stay || 0, health: S.stats.health, social: S.stats.social, happy: S.stats.happy, worth: netWorth(S), mean: STAT_KEYS.reduce((a, k) => a + S.stats[k], 0) / 6, at19, warm: !eng.endings.find(e => e.id === S.result.ending).hard, kinds: S.result.ending, work: S.work.years });
  }
  return out;
}
const showRoutes = (title, list) => { console.log(title); for (const [name, want, gender] of list) { const o = route(want, gender), m = f => pct(o.map(f), .5); console.log(`  ${name.padEnd(8, '　')} ${o.length} 人｜淨資產中位 ${Math.round(m(x => x.worth))}｜工作 ${m(x => x.work)} 年｜六項平均 ${m(x => x.mean).toFixed(0)}｜正面結局 ${Math.round(o.filter(x => x.warm).length / o.length * 100)}%（${new Set(o.map(x => x.kinds)).size} 種）｜16 歲：學習 ${m(x => x.at19.skill).toFixed(0)} 健康 ${m(x => x.at19.health).toFixed(0)} 快樂 ${m(x => x.at19.happy).toFixed(0)} 人際 ${m(x => x.at19.social).toFixed(0)} 家裡儲蓄 ${m(x => x.at19.fam).toFixed(0)}`); if (o.length && o.filter(x => x.warm).length / o.length < 0.6) bad.push(`路線「${name}」很難走到好結局`); } };
showRoutes('課後安排（國小＋國中）', [['補習', ['after_cram', 'after_cram2']], ['安親＋晚自習', ['after_club', 'after_night2']], ['課後照顧＋晚自習', ['after_care', 'after_night2']], ['自己安排', ['after_free', 'after_self2']]]);
showRoutes('性別', [['男生', [], 'gender_m'], ['女生', [], 'gender_f']]);
showRoutes('大專公私立', [['公立', ['study_uni', 'uni_public']], ['私立', ['study_uni', 'uni_private']]]);
showRoutes('就學方式', [['家裡負擔', ['study_tech', 'way_family']], ['學貸', ['study_tech', 'way_loan']], ['半工半讀', ['study_tech', 'way_work']], ['進修部', ['study_tech', 'way_night']]]);

/* 習慣與在家休息：每組用同一批種子，只比較「每條路線都真的走上」的人 */
function compare(title, arms, n = 160) {
  const got = arms.map(([name, want, opt]) => ({ name, o: route(want, null, n, opt) }));
  const ok = got.map(g => new Set(g.o.map(x => x.i))), same = i => ok.every(s => s.has(i));
  console.log(title);
  for (const g of got) { const o = g.o.filter(x => same(x.i)), m = f => Math.round(pct(o.map(f), .5)); if (!o.length) { bad.push(title + ' 沒有樣本'); return; }
    const e = {}; for (const x of o) e[x.kinds] = (e[x.kinds] || 0) + 1;
    console.log(`  ${g.name.padEnd(9, '　')} ${o.length} 人｜健康 ${m(x => x.health)}｜人際 ${m(x => x.social)}｜快樂 ${m(x => x.happy)}｜淨資產中位 ${m(x => x.worth)}（10% ${Math.round(pct(o.map(x => x.worth), .1))}）｜工作 ${m(x => x.work)} 年${g.name.includes('年') || g.name.includes('終身') ? `｜在家 ${m(x => x.stay)} 年` : ''}｜正面結局 ${Math.round(o.filter(x => x.warm).length / o.length * 100)}%｜最多：${Object.entries(e).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => eng.endings.find(y => y.id === x[0]).name).join('、')}`); }
}
if (process.argv[3] !== 'fast') {
const noSmoke = ['smoke_some', 'smoke_daily'], noDrink = ['drink_some', 'drink_heavy'], noStay = { avoid: ['stay_home'] };
compare('抽菸', [['不抽菸', ['smoke_none'], { avoid: noSmoke }], ['每天抽', ['smoke_daily'], { avoid: ['smoke_quit', 'smoke_none'] }], ['抽過又戒掉', ['smoke_daily', 'smoke_quit'], { avoid: ['smoke_none'] }]], 800);
compare('喝酒', [['不喝酒', ['drink_none'], { avoid: noDrink }], ['小酌', ['drink_some'], { avoid: ['drink_heavy', 'drink_none'] }], ['常喝到醉', ['drink_heavy'], { avoid: ['drink_quit', 'drink_none', 'drink_some'] }]]);
compare('在家休息', [['畢業就找工作', [], noStay], ['在家約 3 年', ['stay_home'], { stay: 3 }], ['在家約 10 年', ['stay_home'], { stay: 10 }], ['終身在家', ['stay_home'], { stay: 99 }]]);
compare('孩子放學後', [['補習', ['child', 'kid_cram'], {}], ['安親班', ['child', 'kid_club'], {}], ['課後照顧', ['child', 'kid_care'], {}], ['自己陪', ['child', 'kid_self'], {}]]);
compare('賭博與投機', [['不參加', [], { avoid: ['bet_itch', 'bet_addict'] }], ['想翻身就押大', ['bet_itch', 'bet_addict'], { avoid: ['bet_quit'] }]], 800);
}

// 班級代碼測試：代碼相同時，起點、共同題與運氣相同；不同代碼題目不同
const code = makeClassCode('standard', { region: 'region_south', family: null, talent: null, gender: 'gender_m' }, 601), info = readClassCode(code), other = readClassCode(makeClassCode('standard', {}, 602));
const play = (c, f) => { const S = eng.newGame({ seed: c.seed, length: c.length, cards: c.cards }); while (S.phase !== 'end') { if (S.phase === 'focus') { const k = Object.keys(FOCUS_STAGE[S.cur.stage]); eng.setFocus(S, k[f % k.length]); continue; } const ev = eng.byId.get(S.cur.id); const o = eng.orderOf(S, ev).filter(i => eng.isOpen(S, ev, i)); eng.choose(S, o[f % o.length]); eng.next(S); } return S; };
const order = S => S.history.map(h => h.id);
const a = play(info, 0), b = play(readClassCode(code.toLowerCase().replace('-', ' ')), 0), c = play(other, 0), d = play(info, 1);
const same = (x, y) => order(x).filter(id => order(y).includes(id)).length;
if (order(a).join() !== order(b).join() || assets(a) !== assets(b)) bad.push('相同代碼、相同選擇的結果不同');
if (order(a).join() === order(c).join()) bad.push('不同代碼的題目相同');
const shared = S => S.slots.filter(s => s.kind === 'shared').map(s => s.id).join();
if (shared(a) !== shared(d)) bad.push('相同代碼的共同題不同');
if (info.cards.gender !== 'gender_m' || info.cards.region !== 'region_south' || readClassCode(code.slice(0, -1) + (code.endsWith('A') ? 'B' : 'A'))) bad.push('班級代碼檢查碼沒有作用');
const spots = [0, 0, 0, 0]; for (const ev of eng.events) spots[eng.orderOf({ seed: 'x' }, ev).indexOf(0)]++;
console.log(`班級代碼 ${code}：同代碼同選擇 ${same(a, b)}/55 題相同；同代碼但選擇與重心不同 ${same(a, d)}/55；不同代碼 ${same(a, c)}/55`);
console.log(`選項打亂後，原本第一個選項落在第 1～4 位的次數：${spots.join('、')}`);
if (bad.length) { console.error(`✗ 發現 ${bad.length} 個問題`); console.error([...new Set(bad)].slice(0, 20).join('\n')); process.exit(1); }
console.log('✓ 模擬全部通過');
