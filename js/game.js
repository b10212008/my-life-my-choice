/*
 * 《我的人生我選擇》遊戲程式
 * 第一部分：引擎（不碰畫面，瀏覽器與 Node 檢查工具共用）
 * 第二部分：畫面（只在瀏覽器執行）
 * 事件、職業、標記名稱都在 data/events.js；結局在 data/endings.js。
 */
(function (root) {
  'use strict';

  /* ============================== 第一部分：引擎 ============================== */

  const GAME_VERSION = '1.0.0';
  const SAVE_FORMAT = 1;
  const LAST_AGE = 85;
  const REPEAT_GAP = 8; // once:false 的事件至少隔幾年才會再出現

  const STATS = [
    { key: 'health', name: '健康' },
    { key: 'skill', name: '學習與技能' },
    { key: 'social', name: '人際關係' },
    { key: 'happy', name: '快樂' },
    { key: 'finance', name: '財務觀念' }
  ];
  const STAT_KEYS = STATS.map(s => s.key);
  const statName = k => STATS.find(s => s.key === k).name;

  const STAGES = [
    { name: '幼兒與國小', from: 0, to: 12, look: 'child', intro: '你來到這個世界，有人抱著你、教你走路，接著背起書包上學去。' },
    { name: '國中', from: 13, to: 15, look: 'teen', intro: '制服換了，課本變厚了，你也開始有自己的想法。' },
    { name: '高中或高職', from: 16, to: 18, look: 'teen', intro: '新的學校、新的同學。你開始想像：以後想過什麼樣的生活？' },
    { name: '大學、技職或直接工作', from: 19, to: 22, look: 'adult', intro: '同學們各走各的路。有人讀書、有人學技術、有人開始上班。' },
    { name: '建立職業與生活', from: 23, to: 35, look: 'adult', intro: '從現在起，薪水、房租和三餐都要自己安排了。' },
    { name: '家庭、工作與責任', from: 36, to: 55, look: 'middle', intro: '你照顧別人，也需要照顧自己。時間變成很珍貴的東西。' },
    { name: '健康與人生轉換', from: 56, to: 70, look: 'elder', intro: '頭髮白了一些，經驗多了很多。該想想退休後的日子了。' },
    { name: '退休生活', from: 71, to: 85, look: 'elder', intro: '時間又回到自己手上。每天早上，你可以慢慢決定今天要做什麼。' }
  ];

  // 每種長度在八個階段各有幾題
  const LENGTHS = {
    quick: { name: '快速版', total: 30, time: '8～10 分鐘', per: [7, 4, 3, 2, 5, 4, 2, 3] },
    standard: { name: '期末標準版', total: 55, time: '15～20 分鐘', per: [12, 7, 6, 4, 9, 8, 5, 4] },
    full: { name: '完整版', total: 80, time: '25～35 分鐘', per: [16, 10, 9, 6, 13, 12, 8, 6] }
  };

  // 人生里程碑：不管哪種長度都一定會遇到。事件用 milestone 欄位對應 key。
  const MILESTONES = [
    { key: 'hs_choice', age: 15, order: 9 },
    { key: 'after_hs', age: 18, order: 9 },
    { key: 'major', age: 19, order: 0 },
    { key: 'first_job', age: 23, order: 0 },
    { key: 'partner', age: 28, order: 5 },
    { key: 'child', age: 32, order: 5 },
    { key: 'home', age: 38, order: 5 },
    { key: 'retire', age: 64, order: 5 },
    { key: 'final', age: 85, order: 9 }
  ];

  const CARDS = {
    region: [
      { id: 'region_north', name: '北部城市', pro: '圖書館、展覽和工作機會多', con: '步調快，房租也比較高', effects: { skill: 4, happy: -2 }, rent: 15 },
      { id: 'region_central', name: '中部城鎮', pro: '生活步調剛剛好，天氣舒服', con: '有些特別的課程要跑比較遠', effects: { happy: 4, skill: -1 }, rent: 11 },
      { id: 'region_south', name: '南部鄉村', pro: '鄰居熱情，有事大家互相幫忙', con: '公車少，上學補習都花時間', effects: { social: 5, skill: -2 }, rent: 8 },
      { id: 'region_east', name: '東部或離島', pro: '有山有海，從小在戶外活動', con: '看醫生和升學常常要出遠門', effects: { health: 5, skill: -2 }, rent: 9 }
    ],
    family: [
      { id: 'family_rich', name: '家庭資源較多', pro: '想學東西時，家裡比較付得起', con: '家人工作忙，相處時間少', effects: { skill: 4, social: -3, finance: -2 }, money: 2 },
      { id: 'family_mid', name: '家庭資源普通', pro: '生活穩定，偶爾一起出去玩', con: '大筆的花費需要全家討論', effects: { happy: 2, finance: 1, skill: -1 }, money: 0.8 },
      { id: 'family_low', name: '家庭資源較少', pro: '很早就懂得珍惜與規劃', con: '想學才藝或升學要多找資源', effects: { finance: 6, happy: -2, skill: -1 }, money: 0.2 },
      { id: 'family_grand', name: '由祖父母照顧', pro: '有滿滿的陪伴和老故事', con: '功課和新科技常要自己摸索', effects: { social: 5, happy: 2, skill: -3 }, money: 0.4 },
      { id: 'family_shop', name: '家裡開小店', pro: '從小看大人做生意、招呼客人', con: '假日常要幫忙，玩的時間少', effects: { finance: 4, social: 2, happy: -3 }, money: 0.6 }
    ],
    talent: [
      { id: 'talent_sport', name: '運動', pro: '體力好，學動作很快', con: '要你久坐讀書比較難熬', effects: { health: 6, skill: -2 } },
      { id: 'talent_art', name: '音樂藝術', pro: '對聲音和色彩很敏銳', con: '練習和材料要花時間和錢', effects: { happy: 5, finance: -2 } },
      { id: 'talent_read', name: '閱讀寫作', pro: '理解力好，會用文字表達', con: '常常忘了起來動一動', effects: { skill: 6, health: -2 } },
      { id: 'talent_maker', name: '動手製作', pro: '拆東西、修東西都難不倒你', con: '一投入就忘記時間和朋友', effects: { skill: 5, social: -2 } },
      { id: 'talent_tech', name: '電腦科技', pro: '學新工具特別快', con: '容易盯著螢幕太久', effects: { skill: 6, health: -3 } },
      { id: 'talent_care', name: '照顧他人', pro: '細心，朋友都願意找你', con: '常把別人的事放在自己前面', effects: { social: 7, happy: -2 } }
    ]
  };

  // 這些開頭的標記同時只會有一個，例如換工作時舊職業會自動移除
  const EXCLUSIVE = ['job_', 'edu_', 'home_', 'track_', 'study_', 'major_'];

  // 引擎自己會給的標記（檢查工具用）
  const ENGINE_FLAGS = ['edu_university', 'edu_tech', 'edu_training', 'edu_highschool', 'edu_vocational', 'job_retired', 'home_parents']
    .concat(...Object.values(CARDS).map(list => list.map(c => c.id)));

  /* ---------- 小工具 ---------- */
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const round1 = n => Math.round(n * 10) / 10;
  const has = (S, f) => Object.prototype.hasOwnProperty.call(S.flags, f);
  const stageOf = age => STAGES.findIndex(s => age <= s.to);
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);

  // 由文字算出 0～1 的數字：同樣的文字永遠得到同樣的結果
  function roll(text) {
    let h = 1779033703 ^ text.length;
    for (let i = 0; i < text.length; i++) {
      h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // 權重越大，越容易排在前面
  const priority = (seed, ev, salt) => Math.pow(roll(seed + '|' + ev.id + '|' + salt), 1 / ev.weight);

  /* ---------- 條件 ---------- */
  function meets(S, c) {
    if (!c) return true;
    if (c.flagsAll && !c.flagsAll.every(f => has(S, f))) return false;
    if (c.flagsAny && c.flagsAny.length && !c.flagsAny.some(f => has(S, f))) return false;
    if (c.flagsNone && c.flagsNone.some(f => has(S, f))) return false;
    if (c.stats) {
      for (const k in c.stats) {
        const v = Math.round(S.stats[k]), r = c.stats[k];
        if (r.min != null && v < r.min) return false;
        if (r.max != null && v > r.max) return false;
      }
    }
    if (c.money) {
      if (c.money.min != null && S.money < c.money.min) return false;
      if (c.money.max != null && S.money > c.money.max) return false;
    }
    return true;
  }
  const hasConditions = ev => isObj(ev.conditions) && Object.keys(ev.conditions).length > 0;

  /* ---------- 檢查事件格式 ---------- */
  function checkCondition(c, where, out) {
    if (c == null) return;
    if (!isObj(c)) { out.push(where + ' 必須是物件 { }'); return; }
    for (const k of Object.keys(c)) {
      if (['flagsAll', 'flagsAny', 'flagsNone'].includes(k)) {
        if (!Array.isArray(c[k])) out.push(`${where}.${k} 必須是陣列`);
      } else if (k === 'stats') {
        if (!isObj(c.stats)) { out.push(where + '.stats 必須是物件'); continue; }
        for (const s of Object.keys(c.stats)) {
          if (!STAT_KEYS.includes(s)) out.push(`${where}.stats 有不認識的狀態「${s}」`);
          else if (!isObj(c.stats[s])) out.push(`${where}.stats.${s} 要寫成 { min: 數字 } 或 { max: 數字 }`);
        }
      } else if (k === 'money') {
        if (!isObj(c.money)) out.push(where + '.money 要寫成 { min: 數字 } 或 { max: 數字 }');
      } else out.push(`${where} 有不認識的條件「${k}」`);
    }
  }
  function checkOutcome(o, where, out) {
    if (o.effects != null) {
      if (!isObj(o.effects)) out.push(where + '.effects 必須是物件');
      else for (const k of Object.keys(o.effects)) {
        if (!STAT_KEYS.includes(k)) out.push(`${where}.effects 有不認識的狀態「${k}」`);
        else if (!Number.isFinite(o.effects[k])) out.push(`${where}.effects.${k} 必須是數字`);
        else if (Math.abs(o.effects[k]) > 20) out.push(`${where}.effects.${k} = ${o.effects[k]}，超出 -20～20`);
      }
    }
    if (o.money != null && !Number.isFinite(o.money)) out.push(where + '.money 必須是數字');
    else if (Math.abs(o.money || 0) > 500) out.push(`${where}.money = ${o.money}，超出 -500～500 萬元`);
    for (const k of ['flagsAdd', 'flagsRemove']) {
      if (o[k] != null && (!Array.isArray(o[k]) || o[k].some(f => typeof f !== 'string'))) out.push(`${where}.${k} 必須是文字陣列`);
    }
    if (o.loan != null && !(isObj(o.loan) && o.loan.name && o.loan.amount > 0 && o.loan.years > 0 && o.loan.rate >= 0)) out.push(where + '.loan 需要 name、amount、rate、years');
    if (o.delayedEffects != null) {
      if (!Array.isArray(o.delayedEffects)) out.push(where + '.delayedEffects 必須是陣列');
      else o.delayedEffects.forEach((d, i) => {
        const w = `${where}.delayedEffects[${i}]`;
        if (!isObj(d)) { out.push(w + ' 必須是物件'); return; }
        if (!(d.years > 0 && d.years <= 80)) out.push(w + '.years 必須是 1～80');
        if (!d.text) out.push(w + ' 缺少 text');
        checkCondition(d.conditions, w + '.conditions', out);
        checkOutcome(d, w, out);
      });
    }
  }
  function checkEvent(ev) {
    const out = [];
    if (!isObj(ev)) return ['不是物件'];
    if (typeof ev.id !== 'string' || !ev.id) out.push('缺少 id');
    for (const k of ['title', 'text']) if (typeof ev[k] !== 'string' || !ev[k]) out.push('缺少 ' + k);
    if (!Number.isFinite(ev.ageMin) || !Number.isFinite(ev.ageMax)) out.push('ageMin、ageMax 必須是數字');
    else if (ev.ageMin < 0 || ev.ageMax > LAST_AGE || ev.ageMin > ev.ageMax) out.push(`年齡範圍 ${ev.ageMin}～${ev.ageMax} 不合理（0～${LAST_AGE}，且 ageMin 不可大於 ageMax）`);
    if (!(ev.weight > 0)) out.push('weight 必須大於 0');
    if (typeof ev.once !== 'boolean') out.push('once 必須是 true 或 false');
    if (!('conditions' in ev)) out.push('缺少 conditions（沒有條件請寫 {}）');
    checkCondition(ev.conditions, 'conditions', out);
    if (ev.milestone != null && !MILESTONES.some(m => m.key === ev.milestone)) out.push(`milestone「${ev.milestone}」不存在`);
    if (!Array.isArray(ev.choices) || ev.choices.length < 2 || ev.choices.length > 4) {
      out.push('choices 必須有 2～4 個選項');
      return out;
    }
    if (ev.choices.every(c => isObj(c) && isObj(c.requires) && Object.keys(c.requires).length)) out.push('至少要有一個選項沒有 requires，否則可能全部被鎖住');
    ev.choices.forEach((c, i) => {
      const w = `選項${i + 1}`;
      if (!isObj(c)) { out.push(w + ' 必須是物件'); return; }
      if (typeof c.text !== 'string' || !c.text) out.push(w + ' 缺少 text');
      if (typeof c.result !== 'string' || !c.result) out.push(w + ' 缺少 result');
      if (!isObj(c.effects)) out.push(w + ' 缺少 effects');
      if (!Number.isFinite(c.money)) out.push(w + ' 缺少 money（沒有變化請寫 0）');
      checkCondition(c.requires, w + '.requires', out);
      checkOutcome(c, w, out);
      if (c.probability != null) {
        if (!Array.isArray(c.probability)) { out.push(w + '.probability 必須是陣列'); return; }
        if (!c.probability.length) return;
        let sum = 0;
        c.probability.forEach((p, j) => {
          const pw = `${w}.probability[${j}]`;
          if (!isObj(p)) { out.push(pw + ' 必須是物件'); return; }
          if (!(p.chance >= 0)) out.push(pw + ' 缺少 chance'); else sum += p.chance;
          if (!p.result) out.push(pw + ' 缺少 result');
          if (p.adjust != null) {
            if (!Array.isArray(p.adjust)) out.push(pw + '.adjust 必須是陣列');
            else p.adjust.forEach(a => {
              if (!isObj(a) || !Number.isFinite(a.chance)) out.push(pw + '.adjust 需要 conditions 和 chance');
              else checkCondition(a.conditions, pw + '.adjust', out);
            });
          }
          checkOutcome(p, pw, out);
        });
        if (Math.abs(sum - 100) > 0.001) out.push(`${w} 的機率總和是 ${sum}%，必須是 100%`);
      }
    });
    return out;
  }
  // 回傳可以使用的事件，以及有問題的事件清單。壞掉的事件會被跳過，不影響其他事件。
  function checkEvents(list) {
    const good = [], errors = [], ids = new Set();
    if (!Array.isArray(list)) return { good, errors: [{ id: 'events.js', messages: ['找不到事件陣列，檔案可能有少逗號或括號的語法錯誤'] }] };
    for (let i = 0; i < list.length; i++) {
      const ev = list[i];
      let messages;
      try { messages = checkEvent(ev); } catch (e) { messages = ['無法讀取：' + e.message]; }
      const id = ev && ev.id ? String(ev.id) : `（第 ${i + 1} 個事件，沒有 id）`;
      if (ids.has(id)) messages.push('id 重複');
      ids.add(id);
      if (messages.length) errors.push({ id, messages }); else good.push(ev);
    }
    return { good, errors };
  }

  /* ---------- 引擎本體 ---------- */
  function createEngine(data) {
    const { good: events, errors } = checkEvents(data.events);
    const jobs = data.jobs || {}, flagNames = data.flags || {}, endings = data.endings || [];
    const version = String(data.version || '0');
    const byId = new Map(events.map(e => [e.id, e]));
    const jobOf = S => { const f = Object.keys(S.flags).find(k => k.startsWith('job_')); return f ? Object.assign({ id: f }, jobs[f]) : null; };

    /* 開局時先排好所有題目的位置。shared 只看種子，不看玩家的選擇，
       所以同一個種子的全班同學會遇到相同事件；echo 則留給「過去選擇的影響」。 */
    function plan(seed, length) {
      const slots = [], used = {};
      STAGES.forEach((st, si) => {
        const n = LENGTHS[length].per[si], from = si === 0 ? 3 : st.from, span = st.to - from + 1;
        const ages = [];
        for (let i = 0; i < n; i++) ages.push(from + Math.min(span - 1, Math.floor((i + 0.15 + 0.7 * roll(`${seed}|age|${si}|${i}`)) * span / n)));
        const row = ages.map(age => ({ stage: si, age, kind: 'shared', order: 4 }));
        for (const m of MILESTONES.filter(m => m.age >= st.from && m.age <= st.to)) {
          const free = row.filter(s => s.kind === 'shared').sort((a, b) => Math.abs(a.age - m.age) - Math.abs(b.age - m.age));
          Object.assign(free[0], { kind: 'milestone', key: m.key, age: m.age, order: m.order });
        }
        row.sort((a, b) => a.age - b.age || a.order - b.order);
        const normal = row.filter(s => s.kind === 'shared');
        const echoes = Math.round(normal.length * 0.36);
        // 回響題平均分散在階段的中後段
        for (let i = 0; i < echoes; i++) normal[normal.length - 1 - Math.floor(i * normal.length / echoes)].kind = 'echo';
        slots.push(...row);
      });
      slots.forEach((s, i) => {
        delete s.order;
        if (s.kind !== 'shared') return;
        const ev = best(events.filter(e => !e.milestone && !hasConditions(e) && fits(e, s.age) && !(e.id in used && (e.once || s.age - used[e.id] < REPEAT_GAP))), seed, 'shared');
        if (ev) { s.id = ev.id; used[ev.id] = s.age; }
      });
      return slots;
    }
    const fits = (e, age) => age >= e.ageMin && age <= e.ageMax;
    function best(list, seed, salt) {
      let top = null, score = -1;
      for (const e of list) { const p = priority(seed, e, salt); if (p > score) { score = p; top = e; } }
      return top;
    }

    function newGame(opt) {
      const S = {
        format: SAVE_FORMAT, gameVersion: GAME_VERSION, eventsVersion: version, eventsCount: events.length,
        seed: String(opt.seed), mode: opt.mode || 'random', length: LENGTHS[opt.length] ? opt.length : 'standard',
        nick: opt.nick || '小旅人', look: opt.look || {}, cards: opt.cards,
        stats: { health: 62, skill: 36, social: 50, happy: 62, finance: 24 }, money: 0,
        age: 0, flags: {}, sources: {}, seen: {}, history: [], delayed: [], loans: [],
        work: { years: 0, jobYears: 0, earned: 0 }, ledger: emptyLedger(), ledgers: [], i: 0, phase: 'choice', cur: null
      };
      for (const kind of ['region', 'family', 'talent']) {
        const card = CARDS[kind].find(c => c.id === opt.cards[kind]);
        for (const k in card.effects) S.stats[k] += card.effects[k];
        S.money += card.money || 0;
        S.flags[card.id] = 0;
      }
      S.slots = plan(S.seed, S.length);
      prepare(S);
      return S;
    }

    /* ---------- 時間前進：每年結算一次 ---------- */
    function emptyLedger() { return { income: 0, living: 0, home: 0, family: 0, cover: 0, medical: 0, loan: 0, interest: 0, invest: 0, study: 0 }; }

    function salaryOf(S, job) {
      const exp = clamp((S.work.jobYears * 0.7 + S.work.years * 0.3) / 18, 0, 1);
      let pay = job.start + (job.top - job.start) * exp;
      pay *= 0.86 + 0.28 * S.stats.skill / 100;
      if (S.stats.health < 30) pay *= 0.85; // 身體不好，請假變多
      return pay;
    }
    function market(S, year) { // 這一年的投資漲跌，同種子的人相同
      const n = roll(`${S.seed}|market|${year}|a`) + roll(`${S.seed}|market|${year}|b`) + roll(`${S.seed}|market|${year}|c`) - 1.5;
      return clamp(0.04 + n * 0.27, -0.28, 0.3);
    }

    function moneyYear(S, y) {
      const L = S.ledger, before = S.money;
      const pay = (k, v) => { L[k] += v; S.money += v; };
      const region = CARDS.region.find(c => has(S, c.id)) || CARDS.region[1];
      if (y <= 18) {
        if (y >= 7) pay('income', (has(S, 'family_rich') ? 0.4 : has(S, 'family_low') ? 0.1 : 0.2) * (has(S, 'saving_habit') ? 2 : 1));
        return S.money - before;
      }
      const job = jobOf(S);
      if ((has(S, 'study_uni') || has(S, 'study_tech')) && y <= 22) {
        pay('study', has(S, 'family_rich') ? 0.5 : has(S, 'family_mid') || has(S, 'family_shop') ? -2 : -4);
        if (has(S, 'parttime_exp')) pay('income', 3);
        return S.money - before;
      }
      const debt = S.money < 0;
      let income = 0;
      if (job && job.id === 'job_retired') {
        // 退休金：做得越久、平均薪水越高，領得越多；沒工作過也有基本保障
        const avg = S.work.years ? S.work.earned / S.work.years : 0;
        income = 8 + avg * 0.011 * Math.min(S.work.years, 40);
      } else if (job && job.start != null) {
        income = salaryOf(S, job);
        S.work.years++; S.work.jobYears++; S.work.earned += income;
      }
      let living = (y > 65 ? 23 : 26);
      if (!job && y <= 22) income = 30; // 職業訓練與學徒期間的津貼和收入
      if (has(S, 'partner')) { income += y <= 64 ? 45 : 17; living += 19; }
      if (debt) living *= 0.78; // 有負債時省吃儉用，也能申請補助
      living += income * 0.2 + Math.max(0, income - 90) * 0.12; // 稅、勞健保與日常開銷，收入高稅也高
      if (y > 65 && S.money > 200) living += (S.money - 200) * 0.03; // 退休後會用以前的存款過生活
      pay('income', income);
      let home = has(S, 'home_own') ? 3 : has(S, 'home_rent') ? region.rent * (has(S, 'partner') ? 1.35 : 1) * (debt ? 0.6 : 1) : 4;
      let family = 0;
      const years = f => has(S, f) ? y - S.flags[f] : 99;
      if (years('child') < 21) family += 14;
      if (years('child2') < 21) family += 10;
      if (years('care_parents') < 12) family += 7;
      const cover = has(S, 'insurance') ? 2.4 : 0;
      const medical = 0.6 + Math.max(0, 55 - S.stats.health) * 0.09 + (has(S, 'chronic') ? 0.8 : 0);
      let loan = 0;
      for (const l of S.loans) { loan += l.payment; l.left = Math.max(0, l.left * (1 + l.rate / 100) - l.payment); l.years--; }
      S.loans = S.loans.filter(l => l.years > 0);
      // 有剩錢時多少會花掉一些；有儲蓄習慣的人花得比較少
      const spare = income - living - home - family - cover - medical - loan;
      if (spare > 0) living += spare * (debt ? 0.08 : has(S, 'saving_habit') ? 0.42 : 0.66);
      pay('living', -living); pay('home', -home); pay('family', -family); pay('cover', -cover); pay('medical', -medical); pay('loan', -loan);
      if (has(S, 'credit_debt')) pay('interest', -1.5);
      if (S.money < 0) pay('interest', S.money * (S.money < -60 ? 0.015 : 0.045)); // 欠很多時會協商，利息降低
      else if (has(S, 'invest_index') && S.money > 10) {
        const part = Math.min(S.money * 0.5, 500);
        pay('invest', part * market(S, y));
        pay('interest', S.money * 0.004);
      } else pay('interest', S.money * 0.008);
      return S.money - before;
    }

    function bodyYear(S, y) {
      const st = S.stats, job = jobOf(S) || {};
      const pull = (k, to, speed) => { st[k] += (to - st[k]) * speed; };
      // 年輕時身體會慢慢恢復；年紀越大恢復得越慢，也會自然退化
      let h = y < 20 ? (64 - st.health) * 0.04 : y < 36 ? (62 - st.health) * 0.03 : y < 56 ? (60 - st.health) * 0.03 - 0.2 : y < 71 ? (57 - st.health) * 0.03 - 0.3 : (52 - st.health) * 0.03 - 0.4;
      if (has(S, 'exercise_habit')) h += 0.28;
      if (has(S, 'late_sleep')) h -= 0.2;
      if (has(S, 'chronic')) h -= has(S, 'regular_check') ? 0.05 : 0.2;
      h += job.health || 0;
      st.health += st.health < 25 && h < 0 ? h * 0.3 : h;
      let joy = 54 + (job.joy || 0);
      if (has(S, 'partner') || has(S, 'good_friend')) joy += 4;
      if (has(S, 'side_hobby')) joy += 4;
      if (S.money < 0 && y > 22) joy -= 12;
      if (st.health < 35) joy -= 8;
      pull('happy', joy, 0.04);
      let bond = 48 + (has(S, 'partner') ? 5 : 0) + (has(S, 'good_friend') ? 5 : 0) + (has(S, 'volunteer') ? 6 : 0);
      pull('social', bond, 0.03);
      if (y >= 7 && y <= 22) st.skill += 0.55; else if (y > 60) st.skill -= has(S, 'late_learn') ? 0.05 : 0.3;
      for (const k of STAT_KEYS) st[k] = clamp(st[k], 5, 98);
    }

    function graduate(S, notes) {
      const edu = has(S, 'study_uni') ? 'edu_university' : has(S, 'study_tech') ? 'edu_tech' : has(S, 'study_train') ? 'edu_training' : has(S, 'track_voc') ? 'edu_vocational' : 'edu_highschool';
      addFlag(S, edu, null);
      if (has(S, 'study_uni') || has(S, 'study_tech')) notes.push({ type: 'note', text: '你畢業了！學會的東西會跟著你，接下來換你開始賺錢養活自己。' });
      for (const f of Object.keys(S.flags)) if (f.startsWith('study_')) delete S.flags[f];
    }

    // 從現在的年齡走到 target 歲，回傳這段時間發生的事
    function advance(S, target) {
      const notes = [], m0 = S.money, before = Object.assign({}, S.stats), startAge = S.age;
      let income = 0, spend = 0;
      const total = L => ({ i: L.income + Math.max(0, L.invest) + Math.max(0, L.interest) + Math.max(0, L.study), o: L.living + L.home + L.family + L.cover + L.medical + L.loan + Math.min(0, L.invest) + Math.min(0, L.interest) + Math.min(0, L.study) });
      for (let y = S.age + 1; y <= target; y++) {
        if (stageOf(y) !== stageOf(y - 1)) closeLedger(S);
        S.age = y;
        if (y === 23) graduate(S, notes);
        if (y === 23 && !Object.keys(S.flags).some(f => f.startsWith('home_'))) addFlag(S, 'home_parents', null);
        const a = total(S.ledger);
        moneyYear(S, y);
        const b = total(S.ledger);
        income += b.i - a.i; spend += b.o - a.o;
        bodyYear(S, y);
        if (y === 72 && jobOf(S) && jobOf(S).id !== 'job_retired') {
          notes.push({ type: 'note', text: '工作了大半輩子，你把手上的事情交給年輕人，正式退休了。' });
          addFlag(S, 'job_retired', null);
        }
        const due = S.delayed.filter(d => d.at <= y);
        S.delayed = S.delayed.filter(d => d.at > y);
        for (const d of due) {
          if (!meets(S, d.conditions)) continue;
          const r = applyOutcome(S, d, d.from);
          if (d.from != null && S.history[d.from]) S.history[d.from].echoes++;
          notes.push({ type: 'echo', title: d.title || '時間的回音', text: d.text, fromAge: d.fromAge, delta: r.delta, money: r.money, saved: r.saved });
        }
      }
      if (target > startAge) {
        const delta = {};
        for (const k of STAT_KEYS) { const v = Math.round(S.stats[k]) - Math.round(before[k]); if (v) delta[k] = v; }
        notes.unshift({ type: 'time', years: target - startAge, income: round1(income), spend: round1(-spend), net: round1(S.money - m0), delta });
      }
      return notes;
    }
    function closeLedger(S) {
      const L = S.ledger; L.stage = stageOf(S.age); L.end = round1(S.money);
      for (const k in L) if (typeof L[k] === 'number' && k !== 'stage') L[k] = round1(L[k]);
      S.ledgers.push(L); S.ledger = emptyLedger();
    }

    /* ---------- 選出這一題 ---------- */
    function usable(S, e, age) {
      return fits(e, age) && !(e.id in S.seen && (e.once || age - S.seen[e.id] < REPEAT_GAP)) && meets(S, e.conditions);
    }
    function pick(S, slot) {
      const { seed } = S, age = slot.age;
      if (slot.kind === 'milestone') {
        const ev = best(events.filter(e => e.milestone === slot.key && usable(S, e, age)), seed, 'ms');
        if (ev) return ev;
      }
      if (slot.kind === 'shared' && byId.has(slot.id) && usable(S, byId.get(slot.id), age)) return byId.get(slot.id);
      const free = events.filter(e => !e.milestone && usable(S, e, age));
      if (slot.kind === 'echo') {
        const ev = best(free.filter(hasConditions), seed, 'echo');
        if (ev) return ev;
      }
      // 備用：避開已排給後面題目的事件，這樣全班的共同題不會亂掉
      const planned = new Set(S.slots.slice(S.i + 1).map(s => s.id).filter(Boolean));
      return best(free.filter(e => !hasConditions(e) && !planned.has(e.id)), seed, 'shared') || best(free.filter(e => !planned.has(e.id)), seed, 'any') || best(free, seed, 'any')
        || best(events.filter(e => !e.milestone && e.ageMin <= STAGES[slot.stage].to && e.ageMax >= STAGES[slot.stage].from && !(e.id in S.seen) && meets(S, e.conditions)), seed, 'any');
    }

    // 準備第 i 題；如果真的沒有適合的事件，就跳過這個位置
    function prepare(S) {
      let notes = [];
      const lastStage = S.i > 0 ? S.slots[S.i - 1].stage : -1;
      while (S.i < S.slots.length) {
        const slot = S.slots[S.i];
        notes = notes.concat(advance(S, slot.age));
        const ev = pick(S, slot);
        if (ev) {
          S.phase = 'choice';
          S.cur = { id: ev.id, notes, newStage: slot.stage !== lastStage, because: because(S, ev) };
          return;
        }
        S.slots.splice(S.i, 1);
      }
      finish(S, notes);
    }
    function finish(S, notes) {
      notes = notes.concat(advance(S, LAST_AGE));
      closeLedger(S);
      S.phase = 'end';
      S.cur = null;
      S.result = summarize(S);
    }

    // 找出「這一題是因為以前哪個選擇才出現」
    function because(S, ev) {
      const c = ev.conditions || {};
      const flags = (c.flagsAll || []).concat(c.flagsAny || []).filter(f => has(S, f) && S.sources[f] != null);
      if (!flags.length) return null;
      const index = S.sources[flags[0]], h = S.history[index];
      return h ? { index, age: h.age, title: h.title, choice: h.choice } : null;
    }

    /* ---------- 套用結果 ---------- */
    function addFlag(S, f, source) {
      for (const p of EXCLUSIVE) if (f.startsWith(p)) for (const old of Object.keys(S.flags)) if (old.startsWith(p) && old !== f) { delete S.flags[old]; delete S.sources[old]; }
      if (f.startsWith('job_') && !has(S, f)) S.work.jobYears = 0;
      if (!has(S, f)) { S.flags[f] = S.age; if (source != null) S.sources[f] = source; }
    }
    function applyOutcome(S, o, source) {
      const before = Object.assign({}, S.stats), delta = {};
      for (const k in o.effects || {}) {
        let v = o.effects[k]; const now = S.stats[k];
        if (v > 0 && now > 55) v *= clamp((100 - now) / 45, 0.08, 1);  // 越高越難再進步
        if (v < 0 && now < 30) v *= clamp(now / 30, 0.35, 1);          // 越低越不會一次跌到底
        S.stats[k] = clamp(now + v, 5, 98);
      }
      for (const k of STAT_KEYS) { const d = Math.round(S.stats[k]) - Math.round(before[k]); if (d) delta[k] = d; }
      let money = o.money || 0, saved = 0;
      if (o.insurable && money < 0 && has(S, 'insurance')) { saved = round1(-money * 0.65); money = round1(money + saved); }
      if (S.age < 19 && S.money + money < 0) money = -Math.max(0, S.money); // 未成年時，不夠的由家人先付
      S.money += money;
      if (o.loan) {
        const l = o.loan, r = l.rate / 100;
        S.loans.push({ name: l.name, amount: l.amount, left: l.amount, rate: l.rate, years: l.years, payment: round1(r ? l.amount * r / (1 - Math.pow(1 + r, -l.years)) : l.amount / l.years) });
      }
      const gained = [], lost = [];
      for (const f of o.flagsRemove || []) if (has(S, f)) { delete S.flags[f]; delete S.sources[f]; if (flagNames[f]) lost.push(flagNames[f]); }
      for (const f of o.flagsAdd || []) { if (!has(S, f) && flagNames[f]) gained.push(flagNames[f]); addFlag(S, f, source); }
      return { delta, money: round1(money), saved, gained, lost };
    }

    const isOpen = (S, ev, i) => {
      if (meets(S, ev.choices[i].requires)) return true;
      return i === ev.choices.length - 1 && !ev.choices.some(c => meets(S, c.requires)); // 保險：不會全部鎖住
    };
    function chances(S, choice) {
      const list = choice.probability.map(p => {
        let c = p.chance;
        for (const a of p.adjust || []) if (meets(S, a.conditions)) c += a.chance;
        return Math.max(0, c);
      });
      const sum = list.reduce((a, b) => a + b, 0) || 1;
      return list.map(c => c / sum * 100);
    }

    function choose(S, index) {
      const ev = S.cur && byId.get(S.cur.id);
      if (S.phase !== 'choice' || !ev || !ev.choices[index] || !isOpen(S, ev, index)) return false;
      const c = ev.choices[index], at = S.history.length, h0 = Object.assign({}, S.stats), m0 = S.money;
      const parts = [applyOutcome(S, c, at)];
      let result = c.result, chance = null, helped = false, final = c;
      if (c.probability && c.probability.length) {
        const odds = chances(S, c);
        let r = roll(`${S.seed}|${ev.id}|${S.age}|${index}`) * 100, j = 0;
        while (j < odds.length - 1 && r >= odds[j]) r -= odds[j++];
        final = c.probability[j];
        chance = Math.round(odds[j]);
        helped = Math.abs(odds[j] - final.chance) >= 3;
        parts.push(applyOutcome(S, final, at));
        result += final.result;
      }
      const delta = {};
      for (const k of STAT_KEYS) { const d = Math.round(S.stats[k]) - Math.round(h0[k]); if (d) delta[k] = d; }
      const delays = (c.delayedEffects || []).concat(final !== c && final.delayedEffects || []);
      for (const d of delays) S.delayed.push(Object.assign({}, d, { at: S.age + d.years, from: at, fromAge: S.age }));
      const weightOfChoice = STAT_KEYS.reduce((a, k) => a + Math.abs(S.stats[k] - h0[k]), 0) + Math.min(10, Math.abs(S.money - m0) / 12);
      const newFlags = (c.flagsAdd || []).concat(final !== c && final.flagsAdd || []);
      S.history.push({
        id: ev.id, age: S.age, stage: stageOf(S.age), title: ev.title, choice: c.text, result, delta, money: round1(S.money - m0),
        impact: round1(weightOfChoice + newFlags.length * 1.5 + (ev.milestone && ev.milestone !== 'final' ? 5 : 0) + (chance != null && chance < 30 ? 2 : 0)), echoes: 0, chance
      });
      if (S.cur.because && S.history[S.cur.because.index]) S.history[S.cur.because.index].echoes++;
      S.seen[ev.id] = S.age;
      S.cur.outcome = {
        title: ev.title, choice: c.text, result, delta, money: round1(S.money - m0), saved: parts.reduce((a, p) => a + p.saved, 0),
        gained: [].concat(...parts.map(p => p.gained)), lost: [].concat(...parts.map(p => p.lost)), chance, helped,
        later: delays.length > 0, loan: c.loan || (final !== c && final.loan) || null
      };
      S.phase = 'result';
      return true;
    }
    function next(S) {
      if (S.phase !== 'result') return false;
      S.i++;
      prepare(S);
      return true;
    }

    /* ---------- 結局 ---------- */
    function rankEndings(S) {
      return endings.filter(e => meets(S, e.conditions)).map(e => {
        let score = e.base || 0;
        for (const k in e.weights || {}) score += S.stats[k] * e.weights[k];
        for (const f in e.bonus || {}) if (has(S, f)) score += e.bonus[f];
        return { id: e.id, score };
      }).sort((a, b) => b.score - a.score);
    }
    function summarize(S) {
      const top = rankEndings(S)[0];
      const score = h => h.impact + h.echoes * 5;
      const turning = S.history.map((h, i) => ({ i, s: score(h) })).sort((a, b) => b.s - a.s).slice(0, 5).map(x => x.i).sort((a, b) => a - b);
      return { ending: top ? top.id : null, turning, money: round1(S.money), stats: Object.assign({}, S.stats) };
    }

    /* ---------- 讀取舊存檔 ---------- */
    function restore(raw) {
      let S;
      try { S = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return null; }
      if (!isObj(S) || S.format !== SAVE_FORMAT || !Array.isArray(S.slots) || !isObj(S.stats) || !isObj(S.flags) || !Array.isArray(S.history)) return null;
      if (S.phase === 'choice') {
        const ev = S.cur && byId.get(S.cur.id);
        if (!ev) { // 這個事件已經從事件庫移除：同一個位置換一題，不重算時間
          const slot = S.slots[S.i], other = slot && pick(S, slot);
          if (other) S.cur = Object.assign({}, S.cur, { id: other.id, because: because(S, other) });
          else { S.slots.splice(S.i, 1); prepare(S); }
        }
      } else if (S.phase === 'result' && !(S.cur && S.cur.outcome)) { S.phase = 'choice'; prepare(S); }
      else if (S.phase === 'end' && !S.result) S.result = summarize(S);
      S.eventsVersion = version;
      return S;
    }

    return { events, errors, byId, jobs, flagNames, endings, version, newGame, choose, next, restore, plan, isOpen, chances, rankEndings, jobOf, salaryOf, meets, applyOutcome };
  }

  const api = { GAME_VERSION, STATS, STAT_KEYS, STAGES, LENGTHS, MILESTONES, CARDS, ENGINE_FLAGS, statName, stageOf, roll, checkEvent, checkEvents, createEngine };
  root.LifeGame = api;

  if (typeof document === 'undefined') return;

  /* ============================== 第二部分：畫面 ============================== */

  const $ = s => document.querySelector(s);
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem('mylife_' + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('mylife_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem('mylife_' + k); } catch (e) { /* 無法使用本機儲存時，遊戲仍可玩，只是不能續玩 */ } }
  };
  const num = n => (Math.abs(n) >= 100 ? Math.round(n) : round1(n)).toLocaleString('zh-TW');
  const wan = n => num(n) + ' 萬元';
  const signed = n => (n > 0 ? '＋' : n < 0 ? '−' : '') + num(Math.abs(n));

  const app = $('#app');
  let engine = null, S = null, lockUntil = 0;
  const setting = Object.assign({ length: 'standard', mode: 'random', seed: '' }, store.get('settings'));
  let draft = null;

  /* ---------- 圖示 ---------- */
  const ICONS = {
    health: '<path d="M12 21S3 14.500 3 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9 2.500C21 14.500 12 21 12 21z"/>',
    skill: '<path d="M12 6C9 4 6 4 3 4.500V19c3-.5 6-.5 9 1.500 3-2 6-2 9-1.500V4.500C18 4 15 4 12 6zm-1 2.500v9M13 8.500v9" /><path d="M12 6.500V20" stroke="#fff" stroke-width="1.500"/>',
    social: '<circle cx="8" cy="8" r="4"/><circle cx="17" cy="9" r="3"/><path d="M1 20c0-5 3-7 7-7s7 2 7 7zM16 13.500c4 0 7 1.500 7 6.500h-6c0-3-.500-5-1-6.500z"/>',
    happy: '<circle cx="12" cy="12" r="10"/><path d="M7.500 13.500c2 4 7 4 9 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="8.500" cy="9.500" r="1.400" fill="#fff"/><circle cx="15.500" cy="9.500" r="1.400" fill="#fff"/>',
    finance: '<path d="M4 12a8 6.500 0 0 1 13-5l3-1.500-.500 4 2.500 2v4l-3 1-1.500 4h-3l-.500-2h-4l-.500 2h-3L5.500 17A7 7 0 0 1 4 12z"/><path d="M9 8.500h4" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>',
    money: '<circle cx="12" cy="12" r="10"/><path d="M12 6v12M8.500 9.500h7M8.500 14.500h7" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
    lock: '<path d="M6 10V8a6 6 0 0 1 12 0v2h1v11H5V10zm3 0h6V8a3 3 0 0 0-6 0z"/>',
    star: '<path d="M12 2l3 6.500 7 .900-5.200 4.800L18.200 21 12 17.500 5.800 21l1.400-6.800L2 9.400l7-.900z"/>',
    echo: '<path d="M12 3a9 9 0 1 0 9 9h-3a6 6 0 1 1-6-6v3l5-4.500L12 0z"/>'
  };
  const icon = (n, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[n]}</svg>`;

  /* ---------- 角色 ---------- */
  const LOOKS = {
    skin: ['#ffdcc0', '#f3c199', '#d99a6c', '#a86b43'],
    hair: ['#26252b', '#4a3026', '#7a4a2b', '#b5532f'],
    style: [['short', '短髮'], ['bob', '鮑伯頭'], ['tail', '馬尾'], ['curly', '捲髮'], ['bun', '丸子頭']],
    cloth: ['#e4572e', '#2a9d8f', '#f2a516', '#5b7fdb', '#c85a93']
  };
  const FORMS = {
    child: { head: 37, legs: 40, body: 56, w: 56 }, teen: { head: 33, legs: 68, body: 70, w: 58 },
    adult: { head: 31, legs: 82, body: 78, w: 64 }, middle: { head: 31, legs: 78, body: 80, w: 76 }, elder: { head: 31, legs: 62, body: 74, w: 70 }
  };
  const APRON = ['job_chef', 'job_shop', 'job_service', 'major_craft'], TOOL = ['job_electrician', 'job_mechanic', 'job_driver'], TAG = ['job_engineer', 'job_office', 'job_public', 'job_teacher', 'job_social'];
  function person(look, form, x, y, scale, opt = {}) {
    const f = FORMS[form], skin = LOOKS.skin[look.skin || 0], cloth = LOOKS.cloth[look.cloth || 0], style = LOOKS.style[look.style || 0][0];
    const base = LOOKS.hair[look.hair || 0], hair = form === 'elder' ? '#e3e6e8' : base, r = f.head;
    const hip = -f.legs, sh = hip - f.body, hy = sh - r + 3, w = f.w, job = opt.job || '';
    const pants = form === 'teen' ? '#2f4a7a' : form === 'child' ? '#3b6ea8' : form === 'elder' ? '#7a6a5c' : '#38485c';
    const top = form === 'teen' ? '#ffffff' : cloth, ink = '#3a2a26';
    const smile = opt.mood === 'low' ? `<path d="M-7 ${hy + 16}q7 -4 14 0" fill="none" stroke="${ink}" stroke-width="2.500" stroke-linecap="round"/>` : `<path d="M-9 ${hy + 12}q9 10 18 0" fill="#b8433a" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`;
    const back = {
      short: '', curly: `<circle cx="${-r + 2}" cy="${hy}" r="13"/><circle cx="${r - 2}" cy="${hy}" r="13"/>`,
      bob: `<path d="M${-r - 4} ${hy - 4}a${r + 4} ${r + 4} 0 0 1 ${2 * r + 8} 0v${r + 2}q-${r + 4} 8 -${2 * r + 8} 0z"/>`,
      tail: `<path d="M${r - 10} ${hy - 18}q34 4 24 52q-14 -4 -16 -30z"/>`, bun: `<circle cx="0" cy="${hy - r - 7}" r="13"/>`
    }[style];
    const front = {
      short: `<path d="M${-r - 1} ${hy - 2}a${r + 1} ${r + 2} 0 0 1 ${2 * r + 2} 0q-8 -4 -12 -14q-18 8 -34 4q-10 0 -16 10z"/>`,
      bob: `<path d="M${-r - 2} ${hy + 2}V${hy - 4}a${r + 2} ${r + 3} 0 0 1 ${2 * r + 4} 0v6q-4 -10 -8 -12h-${2 * r - 12}q-5 2 -8 12z"/>`,
      tail: `<path d="M${-r - 1} ${hy}a${r + 1} ${r + 2} 0 0 1 ${2 * r + 2} 0q-14 -4 -26 -18q-14 16 -${2 * r - 24} 18z"/>`,
      curly: [-1, -.55, 0, .55, 1].map(i => `<circle cx="${i * r * .86}" cy="${hy - r * (1.02 - Math.abs(i) * .5)}" r="13"/>`).join(''),
      bun: `<path d="M${-r - 1} ${hy - 1}a${r + 1} ${r + 2} 0 0 1 ${2 * r + 2} 0q-12 -14 -${r + 1} -16q-20 2 -${r + 1} 16z"/>`
    }[style];
    const arm = (s, dx, dy) => `<path d="M${s * (w / 2 - 6)} ${sh + 14}q${s * 16} ${f.body * .3} ${s * dx} ${f.body * dy}" fill="none" stroke="${top === '#ffffff' ? '#f4f7f8' : cloth}" stroke-width="15" stroke-linecap="round"/><circle cx="${s * (w / 2 - 6 + dx)}" cy="${sh + 14 + f.body * dy + 5}" r="8" fill="${skin}"/>`;
    const wave = `<path d="M${w / 2 - 6} ${sh + 14}q26 -4 26 -34" fill="none" stroke="${top === '#ffffff' ? '#f4f7f8' : cloth}" stroke-width="15" stroke-linecap="round"/><circle cx="${w / 2 + 20}" cy="${sh - 26}" r="8.500" fill="${skin}"/>`;
    let extra = '';
    if (form === 'child') extra = `<path d="M${-w / 2 + 11} ${sh + 2}v${f.body * .6}M${w / 2 - 11} ${sh + 2}v${f.body * .6}" stroke="#ffc93c" stroke-width="7" stroke-linecap="round"/>`;
    if (form === 'teen') extra = `<path d="M-12 ${sh + 1}l12 13l12 -13" fill="none" stroke="${cloth}" stroke-width="5"/><path d="M-3 ${sh + 14}h6l3 22l-6 7l-6 -7z" fill="${cloth}"/>`;
    if (form === 'middle') extra = `<path d="M0 ${sh + 2}v${f.body - 4}" stroke="#fff" stroke-width="13"/><path d="M-7 ${sh + 2}v${f.body - 4}M7 ${sh + 2}v${f.body - 4}" stroke="${ink}" stroke-opacity=".25" stroke-width="2"/>`;
    if (form === 'elder') extra = `<path d="M-13 ${sh + 1}l13 26l13 -26" fill="#fff"/><path d="M0 ${sh + 27}v${f.body - 30}" stroke="${ink}" stroke-opacity=".3" stroke-width="2"/><circle cx="6" cy="${sh + 40}" r="2.500" fill="#fff"/><circle cx="6" cy="${sh + 54}" r="2.500" fill="#fff"/>`;
    if (APRON.includes(job)) extra += `<path d="M-15 ${sh + 18}h30v18h8v${f.body - 30}h-46v-${f.body - 30}h8z" fill="#fff8e6" stroke="${ink}" stroke-opacity=".2"/><path d="M-10 ${sh + 48}h20" stroke="#e4572e" stroke-width="3"/>`;
    if (TOOL.includes(job)) extra += `<rect x="${-w / 2}" y="${hip - 10}" width="${w}" height="10" fill="#6b4a2b"/><rect x="${w / 2 - 20}" y="${hip - 8}" width="15" height="20" rx="3" fill="#a8743f"/>`;
    if (TAG.includes(job)) extra += `<path d="M-10 ${sh + 2}l10 34l10 -34" fill="none" stroke="#ffd35c" stroke-width="3"/><rect x="-8" y="${sh + 34}" width="16" height="20" rx="2" fill="#fff" stroke="${ink}" stroke-opacity=".3"/>`;
    const glasses = form === 'elder' || opt.glasses ? `<g fill="#fff" fill-opacity=".35" stroke="${ink}" stroke-width="2"><circle cx="-12" cy="${hy + 1}" r="8.500"/><circle cx="12" cy="${hy + 1}" r="8.500"/><path d="M-3.500 ${hy}h7"/></g>` : '';
    const wrinkles = form === 'elder' ? `<path d="M-23 ${hy + 10}q3 5 7 5M23 ${hy + 10}q-3 5 -7 5" fill="none" stroke="${ink}" stroke-opacity=".35" stroke-width="2"/>` : '';
    const grey = form === 'middle' ? `<path d="M${-r + 1} ${hy - 3}q2 -14 10 -21M${r - 1} ${hy - 3}q-2 -14 -10 -21" fill="none" stroke="#c9cdd0" stroke-width="4" stroke-linecap="round"/>` : '';
    const hat = job === 'job_farmer' ? `<path d="M-52 ${hy - 13}q52 -58 104 0q-52 14 -104 0z" fill="#e9c46a" stroke="#b98a2e" stroke-width="2"/>` : '';
    return `<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cx="0" cy="2" rx="${w * .75}" ry="7" fill="#17414a" opacity=".18"/>
      <g fill="${hair}">${back}</g>
      <path d="M${-w / 4} ${hip - 6}V-6M${w / 4} ${hip - 6}V-6" stroke="${pants}" stroke-width="${w * .36}" stroke-linecap="butt"/>
      <path d="M${-w / 4 - 11} 0q0 -12 12 -12h9v12zM${w / 4 + 11} 0q0 -12 -12 -12h-9v12z" fill="${ink}"/>
      ${arm(-1, 11, .56)}${opt.wave ? wave : arm(1, 11, .56)}
      <path d="M-9 ${sh + 6}v-14h18v14z" fill="${skin}"/>
      <path d="M${-w / 2} ${hip + 2}V${sh + 18}q0 -18 18 -18h${w - 36}q18 0 18 18V${hip + 2}z" fill="${top}"${top === '#ffffff' ? ' stroke="#cfdadd" stroke-width="1.500"' : ''}/>${extra}
      <circle cx="${-r}" cy="${hy + 4}" r="6" fill="${skin}"/><circle cx="${r}" cy="${hy + 4}" r="6" fill="${skin}"/>
      <ellipse cx="0" cy="${hy}" rx="${r}" ry="${r * 1.02}" fill="${skin}"/>
      <circle cx="-20" cy="${hy + 11}" r="5" fill="#ef7f6b" opacity=".45"/><circle cx="20" cy="${hy + 11}" r="5" fill="#ef7f6b" opacity=".45"/>
      <ellipse cx="-12" cy="${hy + 1}" rx="3.400" ry="4.600" fill="${ink}"/><ellipse cx="12" cy="${hy + 1}" rx="3.400" ry="4.600" fill="${ink}"/>
      ${smile}${wrinkles}<g fill="${hair}">${front}</g>${grey}${glasses}${hat}
      ${form === 'elder' && opt.cane !== false ? `<path d="M${-w / 2 - 9} -1V${hip - 26}q0 -13 -13 -11" fill="none" stroke="#9a6233" stroke-width="5" stroke-linecap="round"/>` : ''}</g>`;
  }
  const catSvg = (x, y) => `<g transform="translate(${x} ${y})"><path d="M26 -10q22 -4 14 -30" fill="none" stroke="#e08a3c" stroke-width="7" stroke-linecap="round"/><ellipse cx="6" cy="-15" rx="25" ry="15" fill="#f0a04b"/><path d="M-32 -48l6 12h12l6 -12l3 22q0 14 -15 14t-15 -14z" fill="#f0a04b"/><circle cx="-26" cy="-26" r="2.500" fill="#3a2a26"/><circle cx="-14" cy="-26" r="2.500" fill="#3a2a26"/><path d="M-22 -21h4l-2 3z" fill="#e4572e"/><path d="M-10 0v-10M18 0v-10" stroke="#f0a04b" stroke-width="8" stroke-linecap="round"/></g>`;

  /* ---------- 場景（800×400，地面在 y=340） ---------- */
  const SKY = [['#7fd3e6', '#e8f8ee'], ['#74c9ee', '#dff4f7'], ['#6fc4e8', '#fdf0cf'], ['#7bcbe2', '#fff0c4'], ['#69c0e0', '#e9f7e6'], ['#8fd0dc', '#ffe9b8'], ['#f9c784', '#ffeccf'], ['#f7b58c', '#ffe3c2']];
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9"><circle cx="0" cy="0" r="20"/><circle cx="24" cy="-10" r="26"/><circle cx="52" cy="0" r="19"/><rect x="-14" y="0" width="80" height="19" rx="9"/></g>`;
  const tree = (x, y, s, c = '#3f9d5a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0q4 -40 -4 -70h22q-8 30 -4 70z" fill="#8a5a35"/><circle cx="0" cy="-92" r="38" fill="${c}"/><circle cx="-28" cy="-74" r="26" fill="${c}"/><circle cx="30" cy="-74" r="27" fill="${c}"/><circle cx="-10" cy="-102" r="13" fill="#fff" opacity=".18"/></g>`;
  const win = (x, y, w, h, c = '#fff3c9') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/>`;
  const BACK = {
    region_north: `<path d="M0 270q120 -110 260 -40q110 -90 250 -10q140 -90 290 10v170H0z" fill="#7dbf9a"/>${[[40, 150, 50], [98, 190, 44], [150, 120, 56], [560, 170, 48], [614, 110, 58], [680, 160, 46], [734, 195, 50]].map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="${345 - y}" fill="${['#f6e3c5', '#e9b89b', '#cfe3e6'][i % 3]}"/>` + [0, 1, 2, 3].map(r => win(x + 8, y + 14 + r * 32, 12, 16, '#5fa3ad') + win(x + w - 20, y + 14 + r * 32, 12, 16, '#5fa3ad')).join('')).join('')}`,
    region_central: `<path d="M0 230L110 120l70 60l110 -120l120 130l90 -90l130 120l80 -60l90 80v160H0z" fill="#6fae9f"/><path d="M0 290q200 -80 400 -20t400 -20v150H0z" fill="#93cb83"/>${[60, 130, 620, 700].map((x, i) => `<path d="M${x - 8} 285l33 -26l33 26z" fill="${i % 2 ? '#c44d34' : '#d9693f'}"/><rect x="${x}" y="284" width="50" height="58" fill="#fbe9cf"/>${win(x + 8, 298, 13, 15, '#5fa3ad')}${win(x + 29, 298, 13, 15, '#5fa3ad')}`).join('')}`,
    region_south: `<path d="M0 275q200 -50 420 -20t380 -10v150H0z" fill="#a5d37b"/><path d="M0 300h800v45H0z" fill="#c9df72"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<path d="M${i * 100 - 30} 345l40 -45" stroke="#8dbb4e" stroke-width="4"/>`).join('')}${[70, 700, 760].map((x, i) => `<g transform="translate(${x} 335) scale(${1 - i * .12})"><path d="M-4 0q8 -70 0 -140h8q8 70 2 140z" fill="#a9774a"/>${[-70, -35, 0, 35, 70].map(a => `<path transform="translate(0 -140) rotate(${a})" d="M0 4q-12 -30 0 -62q12 32 0 62z" fill="#3a9a55"/>`).join('')}</g>`).join('')}`,
    region_east: `<path d="M0 225h800v120H0z" fill="#2fa3b8"/>${[245, 268, 292].map((y, i) => `<path d="M${120 + i * 70} ${y}h110M${430 - i * 50} ${y + 8}h130" stroke="#bfeaf0" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M800 90q-70 10 -100 80q-60 20 -80 90q-50 30 -60 90h240z" fill="#4f9c74"/><path d="M800 180q-60 30 -80 90l-50 75h130z" fill="#6db583"/><path d="M130 236l12 -30v30zM146 236v-38l22 38z" fill="#fff"/><path d="M120 238h58l-10 12h-38z" fill="#e4572e"/>`
  };
  const FRONT = [
    // 國小
    `<rect x="230" y="190" width="350" height="152" fill="#fdf1d8"/><path d="M215 190h380l-18 -26H233z" fill="#d9603b"/><rect x="375" y="140" width="60" height="202" fill="#fbe3b8"/><path d="M365 142l40 -30l40 30z" fill="#d9603b"/><circle cx="405" cy="172" r="15" fill="#fff" stroke="#17414a" stroke-width="3"/><path d="M405 172v-9M405 172h7" stroke="#17414a" stroke-width="3"/>${[250, 295, 455, 500, 545].map(x => win(x, 206, 26, 32, '#8fd0dc') + win(x, 262, 26, 32, '#8fd0dc')).join('')}<path d="M388 342v-54a17 17 0 0 1 34 0v54z" fill="#2f7f74"/>${tree(660, 345, 1)}`,
    // 國中
    `<rect x="190" y="150" width="420" height="192" fill="#f3f0e4"/><path d="M190 150h420v14H190z" fill="#2a9d8f"/>${[0, 1, 2].map(r => `<path d="M190 ${214 + r * 48}h420" stroke="#2a9d8f" stroke-width="6"/>` + [0, 1, 2, 3, 4, 5, 6].map(c => win(206 + c * 58, 172 + r * 48, 40, 28, '#8fd0dc')).join('')).join('')}<path d="M690 345v-150h70" fill="none" stroke="#e4572e" stroke-width="7"/><rect x="712" y="165" width="66" height="44" fill="#fff" stroke="#17414a" stroke-width="4"/><path d="M728 212l6 26h18l6 -26" fill="none" stroke="#e4572e" stroke-width="4"/>${tree(110, 345, .9)}`,
    // 高中職
    `<rect x="150" y="170" width="250" height="172" fill="#f7dcc0"/><rect x="400" y="205" width="250" height="137" fill="#dfe9e6"/><path d="M400 205l42 -30v30l42 -30v30l42 -30v30l42 -30v30l42 -30v30h40z" fill="#5b7f8c"/>${[0, 1].map(r => [0, 1, 2, 3].map(c => win(168 + c * 58, 190 + r * 60, 38, 38, '#74b8c6')).join('')).join('')}<rect x="440" y="240" width="90" height="102" fill="#3c5a66"/><path d="M440 262h90M440 284h90M440 306h90" stroke="#577a87" stroke-width="3"/><circle cx="590" cy="272" r="22" fill="none" stroke="#f2a516" stroke-width="10" stroke-dasharray="9 5"/><circle cx="590" cy="272" r="14" fill="#f2a516"/>${tree(720, 345, 1.050)}`,
    // 大學
    `<path d="M200 342V190h400v152z" fill="#c9694c"/><path d="M185 192L400 112l215 80z" fill="#a94f37"/>${[225, 285, 485, 545].map(x => `<path d="M${x} 300v-62a17 17 0 0 1 34 0v62z" fill="#ffe9b8"/>`).join('')}<path d="M358 342v-90a42 42 0 0 1 84 0v90z" fill="#5f2e22"/><circle cx="400" cy="168" r="17" fill="#ffe9b8"/>${tree(110, 345, 1.150)}${tree(700, 345, 1.150, '#4fae5e')}`,
    // 工作街道（騎樓、招牌、機車）
    `<rect x="110" y="110" width="180" height="232" fill="#f7d9b0"/><rect x="290" y="80" width="190" height="262" fill="#cfe5df"/><rect x="480" y="125" width="200" height="217" fill="#f2c1a5"/>${[128, 180, 232].map(x => win(x, 130, 36, 42) + win(x, 190, 36, 42)).join('')}${[308, 362, 416].map(x => win(x, 100, 40, 44, '#fff') + win(x, 164, 40, 44, '#fff')).join('')}${[498, 556, 614].map(x => win(x, 145, 40, 40) + win(x, 200, 40, 36)).join('')}<path d="M110 248h570v18H110z" fill="#17414a" opacity=".75"/><path d="M120 266h50v76h-50zM300 266h60v76h-60zM500 266h60v76h-60z" fill="#7f5b45" opacity=".6"/><rect x="272" y="140" width="26" height="92" rx="4" fill="#e4572e"/><rect x="466" y="120" width="26" height="100" rx="4" fill="#f2a516"/><circle cx="285" cy="160" r="7" fill="#fff"/><path d="M279 178h12M279 192h12M279 206h12M473 140h12M473 158h12M473 176h12" stroke="#fff" stroke-width="4"/><g transform="translate(700 342)"><circle cx="-32" cy="-11" r="12" fill="#26343b"/><circle cx="34" cy="-11" r="12" fill="#26343b"/><path d="M-46 -18q4 -26 34 -24h16l12 14h12l-6 -40h10l12 50h-60z" fill="#2a9d8f"/><path d="M-34 -46h34v8h-34z" fill="#26343b"/></g>`,
    // 中年的家（公寓與鐵窗花）
    `<rect x="180" y="100" width="440" height="242" fill="#f9e2bf"/><path d="M170 100h460v14H170z" fill="#c85a3c"/>${[0, 1].map(r => [0, 1, 2].map(c => { const x = 206 + c * 140, y = 132 + r * 100; return win(x, y, 104, 66, '#8fd0dc') + `<path d="M${x} ${y}h104v66h-104zM${x + 52} ${y}v66M${x} ${y + 33}h104" fill="none" stroke="#2f7f74" stroke-width="4"/><circle cx="${x + 26}" cy="${y + 33}" r="12" fill="none" stroke="#2f7f74" stroke-width="4"/><circle cx="${x + 78}" cy="${y + 33}" r="12" fill="none" stroke="#2f7f74" stroke-width="4"/><path d="M${x - 4} ${y + 66}h112v9H${x - 4}z" fill="#c85a3c"/><circle cx="${x + 16}" cy="${y + 60}" r="8" fill="#3f9d5a"/><circle cx="${x + 34}" cy="${y + 61}" r="7" fill="#e4572e"/>`; }).join('')).join('')}${tree(110, 345, 1.100)}${tree(705, 345, .95)}`,
    // 公園大榕樹
    `<g transform="translate(560 345)"><path d="M-30 0q20 -60 -8 -130h76q-26 70 -4 130z" fill="#8a5a35"/><path d="M-60 -120v70M-84 -110v50M66 -118v72M92 -108v44" stroke="#a9774a" stroke-width="5" stroke-linecap="round"/><ellipse cx="0" cy="-170" rx="160" ry="72" fill="#3f9d5a"/><ellipse cx="-60" cy="-196" rx="82" ry="48" fill="#57b36c"/><ellipse cx="66" cy="-190" rx="70" ry="42" fill="#57b36c"/></g><g fill="#b5713c"><rect x="110" y="296" width="150" height="11" rx="4"/><rect x="110" y="264" width="150" height="11" rx="4"/><rect x="122" y="264" width="9" height="80"/><rect x="239" y="264" width="9" height="80"/></g>`,
    // 晚年的院子
    `<rect x="170" y="200" width="380" height="142" fill="#e9b58d"/><path d="M140 204q40 -6 60 -46h320q20 40 60 46z" fill="#b5482f"/><path d="M200 158h320" stroke="#8f3522" stroke-width="7"/><path d="M325 342v-104h70v104z" fill="#8a3f2c"/><path d="M360 238v104" stroke="#e9b58d" stroke-width="3"/><path d="M314 230h11v112h-11zM395 230h11v112h-11zM314 222h92v12h-92z" fill="#d94a36"/>${win(210, 236, 70, 54, '#ffe9b8')}${win(440, 236, 70, 54, '#ffe9b8')}<path d="M210 236h70v54h-70zM233 236v54M257 236v54M440 236h70v54h-70zM463 236v54M487 236v54" fill="none" stroke="#2f7f74" stroke-width="4"/>${tree(680, 345, 1.150, '#4fae5e')}<g fill="#e4572e"><circle cx="655" cy="262" r="7"/><circle cx="690" cy="240" r="7"/><circle cx="712" cy="268" r="7"/></g>`
  ];
  const END_ART = {
    stage: `<path d="M0 0h800v400H0z" fill="#8c2f4a"/><path d="M0 0h800v50q-66 40 -133 0t-133 0t-134 0t-133 0t-133 0t-134 0z" fill="#e4572e"/><path d="M400 20L190 345h420z" fill="#ffe9a8" opacity=".5"/>`,
    sunrise: `<circle cx="400" cy="250" r="150" fill="#fff" opacity=".35"/><circle cx="400" cy="250" r="95" fill="#ffd35c"/>${['#e4572e', '#f2a516', '#ffe066', '#3f9d5a', '#3f8fc4'].map((c, i) => `<path d="M${60 + i * 16} 345a${340 - i * 16} ${290 - i * 16} 0 0 1 ${680 - i * 32} 0" fill="none" stroke="${c}" stroke-width="15" opacity=".8"/>`).join('')}`
  };
  const familyLook = (look, n) => ({ skin: look.skin, hair: ((look.hair || 0) + n) % 4, style: ((look.style || 0) + n * 2 + 1) % 5, cloth: ((look.cloth || 0) + n + 1) % 5 });
  function sceneSvg(S, label, art) {
    const stage = stageOf(S.age), sky = SKY[stage], region = CARDS.region.find(c => has(S, c.id));
    const st = STAGES[stage], job = engine.jobOf(S), mood = S.stats.happy < 42 ? 'low' : 'good';
    const id = 'sky' + Math.floor(S.age) + (art || '');
    const people = [];
    if (has(S, 'partner')) people.push(person(familyLook(S.look, 1), st.look, 505, 366, .92, { cane: false }));
    const kid = (flag, x, n) => { if (!has(S, flag)) return; const a = S.age - S.flags[flag]; people.push(person(familyLook(S.look, n), a < 13 ? 'child' : a < 20 ? 'teen' : 'adult', x, 372, a < 5 ? .62 : a < 13 ? .82 : .9)); };
    kid('child', 285, 2); kid('child2', 215, 3);
    if (has(S, 'grandchild')) people.push(person(familyLook(S.look, 4), 'child', 585, 374, .78));
    if (has(S, 'pet')) people.push(catSvg(130, 372));
    return `<svg class="scene" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${esc(label)}">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
      <rect width="800" height="400" fill="url(#${id})"/><circle cx="${stage > 5 ? 610 : 640}" cy="${stage > 5 ? 120 : 70}" r="${stage > 5 ? 46 : 36}" fill="#fff1a8"/>${cloud(90, 70, 1)}${cloud(480, 46, .7)}
      ${END_ART[art] || BACK[region ? region.id : 'region_central'] + FRONT[stage]}
      <path d="M0 340h800v60H0z" fill="${art === 'stage' ? '#5a3a2a' : '#e8c98f'}"/><path d="M0 340h800" stroke="#17414a" stroke-opacity=".15" stroke-width="4"/>
      ${people.join('')}${person(S.look, st.look, 400, 376, 1.050, { job: job && job.id, mood, wave: !!art })}</svg>`;
  }
  function heroSvg() {
    const L = { skin: 1, hair: 0, style: 1, cloth: 0 }, forms = ['child', 'teen', 'adult', 'middle', 'elder'];
    return `<svg class="hero" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" role="img" aria-label="同一個人從小孩、青少年、成年、中年到老年，走在有山有海的小路上">
      <defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fcbe0"/><stop offset="1" stop-color="#fff0c4"/></linearGradient></defs>
      <rect width="1200" height="520" fill="url(#hs)"/><circle cx="985" cy="110" r="62" fill="#fff1a8"/>${cloud(110, 90, 1.200)}${cloud(620, 60, .9)}${cloud(820, 160, .6)}
      <path d="M0 330L150 170l90 80l150 -170l170 190l120 -110l150 140l110 -70l260 140v200H0z" fill="#6fae9f"/><path d="M370 100l20 -20l22 24l-16 14l-10 -8z" fill="#fff"/>
      <path d="M700 330h500v120H700z" fill="#2fa3b8"/><path d="M900 356h90M1040 372h110M820 380h80" stroke="#bfeaf0" stroke-width="5" stroke-linecap="round"/><path d="M1052 340l14 -40v40zM1070 340v-52l30 52z" fill="#fff"/><path d="M1040 342h72l-12 14h-48z" fill="#e4572e"/>
      <path d="M0 400q300 -110 640 -40t560 20v140H0z" fill="#93cb83"/><path d="M0 460q320 -70 620 -30t580 -30v120H0z" fill="#e8c98f"/>
      <g transform="translate(60 0)">${[90, 150].map((x, i) => `<path d="M${x - 8} 352l36 -28l36 28z" fill="#d9603b"/><rect x="${x}" y="350" width="56" height="52" fill="#fdf1d8"/>${win(x + 9, 364, 14, 16, '#5fa3ad')}${win(x + 33, 364, 14, 16, '#5fa3ad')}`).join('')}</g>${tree(560, 402, .8)}${tree(1130, 420, 1.100)}
      <g transform="translate(700 0)"><path d="M-420 402h330v-26q0 -10 -12 -10h-306q-12 0 -12 10z" fill="#e4572e"/><path d="M-420 390h330" stroke="#ffe9b8" stroke-width="5"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => win(-405 + i * 39, 372, 24, 13, '#dff4f7')).join('')}</g>
      ${forms.map((f, i) => person(L, f, 190 + i * 205, 492 - [0, 8, 10, 6, 0][i], 1.120, { wave: i === 0, job: i === 2 ? 'job_shop' : '' })).join('')}</svg>`;
  }

  /* ---------- 共用畫面 ---------- */
  function show(html, cls = '') {
    app.className = cls;
    app.innerHTML = html;
    lockUntil = performance.now() + 350; // 剛換畫面時短暫不接受點擊，避免連點跳題
    window.scrollTo(0, 0);
    const card = app.querySelector('.event'); // 小螢幕上，題目放不下時自動捲到題目
    if (card && window.innerWidth <= 900 && card.getBoundingClientRect().bottom > window.innerHeight) window.scrollTo(0, card.getBoundingClientRect().top - app.querySelector('.hud').offsetHeight - 8);
    const h = app.querySelector('[data-focus]');
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  const save = () => { if (S) store.set('save', S); };
  function problemBox() {
    if (!engine || !engine.errors.length) return '';
    return `<details class="problem" open><summary>有 ${engine.errors.length} 個事件格式有誤，已自動跳過（其他事件可以正常遊玩）</summary><ul>${engine.errors.map(e => `<li><b>${esc(e.id)}</b>：${e.messages.map(esc).join('；')}</li>`).join('')}</ul></details>`;
  }
  function fatal(title, detail) {
    show(`<main class="page narrow"><h1 data-focus>${esc(title)}</h1><p>${esc(detail)}</p><p>請老師或開發者執行 <code>node tools/check-events.mjs</code>，工具會指出是哪一個事件、哪一行。</p><button class="btn" data-do="reload">重新載入</button></main>`);
  }

  /* ---------- 首頁 ---------- */
  function home() {
    const saved = engine.restore(store.get('save')), found = (store.get('endings') || []).filter(id => engine.endings.some(e => e.id === id));
    S = null;
    show(`<main class="home">${heroSvg()}<div class="home-panel"><h1 data-focus>我的人生我選擇</h1>
      <p>從出生到八十五歲，每個選擇都有得到，也有放下。沒有標準答案，走出來的就是你的路。</p>
      <div class="row">${saved && saved.phase !== 'end' ? `<button class="btn main" data-do="continue">繼續 ${esc(saved.nick)} 的人生（${saved.age} 歲）</button><button class="btn" data-do="setup">開始新的人生</button>` : `<button class="btn main" data-do="setup">開始新的人生</button>`}
      ${saved && saved.phase === 'end' ? '<button class="btn" data-do="continue">看上次的結果</button>' : ''}<button class="btn plain" data-do="teacher">老師討論頁</button></div>
      <p class="small">不用登入，進度只存在這台裝置的瀏覽器裡。${found.length ? `你已經遇見 ${found.length}／${engine.endings.length} 種結局。` : ''}</p>${problemBox()}</div></main>`, 'is-home');
  }

  /* ---------- 開局設定 ---------- */
  const NICKS = ['小海豚', '阿榕', '山豬寶', '雲朵', '芒果冰', '石虎', '小番薯', '飛魚', '樹懶君', '星星糖'];
  const any = a => a[Math.floor(Math.random() * a.length)];
  function setup() {
    draft = { nick: any(NICKS), look: { skin: 1, hair: 0, style: 0, cloth: 1 }, cards: { region: null, family: null, talent: null } };
    lookStep();
  }
  function lookStep() {
    const l = draft.look, sw = (k, name) => `<fieldset><legend>${name}</legend><div class="swatches">${LOOKS[k].map((c, i) => `<label class="swatch"><input type="radio" name="${k}" value="${i}" ${l[k] === i ? 'checked' : ''}><span style="background:${c}"></span><b class="sr">${name} ${i + 1}</b></label>`).join('')}</div></fieldset>`;
    show(`<main class="page"><p class="step">第 1 步，共 3 步</p><h1 data-focus>你的角色是誰？</h1><div class="look">
      <div class="mirror" id="mirror"></div><div>
      <label class="field" for="nick">幫角色取一個暱稱（請不要用真實姓名）</label><div class="row"><input id="nick" maxlength="8" autocomplete="off" value="${esc(draft.nick)}"><button class="btn" data-do="dice-nick">換一個</button></div>
      <fieldset><legend>髮型</legend><div class="chips">${LOOKS.style.map(([, n], i) => `<label class="chip"><input type="radio" name="style" value="${i}" ${l.style === i ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
      ${sw('hair', '髮色')}${sw('skin', '膚色')}${sw('cloth', '衣服顏色')}</div></div>
      <div class="row end"><button class="btn plain" data-do="home">回首頁</button><button class="btn main" data-do="to-cards">下一步：抽起始卡</button></div></main>`);
    mirror();
  }
  function mirror() { $('#mirror').innerHTML = `<svg viewBox="0 0 300 260" role="img" aria-label="角色預覽：小時候與長大後">${person(draft.look, 'child', 92, 244, 1.050, { wave: true })}${person(draft.look, 'adult', 212, 244, 1.050)}</svg>`; }
  function cardStep() {
    const kinds = [['region', '生活地區'], ['family', '家庭資源'], ['talent', '興趣天賦']], ready = kinds.every(([k]) => draft.cards[k]);
    const y = window.scrollY;
    show(`<main class="page"><p class="step">第 2 步，共 3 步</p><h1 data-focus>抽三張起始卡</h1><p>沒有人能決定自己出生在哪裡。每張卡都有優點，也有限制；它會影響機會，但不會決定你的人生。</p>
      <div class="row"><button class="btn main" data-do="draw-cards">隨機抽三張</button><span class="small">或是在下面自己選</span></div>
      ${kinds.map(([k, n]) => `<fieldset class="deck"><legend>${n}</legend><div class="cards">${CARDS[k].map(c => `<label class="card"><input type="radio" name="card-${k}" value="${c.id}" ${draft.cards[k] === c.id ? 'checked' : ''}><span class="face"><b>${c.name}</b><span class="pro">優點：${c.pro}</span><span class="con">限制：${c.con}</span></span></label>`).join('')}</div></fieldset>`).join('')}
      <div class="row end sticky"><button class="btn plain" data-do="to-look">上一步</button><button class="btn main" data-do="to-mode" id="card-next" ${ready ? '' : 'disabled'}>${ready ? '下一步：選遊玩長度' : '請先選好三張卡'}</button></div></main>`);
    if (draft.scroll) window.scrollTo(0, y);
  }
  function modeFields() {
    return `<fieldset><legend>遊玩長度</legend><div class="cards">${Object.entries(LENGTHS).map(([k, l]) => `<label class="card"><input type="radio" name="length" value="${k}" ${setting.length === k ? 'checked' : ''}><span class="face"><b>${l.name}</b><span>約 ${l.total} 個選擇</span><span>${l.time}</span></span></label>`).join('')}</div></fieldset>
      <fieldset><legend>題目怎麼抽</legend><div class="cards two"><label class="card"><input type="radio" name="mode" value="class" ${setting.mode === 'class' ? 'checked' : ''}><span class="face"><b>全班相同種子</b><span>輸入一樣的班級密碼，大家會遇到相同的共同事件，方便一起討論。</span></span></label>
      <label class="card"><input type="radio" name="mode" value="random" ${setting.mode === 'random' ? 'checked' : ''}><span class="face"><b>每個人隨機</b><span>每次都抽到不同的事件，適合重玩比較。</span></span></label></div></fieldset>
      <div id="seed-box" ${setting.mode === 'class' ? '' : 'hidden'}><label class="field" for="seed">班級密碼（老師公布的數字或文字）</label><input id="seed" maxlength="20" autocomplete="off" value="${esc(setting.seed)}" placeholder="例如 601"></div>`;
  }
  function modeStep() {
    show(`<main class="page"><p class="step">第 3 步，共 3 步</p><h1 data-focus>這次要玩多久？</h1><p>不管選哪一種，都會從出生一路走到八十五歲。</p>${modeFields()}
      <p class="warn" id="warn" role="alert"></p><div class="row end"><button class="btn plain" data-do="to-cards">上一步</button><button class="btn main" data-do="start">出生吧！</button></div>
      ${store.get('save') ? '<p class="small right">開始後，這台裝置上次的進度會被新的人生取代。</p>' : ''}</main>`);
  }
  function begin() {
    const seed = setting.mode === 'class' ? setting.seed.trim() : 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    if (!seed) { $('#warn').textContent = '請先輸入班級密碼，或改選「每個人隨機」。'; $('#seed').focus(); return; }
    store.set('settings', setting);
    S = engine.newGame({ nick: draft.nick, look: draft.look, cards: draft.cards, length: setting.length, mode: setting.mode, seed });
    save(); render();
  }

  /* ---------- 遊戲畫面 ---------- */
  const deltaChips = (d, money, big) => {
    const out = STAT_KEYS.filter(k => d[k]).map(k => `<span class="delta ${d[k] > 0 ? 'up' : 'down'}">${icon(k)}${statName(k)} ${signed(d[k])}</span>`);
    if (money) out.push(`<span class="delta ${money > 0 ? 'up' : 'down'}">${icon('money')}金錢 ${signed(money)} 萬</span>`);
    return out.length ? `<div class="deltas${big ? ' big' : ''}">${out.join('')}</div>` : '';
  };
  const statBars = (stats, d = {}) => `<ul class="stats">${STATS.map(s => { const v = Math.round(stats[s.key]); return `<li class="s-${s.key}"><span class="s-name">${icon(s.key)}${s.name}</span><span class="bar" role="img" aria-label="${s.name} ${v}，滿分 100"><i style="width:${v}%"></i></span><b>${v}${d[s.key] ? `<em class="${d[s.key] > 0 ? 'up' : 'down'}">${signed(d[s.key])}</em>` : ''}</b></li>`; }).join('')}</ul>`;
  const loanLeft = S => S.loans.reduce((a, l) => a + l.left, 0);

  function whoAmI(S) {
    const job = engine.jobOf(S), names = [];
    const f = p => Object.keys(S.flags).find(k => k.startsWith(p));
    if (S.age >= 23 || (job && S.age > 18)) names.push(job ? job.label : '找工作中');
    else if (S.age >= 19) names.push(has(S, 'study_train') ? '職訓學員' : '大學生／專科生');
    else if (S.age >= 16) names.push(engine.flagNames[f('track_')] || '高中生');
    else names.push(S.age >= 13 ? '國中生' : S.age >= 7 ? '小學生' : '小小孩');
    if (S.age > 22 && f('home_')) names.push(engine.flagNames[f('home_')]);
    return names;
  }
  function noteHtml(n) {
    if (n.type === 'time') return `<div class="note time"><b>過了 ${n.years} 年</b>${S.age > 18 ? `<span>收入 ${num(n.income)} 萬，支出 ${num(n.spend)} 萬，${n.net >= 0 ? '多了' : '少了'} ${num(Math.abs(n.net))} 萬</span>` : ''}${Object.keys(n.delta).length ? `<span class="tiny">時間帶來的變化：${STAT_KEYS.filter(k => n.delta[k]).map(k => `${statName(k)} ${signed(n.delta[k])}`).join('、')}</span>` : ''}</div>`;
    if (n.type === 'echo') return `<div class="note echo"><b>${icon('echo')}${esc(n.title)}</b>${n.fromAge != null ? `<span class="tiny">來自你 ${n.fromAge} 歲時的選擇</span>` : ''}<span>${esc(n.text)}${n.saved ? `（保險幫你分擔了 ${num(n.saved)} 萬元）` : ''}</span>${deltaChips(n.delta, n.money)}</div>`;
    return `<div class="note"><span>${esc(n.text)}</span></div>`;
  }
  function frame(inner, delta) {
    const stage = stageOf(S.age), done = S.i + (S.phase === 'result' ? 1 : 0), total = S.slots.length, loan = loanLeft(S);
    return `<header class="hud"><button class="btn plain tight" data-do="home">存檔離開</button><div class="age"><b>${S.age}</b> 歲</div><div class="where"><span>${STAGES[stage].name}</span>
      <div class="progress" role="img" aria-label="進度：第 ${S.i + 1} 題，共 ${total} 題"><i style="width:${done / total * 100}%"></i>${STAGES.slice(1).map((_, i) => `<u style="left:${S.slots.filter(s => s.stage <= i).length / total * 100}%"></u>`).join('')}</div></div><div class="count">${S.i + 1}／${total}</div>
      <div class="money ${S.money < 0 ? 'debt' : ''}">${icon('money')}<span><b>${S.money < 0 ? '負債 ' + num(-S.money) : num(S.money)}</b> 萬元</span>${loan ? `<small>貸款還剩 ${num(loan)} 萬</small>` : ''}</div></header>
      <main class="play"><section class="side"><div class="picture">${sceneSvg(S, `${S.nick} ${S.age} 歲，${STAGES[stage].name}`)}<p class="tag"><b>${esc(S.nick)}</b>　${whoAmI(S).map(esc).join('・')}</p></div>${statBars(S.stats, delta)}</section><section class="event" aria-live="polite">${inner}</section></main>`;
  }

  const LESSONS = {
    3: ['薪水和學費', '學費是花錢學本領，薪水是用時間和本領換來的錢。有些人先學再賺，有些人先賺再學，都是一種安排。'],
    4: ['存款、負債、保險', '存款是先留給未來的錢。負債是先用了未來的錢，之後要連利息一起還。保險是每年付一點錢，發生大事時有人一起分擔。'],
    5: ['投資和房貸', '投資可能賺也可能賠，所以不能用急著要用的錢。房貸是向銀行借錢買房，要還很多年，總共還的錢會比借的多。'],
    6: ['退休金', '工作時每個月存下的一部分，退休後會慢慢領回來。通常比薪水少，所以平常的存款也很重要。'],
    7: ['夠用就好', '老年時，看病和生活都需要錢。但陪伴、健康和喜歡的事，常常比存款數字更讓人安心。']
  };
  function stageIntro() {
    const stage = stageOf(S.age), st = STAGES[stage], L = S.ledgers[S.ledgers.length - 1], lesson = LESSONS[stage];
    const rows = L && L.stage >= 3 ? [['薪水、退休金與家庭收入', L.income], ['生活費與稅', L.living], ['房租與居家', L.home], ['照顧孩子與長輩', L.family], ['學費與求學生活', L.study], ['保險費', L.cover], ['看醫生', L.medical], ['償還貸款', L.loan], ['存款利息或欠款利息', L.interest], ['投資漲跌', L.invest]].filter(r => Math.abs(r[1]) >= 0.5) : [];
    show(frame(`<div class="intro"><p class="step">人生第 ${stage + 1} 階段</p><h1 data-focus>${st.name}</h1><p class="lead">${st.intro}</p>
      ${rows.length ? `<h2>上一個階段的收支</h2><table class="ledger">${rows.map(r => `<tr><td>${r[0]}</td><td class="${r[1] < 0 ? 'down' : 'up'}">${signed(r[1])} 萬</td></tr>`).join('')}</table><p class="small">另外，選擇裡的花費和收入已經在當時計算過了。階段結束時，你有 ${wan(L.end)}。</p>` : ''}
      ${lesson ? `<div class="lesson"><b>${lesson[0]}</b><p>${lesson[1]}</p></div>` : ''}
      <button class="btn main wide" data-do="intro-ok">走進這個階段</button></div>`), 'is-play');
  }

  function render() {
    try {
      if (S.phase === 'end') return ending();
      if (S.cur.newStage && !S.cur.introSeen && S.phase === 'choice') return stageIntro();
      return S.phase === 'result' ? resultView() : choiceView();
    } catch (e) {
      const id = S && S.cur ? S.cur.id : '未知';
      show(`<main class="page narrow"><h1 data-focus>這一題出了點問題</h1><p>事件「${esc(id)}」無法顯示：${esc(e.message)}</p><button class="btn main" data-do="skip">跳過這一題，繼續玩</button></main>`);
    }
  }
  function choiceView() {
    const ev = engine.byId.get(S.cur.id), b = S.cur.because;
    show(frame(`${S.cur.notes.map(noteHtml).join('')}<article class="q">${b ? `<p class="because">${icon('echo')}因為你 ${b.age} 歲時在「${esc(b.title)}」選了「${esc(b.choice)}」</p>` : ''}
      <h1 data-focus>${esc(ev.title)}</h1><p class="lead">${esc(ev.text)}</p></article>
      <div class="choices">${ev.choices.map((c, i) => engine.isOpen(S, ev, i) ? `<button class="choice" data-pick="${i}"><span>${esc(c.text)}</span>${c.probability && c.probability.length ? '<small>結果不一定</small>' : ''}</button>` : `<div class="choice locked">${icon('lock')}<span>${esc(c.text)}<small>${esc(c.lockedText || '目前的條件還不能選')}</small></span></div>`).join('')}</div>`), 'is-play');
  }
  function resultView() {
    const o = S.cur.outcome;
    show(frame(`<article class="q done"><p class="picked">${esc(o.title)}：<b>${esc(o.choice)}</b></p><h1 data-focus class="outcome">${esc(o.result)}</h1>
      ${deltaChips(o.delta, o.money, true) || '<p class="small">這次的狀態沒有明顯變化。</p>'}
      ${o.saved ? `<p class="hint">你有保險，保險公司分擔了 ${num(o.saved)} 萬元。</p>` : ''}
      ${o.loan ? `<p class="hint">你借了 ${num(o.loan.amount)} 萬元，每年利率 ${o.loan.rate}%，要還 ${o.loan.years} 年，之後每年會自動從收入裡還款。</p>` : ''}
      ${o.chance != null ? `<p class="hint">這件事有一部分是運氣（這個結果的機會大約 ${o.chance}%）${o.helped ? '，而你以前的習慣和狀態也改變了機會。' : '。'}</p>` : ''}
      ${o.gained.length ? `<p class="hint">人生標記：${o.gained.map(g => `<span class="flag">${esc(g)}</span>`).join('')}</p>` : ''}
      ${o.lost.length ? `<p class="hint">告別了：${o.lost.map(g => `<span class="flag off">${esc(g)}</span>`).join('')}</p>` : ''}
      ${o.later ? '<p class="hint">這個選擇，也許很多年後還會有回音。</p>' : ''}</article>
      <button class="btn main wide" data-do="next">${S.i + 1 >= S.slots.length ? '看看我的人生' : '繼續往前走'}</button>`, o.delta), 'is-play');
  }

  /* ---------- 結局 ---------- */
  const REFLECT = ['哪一個選擇對你的人生影響最大？', '哪件事不是自己能控制的？你怎麼面對它？', '如果重玩一次，你想改變什麼？', '現在的你，可以先培養哪一個習慣？'];
  const endingOf = S => engine.endings.find(e => e.id === S.result.ending) || engine.endings[0];
  function lifeLine(S) {
    const n = f => has(S, f), jobs = S.history.filter(h => h.stage >= 3).length;
    const parts = [];
    const edu = n('edu_master') ? '念到碩士' : n('edu_university') ? '念完大學' : n('edu_tech') ? '從科技大學畢業' : n('edu_training') ? '從職業訓練學到一身本領' : jobs ? '很早就開始工作' : '';
    if (edu) parts.push(edu);
    if (S.work.years) parts.push(`工作了 ${S.work.years} 年`);
    parts.push(n('child2') ? '和伴侶養大兩個孩子' : n('child') ? '和伴侶陪伴孩子長大' : n('partner') ? '和伴侶一起生活' : '自在地過著一個人的生活');
    if (n('home_own')) parts.push('買下自己的房子');
    if (n('volunteer')) parts.push('常常當志工');
    if (n('recovered')) parts.push('走過一場大病');
    return `${esc(S.nick)}${parts.join('，')}。`;
  }
  function ending() {
    const e = endingOf(S), turn = new Set(S.result.turning), loan = loanLeft(S);
    const seen = store.get('endings') || []; if (!seen.includes(e.id)) { seen.push(e.id); store.set('endings', seen); }
    S.reflect = S.reflect || ['', '', '', '']; save();
    show(`<main class="end"><section class="end-top">${sceneSvg(S, e.name, ['stage', 'sunrise'].includes(e.scene) ? e.scene : 'x')}<div class="end-title"><p>${esc(S.nick)} 的人生結局</p><h1 data-focus>${esc(e.name)}</h1></div></section>
      <div class="page"><p class="lead">${lifeLine(S)}</p><p class="lead">${esc(e.text)}</p>
      <section class="split"><div><h2>最後的狀態</h2>${statBars(S.stats)}</div><div><h2>最後的金錢</h2><p class="bigmoney ${S.money < 0 ? 'debt' : ''}">${S.money < 0 ? '負債 ' : ''}${num(Math.abs(S.money))} <small>萬元</small></p>
        <p class="small">${loan ? `還有貸款 ${num(loan)} 萬元。` : ''}${has(S, 'home_own') ? '另外有一間自己的房子。' : ''}錢是一種工具，它不能代表人生的分數。</p><p class="small">人生標記</p><p>${Object.keys(S.flags).filter(f => engine.flagNames[f] && !f.startsWith('job_')).map(f => `<span class="flag">${esc(engine.flagNames[f])}</span>`).join('')}</p></div></section>
      <section><h2>最重要的轉折點</h2><ol class="turns">${S.result.turning.map(i => S.history[i]).map(h => `<li><b class="at">${h.age} 歲</b><div><b>${esc(h.title)}：${esc(h.choice)}</b><p>${esc(h.result)}</p>${h.echoes ? `<p class="hint">${icon('echo')}這個選擇影響了後來的 ${h.echoes} 件事</p>` : ''}</div></li>`).join('')}</ol></section>
      <section class="no-print"><h2>一生的時間軸</h2>${STAGES.map((st, si) => `<details class="era" ${si === 0 ? 'open' : ''}><summary>${st.name}<span>${S.history.filter(h => h.stage === si).length} 個選擇</span></summary><ol>${S.history.map((h, i) => ({ h, i })).filter(x => x.h.stage === si).map(({ h, i }) => `<li class="${turn.has(i) ? 'star' : ''}"><b class="at">${h.age} 歲</b><span>${turn.has(i) ? icon('star') : ''}${esc(h.title)}</span><span>${esc(h.choice)}</span></li>`).join('')}</ol></details>`).join('')}</section>
      <section><h2>停下來想一想</h2><p class="small">可以和同學討論，也可以寫下來。文字只會留在這台裝置和你的結果卡上，請不要寫真實姓名。</p><div class="reflect">${REFLECT.map((q, i) => `<label for="r${i}">${q}<textarea id="r${i}" data-reflect="${i}" rows="2" maxlength="80">${esc(S.reflect[i])}</textarea></label>`).join('')}</div></section>
      <div class="row end no-print"><button class="btn" data-do="download">下載結果卡</button><button class="btn" data-do="print">列印</button>${S.mode === 'class' ? '<button class="btn" data-do="same">用相同題目再試一次</button>' : ''}<button class="btn main" data-do="setup">再玩一次</button></div>
      <p class="small right no-print" id="note" role="status">你已經遇見 ${seen.length}／${engine.endings.length} 種結局。</p><p class="right no-print"><button class="btn plain" data-do="home">回首頁</button></p></div></main>`, 'is-end');
  }

  // 用 canvas 畫出結果卡（PNG），不需要連網
  function downloadCard() {
    const e = endingOf(S), W = 1200, P = 70, cv = document.createElement('canvas'), g = cv.getContext('2d');
    const font = (px, b) => { g.font = `${b ? 800 : 400} ${px}px "PingFang TC","Microsoft JhengHei","Noto Sans TC","Noto Sans CJK TC",sans-serif`; };
    const wrap = (t, max) => { const out = []; let l = ''; for (const ch of t) { if (l && g.measureText(l + ch).width > max && !'，。、！？」：'.includes(ch)) { out.push(l); l = ch; } else l += ch; } if (l) out.push(l); return out; };
    const paint = img => {
      let y = 0;
      const para = (t, px, b, color, x = P, max = W - 2 * P, gap = 1.6) => { font(px, b); g.fillStyle = color; for (const l of wrap(t, max)) { y += px * gap; g.fillText(l, x, y); } };
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, cv.height);
      if (img) g.drawImage(img, 0, 0, W, 600); y = 600;
      g.fillStyle = '#ffc23c'; g.fillRect(0, 600, W, 150);
      g.fillStyle = '#17414a'; font(30, 1); g.fillText(`${S.nick} 的人生結局`, P, 650); font(64, 1); g.fillText(e.name, P, 722); y = 765;
      para(lifeLine(S).replace(/&#39;|&quot;|&amp;|&lt;|&gt;/g, ''), 28, 1, '#17414a'); para(e.text, 28, 0, '#17414a'); y += 45;
      const color = { health: '#d9433a', skill: '#2f6fc0', social: '#c2571a', happy: '#b77900', finance: '#2b8a57' };
      for (const s of STATS) { const v = Math.round(S.stats[s.key]); font(28, 1); g.fillStyle = '#17414a'; g.fillText(s.name, P, y + 26); g.fillStyle = '#e6eeee'; g.fillRect(P + 210, y + 4, 720, 26); g.fillStyle = color[s.key]; g.fillRect(P + 210, y + 4, 7.2 * v, 26); g.fillStyle = '#17414a'; g.fillText(v, P + 960, y + 28); y += 48; }
      para(`最後的金錢：${S.money < 0 ? '負債 ' : ''}${num(Math.abs(S.money))} 萬元`, 32, 1, '#17414a'); y += 20;
      para('最重要的轉折點', 34, 1, '#b8391a');
      for (const i of S.result.turning) { const h = S.history[i]; para(`${h.age} 歲　${h.title}：${h.choice}`, 27, 0, '#17414a'); }
      y += 20;
      if (S.reflect.some(Boolean)) { para('我的想法', 34, 1, '#b8391a'); S.reflect.forEach((t, i) => { if (t) { para(REFLECT[i], 25, 1, '#17414a'); para(t.replace(/\n/g, ' '), 27, 0, '#17414a'); } }); y += 20; }
      para(`《我的人生我選擇》${LENGTHS[S.length].name}${S.mode === 'class' ? '　班級密碼 ' + S.seed : ''}`, 22, 0, '#4c6a70');
      return y + 50;
    };
    const go = img => {
      cv.width = W; cv.height = 10; const h = paint(null); cv.height = Math.ceil(h); paint(img);
      cv.toBlob(b => {
        const a = document.createElement('a'), url = URL.createObjectURL(b);
        a.href = url; a.download = `人生結果卡_${S.nick.replace(/[\\/:*?"<>|]/g, '')}.png`; document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        $('#note').textContent = '結果卡已經下載成圖片。如果沒有看到檔案，請改用「列印」。';
      }, 'image/png');
    };
    const svg = $('.end-top svg').cloneNode(true); svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', W); svg.setAttribute('height', 600);
    const img = new Image(); img.onload = () => go(img); img.onerror = () => go(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  }

  /* ---------- 老師頁 ---------- */
  const QUESTIONS = [
    '同一個事件，你和旁邊的同學選了什麼不一樣的選項？各自得到了什麼、放下了什麼？',
    '哪一個小時候的習慣，很多年後又回來影響你？你看到「回音」時有什麼感覺？',
    '有沒有哪一次，你明明很努力，結果卻不如預期？哪些部分是自己能控制的，哪些不是？',
    '起始卡不一樣，遇到的機會也不一樣。如果同學的資源比較少，學校和社會可以怎麼幫忙？',
    '結局的錢最多的人，五項狀態也最高嗎？你覺得「過得好」要看哪些事情？',
    '遇到詐騙、危險邀約或心情很差時，你可以找誰幫忙？請說出三個人或三支電話。',
    '保險、存款和健康習慣，在哪些事件裡幫了你？沒有準備的時候發生了什麼事？',
    '如果把這學期當成人生的一個小階段，你最想記住的轉折點是什麼？'
  ];
  const classLink = () => location.href.split('#')[0] + `#len=${setting.length}` + (setting.mode === 'class' ? `&seed=${encodeURIComponent(setting.seed.trim())}` : '&mode=random');
  function teacher() {
    const cond = engine.events.filter(hasConditions).length;
    show(`<main class="page teacher"><h1 data-focus>老師討論頁</h1>
      <section class="no-print"><h2>這堂課的設定</h2>${modeFields()}
        <p class="field">把這個連結給學生，打開就會套用設定：</p><div class="row"><input id="link" readonly value="${esc(classLink())}" aria-label="班級連結"><button class="btn main" data-do="copy">複製連結</button></div>
        <p class="small" id="copied" role="status">${setting.mode === 'class' ? '相同密碼的學生會遇到相同的共同事件（約七成）；其餘題目來自每個人自己的選擇，正好可以拿來比較。' : '隨機模式下，每位學生遇到的事件都不同。'}</p></section>
      <section><h2>討論問題</h2><ol class="questions">${QUESTIONS.map(q => `<li>${q}</li>`).join('')}</ol></section>
      <section><h2>一節課可以這樣安排</h2><table class="plan"><tr><td>5 分鐘</td><td>說明這不是考試，沒有標準答案；公布連結或班級密碼。</td></tr><tr><td>15～20 分鐘</td><td>學生玩期末標準版。先玩完的人可以寫反思，或換一種選法再試一次。</td></tr><tr><td>5 分鐘</td><td>兩人一組，比較結局和轉折點。</td></tr><tr><td>10 分鐘</td><td>全班討論上面的兩到三題，最後每人說一個想先培養的習慣。</td></tr></table>
        <p class="small">有些事件談到生病、家人爭吵、排擠與告別。如果學生不想分享，請讓他安靜地聽就好。求助資源：113 保護專線、165 反詐騙、1925 安心專線、1995 生命線、1980 張老師。</p></section>
      <section class="no-print"><h2>事件庫</h2><p>目前有 ${engine.events.length} 個事件，其中 ${cond} 個會依過去的選擇或狀態才出現；共有 ${engine.endings.length} 種結局。事件庫版本 ${esc(engine.version)}，遊戲版本 ${GAME_VERSION}。</p>${problemBox()}</section>
      <div class="row end no-print"><button class="btn plain" data-do="wipe">清除這台裝置的紀錄</button><button class="btn" data-do="print">列印本頁</button><button class="btn main" data-do="home">回首頁</button></div></main>`);
  }

  /* ---------- 操作 ---------- */
  const ACTIONS = {
    home() { save(); if (location.hash) history.replaceState(null, '', location.pathname + location.search); home(); },
    setup, teacher, reload: () => location.reload(),
    continue() { S = engine.restore(store.get('save')); if (S) { save(); render(); } else home(); },
    'dice-nick'() { draft.nick = any(NICKS.filter(n => n !== draft.nick)); $('#nick').value = draft.nick; },
    'to-look': () => lookStep(),
    'to-cards'() { draft.nick = draft.nick.trim() || any(NICKS); draft.scroll = false; cardStep(); },
    'draw-cards'() { for (const k in CARDS) draft.cards[k] = any(CARDS[k]).id; draft.scroll = false; cardStep(); const c = $('.card input:checked'); if (c) c.closest('.card').scrollIntoView({ block: 'center' }); },
    'to-mode': modeStep, start: begin,
    'intro-ok'() { S.cur.introSeen = true; save(); render(); },
    next() { if (engine.next(S)) { save(); render(); } },
    skip() { S.slots.splice(S.i, 1); S.phase = 'result'; S.i--; engine.next(S); save(); render(); },
    download: downloadCard, print: () => window.print(),
    same() { const o = S; draft = { nick: o.nick, look: o.look, cards: o.cards }; S = engine.newGame({ nick: o.nick, look: o.look, cards: o.cards, length: o.length, mode: o.mode, seed: o.seed }); save(); render(); },
    copy() {
      const el = $('#link'), done = ok => { $('#copied').textContent = ok ? '已複製連結。' : '請長按或按 Ctrl＋C 複製上面的連結。'; };
      el.select(); if (navigator.clipboard) navigator.clipboard.writeText(el.value).then(() => done(true), () => done(false)); else done(false);
    },
    wipe(b) { if (b.dataset.sure) { ['save', 'endings', 'settings'].forEach(store.del); S = null; b.textContent = '已清除'; b.disabled = true; } else { b.dataset.sure = 1; b.textContent = '再按一次，確定清除'; } }
  };
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-do],[data-pick]');
    if (!b || b.disabled || performance.now() < lockUntil) return;
    if (b.dataset.pick != null) {
      if (engine.choose(S, Number(b.dataset.pick))) { save(); render(); }
    } else if (ACTIONS[b.dataset.do]) ACTIONS[b.dataset.do](b);
  });
  document.addEventListener('input', ev => {
    const t = ev.target;
    if (t.id === 'nick') draft.nick = t.value;
    else if (t.dataset.reflect != null) { S.reflect[t.dataset.reflect] = t.value; save(); }
    else if (t.id === 'seed') { setting.seed = t.value; store.set('settings', setting); if ($('#link')) $('#link').value = classLink(); }
  });
  document.addEventListener('change', ev => {
    const t = ev.target;
    if (LOOKS[t.name]) { draft.look[t.name] = Number(t.value); mirror(); }
    else if (t.name && t.name.startsWith('card-')) {
      draft.cards[t.name.slice(5)] = t.value;
      if (Object.values(draft.cards).every(Boolean)) { const n = $('#card-next'); n.disabled = false; n.textContent = '下一步：選遊玩長度'; }
    } else if (t.name === 'length' || t.name === 'mode') {
      setting[t.name] = t.value; store.set('settings', setting);
      $('#seed-box').hidden = setting.mode !== 'class';
      if ($('#link')) $('#link').value = classLink();
    }
  });

  function readHash() {
    if (location.hash === '#teacher') return teacher();
    if (location.hash.length > 1) {
      const q = new URLSearchParams(location.hash.slice(1));
      if (LENGTHS[q.get('len')]) setting.length = q.get('len');
      if (q.get('seed')) { setting.mode = 'class'; setting.seed = q.get('seed').slice(0, 20); } else if (q.get('mode') === 'random') setting.mode = 'random';
      store.set('settings', setting);
    }
    home();
  }
  function boot() {
    if (!Array.isArray(root.GAME_EVENTS)) return fatal('事件檔 data/events.js 讀不到', '檔案可能不見了，或是新增事件時少了逗號、引號或括號。' + (root.GAME_LOAD_ERROR ? `瀏覽器回報：${root.GAME_LOAD_ERROR}` : ''));
    if (!Array.isArray(root.GAME_ENDINGS) || !root.GAME_ENDINGS.length) return fatal('結局檔 data/endings.js 讀不到', root.GAME_LOAD_ERROR || '請檢查檔案內容。');
    engine = createEngine({ events: root.GAME_EVENTS, jobs: root.GAME_JOBS, flags: root.GAME_FLAGS, endings: root.GAME_ENDINGS, version: root.GAME_EVENTS_VERSION });
    if (!engine.events.length) return fatal('沒有可以使用的事件', engine.errors.slice(0, 5).map(e => e.id + '：' + e.messages[0]).join('；'));
    readHash();
  }
  root.addEventListener('hashchange', () => { if (engine) { save(); readHash(); } });
  try { boot(); } catch (e) { fatal('遊戲啟動時發生錯誤', e.message); }
})(typeof globalThis !== 'undefined' ? globalThis : this);
