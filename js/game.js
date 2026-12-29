/*
 * 《我的人生我選擇》遊戲程式
 * 第一部分：引擎（不碰畫面，瀏覽器與 Node 檢查工具共用）
 * 第二部分：畫面（只在瀏覽器執行）
 * 事件、職業、標記名稱都在 data/events.js；結局在 data/endings.js。
 */
(function (root) {
  'use strict';

  /* ============================== 第一部分：引擎 ============================== */

  const GAME_VERSION = '3.2.0';
  const SAVE_FORMAT = 4;
  const LAST_AGE = 85;
  const REPEAT_GAP = 8; // once:false 的事件至少隔幾年才會再出現
  const RELIEF_MAX = 2; // 一生最多可以做幾次債務協商
  const DEBT_LIMIT = 150; // 一般借款的上限（萬元），再多銀行也不會借
  const SIMILAR = 0.31; // 兩個事件的相似度超過這個數字，就不會連續出現

  const STATS = [
    { key: 'health', name: '健康' },
    { key: 'skill', name: '學習與技能' },
    { key: 'literacy', name: '識讀力' },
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
    quick: { name: '快速版', total: 30, time: '約 10～12 分鐘', per: [5, 4, 3, 3, 6, 4, 2, 3] },
    standard: { name: '期末標準版', total: 55, time: '約 18～22 分鐘', per: [11, 7, 6, 4, 10, 8, 5, 4] },
    full: { name: '完整版', total: 80, time: '25～35 分鐘', per: [15, 10, 9, 6, 14, 12, 8, 6] }
  };

  // 人生里程碑：不管哪種長度都一定會遇到。事件用 milestone 欄位對應 key。
  const MILESTONES = [
    { key: 'after_school', age: 8, order: 0 },
    { key: 'after_junior', age: 13, order: 0 },
    { key: 'hs_choice', age: 15, order: 9 },
    { key: 'hs_type', age: 16, order: 0 },
    { key: 'after_hs', age: 18, order: 9 },
    { key: 'uni_type', age: 18, order: 10 },
    { key: 'major', age: 19, order: 0 },
    { key: 'study_money', age: 19, order: 1 },
    { key: 'after_grad', age: 23, order: -1 },
    { key: 'first_job', age: 23, order: 0 },
    { key: 'partner', age: 28, order: 5 },
    { key: 'child', age: 32, order: 5 },
    { key: 'home', age: 38, order: 5 },
    { key: 'retire', age: 65, order: 5 },
    { key: 'final', age: 85, order: 9 }
  ];
  // 只有男生會遇到，求學結束後才由引擎排進時間軸（見 arrangeService）
  const SERVICE_KEYS = ['service_start', 'service_duty', 'service_skill'];

  /* 放學後的安排：國小選一次（8～12 歲）、國中選一次（13～15 歲）。
     cost 是一年的費用（萬元），由家裡付；year 是每一年的影響。都是教學估計。 */
  const ROUTINES = {
    after_cram: { name: '補習班', cost: 7, year: { skill: 1.5, happy: -0.8, health: -0.6, social: -0.3 } },
    after_club: { name: '安親班', cost: 5, year: { skill: 0.8, social: 0.2, happy: -0.2, health: -0.1 } },
    after_care: { name: '學校課後照顧', cost: 1.5, aid: true, year: { skill: 0.5, social: 0.7, happy: 0.1, health: -0.1 } },
    after_free: { name: '自己安排', cost: 0, self: true, year: { happy: 0.7, health: 0.7, skill: -0.2 } },
    after_cram2: { name: '會考補習', cost: 8, year: { skill: 1.8, happy: -1, health: -0.9, social: -0.4 } },
    after_night2: { name: '學校晚自習', cost: 0.6, aid: true, year: { skill: 1, social: 0.4, health: -0.5, happy: -0.2 } },
    after_self2: { name: '自己讀', cost: 0, self: true, year: { happy: 0.6, health: 0.6, skill: 0 } }
  };
  /* 每學期自己要付的學雜費（萬元），是扣掉免學費、私立大專減免以後的教學估計區間。
     gross 是還沒扣補助的大約金額，只用來說明。實際金額每年、每校、每科都不同。 */
  const TUITION = {
    hs_public: { net: [0.3, 0.5], gross: '0.6～1', name: '公立高中職' }, hs_private: { net: [1.2, 2], gross: '2.5～4', name: '私立高中職' },
    uni_public: { net: [2.5, 3], gross: '2.5～3', name: '公立大專' }, uni_private: { net: [3.3, 3.8], gross: '5～5.5', name: '私立大專' }
  };
  /* 菸、酒、賭博習慣每年的影響與花費（萬元，教學估計）。社交上的一點好處，永遠小於健康和金錢的代價。 */
  const HABITS = {
    smoke_some: { cost: 0.6, book: 'smoke', year: { health: -0.12, social: 0.03 } },
    smoke_daily: { cost: 4.5, book: 'smoke', year: { health: -0.42, social: 0.05 }, home: -0.18 }, // home：和家人同住時，家人不喜歡菸味
    drink_some: { cost: 0.6, book: 'drink', year: { health: -0.05, social: 0.06 } },
    drink_heavy: { cost: 5, book: 'drink', year: { health: -0.42, social: 0.06, happy: -0.25, skill: -0.12 }, home: -0.22 },
    bet_addict: { cost: 5, share: 0.06, book: 'bet', year: { happy: -0.5, social: -0.35, finance: -0.3, health: -0.15 }, home: -0.2 }
  };
  const RECOVER = { smoke_quit: { years: 12, health: 0.24 }, drink_quit: { years: 8, health: 0.24 } }; // 戒掉以後，身體一年一年慢慢恢復
  /* 自己孩子放學後的安排：費用由玩家付，每年一次，到孩子國中畢業 */
  const KID_CARE = {
    kid_cram: { cost: 7, year: { social: -0.2 } }, kid_club: { cost: 5, year: {} },
    kid_care: { cost: 1.5, year: { social: 0.1, health: -0.05 } }, kid_self: { cost: 0, pay: 0.93, year: { social: 0.4, happy: 0.3, health: -0.15 } }
  };
  const GENDERS = { gender_m: '男生', gender_f: '女生' };

  /* 生活重心：每個階段選一次，效果平均分散在這個階段的每一年。
     total 是整個階段累積的變化；選了以後會得到 focus_xxx 標記，事件可以用它當條件。 */
  const FOCUS = {
    study: { stat: 'skill', total: { skill: 9, literacy: 7, happy: -4, health: -3 }, get: '學習、識讀力', cost: '休息和玩樂', done: '一頁一頁累積的知識，變成你看世界的方法' },
    health: { stat: 'health', total: { health: 9, happy: 2, skill: -3, social: -2 }, get: '健康、體力', cost: '讀書和聚會的時間', done: '一次次流汗，讓你的身體更有本錢' },
    people: { stat: 'social', total: { social: 9, happy: 4, skill: -4, finance: -1 }, get: '感情、陪伴', cost: '自己的時間', done: '你花在別人身上的時間，慢慢變成了信任' },
    hobby: { stat: 'happy', total: { happy: 7, skill: 3, literacy: 1, social: -2, finance: -2 }, get: '快樂、專長', cost: '零用錢和相處的時間', done: '喜歡的事做久了，就變成你的一部分' },
    rest: { stat: 'happy', total: { health: 5, happy: 6, skill: -4, social: -2 }, get: '體力、好心情', cost: '進步的速度', done: '你沒有跑得最快，但有好好呼吸' },
    money: { stat: 'finance', total: { finance: 9, literacy: 1, health: -5, happy: -4, social: -3 }, income: 0.08, get: '收入、財務觀念', cost: '健康和相處的時間', done: '你更會賺錢和管錢了，也更常感到疲倦' }
  };
  const FOCUS_STAGE = [
    { study: '聽故事與學新事', health: '戶外跑跑跳跳', people: '和家人玩伴在一起', hobby: '畫圖唱歌動手做', rest: '睡飽慢慢長大' },
    { study: '讀書學習', health: '運動健康', people: '朋友與家人', hobby: '興趣專長', rest: '休息放鬆' },
    { study: '讀書學習', health: '運動健康', people: '朋友與家人', hobby: '興趣專長', rest: '休息放鬆', money: '打工與理財' },
    { study: '專業學習', health: '運動健康', people: '朋友與家人', hobby: '興趣專長', rest: '休息放鬆', money: '打工與理財' },
    { money: '賺錢理財', study: '進修學習', health: '運動健康', people: '家人與朋友', hobby: '興趣專長', rest: '休息放鬆' },
    { money: '衝刺收入', study: '進修學習', health: '運動健康', people: '家人與朋友', hobby: '興趣專長', rest: '放慢腳步' },
    { money: '準備退休金', study: '學新東西', health: '養身運動', people: '家人與朋友', hobby: '找回興趣', rest: '放慢腳步' },
    { health: '養身活動', people: '家人與老朋友', study: '學新東西', hobby: '享受興趣', rest: '悠閒過日子' }
  ];

  // 會跟著玩家好幾年的狀態。引擎負責開始與結束，事件也可以用 flagsAdd／flagsRemove 改變。
  const STATES = {
    addict_phone: { name: '手機成癮', effect: '每年健康、快樂和學習都會慢慢下降。', help: '減少螢幕時間，或找人一起改變。' },
    burnout: { name: '過勞', effect: '身體強迫你休息，收入剩六成。', help: '健康和快樂都回到 36 以上就會恢復。' },
    injury: { name: '舊傷', effect: '健康的上限降低了。', help: '復健可以慢慢補回一部分。' },
    chronic: { name: '慢性病', effect: '健康下降得比較快，每年要多花醫療費。', help: '定期健檢可以減輕影響。' },
    disabled: { name: '行動不便', effect: '健康上限降低，只能做半天的工作，每年需要照顧費用。', help: '復健和輔具能讓生活變好。' },
    debt_spiral: { name: '債務螺旋', effect: '利息越滾越多，生活要省吃儉用，心情也受影響。', help: '把負債降到 10 萬元以下。' },
    credit_bad: { name: '信用受損', effect: '借錢利率比較高，也不能辦房貸。', help: '準時還錢，還清後過幾年會恢復。' },
    isolated: { name: '孤單太久', effect: '工作和家庭都受到影響。', help: '人際回到 38、快樂回到 34 以上就會好轉。' },
    smoke_daily: { name: '每天抽菸', effect: '健康每年下降，一年的菸錢要好幾萬元。', help: '戒菸門診和家人都能幫忙，一次沒成功可以再試。' },
    drink_heavy: { name: '常常喝醉', effect: '健康每年下降，睡不好，工作和荷包也受影響。', help: '減量、看醫生，或請家人陪你一起改變。' },
    bet_addict: { name: '賭博停不下來', effect: '每年都輸掉一筆錢，心情和家人關係也受影響。', help: '把錢交給信任的人保管，找醫院或心理師幫忙。' },
    stay_home: { name: '在家休息', effect: '沒有收入，由家人支援。技能、人際和作息會慢慢退步。', help: '兼職、職業訓練、就業服務站，都是重新開始的方法。' }
  };


  const CARDS = {
    region: [
      { id: 'region_north', name: '北部城市', pro: '圖書館、展覽和工作機會多', con: '步調快，房租也比較高', effects: { skill: 3, literacy: 2, happy: -2 }, rent: 15 },
      { id: 'region_central', name: '中部城鎮', pro: '生活步調剛剛好，天氣舒服', con: '有些特別的課程要跑比較遠', effects: { happy: 4, skill: -1 }, rent: 11 },
      { id: 'region_south', name: '南部鄉村', pro: '鄰居熱情，有事大家互相幫忙', con: '公車少，上學補習都花時間', effects: { social: 5, skill: -2 }, rent: 8 },
      { id: 'region_east', name: '東部或離島', pro: '有山有海，從小在戶外活動', con: '看醫生和升學常常要出遠門', effects: { health: 5, skill: -2 }, rent: 9 }
    ],
    family: [
      { id: 'family_dual', name: '雙薪家庭', pro: '爸媽都在工作，會跟你分享職場的事', con: '平日相處時間短，常要自己安排', effects: { skill: 3, literacy: 2, social: -3 }, money: 1, home: 5 },
      { id: 'family_shop', name: '家裡開小店', pro: '從小看大人做生意、招呼客人', con: '假日常要幫忙，玩的時間少', effects: { finance: 4, social: 2, happy: -3 }, money: 0.8, home: 4.6 },
      { id: 'family_three', name: '三代同堂', pro: '家裡熱鬧，總有人陪你說話', con: '意見很多，不容易有自己的空間', effects: { social: 6, skill: -2, happy: -1 }, money: 0.8, home: 4.6 },
      { id: 'family_farm', name: '務農家庭', pro: '親近土地，身體好，懂得看天氣', con: '收成要看天，農忙時全家都很累', effects: { health: 5, finance: 2, skill: -2, literacy: -1 }, money: 0.6, home: 4.3 },
      { id: 'family_public', name: '公務員家庭', pro: '作息和收入穩定，做事有計畫', con: '規矩比較多，冒險的機會少', effects: { finance: 3, literacy: 2, happy: -2 }, money: 1, home: 5 },
      { id: 'family_single', name: '單親家庭', pro: '你和家人很有默契，也很會照顧自己', con: '一個大人要忙很多事，時間要精打細算', effects: { finance: 3, social: 3, skill: 1, happy: -3 }, money: 0.6, home: 4 },
      { id: 'family_new', name: '新住民家庭', pro: '聽得懂兩種語言，知道世界很大', con: '有時要幫忙翻譯，或向別人解釋自己的文化', effects: { literacy: 4, skill: 2, social: -2 }, money: 0.6, home: 4.4 },
      { id: 'family_grand', name: '由祖父母照顧', pro: '有滿滿的陪伴和老故事', con: '功課和新科技常要自己摸索', effects: { social: 4, happy: 3, literacy: -3 }, money: 0.6, home: 4 }
    ],
    talent: [
      { id: 'talent_sport', name: '運動', pro: '體力好，學動作很快', con: '要你久坐讀書比較難熬', effects: { health: 6, skill: -2 } },
      { id: 'talent_art', name: '音樂藝術', pro: '對聲音和色彩很敏銳', con: '練習和材料要花時間和錢', effects: { happy: 5, finance: -2 } },
      { id: 'talent_read', name: '閱讀寫作', pro: '理解力好，會用文字表達', con: '常常忘了起來動一動', effects: { skill: 4, literacy: 5, health: -2 } },
      { id: 'talent_maker', name: '動手製作', pro: '拆東西、修東西都難不倒你', con: '一投入就忘記時間和朋友', effects: { skill: 5, social: -2 } },
      { id: 'talent_tech', name: '電腦科技', pro: '學新工具特別快', con: '容易盯著螢幕太久', effects: { skill: 5, literacy: 2, health: -3 } },
      { id: 'talent_care', name: '照顧他人', pro: '細心，朋友都願意找你', con: '常把別人的事放在自己前面', effects: { social: 7, happy: -2 } }
    ]
  };

  // 這些開頭的標記同時只會有一個，例如換工作時舊職業會自動移除
  const EXCLUSIVE = ['smoke_', 'drink_', 'bet_', 'kid_', 'after_', 'way_', 'focus_', 'job_', 'edu_', 'home_', 'track_', 'study_', 'major_'];

  // 引擎自己會給的標記（檢查工具用）
  const ENGINE_FLAGS = ['edu_university', 'edu_tech', 'edu_training', 'edu_highschool', 'edu_vocational', 'job_retired', 'home_parents', 'hospitalized', 'separated', 'served', 'loan_done', 'stay_long', 'stay_verylong', 'stay_tight', 'stay_back', 'stay_broke']
    .concat(Object.keys(GENDERS))
    .concat(Object.keys(STATES), Object.keys(FOCUS).map(k => 'focus_' + k))
    .concat(...Object.values(CARDS).map(list => list.map(c => c.id)));

  /* ---------- 小工具 ---------- */
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const round1 = n => Math.round(n * 10) / 10;
  const has = (S, f) => Object.prototype.hasOwnProperty.call(S.flags, f);
  const stageOf = age => STAGES.findIndex(s => age <= s.to);
  const assets = S => S.acc.cash + S.acc.save + S.acc.invest - S.acc.debt; // 可以動用的錢
  const loanLeft = S => S.loans.reduce((a, l) => a + l.left, 0);
  const netWorth = S => assets(S) + (S.house || 0) - loanLeft(S); // 淨資產：擁有的減掉欠的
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
    const within = (v, r) => !r || ((r.min == null || v >= r.min) && (r.max == null || v <= r.max));
    if (!within(S.acc.cash + S.acc.save - S.acc.debt, c.money)) return false; // 現金＋存款－負債
    if (!within(assets(S), c.assets)) return false;
    for (const k in c.accounts || {}) if (!within(S.acc[k], c.accounts[k])) return false;
    return true;
  }
  const hasConditions = ev => isObj(ev.conditions) && Object.keys(ev.conditions).length > 0;

  const ACCOUNTS = ['cash', 'save', 'invest', 'debt'];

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
      } else if (k === 'money' || k === 'assets') {
        if (!isObj(c[k])) out.push(`${where}.${k} 要寫成 { min: 數字 } 或 { max: 數字 }`);
      } else if (k === 'accounts') {
        for (const a of Object.keys(c.accounts || {})) if (!ACCOUNTS.includes(a)) out.push(`${where}.accounts 有不認識的帳戶「${a}」`);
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
    if (o.accounts != null) {
      if (!isObj(o.accounts)) out.push(where + '.accounts 必須是物件');
      else for (const k of Object.keys(o.accounts)) if (!ACCOUNTS.includes(k) || !Number.isFinite(o.accounts[k]) || Math.abs(o.accounts[k]) > 500) out.push(`${where}.accounts.${k} 不正確（只能用 cash、save、invest、debt，數字在 -500～500）`);
    }
    if (o.transfer != null && !(isObj(o.transfer) && ['cash', 'save', 'invest'].includes(o.transfer.from) && ['cash', 'save', 'invest'].includes(o.transfer.to) && o.transfer.percent > 0 && o.transfer.percent <= 100)) out.push(where + '.transfer 需要 from、to（cash／save／invest）和 percent（1～100）');
    if (o.relief != null && !(o.relief > 0 && o.relief <= 100)) out.push(where + '.relief 必須是 1～100（減少負債的百分比）');
    if (o.house != null && !(o.house > 0)) out.push(where + '.house 必須是房價（萬元）');
    if (o.split != null && !(o.split > 0 && o.split <= 60)) out.push(where + '.split 必須是 1～60（分出去的存款與投資百分比）');
    if (o.healthCap != null && !(Math.abs(o.healthCap) <= 30)) out.push(where + '.healthCap 必須在 -30～30');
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
    if (ev.gap != null && !(ev.gap >= 2 && ev.once === false)) out.push('gap 必須是 2 以上，而且只能用在 once: false 的事件');
    if (typeof ev.once !== 'boolean') out.push('once 必須是 true 或 false');
    if (!('conditions' in ev)) out.push('缺少 conditions（沒有條件請寫 {}）');
    checkCondition(ev.conditions, 'conditions', out);
    if (ev.milestone != null && !MILESTONES.some(m => m.key === ev.milestone) && !SERVICE_KEYS.includes(ev.milestone)) out.push(`milestone「${ev.milestone}」不存在`);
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

  /* ---------- 事件相似度：比較用字和標記，不需要替事件分類 ---------- */
  const simCache = new Map(), partsCache = new WeakMap();
  function eventParts(e) {
    if (partsCache.has(e)) return partsCache.get(e);
    const t = (e.title + e.title + e.text + e.choices.map(c => c.text).join('')).replace(/[，。、！？「」：；…～（）\s]/g, ''), grams = new Set();
    for (let i = 0; i < t.length - 1; i++) grams.add(t.slice(i, i + 2));
    const flags = new Set([].concat(...e.choices.map(c => (c.flagsAdd || []).concat(c.flagsRemove || [], ...(c.probability || []).map(p => p.flagsAdd || [])))));
    const v = { grams, flags }; partsCache.set(e, v); return v;
  }
  function similarity(a, b) {
    if (a.id === b.id) return 1;
    const key = a.id < b.id ? a.id + '|' + b.id : b.id + '|' + a.id;
    if (simCache.has(key)) return simCache.get(key);
    const A = eventParts(a), B = eventParts(b), share = (x, y) => { let n = 0; for (const g of x) if (y.has(g)) n++; return n / Math.max(1, Math.min(x.size, y.size)); };
    const v = share(A.grams, B.grams) + (A.flags.size && B.flags.size ? share(A.flags, B.flags) * 0.25 : 0);
    simCache.set(key, v); return v;
  }

  /* ---------- 短代碼：把幾個小數字包成英文與數字，最後兩碼用來檢查有沒有打錯 ---------- */
  const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 沒有容易看錯的 I、O、0、1
  const checkBits = (bits, kind) => Math.floor(roll(kind + bits) * 1024).toString(2).padStart(10, '0');
  function packCode(fields, kind) { // fields: [[數值, 位元數], ...]，總和要是 5 的倍數
    const bits = fields.map(([v, n]) => v.toString(2).padStart(n, '0')).join('');
    const all = bits + checkBits(bits, kind);
    let out = ''; for (let i = 0; i < all.length; i += 5) out += ABC[parseInt(all.slice(i, i + 5), 2)];
    return out.slice(0, out.length / 2) + '-' + out.slice(out.length / 2);
  }
  function unpackCode(text, sizes, kind) {
    const t = String(text || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), total = sizes.reduce((a, b) => a + b, 0);
    if (t.length !== total / 5 + 2 || [...t].some(c => !ABC.includes(c))) return null;
    const all = [...t].map(c => ABC.indexOf(c).toString(2).padStart(5, '0')).join(''), bits = all.slice(0, total);
    if (all.slice(total) !== checkBits(bits, kind)) return null;
    let at = 0; return sizes.map(n => parseInt(bits.slice(at, at += n), 2));
  }
  // 班級代碼：長度、三張起始卡（0＝由代碼決定）、亂數種子。卡片清單只能往後加，舊代碼才不會改變意思。
  const CLASS_BITS = [2, 3, 4, 4, 2, 15], OLD_CLASS_BITS = [2, 3, 4, 4, 17], KINDS = ['region', 'family', 'talent'];
  function makeClassCode(length, cards, seed) {
    return packCode([[Object.keys(LENGTHS).indexOf(length), 2]].concat(KINDS.map((k, i) => [CARDS[k].findIndex(c => c.id === cards[k]) + 1, CLASS_BITS[i + 1]]), [[Object.keys(GENDERS).indexOf(cards.gender) + 1, 2], [seed % 32768, 15]]), 'class3');
  }
  function readClassCode(text) {
    let v = unpackCode(text, CLASS_BITS, 'class3');
    if (!v) { v = unpackCode(text, OLD_CLASS_BITS, 'class'); if (v) v = [v[0], v[1], v[2], v[3], 0, v[4]]; } // 2.0 版的代碼
    if (!v || !Object.keys(LENGTHS)[v[0]] || v[4] > 2 || KINDS.some((k, i) => v[i + 1] > CARDS[k].length)) return null;
    const seed = 'class-' + v[5], cards = {}, fixed = {};
    KINDS.forEach((k, i) => { fixed[k] = v[i + 1] > 0; cards[k] = (v[i + 1] ? CARDS[k][v[i + 1] - 1] : CARDS[k][Math.floor(roll(seed + k) * CARDS[k].length)]).id; });
    fixed.gender = v[4] > 0; cards.gender = Object.keys(GENDERS)[v[4] ? v[4] - 1 : roll(seed + 'gender') < 0.5 ? 0 : 1];
    const t = String(text).toUpperCase().replace(/[^A-Z0-9]/g, '');
    return { code: t.slice(0, 4) + '-' + t.slice(4), length: Object.keys(LENGTHS)[v[0]], cards, fixed, seed };
  }
  // 結局代碼：結局、長度、六項狀態（每 10 分一級）、淨資產區間。不含姓名。
  const ASSET_BANDS = [[-50, '負債超過 50 萬'], [0, '負債 50 萬以內'], [100, '0～100 萬'], [300, '100～300 萬'], [600, '300～600 萬'], [1000, '600～1,000 萬'], [2000, '1,000～2,000 萬'], [Infinity, '超過 2,000 萬']];
  const RESULT_BITS = [6, 2, 4, 4, 4, 4, 4, 4, 3, 5];
  function makeResultCode(endingIndex, length, stats, worth, salt) {
    const values = [endingIndex, Object.keys(LENGTHS).indexOf(length)].concat(STAT_KEYS.map(k => clamp(Math.floor(Math.round(stats[k]) / 10), 0, 9)), [ASSET_BANDS.findIndex(b => worth < b[0])], [Math.floor(roll(salt) * 32)]);
    return packCode(values.map((v, i) => [v, RESULT_BITS[i]]), 'result');
  }
  function readResultCode(text) {
    const v = unpackCode(text, RESULT_BITS, 'result');
    if (!v || v.slice(2, 8).some(x => x > 9) || !Object.keys(LENGTHS)[v[1]]) return null;
    const stats = {}; STAT_KEYS.forEach((k, i) => { stats[k] = v[i + 2] * 10 + 5; });
    return { ending: v[0], length: Object.keys(LENGTHS)[v[1]], stats, band: v[8] };
  }

  /* ---------- 引擎本體 ---------- */
  function createEngine(data) {
    const { good: events, errors } = checkEvents(data.events);
    const jobs = data.jobs || {}, flagNames = data.flags || {}, endings = data.endings || [];
    const version = String(data.version || '0');
    const byId = new Map(events.map(e => [e.id, e]));
    const jobOf = S => { const f = Object.keys(S.flags).find(k => k.startsWith('job_') && jobs[k]); return f ? Object.assign({ id: f }, jobs[f]) : null; };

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
        const list = events.filter(e => !e.milestone && (!hasConditions(e) || e.shared) && fits(e, s.age) && !(e.id in used && (e.once || s.age - used[e.id] < REPEAT_GAP)));
        const fresh = list.filter(e => !Object.keys(used).some(id => s.age - used[id] <= 5 && similarity(e, byId.get(id)) > SIMILAR));
        const ev = best(fresh.length ? fresh : list, seed, 'shared');
        if (ev) { s.id = ev.id; used[ev.id] = s.age; }
      });
      return slots;
    }
    const fits = (e, age) => age >= e.ageMin && age <= e.ageMax;
    // focus：生活重心會讓相關的事件更容易出現（只影響回響題，不影響全班共同題）
    function best(list, seed, salt, focus) {
      let top = null, score = -1;
      for (const e of list) {
        const related = focus && e.choices.some(c => Math.abs((c.effects || {})[focus]) >= 4);
        const p = Math.pow(priority(seed, e, salt), related ? 1 / 3 : 1); if (p > score) { score = p; top = e; }
      }
      return top;
    }

    function newGame(opt) {
      const S = {
        format: SAVE_FORMAT, gameVersion: GAME_VERSION, eventsVersion: version, eventsCount: events.length,
        seed: String(opt.seed), mode: opt.mode || 'random', classCode: opt.classCode || null, length: LENGTHS[opt.length] ? opt.length : 'standard',
        nick: opt.nick || '小旅人', look: opt.look || {}, cards: opt.cards,
        stats: { health: 62, skill: 36, literacy: 28, social: 50, happy: 62, finance: 24 }, healthCap: 100,
        acc: { cash: 0, save: 0, invest: 0, debt: 0 }, house: 0, reliefUsed: 0, hospital: 0, lifeEnd: LAST_AGE, track: {}, focus: null, focusLog: [],
        age: 0, flags: {}, sources: {}, seen: {}, history: [], delayed: [], loans: [],
        work: { years: 0, jobYears: 0, earned: 0 }, home: { save: 10 }, service: null, ledger: emptyLedger(0), ledgers: [], i: 0, phase: 'focus', cur: null
      };
      for (const kind of ['region', 'family', 'talent']) {
        const card = CARDS[kind].find(c => c.id === opt.cards[kind]);
        for (const k in card.effects) S.stats[k] += card.effects[k];
        S.acc.cash += card.money || 0;
        S.flags[card.id] = 0;
      }
      const gender = GENDERS[opt.cards.gender] ? opt.cards.gender : roll(S.seed + 'gender') < 0.5 ? 'gender_m' : 'gender_f';
      S.cards = Object.assign({}, opt.cards, { gender }); S.flags[gender] = 0;
      S.ledger = emptyLedger(assets(S), S.home.save);
      S.slots = plan(S.seed, S.length);
      prepare(S);
      return S;
    }

    /* ---------- 時間前進：每年結算一次 ---------- */
    const FLOWS = ['income', 'living', 'home', 'family', 'cover', 'medical', 'loan', 'interest', 'invest', 'study', 'aid', 'event', 'gift', 'support', 'smoke', 'drink', 'bet', 'kidedu'];
    // 家裡的帳另外記：fam_in 存下的錢、fam_after 課後安排、fam_school 學雜費；tui_ 開頭是學雜費由誰付
    const FAMILY = ['fam_in', 'fam_after', 'fam_school', 'fam_gift', 'fam_support', 'tui_sum', 'tui_fam', 'tui_loan', 'tui_self'];
    function emptyLedger(start, fam) { const L = { start, fam_start: fam || 0 }; for (const k of FLOWS.concat(FAMILY)) L[k] = 0; return L; }

    // 花錢：先用現金，不夠用存款補，再不夠才變成負債；欠到上限就由社會救助幫忙
    function spend(S, amount, why) {
      let left = amount; const a = S.acc;
      const cash = Math.min(left, Math.max(0, a.cash)); a.cash -= cash; left -= cash;
      const save = Math.min(left, Math.max(0, a.save)); a.save -= save; left -= save;
      const debt = Math.min(left, Math.max(0, DEBT_LIMIT - a.debt)); a.debt += debt; left -= debt;
      if (left > 1e-9) S.ledger.aid += left;
      if (why) { why.fromSave += save; why.toDebt += debt; why.aid += Math.max(0, left); }
    }
    const addMoney = (S, v, why) => { if (v >= 0) S.acc.cash += v; else spend(S, -v, why); };

    function salaryOf(S, job) {
      const exp = clamp((S.work.jobYears * 0.7 + S.work.years * 0.3) / 18, 0, 1);
      let pay = job.start + (job.top - job.start) * exp;
      pay *= 0.86 + 0.28 * S.stats.skill / 100;
      if (S.stats.health < 30) pay *= 0.85; // 身體不好，請假變多
      if (has(S, 'burnout')) pay *= 0.6;
      if (has(S, 'isolated')) pay *= 0.9;
      if (has(S, 'parttime_exp') && S.work.years < 5) pay *= 1.05; // 打工經驗讓求職比較順利
      if (has(S, 'case_record')) pay *= 0.88; // 酒駕案件影響工作
      if (has(S, 'drink_heavy')) pay *= 0.94; // 睡不好，工作常出錯
      if (kidYears(S)) pay *= (KID_CARE[kidOf(S)] || {}).pay || 1; // 自己陪孩子，加班和出差變少
      // 在家越久，重新工作時的薪水越低；做久了會慢慢追上來。有人協助的人差距比較小
      if (S.track.stay) pay *= 1 - clamp(S.track.stay * 0.025, 0, 0.35) * (has(S, 'helped_back') ? 0.6 : 1) * clamp(1 - S.work.jobYears / 8, 0, 1);
      if (has(S, 'license_lost') && job.id === 'job_driver') pay *= 0.6;
      if (S.focus && FOCUS[S.focus.key].income) pay *= 1 + FOCUS[S.focus.key].income;
      return pay;
    }
    const kidOf = S => Object.keys(S.flags).find(f => KID_CARE[f]);
    const kidYears = S => kidOf(S) && S.age - S.flags[kidOf(S)] < 8;
    const pensionOf = S => 8 + (S.work.years ? S.work.earned / S.work.years : 0) * 0.011 * Math.min(S.work.years, 40);
    // 這一年的投資漲跌，同種子的人相同。平均約 5%，但每年差很多，也會連續下跌
    function market(S, year) {
      const n = roll(`${S.seed}|market|${year}|a`) + roll(`${S.seed}|market|${year}|b`) + roll(`${S.seed}|market|${year}|c`) - 1.5;
      return clamp(0.05 + n * 0.26, -0.32, 0.32);
    }

    const familyCard = S => CARDS.family.find(c => has(S, c.id)) || CARDS.family[0];
    const gradAge = S => has(S, 'way_night') && (has(S, 'study_uni') || has(S, 'study_tech')) ? 24 : 23; // 進修部晚一年畢業
    const studying = (S, y) => (has(S, 'study_uni') || has(S, 'study_tech')) && y < gradAge(S);
    const schoolOf = (S, y) => y >= 16 && y <= 18 ? (has(S, 'hs_private') ? 'hs_private' : 'hs_public') : studying(S, y) && y >= 19 ? (has(S, 'uni_private') ? 'uni_private' : 'uni_public') : null;
    // 每學期自付的學雜費：同一個種子固定，進修部比較低
    function semesterFee(S, key) {
      const [lo, hi] = TUITION[key].net;
      return round1((lo + (hi - lo) * roll(S.seed + '|fee|' + key)) * (key.startsWith('uni') && has(S, 'way_night') ? 0.8 : 1));
    }
    const routineOf = S => { const k = Object.keys(S.flags).find(f => ROUTINES[f]); return k ? ROUTINES[k] : null; };
    // 課後照顧與晚自習：家裡手頭很緊時可以申請減免
    const routineCost = (S, c) => c.aid && S.home.save < 15 ? 0 : c.cost;
    function borrowForSchool(S, v) {
      let l = S.loans.find(x => x.study && !x.payment);
      if (!l) { l = { name: '就學貸款', study: true, amount: 0, left: 0, rate: 0.8, years: 99, payment: 0 }; S.loans.push(l); }
      l.amount = round1(l.amount + v); l.left = round1(l.left + v);
    }
    // 這幾題會決定當年的費用，所以那一年等選完才結算
    const FEE_KEYS = ['after_school', 'after_junior', 'hs_type', 'study_money'];
    // 家裡每年存一點錢，再付課後安排和學雜費。付不完的學雜費才由孩子打工或借學貸。
    function familyYear(S, y, notes) {
      if (y <= 22 || studying(S, y)) { const v = familyCard(S).home; S.home.save += v; S.ledger.fam_in += v; }
      if (S.slots.slice(S.i).some(s => FEE_KEYS.includes(s.key) && s.age === y)) S.feeDue = y;
      else payFees(S, y, notes);
    }
    function payFees(S, y, notes) {
      const L = S.ledger, H = S.home;
      S.feeDue = null;
      const c = y >= 8 && y <= 15 && routineOf(S);
      if (c) { const v = Math.min(H.save, routineCost(S, c)); H.save -= v; L.fam_after += v;
        for (const k in c.year) shift(S, k, c.year[k]);
        if (c.self) shift(S, 'skill', has(S, 'self_study') || has(S, 'reading_habit') || (S.focus && S.focus.key === 'study') ? 1.1 : has(S, 'screen_heavy') ? -0.6 : 0); // 自己安排時，好壞看習慣
      }
      const key = schoolOf(S, y);
      if (key) {
        const fee = semesterFee(S, key) * 2; L.tui_sum += fee; L.tui_sem = fee / 2; L.tui_key = key; // 一年兩學期
        if (has(S, y <= 18 ? 'hs_loan' : 'way_loan')) { borrowForSchool(S, fee); L.tui_loan += fee; }
        else {
          const own = y > 18 && (has(S, 'way_work') || has(S, 'way_night')) ? fee : 0, fam = Math.min(H.save, fee - own), self = y <= 18 ? 0 : fee - fam;
          H.save -= fam; L.fam_school += fam; L.tui_fam += y <= 18 ? fee : fam; // 高中以前不夠的部分由助學金補上
          if (self > 0.001) { L.tui_self += self; L.study -= self; addMoney(S, -self); }
        }
      }
      if (H.save < 6 && (c && c.cost > 3 || key) && !S.track.tight) { S.track.tight = true; notes.push({ type: 'note', text: '這幾年教育支出比較多，家裡的儲蓄變少了。大家一起記帳、減少外食，也跟你說：「我們會一起想辦法。」' }); }
    }
    /* 在家休息時由家人支援。爸媽每年還能存下一點錢，存款用完就只剩那一點；
       爸媽退休後更少，過世後就停止。家庭背景不同，能撐的時間也不同。 */
    function familySupport(S, y, need, notes) {
      const H = S.home, L = S.ledger;
      if (has(S, 'parents_gone')) return 0;
      const retired = y >= 35 + Math.floor(roll(S.seed + '|parents') * 6);
      const v = (familyCard(S).home - 2.5) * 3.2 * (retired ? 0.3 : 1); H.save += v; L.fam_in += v;
      const help = clamp(need, 0, H.save); H.save -= help; L.fam_support += help;
      if (H.save < 6 && !has(S, 'stay_tight')) { addFlag(S, 'stay_tight', null); notes.push({ type: 'note', text: retired ? '爸媽退休了，家裡的存款也快用完，能幫你的錢變少了。' : '家裡的存款快用完了。爸媽開始擔心，以後還能幫你多久。' }); }
      return help;
    }
    function moneyYear(S, y, notes) {
      const L = S.ledger, a = S.acc;
      const flow = (k, v) => { L[k] += v; addMoney(S, v); };
      const region = CARDS.region.find(c => has(S, c.id)) || CARDS.region[1];
      familyYear(S, y, notes);
      if (y <= 18) {
        if (y >= 7) flow('income', has(S, 'saving_habit') ? 0.4 : 0.2);
        if (y >= 16 && has(S, 'hs_night')) flow('income', 8); // 白天工作的收入，扣掉交通與吃飯
        if (has(S, 'saving_habit') && a.cash > 0.5) { a.save += a.cash - 0.5; a.cash = 0.5; }
        return;
      }
      const job = jobOf(S);
      if (S.service && S.service.age === y) { // 服役一年：薪餉不高，吃住由部隊或機關負責
        flow('income', 24); flow('living', -11);
        return;
      }
      if (studying(S, y)) {
        if (has(S, 'way_night') && job) { const pay = salaryOf(S, job); S.work.years++; S.work.earned += pay; flow('income', pay); flow('living', -21); }
        else if (has(S, 'way_work')) { flow('income', 11); flow('living', -4); }
        else { if (has(S, 'parttime_exp') || (S.focus && S.focus.key === 'money')) flow('income', 3); flow('living', -1); }
        return;
      }
      const debt = a.debt > 5;
      let income = 0;
      if (job && job.id === 'job_retired') {
        // 退休金：做得越久、平均薪水越高，領得越多；沒工作過也有基本保障
        // 65 歲才開始請領；晚一年請領每年多 4%，最多多 20%
        if (y >= 65) income = pensionOf(S) * (1 + 0.04 * clamp(S.flags.job_retired - 65, 0, 5));
      } else if (job && job.start != null) {
        income = salaryOf(S, job);
        S.work.years++; S.work.jobYears++; S.work.earned += income;
        if (y > 65 && job.id === 'job_parttime') income += pensionOf(S); // 半天工作，同時請領退休金
      }
      const stay = has(S, 'stay_home');
      let living = y > 65 ? 21 : stay ? 14 : 22;
      if (stay) income = 0;
      else if (!job && y <= 22) income = 30; // 職業訓練與學徒期間的津貼和收入
      else if (!job && y <= gradAge(S) + 1) income = 20; // 剛畢業，下半年才開始上班
      if (has(S, 'partner')) { income += y <= 64 ? 45 : 17; living += 20; }
      if (debt) living *= 0.78; // 有負債時省吃儉用，也能申請補助
      living += income * 0.18 + Math.max(0, income - 90) * 0.12; // 稅、勞健保與日常開銷，收入高稅也高
      if (y > 65 && assets(S) > 200) living += (assets(S) - 200) * 0.03; // 退休後會用以前的存款過生活
      flow('income', income);
      let habit = 0;
      for (const f in HABITS) if (has(S, f)) { const x = HABITS[f], v = x.cost + (x.share ? Math.min(15, Math.max(0, a.cash + a.save) * x.share) : 0); habit += v; flow(x.book, -v); }
      const kidedu = kidYears(S) ? KID_CARE[kidOf(S)].cost * (has(S, 'child2') ? 1.8 : 1) : 0;
      if (kidedu) flow('kidedu', -kidedu);
      const home = has(S, 'home_own') ? 3 : has(S, 'home_rent') ? region.rent * (has(S, 'partner') ? 1.35 : 1) * (debt ? 0.6 : 1) : 4;
      let kin = 0;
      const years = f => has(S, f) ? y - S.flags[f] : 99;
      if (years('child') < 21) kin += 14;
      if (years('child2') < 21) kin += 10;
      if (years('care_parents') < 12) kin += 7;
      const cover = has(S, 'insurance') ? 2.4 : 0;
      const medical = 0.6 + Math.max(0, 55 - S.stats.health) * 0.09 + (has(S, 'chronic') ? 0.8 : 0) + (has(S, 'disabled') ? 6 : 0);
      let loan = 0;
      for (const l of S.loans) {
        if (l.study && !l.payment) { // 就學貸款：畢業（服完兵役）後有兩年寬限期，再分期還
          if (!l.from) l.from = y + 2 + (S.service && S.service.age > y ? 1 : 0);
          if (y < l.from) continue;
          l.years = clamp(Math.ceil(l.left / 3.5), 3, 12); const q = l.rate / 100; l.payment = Math.max(0.1, l.left * q / (1 - Math.pow(1 + q, -l.years)));
          notes.push({ type: 'note', text: `就學貸款開始還了：每年約 ${round1(l.payment)} 萬元，分 ${l.years} 年。這筆錢讓你先把書讀完，現在有能力慢慢還。` });
        }
        loan += l.payment; l.left = Math.max(0, l.left * (1 + l.rate / 100) - l.payment); l.years--; }
      if (S.loans.some(l => l.study && l.years <= 0)) { addFlag(S, 'loan_done', null); S.stats.finance = Math.min(98, S.stats.finance + 2); notes.push({ type: 'note', text: '就學貸款還清了！你每一期都有還，銀行也看見你的信用。' }); }
      S.loans = S.loans.filter(l => l.years > 0);
      // 有剩錢時多少會花掉一些；有儲蓄習慣的人花得比較少
      const spare = income - living - home - kin - cover - medical - loan - habit - kidedu;
      if (spare > 0) living += spare * (debt ? 0.08 : has(S, 'saving_habit') ? 0.42 : 0.66);
      if (stay) flow('support', familySupport(S, y, living + home - income, notes));
      flow('living', -living); flow('home', -home); flow('family', -kin); flow('cover', -cover); flow('medical', -medical); flow('loan', -loan);
      if (a.debt > 0) flow('interest', -a.debt * ((has(S, 'credit_debt') ? 0.14 : 0.055) + (has(S, 'credit_bad') ? 0.03 : 0)));
      if (a.save > 0) flow('interest', a.save * 0.01);
      if (a.invest > 0) { const v = a.invest * market(S, y); a.invest += v; L.invest += v; }

      // 年底整理：先還負債，再把多的現金存起來，最後才投資
      if (a.debt > 0 && !has(S, 'credit_debt')) {
        for (const from of ['cash', 'save', 'invest']) { const v = Math.min(a.debt, Math.max(0, a[from] - (from === 'cash' ? 3 : 0))); a[from] -= v; a.debt -= v; if (from === 'invest' && v > 0.5) notes.push({ type: 'note', text: `存款不夠還錢，你賣掉 ${round1(v)} 萬元的投資來還負債。` }); }
      }
      const extra = a.cash - (has(S, 'saving_habit') ? 8 : 20);
      if (extra > 0) {
        a.cash -= extra;
        const v = has(S, 'invest_index') && y <= 64 && a.save > 20 ? Math.min(extra * 0.4, 15) : 0;
        a.invest += v; a.save += extra - v;
      }
      // 不把雞蛋放在同一個籃子：投資太多時，把一部分換回存款；年紀大了比例更低
      const most = (a.save + a.invest) * (y > 60 ? 0.4 : 0.6);
      if (a.invest > most && a.invest > 20) { a.save += a.invest - most; a.invest = most; }
    }

    // 直接改變狀態，受健康上限影響
    const topOf = (S, k) => k === 'health' ? Math.min(98, S.healthCap) : 98;
    const shift = (S, k, v) => { S.stats[k] = clamp(S.stats[k] + v, 0, topOf(S, k)); };
    const gain = (now, v) => v > 0 && now > 55 ? v * clamp((100 - now) / 45, 0.08, 1) : v < 0 && now < 20 ? v * clamp(now / 20, 0.4, 1) : v; // 越高越難再進步，很低時跌得慢一點

    function bodyYear(S, y) {
      const st = S.stats, job = jobOf(S) || {};
      const pull = (k, to, speed) => { st[k] += (to - st[k]) * speed; };
      // 年輕時身體會慢慢恢復；年紀越大恢復得越慢，也會自然退化
      let h = y < 20 ? (64 - st.health) * 0.04 : y < 36 ? (62 - st.health) * 0.03 : y < 56 ? (60 - st.health) * 0.022 - 0.13 : y < 71 ? (57 - st.health) * 0.022 - 0.22 : (52 - st.health) * 0.02 - 0.3;
      if (has(S, 'exercise_habit')) h += 0.28;
      if (has(S, 'late_sleep')) h -= 0.2;
      if (has(S, 'chronic')) h -= has(S, 'regular_check') ? 0.05 : 0.25;
      if (has(S, 'burnout')) h += 2; // 被迫休息，身體慢慢回來
      h += job.health || 0;
      let joy = 54 + (job.joy || 0);
      if (has(S, 'partner') || has(S, 'good_friend') || (has(S, 'single_happy') && (has(S, 'separated') || has(S, 'widowed')))) joy += 4;
      if (has(S, 'side_hobby')) joy += 4;
      if (S.acc.debt > 5) joy -= 12;
      if (has(S, 'debt_spiral')) joy -= 6;
      if (st.health < 35) joy -= 8;
      if (st.social < 25) joy -= 8;
      if (has(S, 'isolated')) joy -= 4;
      pull('happy', joy, 0.035);
      if (has(S, 'burnout')) st.happy += 1.5;
      const bond = 45 + (has(S, 'partner') ? 5 : 0) + (has(S, 'good_friend') ? 5 : 0) + (has(S, 'volunteer') ? 6 : 0);
      pull('social', bond, 0.025);
      if (y >= 7 && y <= 22) { st.skill += 0.55; st.literacy += 0.75; } else if (y > 60) { st.skill -= has(S, 'late_learn') ? 0.05 : 0.3; st.literacy -= has(S, 'late_learn') ? 0 : 0.2; }
      if (has(S, 'addict_phone')) { h -= 0.35; st.happy -= 0.3; st.skill -= 0.25; st.social -= 0.2; }
      if (y >= 16 && y <= 18 && has(S, 'hs_night')) { h -= 0.7; st.happy -= 0.4; st.finance += 1; st.literacy += 0.3; }
      if (studying(S, y) && has(S, 'way_work')) { h -= 0.8; st.happy -= 0.5; st.finance += 1; st.social += 0.4; }
      if (studying(S, y) && has(S, 'way_night')) { h -= 0.9; st.happy -= 0.6; st.finance += 1.2; st.literacy += 0.4; }
      if (S.service && S.service.age === y) { h += 4; st.social += 4; st.skill += 1.5; st.happy -= 3; }
      for (const f in HABITS) if (has(S, f)) {
        const x = HABITS[f]; for (const k in x.year) if (k === 'health') h += x.year[k]; else st[k] += x.year[k];
        if (x.home && (has(S, 'partner') || has(S, 'child'))) st.social += x.home;
      }
      for (const f in RECOVER) if (has(S, f) && y - S.flags[f] <= RECOVER[f].years) h += RECOVER[f].health;
      if (kidYears(S)) { const x = KID_CARE[kidOf(S)].year; for (const k in x) if (k === 'health') h += x[k]; else st[k] += x[k]; }
      if (has(S, 'stay_home')) { // 剛開始很輕鬆，久了作息、技能和人際慢慢退步
        const n = S.track.stayRun || 0;
        st.happy += has(S, 'stay_low') ? -0.6 : n < 2 ? 2 : -0.5; st.skill -= 0.9; st.social -= 0.6; st.finance -= 0.3; h -= n < 2 ? 0 : 0.55;
      }
      st.health += h;
      if (S.focus) {
        const f = FOCUS[S.focus.key], len = STAGES[S.focus.stage].to - Math.max(1, STAGES[S.focus.stage].from) + 1;
        for (const k in f.total) { const v = gain(st[k], f.total[k] / len); shift(S, k, v); S.focus.sum[k] = (S.focus.sum[k] || 0) + v; }
      }
      for (const k of STAT_KEYS) st[k] = clamp(st[k], 0, topOf(S, k));
    }

    /* ---------- 會持續好幾年的狀態 ---------- */
    function statesYear(S, y, notes) {
      const t = S.track, st = S.stats, job = jobOf(S);
      const count = (k, on) => { t[k] = on ? (t[k] || 0) + 1 : Math.max(0, (t[k] || 0) - 1); return t[k]; };
      const begin = (f, text) => { addFlag(S, f, null); notes.push({ type: 'state', on: true, title: STATES[f] ? '新的狀態：' + STATES[f].name : f, text }); };
      const end = (f, text) => { delete S.flags[f]; delete S.sources[f]; notes.push({ type: 'state', on: false, title: '好轉了：' + STATES[f].name, text }); };

      const screen = count('screen', has(S, 'screen_heavy'));
      if (y >= 9 && screen >= 3 && !has(S, 'addict_phone')) begin('addict_phone', '長時間看螢幕好幾年，現在手機不在身邊就會心慌。');
      else if (has(S, 'addict_phone') && screen === 0 && y - S.flags.addict_phone >= 3) end('addict_phone', '你慢慢找回自己的時間，不再一直想著手機。');

      const working = job && job.start != null;
      if (has(S, 'stay_home')) {
        t.stay = (t.stay || 0) + 1; t.stayRun = (t.stayRun || 0) + 1;
        if (t.stayRun >= 5) addFlag(S, 'stay_long', null);
        if (t.stayRun >= 10) addFlag(S, 'stay_verylong', null);
      }
      // 半天工作做滿三年，學會工作、認識了人，就有機會轉成正職
      if (job && job.id === 'job_parttime' && y < 60 && S.work.jobYears >= 3 && !has(S, 'disabled') && !(has(S, 'care_parents') && y - S.flags.care_parents < 6)) {
        const years = S.work.jobYears; addFlag(S, backJob(S), null); S.work.jobYears = years;
        notes.push({ type: 'note', text: '你從半天的工作開始，一做就是三年。主管問你：「要不要轉成正職？」你點了點頭。' });
      }
      // 偶爾抽、偶爾喝，有一小部分的人會慢慢變成習慣；年輕時吸過電子煙的人更容易
      if (has(S, 'smoke_some') && roll(`${S.seed}|smoke|${y}`) < (has(S, 'smoked') ? 0.09 : 0.03)) begin('smoke_daily', '原本只是偶爾抽，不知不覺變成每天都想抽。尼古丁會讓人上癮，這不是意志力的問題。');
      if (has(S, 'drink_some') && roll(`${S.seed}|drink|${y}`) < 0.007) begin('drink_heavy', '原本只喝一點點，最近越喝越多，早上常常頭痛。');
      if (y >= 19 && working && !has(S, 'burnout') && (st.health < 28 || st.happy < 26)) begin('burnout', '身體和心情都撐到極限了，你被迫請假休息，這段時間收入變少。');
      else if (has(S, 'burnout') && (!working || (st.health >= Math.min(36, S.healthCap - 4) && st.happy >= 36))) end('burnout', '休息之後，你的力氣慢慢回來了。');

      const low = count('lonely', st.social < 33 || st.happy < 28);
      if (y >= 13 && low >= 3 && !has(S, 'isolated')) begin('isolated', '你很久沒有好好和人說話了，工作時也常常提不起勁。');
      else if (has(S, 'isolated') && st.social >= 38 && st.happy >= 34) end('isolated', '有人陪你說話，日子又有了溫度。');
      if (has(S, 'isolated') && low >= 5 && has(S, 'partner')) {
        for (const f of ['partner', 'married']) { delete S.flags[f]; delete S.sources[f]; }
        addFlag(S, 'separated', null);
        notes.push({ type: 'state', on: true, title: '分開生活', text: '你們太久沒有好好說話，決定分開生活。這不是誰的錯，關係也需要時間照顧。' });
      }

      if (y >= 19) {
        const deep = count('debt', S.acc.debt > 25);
        if (deep >= 2 && !has(S, 'debt_spiral')) { begin('debt_spiral', '欠的錢每年都長出利息，你要先付利息，才能慢慢還本金。'); if (!has(S, 'credit_bad')) begin('credit_bad', '因為欠款太多，銀行覺得借錢給你風險比較高。'); }
        else if (has(S, 'debt_spiral') && S.acc.debt < 10) end('debt_spiral', '你一步一步把欠款還到剩下一點點了。');
        if (has(S, 'credit_debt') && S.acc.debt < 0.05) delete S.flags.credit_debt;
        if (has(S, 'credit_bad') && S.acc.debt < 1 && y - S.flags.credit_bad >= 7) end('credit_bad', '你準時還錢好幾年，信用紀錄恢復了。');
      }

      // 健康太低：住院；一再住院會留下長期的影響
      if (y >= 13 && st.health <= 15 && y - (t.hospitalAt || -9) >= 3) {
        t.hospitalAt = y; S.hospital++;
        const cost = y < 19 ? 0 : has(S, 'insurance') ? 3 : 9;
        if (cost) { S.ledger.medical -= cost; spend(S, cost); }
        st.health += 12; addFlag(S, 'hospitalized', null);
        notes.push({ type: 'state', on: true, title: '住院了', text: `健康太低，身體撐不住了。你住院治療，${cost ? `花了 ${cost} 萬元${cost === 3 ? '（保險分擔了一部分）' : ''}` : '醫療費由家人負擔'}，也把很多事停了下來。` });
        if (S.hospital >= 2 && y >= 30 && !has(S, 'disabled')) {
          S.healthCap = Math.max(40, S.healthCap - 15);
          begin('disabled', '一再住院之後，有些事身體做不到了。' + (working && job.id !== 'job_parttime' ? '你只能改做半天的工作。' : ''));
          if (working) addFlag(S, 'job_parttime', null);
        }
      }
      if (has(S, 'disabled') && working && job.id !== 'job_parttime') addFlag(S, 'job_parttime', null);
      if (S.healthCap >= 98 && has(S, 'injury')) end('injury', '持續復健之後，舊傷不再影響你了。');
    }

    function graduate(S, notes) {
      const edu = has(S, 'study_uni') ? 'edu_university' : has(S, 'study_tech') ? 'edu_tech' : has(S, 'study_train') ? 'edu_training' : has(S, 'track_voc') ? 'edu_vocational' : 'edu_highschool';
      addFlag(S, edu, null);
      if (has(S, 'study_uni') || has(S, 'study_tech')) notes.push({ type: 'note', text: '你畢業了！學會的東西會跟著你，接下來換你開始賺錢養活自己。' });
      for (const f of Object.keys(S.flags)) if (f.startsWith('study_')) delete S.flags[f];
      const gift = round1(clamp(S.home.save * 0.4, 0, 30));
      if (gift >= 1) {
        S.home.save -= gift; S.ledger.fam_gift += gift; S.ledger.gift += gift; S.acc.save += gift;
        notes.push({ type: 'note', text: `家裡把教育儲蓄剩下的一部分給你當起步金，一共 ${gift} 萬元。之前的教育支出越多，這筆錢就越少。` });
      }
    }

    // 從現在的年齡走到 target 歲，回傳這段時間發生的事
    function advance(S, target) {
      const notes = [], m0 = assets(S), before = Object.assign({}, S.stats), startAge = S.age;
      const book0 = {}; for (const k of ['support', 'smoke', 'drink', 'bet', 'kidedu']) book0[k] = 0;
      let income = 0, out = 0, edu = 0;
      if (S.feeDue && target > S.age) payFees(S, S.feeDue, notes);
      for (let y = S.age + 1; y <= target; y++) {
        if (stageOf(y) !== stageOf(y - 1)) { closeLedger(S); closeFocus(S); }
        S.age = y;
        if (y === 16) for (const f of Object.keys(S.flags)) if (f.startsWith('after_')) delete S.flags[f];
        if (S.service && S.service.age === y) for (const f of Object.keys(S.flags)) if (f.startsWith('job_')) delete S.flags[f]; // 入伍前先離開原本的工作
        if (y === gradAge(S)) graduate(S, notes);
        if (y === 23 && !Object.keys(S.flags).some(f => f.startsWith('home_'))) addFlag(S, 'home_parents', null);
        const a = Object.assign({}, S.ledger);
        moneyYear(S, y, notes);
        for (const k of FLOWS) { const v = S.ledger[k] - a[k]; if (v > 0) income += v; else out -= v; }
        for (const k in book0) book0[k] += S.ledger[k] - a[k];
        edu += S.ledger.fam_after - a.fam_after + S.ledger.fam_school - a.fam_school;
        bodyYear(S, y);
        if (S.service && S.service.age === y - 1) { addFlag(S, 'served', null); notes.push({ type: 'note', text: '一年的兵役結束了。你把背包放下，帶著新的朋友和習慣，準備開始工作。' }); }
        statesYear(S, y, notes);
        // 65 歲以後還在工作的人，自己決定做到什麼時候；身體太累會提早休息
        const now = jobOf(S);
        if (y > 65 && now && now.start != null && (y >= 69 + Math.floor(roll(S.seed + '|retire') * 5) + (has(S, 'work_more') ? 3 : 0) || S.stats.health < 28)) {
          notes.push({ type: 'note', text: S.stats.health < 28 ? `身體告訴你該休息了。${y} 歲這年，你決定正式退休。` : `${y} 歲這年，你覺得時間差不多了，自己決定正式退休。` });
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
        notes.unshift({ type: 'time', years: target - startAge, income: round1(income), spend: round1(out), net: round1(assets(S) - m0), edu: round1(edu), book: book0, delta });
      }
      return notes;
    }
    function closeLedger(S) {
      const L = S.ledger; L.stage = stageOf(S.age); L.end = assets(S); L.fam_end = S.home.save; L.worth = netWorth(S);
      for (const k in L) if (k !== 'stage' && k !== 'tui_key') L[k] = round1(L[k]);
      S.ledgers.push(L); S.ledger = emptyLedger(assets(S), S.home.save);
    }
    function closeFocus(S) {
      if (!S.focus) return;
      const sum = {}; for (const k in S.focus.sum) { const v = Math.round(S.focus.sum[k]); if (v) sum[k] = v; }
      S.focusLog.push({ stage: S.focus.stage, key: S.focus.key, sum });
      S.focus = null;
      for (const f of Object.keys(S.flags)) if (f.startsWith('focus_')) delete S.flags[f];
    }
    function setFocus(S, key) {
      const stage = S.slots[S.i] && S.slots[S.i].stage;
      if (S.phase !== 'focus' || !FOCUS_STAGE[stage] || !FOCUS_STAGE[stage][key]) return false;
      S.focus = { key, stage, sum: {} };
      addFlag(S, 'focus_' + key, null);
      S.phase = 'choice';
      prepare(S);
      return true;
    }
    // 健康長期很差、一再住院，會縮短壽命。後面的題目會排得比較近，但每個人都能走完晚年。
    function fitLife(S) {
      const end = clamp(LAST_AGE - S.hospital * 2 - (has(S, 'disabled') ? 3 : 0) - (S.stats.health < 25 ? 3 : 0), Math.max(74, S.age), S.lifeEnd);
      if (end >= S.lifeEnd) return;
      const from = Math.max(S.age, 71);
      for (const s of S.slots.slice(S.i)) if (s.stage === 7) s.age = Math.round(from + Math.max(0, s.age - from) * (end - from) / Math.max(1, S.lifeEnd - from));
      S.lifeEnd = end;
    }

    /* 男生的兵役：念大專的人在畢業那年（23 或 24 歲），其他人在 19 歲。
       把這個階段的幾個題目位置換成兵役，正式工作（或拜師、第一份全職工作）往後一年。 */
    function arrangeService(S, stage) {
      if (!has(S, 'gender_m') && !has(S, 'gender_f')) return; // 舊存檔沒有設定性別，照原本的時間走
      const student = has(S, 'study_uni') || has(S, 'study_tech'), male = has(S, 'gender_m'), grad = gradAge(S);
      const row = S.slots.slice(S.i).filter(s => s.stage === stage), main = row.find(s => s.key === (stage === 3 ? 'major' : 'first_job'));
      const serve = male && !S.service && (stage === 3 ? !student : true);
      const gap = row.find(s => s.key === 'after_grad');
      if (stage === 4 && main) main.age = Math.max(main.age, grad + (serve ? 1 : 0));
      if (gap && main) gap.age = main.age;
      if (serve) {
        const age = stage === 3 ? 19 : grad, spare = row.filter(s => s.kind !== 'milestone' || s.key === 'study_money');
        S.service = { age };
        spare.slice(0, S.length === 'quick' ? 2 : 3).forEach((s, i) => { delete s.id; Object.assign(s, { kind: 'milestone', key: SERVICE_KEYS[i], age }); });
        for (const s of row) if (!SERVICE_KEYS.includes(s.key)) s.age = Math.max(s.age, age + 1);
      }
      const rank = s => SERVICE_KEYS.includes(s.key) ? SERVICE_KEYS.indexOf(s.key) : s === gap ? 4 : s === main ? 5 : 6;
      const at = S.slots.indexOf(row[0]);
      row.sort((a, b) => a.age - b.age || rank(a) - rank(b));
      if (row.length) S.slots.splice(at, row.length, ...row);
    }

    /* ---------- 選出這一題 ---------- */
    // 內容在講上班的事件，不會出現在正在家裡休息的人身上（看文字自動判斷，不用替事件分類）
    const atWork = new Map(events.map(e => [e.id, !e.milestone && !JSON.stringify(e.conditions || {}).includes('stay_') && /同事|主管|加班|公司|薪水|上班|裁員|升遷|客戶|客人|你的店|工作撞期/.test(e.title + e.text)]));
    function usable(S, e, age) {
      if (has(S, 'stay_home') && atWork.get(e.id)) return false;
      return fits(e, age) && !(e.id in S.seen && (e.once || age - S.seen[e.id] < (e.gap || REPEAT_GAP))) && meets(S, e.conditions);
    }
    // 和最近三題、五年內的題目，或下一個共同題太像，就先不要出現
    function tooSimilar(S, e) {
      const recent = S.history.filter((h, i) => i >= S.history.length - 3 || S.age - h.age <= 5).map(h => byId.get(h.id));
      const nextShared = S.slots.slice(S.i + 1, S.i + 3).map(s => byId.get(s.id));
      return recent.concat(nextShared).some(o => o && similarity(o, e) > SIMILAR);
    }
    function pick(S, slot) {
      const { seed } = S, age = slot.age;
      if (slot.kind === 'milestone' && !(slot.key === 'first_job' && (has(S, 'job_soldier') || has(S, 'stay_home')))) {
        const ev = best(events.filter(e => e.milestone === slot.key && usable(S, e, age)), seed, 'ms');
        if (ev) return ev;
      }
      // follow：選擇後一定要接續的事件（例如申請學貸後的帳單），條件符合就優先出現
      const follow = slot.kind !== 'milestone' && best(events.filter(e => e.follow && !e.milestone && usable(S, e, age)), seed, 'follow');
      if (follow) return follow;
      if (slot.kind === 'shared' && byId.has(slot.id) && usable(S, byId.get(slot.id), age)) return byId.get(slot.id);
      const free = events.filter(e => !e.milestone && usable(S, e, age));
      if (slot.kind === 'echo') {
        const list = free.filter(e => hasConditions(e) && !e.shared), focus = S.focus && FOCUS[S.focus.key].stat;
        const ev = best(list.filter(e => !tooSimilar(S, e)), seed, 'echo', focus);
        if (ev) return ev;
      }
      // 備用：避開已排給後面題目的事件，這樣全班的共同題不會亂掉
      const calm = list => { const ok = list.filter(e => !tooSimilar(S, e)); return ok.length ? ok : list; };
      const planned = new Set(S.slots.slice(S.i + 1).map(s => s.id).filter(Boolean));
      return best(calm(free.filter(e => !hasConditions(e) && !planned.has(e.id))), seed, 'shared') || best(calm(free.filter(e => !planned.has(e.id))), seed, 'any') || best(calm(free), seed, 'any')
        || best(events.filter(e => !e.milestone && e.ageMin <= STAGES[slot.stage].to && e.ageMax >= STAGES[slot.stage].from && !(e.id in S.seen) && meets(S, e.conditions)), seed, 'any');
    }

    // 準備第 i 題；進入新階段時先停下來選生活重心；沒有適合的事件就跳過這個位置
    function prepare(S) {
      let notes = [];
      while (S.i < S.slots.length) {
        const slot = S.slots[S.i];
        if (S.focusStage !== slot.stage) {
          S.focusStage = slot.stage;
          if (slot.stage === 3 || slot.stage === 4) arrangeService(S, slot.stage);
          notes = notes.concat(advance(S, STAGES[slot.stage].from));
          S.phase = 'focus';
          S.cur = { id: null, notes, stage: slot.stage };
          return;
        }
        if (slot.stage === 7) fitLife(S);
        if (slot.key === 'first_job' && has(S, 'stay_home') && S.slots[S.i + 1]) slot.age = Math.max(slot.age, Math.min(slot.age + 2, S.slots[S.i + 1].age)); // 在家休息：這一題往後，換成別的事
        notes = notes.concat(advance(S, Math.max(S.age, slot.age)));
        const ev = pick(S, slot);
        if (ev) {
          S.phase = 'choice';
          S.cur = { id: ev.id, notes, because: because(S, ev) };
          return;
        }
        S.slots.splice(S.i, 1);
      }
      finish(S, notes);
    }
    function finish(S, notes) {
      advance(S, Math.max(S.age, S.lifeEnd));
      if ((S.track.stay || 0) >= 15 && S.work.years < 12 && assets(S) < 20) addFlag(S, 'stay_broke', null); // 長期靠家人，存款也用完了
      closeLedger(S); closeFocus(S);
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
    // 重新找正職時，在家不到十年的人，還有機會回到和以前所學有關的工作
    const BACK_TO = { major_stem: 'job_mechanic', major_care: 'job_social', major_art: 'job_designer', major_craft: 'job_electrician' };
    const backJob = S => { const m = Object.keys(BACK_TO).find(k => has(S, k)); return m && jobs[BACK_TO[m]] && !has(S, 'stay_verylong') ? BACK_TO[m] : 'job_office'; };
    function addFlag(S, f, source) {
      if (f === 'job_office' && has(S, 'stay_home')) f = backJob(S);
      if (f === 'stay_home' && !has(S, f)) {
        for (const old of Object.keys(S.flags)) if (old.startsWith('job_')) delete S.flags[old];
        S.track.stayRun = 0;
        if (!has(S, 'home_own') && !has(S, 'partner')) addFlag(S, 'home_parents', null);
      }
      if (jobs[f] && has(S, 'stay_home')) { // 找到工作，結束在家休息的日子
        for (const old of ['stay_home', 'stay_low', 'stay_long', 'stay_verylong', 'stay_tight']) { delete S.flags[old]; delete S.sources[old]; }
        if (f !== 'job_retired') { S.flags.stay_back = S.age; if (source != null) S.sources.stay_back = source; }
      }
      for (const p of EXCLUSIVE) if (f.startsWith(p)) for (const old of Object.keys(S.flags)) if (old.startsWith(p) && old !== f) { delete S.flags[old]; delete S.sources[old]; }
      if (jobs[f] && !has(S, f)) S.work.jobYears = 0;
      if (!has(S, f)) { S.flags[f] = S.age; if (source != null) S.sources[f] = source; }
    }
    const lockReason = (S, c) => c.relief && S.reliefUsed >= RELIEF_MAX ? `債務協商一生最多 ${RELIEF_MAX} 次，機會已經用完了` : !meets(S, c.requires) ? c.lockedText || '目前的條件還不能選' : '';
    function applyOutcome(S, o, source) {
      const before = Object.assign({}, S.stats), acc0 = Object.assign({}, S.acc), m0 = assets(S), aid0 = S.ledger.aid, delta = {}, why = { fromSave: 0, toDebt: 0, aid: 0 }, tips = [], a = S.acc;
      for (const k in o.effects || {}) shift(S, k, gain(S.stats[k], o.effects[k]));
      if (o.healthCap) {
        S.healthCap = clamp(S.healthCap + o.healthCap, 40, 100);
        if (o.healthCap < 0) addFlag(S, 'injury', source);
        tips.push(o.healthCap < 0 ? `身體留下影響，健康上限變成 ${S.healthCap}。` : `身體慢慢恢復，健康上限回到 ${S.healthCap}。`);
        shift(S, 'health', 0);
      }
      for (const k of STAT_KEYS) { const d = Math.round(S.stats[k]) - Math.round(before[k]); if (d) delta[k] = d; }
      if (o.split) { // 分開時依協議分配共同的存款與投資
        let v = 0; for (const k of ['cash', 'save', 'invest']) { const x = a[k] * o.split / 100; a[k] -= x; v += x; }
        if (v > 0.04) tips.push(`依照協議分配共同財產，你分出了 ${round1(v)} 萬元。`);
      }
      let money = o.money || 0, saved = 0;
      if (o.insurable && money < 0 && has(S, 'insurance')) { saved = round1(-money * 0.65); money = round1(money + saved); }
      if (S.age < 19 && a.cash + a.save + money < 0) money = -Math.max(0, a.cash + a.save); // 未成年時，不夠的由家人先付
      addMoney(S, money, why);
      for (const k in o.accounts || {}) {
        a[k] += o.accounts[k];
        if (k === 'debt') { if (a.debt < 0) { a.cash -= a.debt; a.debt = 0; } if (a.debt > DEBT_LIMIT) { S.ledger.aid += a.debt - DEBT_LIMIT; a.debt = DEBT_LIMIT; } }
        else if (a[k] < 0) { const lack = -a[k]; a[k] = 0; spend(S, lack, why); }
      }
      if (o.transfer) {
        const v = a[o.transfer.from] * o.transfer.percent / 100;
        a[o.transfer.from] -= v; a[o.transfer.to] += v;
      }
      if (o.relief && a.debt > 0) {
        const v = a.debt * o.relief / 100; a.debt -= v; S.reliefUsed++;
        delete S.flags.credit_bad; addFlag(S, 'credit_bad', source); delete S.flags.credit_debt;
        tips.push(`協商後少還 ${round1(v)} 萬元，但信用會受損好幾年。債務協商一生最多 ${RELIEF_MAX} 次，你已經用了 ${S.reliefUsed} 次。`);
      }
      if (why.fromSave > 0.04) tips.push(`現金不夠，從存款補了 ${round1(why.fromSave)} 萬元。`);
      if (why.toDebt > 0.04) tips.push(`現金和存款都不夠，剩下的 ${round1(why.toDebt)} 萬元變成負債，之後要付利息。`);
      if (why.aid > 0.04) tips.push(`銀行不再借你錢了，不足的 ${round1(why.aid)} 萬元由社會救助幫忙。`);
      S.ledger.event += assets(S) - m0 - (S.ledger.aid - aid0);
      let loan = null;
      if (o.loan) {
        const l = Object.assign({}, o.loan); if (has(S, 'credit_bad')) l.rate = round1(l.rate + 2.5);
        const r = l.rate / 100;
        S.loans.push({ name: l.name, amount: l.amount, left: l.amount, rate: l.rate, years: l.years, payment: round1(r ? l.amount * r / (1 - Math.pow(1 + r, -l.years)) : l.amount / l.years) });
        loan = l;
        if (l.rate !== o.loan.rate) tips.push('因為信用受損，這次借錢的利率比別人高。');
      }
      if (o.house) S.house = o.house;
      const accounts = {}; for (const k of ACCOUNTS) { const d = round1(a[k] - acc0[k]); if (Math.abs(d) >= 0.1) accounts[k] = d; }
      const gained = [], lost = [], nameOf = f => flagNames[f] || (STATES[f] && STATES[f].name);
      for (const f of o.flagsRemove || []) if (has(S, f)) { delete S.flags[f]; delete S.sources[f]; if (nameOf(f)) lost.push(nameOf(f)); if (f === 'addict_phone') S.track.screen = 0; if (f === 'isolated') S.track.lonely = 0; }
      const resting = has(S, 'stay_home');
      for (const f of o.flagsAdd || []) { if (!has(S, f) && nameOf(f)) gained.push(nameOf(f)); addFlag(S, f, source); }
      for (const f of o.flagsAdd || []) {
        const c = ROUTINES[f], t = TUITION[f];
        if (c && c.cost) { const cost = routineCost(S, c); tips.push(cost ? `費用一年大約 ${cost} 萬元，由家裡付。${cost > familyCard(S).home ? `這大約是你們家每年能存下的錢的 ${round1(cost / familyCard(S).home)} 倍，家裡會動用以前的存款。` : `大約是你們家每年能存下的錢的 ${Math.round(cost / familyCard(S).home * 100)}%。`}` : '家裡符合減免資格，這項服務不用付錢。'); }
        if (c && !c.cost) tips.push('這個安排不用花錢，家裡的儲蓄可以留給以後的學費。');
        if (t) tips.push(`${t.name}每學期學雜費大約 ${t.gross} 萬元。${f === 'uni_public' ? '' : f === 'uni_private' ? '扣掉政府對私立大專的減免後，' : '政府有免學費等補助，扣掉以後，'}${f === 'uni_public' ? '你們學校' : '你們'}每學期大約付 ${semesterFee(S, f)} 萬元，一年兩學期。`);
        if (f === 'way_loan' || f === 'hs_loan') tips.push('就學貸款會算進負債。在學時的利息有政府補助，畢業後有寬限期，再分期慢慢還。');
      }
      if (resting && jobOf(S) && jobOf(S).id !== 'job_retired') tips.push(`你的新工作：${jobOf(S).label}。離開職場一段時間，起薪會比較低，做久了會慢慢追上來。`);
      for (const f of o.flagsAdd || []) {
        if (KID_CARE[f]) tips.push(KID_CARE[f].cost ? `費用一年大約 ${round1(KID_CARE[f].cost * (has(S, 'child2') ? 1.8 : 1))} 萬元，由你付，大約付八年。` : '不用付費用，但加班和出差變少，收入會少一點。');
        if (f === 'smoke_daily' || f === 'drink_heavy') tips.push(`這會變成每年的固定開銷，一年大約 ${HABITS[f].cost} 萬元。`);
      }
      if ((o.flagsAdd || []).includes('partner')) delete S.flags.separated;
      return { delta, money: round1(assets(S) - m0), saved, gained, lost, accounts, tips, loan };
    }

    const isOpen = (S, ev, i) => {
      if (!lockReason(S, ev.choices[i])) return true;
      return i === ev.choices.length - 1 && !ev.choices.some(c => !lockReason(S, c)); // 保險：不會全部鎖住
    };
    // 選項順序每題打亂。同一個班級代碼的順序相同，方便討論
    const orderOf = (S, ev) => ev.choices.map((c, i) => i).sort((x, y) => roll(`${S.seed}|order|${ev.id}|${x}`) - roll(`${S.seed}|order|${ev.id}|${y}`));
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
      const c = ev.choices[index], at = S.history.length, h0 = Object.assign({}, S.stats), m0 = assets(S), acc0 = Object.assign({}, S.acc);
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
      if (S.feeDue && FEE_KEYS.includes(ev.milestone)) { // 選完才繳這一年的費用
        const paid = S.ledger.fam_after + S.ledger.fam_school, own = S.ledger.tui_self, extra = [];
        payFees(S, S.feeDue, extra);
        const v = round1(S.ledger.fam_after + S.ledger.fam_school - paid), w = round1(S.ledger.tui_self - own);
        if (v > 0) parts[0].tips.push(`這一年家裡先付了 ${v} 萬元。`);
        if (w > 0) parts[0].tips.push(`這一年你自己付了學雜費 ${w} 萬元。`);
        parts[0].tips.push(...extra.map(n => n.text));
      }
      const delta = {}, accounts = {};
      for (const k of STAT_KEYS) { const d = Math.round(S.stats[k]) - Math.round(h0[k]); if (d) delta[k] = d; }
      for (const k of ACCOUNTS) { const d = round1(S.acc[k] - acc0[k]); if (Math.abs(d) >= 0.1) accounts[k] = d; }
      const delays = (c.delayedEffects || []).concat(final !== c && final.delayedEffects || []);
      for (const d of delays) S.delayed.push(Object.assign({}, d, { at: S.age + d.years, from: at, fromAge: S.age }));
      const weightOfChoice = STAT_KEYS.reduce((a, k) => a + Math.abs(S.stats[k] - h0[k]), 0) + Math.min(10, Math.abs(assets(S) - m0) / 12);
      const newFlags = (c.flagsAdd || []).concat(final !== c && final.flagsAdd || []);
      S.history.push({
        id: ev.id, age: S.age, stage: stageOf(S.age), title: ev.title, choice: c.text, result, delta, money: round1(assets(S) - m0),
        impact: round1(weightOfChoice + newFlags.length * 1.5 + (ev.milestone && ev.milestone !== 'final' ? 5 : 0) + (chance != null && chance < 30 ? 2 : 0)), echoes: 0, chance
      });
      if (S.cur.because && S.history[S.cur.because.index]) S.history[S.cur.because.index].echoes++;
      S.seen[ev.id] = S.age;
      S.cur.outcome = {
        title: ev.title, choice: c.text, result, delta, money: round1(assets(S) - m0), saved: parts.reduce((a, p) => a + p.saved, 0),
        gained: [].concat(...parts.map(p => p.gained)), lost: [].concat(...parts.map(p => p.lost)), chance, helped,
        later: delays.length > 0, loan: (parts.find(p => p.loan) || {}).loan || null, accounts, tips: [].concat(...parts.map(p => p.tips))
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
    // 身心或人際太低時，不會得到全面正面的結局（endings.js 裡標了 hard: true 的才可以）
    const outOfBalance = S => S.stats.health < 25 || S.stats.happy < 35 || S.stats.social < 32 || has(S, 'stay_broke');
    function rankEndings(S) {
      const rough = outOfBalance(S), mean = STAT_KEYS.reduce((a, k) => a + S.stats[k], 0) / STAT_KEYS.length;
      const list = endings.filter(e => meets(S, e.conditions)), kept = list.filter(e => !!e.hard === rough);
      return (kept.length ? kept : list).map(e => {
        let score = (e.base || 0) + (mean - 50) * 0.05;
        for (const k in e.weights || {}) score += S.stats[k] * e.weights[k];
        for (const f in e.bonus || {}) if (has(S, f)) score += e.bonus[f];
        return { id: e.id, score };
      }).sort((a, b) => b.score - a.score);
    }
    function summarize(S) {
      const top = rankEndings(S)[0];
      const score = h => h.impact + h.echoes * 5;
      const turning = S.history.map((h, i) => ({ i, s: score(h) })).sort((a, b) => b.s - a.s).slice(0, 5).map(x => x.i).sort((a, b) => a - b);
      const index = Math.max(0, endings.findIndex(e => top && e.id === top.id));
      return { ending: top ? top.id : null, turning, worth: round1(netWorth(S)), stats: Object.assign({}, S.stats), code: makeResultCode(index, S.length, S.stats, netWorth(S), S.seed + S.nick + S.history.map(h => h.choice).join('')) };
    }

    /* ---------- 讀取舊存檔 ---------- */
    // 1.0 版的存檔：補上識讀力、分帳與家庭卡，題目位置照舊
    function upgrade(S) {
      const swap = { family_rich: 'family_dual', family_mid: 'family_public', family_low: 'family_farm' };
      for (const f in swap) if (f in S.flags) { S.flags[swap[f]] = S.flags[f]; delete S.flags[f]; }
      if (S.cards && swap[S.cards.family]) S.cards.family = swap[S.cards.family];
      const m = Number(S.money) || 0, put = Math.max(0, m), inv = 'invest_index' in S.flags ? Math.max(0, put - 20) * 0.4 : 0, cash = Math.min(put, 10);
      S.acc = { cash, save: put - cash - inv, invest: inv, debt: Math.max(0, -m) };
      S.stats.literacy = clamp(30 + Math.min(16, Math.max(0, S.age - 6)) * 0.75 + (S.flags.scam_aware != null ? 6 : 0) + (S.flags.ai_skill != null ? 6 : 0) + (S.flags.reading_habit != null ? 4 : 0), 0, 90);
      S.healthCap = S.flags.injury != null ? 90 : 100;
      const buy = (S.history || []).find(h => String(h.choice).includes('買') && h.title === '房子是租還是買');
      S.house = S.flags.home_own != null ? (buy && buy.choice.includes('70') ? 450 : 650) : 0;
      Object.assign(S, { reliefUsed: 0, hospital: 0, lifeEnd: LAST_AGE, track: {}, focus: null, focusLog: [], classCode: null, loans: S.loans || [] });
      S.focusStage = S.slots[S.i] ? S.slots[S.i].stage : 7; // 目前階段沒有重心，下一個階段開始選
      const L = emptyLedger(0); for (const k of FLOWS) L[k] = Number((S.ledger || {})[k]) || 0;
      L.start = assets(S) - FLOWS.reduce((a, k) => a + L[k], 0); S.ledger = L;
      for (const old of S.ledgers || []) for (const k of FLOWS) old[k] = Number(old[k]) || 0;
      if (S.phase === 'end') S.result = null;
      S.format = 2; delete S.money;
      return S;
    }
    // 2.0 版的存檔：補上家裡的教育儲蓄，退休改成 65 歲。沒有設定性別的角色照原本的時間走。
    function upgrade2(S) {
      S.home = { save: 40 }; S.service = null; S.track = S.track || {};
      for (const L of [S.ledger].concat(S.ledgers || [])) { for (const k of FLOWS.concat(FAMILY)) L[k] = Number(L[k]) || 0; L.fam_start = 40; L.fam_end = 40; }
      for (const s of S.slots) if (s.key === 'retire') s.age = Math.max(65, s.age);
      S.format = 3;
      if (S.phase === 'choice' && S.cur && S.cur.id === 'event_168' && S.age < 65) S.cur.notes = advance(S, 65);
      return S;
    }
    // 3.0、3.1 版的存檔：帳本補上新的項目
    function upgrade3(S) {
      S.track = S.track || {};
      for (const L of [S.ledger].concat(S.ledgers || [])) for (const k of FLOWS.concat(FAMILY)) L[k] = Number(L[k]) || 0;
      S.format = SAVE_FORMAT;
      return S;
    }
    function restore(raw) {
      let S;
      try { S = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return null; }
      if (!isObj(S) || ![1, 2, 3, SAVE_FORMAT].includes(S.format) || !Array.isArray(S.slots) || !isObj(S.stats) || !isObj(S.flags) || !Array.isArray(S.history)) return null;
      if (S.format === 1) upgrade(S);
      if (S.format === 2) upgrade2(S);
      if (S.format === 3) upgrade3(S);
      if (!isObj(S.acc) || ACCOUNTS.some(k => !Number.isFinite(S.acc[k]))) return null;
      if (S.phase === 'focus' && !S.slots[S.i]) return null;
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

    return { setFocus, orderOf, lockReason, market, similarity, assets, netWorth, loanLeft, events, errors, byId, jobs, flagNames, endings, version, newGame, choose, next, restore, plan, isOpen, chances, rankEndings, jobOf, salaryOf, meets, applyOutcome };
  }

  const api = { HABITS, KID_CARE, ROUTINES, TUITION, GENDERS, SERVICE_KEYS, GAME_VERSION, STATS, STAT_KEYS, STAGES, LENGTHS, MILESTONES, CARDS, ENGINE_FLAGS, FOCUS, FOCUS_STAGE, STATES, ACCOUNTS, ASSET_BANDS, SIMILAR, similarity, assets, netWorth, makeClassCode, readClassCode, makeResultCode, readResultCode, statName, stageOf, roll, checkEvent, checkEvents, createEngine };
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
  const setting = Object.assign({ length: 'standard' }, store.get('settings'));
  let joinCode = store.get('class') || ''; // 這台裝置要加入的班級代碼
  let draft = null;

  /* ---------- 圖示 ---------- */
  const ICONS = {
    health: '<path d="M12 21S3 14.500 3 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9 2.500C21 14.500 12 21 12 21z"/>',
    skill: '<path d="M12 6C9 4 6 4 3 4.500V19c3-.5 6-.5 9 1.500 3-2 6-2 9-1.500V4.500C18 4 15 4 12 6zm-1 2.500v9M13 8.500v9" /><path d="M12 6.500V20" stroke="#fff" stroke-width="1.500"/>',
    literacy: '<path d="M10 2a8 8 0 1 0 4.900 14.300l5 5 2.400-2.400-5-5A8 8 0 0 0 10 2z"/><path d="M6.500 10l2.500 2.700 4.700-5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
    alert: '<path d="M12 2l11 20H1z"/><path d="M12 9v6M12 18v.500" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>',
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
    const st = STAGES[stage], job = engine.jobOf(S), mood = S.stats.happy < 45 || S.stats.health < 28 ? 'low' : 'good';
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
      <button class="btn" data-do="join">輸入班級代碼</button>
      ${saved && saved.phase === 'end' ? '<button class="btn" data-do="continue">看上次的結果</button>' : ''}<button class="btn plain" data-do="teacher">老師討論頁</button></div>
      <p class="small">不用登入，進度只存在這台裝置的瀏覽器裡。${found.length ? `你已經遇見 ${found.length}／${engine.endings.length} 種結局。` : ''}</p>${problemBox()}</div></main>`, 'is-home');
  }

  /* ---------- 開局設定 ---------- */
  const NICKS = ['小海豚', '阿榕', '山豬寶', '雲朵', '芒果冰', '石虎', '小番薯', '飛魚', '樹懶君', '星星糖'];
  const any = a => a[Math.floor(Math.random() * a.length)];
  function setup(cls) {
    draft = { nick: any(NICKS), look: { skin: 1, hair: 0, style: 0, cloth: 1 }, cards: { region: null, family: null, talent: null }, gender: '', cls: cls && cls.code ? cls : null };
    if (draft.cls) draft.cards = Object.assign({}, draft.cls.cards);
    lookStep();
  }
  function join() {
    show(`<main class="page narrow"><h1 data-focus>加入班級</h1><p>輸入老師給的代碼，全班的起點和共同事件都一樣，不同的是你們各自的選擇。</p>
      <label class="field" for="code">班級代碼（8 個英文或數字）</label><input id="code" maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="例如 ABCD-2345" value="${esc(joinCode)}">
      <p class="warn" id="warn" role="alert"></p><div class="row end"><button class="btn plain" data-do="home">回首頁</button><button class="btn main" data-do="join-ok">加入</button></div>
      <p class="small">沒有代碼也能玩，回首頁按「開始新的人生」就可以。</p></main>`);
  }
  function lookStep() {
    const l = draft.look, sw = (k, name) => `<fieldset><legend>${name}</legend><div class="swatches">${LOOKS[k].map((c, i) => `<label class="swatch"><input type="radio" name="${k}" value="${i}" ${l[k] === i ? 'checked' : ''}><span style="background:${c}"></span><b class="sr">${name} ${i + 1}</b></label>`).join('')}</div></fieldset>`;
    show(`<main class="page"><p class="step">第 1 步，共 3 步</p><h1 data-focus>你的角色是誰？</h1><div class="look">
      <div class="mirror" id="mirror"></div><div>
      <label class="field" for="nick">幫角色取一個暱稱（請不要用真實姓名）</label><div class="row"><input id="nick" maxlength="8" autocomplete="off" value="${esc(draft.nick)}"><button class="btn" data-do="dice-nick">換一個</button></div>
      ${draft.cls ? '' : `<fieldset><legend>這一局的角色是</legend><div class="chips">${[['', '隨機'], ['gender_m', '男生'], ['gender_f', '女生']].map(([v, n]) => `<label class="chip"><input type="radio" name="gender" value="${v}" ${draft.gender === v ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div><p class="small">男生長大後會有一年兵役，其他機會都一樣。髮型和衣服可以自由搭配。</p></fieldset>`}
      <fieldset><legend>髮型</legend><div class="chips">${LOOKS.style.map(([, n], i) => `<label class="chip"><input type="radio" name="style" value="${i}" ${l.style === i ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
      ${sw('hair', '髮色')}${sw('skin', '膚色')}${sw('cloth', '衣服顏色')}</div></div>
      <div class="row end"><button class="btn plain" data-do="home">回首頁</button><button class="btn main" data-do="to-cards">下一步：${draft.cls ? '看起始卡' : '抽起始卡'}</button></div></main>`);
    mirror();
  }
  function mirror() { $('#mirror').innerHTML = `<svg viewBox="0 0 300 260" role="img" aria-label="角色預覽：小時候與長大後">${person(draft.look, 'child', 92, 244, 1.050, { wave: true })}${person(draft.look, 'adult', 212, 244, 1.050)}</svg>`; }
  // 班級模式：起始卡已經由老師或代碼決定
  function classStep() {
    const c = draft.cls, names = { region: '生活地區', family: '家庭背景', talent: '興趣天賦' };
    show(`<main class="page"><p class="step">第 2 步，共 2 步</p><h1 data-focus>你們班的起點</h1><p>班級代碼 <b>${c.code}</b>，${LENGTHS[c.length].name}（約 ${LENGTHS[c.length].total} 個選擇，${LENGTHS[c.length].time}）。全班的角色都是<b>${GENDERS[c.cards.gender]}</b>，從同一個地方出發，接下來就看每個人的選擇了。</p>
      <div class="cards">${Object.keys(names).map(k => { const d = CARDS[k].find(x => x.id === c.cards[k]); return `<div class="face fixed"><span class="small">${names[k]}</span><b>${d.name}</b><span class="pro">優點：${d.pro}</span><span class="con">挑戰：${d.con}</span></div>`; }).join('')}</div>
      <div class="row end"><button class="btn plain" data-do="to-look">上一步</button><button class="btn main" data-do="start">出生吧！</button></div>
      ${store.get('save') ? '<p class="small right">開始後，這台裝置上次的進度會被新的人生取代。</p>' : ''}</main>`);
  }
  function cardStep() {
    if (draft.cls) return classStep();
    const kinds = [['region', '生活地區'], ['family', '家庭背景'], ['talent', '興趣天賦']], ready = kinds.every(([k]) => draft.cards[k]);
    const y = window.scrollY;
    show(`<main class="page"><p class="step">第 2 步，共 3 步</p><h1 data-focus>抽三張起始卡</h1><p>沒有人能決定自己出生在哪裡。每張卡都有優點，也有挑戰，沒有哪一張比較好；它會影響機會，但不會決定你的人生。</p>
      <div class="row"><button class="btn main" data-do="draw-cards">隨機抽三張</button><span class="small">或是在下面自己選</span></div>
      ${kinds.map(([k, n]) => `<fieldset class="deck"><legend>${n}</legend><div class="cards">${CARDS[k].map(c => `<label class="card"><input type="radio" name="card-${k}" value="${c.id}" ${draft.cards[k] === c.id ? 'checked' : ''}><span class="face"><b>${c.name}</b><span class="pro">優點：${c.pro}</span><span class="con">挑戰：${c.con}</span></span></label>`).join('')}</div></fieldset>`).join('')}
      <div class="row end sticky"><button class="btn plain" data-do="to-look">上一步</button><button class="btn main" data-do="to-mode" id="card-next" ${ready ? '' : 'disabled'}>${ready ? '下一步：選遊玩長度' : '請先選好三張卡'}</button></div></main>`);
    if (draft.scroll) window.scrollTo(0, y);
  }
  const lengthFields = () => `<fieldset><legend>遊玩長度</legend><div class="cards">${Object.entries(LENGTHS).map(([k, l]) => `<label class="card"><input type="radio" name="length" value="${k}" ${setting.length === k ? 'checked' : ''}><span class="face"><b>${l.name}</b><span>約 ${l.total} 個選擇</span><span>${l.time}</span></span></label>`).join('')}</div></fieldset>`;
  function modeStep() {
    show(`<main class="page"><p class="step">第 3 步，共 3 步</p><h1 data-focus>這次要玩多久？</h1><p>不管選哪一種，都會從出生一路走到八十五歲。</p>${lengthFields()}
      <p class="small">題目每次都會重新抽。想和全班玩一樣的題目，請回首頁輸入班級代碼。</p><div class="row end"><button class="btn plain" data-do="to-cards">上一步</button><button class="btn main" data-do="start">出生吧！</button></div>
      ${store.get('save') ? '<p class="small right">開始後，這台裝置上次的進度會被新的人生取代。</p>' : ''}</main>`);
  }
  function begin() {
    const c = draft.cls, seed = c ? c.seed : 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    store.set('settings', setting);
    if (!c) draft.cards.gender = draft.gender || any(Object.keys(GENDERS));
    S = engine.newGame({ nick: draft.nick, look: draft.look, cards: draft.cards, length: c ? c.length : setting.length, mode: c ? 'class' : 'random', classCode: c && c.code, seed });
    save(); render();
  }

  /* ---------- 遊戲畫面 ---------- */
  const deltaChips = (d, money, big) => {
    const out = STAT_KEYS.filter(k => d[k]).map(k => `<span class="delta ${d[k] > 0 ? 'up' : 'down'}">${icon(k)}${statName(k)} ${signed(d[k])}</span>`);
    if (money) out.push(`<span class="delta ${money > 0 ? 'up' : 'down'}">${icon('money')}金錢 ${signed(money)} 萬</span>`);
    return out.length ? `<div class="deltas${big ? ' big' : ''}">${out.join('')}</div>` : '';
  };
  const statBars = (stats, d = {}, cap = 100) => `<ul class="stats">${STATS.map(s => { const v = Math.round(stats[s.key]); return `<li class="s-${s.key}"><span class="s-name">${icon(s.key)}${s.name}</span><span class="bar" role="img" aria-label="${s.name} ${v}，滿分 100"><i style="width:${v}%"></i>${s.key === 'health' && cap < 98 ? `<u style="left:${cap}%"></u>` : ''}</span><b>${v}${d[s.key] ? `<em class="${d[s.key] > 0 ? 'up' : 'down'}">${signed(d[s.key])}</em>` : ''}</b></li>`; }).join('')}</ul>`;

  const ACC_NAMES = { cash: '現金', save: '存款', invest: '投資', debt: '負債' };
  // 負債＝一般欠款＋貸款
  function purse(S) {
    const a = S.acc, loan = loanLeft(S), worth = netWorth(S);
    return `<div class="purse"><dl><div><dt>現金</dt><dd>${num(a.cash)}</dd></div><div><dt>存款</dt><dd>${num(a.save)}</dd></div><div><dt>投資</dt><dd>${num(a.invest)}</dd></div><div class="${a.debt + loan >= 0.05 ? 'owe' : ''}"><dt>負債</dt><dd>${num(a.debt + loan)}</dd></div></dl>
      <p><b>淨資產 ${worth < 0 ? '−' : ''}${num(Math.abs(worth))} 萬元</b>${S.house ? `（含房子約 ${num(S.house)}）` : ''}${loan ? `<span>負債裡有貸款 ${num(loan)}${S.loans.some(l => l.study) ? '（含就學貸款）' : ''}</span>` : ''}</p>${S.home && (S.age <= 22 || has(S, 'stay_home')) ? `<p>${S.age <= 22 ? '家裡的教育儲蓄' : '家裡的儲蓄'} 約 ${num(S.home.save)} 萬元</p>` : ''}</div>`;
  }
  const accountChips = d => { const k = ACCOUNTS.filter(x => d && d[x]); return k.length ? `<p class="hint">錢的變化：${k.map(x => `<b class="${(x === 'debt') === (d[x] > 0) ? 'down' : 'up'}">${ACC_NAMES[x]} ${signed(d[x])} 萬</b>`).join('　')}</p>` : ''; };
  function stateList(S) {
    const list = Object.keys(STATES).filter(f => has(S, f));
    return list.length ? `<div class="states">${list.map(f => `<details><summary>${icon('alert')}${STATES[f].name}</summary><p>${STATES[f].effect}${f === 'injury' ? `（目前上限 ${S.healthCap}）` : ''}<br>怎麼好轉：${STATES[f].help}</p></details>`).join('')}</div>` : '';
  }

  function whoAmI(S) {
    const job = engine.jobOf(S), names = [];
    const f = p => Object.keys(S.flags).find(k => k.startsWith(p));
    if (S.service && S.service.age === S.age) names.push(has(S, 'service_alt') ? '服替代役' : '服義務役');
    else if (has(S, 'stay_home')) names.push('在家休息');
    else if (S.age >= 23 && (has(S, 'study_uni') || has(S, 'study_tech'))) names.push(job ? job.label : '大學生／專科生');
    else if (S.age >= 23 || (job && S.age > 18)) names.push(job ? job.label : '找工作中');
    else if (S.age >= 19) names.push(has(S, 'study_train') ? '職訓學員' : '大學生／專科生');
    else if (S.age >= 16) names.push(engine.flagNames[f('track_')] || '高中生');
    else names.push(S.age >= 13 ? '國中生' : S.age >= 7 ? '小學生' : '小小孩');
    if (S.age > 22 && f('home_')) names.push(engine.flagNames[f('home_')]);
    return names;
  }
  const BOOKS = [['support', '家人支援你'], ['smoke', '花在菸上'], ['drink', '花在酒上'], ['bet', '花在賭博上'], ['kidedu', '孩子的教育支出']];
  const bookNote = b => BOOKS.filter(x => b && Math.abs(b[x[0]]) >= 0.5).map(x => `<span>${x[1]} ${num(Math.abs(b[x[0]]))} 萬</span>`).join('');
  function noteHtml(n) {
    if (n.type === 'time') return `<div class="note time"><b>過了 ${n.years} 年</b>${S.age > 18 ? `<span>收入 ${num(n.income)} 萬，支出 ${num(n.spend)} 萬，${n.net >= 0 ? '多了' : '少了'} ${num(Math.abs(n.net))} 萬</span>` : ''}${n.edu ? `<span>家裡付了教育支出 ${num(n.edu)} 萬</span>` : ''}${bookNote(n.book)}${Object.keys(n.delta).length ? `<span class="tiny">時間帶來的變化：${STAT_KEYS.filter(k => n.delta[k]).map(k => `${statName(k)} ${signed(n.delta[k])}`).join('、')}</span>` : ''}</div>`;
    if (n.type === 'echo') return `<div class="note echo"><b>${icon('echo')}${esc(n.title)}</b>${n.fromAge != null ? `<span class="tiny">來自你 ${n.fromAge} 歲時的選擇</span>` : ''}<span>${esc(n.text)}${n.saved ? `（保險幫你分擔了 ${num(n.saved)} 萬元）` : ''}</span>${deltaChips(n.delta, n.money)}</div>`;
    if (n.type === 'state') return `<div class="note state ${n.on ? 'bad' : 'good'}"><b>${icon(n.on ? 'alert' : 'health')}${esc(n.title)}</b><span>${esc(n.text)}</span></div>`;
    return `<div class="note"><span>${esc(n.text)}</span></div>`;
  }
  function frame(inner, delta) {
    const stage = stageOf(S.age), done = S.i + (S.phase === 'result' ? 1 : 0), total = S.slots.length, worth = netWorth(S);
    return `<header class="hud"><button class="btn plain tight" data-do="home">存檔離開</button><div class="age"><b>${S.age}</b> 歲</div><div class="where"><span>${STAGES[stage].name}</span>
      <div class="progress" role="img" aria-label="進度：第 ${S.i + 1} 題，共 ${total} 題"><i style="width:${done / total * 100}%"></i>${STAGES.slice(1).map((_, i) => `<u style="left:${S.slots.filter(s => s.stage <= i).length / total * 100}%"></u>`).join('')}</div></div><div class="count">${S.i + 1}／${total}</div>
      <div class="money ${worth < 0 ? 'debt' : ''}">${icon('money')}<span><small>淨資產</small><b>${worth < 0 ? '−' : ''}${num(Math.abs(worth))}</b> 萬</span></div></header>
      <main class="play"><section class="side"><div class="picture">${sceneSvg(S, `${S.nick} ${S.age} 歲，${STAGES[stage].name}`)}<p class="tag"><b>${esc(S.nick)}</b>　${whoAmI(S).map(esc).join('・')}</p></div>${statBars(S.stats, delta, S.healthCap)}${stateList(S)}${purse(S)}</section><section class="event" aria-live="polite">${inner}</section></main>`;
  }

  const LESSONS = {
    3: ['薪水和學費', '學費是花錢學本領，薪水是用時間和本領換來的錢。有些人先學再賺，有些人先賺再學，都是一種安排。'],
    4: ['存款、負債、保險', '存款是先留給未來的錢。負債是先用了未來的錢，之後要連利息一起還。保險是每年付一點錢，發生大事時有人一起分擔。'],
    5: ['投資和房貸', '投資可能賺也可能賠，所以不能用急著要用的錢。房貸是向銀行借錢買房，要還很多年，總共還的錢會比借的多。'],
    6: ['退休金', '法定退休年齡是 65 歲。工作時每個月存下的一部分，那時候開始慢慢領回來。通常比薪水少，所以平常的存款也很重要。'],
    7: ['夠用就好', '老年時，看病和生活都需要錢。但陪伴、健康和喜歡的事，常常比存款數字更讓人安心。']
  };
  function stageIntro() {
    const stage = S.cur.stage, st = STAGES[stage], L = S.ledgers[S.ledgers.length - 1], lesson = LESSONS[stage], F = S.focusLog[S.focusLog.length - 1], opts = FOCUS_STAGE[stage];
    const order = Object.keys(opts).sort((a, b) => roll(`${S.seed}|focus|${stage}|${a}`) - roll(`${S.seed}|focus|${stage}|${b}`));
    const rows = L && L.stage >= 3 ? [['薪水、退休金與家庭收入', L.income], ['生活費與稅', L.living], ['房租與居家', L.home], ['照顧孩子與長輩', L.family], ['自己付的學雜費', L.study], ['家裡給的起步金', L.gift], ['家人支援', L.support], ['孩子的教育支出', L.kidedu], ['菸錢', L.smoke], ['酒錢', L.drink], ['賭博', L.bet], ['保險費', L.cover], ['看醫生', L.medical], ['償還貸款', L.loan], ['存款利息減欠款利息', L.interest], ['投資漲跌', L.invest], ['社會救助', L.aid], ['選擇帶來的收入與花費', L.event]].filter(x => Math.abs(x[1] || 0) >= 0.5) : [];
    const wan1 = v => num(v) + ' 萬', PAY = [['家裡付', 'tui_fam'], ['就學貸款付', 'tui_loan'], ['自己打工付', 'tui_self']];
    const home = L && (L.stage <= 4 || L.fam_support) && (L.fam_support || L.fam_after || L.fam_school || L.tui_sum) ? `<details class="book" ${L.stage <= 3 ? 'open' : ''}><summary>${L.fam_support ? '上個階段家裡的儲蓄' : '上個階段的教育支出'}</summary><table class="ledger">
      ${L.fam_in ? `<tr><td>${L.fam_support ? '家裡的儲蓄' : '家裡的教育儲蓄'}（開始時）</td><td>${wan1(L.fam_start)}</td></tr><tr><td>家裡存下的錢</td><td class="up">＋${wan1(L.fam_in)}</td></tr>` : ''}
      ${L.fam_after ? `<tr><td>放學後的安排</td><td class="down">−${wan1(L.fam_after)}</td></tr>` : ''}
      ${L.fam_school ? `<tr><td>家裡付的學雜費</td><td class="down">−${wan1(L.fam_school)}</td></tr>` : ''}
      ${L.fam_support ? `<tr><td>支援你的生活費</td><td class="down">−${wan1(L.fam_support)}</td></tr>` : ''}
      ${L.fam_gift ? `<tr><td>給你的起步金</td><td class="down">−${wan1(L.fam_gift)}</td></tr>` : ''}
      ${L.fam_in ? `<tr><td>${L.fam_support ? '家裡的儲蓄' : '家裡的教育儲蓄'}（結束時）</td><td>${wan1(L.fam_end)}</td></tr>` : ''}</table>
      ${L.tui_sum ? `<p class="small">學雜費：${TUITION[L.tui_key].name}每學期約 ${num(L.tui_sem)} 萬元，一年兩學期。這個階段共 ${wan1(L.tui_sum)}（${PAY.filter(p => L[p[1]] >= 0.05).map(p => p[0] + ' ' + wan1(L[p[1]])).join('、')}）。${L.tui_key === 'uni_public' ? '' : '這是扣掉政府補助後的金額。'}</p>` : ''}</details>` : '';
    show(frame(`<div class="intro"><p class="step">人生第 ${stage + 1} 階段</p><h1 data-focus>${st.name}</h1><p class="lead">${st.intro}</p>
      ${F && F.stage === stage - 1 ? `<div class="lesson past"><b>${STAGES[F.stage].name}的重心：${FOCUS_STAGE[F.stage][F.key]}</b><p>${FOCUS[F.key].done}。${STAT_KEYS.some(k => F.sum[k]) ? `累積下來：${STAT_KEYS.filter(k => F.sum[k]).map(k => `${statName(k)} ${signed(F.sum[k])}`).join('、')}。` : ''}</p></div>` : ''}
      ${S.cur.notes.filter(n => n.type !== 'time').map(noteHtml).join('')}
      <h2>這段日子，你想把比較多時間放在哪裡？</h2><p class="small">其他事情也會做，只是時間比較少。這個選擇會影響整個階段，也會遇到不一樣的事。</p>
      <div class="focuses">${order.map(k => `<button class="choice focus" data-focus-key="${k}">${icon(FOCUS[k].stat)}<span>${opts[k]}<small>多一點：${FOCUS[k].get}</small><small>少一點：${FOCUS[k].cost}</small></span></button>`).join('')}</div>
      ${home}${rows.length ? `<details class="book"><summary>上個階段的錢從哪裡來、到哪裡去</summary><table class="ledger"><tr><td>開始時（現金＋存款＋投資−欠款）</td><td>${num(L.start || 0)} 萬</td></tr>${rows.map(x => `<tr><td>${x[0]}</td><td class="${x[1] < 0 ? 'down' : 'up'}">${signed(x[1])} 萬</td></tr>`).join('')}<tr><td>結束時</td><td>${num(L.end)} 萬</td></tr></table></details>` : ''}
      ${lesson ? `<div class="lesson"><b>${lesson[0]}</b><p>${lesson[1]}</p></div>` : ''}</div>`), 'is-play');
  }

  function render() {
    try {
      if (S.phase === 'end') return ending();
      if (S.phase === 'focus') return stageIntro();
      return S.phase === 'result' ? resultView() : choiceView();
    } catch (e) {
      const id = S && S.cur ? S.cur.id : '未知';
      show(`<main class="page narrow"><h1 data-focus>這一題出了點問題</h1><p>事件「${esc(id)}」無法顯示：${esc(e.message)}</p><button class="btn main" data-do="skip">跳過這一題，繼續玩</button></main>`);
    }
  }
  function choiceView() {
    const ev = engine.byId.get(S.cur.id), b = S.cur.because, c = ev.conditions || {};
    const byFocus = !b && S.focus && (c.flagsAll || []).concat(c.flagsAny || []).includes('focus_' + S.focus.key);
    show(frame(`${S.cur.notes.map(noteHtml).join('')}<article class="q">${b ? `<p class="because">${icon('echo')}因為你 ${b.age} 歲時在「${esc(b.title)}」選了「${esc(b.choice)}」</p>` : byFocus ? `<p class="because">${icon('echo')}因為你這段日子的重心是「${FOCUS_STAGE[S.focus.stage][S.focus.key]}」</p>` : ''}
      <h1 data-focus>${esc(ev.title)}</h1><p class="lead">${esc(ev.text)}</p></article>
      <div class="choices">${engine.orderOf(S, ev).map(i => [ev.choices[i], i]).map(([c, i]) => engine.isOpen(S, ev, i) ? `<button class="choice" data-pick="${i}"><span>${esc(c.text)}</span>${c.probability && c.probability.length ? '<small>結果不一定</small>' : ''}</button>` : `<div class="choice locked">${icon('lock')}<span>${esc(c.text)}<small>${esc(engine.lockReason(S, c))}</small></span></div>`).join('')}</div>`), 'is-play');
  }
  function resultView() {
    const o = S.cur.outcome;
    show(frame(`<article class="q done"><p class="picked">${esc(o.title)}：<b>${esc(o.choice)}</b></p><h1 data-focus class="outcome">${esc(o.result)}</h1>
      ${deltaChips(o.delta, o.money, true) || '<p class="small">這次的狀態沒有明顯變化。</p>'}
      ${accountChips(o.accounts)}${(o.tips || []).map(t => `<p class="hint tip">${esc(t)}</p>`).join('')}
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
    if (edu) parts.push((n('way_work') ? '一邊打工，一邊' : n('way_night') ? '白天上班，晚上上課，' : n('way_loan') ? '靠就學貸款' : '') + edu);
    if (n('served')) parts.push(n('service_alt') ? '服完替代役' : '服完兵役');
    if (S.work.years) parts.push(`工作了 ${S.work.years} 年`);
    const rest = S.track.stay || 0;
    if (rest) parts.push(n('stay_back') ? `在家休息 ${rest} 年後重新出發` : `在家裡待了 ${rest} 年`);
    if (n('smoke_quit')) parts.push('成功戒菸');
    if (n('drink_quit')) parts.push('把酒放下');
    if (n('bet_quit')) parts.push('離開賭博');
    const alone = !n('partner');
    parts.push(n('child2') ? (alone ? '養大兩個孩子' : '和伴侶養大兩個孩子') : n('child') ? (alone ? '陪伴孩子長大' : '和伴侶陪伴孩子長大') : n('partner') ? '和伴侶一起生活' : n('widowed') ? '帶著對伴侶的想念繼續生活' : '自在地過著一個人的生活');
    if (n('home_own')) parts.push('買下自己的房子');
    if (n('volunteer')) parts.push('常常當志工');
    if (n('recovered')) parts.push('走過一場大病');
    if (S.lifeEnd < LAST_AGE) parts.push(`因為身體長期不好，故事在 ${S.age} 歲畫下句點`);
    return `${esc(S.nick)}${parts.join('，')}。`;
  }
  function ending() {
    const e = endingOf(S), turn = new Set(S.result.turning);
    const seen = store.get('endings') || []; if (!seen.includes(e.id)) { seen.push(e.id); store.set('endings', seen); }
    S.reflect = S.reflect || ['', '', '', '']; save();
    show(`<main class="end"><section class="end-top">${sceneSvg(S, e.name, ['stage', 'sunrise'].includes(e.scene) ? e.scene : 'x')}<div class="end-title"><p>${esc(S.nick)} 的人生結局</p><h1 data-focus>${esc(e.name)}</h1></div></section>
      <div class="page"><p class="lead">${lifeLine(S)}</p><p class="lead">${esc(e.text)}</p>
      <section class="split"><div><h2>最後的狀態</h2>${statBars(S.stats, {}, S.healthCap)}${stateList(S)}</div><div><h2>最後的金錢</h2>${purse(S)}
        <p class="small">淨資產是擁有的減掉欠的。錢是一種工具，它不能代表人生的分數。</p><p class="small">人生標記</p><p>${Object.keys(S.flags).filter(f => engine.flagNames[f] && !f.startsWith('job_')).map(f => `<span class="flag">${esc(engine.flagNames[f])}</span>`).join('')}</p></div></section>
      <section class="codebox"><div><h2>你的結局代碼</h2><p class="small">交給老師，就能看到全班的結果。代碼裡只有結局、狀態和資產的大概範圍，沒有你的名字。</p></div><p class="code" id="result-code">${S.result.code}</p><button class="btn no-print" data-do="copy-code">複製代碼</button></section>
      <section><h2>最重要的轉折點</h2><ol class="turns">${S.result.turning.map(i => S.history[i]).map(h => `<li><b class="at">${h.age} 歲</b><div><b>${esc(h.title)}：${esc(h.choice)}</b><p>${esc(h.result)}</p>${h.echoes ? `<p class="hint">${icon('echo')}這個選擇影響了後來的 ${h.echoes} 件事</p>` : ''}</div></li>`).join('')}</ol></section>
      ${S.focusLog.length ? `<section><h2>你把時間花在哪裡</h2><ol class="path">${S.focusLog.map(f => `<li>${icon(FOCUS[f.key].stat)}<span class="small">${STAGES[f.stage].name}</span><b>${FOCUS_STAGE[f.stage][f.key]}</b></li>`).join('')}</ol></section>` : ''}
      <section class="no-print"><h2>一生的時間軸</h2>${STAGES.map((st, si) => `<details class="era" ${si === 0 ? 'open' : ''}><summary>${st.name}<span>${S.history.filter(h => h.stage === si).length} 個選擇</span></summary><ol>${S.history.map((h, i) => ({ h, i })).filter(x => x.h.stage === si).map(({ h, i }) => `<li class="${turn.has(i) ? 'star' : ''}"><b class="at">${h.age} 歲</b><span>${turn.has(i) ? icon('star') : ''}${esc(h.title)}</span><span>${esc(h.choice)}</span></li>`).join('')}</ol></details>`).join('')}</section>
      <section><h2>停下來想一想</h2><p class="small">可以和同學討論，也可以寫下來。文字只會留在這台裝置和你的結果卡上，請不要寫真實姓名。</p><div class="reflect">${REFLECT.map((q, i) => `<label for="r${i}">${q}<textarea id="r${i}" data-reflect="${i}" rows="2" maxlength="80">${esc(S.reflect[i])}</textarea></label>`).join('')}</div></section>
      <div class="row end no-print"><button class="btn" data-do="download">下載結果卡</button><button class="btn" data-do="print">列印</button>${S.classCode ? '<button class="btn" data-do="same">用相同題目再試一次</button>' : ''}<button class="btn main" data-do="setup">再玩一次</button></div>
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
      const color = { health: '#d9433a', skill: '#2f6fc0', literacy: '#6a55b8', social: '#c2571a', happy: '#b77900', finance: '#2b8a57' };
      for (const s of STATS) { const v = Math.round(S.stats[s.key]); font(28, 1); g.fillStyle = '#17414a'; g.fillText(s.name, P, y + 26); g.fillStyle = '#e6eeee'; g.fillRect(P + 210, y + 4, 720, 26); g.fillStyle = color[s.key]; g.fillRect(P + 210, y + 4, 7.2 * v, 26); g.fillStyle = '#17414a'; g.fillText(v, P + 960, y + 28); y += 48; }
      const loan = loanLeft(S);
      para(`淨資產 ${netWorth(S) < 0 ? '−' : ''}${num(Math.abs(netWorth(S)))} 萬元`, 32, 1, '#17414a'); para(`現金 ${num(S.acc.cash)}　存款 ${num(S.acc.save)}　投資 ${num(S.acc.invest)}　負債 ${num(S.acc.debt + loan)}${S.house ? `　房子約 ${num(S.house)}` : ''}（萬元）`, 26, 0, '#17414a'); y += 20;
      para('最重要的轉折點', 34, 1, '#b8391a');
      for (const i of S.result.turning) { const h = S.history[i]; para(`${h.age} 歲　${h.title}：${h.choice}`, 27, 0, '#17414a'); }
      y += 20;
      if (S.reflect.some(Boolean)) { para('我的想法', 34, 1, '#b8391a'); S.reflect.forEach((t, i) => { if (t) { para(REFLECT[i], 25, 1, '#17414a'); para(t.replace(/\n/g, ' '), 27, 0, '#17414a'); } }); y += 20; }
      para(`《我的人生我選擇》${LENGTHS[S.length].name}　結局代碼 ${S.result.code}${S.classCode ? '　班級代碼 ' + S.classCode : ''}`, 22, 0, '#4c6a70');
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
    '同一個事件，你和旁邊的同學選了什麼不一樣的選項？你們各自重視什麼？',
    '遊戲裡哪些事有法律或規則管著，例如酒後不開車、投票年齡、勞工權益？沒有這些規則，誰會受到影響？',
    '手機、AI 和網路在你的人生裡幫了什麼忙，又帶來什麼麻煩？',
    '收到「免費點數」「朋友借錢」「中大獎」的訊息時，哪些地方讓你覺得可疑？可以用哪些方法查證？如果朋友被騙了，你會怎麼陪他？',
    '借錢、投資或買保險時，你怎麼評估風險？就學貸款和卡債有什麼不一樣？',
    '你怎麼在家人、工作和興趣之間分配時間？哪一個小時候的習慣，後來又回來影響你？',
    '你遇見了哪些和自己不一樣的家庭、文化或朋友？怎麼做會讓對方覺得被尊重？',
    '結局的錢最多的人，六項狀態也最高嗎？你覺得「過得好」要看哪些事情？',
    '有沒有哪一次，你很努力，結果卻不如預期？遇到困難時可以找誰幫忙？請說出三個人或三支電話。',
    '補習、課後照顧和自己安排，各自得到什麼、放下什麼？同樣的費用，為什麼對每個家庭的感覺不一樣？'
  ];
  // 老師用的課綱對照；只出現在老師頁
  const CURRICULUM = [
    ['核心素養', [
      ['A1 身心素質與自我精進', '六項狀態、生活重心、過勞與復健', '睡不飽的早晨、醫生的紅字'],
      ['A2 系統思考與解決問題', '選擇的長期影響、「回音」與機率', '放學後去哪裡、簽約之前'],
      ['A3 規劃執行與創新應變', '升學、就學費用、財務分帳、退休安排', '學費怎麼準備、景氣變差了'],
      ['B2 科技資訊與媒體素養', '識讀力改變選項與機率', '讓人生氣的影片、幫我收一下驗證碼'],
      ['C1 道德實踐與公民意識', '投票、社區參與、法律後果', '第一次投票、聚餐之後'],
      ['C2 人際關係與團隊合作', '人際關係、伴侶與家庭、服役', '跟好朋友吵架了、專題報告的隊友'],
      ['C3 多元文化與國際理解', '八種家庭背景、多元文化事件', '兩種語言的晚餐、同學家的祭典']]],
    ['議題融入', [
      ['法治', '合約、勞權、酒駕與投票的法律規定', '合約上的小字、聚餐之後'],
      ['安全', '交通、水域與網路安全', '溪邊的夏天、照片裡藏了什麼'],
      ['資訊', '查證、AI 使用、留言責任', '按下送出之前、AI 說得好像真的'],
      ['家庭教育', '課後安排、伴侶、照顧長輩', '國中放學後、爸媽老了'],
      ['生涯規劃', '高中職、大專、進修部、兵役與職業', '升學方向、學費怎麼準備'],
      ['環境', '回收、氣候與在地行動', '教室後面的回收桶、越來越熱的夏天'],
      ['能源', '用電習慣與節能', '夏天的電費單'],
      ['生命', '生病、告別與陪伴', '一場大病、老朋友的告別'],
      ['品德', '誠實、責任與助人', '社區的求助貼文、被排擠的同學'],
      ['多元文化', '新住民、原住民族與移工', '同學家的祭典、新來的同事'],
      ['閱讀素養', '讀懂合約、薪水單與新聞', '薪水單上的小字、圖書館的下雨天']]],
    ['國小高年級社會學習內容', [
      ['規範與法律', '違反規定的後果與保護作用', '聚餐之後、無照騎車'],
      ['價值觀影響行為', '生活重心與不同結局', '跟爸媽想的不一樣、想換工作'],
      ['民主溝通與包容', '公投、選舉、社區會議', '第一次公投、路口要不要裝紅綠燈'],
      ['憲法權利與義務', '選舉權、納稅、服兵役、受國民教育', '第一次投票、五月的報稅單、入伍的第一天'],
      ['科技發展的影響', 'AI、社群與詐騙手法的兩面', 'AI 改變了工作、放不下的手機'],
      ['理性消費與理財', '現金、存款、投資、負債分帳', '第一張信用卡、便宜一半的耳機'],
      ['資訊科技的影響與網路安全', '查證習慣、個資保護、被騙後的求助與止損', '免費的閃亮造型、超準的心理測驗、一直沒說出口的事']]]
  ];
  const KIND_NAMES = { region: '生活地區', family: '家庭背景', talent: '興趣天賦' };
  let room = Object.assign({ length: 'standard', cards: { region: '', family: '', talent: '', gender: '' }, seed: Math.floor(Math.random() * 32768) }, store.get('room'));
  const roomCode = () => makeClassCode(room.length, room.cards, room.seed);
  const classLink = () => location.href.split('#')[0] + '#class=' + roomCode().replace('-', '');
  function roomBox() {
    const info = readClassCode(roomCode());
    return `<p class="code">${info.code}</p><p>${LENGTHS[info.length].name}，角色：<b>${GENDERS[info.cards.gender]}</b>${info.fixed.gender ? '' : '（由代碼決定）'}，${KINDS.map(k => `${KIND_NAMES[k]}：<b>${CARDS[k].find(c => c.id === info.cards[k]).name}</b>${info.fixed[k] ? '' : '（由代碼決定）'}`).join('，')}。</p>
      <div class="row"><button class="btn main" data-do="copy">複製學生連結</button><button class="btn" data-do="new-room">換一組題目</button></div><input id="link" readonly value="${esc(classLink())}" aria-label="學生連結"><p class="small" id="copied" role="status">學生可以打開連結，或在首頁按「輸入班級代碼」。</p>`;
  }
  // 彙整全班的結局代碼；只存在這台裝置
  function summaryBox(text) {
    const words = String(text || '').toUpperCase().split(/[\s,，、;；]+/).filter(Boolean), good = [], wrong = [];
    for (const w of words) { const v = readResultCode(w); if (v && engine.endings[v.ending]) good.push(v); else wrong.push(w); }
    const twice = words.length - new Set(words.map(w => w.replace(/-/g, ''))).size;
    const bars = (rows, max, unit) => `<ul class="tally">${rows.map(([n, v]) => `<li><span>${esc(n)}</span><i><b style="width:${max ? v / max * 100 : 0}%"></b></i><em>${v}${unit}</em></li>`).join('')}</ul>`;
    const count = (list, key) => { const m = new Map(); for (const g of list) m.set(g[key], (m.get(g[key]) || 0) + 1); return m; };
    const ends = [...count(good, 'ending')].sort((a, b) => b[1] - a[1]).map(([i, n]) => [engine.endings[i].name, n]), bands = count(good, 'band');
    return `${wrong.length ? `<p class="warn">有 ${wrong.length} 組讀不懂，請檢查有沒有打錯：${wrong.slice(0, 8).map(esc).join('、')}</p>` : ''}${twice ? `<p class="small">有 ${twice} 組重複的代碼，也算進去了。</p>` : ''}
      ${good.length ? `<h3>共 ${good.length} 個人生，走到 ${ends.length} 種結局</h3><div class="split"><div>${bars(ends, ends[0][1], ' 人')}</div><div><h3>平均狀態</h3>${bars(STATS.map(s => [s.name, Math.round(good.reduce((a, g) => a + g.stats[s.key], 0) / good.length)]), 100, '')}<h3>淨資產</h3>${bars(ASSET_BANDS.map((b, i) => [b[1], bands.get(i) || 0]), Math.max(...bands.values()), ' 人')}</div></div><p class="small">狀態是用每 10 分一個區間估算的平均。可以問問全班：錢最多的人，其他狀態也最高嗎？</p>` : wrong.length ? '' : '<p class="small">貼上代碼後，這裡會出現結局分布和平均狀態。</p>'}`;
  }
  function teacher() {
    const cond = engine.events.filter(hasConditions).length;
    show(`<main class="page teacher"><h1 data-focus>老師討論頁</h1>
      <section class="no-print room"><h2>建立班級代碼</h2><p>同一個代碼的學生，起點、共同事件和運氣都相同，只差在各自的選擇。代碼也包含遊玩長度。</p>
        <div class="fields"><label class="field" for="room-length">遊玩長度<select id="room-length" data-room="length">${Object.entries(LENGTHS).map(([k, l]) => `<option value="${k}" ${room.length === k ? 'selected' : ''}>${l.name}（${l.total} 題，${l.time}）</option>`).join('')}</select></label>
        <label class="field" for="room-gender">角色性別<select id="room-gender" data-room="gender"><option value="">不指定，由代碼決定</option>${Object.entries(GENDERS).map(([k, n]) => `<option value="${k}" ${room.cards.gender === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        ${KINDS.map(k => `<label class="field" for="room-${k}">${KIND_NAMES[k]}<select id="room-${k}" data-room="${k}"><option value="">不指定，由代碼決定</option>${CARDS[k].map(c => `<option value="${c.id}" ${room.cards[k] === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>`).join('')}</div>
        <div class="ticket" id="room-box">${roomBox()}</div></section>
      <section class="no-print"><h2>彙整全班結局</h2><label class="field" for="codes">貼上或輸入學生的結局代碼，用空格或換行分開</label><textarea id="codes" rows="4" autocomplete="off" placeholder="例如 ABCDE-FGHJK">${esc(store.get('codes') || '')}</textarea><p class="small">資料只留在這台裝置，不會上傳。</p><div id="summary" aria-live="polite">${summaryBox(store.get('codes'))}</div></section>
      <section><h2>討論問題</h2><ol class="questions">${QUESTIONS.map(q => `<li>${q}</li>`).join('')}</ol></section>
      <section class="map"><h2>課綱對照</h2><p class="small">給老師備課參考，學生的遊戲畫面不會出現這些用語。事件會隨機出現，不一定每一局都遇到。</p>${CURRICULUM.map(([n, list], i) => `<details ${i ? '' : 'open'}><summary>${n}</summary><table class="plan three"><tr><th>項目</th><th>對應的遊戲內容</th><th>事件例子</th></tr>${list.map(x => `<tr>${x.map(t => `<td>${t}</td>`).join('')}</tr>`).join('')}</table></details>`).join('')}</section>
      <section><h2>一節課可以這樣安排</h2><table class="plan"><tr><td>3 分鐘</td><td>說明這不是考試，沒有標準答案；公布班級代碼。</td></tr><tr><td>20 分鐘</td><td>學生玩期末標準版。時間比較緊時，請改用快速版（約 12 分鐘）。</td></tr><tr><td>5 分鐘</td><td>收集結局代碼，看全班的分布；兩人一組比較轉折點。</td></tr><tr><td>10 分鐘</td><td>全班討論上面的兩到三題，最後每人說一個想先培養的習慣。</td></tr></table>
        <p class="small">有些事件談到生病、家人爭吵、排擠與告別，也有單親、新住民等不同家庭。如果學生不想分享，請讓他安靜地聽就好。求助資源：113 保護專線、165 反詐騙、1925 安心專線、1995 生命線、1980 張老師。</p></section>
      <section class="no-print"><h2>事件庫</h2><p>目前有 ${engine.events.length} 個事件，其中 ${cond} 個會依過去的選擇或狀態才出現；共有 ${engine.endings.length} 種結局。事件庫版本 ${esc(engine.version)}，遊戲版本 ${GAME_VERSION}。全班要用同一個版本，題目才會相同。</p>${problemBox()}</section>
      <div class="row end no-print"><button class="btn plain" data-do="wipe">清除這台裝置的紀錄</button><button class="btn" data-do="print">列印本頁</button><button class="btn main" data-do="home">回首頁</button></div></main>`);
  }

  /* ---------- 操作 ---------- */
  const copyText = (t, done) => { if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => done(true), () => done(false)); else done(false); };
  const ACTIONS = {
    home() { save(); if (location.hash) history.replaceState(null, '', location.pathname + location.search); home(); },
    setup: () => setup(), join, teacher, reload: () => location.reload(),
    continue() { S = engine.restore(store.get('save')); if (S) { save(); render(); } else home(); },
    'dice-nick'() { draft.nick = any(NICKS.filter(n => n !== draft.nick)); $('#nick').value = draft.nick; },
    'join-ok'() {
      const c = readClassCode($('#code').value);
      if (!c) { $('#warn').textContent = '這組代碼讀不出來，請檢查有沒有打錯字。'; $('#code').focus(); return; }
      joinCode = c.code; store.set('class', joinCode); setup(c);
    },
    'copy-code'(b) { copyText($('#result-code').textContent, ok => { b.textContent = ok ? '已複製' : '請用選取的方式複製'; }); },
    'new-room'() { room.seed = Math.floor(Math.random() * 32768); store.set('room', room); $('#room-box').innerHTML = roomBox(); },
    'to-look': () => lookStep(),
    'to-cards'() { draft.nick = draft.nick.trim() || any(NICKS); draft.scroll = false; cardStep(); },
    'draw-cards'() { for (const k in CARDS) draft.cards[k] = any(CARDS[k]).id; draft.scroll = false; cardStep(); const c = $('.card input:checked'); if (c) c.closest('.card').scrollIntoView({ block: 'center' }); },
    'to-mode': modeStep, start: begin,
    next() { if (engine.next(S)) { save(); render(); } },
    skip() { S.slots.splice(S.i, 1); S.phase = 'result'; S.i--; engine.next(S); save(); render(); },
    download: downloadCard, print: () => window.print(),
    same() { setup(readClassCode(S.classCode)); },
    copy() { copyText($('#link').value, ok => { $('#copied').textContent = ok ? '已複製連結。' : '請選取上面的連結，再按 Ctrl＋C 複製。'; if (!ok) $('#link').select(); }); },
    wipe(b) { if (b.dataset.sure) { ['save', 'endings', 'settings', 'class', 'room', 'codes'].forEach(store.del); S = null; joinCode = ''; if ($('#codes')) { $('#codes').value = ''; $('#summary').innerHTML = summaryBox(''); } b.textContent = '已清除'; b.disabled = true; } else { b.dataset.sure = 1; b.textContent = '再按一次，確定清除'; } }
  };
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-do],[data-pick],[data-focus-key]');
    if (!b || b.disabled || performance.now() < lockUntil) return;
    if (b.dataset.pick != null) {
      if (engine.choose(S, Number(b.dataset.pick))) { save(); render(); }
    } else if (b.dataset.focusKey) {
      if (engine.setFocus(S, b.dataset.focusKey)) { save(); render(); }
    } else if (ACTIONS[b.dataset.do]) ACTIONS[b.dataset.do](b);
  });
  document.addEventListener('input', ev => {
    const t = ev.target;
    if (t.id === 'nick') draft.nick = t.value;
    else if (t.dataset.reflect != null) { S.reflect[t.dataset.reflect] = t.value; save(); }
    else if (t.id === 'codes') { store.set('codes', t.value); $('#summary').innerHTML = summaryBox(t.value); }
  });
  document.addEventListener('change', ev => {
    const t = ev.target;
    if (t.name === 'gender') draft.gender = t.value;
    else if (LOOKS[t.name]) { draft.look[t.name] = Number(t.value); mirror(); }
    else if (t.name && t.name.startsWith('card-')) {
      draft.cards[t.name.slice(5)] = t.value;
      if (Object.keys(CARDS).every(k => draft.cards[k])) { const n = $('#card-next'); n.disabled = false; n.textContent = '下一步：選遊玩長度'; }
    } else if (t.name === 'length') { setting.length = t.value; store.set('settings', setting); }
    else if (t.dataset.room) {
      if (t.dataset.room === 'length') room.length = t.value; else room.cards[t.dataset.room] = t.value;
      store.set('room', room); $('#room-box').innerHTML = roomBox();
    }
  });

  function readHash() {
    if (location.hash === '#teacher') return teacher();
    if (location.hash.length > 1) {
      const q = new URLSearchParams(location.hash.slice(1));
      let c = readClassCode(q.get('class'));
      if (!c && q.get('seed')) c = readClassCode(makeClassCode(LENGTHS[q.get('len')] ? q.get('len') : 'standard', {}, Math.floor(roll(q.get('seed')) * 32768))); // 1.0 版的班級連結
      if (q.get('class') || q.get('seed')) { joinCode = c ? c.code : String(q.get('class')); if (c) store.set('class', c.code); return join(); }
      if (LENGTHS[q.get('len')]) { setting.length = q.get('len'); store.set('settings', setting); }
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
