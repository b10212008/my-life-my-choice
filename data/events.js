/*
 * 《我的人生我選擇》事件資料庫
 *
 * 想新增事件：把新的 { ... } 加進最下面 GAME_EVENTS 陣列（最後一個 ] 之前）就好，
 * 不需要修改其他程式。完整範例和欄位說明請看 README.md。
 * 改完後執行：node tools/check-events.mjs
 *
 * 金錢單位都是新台幣「萬元」：0.1 = 一千元，-6 = 花掉六萬元。
 */

// 每次更新事件庫時可以改這個版本號（存檔會記錄它；舊存檔仍可繼續）
window.GAME_EVENTS_VERSION = '3.2.0';

// 會顯示給學生看的人生標記名稱。沒列在這裡的標記照樣能用，只是不會顯示出來。
window.GAME_FLAGS = {
  exercise_habit: '運動習慣', reading_habit: '閱讀習慣', saving_habit: '儲蓄習慣',
  screen_heavy: '長時間看螢幕', screen_balance: '懂得安排螢幕時間', late_sleep: '晚睡習慣',
  swim_safe: '水中安全技能', driving_safe: '交通安全意識', body_aware: '懂得聽身體的話',
  brave_voice: '敢說出想法', boundaries: '懂得設界線', asks_help: '願意求助', kind_heart: '願意伸出手',
  good_friend: '知心好友', parents_close: '和長輩親近', family_time: '重視家人時間', leader: '帶領團隊的經驗',
  sport_team: '球隊經驗', art_practice: '藝術練習', art_show: '公開展演', maker_skill: '動手做的本領', cooking: '會做菜',
  nature_love: '親近土地', explorer: '開過眼界', self_study: '自學能力', study_hard: '拚命讀書', side_hobby: '長期興趣',
  scam_aware: '防詐騙警覺', scam_victim: '曾經被騙', ai_skill: '會用 AI 新工具', cert: '專業證照',
  parttime_exp: '打工經驗', smoked: '吸過煙', injury: '曾經受傷', hero_moment: '救人的勇氣',
  track_high: '普通高中', track_voc: '高職', track_talent: '體育／藝術班',
  edu_master: '碩士', night_school: '夜間部進修', senior_degree: '長青大學生',
  insurance: '有保險', credit_debt: '信用卡債', invest_index: '長期分散投資', safety_fund: '緊急預備金',
  partner: '人生伴侶', married: '結婚', single_happy: '自在的一個人', child: '有孩子', grandchild: '有孫子女', pet: '毛孩家人',
  home_own: '有自己的房子', home_rent: '在外租屋', home_parents: '和家人同住',
  care_parents: '照顧父母', regular_check: '定期健檢', chronic: '慢性病', major_illness: '生過大病', recovered: '病後康復',
  expert_path: '專業深耕', mentor: '帶過後輩', founder_win: '店開得有口碑', green_farm: '友善耕作',
  layoff: '曾經失業', comeback: '重新站起來', volunteer: '志工', helper_path: '投入公益', giver: '回饋社會',
  way_loan: '用就學貸款念書', way_work: '半工半讀', way_night: '白天上班晚上上課', hs_night: '高中進修部',
  hs_public: '公立高中職', hs_private: '私立高中職', uni_public: '公立大專', uni_private: '私立大專',
  served: '服完兵役', service_alt: '替代役', loan_done: '還清就學貸款', license_lost: '駕照被吊扣', case_record: '酒駕案件紀錄',
  smoke_none: '不抽菸', smoke_some: '偶爾抽菸', smoke_quit: '戒菸成功', drink_none: '不喝酒', drink_some: '偶爾小酌', drink_quit: '戒酒成功', bet_quit: '遠離賭博',
  stay_back: '重新出發', helped_back: '就業服務協助', quake_ready: '做好防震準備', separated: '分開生活', widowed: '想念伴侶', parents_gone: '送別爸媽', will_talk: '家人談過以後的事',
  kid_cram: '孩子補習', kid_club: '孩子上安親班', kid_care: '孩子課後照顧', kid_self: '自己陪孩子',
  accept_help: '接受協助',
  late_learn: '終身學習', simple_life: '簡單生活', safe_home: '安全的家', life_story: '寫下人生故事', senior_run: '長青跑者', cohousing: '青銀共居'
};

/*
 * 職業表。事件用 flagsAdd: ['job_xxx'] 就能換工作。
 * start：剛入行的年收入（萬元，含獎金）；top：做很久以後的年收入
 * health / joy：工作每年對健康、快樂的影響；label：顯示名稱
 */
window.GAME_JOBS = {
  job_engineer: { label: '科技工程師', start: 85, top: 155, health: -0.3, joy: -3 },
  job_public: { label: '公務員', start: 56, top: 88, health: -0.05, joy: 0 },
  job_nurse: { label: '護理師', start: 62, top: 88, health: -0.25, joy: 1 },
  job_teacher: { label: '老師', start: 62, top: 95, health: -0.12, joy: 3 },
  job_social: { label: '社會服務人員', start: 46, top: 68, health: -0.15, joy: 5 },
  job_office: { label: '公司行政', start: 43, top: 70, health: -0.08, joy: 0 },
  job_service: { label: '門市服務人員', start: 39, top: 58, health: -0.12, joy: 0 },
  job_driver: { label: '物流司機', start: 48, top: 66, health: -0.25, joy: 0 },
  job_electrician: { label: '水電技師', start: 48, top: 92, health: -0.2, joy: 2 },
  job_mechanic: { label: '機械技師', start: 48, top: 84, health: -0.18, joy: 2 },
  job_chef: { label: '廚師', start: 43, top: 78, health: -0.25, joy: 4 },
  job_farmer: { label: '農友', start: 36, top: 66, health: 0, joy: 7 },
  job_designer: { label: '設計師', start: 43, top: 78, health: -0.2, joy: 4 },
  job_musician: { label: '音樂表演者', start: 37, top: 66, health: -0.05, joy: 8 },
  job_writer: { label: '文字工作者', start: 42, top: 68, health: -0.12, joy: 4 },
  job_coach: { label: '運動教練', start: 41, top: 70, health: 0.12, joy: 5 },
  job_shop: { label: '小店老闆', start: 45, top: 95, health: -0.25, joy: 4 },
  job_soldier: { label: '志願役軍人', start: 56, top: 84, health: 0.05, joy: 0 },
  job_daywork: { label: '白天上班、晚上上課', start: 34, top: 40, health: -0.05, joy: 0 },
  job_parttime: { label: '半天工作', start: 22, top: 24, health: 0, joy: 3 },
  job_retired: { label: '退休', health: 0, joy: 4 }
};

window.GAME_EVENTS = [
  {
    id: 'event_001', ageMin: 3, ageMax: 5,
    title: '幼兒園的第一天',
    text: '教室裡好多不認識的小朋友。家人揮揮手，準備離開了。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '牽著老師的手慢慢走進去',
        result: '你先安靜觀察，後來發現積木區很好玩，只是還沒和別人說到話。慢慢來，也是一種勇敢。',
        effects: { health: 1, happy: 2, skill: 1, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跑去問：「可以一起玩嗎？」',
        result: '有人點頭，有人搖頭。你交到第一個朋友，也知道被拒絕沒那麼可怕。',
        effects: { social: 4, happy: 1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '抱著家人大哭',
        result: '哭完舒服多了，家人答應第一個來接你。你學會把難過說出來，不過錯過了點心時間。',
        effects: { social: 2, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_002', ageMin: 3, ageMax: 6,
    title: '睡前的那本書',
    text: '晚上九點，你還不想睡。床邊有故事書，客廳有卡通的聲音。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '請家人講一本故事',
        result: '你聽著聽著睡著了，夢裡都是故事裡的動物。卡通明天再看。',
        effects: { skill: 3, health: 2, happy: -1, literacy: 1 }, money: 0, flagsAdd: ['reading_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '再看一集卡通',
        result: '卡通真的很好笑！可是隔天早上起不來，打了一整天呵欠。',
        effects: { happy: 4, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '自己翻書編故事',
        result: '你看圖亂編了一個恐龍開早餐店的故事，編到很晚才睡。',
        effects: { skill: 3, happy: 2, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_003', ageMin: 4, ageMax: 7,
    title: '公園的溜滑梯',
    text: '排隊時，後面有個小朋友一直往前擠，你差點跌倒。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '大聲說：「請排隊！」',
        result: '對方嚇一跳，退了回去。你的心跳得好快，但你說出來了。',
        effects: { happy: -1, social: 1, skill: 2 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '讓他先溜',
        result: '你少玩了一次，不過對方回頭對你笑，還幫你推鞦韆。',
        effects: { social: 3, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '改去玩沙坑',
        result: '你避開了擁擠，自己蓋了一座城堡，只是沒有溜到最想玩的滑梯。',
        effects: { happy: 1, skill: 2, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_004', ageMin: 5, ageMax: 8,
    title: '學騎腳踏車',
    text: '輔助輪拆掉了！你坐在車上，手心有點流汗。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '戴好安全帽，一直練到會',
        result: '你跌倒三次，膝蓋破皮，但傍晚時你自己騎了一大圈。',
        effects: { health: 3, happy: 3, skill: 1, social: -1 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 36, title: '小時候的運動習慣', text: '你從小就習慣動一動，身體的底子比較好。', effects: { health: 5 }, money: 0, flagsAdd: [], flagsRemove: [], conditions: { flagsAll: ['exercise_habit'] } }
        ]
      },
      {
        text: '今天先練煞車就好',
        result: '進步慢一點，但你很清楚怎麼停下來。安全也是一種技術。',
        effects: { health: 1, skill: 2, happy: -1 }, money: 0, flagsAdd: ['driving_safe'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不練了，回家玩積木',
        result: '你在家蓋了一座大橋。腳踏車就先放在樓梯間，下次再說。',
        effects: { skill: 2, happy: 2, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_005', ageMin: 5, ageMax: 9,
    title: '家裡來了一隻小貓',
    text: '陽台出現一隻瘦瘦的小貓，喵喵叫。你好想養牠。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '跟家人討論後一起照顧',
        result: '每天清貓砂、餵食都輪到你，也要花錢看獸醫。牠睡在你的腳邊。',
        effects: { happy: 4, social: 2, health: -1 }, money: -0.2, flagsAdd: ['pet'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '拍照幫牠找新的家',
        result: '忙了一個星期，小貓被隔壁阿姨帶回家。你可以常常去看牠。',
        effects: { social: 4, skill: 2, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先不要靠近，請大人處理',
        result: '大人聯絡了動物收容單位。你有點捨不得，但知道不熟的動物要小心接觸。',
        effects: { health: 2, skill: 2, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_006', ageMin: 6, ageMax: 9,
    title: '早餐來不及了',
    text: '睡過頭了！校門口再十五分鐘就要關。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '抓著飯糰邊走邊吃',
        result: '趕上了，肚子也不餓。只是吃太快，第一節課有點不舒服。',
        effects: { skill: 1, health: -1, finance: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '好好吃完，被登記遲到',
        result: '你精神很好地進教室，不過得跟老師說明。遲到有點丟臉。',
        effects: { health: 2, social: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不吃了，用跑的',
        result: '你準時到校，可是第三節課肚子大叫，什麼都聽不進去。',
        effects: { skill: -1, health: -2, happy: -1, social: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '決定今晚開始早點睡',
        result: '今天還是有點狼狽，但你把鬧鐘和書包都先準備好了。少玩一小時，換來從容的早晨。',
        effects: { health: 4, happy: -2, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_007', ageMin: 6, ageMax: 12,
    title: '颱風夜停電',
    text: '外面風聲呼呼，家裡突然一片黑。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '幫忙找手電筒、裝水',
        result: '你成了家人的小幫手，忙到沒空害怕，只是手被櫃子夾了一下。',
        effects: { skill: 2, social: 3, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和家人擠在一起講鬼故事',
        result: '又怕又好笑，那晚你睡得不太好，但是很溫暖。',
        effects: { social: 3, happy: 3, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '一直滑手機看消息',
        result: '你知道了最新風速，也把手機滑到沒電，真的需要時反而打不出去。',
        effects: { skill: 2, happy: -1, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_008', ageMin: 6, ageMax: 10,
    title: '牙齒好痛',
    text: '半夜牙齒突然痛起來。你想到最近常常偷懶沒刷牙。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '明天就去看牙醫',
        result: '鑽牙的聲音有點可怕，但十分鐘就處理好了。有健保，只要付一點點掛號費。',
        effects: { health: 4, happy: -2, finance: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '忍耐一下，也許會好',
        result: '不痛了幾天，後來更痛，治療花了三次。小洞早點補，比較不痛也比較省。',
        effects: { health: -4, happy: -2, skill: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_009', ageMin: 6, ageMax: 12,
    title: '外婆家的菜園',
    text: '放假回外婆家，她問你要不要一起去菜園。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '一起拔草、澆水',
        result: '你被蚊子叮了五個包，晚餐吃到自己拔的青菜，特別甜。',
        effects: { health: 2, skill: 2, social: 3, happy: -1 }, money: 0, flagsAdd: ['nature_love'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '幫外婆拍照，教她用手機',
        result: '外婆學了三次還是忘記，你也練習了耐心。後來她每天傳早安圖給你。',
        effects: { social: 5, skill: 1, health: -1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '在冷氣房裡休息',
        result: '很涼很舒服。外婆把切好的水果端進來，自己又出去了。',
        effects: { happy: 3, health: -1, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_010', ageMin: 7, ageMax: 12,
    title: '平板時間',
    text: '作業還剩一半，平板上的遊戲剛推出新關卡。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '先玩一下，再寫作業',
        result: '「一下」變成兩小時。你破關了，作業寫到很晚，眼睛酸酸的。',
        effects: { happy: 5, health: -3, skill: -2 }, money: 0, flagsAdd: ['screen_heavy'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '寫完作業再玩三十分鐘',
        result: '等待有點煎熬，上線時同學已經散了，不過玩的時候心裡很輕鬆。',
        effects: { skill: 3, happy: 1, social: -1 }, money: 0, flagsAdd: ['screen_balance'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '約同學線上一起玩',
        result: '大家邊玩邊笑，感情變好了。只是有人玩到不想下線，你也跟著晚睡。',
        effects: { social: 4, happy: 3, health: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_011', ageMin: 7, ageMax: 10,
    title: '第一次有零用錢',
    text: '家人給你一百元，說：「這禮拜你自己安排。」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '分成三份：花、存、分享',
        result: '你買了一枝筆，存了一些，也請弟妹喝飲料。能花的變少，但錢沒有一下子不見。',
        effects: { finance: 5, happy: -1, social: 1 }, money: 0, flagsAdd: ['saving_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 18, title: '小豬撲滿長大了', text: '你從小習慣先存一點，長大後存錢不覺得痛苦。', effects: { finance: 4 }, money: 2, flagsAdd: [], flagsRemove: [], conditions: { flagsAll: ['saving_habit'] } }
        ]
      },
      {
        text: '買最近很流行的卡片',
        result: '打開包裝的那一刻超開心！不過星期三錢就用完了。',
        effects: { happy: 4, finance: -1, social: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '全部存起來',
        result: '撲滿變重了。同學去買冰時，你有點羨慕。',
        effects: { finance: 4, happy: -3 }, money: 0, flagsAdd: ['saving_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_012', ageMin: 7, ageMax: 12,
    title: '圖書館的下雨天',
    text: '外面下大雨，你被困在圖書館裡，還有一個小時才有人來接你。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '挑一本厚厚的小說',
        result: '你讀到忘了時間，連家人叫你都沒聽到。脖子有點痠。',
        effects: { skill: 4, happy: 2, health: -1, literacy: 2 }, money: 0, flagsAdd: ['reading_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 20, title: '讀過的書還在', text: '小時候的閱讀習慣，讓你工作時看資料又快又清楚。', effects: { skill: 5 }, money: 0, flagsAdd: [], flagsRemove: [], conditions: { flagsAll: ['reading_habit'] } }
        ]
      },
      {
        text: '找科學漫畫看',
        result: '你笑出聲，也記住了火山為什麼會爆發。',
        effects: { skill: 2, happy: 3, social: -1, literacy: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和隔壁的小朋友玩紙飛機',
        result: '你們玩得很開心，直到館員請你們小聲一點。',
        effects: { social: 4, happy: 2, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_013', ageMin: 7, ageMax: 12,
    title: '放學的飲料店',
    text: '天氣很熱，同學都買了大杯珍奶，問你要不要一起。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '一起買全糖大杯',
        result: '好喝！大家坐在騎樓聊天。只是晚餐吃不下，連續喝也會影響牙齒和體重。',
        effects: { happy: 3, social: 2, health: -3 }, money: -0.05, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '買小杯微糖',
        result: '一樣有喝到，也比較省。微糖第一口有點不習慣。',
        effects: { happy: 1, social: 2, finance: 1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '喝自己的水壺',
        result: '你省下了錢，也不會口渴，只是有點像局外人。',
        effects: { health: 2, finance: 2, social: -1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_014', ageMin: 8, ageMax: 12,
    title: '溪邊的夏天',
    text: '天氣好熱，表哥說溪水很清涼，要不要下去玩？旁邊沒有救生員。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '只在岸邊踩水，請大人陪',
        result: '你玩得不夠過癮，但溪水突然變急時，大人一把就拉住你。',
        effects: { health: 2, happy: -1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '提議改去有救生員的泳池',
        result: '要花門票錢，也少了溪邊的風景，不過大家玩得很放心。',
        effects: { health: 3, social: 1, happy: 1 }, money: -0.1, flagsAdd: ['swim_safe'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟著表哥跳下去',
        result: '你撲通一聲跳進水裡。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 75, result: '很涼、很好玩，但上岸後大人嚴肅地告訴你們：水面平靜，底下也可能有暗流。', effects: { happy: 5, health: -1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['swim_safe'] }, chance: 10 }] },
          { chance: 25, result: '你踩到深處嗆了好幾口水，被路過的大人拉上來。大家都嚇壞了。水面平靜不代表安全。', effects: { health: -7, happy: -5, skill: 3 }, money: 0, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '去報名暑假游泳班',
        result: '你花了整個七月練換氣，少了睡懶覺的時間，卻學會在水裡保護自己。',
        effects: { health: 4, skill: 2, happy: -1 }, money: -0.4, flagsAdd: ['swim_safe', 'exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_015', ageMin: 8, ageMax: 12,
    title: '社團選擇單',
    text: '新學期可以選一個社團，每週都要留下來練習。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '球隊',
        result: '跑步、傳球、流汗。你認識了一群隊友，回家常常累到直接睡著。',
        effects: { health: 4, social: 3, skill: -2 }, money: 0, flagsAdd: ['sport_team', 'exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 34, title: '球隊留下的好體力', text: '小時候練球的底子，讓你中年爬樓梯也不太喘。', effects: { health: 4 }, money: 0, flagsAdd: [], flagsRemove: [], conditions: { flagsAll: ['exercise_habit'] } }
        ]
      },
      {
        text: '合唱團或美術社',
        result: '你在練習中發現，把心裡的感覺表達出來很舒服。只是寫作業的時間變少了。',
        effects: { happy: 4, skill: 1, health: -1, social: 1 }, money: 0, flagsAdd: ['art_practice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '機器人與手作社',
        result: '你的第一台車會自己轉彎！雖然它只會往左轉。',
        effects: { skill: 4, happy: 2, health: -2 }, money: 0, flagsAdd: ['maker_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不參加，留時間休息',
        result: '你有空閒看雲、看書、發呆。身體很放鬆，但跟別班同學比較不熟。',
        effects: { health: 2, happy: 3, social: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_016', ageMin: 8, ageMax: 12,
    title: '明天要考數學',
    text: '分數的題目怎麼看都怪怪的，時間已經晚上九點。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '熬夜做完整本題目',
        result: '題目變熟了，但隔天頭昏昏的，粗心錯了兩題。',
        effects: { skill: 4, health: -4, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '弄懂三題就去睡',
        result: '你沒有全部看完，但會的題目都寫對了。有兩題空白讓你有點可惜，不過睡飽也是準備。',
        effects: { skill: 2, health: 2, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '打電話問同學',
        result: '同學教你畫圖理解，你們也聊了半小時的天。',
        effects: { skill: 3, social: 3, health: -1, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_017', ageMin: 8, ageMax: 12,
    title: '過年的紅包',
    text: '今年收到的紅包加起來有三千元！',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '大部分存進郵局',
        result: '存摺上多了一行數字。錢放在銀行或郵局叫「存款」，會有一點點利息。',
        effects: { finance: 4, happy: -1 }, money: 0.3, flagsAdd: ['saving_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '買一直想要的玩具',
        result: '你玩了整個寒假，開學時已經有點膩了。快樂是真的，只是會慢慢變淡。',
        effects: { happy: 5, finance: -1 }, money: 0.05, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請全家吃一頓點心',
        result: '大家誇你長大了。紅包少了一半，但那天的笑聲你記得很久。',
        effects: { social: 4, happy: 2, finance: -1 }, money: 0.15, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_018', ageMin: 8, ageMax: 12,
    title: '跟好朋友吵架了',
    text: '最好的朋友把你的祕密說出去了，你又氣又難過。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '直接告訴對方你的感受',
        result: '朋友紅著臉道歉。說出來很難，但你們比以前更了解對方。',
        effects: { social: 4, happy: -1, skill: 1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '冷靜幾天再說',
        result: '這幾天有點孤單。後來你們自然又說話了，只是心裡留下小小的疙瘩。',
        effects: { social: 1, happy: -2, health: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '以後不跟他好了',
        result: '你去認識了新的同學。舊朋友的位置，偶爾還是空空的。',
        effects: { social: -2, happy: -1, skill: 2, health: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_019', ageMin: 8, ageMax: 12,
    title: '星期六早上',
    text: '爸媽說要去爬山，你的被窩很溫暖，手機也充滿電了。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '一起去爬山',
        result: '你一路喊累，到山頂時風好涼，茶葉蛋特別香。',
        effects: { health: 4, social: 2, happy: 1, skill: -1 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '在家看影片',
        result: '放鬆了一整個早上。中午站起來時，覺得腰有點硬。',
        effects: { happy: 4, health: -3, social: -1 }, money: 0, flagsAdd: ['screen_heavy'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '在家把想做的模型完成',
        result: '你專心了三個小時，成品放在書桌最中間，只是手指被膠水黏得好緊。',
        effects: { skill: 4, happy: 2, health: -1, social: -1 }, money: 0, flagsAdd: ['maker_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_020', ageMin: 8, ageMax: 12,
    title: '過馬路的捷徑',
    text: '斑馬線在一百公尺外，同學說：「這邊沒車，快跑過去！」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '走到斑馬線再過',
        result: '晚了兩分鐘到家。你看見一台機車從轉角很快衝出來。',
        effects: { health: 3, social: -1, skill: 1 }, money: 0, flagsAdd: ['driving_safe'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟著同學跑',
        result: '你們大笑著衝過去，沒事。只是煞車聲讓你腳軟了一下，這次是剛好運氣好。',
        effects: { happy: 2, health: -3, social: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '拉著同學一起走斑馬線',
        result: '同學嫌你囉嗦，但還是跟著走了。',
        effects: { social: 1, health: 2, happy: -1, skill: 1 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_021', ageMin: 8, ageMax: 12,
    title: '眼睛霧霧的',
    text: '黑板的字越來越模糊。校護說：「你最近看螢幕的時間是不是很長？」',
    conditions: { flagsAll: ['screen_heavy'] },
    weight: 10, once: true,
    choices: [
      {
        text: '去檢查，並減少螢幕時間',
        result: '你近視了，要點藥水，也要每天到戶外。少玩遊戲有點悶，但度數穩住了。',
        effects: { health: 4, happy: -3, skill: 1 }, money: 0, flagsAdd: ['screen_balance'], flagsRemove: ['screen_heavy', 'addict_phone'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '配眼鏡就好，照樣玩',
        result: '看得清楚了，遊戲也沒少玩。不過度數可能會繼續增加。',
        effects: { happy: 3, health: -4, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 32, title: '眼睛的提醒', text: '小時候長時間看螢幕，中年後眼睛更容易乾澀疲勞。', effects: { health: -4 }, money: 0, flagsAdd: [], flagsRemove: [], conditions: { flagsAll: ['screen_heavy'] } }
        ]
      }
    ]
  },
  {
    id: 'event_022', ageMin: 8, ageMax: 13,
    title: '顧店的星期天',
    text: '家裡的小店好忙，但同學約你去看電影。',
    conditions: { flagsAll: ['family_shop'] },
    weight: 10, once: true,
    choices: [
      {
        text: '留下來幫忙',
        result: '你學會算錢找零，也被客人稱讚。電影只好聽同學轉述。',
        effects: { finance: 4, social: 1, happy: -3, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '忙完中午再去看電影',
        result: '你跑著趕上開場，兩邊都顧到了，晚上累到倒頭就睡。',
        effects: { social: 3, happy: 2, health: -3, finance: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '說明之後去看電影',
        result: '家人說：「去吧，你也需要玩。」你很開心，也看見他們累累的背影。',
        effects: { happy: 4, social: 1, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_023', ageMin: 9, ageMax: 12,
    title: '被排擠的同學',
    text: '分組時，大家說好不要跟小棠一組。小棠低著頭收拾鉛筆盒。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '邀請小棠跟自己一組',
        result: '有人對你翻白眼，你也有點緊張。但小棠小聲說了謝謝。',
        effects: { social: 3, happy: -2, skill: 1 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '下課後私下告訴老師',
        result: '老師重新安排了分組，也找大家談談。沒有人知道是你說的。',
        effects: { social: 1, skill: 2, happy: -1 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不說話，怕自己也被排擠',
        result: '你平安度過那堂課，可是小棠的表情一直在你腦中。害怕很正常，下次還有機會。',
        effects: { happy: -3, social: 1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_024', ageMin: 9, ageMax: 12,
    title: '選幹部',
    text: '老師問：「誰願意當這學期的班長？」全班突然都在看地板。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '舉手試試看',
        result: '你要管秩序、傳話、還要被抱怨。很累，但你講話越來越有自信。',
        effects: { social: 3, skill: 3, health: -1, happy: -2 }, money: 0, flagsAdd: ['leader'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '推薦適合的同學',
        result: '對方做得不錯，還請你當小幫手。你學會看見別人的優點。',
        effects: { social: 3, skill: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '選負責養植物的工作',
        result: '沒有人注意你，但窗台上的薄荷長得好茂盛。',
        effects: { happy: 3, health: 1, social: -1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_025', ageMin: 9, ageMax: 12,
    title: '遊戲裡的寶物',
    text: '有人在遊戲聊天室說：「給我帳號密碼，送你最稀有的寶物。」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '拒絕，也告訴家人',
        result: '家人教你封鎖和檢舉。你沒有寶物，但帳號好好的。',
        effects: { skill: 2, finance: 3, happy: -1, literacy: 3 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先問寶物是什麼再說',
        result: '對方越說越急，還要你不要告訴大人。你覺得怪怪的，最後關掉視窗。',
        effects: { skill: 2, finance: 2, social: -1, happy: -1, literacy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '給他試試看',
        result: '帳號被改掉密碼，玩了一年的角色不見了。被騙不是你的錯，但密碼真的不能給人。',
        effects: { happy: -6, finance: 4, skill: 1, literacy: 3 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_026', ageMin: 9, ageMax: 13,
    title: '撲滿滿了',
    text: '你抱起撲滿，已經重到搖不出聲音。裡面有兩千多元。',
    conditions: { flagsAll: ['saving_habit'] },
    weight: 10, once: true,
    choices: [
      {
        text: '存進銀行，看它慢慢變多',
        result: '行員跟你解釋利息：銀行謝謝你把錢借給它。利息不多，但很安穩。',
        effects: { finance: 4, skill: 1, happy: -1 }, money: 0.2, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '買一輛二手腳踏車',
        result: '錢少了一大半，但你可以自己騎去圖書館和球場了。',
        effects: { health: 3, happy: 3, finance: 1 }, money: -0.1, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '捐一部分給流浪動物協會',
        result: '你少了一個玩具，有點捨不得，收到一張有腳印的感謝卡。',
        effects: { social: 3, happy: -1, finance: 1 }, money: 0.05, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_027', ageMin: 9, ageMax: 14,
    title: '阿公的舊工具箱',
    text: '家裡的電風扇壞了，工具箱裡有一把老螺絲起子。',
    conditions: { flagsAny: ['family_three', 'family_grand', 'maker_skill', 'talent_maker'] },
    weight: 10, once: true,
    choices: [
      {
        text: '拔掉插頭，和長輩一起修',
        result: '灰塵清掉後，風扇又轉起來了！長輩的眼睛亮亮的。你的手黑了三天。',
        effects: { skill: 4, social: 3, health: -1 }, money: 0, flagsAdd: ['maker_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '上網找影片自己試',
        result: '修了一整個下午，多出兩顆螺絲。不過它真的會轉。',
        effects: { skill: 4, happy: 2, health: -1, social: -1 }, money: 0, flagsAdd: ['maker_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '勸長輩買新的',
        result: '新的又快又安靜，花了一千多元。舊風扇放在角落，長輩看了很久。',
        effects: { happy: 1, health: 1, social: -2 }, money: -0.1, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_028', ageMin: 9, ageMax: 14,
    title: '比賽前一天',
    text: '明天就是比賽，你的腳踝有一點痛。',
    conditions: { flagsAny: ['sport_team', 'talent_sport'] },
    weight: 10, once: true,
    choices: [
      {
        text: '告訴教練，今天休息',
        result: '你只上場半場，但腳踝好好的。教練說知道身體的極限才走得久。',
        effects: { health: 3, skill: 1, happy: -2 }, money: 0, flagsAdd: ['body_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '貼上貼布，照樣苦練',
        result: '你表現得很拚，隊友都為你歡呼。賽後腳腫了一個禮拜。',
        effects: { happy: 3, social: 3, health: -5 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '改去幫隊友記戰術',
        result: '你沒有出風頭，但發現自己很會觀察比賽。',
        effects: { skill: 4, social: 3, happy: -1 }, money: 0, flagsAdd: ['coach_mind'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_029', ageMin: 9, ageMax: 15,
    title: '老師說你可以參展',
    text: '老師想把你的作品送去縣市比賽，但要多花兩個星期修改。',
    conditions: { flagsAny: ['art_practice', 'talent_art'] },
    weight: 10, once: true,
    choices: [
      {
        text: '接受挑戰，放學後修改',
        result: '作品真的展出了！你少睡了一些，也學會把八十分修到九十分。',
        effects: { skill: 3, happy: 3, health: -3, social: -1 }, money: 0, flagsAdd: ['art_practice', 'art_show'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '想保留原本的樣子',
        result: '你沒有得獎，但很清楚自己喜歡什麼。',
        effects: { happy: 3, skill: 1, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '邀同學一起合作',
        result: '意見好多，吵了兩次架，成品卻比一個人做更有趣。',
        effects: { social: 4, skill: 2, happy: -1 }, money: 0, flagsAdd: ['art_practice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_030', ageMin: 10, ageMax: 12,
    title: '畢業旅行的房間',
    text: '四人一間，你們已經有四個人了，還有一個同學找不到房間。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '自己換去陪那位同學',
        result: '你少了和死黨講通宵的機會，但認識了一個很會講笑話的人。',
        effects: { social: 4, happy: -1, skill: 1 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和老師討論能不能加床',
        result: '來回問了三次，最後五個人擠一間，超吵也超好玩，只是大家都沒睡飽。',
        effects: { social: 4, happy: 3, health: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '照原本的安排',
        result: '你們玩得很盡興。隔天看到那位同學自己坐，你心裡動了一下。',
        effects: { happy: 4, social: -1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_031', ageMin: 10, ageMax: 13,
    title: '媽媽的加班日',
    text: '家人今天很晚才會回來，冰箱裡有蛋和冷飯。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '試著做蛋炒飯',
        result: '有點鹹，鍋子也很難洗，但你餵飽了自己。家人回來時，桌上還有一碗。',
        effects: { skill: 4, social: 2, health: 1, happy: -1 }, money: 0, flagsAdd: ['cooking'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '用零用錢買便當',
        result: '方便又熱騰騰，花掉了兩天的零用錢。',
        effects: { happy: 1, health: 1, finance: -1 }, money: -0.1, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '餓著打電動等家人',
        result: '破了兩關，胃也開始痛。家人看到你沒吃，有點心疼。',
        effects: { happy: 3, health: -4, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_032', ageMin: 10, ageMax: 15,
    title: '一張手寫卡片',
    text: '書桌裡出現一張卡片：「謝謝你那時候陪我。」',
    conditions: { flagsAll: ['kind_heart'] },
    weight: 10, once: true,
    choices: [
      {
        text: '跑去找對方聊天',
        result: '你們發現彼此都喜歡同一部漫畫。一個小小的舉動，換來一個長久的朋友，只是你那天社團遲到了。',
        effects: { social: 5, happy: 3, skill: -1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '回寫一張卡片',
        result: '你想了很久才寫好。文字慢慢的，卻很溫暖。',
        effects: { social: 3, skill: 2, happy: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '默默收進盒子裡',
        result: '你不太習慣被感謝，沒有去找對方，但那天走路特別輕快。',
        effects: { happy: 4, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_033', ageMin: 10, ageMax: 14,
    title: '同學落水了',
    text: '戲水時有個同學在水中掙扎，大家都慌了。你記得教練說過的話。',
    conditions: { flagsAll: ['swim_safe'] },
    weight: 10, once: true,
    choices: [
      {
        text: '大聲呼救，丟救生圈或長竿',
        result: '「叫叫伸拋划」救了同學！你沒有下水，卻做了最對的事。你嚇得晚上睡不好。',
        effects: { social: 5, skill: 3, health: -1, happy: -1 }, money: 0, flagsAdd: ['hero_moment'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '馬上跑去找救生員',
        result: '你跑得腳都磨破了，救生員及時把人救起。會求救就是很大的勇敢。',
        effects: { social: 4, health: -2, skill: 2 }, money: 0, flagsAdd: ['hero_moment'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_034', ageMin: 11, ageMax: 14,
    title: '第一支手機',
    text: '你拿到自己的手機了！家人要你先提出使用約定。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '約定睡前交出手機',
        result: '有時錯過群組的笑話，但你每天都睡得很好。',
        effects: { health: 4, social: -2, skill: 1 }, money: 0, flagsAdd: ['screen_balance'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '只要成績維持就不限制',
        result: '你很自由，也常常不知不覺滑到半夜。管理自己比想像中難。',
        effects: { happy: 4, health: -4, social: 1 }, money: 0, flagsAdd: ['late_sleep'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '每週和家人一起檢查使用時間',
        result: '有點麻煩，也有點害羞，但你們找到剛好的時數。',
        effects: { skill: 2, social: 2, happy: -1, finance: 1 }, money: 0, flagsAdd: ['screen_balance'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_035', ageMin: 12, ageMax: 16,
    title: '網路上的新朋友',
    text: '聊了兩個月的網友說想見面，還要你先傳一張私密照片。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '不傳照片，告訴信任的大人',
        result: '大人沒有罵你，陪你保留對話並檢舉。那個帳號原來騙過很多人。',
        effects: { skill: 3, social: 1, happy: -2, finance: 2, literacy: 3 }, money: 0, flagsAdd: ['scam_aware', 'boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '封鎖他，但不好意思說',
        result: '你安全了，只是心裡悶了好幾天。其實可以打 113 或找輔導老師聊聊。',
        effects: { skill: 2, happy: -4, health: 1, literacy: 1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不傳，但繼續聊',
        result: '對方一直換方法要求你。你越來越不舒服，最後還是離開了。真正的朋友會尊重你的「不要」。',
        effects: { happy: -4, social: -1, skill: 3, literacy: 2 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_036', ageMin: 12, ageMax: 15,
    title: '申請獎助學金',
    text: '學校有各種獎助學金可以申請，每個家庭、每種專長都有機會，要寫一篇自傳。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '認真寫好，請老師看過',
        result: '你把自己的故事寫得很真實，拿到了五千元，也花掉了整個週末。',
        effects: { skill: 3, finance: 3, happy: 1, health: -1 }, money: 0.5, flagsAdd: ['asks_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '覺得麻煩，這次先不申請',
        result: '你鬆了一口氣，把時間拿去打球，也想著如果申請了會怎樣。',
        effects: { happy: -2, finance: -1, health: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先問問同樣申請過的學長姐',
        result: '他們分享很多方法，你拿到一部分補助，也多了幾位可以請教的人。',
        effects: { social: 3, finance: 2, health: -1 }, money: 0.3, flagsAdd: ['asks_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_037', ageMin: 13, ageMax: 15,
    title: '第一次考砸了',
    text: '國中第一次段考，分數比你想像的低好多。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '找老師問讀書方法',
        result: '走進辦公室需要勇氣。老師教你先整理錯題，你花的時間更多，但有方向了。',
        effects: { skill: 4, happy: -1, social: 1, health: -1 }, money: 0, flagsAdd: ['self_study'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟自己說下次再努力，先去打球',
        result: '流完汗，心情好多了。考卷還在書包裡，等你準備好再看。',
        effects: { health: 3, happy: 3, skill: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '每天多讀兩小時',
        result: '成績慢慢上來，黑眼圈也是。你開始分不清累和難過。',
        effects: { skill: 6, health: -4, happy: -3 }, money: 0, flagsAdd: ['study_hard'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_038', ageMin: 13, ageMax: 16,
    title: '社團和複習撞期',
    text: '星期三下午，考前複習和你最喜歡的社團撞期了。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '去參加複習',
        result: '你弄懂了不會的地方，走出教室時天已經黑了，社團群組裡都是照片。',
        effects: { skill: 5, happy: -3, social: -1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '留在社團',
        result: '你成了社團的重要成員。功課要靠自己找時間補回來。',
        effects: { social: 4, happy: 4, skill: -2 }, money: 0, flagsAdd: ['side_hobby'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '社團照去，和同學組讀書會',
        result: '有人陪你讀，也沒有放下社團。只是讀書會常常變成聊天會。',
        effects: { skill: 2, social: 4, happy: 1, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_039', ageMin: 13, ageMax: 17,
    title: '頂樓的邀請',
    text: '幾個同學遞給你一支電子煙：「試一口嘛，大家都試過。」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '說「不要」，直接離開',
        result: '有人笑你膽小。走下樓梯時，你的手在抖，但呼吸很清爽。',
        effects: { health: 3, social: -2, skill: 1 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '找藉口：「我要去接妹妹」',
        result: '藉口很好用！你沒有吵架也沒有吸。拒絕不一定要很帥。',
        effects: { health: 2, skill: 2, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟著吸一口',
        result: '你嗆到流眼淚。電子煙裡有會上癮的尼古丁，之後幾天你一直想到它。',
        effects: { health: -6, social: 2, happy: -1 }, money: 0, flagsAdd: ['smoked'], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 28, title: '肺的記憶', text: '年輕時吸過煙，健康檢查時醫生特別提醒你注意肺部。', effects: { health: -4 }, money: 0, flagsAdd: [], flagsRemove: [], conditions: { flagsAll: ['smoked'] } }
        ]
      }
    ]
  },
  {
    id: 'event_040', ageMin: 13, ageMax: 17,
    title: '半夜的群組訊息',
    text: '十一點半，群組正在講某個同學的壞話，有人標記你：「你覺得呢？」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '打字：「這樣說不太好吧」',
        result: '群組安靜了三分鐘。有人退出話題，也有人私訊謝謝你。',
        effects: { social: 2, happy: -2, skill: 2, literacy: 1 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '關掉手機去睡覺',
        result: '你沒有加入，也沒有阻止，隔天精神很好。',
        effects: { health: 3, social: -1, happy: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟著開玩笑',
        result: '大家笑得很開心。隔天那位同學沒來上學，你看著空位發呆。',
        effects: { social: 2, happy: -4, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_041', ageMin: 13, ageMax: 15,
    title: '讀書壓力好大',
    text: '模擬考、小考、報告全部擠在一起，你覺得喘不過氣。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '去輔導室聊一聊',
        result: '說出來之後，問題還在，但變小了。你少讀了一節課，多了一個可以求助的地方。',
        effects: { happy: 4, health: 1, skill: -1 }, money: 0, flagsAdd: ['asks_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '排一張有休息的讀書表',
        result: '你沒辦法全部完成，但知道哪些最重要。',
        effects: { skill: 3, health: 1, happy: -1 }, money: 0, flagsAdd: ['self_study'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '咬牙撐過去',
        result: '你撐過來了，成績不錯，卻感冒了兩個星期。',
        effects: { skill: 5, health: -5, happy: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先放掉幾天',
        result: '你睡飽、打球、看海。功課落後了一些，心情找回來了。',
        effects: { health: 3, happy: 4, skill: -4 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_042', ageMin: 13, ageMax: 15, milestone: 'hs_choice',
    title: '升學方向',
    text: '國三了。老師發下志願表：「想想看，三年後你想成為什麼樣子？」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '普通高中，繼續探索學科',
        requires: { stats: { skill: { min: 50 } } }, lockedText: '需要學習與技能 50 以上，才跟得上課程',
        result: '課本更深，選擇可以晚一點做。大家都很會讀書，壓力也不小。',
        effects: { skill: 4, happy: -2, health: -1 }, money: 0, flagsAdd: ['track_high'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '高職，早點學一技之長',
        result: '你有實習課、有工具、有證照可以考。學科時間少一點，雙手學會的變多。',
        effects: { skill: 3, happy: 2, health: -1 }, money: 0, flagsAdd: ['track_voc'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '選離家近的學校',
        result: '每天多睡四十分鐘，也有時間和家人吃晚餐。課程選擇比較少。',
        effects: { health: 3, social: 2, skill: -1 }, money: 0, flagsAdd: ['track_high'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '體育班或藝術班',
        requires: { flagsAny: ['talent_sport', 'talent_art', 'sport_team', 'art_practice'] }, lockedText: '需要有運動或藝術的專長或練習經驗',
        result: '每天練習好幾個小時，做喜歡的事也會累。你和同伴一起進步。',
        effects: { happy: 4, social: 2, health: -2, skill: 1 }, money: 0, flagsAdd: ['track_talent'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_043', ageMin: 13, ageMax: 16,
    title: '跟爸媽想的不一樣',
    text: '家人希望你假日多讀書，你想把時間留給自己的興趣。你們在餐桌上越講越大聲。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '提出計畫：先讀書，再做興趣',
        result: '談判成功，家人願意試一個月。你得說到做到。',
        effects: { skill: 2, social: 2, happy: 1, health: -1 }, money: 0, flagsAdd: ['side_hobby'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '回房間關上門',
        result: '你需要安靜。隔天桌上有一碗切好的水果，誰也沒提昨晚的事。',
        effects: { happy: -2, social: -2, health: 1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '聽家人的安排',
        result: '家裡氣氛緩和了，成績也進步了，你的畫筆和吉他積了一層灰。',
        effects: { skill: 4, social: 1, happy: -4 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_044', ageMin: 13, ageMax: 18,
    title: 'AI 可以幫我寫作業嗎？',
    text: '報告明天要交，同學說：「叫 AI 寫就好，三十秒！」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '請 AI 直接寫好交出去',
        result: '交差了，也多睡了兩小時。老師問你內容時，你卻一句也答不出來。',
        effects: { health: 2, skill: -4, happy: -1, literacy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請 AI 提問、給大綱，自己寫',
        result: '花的時間比較多，但那真的是你的報告。你也發現 AI 有時會講錯。',
        effects: { skill: 5, health: -2, literacy: 4 }, money: 0, flagsAdd: ['ai_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '完全不用，自己查資料',
        result: '你翻了三本書，寫到很晚，把這個主題記得很牢。',
        effects: { skill: 4, health: -3, happy: -1, literacy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_045', ageMin: 13, ageMax: 17,
    title: '睡不飽的早晨',
    text: '你又在第一節課睡著了。這個月已經是第六次。',
    conditions: { flagsAny: ['late_sleep', 'screen_heavy'] },
    weight: 10, once: true,
    choices: [
      {
        text: '把充電器放到客廳',
        result: '前三天很難熬，第四天你在鬧鐘響之前就醒了。',
        effects: { health: 5, happy: -2, skill: 2 }, money: 0, flagsAdd: [], flagsRemove: ['late_sleep', 'screen_heavy', 'addict_phone'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '靠提神飲料撐著',
        result: '上課有精神了，晚上卻更睡不著，心臟怦怦跳。',
        effects: { skill: 1, health: -5, happy: 1 }, money: 0, flagsAdd: ['late_sleep'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟老師和家人討論原因',
        result: '原來你是擔心功課才睡不著。大家幫你調整了一下，問題慢慢鬆開。',
        effects: { social: 3, health: 3, skill: -1 }, money: 0, flagsAdd: ['asks_help'], flagsRemove: ['late_sleep', 'screen_heavy', 'addict_phone'],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_046', ageMin: 13, ageMax: 18,
    title: '被冒用的帳號',
    text: '朋友打電話來：「你剛剛傳訊息跟我借錢，是你嗎？」',
    conditions: { flagsAny: ['scam_victim', 'scam_aware'] },
    weight: 10, once: true,
    choices: [
      {
        text: '馬上改密碼、發公告、打 165',
        result: '因為你以前遇過類似的事，五分鐘就處理好了，沒有人被騙。你忙了一整晚。',
        effects: { finance: 3, skill: 2, social: 3, health: -1, literacy: 3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先請朋友幫忙傳話',
        result: '大部分的人都知道了，還是有一個同學差點匯錢。',
        effects: { social: 1, finance: 2, happy: -2, literacy: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_047', ageMin: 13, ageMax: 17,
    title: '便利商店的晚餐',
    text: '爸媽加班，你常在便利商店解決晚餐。架上有炸物、便當和沙拉。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '炸雞加可樂',
        result: '吃得好滿足！連續吃了幾個月，體重和痘痘一起來報到。',
        effects: { happy: 4, health: -4, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '便當加一份青菜',
        result: '比較貴一點，也沒那麼刺激，但下午打球有力氣。',
        effects: { health: 3, happy: -1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '自己帶菜回家煮',
        result: '煮飯花掉一小時，你和弟妹一起吃熱熱的湯。',
        effects: { health: 3, social: 3, skill: -1 }, money: 0, flagsAdd: ['cooking'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_048', ageMin: 13, ageMax: 18,
    title: '選修課填單',
    text: '選修課要填志願，熱門課和你有興趣的課不一樣。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '程式設計',
        result: '你寫了一個會講冷笑話的小程式。除錯除到眼睛發痠。',
        effects: { skill: 5, health: -2, happy: 1, literacy: 1 }, money: 0, flagsAdd: ['ai_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '戲劇表演',
        result: '你在台上忘詞，隨口編了一句，全場笑翻。',
        effects: { social: 3, happy: 4, skill: -1, health: -1 }, money: 0, flagsAdd: ['art_practice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '烹飪與營養',
        result: '你學會看食品標示，也燒焦了兩個鍋子。',
        effects: { health: 3, skill: 2, finance: -1 }, money: 0, flagsAdd: ['cooking'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟好朋友選一樣的',
        result: '上課內容普通，但和朋友一起的時間很快樂。',
        effects: { social: 4, happy: 3, skill: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_049', ageMin: 13, ageMax: 18,
    title: '限時動態裡的別人',
    text: '滑著手機，大家好像都過得比你精彩：旅行、名牌、好多朋友。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '把軟體刪掉一個月',
        result: '你錯過一些消息，但重新想起自己喜歡什麼。',
        effects: { happy: 4, health: 2, social: -2, literacy: 1 }, money: 0, flagsAdd: ['screen_balance'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '也拍一堆漂亮照片上傳',
        result: '你得到很多愛心，為了拍照，飯都涼了。',
        effects: { social: 3, happy: -1, finance: -1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟朋友聊聊這種感覺',
        result: '朋友說：「我也是！」原來大家只放上最好的那一面。',
        effects: { social: 4, happy: 2, skill: -1, literacy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_050', ageMin: 13, ageMax: 16,
    title: '家裡的爭吵',
    text: '晚上，你聽見大人在客廳為了錢吵架，聲音越來越大。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '戴上耳機，傳訊息給朋友',
        result: '朋友陪你聊到睡著。大人的爭吵不是你的錯。',
        effects: { social: 3, happy: -1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '隔天告訴家人你的感受',
        result: '大人愣了一下，向你道歉。他們開始學著好好說話。',
        effects: { social: 4, happy: -1, skill: 1 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '找輔導老師談',
        result: '你花了一節下課說出來，肩膀輕了好多。',
        effects: { happy: 3, health: 1, skill: -1 }, money: 0, flagsAdd: ['asks_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_051', ageMin: 14, ageMax: 17,
    title: '喜歡一個人',
    text: '你發現自己每天都會注意走廊上的某個人。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '寫一封信告訴對方',
        result: '對方說想先當朋友。你難過了一陣子，也學會尊重別人的答案。',
        effects: { happy: -2, social: 3, skill: 2 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先當好朋友，一起讀書',
        result: '你們一起進步，祕密留在心裡，有點甜也有點酸。',
        effects: { skill: 2, social: 3, happy: 1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '只跟死黨分享',
        result: '死黨笑了你一整個星期，也陪你聊了很多心事。',
        effects: { social: 3, happy: 2, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_052', ageMin: 14, ageMax: 18,
    title: '想要一樣的球鞋',
    text: '班上流行一雙六千元的球鞋，你的還能穿。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '存三個月的錢買',
        result: '等到買的時候，你更珍惜它，也少喝了三十杯飲料。',
        effects: { finance: 4, happy: 2, social: -1 }, money: -0.5, flagsAdd: ['saving_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請家人現在就買',
        result: '穿上它很開心。後來你聽見家人在討論這個月的預算。',
        effects: { happy: 4, social: 1, finance: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '繼續穿舊的',
        result: '有人問你為什麼不買，你說：「它還很好跑啊。」',
        effects: { finance: 4, social: -1, happy: -1, health: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_053', ageMin: 14, ageMax: 18,
    title: '捷運上的長輩',
    text: '你剛補完習，好不容易有座位，一位長輩站在你面前。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '站起來讓座',
        result: '長輩說謝謝，你的腿好痠，心情卻變好了。',
        effects: { social: 3, happy: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '你也很不舒服，先坐著',
        result: '你頭很暈，需要休息。年輕人也會有需要座位的時候。',
        effects: { health: 2, social: -1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請旁邊的人一起幫忙',
        result: '另一位乘客立刻站了起來，三個人都笑了。',
        effects: { social: 3, skill: 1, health: -1 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_054', ageMin: 15, ageMax: 18,
    title: '證照考試',
    text: '學校鼓勵大家考丙級或乙級技術士證照，練習要留校到晚上。',
    conditions: { flagsAll: ['track_voc'] },
    weight: 10, once: true,
    choices: [
      {
        text: '每天留校練習',
        result: '你的手起了繭，證照也到手了。別人看得見你的實力。',
        effects: { skill: 6, health: -3, social: 1, happy: -1 }, money: 0, flagsAdd: ['cert'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和同學一組，互相挑錯',
        result: '花的時間差不多，但笑聲多很多。你們一起通過了。',
        effects: { skill: 4, social: 4, health: -3 }, money: 0, flagsAdd: ['cert'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先不考，多接觸不同工作',
        result: '你去了三個工作現場參觀，還沒有證照，但更清楚自己不想做什麼。',
        effects: { social: 2, happy: 3, skill: 1, finance: -1 }, money: 0, flagsAdd: ['explorer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_055', ageMin: 16, ageMax: 18,
    title: '第一份打工',
    text: '飲料店徵工讀生，時薪照最低工資，每週三天。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '去打工',
        result: '站了一整天腳好痠。拿到第一份薪水時，你終於懂一杯飲料要工作多久才買得起。',
        effects: { finance: 5, social: 2, skill: -3, health: -2 }, money: 4, flagsAdd: ['parttime_exp'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '只在暑假打工',
        result: '假期變短了，但開學後能專心上課。',
        effects: { finance: 3, social: 2, happy: -2 }, money: 2, flagsAdd: ['parttime_exp'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把時間留給課業和朋友',
        result: '你沒有多的收入，但有完整的周末。',
        effects: { skill: 3, social: 2, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_056', ageMin: 16, ageMax: 18,
    title: '打工的薪水單',
    text: '你發現這個月少算了三小時，店長說：「下次再補給你。」',
    conditions: { flagsAll: ['parttime_exp'] },
    weight: 10, once: true,
    choices: [
      {
        text: '拿出打卡紀錄，禮貌地要求',
        result: '店長重新算給你。你的手心冒汗，但學會保護自己的權益。',
        effects: { finance: 4, skill: 2, social: -1, literacy: 1 }, money: 0.1, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '算了，不想破壞氣氛',
        result: '大家還是有說有笑，只是你每次打卡都覺得怪怪的。',
        effects: { social: 1, happy: -3, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '打 1955 勞工專線詢問',
        result: '專線人員說明了你的權益，也教你怎麼談。你多花了一個下午，心裡踏實多了。',
        effects: { skill: 4, finance: 3, health: -1, literacy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_057', ageMin: 16, ageMax: 18,
    title: '專題報告的隊友',
    text: '五個人的小組，只有兩個人在做事，而你是其中一個。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '開會重新分工',
        result: '有點尷尬，但大家終於動起來。你發現有人不是懶，是不知道要做什麼。',
        effects: { social: 3, skill: 2, happy: -2 }, money: 0, flagsAdd: ['leader'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '自己全部做完',
        result: '報告很精彩，你也累壞了，而且心裡有氣。',
        effects: { skill: 5, health: -4, social: -2, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '告訴老師實際情況',
        result: '老師調整了評分方式。有隊友一陣子不跟你說話。',
        effects: { skill: 2, social: -3, happy: 1, health: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_058', ageMin: 16, ageMax: 18,
    title: '無照騎車',
    text: '十七歲的同學騎著哥哥的機車：「上來，我載你去看夜景！」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '不上車，提議搭公車',
        result: '等車等了二十五分鐘，夜景一樣漂亮。',
        effects: { health: 3, social: 1, happy: -1 }, money: 0, flagsAdd: ['driving_safe'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '說不要，自己回家',
        result: '你錯過了夜景，晚上看到限時動態有點羨慕。',
        effects: { health: 2, social: -2, happy: -1, skill: 2 }, money: 0, flagsAdd: ['driving_safe'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '坐上後座',
        result: '機車發動了，你抓緊同學的衣服。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 70, result: '風很涼，夜景很美。回程被警察攔下，兩家的爸媽都來了。', effects: { happy: 3, social: 1, health: -1, finance: -2 }, money: 0, flagsAdd: [], flagsRemove: [] },
          { chance: 30, result: '轉彎時車子打滑，你的手臂骨折，休養了兩個月。沒有駕照，保險也不一定會賠。', effects: { health: -10, happy: -5, skill: -2 }, money: -2, flagsAdd: ['injury'], flagsRemove: [], healthCap: -12 }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_059', ageMin: 16, ageMax: 18,
    title: '職業探索週',
    text: '學校邀請了不同職業的人來分享，你只能選兩場。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '工程師和護理師',
        result: '你聽到高薪，也聽到加班和輪班。每份工作都有看不見的一面。',
        effects: { skill: 4, finance: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '木工師傅和甜點師傅',
        result: '他們的手上都有疤，說起作品時眼睛卻發亮。',
        effects: { skill: 2, happy: 3, health: -1 }, money: 0, flagsAdd: ['explorer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '社工和自由創作者',
        result: '一個說收入不高但每天都有意義，一個說自由的代價是不穩定。',
        effects: { social: 3, skill: 2, finance: 1, happy: -1 }, money: 0, flagsAdd: ['explorer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_060', ageMin: 16, ageMax: 19,
    title: '志工招募',
    text: '圖書館的偏鄉說故事活動缺人，要犧牲四個星期六。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '報名參加',
        result: '早起坐很久的車，孩子們圍著你問：「你下禮拜還來嗎？」',
        effects: { social: 4, happy: 3, health: -2, skill: 1 }, money: 0, flagsAdd: ['volunteer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '捐出家裡的童書',
        result: '你整理了一個下午，書找到了新主人。',
        effects: { social: 2, happy: 1, finance: 1, health: 1, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '這個月先照顧好自己',
        result: '你好好休息、趕上進度。幫助人之前，先有力氣也很重要。',
        effects: { health: 3, skill: 2, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_061', ageMin: 16, ageMax: 18,
    title: '成果發表會',
    text: '社團要辦成果展，時間就在段考前一週。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '擔任總召',
        result: '你同時處理場地、吵架和段考。成績退步了一點，能力長大了一圈。',
        effects: { social: 5, skill: 1, health: -4, happy: 1 }, money: 0, flagsAdd: ['leader'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '只負責自己的節目',
        result: '你表現得很好，也趕上了複習進度，只是沒參與到幕後的革命情感。',
        effects: { happy: 3, skill: 2, social: -1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '退出這次活動',
        result: '段考準備得很充分。演出那晚，你坐在台下用力鼓掌。',
        effects: { skill: 4, happy: -3, health: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_062', ageMin: 16, ageMax: 18,
    title: '校慶的攤位',
    text: '班上要擺攤，大家要決定賣什麼，還要算成本。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '賣手作點心',
        result: '大家做到手痠，扣掉材料費，賺了兩千元當班費。',
        effects: { finance: 3, social: 3, health: -2, skill: 1 }, money: 0, flagsAdd: ['cooking'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '辦二手義賣',
        result: '收入全部捐出去，你們搬書搬到滿頭大汗。',
        effects: { social: 3, happy: 3, health: -2, finance: 1 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '負責海報和音樂',
        result: '你的海報被別班拍照，你也因此沒空逛其他攤位。',
        effects: { skill: 2, happy: 3, social: -1 }, money: 0, flagsAdd: ['art_practice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_063', ageMin: 16, ageMax: 18,
    title: '半夜的吉他聲',
    text: '你想報名校園歌唱比賽，但從來沒有上台過。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '報名！每天練習',
        result: '你唱破了一個音，觀眾還是用力鼓掌。功課晚交了兩次。',
        effects: { happy: 5, social: 2, skill: -2 }, money: 0, flagsAdd: ['art_show'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '幫朋友伴奏',
        result: '你站在旁邊，緊張少一半，快樂沒有少。',
        effects: { social: 4, happy: 2, health: -1 }, money: 0, flagsAdd: ['art_practice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '在房間唱給自己聽',
        result: '沒有掌聲，也沒有壓力。歌聲陪你度過很多晚上。',
        effects: { happy: 3, health: 1, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_064', ageMin: 17, ageMax: 22,
    title: '考駕照',
    text: '十八歲了可以考機車駕照。騎車方便，風險也比較高。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '上駕訓班學防禦駕駛',
        result: '多花了一筆錢和三個週末，你學會預測別人的動作。',
        effects: { skill: 2, health: 1, finance: -1, happy: -1 }, money: -0.6, flagsAdd: ['driving_safe', 'scooter'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '自己練習後去考',
        result: '省了錢，第二次才通過。上路時還是有點緊張。',
        effects: { finance: 1, skill: 1, happy: -1, health: -1 }, money: -0.1, flagsAdd: ['scooter'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先搭大眾運輸',
        result: '等車的時間用來看書或發呆，比較慢也比較安全。',
        effects: { health: 2, skill: 2, happy: -1, finance: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_065', ageMin: 17, ageMax: 22,
    title: '捐血車停在路口',
    text: '滿十七歲就可以捐血了，護理人員正在招手。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '填表，試試看',
        result: '針有一點痛，你拿到一包餅乾，也想像著某個人會因此好起來。',
        effects: { social: 3, happy: 3, health: -1 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '今天沒睡好，下次再來',
        result: '護理人員說這樣很對，身體狀況好才能捐。',
        effects: { health: 2, skill: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '幫忙拿號碼牌、發傳單',
        result: '你怕針，但可以幫忙別的。站了兩小時，腳好痠。',
        effects: { social: 4, health: -1, happy: 1 }, money: 0, flagsAdd: ['volunteer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_066', ageMin: 18, ageMax: 18, milestone: 'after_hs',
    title: '高中畢業之後',
    text: '畢業典禮的歌停了。大家在紙上寫下自己的下一步，每一條路都有風景。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '念大學',
        requires: { stats: { skill: { min: 52 } } }, lockedText: '需要學習與技能 52 以上',
        result: '你可以深入研究一個領域。四年要學費和生活費，也比較晚開始賺錢。',
        effects: { skill: 4, finance: -1, happy: 1, health: -1 }, money: 0, flagsAdd: ['study_uni'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '念科技大學或專科',
        result: '邊學理論邊動手，實習比較多。學費與時間一樣需要規劃。',
        effects: { skill: 4, health: -1, social: 1 }, money: 0, flagsAdd: ['study_tech'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '參加職業訓練，學一門手藝',
        result: '政府補助的課程讓你快速上手。朋友談校園生活時，你談的是工具。',
        effects: { skill: 3, finance: 2, social: -1 }, money: 0, flagsAdd: ['study_train'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '直接去工作',
        result: '你最早開始領薪水，也最早知道賺錢不容易。之後想讀書，隨時可以再回去。',
        effects: { finance: 4, social: 1, skill: -1, happy: -1 }, money: 3, flagsAdd: ['work_early'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_067', ageMin: 19, ageMax: 19, milestone: 'major',
    title: '選擇科系',
    text: '大學的科系有好幾百種。你最後圈了哪一個？',
    conditions: { flagsAll: ['study_uni'] },
    weight: 10, once: true,
    choices: [
      {
        text: '理工資訊',
        requires: { stats: { skill: { min: 60 } } }, lockedText: '需要學習與技能 60 以上',
        result: '程式、實驗、報告輪流來。很硬，但做出東西時很有成就感。',
        effects: { skill: 5, health: -3, social: -1, happy: -1 }, money: 0, flagsAdd: ['major_stem'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '教育、醫護與社會服務',
        result: '你要實習、寫紀錄、面對真實的人。你學會先聽再說。',
        effects: { skill: 3, social: 4, health: -2, happy: -1 }, money: 0, flagsAdd: ['major_care'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '設計、語文與藝術',
        result: '你一直在創作和修改。收入可能不穩，但每天都在做喜歡的事。',
        effects: { skill: 3, happy: 4, health: -2, finance: -1 }, money: 0, flagsAdd: ['major_art'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '商管與公共事務',
        result: '你學會看報表、辦活動、和不同的人合作，報告常常做到很晚。',
        effects: { skill: 3, finance: 3, social: 2, health: -2 }, money: 0, flagsAdd: ['major_biz'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_068', ageMin: 19, ageMax: 19, milestone: 'major',
    title: '實習工廠的燈光',
    text: '科技大學開學了，你要選一個主要的專長。',
    conditions: { flagsAll: ['study_tech'] },
    weight: 10, once: true,
    choices: [
      {
        text: '資訊與電機',
        result: '你每天和電路、程式奮鬥。錯一個符號，機器就不理你。',
        effects: { skill: 5, health: -2, social: -1 }, money: 0, flagsAdd: ['major_stem'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '餐飲與觀光',
        result: '凌晨備料、站整天，但看到盤子空了就很滿足。',
        effects: { skill: 3, social: 3, health: -3, happy: 2 }, money: 0, flagsAdd: ['major_craft', 'cooking'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '長照與護理',
        result: '你學會翻身、量血壓，也學會好好說再見。',
        effects: { skill: 4, social: 4, happy: -2, health: -1 }, money: 0, flagsAdd: ['major_care'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '機械與水電',
        result: '工具好重，圖面好難。當馬達第一次順利轉動，全組都歡呼。',
        effects: { skill: 5, happy: 1, health: -2 }, money: 0, flagsAdd: ['major_craft', 'maker_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_069', ageMin: 19, ageMax: 20, milestone: 'major',
    title: '拜師學藝',
    text: '職訓班結業了，好幾位師傅都願意帶你。',
    conditions: { flagsAll: ['study_train'] },
    weight: 10, once: true,
    choices: [
      {
        text: '跟水電師傅',
        result: '夏天的屋頂好燙，但每修好一戶，就有人真心說謝謝。',
        effects: { skill: 4, finance: 2, health: -3, social: 1 }, money: 0, flagsAdd: ['major_craft', 'maker_skill', 'cert'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '進餐廳廚房',
        result: '從洗菜開始，三個月後你終於可以掌鍋。',
        effects: { skill: 4, social: 2, health: -3, happy: 1 }, money: 0, flagsAdd: ['major_craft', 'cooking'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟農友學種植',
        result: '看天吃飯不容易，你開始聽得懂風和土。',
        effects: { skill: 3, health: 2, happy: 3, finance: -1 }, money: 0, flagsAdd: ['major_craft', 'nature_love'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_070', ageMin: 19, ageMax: 20, milestone: 'major',
    title: '第一份全職工作',
    text: '同學還在上課，你已經要打卡上班了。',
    conditions: { flagsAll: ['work_early'] },
    weight: 10, once: true,
    choices: [
      {
        text: '門市服務',
        result: '你每天和各種客人說話，學會微笑，也學會深呼吸。',
        effects: { social: 4, finance: 3, health: -2, happy: -1 }, money: 0, flagsAdd: ['job_service'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '水電學徒',
        result: '薪水不高，但師傅什麼都教。你的背包越來越重，本領也是。',
        effects: { skill: 5, finance: 2, health: -3 }, money: 0, flagsAdd: ['job_electrician', 'maker_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '物流配送',
        result: '收入比較高，搬貨搬到腰痠，也認識了整座城市的小巷。',
        effects: { finance: 3, health: -4, skill: 1, social: 2 }, money: 0, flagsAdd: ['job_driver'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_071', ageMin: 19, ageMax: 20, milestone: 'major',
    title: '新的開始',
    text: '生活換了新的節奏，你先給自己一個目標。',
    conditions: {},
    weight: 0.01, once: true,
    choices: [
      {
        text: '多學一項技能',
        result: '你每週留兩個晚上學習，有點累，但很踏實。',
        effects: { skill: 5, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '多認識一些人',
        result: '你參加了好幾個活動，有些人變成了長久的朋友。',
        effects: { social: 5, skill: -1, happy: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_072', ageMin: 19, ageMax: 22,
    title: '離家的第一個月',
    text: '你第一次住外面，沒有人叫你起床，也沒有人管你幾點睡。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '自己煮簡單的晚餐',
        result: '前幾次有點難吃，後來越來越順手，錢也省下來了。只是洗碗好花時間。',
        effects: { health: 3, finance: 3, happy: -1 }, money: 0, flagsAdd: ['cooking'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '天天和朋友吃宵夜',
        result: '友情升溫，體重也升高。你常常中午才起床。',
        effects: { social: 5, happy: 3, health: -5, skill: -1 }, money: 0, flagsAdd: ['late_sleep'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '每週固定打電話回家',
        result: '家人總是問同樣的問題，掛上電話卻覺得很安心。',
        effects: { social: 4, happy: 2, skill: -1 }, money: 0, flagsAdd: ['parents_close'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_073', ageMin: 19, ageMax: 24,
    title: '輕鬆高薪的廣告',
    text: '「免經驗、月入十萬，只要把你的銀行帳戶借給我們。」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '關掉它，提醒朋友',
        result: '借帳戶可能變成詐騙幫手，會有法律責任。你還幫朋友躲過一次。',
        effects: { finance: 3, social: 2, happy: -1, literacy: 2 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先打 165 查證',
        result: '對方就是詐騙集團！你花了二十分鐘，保住了自己。',
        effects: { finance: 4, skill: 2, health: -1, literacy: 4 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '好奇去看看',
        result: '你照著地址找到一間沒有招牌的辦公室。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 65, result: '現場的人要你交出存摺，你覺得不對勁，趕快藉故離開。', effects: { happy: -3, finance: 4, health: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['scam_aware'] }, chance: 25 }, { conditions: { stats: { literacy: { min: 45 } } }, chance: 20 }] },
          { chance: 35, result: '你交出了帳戶，結果被警察找去說明，還花了好多錢處理。被騙的人也很難過，記得早點求助。', effects: { happy: -8, social: -3, finance: 5 }, money: -6, flagsAdd: ['scam_victim', 'scam_aware'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 45 } } }, chance: -20 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_074', ageMin: 19, ageMax: 24,
    title: '朋友的投資群組',
    text: '朋友說有個群組「老師報明牌，穩賺不賠」，叫你一起加入。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '不加入，自己學基本知識',
        result: '你讀了幾本理財書，知道「穩賺不賠」通常是警訊。學習要花時間，沒有捷徑。',
        effects: { finance: 6, skill: 2, happy: -1, social: -1, literacy: 4 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '勸朋友也退出',
        result: '朋友一開始不高興，後來新聞報導那個群組是詐騙，他請你吃了一頓飯。',
        effects: { social: 3, finance: 3, happy: -1, literacy: 2 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '投一點點試水溫',
        result: '你加入群組，照著指示下載了一個 App。',
        effects: { finance: 2 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [
          { chance: 40, result: '你發現網址怪怪的，查證後立刻退出，還好錢沒有匯出去。', effects: { literacy: 4, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 45 } } }, chance: 35 }] },
          { chance: 60, result: '帳面上賺了，卻怎麼都領不出來。三萬元消失了，換來一次很貴的教訓。', effects: { finance: 3, happy: -5, literacy: 4 }, money: -3, flagsAdd: ['scam_victim'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 45 } } }, chance: -35 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_075', ageMin: 19, ageMax: 22,
    title: '交換與壯遊',
    text: '學校和政府都有補助年輕人到外地學習的計畫，要離家半年。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '申請出國交換或打工',
        result: '你迷路、講錯話、想家，也看見世界好大。存款少了一些。',
        effects: { skill: 4, happy: 4, social: -2 }, money: -5, flagsAdd: ['explorer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '環島，認識自己的土地',
        result: '你在海邊的小學幫忙一星期，曬黑了，也多了好幾個可以借住的地方。',
        effects: { health: 2, social: 3, happy: 3, skill: -1 }, money: -1.5, flagsAdd: ['explorer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '留下來，把手上的事做好',
        result: '你把技能練得很扎實。看到朋友的照片時，你把地點記在願望清單裡。',
        effects: { skill: 5, finance: 2, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_076', ageMin: 19, ageMax: 23,
    title: '室友的規矩',
    text: '室友常常半夜打電動，洗碗槽堆滿了碗。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '約時間一起訂規則',
        result: '談完氣氛有點僵，一個星期後，大家都睡得比較好了。',
        effects: { social: 3, health: 2, happy: -1, skill: 1 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '買耳塞，忍一忍',
        result: '花兩百元換安靜。碗還是在那裡，你的耐心越來越少。',
        effects: { health: 1, happy: -3, social: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '搬出去自己住',
        result: '安靜又自由，房租多了一截，晚上偶爾有點冷清。',
        effects: { happy: 3, health: 2, social: -3 }, money: -3, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_077', ageMin: 19, ageMax: 22,
    title: '累倒的期末',
    text: '打工、報告、考試一起來。你發燒了，卻想撐著去上班。',
    conditions: { flagsAny: ['study_uni', 'study_tech'] },
    weight: 10, once: true,
    choices: [
      {
        text: '請假看醫生',
        result: '少領一天薪水，睡了十四個小時，活過來了。',
        effects: { health: 4, finance: 1, skill: -1 }, money: -0.2, flagsAdd: ['asks_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '吃退燒藥繼續撐',
        result: '你完成了所有的事，也咳了一個月。',
        effects: { skill: 4, health: -6, happy: -2 }, money: 0.2, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請同學幫忙分擔',
        result: '同學一人幫一點。你有點不好意思，下次換你幫他們。',
        effects: { social: 4, health: 1, skill: -1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_078', ageMin: 19, ageMax: 25,
    title: '回家的車票',
    text: '阿公打電話來：「有空回來吃飯嗎？」這週你本來要準備證照。',
    conditions: { flagsAny: ['parents_close', 'family_grand', 'family_three'] },
    weight: 10, once: true,
    choices: [
      {
        text: '回家一趟',
        result: '阿公煮了滿滿一桌。你少讀兩天書，但那張合照一直放在你的皮夾裡。',
        effects: { social: 5, happy: 3, skill: -2 }, money: 0, flagsAdd: ['parents_close'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '視訊陪他聊一小時',
        result: '畫面常常只有天花板，你們還是笑得很開心。',
        effects: { social: 3, skill: 2, happy: 1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '等考完再回去',
        result: '你考得不錯，回家時抱了阿公很久。',
        effects: { skill: 5, social: -1, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_079', ageMin: 19, ageMax: 22,
    title: '第一次自己報名比賽',
    text: '有個創意競賽，主題是「讓社區變更好」，獎金五萬元。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '組隊參加',
        result: '做出來的東西會漏水，評審卻很喜歡你們的想法。熬了很多夜。',
        effects: { skill: 4, social: 4, health: -4 }, money: 1, flagsAdd: ['leader'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '自己參加',
        result: '你做得很慢，沒有得獎，但每個零件都是你親手完成的。',
        effects: { skill: 5, social: -2, health: -2 }, money: 0, flagsAdd: ['maker_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '去當工作人員',
        result: '你看到兩百個點子，還有幕後有多少瑣碎的事。',
        effects: { social: 3, skill: 3, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_080', ageMin: 19, ageMax: 24,
    title: '健身房的年費',
    text: '店員說：「今天簽約，一年只要一萬二！」你想運動，但不確定會不會持續。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '先買單次票試一個月',
        result: '單次比較貴，但你發現自己比較喜歡慢跑，省下了年費。',
        effects: { finance: 4, health: 2, happy: -1, literacy: 1 }, money: -0.2, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '當場簽約',
        result: '前兩個月你很認真，後來只剩卡片躺在皮夾裡。簽約前可以先回家想一想。',
        effects: { finance: 2, health: 2, happy: -1, literacy: 2 }, money: -1.2, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '找朋友去公園運動',
        result: '免費，還有人陪，只是下雨天就會偷懶。',
        effects: { health: 4, social: 3, skill: -1 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_081', ageMin: 19, ageMax: 22,
    title: '一封想家的信',
    text: '生日那天，你收到家裡寄來的箱子，裡面有餅乾和一張卡片。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '分給身邊的人一起吃',
        result: '大家圍著箱子說起自己的家鄉，你自己只吃到兩塊。',
        effects: { social: 5, happy: 3, finance: 1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '寫一封長長的回信',
        result: '你寫了三頁，把沒說過的謝謝都寫進去，報告晚了一天才完成。',
        effects: { social: 4, happy: 3, skill: -1 }, money: 0, flagsAdd: ['parents_close'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '買車票回家',
        result: '你睡在熟悉的床上，隔天一早再趕回來，累但是值得。',
        effects: { social: 4, happy: 3, health: -2 }, money: -0.2, flagsAdd: ['parents_close'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_082', ageMin: 23, ageMax: 26, milestone: 'first_job',
    title: '第一份正式工作',
    text: '你投了二十封履歷，收到幾個面試通知。',
    conditions: { flagsAll: ['major_stem'] },
    weight: 3, once: true,
    choices: [
      {
        text: '科技公司工程師',
        requires: { stats: { skill: { min: 62 } } }, lockedText: '需要學習與技能 62 以上，要通過技術測驗',
        result: '薪水很高，也常常開會到晚上。你的行事曆比課本還滿。',
        effects: { finance: 2, health: -3, happy: -1, social: -1 }, money: 0, flagsAdd: ['job_engineer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '工廠設備技師',
        result: '機器半夜故障時你得出門，但修好的瞬間全場鬆一口氣。',
        effects: { skill: 3, health: -2, social: 2 }, money: 0, flagsAdd: ['job_mechanic'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '準備公職考試',
        requires: { stats: { skill: { min: 58 } } }, lockedText: '需要學習與技能 58 以上，才有機會考上',
        result: '你讀了好幾個月的書才考上。工作穩定，流程很多。',
        effects: { skill: 3, health: -2, happy: -1, finance: 2 }, money: -4, flagsAdd: ['job_public'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '小公司的行政人員',
        result: '薪水普通，準時下班的日子比較多，你有時間做自己的事。',
        effects: { happy: 3, health: 1, finance: 1, skill: -1 }, money: 0, flagsAdd: ['job_office'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_083', ageMin: 23, ageMax: 26, milestone: 'first_job',
    title: '穿上制服的第一天',
    text: '你在實習時學會很多，現在要真正上場了。',
    conditions: { flagsAll: ['major_care'] },
    weight: 3, once: true,
    choices: [
      {
        text: '護理師',
        requires: { stats: { skill: { min: 56 } } }, lockedText: '需要學習與技能 56 以上，並通過國家考試',
        result: '輪班很累，但病人出院時跟你揮手，你記得每一張笑臉。',
        effects: { social: 3, health: -4, finance: 1, happy: 1 }, money: 0, flagsAdd: ['job_nurse', 'cert'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '老師',
        requires: { stats: { skill: { min: 60 } } }, lockedText: '需要學習與技能 60 以上，並通過教師甄試',
        result: '備課比想像中久。有個孩子說：「老師，我聽懂了！」',
        effects: { social: 4, health: -2, skill: 2, happy: 1 }, money: 0, flagsAdd: ['job_teacher', 'cert'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '社工或長照人員',
        result: '薪水不算高，工作很重，你常常成為別人最需要的那個人。',
        effects: { social: 5, health: -2, happy: 1, finance: 1 }, money: 0, flagsAdd: ['job_social'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '診所行政',
        result: '你坐在櫃台，把混亂變成有秩序，也能準時回家吃飯。',
        effects: { social: 2, health: 1, happy: 1, skill: -1 }, money: 0, flagsAdd: ['job_office'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_084', ageMin: 23, ageMax: 26, milestone: 'first_job',
    title: '作品集投出去了',
    text: '你把最滿意的作品放在第一頁，緊張地按下寄出。',
    conditions: { flagsAll: ['major_art'] },
    weight: 3, once: true,
    choices: [
      {
        text: '設計師',
        requires: { stats: { skill: { min: 52 } } }, lockedText: '需要學習與技能 52 以上',
        result: '客戶說：「再改一版就好。」你改了九版，看到成品上架時還是笑了。',
        effects: { skill: 3, happy: 2, health: -3, finance: 1 }, money: 0, flagsAdd: ['job_designer', 'art_practice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '音樂或表演工作者',
        requires: { flagsAny: ['talent_art', 'art_practice', 'art_show'] }, lockedText: '需要有藝術專長或練習經驗',
        result: '有演出就有收入，沒演出就教課。台上的五分鐘，台下練了五年。',
        effects: { happy: 5, health: -1, finance: 1, social: 1 }, money: 0, flagsAdd: ['job_musician', 'art_practice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '編輯或文字工作者',
        result: '你每天跟文字搏鬥，薪水不高，卻常常被一句話感動。',
        effects: { skill: 4, happy: 2, health: -2 }, money: 0, flagsAdd: ['job_writer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先做行政，晚上創作',
        result: '白天有穩定薪水，晚上屬於作品，只是睡覺的時間變少了。',
        effects: { finance: 3, happy: 1, health: -3 }, money: 0, flagsAdd: ['job_office', 'side_hobby'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_085', ageMin: 23, ageMax: 26, milestone: 'first_job',
    title: '求職博覽會',
    text: '攤位好多，每一家都說自己最有未來。',
    conditions: { flagsAll: ['major_biz'] },
    weight: 3, once: true,
    choices: [
      {
        text: '企業行政與企劃',
        result: '你學會做簡報、排時間、與不同部門溝通。升遷要慢慢來。',
        effects: { skill: 2, finance: 2, health: -1 }, money: 0, flagsAdd: ['job_office'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '準備公職考試',
        requires: { stats: { skill: { min: 56 } } }, lockedText: '需要學習與技能 56 以上，才有機會考上',
        result: '少賺幾個月薪水，換來一份穩定的工作。',
        effects: { skill: 3, finance: 2, happy: -1, health: -1 }, money: -4, flagsAdd: ['job_public'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和朋友開一家小店',
        result: '你存款不夠，貸了款才開張。創業的第一課：每一塊錢都要記帳。',
        effects: { finance: 5, health: -4, happy: 3, social: 1 }, money: -10, loan: { name: '創業貸款', amount: 60, rate: 3, years: 7 }, flagsAdd: ['job_shop'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '門市儲備幹部',
        result: '你從排貨開始，每天站很久，也很快學會帶人。',
        effects: { social: 4, health: -3, finance: 1 }, money: 0, flagsAdd: ['job_service'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_086', ageMin: 23, ageMax: 26, milestone: 'first_job',
    title: '師傅說你可以出師了',
    text: '你的手已經記得怎麼做了。接下來要靠自己的本領吃飯。',
    conditions: { flagsAll: ['major_craft'] },
    weight: 3, once: true,
    choices: [
      {
        text: '水電技師',
        requires: { flagsAny: ['maker_skill', 'cert'] }, lockedText: '需要有動手製作經驗或證照',
        result: '電話響個不停，收入不錯，膝蓋和腰要好好保養。',
        effects: { finance: 3, skill: 2, health: -3, social: 1 }, money: 0, flagsAdd: ['job_electrician'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '餐廳廚師',
        result: '晚餐時間別人在吃飯，你在火爐前。有人把盤子吃得乾乾淨淨。',
        effects: { skill: 3, happy: 3, health: -3, social: -1 }, money: 0, flagsAdd: ['job_chef'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '返鄉種田',
        result: '第一年颱風帶走一半收成，第二年你學會了搭網、記天氣。',
        effects: { health: 2, happy: 3, finance: 1 }, money: -5, flagsAdd: ['job_farmer', 'nature_love'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '汽機車技師',
        result: '你聽聲音就知道哪裡壞了，指甲縫的黑油怎麼洗都洗不掉。',
        effects: { skill: 4, health: -2, finance: 1 }, money: 0, flagsAdd: ['job_mechanic'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_087', ageMin: 23, ageMax: 26, milestone: 'first_job',
    title: '工作好幾年了',
    text: '老同學剛畢業，問你工作的感覺怎麼樣。你也想著下一步。',
    conditions: { flagsAll: ['work_early'] },
    weight: 3, once: true,
    choices: [
      {
        text: '去考證照，學水電',
        result: '白天工作晚上練習，半年後你換了工作，也換了一個新的名片。',
        effects: { skill: 5, health: -3, finance: 1 }, money: -1, flagsAdd: ['job_electrician', 'cert'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '留在熟悉的門市，當組長',
        result: '你帶的新人叫你「學長姐」。薪水多一些，責任也多一些。',
        effects: { social: 4, finance: 2, health: -2 }, money: 0, flagsAdd: ['job_service', 'leader'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '當運動教練',
        requires: { flagsAny: ['talent_sport', 'sport_team', 'exercise_habit'] }, lockedText: '需要有運動習慣或專長',
        result: '你考了教練證，學生跑步時一直喊累，下課卻捨不得走。',
        effects: { health: 3, social: 3, happy: 2, finance: -1 }, money: 0, flagsAdd: ['job_coach'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '一邊工作一邊讀夜間部',
        result: '你在公車上寫報告，很累，但每一個學分都是自己賺來的。',
        effects: { skill: 6, health: -4, finance: 2 }, money: -6, flagsAdd: ['job_office', 'night_school'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_088', ageMin: 23, ageMax: 26, milestone: 'first_job',
    title: '推開一扇門',
    text: '你開始找第一份正式工作，履歷上寫著一路走來的經歷。',
    conditions: { flagsNone: ['work_early'] },
    weight: 0.5, once: true,
    choices: [
      {
        text: '門市服務人員',
        result: '你記得熟客的習慣，站著的時間很長。',
        effects: { social: 4, health: -2, finance: 1 }, money: 0, flagsAdd: ['job_service'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '公司行政',
        result: '你學會把一件事從頭到尾做好，生活很規律。',
        effects: { skill: 2, finance: 2, happy: -1 }, money: 0, flagsAdd: ['job_office'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '物流司機',
        result: '你一個人在路上聽廣播，收入不錯，腰有點痠。',
        effects: { finance: 3, health: -3, happy: 1 }, money: 0, flagsAdd: ['job_driver'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '運動教練',
        requires: { flagsAny: ['talent_sport', 'sport_team'] }, lockedText: '需要有運動專長或校隊經驗',
        result: '學生的進步就是你的獎盃，收入會隨學生人數變化。',
        effects: { health: 3, social: 3, happy: 2, finance: -1 }, money: 0, flagsAdd: ['job_coach'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_089', ageMin: 23, ageMax: 27,
    title: '第一份薪水入帳',
    text: '薪水是你用時間和能力換來的錢。扣掉勞保、健保，其他要自己安排。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '先存兩成，剩下再花',
        result: '你每個月都過得有點緊，但看到存款慢慢變多，心裡很穩。',
        effects: { finance: 5, happy: -1 }, money: 0, flagsAdd: ['saving_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請家人吃大餐',
        result: '媽媽一直說太貴了，嘴角卻沒有放下來過。',
        effects: { social: 4, happy: 3, finance: -1 }, money: -0.6, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '買最新的手機，分期付款',
        result: '手機很漂亮。分期等於把未來的薪水先花掉，還要加上利息，總共多付了一些。',
        effects: { happy: 4, finance: -2 }, money: -4.5, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_090', ageMin: 23, ageMax: 28,
    title: '找房子',
    text: '公司離家很遠，你開始考慮要住哪裡。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '租套房，走路上班',
        result: '房租每個月固定要付，但你省下通勤的兩小時。',
        effects: { health: 3, happy: 2, finance: -1 }, money: 0, flagsAdd: ['home_rent'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '住家裡，每天通勤',
        result: '你省下一大筆房租，吃得到家裡的菜，也聽得到家裡的嘮叨。',
        effects: { finance: 4, social: 2, health: -2, happy: -1 }, money: 0, flagsAdd: ['home_parents'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和朋友合租',
        result: '有人一起分攤水電，也有人一起搶廁所。',
        effects: { social: 4, finance: 2, happy: 1, health: -1 }, money: 0, flagsAdd: ['home_rent'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_091', ageMin: 23, ageMax: 30,
    title: '保險是什麼？',
    text: '朋友介紹你保險：每年付一筆保費，生病或意外時，保險公司會幫忙分擔費用。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '買基本的醫療和意外險',
        result: '每年大約多花兩萬多元，平常好像沒感覺，出事時才知道它的用處。',
        effects: { finance: 4, happy: -1, literacy: 1 }, money: 0, flagsAdd: ['insurance'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先靠健保和存款',
        result: '省下保費。健保能負擔很多，但遇到大事故時，要靠自己的存款補上。',
        effects: { finance: -1, happy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '聽推銷，買很貴的組合',
        result: '你沒看懂內容就簽名，後來花了一筆錢解約換成適合的。簽名前要先看懂。',
        effects: { finance: 4, happy: -3, literacy: 3 }, money: -3, flagsAdd: ['insurance'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_092', ageMin: 23, ageMax: 32,
    title: '第一張信用卡',
    text: '信用卡是「先跟銀行借，下個月再還」。你逛街時看到好多想買的東西。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '每個月都全額繳清',
        result: '你得忍住一些衝動，換到方便和一點點回饋。',
        effects: { finance: 4, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '只繳最低金額，其他慢慢還',
        result: '東西都買到了！但沒還的錢，一年利息大約要一成多，越滾越多。',
        effects: { happy: 4, finance: -2 }, money: 0, accounts: { debt: 5 }, flagsAdd: ['credit_debt'], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 4, title: '卡債還在長大', text: '只繳最低金額，本金幾乎沒有減少，這幾年付了不少利息。', effects: { happy: -3, finance: 3 }, money: 0, flagsAdd: [], flagsRemove: [], conditions: { flagsAll: ['credit_debt'] } }
        ]
      },
      {
        text: '不辦卡，用現金或行動支付',
        result: '有多少花多少，偶爾錯過優惠，但從來不擔心帳單。',
        effects: { finance: 3, social: -1, happy: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_093', ageMin: 23, ageMax: 55,
    title: '心裡下雨的日子',
    text: '你連續好幾個星期都提不起勁，以前喜歡的事也不想做。',
    conditions: { stats: { happy: { max: 36 } } },
    weight: 10, once: true,
    choices: [
      {
        text: '找心理師或打 1925 安心專線',
        result: '說出來的時候你哭了。心情生病和感冒一樣，可以找專業的人幫忙。',
        effects: { happy: 9, health: 2, social: 1 }, money: -1, flagsAdd: ['asks_help', 'comeback'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請朋友陪你走走',
        result: '朋友沒有說什麼大道理，只是陪你走了好長的一段路。工作先放著。',
        effects: { happy: 6, social: 4, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '繼續忙，不去想',
        result: '忙碌讓你暫時忘記，晚上安靜下來時，那種感覺又回來了。',
        effects: { skill: 3, health: -3, happy: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_094', ageMin: 24, ageMax: 34,
    title: '卡債怎麼還',
    text: '你打開帳單，發現利息已經比上次買的東西還多。',
    conditions: { flagsAll: ['credit_debt'] },
    weight: 10, once: true,
    choices: [
      {
        text: '列出清單，縮減開支還清',
        result: '你帶了一年的便當，也推掉很多聚會。繳清那天，你把帳單摺成紙飛機。',
        effects: { finance: 7, happy: -3, social: -2 }, money: 0, accounts: { cash: -6, debt: -6 }, flagsAdd: ['comeback'], flagsRemove: ['credit_debt'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟銀行談較低利率的分期',
        result: '利息變少了，還要還三年，但每個月付得出來。',
        effects: { finance: 4, happy: -1 }, money: 0, accounts: { debt: -8 }, loan: { name: '卡債整合', amount: 8, rate: 6, years: 3 }, flagsAdd: [], flagsRemove: ['credit_debt'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先不管它',
        result: '你把帳單放進抽屜。看不到帳單，利息還是每天都在算。',
        effects: { happy: -1, finance: -2 }, money: 0, accounts: { debt: 3 }, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_095', ageMin: 24, ageMax: 34,
    title: '薪水要不要拿去投資',
    text: '投資是把錢交給公司去做事，可能賺也可能賠。你有一點存款了。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '長期投資很多公司的基金',
        requires: { stats: { finance: { min: 35 }, literacy: { min: 35 } } }, lockedText: '需要財務觀念與識讀力都在 35 以上，先弄懂再投資',
        result: '有些年漲、有些年跌，你約定好不用急用的錢，也不天天看。',
        effects: { finance: 4, happy: -1, skill: 1, literacy: 1 }, money: 0, transfer: { from: 'save', to: 'invest', percent: 40 }, flagsAdd: ['invest_index'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把錢全部買一家朋友推薦的公司',
        result: '你把存下來的錢一次投了進去。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 45, result: '股價漲了，你賺到一些，也明白這次有很大的運氣成分。', effects: { finance: 2, happy: 3 }, money: 6, flagsAdd: [], flagsRemove: [] },
          { chance: 55, result: '公司出了問題，股價跌掉一大半。把雞蛋全放在同一個籃子，風險很高。', effects: { finance: 5, happy: -5 }, money: -9, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '放在銀行定存',
        result: '利息不多，物價上漲時會有點追不上，但你睡得很安穩。',
        effects: { finance: 2, happy: 2, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_096', ageMin: 24, ageMax: 34,
    title: 'AI 改變了工作',
    text: '公司導入新的 AI 工具，有些同事很興奮，有些人很擔心。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '每週花兩個晚上學',
        result: '你把重複的工作交給它，自己負責檢查和判斷。追劇進度落後很多。',
        effects: { skill: 5, finance: 1, happy: -1, health: -1, literacy: 3 }, money: 0, flagsAdd: ['ai_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和同事組學習小組',
        result: '大家互相教，進度慢一點，但沒有人被丟下。',
        effects: { social: 4, skill: 3, health: -1, literacy: 2 }, money: 0, flagsAdd: ['ai_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '用原本熟悉的方法',
        result: '你的老方法很穩，暫時也不需要重新適應。',
        effects: { happy: 2, health: 1, skill: -2, literacy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_097', ageMin: 24, ageMax: 34,
    title: '連續加班的月份',
    text: '專案趕進度，主管希望大家留到晚上十點。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '留下來拚',
        result: '整整六個星期，你幾乎沒看過夕陽。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 70, result: '專案完成，你領到獎金，回家倒頭就睡了整個周末。', effects: { finance: 1, skill: 3, health: -4, social: -2 }, money: 5, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { health: { max: 39 } } }, chance: -35 }] },
          { chance: 30, result: '你忙到在辦公室暈倒，被送去醫院。身體早就在提醒你了。', effects: { health: -9, happy: -4 }, money: -3, flagsAdd: [], flagsRemove: [], insurable: true, adjust: [{ conditions: { stats: { health: { max: 39 } } }, chance: 35 }, { conditions: { flagsAll: ['exercise_habit'] }, chance: -15 }] }
        ],
        delayedEffects: []
      },
      {
        text: '說明狀況，準時下班兩天',
        result: '主管有點意外，還是調整了工作。你去運動、吃飯，獎金少了一點。',
        effects: { health: 3, happy: 2, finance: -1, skill: -1 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和同事分工，找更快的方法',
        result: '你們花一天整理流程，後來每天都早一小時回家。',
        effects: { social: 3, skill: 4, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_098', ageMin: 24, ageMax: 36,
    title: '舞台邊的選擇',
    text: '有個廣告案子薪水很高，但內容你不太喜歡；同一時間，朋友找你做沒什麼錢的創作。',
    conditions: { flagsAny: ['job_musician', 'job_designer', 'job_writer', 'art_show'] },
    weight: 10, once: true,
    choices: [
      {
        text: '接廣告案',
        result: '帳戶多了一筆錢，你可以安心過三個月，只是作品沒有放進作品集。',
        effects: { finance: 3, happy: -3, skill: 1 }, money: 8, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '做自己的創作',
        result: '展覽來了兩百個人，有一位站在你的作品前哭了。這個月要省吃儉用。',
        effects: { happy: 6, social: 2, health: -1 }, money: -2, flagsAdd: ['art_show'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '兩個都接',
        result: '你做到了，也瘦了三公斤。',
        effects: { skill: 3, happy: 2, health: -6 }, money: 6, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_099', ageMin: 24, ageMax: 35,
    title: '同事的紅色炸彈',
    text: '這個月有三場婚禮，你想著包多少紅包，也想著自己的生活。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '每場都參加',
        result: '紅包花了不少，你見到好多久違的朋友。',
        effects: { social: 4, happy: 2, finance: -1 }, money: -1, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '挑最好的朋友參加',
        result: '你好好地陪了一整天，其他人用訊息祝福。',
        effects: { social: 2, finance: 2, health: 1 }, money: -0.4, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '都不去，在家休息',
        result: '省了錢也睡飽了，看照片時有一點點可惜。',
        effects: { health: 2, finance: 2, social: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_100', ageMin: 24, ageMax: 38,
    title: '突然的急診',
    text: '半夜肚子痛得不得了，醫生說是盲腸炎，要馬上開刀。這件事不是任何人的錯。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '開刀，好好請假休養',
        result: '傷口慢慢好了，工作先請同事幫忙。健保付了大部分，自己還要付一些病房和材料費。',
        effects: { health: -3, social: 2, happy: -1 }, money: -6, insurable: true, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '開刀後很快回去上班',
        result: '工作沒有落後，傷口卻痛了比較久。',
        effects: { health: -6, skill: 2, happy: -2 }, money: -4, insurable: true, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_101', ageMin: 24, ageMax: 35,
    title: '騎車遇到大雨',
    text: '下班時雨好大，路面都是水，前面的車突然煞車。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '本來就保持距離，慢慢停下',
        result: '你比別人晚到家二十分鐘，但平安是最好的速度。',
        effects: { health: 2, skill: 1, happy: -1 }, money: 0, flagsAdd: ['driving_safe'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '急著回家，騎快一點',
        result: '雨打在安全帽上，什麼都看不清楚。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 65, result: '你全身濕透，總算平安到家。心跳快得像打鼓。', effects: { health: -2, happy: 1 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['driving_safe'] }, chance: 25 }] },
          { chance: 35, result: '你滑倒了，腳骨裂開。雨天煞車距離比較長，這次休養了六個星期。', effects: { health: -9, happy: -4 }, money: -6, flagsAdd: ['injury'], flagsRemove: [], insurable: true, adjust: [{ conditions: { flagsAll: ['driving_safe'] }, chance: -25 }], healthCap: -10 }
        ],
        delayedEffects: []
      },
      {
        text: '先在騎樓等雨變小',
        result: '你和陌生人一起看雨，聊了十分鐘，晚餐吃得晚了一點。',
        effects: { health: 2, social: 2, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_102', ageMin: 24, ageMax: 60,
    title: '帳戶變成負的',
    text: '存款變成負數，代表你欠別人錢，而且欠的錢會長出利息。',
    conditions: { money: { max: -0.1 } },
    weight: 16, once: false,
    choices: [
      {
        text: '記帳三個月，找出漏洞',
        result: '你發現每天的小零食和訂閱加起來好多。少了一些享受，開始還得動了。',
        effects: { finance: 7, happy: -2 }, money: 2, flagsAdd: ['saving_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '加班還債',
        result: '錢還得比較快，你也瘦了一圈。',
        effects: { finance: 3, health: -5, social: -2 }, money: 10, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '找免費的理財諮詢',
        result: '諮詢人員沒有責怪你，還幫你和銀行協商，減少了一部分欠款。不過信用紀錄會受影響好幾年。',
        effects: { finance: 6, happy: 2, social: 1, health: -1 }, money: 0, relief: 25, flagsAdd: ['asks_help', 'comeback'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_103', ageMin: 24, ageMax: 55,
    title: '多一點人際的練習',
    text: '最近手機很安靜。你發現已經好久沒有和朋友吃飯了。',
    conditions: { stats: { social: { max: 46 } } },
    weight: 10, once: true,
    choices: [
      {
        text: '主動傳訊息給三個老朋友',
        result: '兩個人已讀，一個人說：「我也正想找你！」',
        effects: { social: 7, happy: 2, health: -1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '參加一個興趣社團',
        result: '前兩次有點尷尬，第三次有人幫你留了位子。',
        effects: { social: 6, happy: 3, skill: -1 }, money: -0.5, flagsAdd: ['side_hobby'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '喜歡這份安靜',
        result: '你享受自己的步調，讀了好多書。',
        effects: { happy: 3, skill: 3, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_104', ageMin: 24, ageMax: 35,
    title: '物價變高了',
    text: '同樣的便當，三年前七十元，現在一百元。這叫「物價上漲」，不是你能控制的。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '自己帶便當',
        result: '每天早起二十分鐘，一個月省下兩千多元。',
        effects: { finance: 4, health: 3, happy: -2 }, money: 0, flagsAdd: ['cooking'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟主管談加薪',
        result: '你準備了資料才開口，加了一點點，手心全是汗。',
        effects: { finance: 3, skill: 2, health: -1, literacy: 1 }, money: 2, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '減少一些聚會',
        result: '錢夠用了，週末變得有點安靜。',
        effects: { finance: 3, social: -3, health: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_105', ageMin: 25, ageMax: 35,
    title: '老朋友約打球',
    text: '每週四晚上，老同學想固定約打球，但你常常加班。',
    conditions: {},
    weight: 10, once: false,
    choices: [
      {
        text: '固定參加',
        result: '你有時會錯過臨時的會議，但一群人流汗大笑的時間無可取代。',
        effects: { health: 5, social: 4, skill: -2 }, money: 0, flagsAdd: ['exercise_habit', 'good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '自己有空再去運動',
        result: '時間彈性，不過「有空」一個月只出現兩次。',
        effects: { health: 2, skill: 1, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把時間拿來進修',
        result: '你的能力往上走，體力往下走一點。',
        effects: { skill: 5, health: -3, social: -2 }, money: 0, flagsAdd: ['self_study'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_106', ageMin: 25, ageMax: 35,
    title: '創業的點子',
    text: '朋友吃了、用了你做的東西，都說：「你應該拿來賣！」',
    conditions: { flagsAny: ['maker_skill', 'cooking', 'art_show', 'leader'] },
    weight: 10, once: true,
    choices: [
      {
        text: '存款夠，拿出來開店',
        requires: { money: { min: 60 } }, lockedText: '需要存款 60 萬元以上',
        result: '你用自己的錢起步，沒有利息壓力。前半年幾乎沒有休息。',
        effects: { finance: 5, happy: 4, health: -5, social: 1 }, money: -45, flagsAdd: ['job_shop'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '貸款創業',
        result: '店開張了！每個月不管賺多賺少，都要還銀行本金和利息。',
        effects: { finance: 5, happy: 3, health: -6 }, money: -10, loan: { name: '創業貸款', amount: 80, rate: 3, years: 7 }, flagsAdd: ['job_shop'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先在假日擺攤試試看',
        result: '小小地賺了一些，也知道客人真正喜歡什麼。你沒了假日，但風險很小。',
        effects: { finance: 4, social: 3, health: -3 }, money: 4, flagsAdd: ['side_hobby', 'side_business'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '當作興趣就好',
        result: '少了一個賺錢的機會，但不用管成本和訂單，做的時候還是很快樂。',
        effects: { happy: 4, skill: 1, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_107', ageMin: 25, ageMax: 36,
    title: '護理站的深夜',
    text: '連續三個夜班，有位長輩握著你的手說不想一個人。',
    conditions: { flagsAny: ['job_nurse', 'job_social'] },
    weight: 10, once: true,
    choices: [
      {
        text: '多留十分鐘陪他',
        result: '你晚下班了，腳很痠。隔天他的家人特地來向你道謝。',
        effects: { social: 4, happy: 3, health: -3 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請志工來陪，自己照時間休息',
        result: '你學會不用一個人扛起全部，照顧別人的人也需要被照顧。',
        effects: { health: 3, skill: 2, social: 1, happy: -1 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_108', ageMin: 25, ageMax: 40,
    title: '客人不付錢',
    text: '你完成了工作，對方卻一直說：「過幾天再給你。」',
    conditions: { flagsAny: ['job_electrician', 'job_mechanic', 'job_designer', 'job_musician'] },
    weight: 10, once: true,
    choices: [
      {
        text: '拿出合約，寄正式通知',
        result: '錢收回來了，那位客人也不再找你。你決定以後都先簽約。',
        effects: { finance: 5, social: -2, skill: 1, literacy: 2 }, money: 1, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '透過朋友溝通',
        result: '拿回了七成。關係保住了，你也記得下次先收訂金。',
        effects: { social: 2, finance: 3, happy: -1 }, money: -1, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '算了，專心做下一個案子',
        result: '你省下力氣，少了一筆收入，心裡卡了一根小刺。',
        effects: { happy: -3, health: 1, finance: 1 }, money: -3, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_109', ageMin: 26, ageMax: 35,
    title: '想換工作',
    text: '你在同一個地方好幾年了。最近有人問你：「要不要換個環境？」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '換到待遇比較好的地方',
        result: '薪水多了一些，一切要重新適應，同事的名字背了一個月。',
        effects: { skill: 2, finance: 2, social: -3, health: -2 }, money: 6, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '留下來，深耕原本的專業',
        result: '你越來越熟練，大家遇到難題都會來找你。',
        effects: { skill: 4, social: 2, happy: -1 }, money: 0, flagsAdd: ['expert_path'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '回學校進修，晚上念碩士',
        requires: { stats: { skill: { min: 60 } }, flagsAny: ['edu_university', 'edu_tech'] }, lockedText: '需要大學或科大畢業，而且學習與技能 60 以上',
        result: '你兩年沒有完整的周末。穿上碩士服時，家人都來了。',
        effects: { skill: 7, health: -4, social: -2, happy: 1 }, money: -15, flagsAdd: ['edu_master'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_110', ageMin: 26, ageMax: 40,
    title: '這一季收成',
    text: '有人邀你用友善環境的方式種植，產量少一些，但價格可能較好。',
    conditions: { flagsAny: ['job_farmer', 'nature_love'] },
    weight: 10, once: true,
    choices: [
      {
        text: '投入學習，慢慢轉型',
        result: '第一年賺得很少，第三年田裡出現了螢火蟲。',
        effects: { happy: 5, skill: 4, health: -2 }, money: -6, flagsAdd: ['green_farm'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '開網路直售，跟客人說故事',
        result: '包裝和回訊息做到半夜，但很多家庭成了你的老客人。',
        effects: { social: 4, finance: 4, health: -3 }, money: 4, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '維持原本的方法',
        result: '收入穩定，不用冒險，鄰居也比較好互相幫忙。',
        effects: { finance: 2, social: 2, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_111', ageMin: 26, ageMax: 38,
    title: '租屋處漏水了',
    text: '下大雨時天花板滴水，房東說：「等有空再處理。」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '查租賃契約，寫訊息正式要求',
        requires: { stats: { literacy: { min: 40 } } }, lockedText: '需要識讀力 40 以上，才看得懂租賃契約',
        result: '你把契約讀了兩遍。房東三天後找人來修，語氣有點冷。',
        effects: { skill: 3, finance: 3, social: -1, literacy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '自己動手先補',
        result: '你站在椅子上兩小時，脖子好痠，但滴水聲停了。',
        effects: { skill: 3, happy: 2, health: -2 }, money: -0.2, flagsAdd: ['maker_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '搬去離朋友近一點的地方',
        result: '搬家花了錢也花了力氣，晚上多了一起吃飯的人。',
        effects: { social: 5, happy: 2, health: -2 }, money: -3, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_112', ageMin: 28, ageMax: 28, milestone: 'partner',
    title: '要和誰一起走',
    text: '你遇見一個可以一起吃飯、也可以一起安靜的人。對方問你對未來的想法。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '結婚，一起建立家庭',
        requires: { stats: { social: { min: 38 } } }, lockedText: '需要人際關係 38 以上，先練習和人相處',
        result: '從此有兩個人的想法要協調，吵架變多，擁抱也變多。',
        effects: { social: 5, happy: 3, finance: 1, health: -1 }, money: -15, flagsAdd: ['partner', 'married'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不結婚，但一起生活',
        result: '你們用自己的方式彼此照顧，家事輪流做。',
        effects: { social: 4, happy: 3, finance: 1, skill: -1 }, money: 0, flagsAdd: ['partner'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '享受一個人的生活',
        result: '你有完整的自由和安靜的早晨，生病時要自己去看醫生。',
        effects: { happy: 4, skill: 2, social: -2 }, money: 0, flagsAdd: ['single_happy'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_113', ageMin: 28, ageMax: 28, milestone: 'partner',
    title: '貴人的電話',
    text: '一位老朋友介紹你認識一個很聊得來的人，你們常常一起散步。',
    conditions: { flagsAny: ['good_friend', 'kind_heart', 'brave_voice'] },
    weight: 0.35, once: true,
    choices: [
      {
        text: '結婚，一起建立家庭',
        result: '老朋友在婚禮上講你小時候的糗事，全場笑翻了。生活開銷也要兩個人一起規劃。',
        effects: { social: 5, happy: 3, finance: 1, health: -1 }, money: -15, flagsAdd: ['partner', 'married'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '慢慢來，先一起生活',
        result: '你們發現彼此擠牙膏的方式完全不同，還好都願意討論。',
        effects: { social: 4, happy: 2, skill: 1, health: -1 }, money: 0, flagsAdd: ['partner'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '當好朋友就好',
        result: '你很清楚自己現在喜歡一個人。友情也是很珍貴的陪伴。',
        effects: { happy: 3, social: 2, skill: 1, health: -1 }, money: 0, flagsAdd: ['single_happy', 'good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_114', ageMin: 30, ageMax: 40,
    title: '孩子發燒了',
    text: '會議再十分鐘就開始，幼兒園打來說孩子發燒了。',
    conditions: { flagsAll: ['child'] },
    weight: 10, once: true,
    choices: [
      {
        text: '馬上去接孩子',
        result: '你抱著熱熱的小身體去看醫生，錯過了一次重要報告。',
        effects: { social: 4, skill: -2, happy: 1, health: -1 }, money: 0, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請另一半或長輩幫忙',
        result: '大家輪流分擔，你開完會就趕回家。要記得說謝謝。',
        effects: { social: 2, skill: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '申請育嬰或家庭照顧假',
        result: '收入少了一些，你陪孩子度過好多個早晨。',
        effects: { social: 5, happy: 4, skill: -3 }, money: -8, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_115', ageMin: 30, ageMax: 45,
    title: '景氣變差了',
    text: '新聞說經濟不景氣，公司宣布這半年沒有加班費，也暫停加薪。這不是你能控制的。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '調整預算，先用存款撐過',
        result: '你把不必要的訂閱都停掉。平常存下的錢，現在成了安全墊。',
        effects: { finance: 4, happy: -2 }, money: -2, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '兼一份差',
        result: '收入補回來了，你回家時大家都睡了。',
        effects: { finance: 2, health: -5, social: -3 }, money: 6, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '利用比較空的時間上課',
        result: '政府有補助課程，你學了新的技能，等著下一次機會。',
        effects: { skill: 5, happy: -1, finance: -1 }, money: -2, flagsAdd: ['self_study'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_116', ageMin: 30, ageMax: 48,
    title: '貴人出現了',
    text: '以前合作過的前輩打電話來：「我一直記得你做事的樣子。有個機會想找你。」',
    conditions: { flagsAny: ['brave_voice', 'kind_heart', 'leader', 'asks_help'] },
    weight: 5, once: true,
    choices: [
      {
        text: '接受挑戰',
        result: '薪水增加了，責任也變重。機會看起來像運氣，其實是你以前一點一點留下的好印象。',
        effects: { skill: 4, social: 3, health: -3 }, money: 12, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '推薦更適合的朋友',
        result: '朋友得到了工作，請你吃了一頓很久的飯。',
        effects: { social: 6, happy: 2, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '謝謝他，現在的生活很好',
        result: '你沒有換跑道，但那通電話讓你開心了好幾天。',
        effects: { happy: 4, social: 2, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_117', ageMin: 32, ageMax: 32, milestone: 'child',
    title: '家裡要不要多一個小小人',
    text: '你們聊到孩子。養一個孩子每年大約要十多萬元，還有很多很多時間。',
    conditions: { flagsAll: ['partner'] },
    weight: 2, once: true,
    choices: [
      {
        text: '迎接一個孩子',
        result: '你三年沒有睡飽。孩子第一次叫你時，你忘了所有的累。',
        effects: { happy: 5, social: 4, health: -5, skill: -2 }, money: -6, flagsAdd: ['child'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '迎接兩個孩子',
        result: '家裡永遠有人在哭、有人在笑。錢和時間都變得很緊。',
        effects: { happy: 5, social: 5, health: -7, skill: -3 }, money: -10, flagsAdd: ['child', 'child2'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '兩個人生活就很好',
        result: '你們把時間留給彼此、朋友和興趣，也常常當別人孩子的乾爸乾媽。',
        effects: { happy: 3, health: 2, finance: 2, social: -1 }, money: 0, flagsAdd: ['no_kid'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '領養或寄養一個孩子',
        result: '經過好多次課程和訪視，孩子終於牽起你的手。信任需要時間慢慢長。',
        effects: { social: 6, happy: 3, health: -4, skill: 1 }, money: -4, flagsAdd: ['child', 'kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_118', ageMin: 32, ageMax: 32, milestone: 'child',
    title: '過年時的問題',
    text: '親戚圍過來：「什麼時候結婚啊？什麼時候生小孩啊？」',
    conditions: { flagsNone: ['partner'] },
    weight: 10, once: true,
    choices: [
      {
        text: '微笑說：「我現在過得很好」',
        result: '你夾了一塊蘿蔔糕給他，話題就換了。你的生活由你決定。',
        effects: { happy: 3, social: 1, skill: 1, health: -1 }, money: 0, flagsAdd: ['single_happy', 'boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '領養一隻狗當家人',
        result: '每天早晚都要散步，還有獸醫費。牠總是在門口等你。',
        effects: { health: 4, happy: 4, finance: -1 }, money: -4, flagsAdd: ['pet'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '開始當社區孩子的課輔志工',
        result: '每週少了一個晚上，多了一群叫你名字的孩子。',
        effects: { social: 5, happy: 3, health: -1, skill: -1 }, money: 0, flagsAdd: ['volunteer', 'kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_119', ageMin: 36, ageMax: 50,
    title: '公司要裁員',
    text: '產業改變，公司要關掉你的部門。主管說：「很抱歉，這不是你的表現問題。」',
    conditions: { flagsNone: ['job_public', 'job_teacher', 'job_farmer', 'job_shop', 'job_musician', 'job_electrician', 'job_nurse', 'job_coach', 'job_retired'] },
    weight: 14, once: true,
    choices: [
      {
        text: '接受資遣，參加職業訓練',
        result: '你領了資遣費和失業給付，重新當學生，在班上年紀最大。',
        effects: { skill: 6, happy: -3, finance: 2 }, money: 10, flagsAdd: ['layoff', 'comeback', 'job_office'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '用 AI 和新工具轉職',
        requires: { flagsAll: ['ai_skill'], stats: { literacy: { min: 40 } } }, lockedText: '需要會用新工具，而且識讀力 40 以上',
        result: '以前花時間學的東西，現在幫你打開了一扇門。你很快找到新工作，要適應新的團隊。',
        effects: { skill: 3, finance: 2, social: -2 }, money: 8, flagsAdd: ['layoff', 'comeback'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先休息，陪陪家人',
        result: '你把鬧鐘關掉，好好吃了幾天早餐，也開始重新找工作。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '三個月後，你找到一份比較輕鬆的工作，薪水也少一些。', effects: { happy: 3, social: 3, health: 3 }, money: 2, flagsAdd: ['layoff', 'job_service'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['good_friend'] }, chance: 15 }] },
          { chance: 40, result: '找工作比想像中久，存款少了一大塊。朋友一直陪你改履歷。', effects: { happy: -5, social: 2, finance: 3 }, money: -15, flagsAdd: ['layoff', 'job_service'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['good_friend'] }, chance: -15 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_120', ageMin: 36, ageMax: 52,
    title: '多出來的一筆錢',
    text: '年終獎金入帳，家裡有好多想做的事。',
    conditions: { flagsNone: ['credit_debt'], money: { min: 30 } },
    weight: 10, once: true,
    choices: [
      {
        text: '存進緊急預備金',
        result: '你存滿六個月的生活費。看起來什麼都沒買，其實買到了安心。',
        effects: { finance: 5, happy: -1 }, money: 3, flagsAdd: ['safety_fund'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '全家去旅行',
        result: '機票不便宜。多年後，大家還在聊那碗難吃的麵和漂亮的星空。',
        effects: { social: 5, happy: 5, finance: -1 }, money: -8, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '投資自己，去上課',
        result: '你學了一直想學的東西，花了錢，也花了二十個週末。',
        effects: { skill: 6, health: -2 }, money: -3, flagsAdd: ['self_study'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_121', ageMin: 36, ageMax: 55,
    title: '社區的求助貼文',
    text: '社區裡有位獨居長輩需要人送晚餐，徵求每週一次的志工。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '報名，每週三送餐',
        result: '長輩總是多準備一顆橘子給你。你的週三晚上從此有了固定行程。',
        effects: { social: 5, happy: 3, health: -1, skill: -1 }, money: 0, flagsAdd: ['volunteer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '捐款支持',
        result: '你沒有時間，但這筆錢讓二十個人吃到熱飯。',
        effects: { social: 2, happy: 2, finance: 1, health: -1 }, money: -1, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '轉貼出去，讓更多人看到',
        result: '三個鄰居因此報名。小小的動作，也能傳得很遠。',
        effects: { social: 2, skill: 1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_122', ageMin: 36, ageMax: 55,
    title: '家裡和工作撞期',
    text: '今天是家人的重要日子，客戶卻臨時要開會。',
    conditions: {},
    weight: 10, once: false,
    choices: [
      {
        text: '請同事代打，先回家',
        result: '蠟燭吹熄的那一刻你在場。案子的功勞分給了同事。',
        effects: { social: 5, happy: 3, skill: -2 }, money: 0, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '開完會再趕回去',
        result: '你談成了案子。到家時蛋糕還留了一塊，人已經睡了。',
        effects: { finance: 1, skill: 3, social: -4 }, money: 4, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '視訊一起唱生日歌',
        result: '兩邊都沒有完全顧到，但你們都笑了。',
        effects: { social: 2, happy: 1, health: -2, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_123', ageMin: 36, ageMax: 55,
    title: '你的店紅了',
    text: '有人寫了一篇文章介紹你的店，門口開始排隊。',
    conditions: { flagsAll: ['job_shop'], stats: { skill: { min: 50 } } },
    weight: 10, once: true,
    choices: [
      {
        text: '開第二家分店',
        result: '你找好店面，又請了四位新夥伴。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '兩家店都站穩了腳步。你把很多事交給夥伴，學會相信別人。', effects: { finance: 4, social: 2, health: -5 }, money: 60, flagsAdd: ['founder_win'], flagsRemove: [], adjust: [{ conditions: { stats: { finance: { min: 60 } } }, chance: 15 }] },
          { chance: 40, result: '人手不夠、品質下降，半年後收掉了分店。你保住了第一家店，也學會慢慢來。', effects: { finance: 6, happy: -4, health: -4 }, money: -40, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { finance: { min: 60 } } }, chance: -15 }] }
        ],
        delayedEffects: []
      },
      {
        text: '維持一家店，做好品質',
        result: '你每天還是認得每位熟客，錯過了擴大的機會，但收入穩定，也準時打烊。',
        effects: { happy: 4, social: 3, finance: 1, skill: -1 }, money: 12, flagsAdd: ['founder_win'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '教別人你的方法',
        result: '你開了課，三個學生後來也開了自己的店。',
        effects: { social: 5, skill: 2, health: -2 }, money: 8, flagsAdd: ['mentor', 'founder_win'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_124', ageMin: 36, ageMax: 55,
    title: '成為別人的師傅',
    text: '新人問你：「你怎麼一看就知道問題在哪？」',
    conditions: { flagsAny: ['expert_path', 'cert', 'edu_master'] },
    weight: 10, once: true,
    choices: [
      {
        text: '把經驗整理成課程',
        result: '你犧牲了很多晚上。後來整個部門都在用你的筆記。',
        effects: { skill: 4, social: 4, health: -3 }, money: 4, flagsAdd: ['mentor', 'expert_path'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '一對一慢慢帶',
        result: '你做事的速度變慢了，但看著他獨當一面時，你比誰都高興。',
        effects: { social: 5, happy: 3, skill: -1 }, money: 0, flagsAdd: ['mentor'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '專心把自己的技術做到頂尖',
        result: '你得到業界的肯定，也常常一個人留到最後。',
        effects: { skill: 6, health: -2, social: -3 }, money: 8, flagsAdd: ['expert_path'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_125', ageMin: 36, ageMax: 55,
    title: '舊傷又痛了',
    text: '年輕時受傷的地方，變天時總是隱隱作痛。',
    conditions: { flagsAll: ['injury'] },
    weight: 10, once: true,
    choices: [
      {
        text: '做復健，學正確的運動',
        result: '每週兩次，三個月後好多了。你變成朋友圈裡的伸展小老師。',
        effects: { health: 6, skill: 1, happy: -1 }, money: -2, healthCap: 8, insurable: true, flagsAdd: ['regular_check'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '貼藥布，忍一忍',
        result: '工作沒停，痛也沒停。',
        effects: { health: -4, skill: 1, happy: -2 }, money: 0, healthCap: -3, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_126', ageMin: 36, ageMax: 55,
    title: '當了媽媽爸爸之後的朋友',
    text: '身邊的朋友都在聊孩子，你們的假日過得很不一樣。',
    conditions: { flagsAll: ['partner'], flagsNone: ['child'] },
    weight: 10, once: true,
    choices: [
      {
        text: '約朋友帶孩子來家裡玩',
        result: '客廳被餅乾屑攻占，你們笑了一整天，也掃了一整晚。',
        effects: { social: 5, happy: 3, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '兩個人去學潛水',
        result: '你們在水裡用手勢吵架，上岸後笑到不行。',
        effects: { happy: 5, health: 3, social: -1 }, money: -4, flagsAdd: ['explorer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_127', ageMin: 36, ageMax: 50,
    title: '想讓世界好一點',
    text: '你幫助過的團體想請你加入，成為正式的工作人員。薪水比較少。',
    conditions: { flagsAny: ['volunteer', 'kind_heart'] },
    weight: 10, once: true,
    choices: [
      {
        text: '換工作，投入公益',
        result: '薪水少了，你每天都知道自己為什麼起床。',
        effects: { happy: 6, social: 5, finance: -1, health: -2 }, money: -3, flagsAdd: ['job_social', 'volunteer', 'helper_path'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '下班後當固定志工',
        result: '你的行程很滿，兩邊的生活都很充實。',
        effects: { social: 5, happy: 3, health: -4 }, money: 0, flagsAdd: ['volunteer', 'helper_path'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '每月固定捐款',
        result: '金額不大，十年下來也幫助了很多人。',
        effects: { social: 2, happy: 2, finance: 1 }, money: -6, flagsAdd: ['giver'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_128', ageMin: 36, ageMax: 55,
    title: '手機上的健康食品廣告',
    text: '廣告說：「吃了百病消除，今天買三送一！」一組要一萬元。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '先問醫生或藥師',
        result: '藥師說它不能治病，還可能和藥物互相影響。你花了一點時間，省下一大筆錢。',
        effects: { skill: 3, finance: 4, health: 1, happy: -1, literacy: 3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '買來試試',
        result: '味道像果汁，效果也像果汁。治病還是要找醫生。',
        effects: { finance: 3, happy: -2, health: -1, literacy: 2 }, money: -1, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把錢拿去買運動鞋',
        result: '你穿著它走了一整年，鞋底都磨平了，追劇的時間少很多。',
        effects: { health: 5, finance: 1, happy: -1 }, money: -0.4, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_129', ageMin: 36, ageMax: 55,
    title: '久違的一個人',
    text: '家人都出門了，你突然有一整天屬於自己的時間。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '睡到自然醒，什麼都不做',
        result: '你盯著天花板發呆，肩膀慢慢放鬆。待辦清單明天再說。',
        effects: { health: 4, happy: 4, skill: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '去上一堂一直想上的課',
        result: '你學做陶碗，它歪歪的，卻是你最喜歡的碗。',
        effects: { happy: 4, skill: 3, health: -1 }, money: -0.3, flagsAdd: ['side_hobby'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '約老朋友喝咖啡',
        result: '兩個小時變成五個小時，回家時手機沒電，聲音也啞了。',
        effects: { social: 5, happy: 3, health: -1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_130', ageMin: 38, ageMax: 38, milestone: 'home',
    title: '房子是租還是買',
    text: '你看了好多房子。買房要先付頭期款，其他的跟銀行借，要還很多年。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '付 150 萬元頭期款，貸款買小宅',
        requires: { money: { min: 150 }, flagsNone: ['credit_bad'] }, lockedText: '需要現金加存款 150 萬元以上（扣掉負債），而且信用良好',
        result: '你有自己的家了！也背了三十年的房貸，每個月都要準時還。',
        effects: { happy: 4, finance: 3, health: -1 }, money: -150, house: 650, loan: { name: '房屋貸款', amount: 500, rate: 2.3, years: 30 }, flagsAdd: ['home_own'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '付 70 萬元頭期款，貸款買郊區老房子',
        requires: { money: { min: 70 }, flagsNone: ['credit_bad'] }, lockedText: '需要現金加存款 70 萬元以上（扣掉負債），而且信用良好',
        result: '牆壁要自己刷，通勤變久。利息加起來是一筆不小的錢，但它是你的。',
        effects: { happy: 3, finance: 3, health: -3 }, money: -70, house: 450, loan: { name: '房屋貸款', amount: 380, rate: 2.4, years: 30 }, flagsAdd: ['home_own'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '繼續租，保留彈性',
        result: '你可以換城市、換工作，不用擔心房貸，只是房東有時會漲房租。',
        effects: { finance: 2, happy: 1, health: 1, social: -1 }, money: 0, flagsAdd: ['home_rent'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和長輩同住，互相照顧',
        result: '省下很多錢，也多了很多意見要溝通。',
        effects: { social: 4, finance: 3, happy: -2 }, money: 0, flagsAdd: ['home_parents', 'parents_close'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_131', ageMin: 38, ageMax: 52,
    title: '升遷的機會',
    text: '大家想請你負責帶領一個團隊。收入會增加，下班時間也會延後。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '接下主管的工作',
        result: '你開始為十個人的工作負責，學會了很多，也常常把煩惱帶回家。',
        effects: { skill: 4, finance: 2, health: -4, social: -1 }, money: 15, flagsAdd: ['leader', 'busy_boss'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '謝謝，但想維持現在的生活',
        result: '你把機會讓給同事，自己準時去接家人、去練琴。薪水維持原樣。',
        effects: { happy: 4, health: 2, social: 2, finance: -1 }, money: 0, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '接下來，但先談好界線',
        result: '你們約好週末不傳訊息。獎金少一點，你也守住了一些時間。',
        effects: { skill: 3, social: 1, health: -2 }, money: 8, flagsAdd: ['leader', 'boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_132', ageMin: 38, ageMax: 55,
    title: '爸媽老了',
    text: '媽媽在電話裡重複說了三次同樣的事。你發現他們走路變慢了。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '每個週末回去陪伴',
        result: '你的休假變少了，卻聽到好多以前不知道的故事。',
        effects: { social: 6, happy: 1, health: -3 }, money: 0, flagsAdd: ['care_parents', 'parents_close'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '申請長照 2.0，找專業幫忙',
        result: '打 1966 就有人來評估。每個月要付一部分費用，全家都能喘口氣。',
        effects: { skill: 2, finance: 2, social: 2, health: 1 }, money: -5, flagsAdd: ['care_parents'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和兄弟姐妹開會分工',
        result: '會議中有人哭、有人不高興，最後排出一張輪值表。',
        effects: { social: 3, skill: 2, happy: -2, health: -1 }, money: -3, flagsAdd: ['care_parents'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_133', ageMin: 38, ageMax: 55,
    title: '醫生的紅字',
    text: '檢查報告出現紅字，醫生說：「這是年輕時的習慣慢慢累積的。」',
    conditions: { flagsAny: ['smoked', 'late_sleep', 'screen_heavy', 'study_hard'] },
    weight: 10, once: true,
    choices: [
      {
        text: '認真改變作息',
        result: '你每天十一點前關燈，少看了很多影集。半年後，數字慢慢變好。',
        effects: { health: 6, happy: -2, skill: 1 }, money: 0, flagsAdd: ['regular_check', 'comeback'], flagsRemove: ['late_sleep', 'screen_heavy', 'addict_phone'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '一次改一點點',
        result: '先從晚餐少喝含糖飲料開始。進步很慢，但沒有放棄。',
        effects: { health: 3, happy: -1 }, money: 0, flagsAdd: ['regular_check'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '吃藥就好',
        result: '生活照舊，藥盒跟著你去上班。',
        effects: { health: -2, happy: 2 }, money: 0, flagsAdd: ['chronic'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_134', ageMin: 38, ageMax: 55,
    title: '學新的還是用舊的',
    text: '公司和生活裡的東西都數位化了，連繳費都要用新的系統。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '報名課程，從頭學',
        result: '同學都比你年輕，你問了最多問題，也進步最多。',
        effects: { skill: 6, happy: -1, health: -1, literacy: 3 }, money: 0, flagsAdd: ['ai_skill', 'late_learn'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請年輕同事教你',
        result: '他教你工具，你教他怎麼和客戶說話。',
        effects: { social: 4, skill: 3, health: -1, literacy: 1 }, money: 0, flagsAdd: ['ai_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '繼續用熟悉的方法',
        result: '少了學習的壓力，做事慢了一些，有時得請人幫忙。',
        effects: { happy: 2, health: 1, skill: -3, literacy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_135', ageMin: 38, ageMax: 55,
    title: '三十年的同學會',
    text: '有人當老闆，有人剛失業，有人帶著孫子。大家圍著一張大圓桌。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '主動聊起近況與煩惱',
        result: '說出來才發現，每個人都有辛苦的地方。你們成立了一個互助群組，每天訊息響不停。',
        effects: { social: 6, happy: 2, health: -1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '安靜聽大家說故事',
        result: '你帶著好多人的人生回家，那晚想了很久。',
        effects: { social: 2, skill: 2, happy: 1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '太忙了，沒有去',
        result: '你把工作做完了，看照片時發現有人的位置空著。',
        effects: { skill: 2, finance: 1, social: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_136', ageMin: 38, ageMax: 54,
    title: '重新拿起來的東西',
    text: '整理櫃子時，你翻出小時候最喜歡的工具。它還能用。',
    conditions: { flagsAny: ['art_practice', 'side_hobby', 'art_show', 'maker_skill'] },
    weight: 10, once: true,
    choices: [
      {
        text: '每週留一晚給自己',
        result: '家事晚一點做，碗還在水槽裡，但你又找到了那種忘記時間的感覺。',
        effects: { happy: 6, skill: 2, social: -1 }, money: 0, flagsAdd: ['side_hobby', 'art_practice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '教家人或鄰居的孩子',
        result: '你示範得手忙腳亂，孩子看得好認真。',
        effects: { social: 4, happy: 3, health: -1 }, money: 0, flagsAdd: ['mentor'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '收好，等退休再說',
        result: '你把它放在最上層，寫了一張紙條給未來的自己。',
        effects: { skill: 1, finance: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 22, title: '給未來的自己', text: '你打開那張舊紙條，把小時候的興趣重新拿了出來。', effects: { happy: 6 }, money: 0, flagsAdd: ['side_hobby', 'late_learn'], flagsRemove: [] }
        ]
      }
    ]
  },
  {
    id: 'event_137', ageMin: 38, ageMax: 62,
    title: '身體亮起紅燈',
    text: '你常常覺得累，醫生說再這樣下去會倒下。',
    conditions: { stats: { health: { max: 32 } } },
    weight: 16, once: true,
    choices: [
      {
        text: '調整工作量，好好休養三個月',
        result: '收入少了一段時間，臉色慢慢紅潤起來。',
        effects: { health: 11, happy: 2, skill: -2 }, money: -8, flagsAdd: ['comeback'], flagsRemove: ['burnout'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '每天做一件對身體好的小事',
        result: '早睡、散步、吃青菜。改變很慢，但方向對了。',
        effects: { health: 7, happy: 1, skill: -1 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '撐到這個案子結束',
        result: '案子完成了，你也住院一個星期。身體不會等人。',
        effects: { health: -5, skill: 3, happy: -3 }, money: -4, insurable: true, flagsAdd: ['major_illness'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_138', ageMin: 39, ageMax: 55,
    title: '一場大病',
    text: '你持續疲倦，檢查後醫生說需要開刀和長期治療。生病不是因為你做錯了什麼。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '安心請假，專心治療',
        result: '你把工作交給同事，住進病房。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 75, result: '治療很順利，頭髮慢慢長回來，你開始珍惜每一個普通的早晨。', effects: { health: -3, happy: 1, social: 3 }, money: -15, flagsAdd: ['major_illness', 'recovered'], flagsRemove: [], insurable: true, adjust: [{ conditions: { flagsAll: ['regular_check'] }, chance: 15 }, { conditions: { flagsAll: ['exercise_habit'] }, chance: 5 }], healthCap: -6 },
          { chance: 25, result: '治療比預期久，你瘦了很多，身邊的人輪流陪著你。', effects: { health: -9, happy: -3, social: 4 }, money: -28, flagsAdd: ['major_illness', 'recovered'], flagsRemove: [], insurable: true, adjust: [{ conditions: { flagsAll: ['regular_check'] }, chance: -15 }], healthCap: -12 }
        ],
        delayedEffects: []
      },
      {
        text: '邊工作邊治療',
        result: '收入沒有斷，你常常在回診的路上回訊息。身體恢復得比較慢。',
        effects: { health: -9, skill: 1, happy: -4 }, money: -10, healthCap: -12, insurable: true, flagsAdd: ['major_illness'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_139', ageMin: 40, ageMax: 55,
    title: '全身健康檢查',
    text: '四十歲以後有免費的成人健檢。你一直拖著，因為有點怕結果。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '現在就去預約',
        result: '醫生發現血壓有一點高，還來得及用運動和飲食調整。早知道雖然有點緊張，卻能早點處理。',
        effects: { health: 5, happy: -2, skill: 1 }, money: 0, flagsAdd: ['regular_check'], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 15, title: '早發現早治療', text: '定期檢查讓小毛病沒有變成大問題。', effects: { health: 4 }, money: 0, flagsAdd: [], flagsRemove: [], conditions: { flagsAll: ['regular_check'] } }
        ]
      },
      {
        text: '等不忙再說',
        result: '你完成了重要的工作。只是「不忙」的日子一直沒有來。',
        effects: { skill: 2, health: -3, happy: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 10, title: '拖太久了', text: '一直沒檢查的小毛病變嚴重，得花更多時間和錢治療。', effects: { health: -6, happy: -3 }, money: -8, flagsAdd: ['chronic'], flagsRemove: [], insurable: true, conditions: { flagsNone: ['regular_check'] } }
        ]
      },
      {
        text: '先從每天走路開始',
        result: '你每天提早一站下車。沒有檢查，但身體輕了一點。',
        effects: { health: 3, happy: 1, skill: -1 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_140', ageMin: 40, ageMax: 55,
    title: '膝蓋在抗議',
    text: '爬三層樓你就喘了，體重也比十年前多了十公斤。',
    conditions: { flagsNone: ['exercise_habit'] },
    weight: 10, once: true,
    choices: [
      {
        text: '開始每天快走三十分鐘',
        result: '第一週全身痠痛，第八週，你爬樓梯時還能說笑話。',
        effects: { health: 6, happy: 1, skill: -2 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請教營養師，調整飲食',
        result: '炸雞變成一個月一次。你有點想念它，但身體輕盈多了。',
        effects: { health: 5, happy: -2, finance: 1 }, money: -1, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '工作太忙，先這樣',
        result: '你趕上了工作進度，褲子又買大了一號。',
        effects: { skill: 2, finance: 1, health: -5 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 8, title: '身體的帳單', text: '長期少運動，醫生說你有了慢性病，要開始按時吃藥。', effects: { health: -5, happy: -2 }, money: -3, flagsAdd: ['chronic'], flagsRemove: [], insurable: true, conditions: { flagsNone: ['exercise_habit'] } }
        ]
      }
    ]
  },
  {
    id: 'event_141', ageMin: 40, ageMax: 55,
    title: '孩子的補習表',
    text: '孩子說：「別人都補五科，我可不可以只補一科，然後去學跳舞？」',
    conditions: { flagsAll: ['child'] },
    weight: 10, once: true,
    choices: [
      {
        text: '答應，一起排時間表',
        result: '孩子的成績普通，跳舞時眼睛發光。你們約好功課要先寫完。',
        effects: { social: 5, happy: 3, skill: -1 }, money: -3, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '希望他先把功課顧好',
        result: '成績進步了，晚餐時他的話變少了。你也開始想，自己當年希望聽到什麼。',
        effects: { skill: 2, social: -3, finance: -1 }, money: -8, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '帶他去看不同的職業',
        result: '你們拜訪了木工坊、醫院和動物園。你請了幾天假，他問了一百個問題。',
        effects: { social: 4, skill: 3, health: -1 }, money: -3, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_142', ageMin: 40, ageMax: 55,
    title: '孩子說被騙了',
    text: '孩子低著頭說，他在網路上買遊戲點數被騙了三千元，不敢告訴你。',
    conditions: { flagsAll: ['child'], flagsAny: ['scam_aware', 'scam_victim'] },
    weight: 10, once: true,
    choices: [
      {
        text: '先抱抱他，再說你自己的故事',
        result: '你說起當年的經驗，他終於哭出來。你們一起打了 165。',
        effects: { social: 6, happy: 1, finance: 3, health: -1, literacy: 1 }, money: 0, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '一起整理證據去報案',
        result: '花了整個下午，錢不一定拿得回來，但孩子學會了怎麼處理。',
        effects: { skill: 3, finance: 3, social: 2, happy: -2, literacy: 3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_143', ageMin: 40, ageMax: 55,
    title: '小店遇到難關',
    text: '對面開了連鎖店，你的客人少了三成。',
    conditions: { flagsAll: ['job_shop'] },
    weight: 10, once: true,
    choices: [
      {
        text: '推出自己的特色，開網路訂購',
        result: '你三個月幾乎沒休息。客人說：「還是你們的味道最好。」',
        effects: { skill: 4, finance: 4, health: -5 }, money: 20, flagsAdd: ['founder_win'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '縮小店面，控制成本',
        result: '店變小了，壓力也變小了。你又開始有時間和熟客聊天。',
        effects: { finance: 4, happy: 3, social: 2 }, money: -3, flagsAdd: ['founder_win'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '收起來，去找新工作',
        result: '關燈那天你哭了一下。這些年學會的東西，都裝在你的背包裡。',
        effects: { happy: -4, finance: 4, health: 3 }, money: -8, flagsAdd: ['job_office', 'comeback', 'startup_end'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_144', ageMin: 40, ageMax: 55,
    title: '詐騙電話打來了',
    text: '「您的孩子發生事故，請馬上匯款！」聲音聽起來好急。',
    conditions: { flagsAll: ['scam_aware'] },
    weight: 10, once: true,
    choices: [
      {
        text: '掛掉，直接打給家人確認',
        result: '家人正在吃麵。以前學到的警覺幫了大忙，你手心都是汗。',
        effects: { finance: 3, social: 1, happy: -1, health: -1, literacy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '打 165，並教鄰居怎麼分辨',
        result: '你在社區辦了一場小講座，好幾位長輩抄了筆記。',
        effects: { social: 5, finance: 3, health: -1, literacy: 3 }, money: 0, flagsAdd: ['volunteer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_145', ageMin: 40, ageMax: 60,
    title: '詐騙電話打來了！',
    text: '「您的帳戶有問題，請照指示操作！」你從來沒有遇過這種事，聲音聽起來好急。',
    conditions: { flagsNone: ['scam_aware'] },
    weight: 10, once: true,
    choices: [
      {
        text: '先掛掉，查官方電話再問',
        result: '銀行說沒有這回事。你坐在椅子上，喝了好大一杯水。',
        effects: { finance: 5, happy: -2, skill: 1, literacy: 4 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '照著對方說的操作',
        result: '你急急忙忙走到銀行。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '櫃員發現不對，把你攔了下來。還好有人多問一句。', effects: { finance: 6, happy: -4 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 45 } } }, chance: 30 }] },
          { chance: 50, result: '二十萬元被轉走了。你很自責，但該被責怪的是騙人的人。報案和找家人談很重要。', effects: { finance: 6, happy: -8 }, money: -20, flagsAdd: ['scam_aware', 'scam_victim'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 45 } } }, chance: -30 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_146', ageMin: 56, ageMax: 68,
    title: '存摺旁的計算機',
    text: '你和家人算了一下退休後的生活：每個月要花多少？錢夠用多久？',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '延長工作幾年，多存一點',
        result: '你又多了幾年收入，旅行計畫先往後延。',
        effects: { finance: 4, health: -2, happy: -2 }, money: 12, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '減少不必要的開支',
        result: '你退掉用不到的東西，生活變簡單，錢也變耐用。',
        effects: { finance: 5, happy: -1 }, money: 4, flagsAdd: ['simple_life'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和理財顧問討論分散風險',
        result: '顧問說：錢不要全放在同一個地方。你把一部分改成比較穩定的定存。',
        effects: { finance: 5, skill: 2, health: -1 }, money: -0.5, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_147', ageMin: 56, ageMax: 70,
    title: '身體的小警報',
    text: '早上起床時手指僵硬，樓梯也變長了。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '學太極或游泳',
        result: '你是班上的新手，常常左右不分，但三個月後走路更穩了。',
        effects: { health: 5, social: 3, happy: 1, finance: -1 }, money: -0.5, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '每三個月固定回診',
        result: '等待看診有點無聊，不過醫生很快幫你調整了藥。',
        effects: { health: 4, happy: -1, finance: 1 }, money: 0, flagsAdd: ['regular_check'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '在家好好休息',
        result: '休息很舒服，但坐久了，關節反而更硬。',
        effects: { happy: 3, health: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_148', ageMin: 56, ageMax: 70,
    title: '志工隊招人',
    text: '醫院、圖書館和淨灘隊都在找志工。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '去醫院當引導志工',
        result: '你一天走了一萬步，最常說的話是：「不用擔心，我帶您去。」',
        effects: { social: 5, health: 1, happy: 2, skill: -1 }, money: 0, flagsAdd: ['volunteer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '參加淨灘',
        result: '你彎腰撿了三個小時，腰很痠，海邊的小螃蟹回來了。',
        effects: { health: -1, social: 3, happy: 4 }, money: 0, flagsAdd: ['volunteer', 'nature_love'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先把時間留給家人',
        result: '你把週末排得滿滿的，都是吃飯和聊天。',
        effects: { social: 4, happy: 2, skill: -1 }, money: 0, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_149', ageMin: 56, ageMax: 70,
    title: '社區大學的課表',
    text: '同一個時間有三門課，你只能選一門。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '手機與 AI 應用',
        result: '你把老照片修復得好清楚，還教隔壁阿伯訂車票。眼睛有點累。',
        effects: { skill: 6, social: 2, health: -2, literacy: 4 }, money: 0, flagsAdd: ['ai_skill', 'late_learn'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '水彩與歌唱',
        result: '你的第一幅畫把貓畫成了熊，大家都說好可愛。',
        effects: { happy: 6, social: 2, skill: 1, health: -1 }, money: 0, flagsAdd: ['art_practice', 'late_learn'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不上課，去公園下棋',
        result: '你輸了七盤，交了三個棋友。',
        effects: { social: 4, happy: 3, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_150', ageMin: 56, ageMax: 70,
    title: '借錢的親戚',
    text: '親戚說有個穩賺的生意，想跟你借五十萬元，還要你當保證人。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '拒絕當保證人，但陪他找協助',
        result: '氣氛有點僵。當保證人代表他還不出錢時，要由你來還。你守住了家人的生活。',
        effects: { finance: 5, social: -2, skill: 1, literacy: 2 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '借一小筆，不期待拿回來',
        result: '你借了五萬元，剛好是失去也不影響生活的數字。',
        effects: { social: 3, finance: 2 }, money: -5, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '答應幫忙',
        result: '你在保證書上簽了名。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 40, result: '生意慢慢上軌道，錢還了，他一直記得你的恩情。', effects: { social: 6, happy: 2 }, money: 0, flagsAdd: [], flagsRemove: [] },
          { chance: 60, result: '生意失敗，你替他還了一大筆錢，也難過了很久。', effects: { finance: 6, social: -4, happy: -6 }, money: -40, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_151', ageMin: 56, ageMax: 70,
    title: '跌了一跤',
    text: '浴室地板濕濕的，你滑了一下。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '馬上裝扶手和止滑墊',
        result: '花了一點錢和一個下午，之後每次洗澡都安心多了。',
        effects: { health: 3, finance: 1, happy: -1 }, money: -1, flagsAdd: ['safe_home'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '去醫院檢查骨頭',
        result: '醫生說骨質有點疏鬆，要多曬太陽、多做肌力運動。',
        effects: { health: 4, skill: 1, happy: -2 }, money: -0.3, flagsAdd: ['regular_check'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '揉一揉，沒事',
        result: '瘀青兩個星期才消。你開始走得很小心，也少出門了。',
        effects: { health: -4, social: -1, happy: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_152', ageMin: 56, ageMax: 70,
    title: '還有貸款要還',
    text: '你翻著帳單，有點擔心。年紀大了，錢卻還沒還完。',
    conditions: { money: { max: -0.1 } },
    weight: 10, once: true,
    choices: [
      {
        text: '找社會局和銀行一起協商',
        result: '你帶著緊張走進去，帶著一張清楚的還款表走出來。求助不丟臉。不過，信用紀錄會留下痕跡。',
        effects: { finance: 6, happy: 2, social: 1, health: -1 }, money: 0, relief: 60, flagsAdd: ['asks_help', 'comeback'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請家人一起想辦法',
        result: '說出口很難。家人說：「早點告訴我們就好了。」',
        effects: { social: 4, finance: 3, happy: -1 }, money: 6, flagsAdd: ['comeback'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '兼一點零工',
        result: '你在早市幫忙，賺得不多，也認識了整條街。',
        effects: { social: 3, finance: 2, health: -5 }, money: 8, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_153', ageMin: 56, ageMax: 72,
    title: '孫子來了',
    text: '孩子帶著小寶寶回家，問你能不能白天幫忙帶。',
    conditions: { flagsAll: ['child'] },
    weight: 10, once: true,
    choices: [
      {
        text: '好啊，每天帶',
        result: '你唱起五十年前的兒歌。腰很痠，心很滿。',
        effects: { social: 6, happy: 4, health: -5 }, money: 0, flagsAdd: ['grandchild'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '一週幫忙兩天',
        result: '你保留了自己的課和朋友，見面時大家都很有精神。',
        effects: { social: 4, happy: 3, health: -1 }, money: 0, flagsAdd: ['grandchild'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '說明想有自己的生活',
        result: '孩子有點失望，也理解了。你們約好每週日一起吃飯。',
        effects: { happy: 3, health: 2, social: -1 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_154', ageMin: 56, ageMax: 72,
    title: '小時候的歌',
    text: '社區想辦一場老少音樂畫展，問你願不願意上台。',
    conditions: { flagsAny: ['art_practice', 'art_show', 'talent_art'] },
    weight: 10, once: true,
    choices: [
      {
        text: '答應，邀請老朋友一起',
        result: '你忘了兩句詞，全場幫你唱完。練習時嗓子啞了一個星期。',
        effects: { happy: 7, social: 5, health: -2 }, money: 0, flagsAdd: ['art_show'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '在後台教孩子們',
        result: '你的學生上台前一直抓著你的衣角。',
        effects: { social: 5, skill: 2, happy: 3, health: -2 }, money: 0, flagsAdd: ['mentor'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把作品捐出去展示',
        result: '你坐在角落，聽別人猜這幅畫的意思。',
        effects: { happy: 4, social: 1, skill: 1, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_155', ageMin: 56, ageMax: 72,
    title: '還可以跑多遠',
    text: '清晨的操場上，有人邀你參加長青組路跑。',
    conditions: { flagsAll: ['exercise_habit'] },
    weight: 10, once: true,
    choices: [
      {
        text: '報名五公里',
        result: '你跑了最後一名，全場為你鼓掌。隔天腿痠到下不了床。',
        effects: { health: 4, happy: 5, social: 2, skill: -2 }, money: 0, flagsAdd: ['senior_run'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '帶大家做暖身操',
        result: '後來每天早上都有二十個人等你。你不能再賴床了。',
        effects: { social: 5, health: 3, happy: 2, skill: -1 }, money: 0, flagsAdd: ['volunteer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '維持自己的節奏散步',
        result: '沒有獎牌，但你認識了公園裡的每一棵樹。',
        effects: { health: 3, happy: 3, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_156', ageMin: 56, ageMax: 75,
    title: '再回去當學生',
    text: '以前為了工作沒有念完的書，現在學校有給長者的入學管道。',
    conditions: { flagsAny: ['edu_highschool', 'edu_vocational', 'night_school', 'work_early', 'late_learn'] },
    weight: 10, once: true,
    choices: [
      {
        text: '報名大學，和年輕人同班',
        result: '你坐第一排，作業用放大鏡寫。畢業時，全班站起來為你鼓掌。',
        effects: { skill: 7, happy: 4, health: -3 }, money: -8, flagsAdd: ['late_learn', 'senior_degree'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '去旁聽有興趣的課',
        result: '不用考試，也沒有學位，老師常請你分享人生經驗。',
        effects: { skill: 4, social: 3, happy: 2, health: -1 }, money: 0, flagsAdd: ['late_learn'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把這份心意化成助學金',
        result: '你自己沒去，但有一位學生因此安心念完了書。',
        effects: { social: 5, happy: 2, skill: -1 }, money: -6, flagsAdd: ['giver'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_157', ageMin: 56, ageMax: 75,
    title: '徒弟回來看你',
    text: '門鈴響了，是你二十年前帶過的人，手上提著一盒水果。',
    conditions: { flagsAny: ['mentor', 'leader', 'expert_path', 'job_teacher'] },
    weight: 10, once: true,
    choices: [
      {
        text: '聊一整個下午',
        result: '他說：「你那句話我一直記得。」你其實忘了自己說過什麼。晚餐煮得好晚。',
        effects: { social: 6, happy: 5, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請他帶你看看現在的工作現場',
        result: '機器都變了，但大家做事的認真沒有變。你走得腳好痠。',
        effects: { skill: 5, social: 3, health: -2 }, money: 0, flagsAdd: ['late_learn'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_158', ageMin: 56, ageMax: 74,
    title: '藥盒上的星期一到星期日',
    text: '醫生說，慢性病可以和你和平相處，只要你願意照顧它。',
    conditions: { flagsAny: ['chronic', 'major_illness'] },
    weight: 10, once: true,
    choices: [
      {
        text: '按時吃藥，記錄血壓',
        result: '有點麻煩，但數字乖乖的。你把表格貼在冰箱上。',
        effects: { health: 6, happy: -1, finance: 1 }, money: 0, flagsAdd: ['regular_check'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '參加病友團體',
        result: '大家交換食譜和笑話。原來不只有自己會害怕。',
        effects: { social: 5, health: 3, happy: 2, skill: -1 }, money: 0, flagsAdd: ['regular_check'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '有時忘了，就算了',
        result: '生活很自在，直到某天頭暈得站不起來。',
        effects: { happy: 2, health: -6 }, money: -3, insurable: true, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_159', ageMin: 56, ageMax: 74,
    title: '門口的那片綠',
    text: '社區有一塊空地，長滿了雜草。',
    conditions: { flagsAny: ['nature_love', 'job_farmer', 'green_farm'] },
    weight: 10, once: true,
    choices: [
      {
        text: '召集鄰居種菜',
        result: '有人種蔥，有人種花，有人只負責聊天。你曬得很黑。',
        effects: { social: 6, health: 2, happy: 3, skill: -2 }, money: 0, flagsAdd: ['volunteer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '自己種一小角',
        result: '你種的番茄很小顆，但甜得讓你瞇起眼睛。',
        effects: { happy: 5, health: 3, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請學校來做自然教室',
        result: '孩子們把瓢蟲放在你的手心。你準備教材到很晚。',
        effects: { social: 5, skill: 3, health: -2 }, money: 0, flagsAdd: ['mentor'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_160', ageMin: 56, ageMax: 70,
    title: '鄰居的垃圾戰爭',
    text: '樓上鄰居常常半夜拖椅子，還把垃圾放在樓梯間。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '帶一盒水果去聊聊',
        result: '原來他要照顧生病的家人。你們約好了時間，也多了一個朋友。',
        effects: { social: 5, happy: 1, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請管委會出面',
        result: '事情照規定解決了，你們見面時有一點尷尬。',
        effects: { skill: 1, health: 2, social: -2, happy: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '學會睡前聽音樂',
        result: '你的心情比較平靜，問題還在那裡。',
        effects: { happy: 2, health: -1, social: -1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_161', ageMin: 56, ageMax: 70,
    title: '衣櫃裡的西裝',
    text: '你想把用不到的東西賣掉，也想學怎麼在網路上開賣場。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '學拍照、寫介紹',
        result: '第一件衣服賣了兩百元，包裝花了你一小時。',
        effects: { skill: 5, finance: 2, health: -1 }, money: 1, flagsAdd: ['late_learn'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '全部捐給公益商店',
        result: '店員說有個年輕人穿著它去面試。你搬了三趟，手很痠。',
        effects: { social: 4, happy: 3, health: -1 }, money: 0, flagsAdd: ['giver'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '改成孫輩的書包和抱枕',
        result: '你戴著老花眼鏡縫了一個月，每一針都歪歪的。',
        effects: { happy: 5, skill: 2, health: -2 }, money: 0, flagsAdd: ['maker_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_162', ageMin: 56, ageMax: 70,
    title: '一個人的火車票',
    text: '你發現自己從來沒有一個人旅行過。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '買一張環島車票',
        result: '你錯過一班車，因此看到了最漂亮的夕陽。',
        effects: { happy: 6, skill: 2, social: -1 }, money: -2, flagsAdd: ['explorer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '約家人一起去',
        result: '大家為了去哪裡吵了一下，最後每個人都有喜歡的一站。',
        effects: { social: 5, happy: 3, health: -1 }, money: -4, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '在家看旅行節目',
        result: '舒舒服服，花費是零，你把想去的地方抄在本子裡。',
        effects: { happy: 2, finance: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_163', ageMin: 57, ageMax: 70,
    title: '老朋友搬家了',
    text: '認識四十年的朋友要搬去跟孩子住，以後不能常常見面。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '約好每週視訊',
        result: '你們常常忘記關靜音，但沒有一次缺席。',
        effects: { social: 4, happy: 2, skill: 1, health: -1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '一起去一趟小旅行',
        result: '兩個人走得很慢，拍了好多照片，花掉一筆錢也很值得。',
        effects: { social: 5, happy: 4, health: -2 }, money: -3, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把時間拿來認識新朋友',
        result: '剛開始有點不習慣。三個月後，早餐店多了一張屬於你們的桌子。',
        effects: { social: 3, happy: -1, skill: 1, health: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_164', ageMin: 57, ageMax: 70,
    title: '學會放慢的旅行',
    text: '以前一點一點存下來的錢，讓你有了選擇。',
    conditions: { flagsAny: ['safety_fund', 'invest_index', 'saving_habit'], money: { min: 80 } },
    weight: 10, once: true,
    choices: [
      {
        text: '去一直想去的地方',
        result: '你在火車上睡著又醒來，窗外都是海。花費不少，但沒有動到生活費。',
        effects: { happy: 7, social: 2, health: -1 }, money: -15, flagsAdd: ['explorer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '設一個小小的獎學金',
        result: '第一位得獎的學生寫信給你，字跡很用力。',
        effects: { social: 6, happy: 4, finance: -1 }, money: -20, flagsAdd: ['kind_heart', 'giver'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '繼續留著，以備不時之需',
        result: '你睡得很安穩，也提醒自己：錢也是可以拿來創造回憶的。',
        effects: { finance: 4, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_165', ageMin: 57, ageMax: 70,
    title: '預先寫好的卡片',
    text: '醫院辦了講座，說明如何先寫下自己希望的醫療方式，讓家人以後不用猜。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '和家人一起討論',
        result: '這個話題不容易，說完以後大家都抱了抱你。',
        effects: { social: 5, skill: 2, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先帶資料回家慢慢看',
        result: '你讀了三遍，圈出想問醫生的問題。',
        effects: { skill: 4, happy: -1, health: 1, literacy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '現在還不想談',
        result: '你去公園走了一圈。還不想談也沒關係，準備好再說。',
        effects: { happy: 2, health: 1, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_166', ageMin: 58, ageMax: 70,
    title: '整理舊照片',
    text: '你翻出一大箱照片，從小時候一直到現在。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '寫成自己的人生故事',
        result: '你寫了三個月，肩膀好痠，把難過的事也寫進去了。',
        effects: { skill: 4, happy: 4, health: -2 }, money: 0, flagsAdd: ['life_story'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和家人朋友一起看',
        result: '大家搶著說：「不是這樣啦！」同一天，每個人記得的都不一樣。',
        effects: { social: 6, happy: 3, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '丟掉大部分，輕鬆生活',
        result: '房間變大了。你留下十張，每一張都說得出故事。',
        effects: { finance: 2, health: 2, happy: -1 }, money: 0, flagsAdd: ['simple_life'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_167', ageMin: 60, ageMax: 74,
    title: '退休金和投資市場',
    text: '新聞說股市大跌，你的投資少了一截。這種事每隔幾年就會發生。',
    conditions: { flagsAll: ['invest_index'] },
    weight: 10, once: true,
    choices: [
      {
        text: '不急著賣，用存款過生活',
        result: '你早就把生活費分開放。兩年後，數字慢慢回來了。那段時間還是會擔心。',
        effects: { finance: 4, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '賣掉一半，換成存款',
        result: '你睡得比較好，也少賺了後來回升的部分。',
        effects: { finance: 2, happy: 1 }, money: 0, transfer: { from: 'invest', to: 'save', percent: 50 }, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '全部賣掉',
        result: '虧損變成了真的，不過你不用再看新聞了。',
        effects: { finance: 1, happy: 2 }, money: 0, transfer: { from: 'invest', to: 'save', percent: 100 }, flagsAdd: [], flagsRemove: ['invest_index'],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_168', ageMin: 65, ageMax: 65, milestone: 'retire',
    title: '最後一天上班',
    text: '你六十五歲了，到了法定退休年齡，可以開始領退休金。接下來的日子要怎麼過？',
    conditions: { flagsNone: ['stay_home'] },
    weight: 10, once: true,
    choices: [
      {
        text: '正式退休，時間還給自己',
        result: '第一個星期一，你六點就醒了，然後笑著繼續睡。退休金比薪水少，要按月規劃。',
        effects: { happy: 5, health: 3, skill: -2 }, money: 0, flagsAdd: ['job_retired'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '改做半天的工作',
        result: '薪水變少，也開始領退休金。你還是有同事可以聊天，也有一半的下午看夕陽。',
        effects: { social: 3, finance: 2, health: -1 }, money: 0, flagsAdd: ['job_parttime'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和公司談好，繼續工作',
        result: '你和公司一起決定再做幾年。晚一點請領，退休金會多一些，體力要小心分配。',
        effects: { skill: 3, finance: 3, health: -4 }, money: 0, flagsAdd: ['still_work'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_169', ageMin: 66, ageMax: 78,
    title: '獨自生活的練習',
    text: '你習慣了自己的節奏，也開始想：需要人幫忙時怎麼辦？',
    conditions: { flagsAny: ['single_happy', 'no_kid'] },
    weight: 10, once: true,
    choices: [
      {
        text: '和老朋友約定互相照應',
        result: '你們有彼此的鑰匙，每天早上傳一個貼圖報平安。',
        effects: { social: 6, happy: 3, skill: -1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '搬進有共餐的青銀共居',
        result: '你和年輕室友一起煮飯，偶爾嫌對方音樂太大聲。',
        effects: { social: 5, happy: 3, health: 1 }, money: -6, flagsAdd: ['cohousing'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '維持現狀，裝緊急通報器',
        result: '你保有完整的自由，按鈕就在床邊。',
        effects: { health: 3, happy: 2, social: -2 }, money: -1, flagsAdd: ['safe_home'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_170', ageMin: 71, ageMax: 82,
    title: '早晨的公園',
    text: '公園裡有人跳舞、有人練功、有人泡茶聊天。',
    conditions: {},
    weight: 10, once: false,
    choices: [
      {
        text: '跟著音樂跳舞',
        result: '你總是慢半拍，沒有人在意。流了一身汗。',
        effects: { health: 4, happy: 4, social: 2, skill: -2 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '坐下來泡茶',
        result: '你聽了三個版本的同一個故事，每一個都很好笑。',
        effects: { social: 5, happy: 3, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '一個人散步拍照',
        result: '你拍到一隻藍色的鳥，把照片印出來貼在門上。',
        effects: { happy: 3, health: 3, skill: 1, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_171', ageMin: 71, ageMax: 83,
    title: '孫輩的數位課',
    text: '年輕人說：「我教你用語音聊天，以後不用打字！」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '認真學，做筆記',
        result: '你把步驟寫成十二張小卡。後來你變成群組裡最會用貼圖的人。',
        effects: { skill: 5, social: 3, health: -1, literacy: 3 }, money: 0, flagsAdd: ['late_learn', 'ai_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '學最需要的兩個功能',
        result: '打電話和看照片，這樣就夠了。',
        effects: { social: 3, happy: 2, skill: 1, finance: -1, literacy: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '你教我科技，我教你包粽子',
        result: '廚房裡都是糯米，你們的手機也都黏黏的。',
        effects: { social: 6, happy: 3, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_172', ageMin: 71, ageMax: 84,
    title: '家裡的大掃除',
    text: '家裡東西好多，走道有點窄。家人擔心你會絆倒。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '一起整理，留下喜歡的',
        result: '丟掉一些舊回憶有點難，走路卻安全多了。',
        effects: { health: 4, social: 2, happy: -2 }, money: 0, flagsAdd: ['safe_home'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把東西送給需要的人',
        result: '舊收音機到了二手店，聽說被一位年輕樂手買走了。',
        effects: { social: 4, happy: 2, health: -1, skill: -1 }, money: 0, flagsAdd: ['simple_life'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '保持原樣，我記得每樣東西在哪',
        result: '你被熟悉的東西圍繞，心裡很安定。只是晚上要更小心走路。',
        effects: { happy: 4, health: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_173', ageMin: 71, ageMax: 84,
    title: '一筆意外的邀請',
    text: '有人打電話來說你中了大獎，要先付手續費。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '掛掉電話，告訴鄰居',
        result: '你在公布欄貼了一張大大的提醒。真的中獎，不會先要你付錢。',
        effects: { finance: 4, social: 3, happy: -1, literacy: 2 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請家人幫忙確認',
        result: '家人花了十分鐘查證，果然是騙人的。多問一個人，就多一層保護。',
        effects: { finance: 3, social: 3, skill: -1, literacy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先匯一點點試試看',
        result: '你走到超商，準備繳「手續費」。',
        effects: { finance: 2 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [
          { chance: 40, result: '店員問你要匯給誰，你想了想，把錢收回口袋。', effects: { literacy: 4, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 45 } } }, chance: 35 }] },
          { chance: 60, result: '五萬元不見了。你很難過，家人沒有責怪你，陪你去報案。', effects: { happy: -6, social: 1, literacy: 3 }, money: -5, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 45 } } }, chance: -35 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_174', ageMin: 71, ageMax: 83,
    title: '冬天的感冒',
    text: '流感季節到了，診所門口寫著：長者可免費接種疫苗。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '去打疫苗，順便檢查',
        result: '手臂痠了兩天，這個冬天平平安安。',
        effects: { health: 4, happy: -1, finance: 1 }, money: 0, flagsAdd: ['regular_check'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '待在家，多穿一點',
        result: '你泡了一杯熱茶，把窗戶關好。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '你很小心，沒有感冒，只是好久沒見到朋友。', effects: { health: 1, social: -3 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['exercise_habit'] }, chance: 15 }] },
          { chance: 40, result: '你還是感冒了，咳了一個月，家人很擔心。', effects: { health: -6, happy: -3 }, money: -2, flagsAdd: [], flagsRemove: [], insurable: true, adjust: [{ conditions: { flagsAll: ['exercise_habit'] }, chance: -15 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_175', ageMin: 71, ageMax: 84,
    title: '想吃的那一味',
    text: '你突然好想念小時候那碗熱湯麵。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '自己動手做做看',
        result: '味道不太一樣，廚房亂成一團，但香味讓你想起好多人。',
        effects: { happy: 4, skill: 2, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '約朋友去找老店',
        result: '你們迷路了兩次，老店換了第三代老闆，湯還是一樣熱。',
        effects: { social: 5, happy: 3, health: -1 }, money: -0.5, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把食譜寫下來給家人',
        result: '你寫了「鹽，一點點」，大家問了三次一點點是多少。',
        effects: { social: 4, skill: 2, happy: 1, health: -1 }, money: 0, flagsAdd: ['life_story'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_176', ageMin: 71, ageMax: 84,
    title: '家人想請你搬去住',
    text: '家人說：「搬來跟我們住吧，比較放心。」你很喜歡現在的家。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '搬過去一起住',
        result: '你少了熟悉的街道，多了每天的晚餐聲。',
        effects: { social: 5, health: 2, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '留下來，請居家服務幫忙',
        result: '每週有人來幫忙打掃和陪你散步，要付一部分費用。',
        effects: { health: 3, happy: 3, social: -1 }, money: -4, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '試住一個月再決定',
        result: '你兩邊都住了一陣子，最後排出一張自己的行程表，跑來跑去有點累。',
        effects: { social: 3, happy: 2, health: -1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_177', ageMin: 71, ageMax: 84,
    title: '老朋友的告別',
    text: '一位老朋友過世了。你想起你們一起走過的路。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '去送他最後一程，說出感謝',
        result: '你哭了，也笑了。有些話說出來，心就沒那麼重。',
        effects: { social: 4, happy: -2, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '打電話給其他老朋友',
        result: '你們決定每個月都見一次面，不再等「有空」。',
        effects: { social: 6, happy: -1, health: -1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '一個人靜一靜',
        result: '你在窗邊坐了一個下午。難過需要時間，不用急。',
        effects: { happy: -3, health: 1, skill: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_178', ageMin: 71, ageMax: 84,
    title: '孩子們的紅包',
    text: '過年了，一屋子的人等著吃年夜飯。你已經沒有以前那麼有力氣。',
    conditions: { flagsAny: ['grandchild', 'child'] },
    weight: 10, once: true,
    choices: [
      {
        text: '每人帶一道菜，你當總指揮',
        result: '今年的菜奇奇怪怪，笑聲特別多。',
        effects: { social: 6, happy: 4, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '親手煮一整桌',
        result: '大家吃得好滿足，你躺了兩天才恢復。',
        effects: { social: 4, happy: 5, health: -5 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '去餐廳吃，輕鬆一點',
        result: '不用洗碗，花了一筆錢，每個人都有時間好好說話。',
        effects: { social: 4, health: 1, happy: 2 }, money: -1.5, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_179', ageMin: 71, ageMax: 83,
    title: '送餐的人來了',
    text: '以前你幫別人送餐，今天有個年輕人把熱騰騰的便當送到你手上。',
    conditions: { flagsAny: ['volunteer', 'kind_heart', 'giver'] },
    weight: 10, once: true,
    choices: [
      {
        text: '邀他坐下來喝茶',
        result: '他說他小時候，也有人這樣幫過他家。茶都涼了，你們還在聊。',
        effects: { social: 6, happy: 5, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟他說謝謝，也請他傳下去',
        result: '你學會了接受別人的幫忙，這也是一種溫柔。',
        effects: { happy: 5, social: 3, health: 1, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_180', ageMin: 71, ageMax: 84,
    title: '身體需要多一點幫忙',
    text: '你走路越來越慢，醫生建議使用輔具，並調整生活。',
    conditions: { stats: { health: { max: 32 } } },
    weight: 10, once: false,
    choices: [
      {
        text: '使用助行器，繼續出門',
        result: '一開始覺得不好意思，後來你在籃子上綁了一個鈴鐺。',
        effects: { health: 6, happy: 2, social: 2, skill: -1 }, money: 0, flagsAdd: ['accept_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '申請長照服務',
        result: '打 1966，照服員每週來三次。你把小時候的故事都說給他聽。',
        effects: { health: 7, social: 4, happy: 1 }, money: -3, flagsAdd: ['accept_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '自己慢慢來就好',
        result: '你保住了自己的節奏，出門的次數少了。',
        effects: { happy: 3, health: -2, social: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_181', ageMin: 71, ageMax: 84,
    title: '電梯壞了三天',
    text: '你住在四樓，電梯壞了，冰箱裡也快沒菜了。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '請鄰居幫忙買菜',
        result: '鄰居的孩子提著菜跑上來，還陪你下了一盤棋。開口求助有點不習慣。',
        effects: { social: 5, happy: 2, health: -1 }, money: 0, flagsAdd: ['accept_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '慢慢走，每層樓休息一下',
        result: '你花了二十分鐘走回家，像爬完一座山。',
        effects: { health: 1, happy: 3, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '用手機叫外送',
        result: '你按錯兩次，還是成功了！花費比較高，但你很得意。',
        effects: { skill: 4, happy: 2, finance: -1 }, money: -0.2, flagsAdd: ['ai_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_182', ageMin: 71, ageMax: 84,
    title: '窗台上的小苗',
    text: '有人送你一包種子，說三個月後會開花。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '每天澆水，寫觀察日記',
        result: '你像回到國小的自然課。蟲吃掉一半，剩下的開得很好。',
        effects: { happy: 4, skill: 3, health: -1 }, money: 0, flagsAdd: ['nature_love'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '分給鄰居一起種',
        result: '整條巷子的窗台都有了顏色，大家開始互相比誰的花大。',
        effects: { social: 5, happy: 3, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '送給附近的學校',
        result: '孩子們用你的名字替花圃取名，你高興得多走了一圈，腳好痠。',
        effects: { social: 4, happy: 4, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_183', ageMin: 71, ageMax: 84,
    title: '午後的廣播節目',
    text: '電台徵求長輩分享「我最難忘的一天」。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '打電話進去說',
        result: '你講到一半哽咽了，主持人安靜地等你。好多聽眾傳來祝福。',
        effects: { social: 4, happy: 3, health: -1 }, money: 0, flagsAdd: ['life_story'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '錄下來，送給家人',
        result: '你錄了十二次才滿意。家人說這是最好的禮物。',
        effects: { social: 4, skill: 3, health: -2 }, money: 0, flagsAdd: ['life_story'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '聽別人的故事就好',
        result: '你聽著聽著，睡了一個好長的午覺。',
        effects: { health: 2, happy: 2, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_184', ageMin: 72, ageMax: 84,
    title: '說說以前的事',
    text: '附近國小邀請你去講故事，學生想知道以前的生活。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '講一個自己失敗的故事',
        result: '孩子們聽得最認真。有人舉手問：「後來呢？」你說：「後來，我就在這裡了。」',
        effects: { social: 5, happy: 4, health: -2 }, money: 0, flagsAdd: ['mentor', 'life_story'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '帶以前的玩具去教大家',
        result: '你抽陀螺的技術還在，手臂痠了兩天。',
        effects: { happy: 5, social: 3, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '寫一封信給學生',
        result: '你沒有出門，但收到了三十二封回信。',
        effects: { skill: 3, social: 3, happy: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_185', ageMin: 72, ageMax: 84,
    title: '還要不要自己開車',
    text: '你最近開車時，差點沒看到路邊的腳踏車。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '把駕照交回去，改搭車',
        result: '剛開始很不方便。後來公車司機都認識你，還會等你坐好。',
        effects: { health: 3, social: 2, happy: -3 }, money: 0, flagsAdd: ['driving_safe'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '去醫院檢查視力和反應',
        result: '醫生建議只在白天開短程。你心裡有點失落，也比較安心。',
        effects: { health: 3, skill: 2, happy: -2 }, money: 0, flagsAdd: ['regular_check'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請家人接送',
        result: '要配合別人的時間，不過車上聊天的時間變多了。',
        effects: { social: 4, health: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_186', ageMin: 72, ageMax: 85, milestone: 'final',
    title: '給後來的人',
    text: '生日這天，大家請你說幾句話。你看著窗外的光，想起一路上的選擇。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '「記得好好吃飯、好好睡覺。」',
        result: '有人笑了，有人偷偷抄下來。最簡單的話，走得最遠。',
        effects: { health: 2, happy: 3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '「謝謝你們陪我走這一段。」',
        result: '屋子裡安靜了一下，然後有人握住你的手。',
        effects: { social: 4, happy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '「還有好多事，我想試試看！」',
        result: '大家都笑了。你已經開始計畫明天。',
        effects: { skill: 3, happy: 3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_187', ageMin: 10, ageMax: 15,
    title: '嚇人的轉傳訊息',
    text: '群組傳來一則消息：「明天全台停課！快轉給十個人！」沒有寫是誰說的。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '查官方網站再決定',
        result: '沒有停課。你花了十分鐘查證，也比別人晚一點回訊息。',
        effects: { literacy: 5, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先轉給朋友提醒大家',
        result: '大家一陣混亂，有人真的沒帶作業。你道歉了，也記住先看來源。',
        effects: { literacy: 3, social: -3, happy: -1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '問老師怎麼分辨',
        result: '老師教你看日期、看來源、比對另一則新聞。你少玩了一節下課。',
        effects: { literacy: 4, skill: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_188', ageMin: 13, ageMax: 18,
    title: 'AI 說得好像真的',
    text: '你問 AI 一個歷史問題，它回答得很順，但和課本不一樣。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '找兩個可靠的來源比對',
        result: 'AI 把年代弄錯了。你多花半小時，學會「說得順」不等於「說得對」。',
        effects: { literacy: 6, skill: 1, health: -1, happy: -1 }, money: 0, flagsAdd: ['ai_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '直接相信 AI',
        result: '報告很快寫完，老師圈出三個錯誤。你重寫了一次。',
        effects: { happy: 2, skill: -2, literacy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不用 AI，只看課本',
        result: '答案是對的，過程有點慢，也少了一次練習查證的機會。',
        effects: { skill: 3, literacy: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_189', ageMin: 16, ageMax: 24,
    title: '合約上的小字',
    text: '手機店員說新方案「幾乎免費」，請你馬上簽名。合約有四頁。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '逐條看完再決定',
        requires: { stats: { literacy: { min: 42 } } }, lockedText: '需要識讀力 42 以上，才看得懂重點條款',
        result: '你發現要綁約三年，提前解約要賠錢。你改選便宜的舊機，少了一支新手機。',
        effects: { literacy: 4, finance: 3, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '帶回家請大人一起看',
        result: '店員有點不耐煩，你還是把合約帶走了。大家一起找到兩個隱藏費用。',
        effects: { literacy: 3, finance: 2, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '相信店員，直接簽',
        result: '你翻到最後一頁，很快簽了名。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '新手機很好用，只是每個月的費用比想像中高。', effects: { happy: 3, finance: -1 }, money: -1.5, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 42 } } }, chance: 20 }] },
          { chance: 40, result: '你想解約時才發現要付違約金。簽名前看不懂，可以先不要簽。', effects: { happy: -3, literacy: 4 }, money: -3, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 42 } } }, chance: -20 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_190', ageMin: 25, ageMax: 55,
    title: '主管的視訊電話',
    text: '「主管」用視訊要你馬上匯公司的錢。臉和聲音都很像，但嘴巴怪怪的。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '掛掉，用公司電話確認',
        result: '主管根本沒有打。那是 AI 合成的影片。你緊張到流汗，也擋下一場詐騙。',
        effects: { literacy: 5, health: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '問一個只有本人知道的問題',
        requires: { stats: { literacy: { min: 50 } } }, lockedText: '需要識讀力 50 以上，才想得到這個方法',
        result: '對方答不出來就掛斷了。你把方法教給同事，那天多忙了兩小時。',
        effects: { literacy: 3, social: 3, health: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '怕被罵，趕快照做',
        result: '你急急忙忙打開匯款系統。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 45, result: '財務同事多問了一句，匯款被攔下來了。你嚇出一身冷汗。', effects: { literacy: 5, happy: -3 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 50 } } }, chance: 30 }] },
          { chance: 55, result: '錢被轉走了，你也要負擔一部分損失。騙人的技術越來越像真的，多確認一次不是不禮貌。', effects: { literacy: 6, happy: -6 }, money: -12, flagsAdd: ['scam_victim', 'scam_aware'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 50 } } }, chance: -30 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_191', ageMin: 36, ageMax: 70,
    title: '家族群組的神奇療法',
    text: '長輩在群組傳：「喝這個就不用吃藥！」已經有三個人說要試。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '查證後溫和地回覆',
        result: '你附上醫院的說明。長輩先不太高興，隔天私下說謝謝。',
        effects: { literacy: 4, social: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '打電話陪長輩聊一聊',
        result: '你沒有急著糾正，先聽他說身體哪裡不舒服。電話講了一小時。',
        effects: { social: 4, literacy: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不想吵架，當作沒看到',
        result: '群組很平靜。後來有人停藥後不舒服去看醫生，你心裡悶悶的。',
        effects: { happy: -2, literacy: 1, health: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_192', ageMin: 24, ageMax: 45,
    title: '簽約之前',
    text: '新工作的合約寫著「責任制」和「離職要賠償」，人資說大家都這樣簽。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '指出有問題的條款',
        requires: { stats: { literacy: { min: 50 } } }, lockedText: '需要識讀力 50 以上，才看得出哪裡不合理',
        result: '公司改了兩條。談的時候你很緊張，之後上班安心多了。',
        effects: { literacy: 3, finance: 3, health: 1, happy: -1 }, money: 3, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請懂法律的朋友看',
        result: '朋友看出兩個陷阱。你請他吃了一頓飯，也晚了三天才回覆公司。',
        effects: { literacy: 3, social: 2 }, money: -0.3, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先簽再說',
        result: '你沒有問問題，直接簽了名。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 55, result: '工作很忙，合約沒有真的造成麻煩。', effects: { skill: 2, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 50 } } }, chance: 15 }] },
          { chance: 45, result: '你想離開時，才發現談起來很困難，賠了一筆錢。', effects: { literacy: 5, happy: -4 }, money: -6, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 50 } } }, chance: -15 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_193', ageMin: 11, ageMax: 22,
    title: '放不下的手機',
    text: '手機不在身邊時，你會心慌。你已經連續三天忘了吃晚餐。',
    conditions: { flagsAll: ['addict_phone'] },
    weight: 10, once: true,
    choices: [
      {
        text: '和家人約定，每天放進盒子兩小時',
        result: '第一週非常難熬。第三週，你發現晚上的時間變長了。',
        effects: { health: 4, happy: -2, social: 2 }, money: 0, flagsAdd: [], flagsRemove: ['addict_phone', 'screen_heavy', 'late_sleep'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '找輔導老師一起訂計畫',
        result: '原來你是無聊和擔心時才一直滑。你少看很多影片，多了能聊天的人。',
        effects: { literacy: 2, happy: -1, health: 3 }, money: 0, flagsAdd: ['asks_help'], flagsRemove: ['addict_phone', 'screen_heavy'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '再滑一下就好',
        result: '影片很好笑，天亮了你還沒睡。',
        effects: { happy: 3, health: -4, skill: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_194', ageMin: 23, ageMax: 65,
    title: '被手機切碎的晚上',
    text: '家人跟你說話時，你常常只回「嗯」。你算了一下，一天滑了六小時。',
    conditions: { flagsAll: ['addict_phone'] },
    weight: 10, once: true,
    choices: [
      {
        text: '晚上八點後關掉通知',
        result: '你錯過一些訊息，卻久違地聽完了一個完整的故事。',
        effects: { social: 4, health: 3, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: ['addict_phone', 'screen_heavy'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和朋友一起挑戰不滑手機',
        result: '有人第二天就放棄，你們互相取笑、互相提醒。',
        effects: { social: 4, health: 2, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: ['addict_phone', 'screen_heavy', 'late_sleep'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '工作需要，沒辦法',
        result: '訊息回得很快，肩頸越來越硬。',
        effects: { skill: 2, health: -4, social: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_195', ageMin: 23, ageMax: 66,
    title: '被迫停下來的日子',
    text: '早上醒來，你的身體像灌了鉛。醫生寫下：「過勞，需要休息。」',
    conditions: { flagsAll: ['burnout'] },
    weight: 10, once: false,
    choices: [
      {
        text: '好好請假，重新安排工作',
        result: '你睡了一個星期，也把不急的事刪掉。收入少了一截。',
        effects: { health: 9, happy: 7, skill: -1 }, money: -3, flagsAdd: ['boundaries'], flagsRemove: ['burnout'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '減少工作量，每天散步',
        result: '同事分擔了一些工作，你欠了好幾份人情。身體慢慢回來。',
        effects: { health: 7, happy: 5, social: -2 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '喝提神飲料撐著',
        result: '工作沒有停下來，身體的警報也沒有停下來。',
        effects: { skill: 2, health: -6, happy: -3 }, money: 3, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_196', ageMin: 24, ageMax: 75,
    title: '利息追著你跑',
    text: '這個月剛還完，下個月又不夠用。原來你一直在還利息，本金沒有變少。',
    conditions: { flagsAll: ['debt_spiral'] },
    weight: 10, once: false,
    choices: [
      {
        text: '找銀行做債務協商',
        result: '利息和本金減少了，你終於能喘口氣。但信用紀錄會留下好幾年，借錢會變貴。',
        effects: { finance: 5, happy: 3, literacy: 1 }, money: 0, relief: 45, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '賣掉用不到的東西，全力還債',
        result: '你賣掉收藏和機車，家裡空了一角，欠款也少了一截。',
        effects: { finance: 5, happy: -3 }, money: 8, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '再借新的還舊的',
        result: '眼前過關了，但新的借款利息更高。洞被挖得更深。',
        effects: { finance: -1, happy: 1 }, money: 0, accounts: { debt: 6 }, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_197', ageMin: 24, ageMax: 62,
    title: '被退件的申請',
    text: '你想辦一張新卡，銀行說：「你的信用紀錄還沒有恢復。」',
    conditions: { flagsAll: ['credit_bad'] },
    weight: 10, once: true,
    choices: [
      {
        text: '每期帳單都準時繳',
        result: '你把所有帳單設成自動繳款，花錢變得很小心。信用是一點一點補回來的。',
        effects: { finance: 5, literacy: 1, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請專業的人看信用報告',
        requires: { stats: { literacy: { min: 45 } } }, lockedText: '需要識讀力 45 以上，才看得懂信用報告',
        result: '你發現有一筆已還清的欠款沒有更新，改正後，紀錄恢復得比較快。跑了三趟銀行。',
        effects: { literacy: 3, finance: 4, health: -1 }, money: 0, flagsAdd: [], flagsRemove: ['credit_bad'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '找「保證過件」的廣告',
        result: '對方要先收手續費，之後就消失了。急著用錢的時候，最容易被騙。',
        effects: { literacy: 4, happy: -4 }, money: -3, flagsAdd: ['scam_victim', 'scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_198', ageMin: 36, ageMax: 84,
    title: '不一樣的速度',
    text: '身體有些事做不到了。你坐在窗邊，想著接下來的日子。',
    conditions: { flagsAll: ['disabled'] },
    weight: 10, once: true,
    choices: [
      {
        text: '認真復健，慢慢練習',
        result: '復健很痛。三個月後，你自己走到了巷口的早餐店。',
        effects: { health: 7, happy: 3, social: -1 }, money: -3, healthCap: 6, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '學用輔具，重新安排家裡',
        result: '你申請了補助，把門檻拆掉。花了一筆錢，生活又能自己作主。',
        effects: { happy: 6, health: 3 }, money: -4, flagsAdd: ['accept_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '參加同伴支持團體',
        result: '有人跟你說：「我懂。」你去一趟要花半天，但每次都想再去。',
        effects: { social: 7, happy: 5, health: -1 }, money: 0, flagsAdd: ['accept_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_199', ageMin: 24, ageMax: 84,
    title: '出院之後',
    text: '出院那天，護理師說：「這次是警告，下次要早點來。」',
    conditions: { flagsAll: ['hospitalized'], flagsNone: ['disabled'] },
    weight: 10, once: false,
    choices: [
      {
        text: '改變作息，定期回診',
        result: '你把聚餐減少了一半，藥盒和運動鞋放在門口。',
        effects: { health: 8, social: -1 }, money: 0, flagsAdd: ['regular_check'], flagsRemove: ['hospitalized', 'late_sleep'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請家人朋友提醒自己',
        result: '每天都有人問你吃飯了沒。有點煩，也很溫暖。',
        effects: { health: 5, social: 4, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: ['hospitalized'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '回到原本的生活',
        result: '日子很快又忙了起來，你把警告忘在抽屜裡。',
        effects: { skill: 1, happy: 2, health: -3 }, money: 0, flagsAdd: [], flagsRemove: ['hospitalized'],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_200', ageMin: 24, ageMax: 84,
    title: '安靜很久的電話',
    text: '你翻著通訊錄，發現已經半年沒有和誰好好說話。',
    conditions: { flagsAll: ['isolated'] },
    weight: 10, once: false,
    choices: [
      {
        text: '打給一位老朋友',
        result: '電話接通時你差點說不出話。朋友說：「你終於打來了。」',
        effects: { social: 9, happy: 4, health: -1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: ['isolated'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '去社區活動中心走走',
        result: '第一次去很尷尬，你想提早走。第二次，有人記得你的名字。',
        effects: { social: 7, happy: 3, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: ['isolated'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '再過一陣子吧',
        result: '你還沒有準備好。這樣也可以，只是夜晚有點長。',
        effects: { happy: -1, skill: 1, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_201', ageMin: 29, ageMax: 80,
    title: '一個人的餐桌',
    text: '桌子還是那張桌子，少了一副碗筷。你慢慢習慣新的生活。',
    conditions: { flagsAll: ['separated'] },
    weight: 10, once: true,
    choices: [
      {
        text: '學著好好照顧自己',
        result: '你開始煮給自己吃，也把想念寫進日記裡。',
        effects: { health: 4, happy: 4, social: -1 }, money: 0, flagsAdd: ['single_happy'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和對方好好談，當彼此的朋友',
        result: '談話裡有眼淚。你們沒有再一起生活，但願意互相問候。',
        effects: { social: 5, happy: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '找諮商心理師聊聊',
        result: '你花了幾個月，才把心裡的結慢慢鬆開。',
        effects: { happy: 7, literacy: 1 }, money: -2, flagsAdd: ['asks_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_202', ageMin: 7, ageMax: 13,
    title: '爸媽都還在路上',
    text: '爸媽今天都加班，冰箱上貼著紙條和晚餐錢。',
    conditions: { flagsAll: ['family_dual'] },
    weight: 10, once: true,
    choices: [
      {
        text: '寫完功課，把家裡整理好',
        result: '爸媽回來時好驚喜。你犧牲了看卡通的時間，也覺得自己長大了。',
        effects: { skill: 2, social: 3, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '打電話跟他們說想念',
        result: '爸爸在捷運上接起來，說這週六一定陪你。你等到有點晚才睡。',
        effects: { social: 4, happy: 2, health: -1 }, money: 0, flagsAdd: ['parents_close'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '享受自己的時間',
        result: '你玩了一整晚，非常自由，只是屋子有點安靜。',
        effects: { happy: 3, social: -1, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_203', ageMin: 7, ageMax: 14,
    title: '三代的餐桌',
    text: '奶奶說這樣做，媽媽說那樣做，兩個人都看著你。',
    conditions: { flagsAll: ['family_three'] },
    weight: 10, once: true,
    choices: [
      {
        text: '說出自己的想法',
        result: '大家愣了一下，笑了出來。你的臉紅了一整頓飯。',
        effects: { social: 3, literacy: 1, happy: -1 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '幫忙緩和氣氛',
        result: '你講了一個笑話，大家繼續吃飯。你心裡也有點累。',
        effects: { social: 4, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '躲回房間畫畫',
        result: '房間很安靜。你把一家人的表情全部畫了下來。',
        effects: { happy: 3, skill: 1, social: -2 }, money: 0, flagsAdd: ['art_practice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_204', ageMin: 8, ageMax: 15,
    title: '採收的季節',
    text: '收成的日子到了，全家天還沒亮就出門。你也想睡覺。',
    conditions: { flagsAll: ['family_farm'] },
    weight: 10, once: true,
    choices: [
      {
        text: '一起去田裡',
        result: '你流了一身汗，學會看天氣和價格。上課時忍不住打瞌睡。',
        effects: { health: 3, finance: 3, skill: -2 }, money: 0, flagsAdd: ['nature_love'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '在家幫忙記帳和出貨',
        result: '你算錯了一次，重新來過。原來一把菜要經過這麼多人的手。',
        effects: { finance: 4, literacy: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先顧好明天的考試',
        result: '你考得不錯，回家看見家人曬紅的脖子，幫他們倒了水。',
        effects: { skill: 4, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_205', ageMin: 8, ageMax: 15,
    title: '照規矩來',
    text: '家人做事很有計畫，連週末都有時間表。你想臨時和朋友出去。',
    conditions: { flagsAll: ['family_public'] },
    weight: 10, once: true,
    choices: [
      {
        text: '提早討論，換掉一個行程',
        result: '家人答應了，你要自己把進度補回來。',
        effects: { social: 2, finance: 2, health: -1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '照原本的計畫走',
        result: '事情都完成了，生活很安穩，只是少了一點驚喜。',
        effects: { skill: 3, finance: 2, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '說明為什麼這次對你很重要',
        result: '你們談了很久，家人看見了你的認真，你也做不完原本的功課。',
        effects: { social: 3, happy: 3, skill: -2 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_206', ageMin: 8, ageMax: 15,
    title: '兩個人的家',
    text: '學校要辦親子活動，家人那天要工作，正在想辦法調班。',
    conditions: { flagsAll: ['family_single'] },
    weight: 10, once: true,
    choices: [
      {
        text: '跟家人一起想辦法',
        result: '最後他只來得及參加後半場，你們跑出了全班最好笑的兩人三腳。',
        effects: { social: 5, happy: 2, skill: -1 }, money: 0, flagsAdd: ['parents_close'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '邀請疼你的親友一起去',
        result: '舅舅穿著拖鞋跑步，全場大笑。家可以有很多種樣子。',
        effects: { social: 4, happy: 3, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟老師說明，當天去當小幫手',
        result: '你負責吹哨子，忙得沒空休息，也有自己的位置。',
        effects: { skill: 2, social: 2, health: -1 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_207', ageMin: 8, ageMax: 15,
    title: '兩種語言的晚餐',
    text: '外婆用另一種語言打視訊來，你聽得懂一半。同學說想聽你講講看。',
    conditions: { flagsAll: ['family_new'] },
    weight: 10, once: true,
    choices: [
      {
        text: '跟家人學更多，教同學幾句',
        result: '你花了好多個晚上練習。整個班級都學會用新的語言說「你好」。',
        effects: { literacy: 4, social: 3, health: -1 }, money: 0, flagsAdd: ['explorer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請家人來學校分享家鄉菜',
        result: '大家排隊搶著吃，家人忙了一整天，笑得好開心。',
        effects: { social: 5, happy: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先不說，覺得有點害羞',
        result: '你需要一些時間。那天晚上，你偷偷多學了一句話。',
        effects: { literacy: 2, happy: -1, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_208', ageMin: 13, ageMax: 22,
    title: '讀到忘記時間',
    text: '你最近把很多時間放在學習，老師推薦你參加一個專題研究。',
    conditions: { flagsAll: ['focus_study'] },
    weight: 10, once: true,
    choices: [
      {
        text: '參加，挑戰更難的題目',
        result: '你讀了好多資料，學會比較不同說法，週末幾乎沒有休息。',
        effects: { skill: 4, literacy: 4, health: -3, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把學到的教給同學',
        result: '教別人時才發現自己哪裡不懂。你的進度慢了一些。',
        effects: { social: 4, skill: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先停一下，睡飽再說',
        result: '你沒有報名，但找回了學習的樂趣。',
        effects: { health: 3, happy: 3, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_209', ageMin: 24, ageMax: 65,
    title: '身體變輕了',
    text: '因為常常活動，朋友邀你一起參加山區健行，要走兩天。',
    conditions: { flagsAll: ['focus_health'] },
    weight: 10, once: true,
    choices: [
      {
        text: '背起背包出發',
        result: '你喘得說不出話，山頂的星星多到像假的。工作只好先放著。',
        effects: { health: 5, happy: 5, skill: -2 }, money: -0.5, flagsAdd: ['exercise_habit', 'nature_love'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '帶初學的家人走短路線',
        result: '你沒走到最遠的地方，卻聽到最多笑聲。',
        effects: { social: 5, health: 2, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '維持平常的運動就好',
        result: '身體很穩定，看到大家的照片時有點羨慕。',
        effects: { health: 4, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_210', ageMin: 24, ageMax: 70,
    title: '大家都來找你',
    text: '你很重視身邊的人，這個週末有三個人想請你幫忙。',
    conditions: { flagsAll: ['focus_people'] },
    weight: 10, once: true,
    choices: [
      {
        text: '三個都幫',
        result: '大家都很感謝你，你也累到忘了自己的事。',
        effects: { social: 6, health: -3, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '選最急的一個，其他改時間',
        result: '有人有點失望，但你有好好吃飯，也好好幫忙。',
        effects: { social: 3, health: 1, happy: -1 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請大家互相幫忙',
        result: '你當了介紹人，三個朋友變成彼此的朋友。你花了一整天打電話。',
        effects: { social: 5, literacy: 1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_211', ageMin: 16, ageMax: 60,
    title: '作品被看見了',
    text: '你花很多時間在興趣上，有人想邀你參加市集，擺一個小攤子。',
    conditions: { flagsAll: ['focus_hobby'] },
    weight: 10, once: true,
    choices: [
      {
        text: '參加，親手布置攤位',
        result: '你站了十個小時，賣得不多，有個孩子把你的作品抱在懷裡。',
        effects: { happy: 6, social: 2, health: -3 }, money: 0.5, flagsAdd: ['side_hobby', 'art_show'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把作品放在網路上分享',
        result: '有人喜歡，也有人批評。你學會看哪些意見有幫助。',
        effects: { literacy: 3, happy: 3, social: -1 }, money: 0, flagsAdd: ['side_hobby'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '當作自己的祕密基地',
        result: '沒有客人，也沒有壓力，只有你和喜歡的事。',
        effects: { happy: 4, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_212', ageMin: 24, ageMax: 64,
    title: '數字變漂亮了',
    text: '你把很多力氣放在賺錢和理財。同一天，有人約你談案子，家人約你吃飯。',
    conditions: { flagsAll: ['focus_money'] },
    weight: 10, once: true,
    choices: [
      {
        text: '去談案子',
        result: '案子談成了，家人留給你一碗已經冷掉的湯。',
        effects: { finance: 3, social: -4, happy: -1 }, money: 7, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '去吃飯，案子改天談',
        result: '對方找了別人。那天你笑得比簽約時還大聲。',
        effects: { social: 4, happy: 4, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '檢查自己的收支，訂一個「夠用」的數字',
        result: '你發現有些目標其實已經達到了。整理資料花了一整個週末。',
        effects: { finance: 4, literacy: 2, health: -1 }, money: 0, flagsAdd: ['simple_life'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_213', ageMin: 20, ageMax: 70,
    title: '慢下來才看見',
    text: '你把生活步調放慢。有人說你不夠積極，你想了想。',
    conditions: { flagsAll: ['focus_rest'] },
    weight: 10, once: true,
    choices: [
      {
        text: '告訴對方：這是我現在的選擇',
        result: '對方不太懂，你也不需要每個人都懂。',
        effects: { happy: 4, health: 2, social: -1 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '用空出的時間陪伴家人',
        result: '你們一起把舊相簿看完，家事累積了一座小山。',
        effects: { social: 5, happy: 3, skill: -1 }, money: 0, flagsAdd: ['parents_close'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '開始安排一點新的挑戰',
        result: '你報名了課程，生活又變忙了，眼睛也亮了起來。',
        effects: { skill: 4, literacy: 2, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_214', ageMin: 71, ageMax: 85,
    title: '慢慢回味的午後',
    text: '有人問你：「你現在每天最期待什麼？」',
    conditions: { flagsAny: ['focus_people', 'focus_hobby', 'focus_study', 'focus_rest', 'focus_health'] },
    weight: 10, once: true,
    choices: [
      {
        text: '和老朋友說話的時間',
        result: '你們說了一樣的故事，又笑了一樣久。茶喝太多，晚上睡不著。',
        effects: { social: 5, happy: 3, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '學會一件新東西的瞬間',
        result: '你學會查證一則新聞，還教了隔壁鄰居。眼睛很痠。',
        effects: { literacy: 4, skill: 2, health: -1 }, money: 0, flagsAdd: ['late_learn'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '安靜曬太陽',
        result: '你什麼都沒做，覺得很滿足，只是少了個人說話。',
        effects: { happy: 4, health: 2, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_215', ageMin: 7, ageMax: 9, milestone: 'after_school',
    title: '放學後去哪裡',
    text: '下午四點，書包背好了。家人和你一起討論：放學後到晚餐前，你要去哪裡？',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '去補習班，學學科或才藝',
        result: '你學得很快，也常常最後一個吃晚餐。回家時，家人已經有點累了。',
        effects: { skill: 2, happy: -2 }, money: 0, flagsAdd: ['after_cram'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '去安親班',
        result: '有人接你、看你寫功課，爸媽可以安心上班。你想玩的時候，要等大家都寫完。',
        effects: { skill: 1, social: 1, happy: -1 }, money: 0, flagsAdd: ['after_club'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '留在學校，參加課後照顧',
        result: '你在教室寫完作業，就和同學衝去操場。有些題目要等很久才輪到你問老師。',
        effects: { social: 2, skill: 1, happy: -1 }, money: 0, flagsAdd: ['after_care'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '都不參加，回家自己安排',
        result: '你有好多時間可以跑、可以玩，也要自己記得寫功課。家人得輪流調整時間接你、陪你。',
        effects: { happy: 3, health: 2, skill: -1 }, money: 0, flagsAdd: ['after_free'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_216', ageMin: 13, ageMax: 13, milestone: 'after_junior',
    title: '國中放學後',
    text: '同學討論著放學後的計畫。家人說：「說說看，你想怎麼安排？」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '去補習，準備會考',
        result: '你做了好多題目，成績往上走。回到家常常快十點，和家人只剩下「晚安」。',
        effects: { skill: 2, happy: -2, health: -1 }, money: 0, flagsAdd: ['after_cram2'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '留在學校晚自習',
        result: '教室的燈亮著，你和同學互相問問題。便當吃久了，有點想念家裡的湯。',
        effects: { skill: 1, social: 2, happy: -1 }, money: 0, flagsAdd: ['after_night2'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '回家自己讀',
        result: '時間都是你的，睡得比較飽。讀不讀得下去，也只有你自己知道。',
        effects: { health: 2, happy: 2, skill: -1 }, money: 0, flagsAdd: ['after_self2'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_217', ageMin: 16, ageMax: 16, milestone: 'hs_type',
    title: '新學校的名單',
    text: '放榜了。公立和私立學校都有想去的理由：科系、距離、社團，還有費用。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '以公立學校為目標',
        result: '你把公立學校填在最前面。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '你錄取了！費用比較低，通勤有點遠，班上同學來自很多不同的地方。', effects: { skill: 2, social: 1, health: -1 }, money: 0, flagsAdd: ['hs_public'], flagsRemove: [], adjust: [{ conditions: { stats: { skill: { min: 50 } } }, chance: 25 }, { conditions: { stats: { skill: { max: 42 } } }, chance: -20 }] },
          { chance: 40, result: '你分發到一所私立學校。原本有點失落，後來發現實習教室很新，老師也很照顧你。', effects: { social: 2, skill: 1, happy: -1 }, money: 0, flagsAdd: ['hs_private'], flagsRemove: [], adjust: [{ conditions: { stats: { skill: { min: 50 } } }, chance: -25 }, { conditions: { stats: { skill: { max: 42 } } }, chance: 20 }] }
        ],
        delayedEffects: []
      },
      {
        text: '選私立學校的特色課程',
        result: '你喜歡它的設備和課程。政府有補助，家裡還是要多付一些雜費。',
        effects: { skill: 2, happy: 2, health: -1 }, money: 0, flagsAdd: ['hs_private'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '選私立學校，申請就學貸款',
        result: '你和家人一起去銀行辦手續。借來的錢讓你先把書讀完，以後要分期還。',
        effects: { skill: 2, finance: 3, happy: -1 }, money: 0, flagsAdd: ['hs_private', 'hs_loan'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '念進修部，白天打工、晚上上課',
        result: '你比同學早一步認識工作，也賺到自己的零用錢。公車末班車上，你常常睡著。',
        effects: { finance: 3, social: 1, health: -2 }, money: 0, flagsAdd: ['hs_public', 'hs_night', 'parttime_exp'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_218', ageMin: 18, ageMax: 18, milestone: 'uni_type',
    title: '選一所學校',
    text: '公立和私立學校都有好科系。你比較學費、距離、設備和實習機會。',
    conditions: { flagsAny: ['study_uni', 'study_tech'] },
    weight: 10, once: true,
    choices: [
      {
        text: '以公立學校為目標',
        result: '你花了好幾個晚上準備資料。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '你錄取了。學雜費比較低，熱門課要用搶的，有時得靠自己找資源。', effects: { skill: 3, happy: -1 }, money: 0, flagsAdd: ['uni_public'], flagsRemove: [], adjust: [{ conditions: { stats: { skill: { min: 62 } } }, chance: 25 }, { conditions: { stats: { skill: { max: 52 } } }, chance: -25 }] },
          { chance: 40, result: '這次沒有上，你去了私立學校。老師幫你找到很棒的實習，學費也有政府減免一部分。', effects: { social: 3, skill: 1, finance: -1 }, money: 0, flagsAdd: ['uni_private'], flagsRemove: [], adjust: [{ conditions: { stats: { skill: { min: 62 } } }, chance: -25 }, { conditions: { stats: { skill: { max: 52 } } }, chance: 25 }] }
        ],
        delayedEffects: []
      },
      {
        text: '選私立學校，科系最適合我',
        result: '實習機會多，設備也新。學雜費比較高，你更認真查獎學金。',
        effects: { skill: 3, finance: 1, happy: 1, health: -1 }, money: 0, flagsAdd: ['uni_private'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '選離家近的學校',
        result: '你省下住宿費，也常回家吃飯。可以選的科系比較少。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '剛好是公立學校，你每天騎車經過同一片稻田。', effects: { social: 2, health: 1, skill: -1 }, money: 0, flagsAdd: ['uni_public'], flagsRemove: [] },
          { chance: 50, result: '剛好是私立學校，班級不大，老師記得每個人的名字。', effects: { social: 3, skill: -1 }, money: 0, flagsAdd: ['uni_private'], flagsRemove: [] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_219', ageMin: 19, ageMax: 19, milestone: 'study_money',
    title: '學費怎麼準備',
    text: '開學前，全家坐下來算學費和生活費。每一種方法都有人用，也都能把書讀完。',
    conditions: { flagsAny: ['study_uni', 'study_tech'] },
    weight: 10, once: true,
    choices: [
      {
        text: '用家裡的教育儲蓄',
        result: '你有比較多時間讀書和參加活動。家裡之後能留給你的起步金會變少。',
        effects: { social: 1, happy: 1, finance: -1 }, money: 0, flagsAdd: ['way_family'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '申請就學貸款',
        result: '你用未來的收入投資現在的學習。在學時不用付利息，畢業後要記得每一期都還。',
        effects: { finance: 4, skill: 1, happy: -1 }, money: 0, flagsAdd: ['way_loan'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '半工半讀，自己付學費',
        result: '你在咖啡香裡背單字，在公車上寫報告。時間很趕，也學會和各種人相處。',
        effects: { finance: 4, social: 2, health: -2 }, money: 0, flagsAdd: ['way_work', 'parttime_exp'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '轉到進修部，白天上班、晚上上課',
        result: '你比同學早領薪水，會晚一年畢業。課本上的事，白天常常就用到了。',
        effects: { finance: 4, skill: 2, health: -2, social: -1 }, money: 0, flagsAdd: ['way_night', 'job_daywork'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_220', ageMin: 19, ageMax: 24, milestone: 'service_start',
    title: '入伍的第一天',
    text: '頭髮剪短，手機收好。集合場上，每個人都有點緊張。你要服一年的兵役。',
    conditions: { flagsAll: ['gender_m'] },
    weight: 10, once: true,
    choices: [
      {
        text: '跟著大家，把體能練起來',
        result: '第一週全身痠痛，第八週你跑完三千公尺，還回頭幫隊友加油。',
        effects: { health: 4, social: 2, happy: -2 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先照顧緊張的隊友',
        result: '晚上有人想家，你陪他聊到熄燈。自己的內務沒整理好，被班長唸了一頓。',
        effects: { social: 5, happy: -1, health: -1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '把每件小事做到最好',
        result: '你折的棉被像豆腐，也學會準時和收拾。每天好早就要起床。',
        effects: { skill: 3, finance: 1, happy: -2 }, money: 0, flagsAdd: ['self_study'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '申請家庭因素替代役',
        requires: { flagsAny: ['family_single', 'family_grand', 'family_three'] }, lockedText: '需要符合家庭因素等法定條件，並通過審核',
        result: '你準備了很多證明文件，審核通過了。役期也是一年，服務的地方不一樣。',
        effects: { social: 3, literacy: 1, happy: -1 }, money: 0, flagsAdd: ['service_alt'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_221', ageMin: 19, ageMax: 24, milestone: 'service_duty',
    title: '抽籤的那一刻',
    text: '大家屏住呼吸，把手伸進籤筒。分發的地方，有一部分是運氣。',
    conditions: { flagsAll: ['gender_m'], flagsNone: ['service_alt'] },
    weight: 10, once: true,
    choices: [
      {
        text: '接受結果，認識新環境',
        result: '你打開紙條，深深吸了一口氣。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '你抽到外島。海風很大，回家一趟要好久，你在那裡看到這輩子最亮的星空。', effects: { happy: 2, health: 2, social: -1 }, money: 0, flagsAdd: ['nature_love'], flagsRemove: [] },
          { chance: 50, result: '你分到離家不遠的單位。放假可以回家吃飯，平常的勤務一點也不少。', effects: { social: 3, health: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '報名需要考試的專長單位',
        result: '你利用休息時間準備測驗，少睡了好幾個午覺。通過後，學到很多新技術。',
        effects: { skill: 5, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '到支援救災的單位',
        result: '颱風過後，你們扛沙包、清泥巴。老奶奶送來一鍋綠豆湯，你累得說不出話。',
        effects: { social: 4, happy: 3, health: -2 }, money: 0, flagsAdd: ['hero_moment'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_222', ageMin: 19, ageMax: 24, milestone: 'service_duty',
    title: '替代役的第一站',
    text: '你被分到公家機關和社福單位的輪值名單。穿上制服，你也是別人依靠的人。',
    conditions: { flagsAll: ['gender_m', 'service_alt'] },
    weight: 10, once: true,
    choices: [
      {
        text: '到長照單位服務',
        result: '你學會推輪椅、量血壓。有位爺爺每天都等你來，下班時你的腰好痠。',
        effects: { social: 5, skill: 2, health: -2 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '到消防單位協助',
        result: '半夜警鈴一響就要起床。你學會急救，也更懂得珍惜平安。',
        effects: { skill: 4, social: 2, health: -2 }, money: 0, flagsAdd: ['cert'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '到學校協助活動',
        result: '你搬器材、顧社團。孩子叫你「大哥哥」，你的喉嚨常常沙啞。',
        effects: { social: 4, happy: 3, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_223', ageMin: 19, ageMax: 24, milestone: 'service_skill',
    title: '專長訓練',
    text: '部隊要選人接受專長訓練。學會的本領，退伍後也帶得走。',
    conditions: { flagsAll: ['gender_m'], flagsNone: ['service_alt'] },
    weight: 10, once: true,
    choices: [
      {
        text: '汽車駕駛',
        result: '你學會開大車，也學會每次上車前先檢查。大太陽下練習，整件衣服都濕了。',
        effects: { skill: 3, health: -1, finance: 1 }, money: 0, flagsAdd: ['driving_safe'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '通信與資訊',
        result: '你學會架線路、排除故障，在機房裡少曬了很多太陽。',
        effects: { skill: 4, literacy: 2, health: -1 }, money: 0, flagsAdd: ['ai_skill'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '醫務與急救',
        result: '你背熟每個急救步驟。第一次真的幫上忙時，手一直發抖。',
        effects: { skill: 3, social: 3, happy: -1 }, money: 0, flagsAdd: ['cert'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '伙食與補給',
        result: '你跟著老兵煮一百人的飯，手燙了兩個小水泡，菜香讓全連都笑了。',
        effects: { skill: 2, happy: 3, health: -1 }, money: 0, flagsAdd: ['cooking'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_224', ageMin: 19, ageMax: 24, milestone: 'service_skill',
    title: '服役的最後一個月',
    text: '日曆剩下最後一頁。你想用什麼方式和這段日子說再見？',
    conditions: { flagsAll: ['gender_m', 'service_alt'] },
    weight: 10, once: true,
    choices: [
      {
        text: '把工作整理成手冊，交給下一個人',
        result: '你加班寫了三個晚上。新來的人說，這本手冊救了他。',
        effects: { skill: 4, social: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先找工作，寫履歷',
        result: '你把服務經驗寫進履歷，少去了幾次聚餐。',
        effects: { finance: 3, skill: 2, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和服務過的長輩好好道別',
        result: '你一戶一戶拜訪，走了好遠的路，帶回滿袋的橘子和叮嚀。',
        effects: { social: 5, happy: 2, health: -2 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_225', ageMin: 23, ageMax: 29,
    title: '想穿的制服',
    text: '志願役招募站前，學姊和學長說著訓練、升遷，還有不能常回家的日子。',
    conditions: { flagsNone: ['job_soldier', 'disabled'] },
    weight: 7, once: true,
    choices: [
      {
        text: '報考志願役，男女都可以',
        requires: { stats: { health: { min: 55 } } }, lockedText: '需要健康 55 以上，才能通過體能測驗',
        result: '你通過了測驗和訓練。收入穩定、同袍互相照顧，節日常常要輪值。',
        effects: { health: 3, finance: 2, social: -2, happy: -1 }, money: 0, flagsAdd: ['job_soldier'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '留在現在的路上',
        result: '你謝謝他們的說明。原來的工作還是有煩惱，你更清楚自己想要什麼。',
        effects: { happy: 2, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '多問問服役的家人朋友',
        result: '你聽到很多真實的故事，花了好幾個晚上，也懂得每種工作都有辛苦。',
        effects: { literacy: 2, social: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_226', ageMin: 25, ageMax: 55,
    title: '聚餐之後',
    text: '聚餐很開心，大家都喝了酒。你站在停車場，手裡握著車鑰匙。',
    conditions: {},
    weight: 16, once: true,
    choices: [
      {
        text: '叫代駕或計程車',
        result: '花了幾百元，明天還要回來拿車。你平安到家，路上的每個人也是。',
        effects: { finance: 1, happy: -1 }, money: -0.1, flagsAdd: ['driving_safe'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請沒喝酒的朋友載',
        result: '朋友繞了一大圈送你回家。你欠他一份人情，下次換你不喝酒、負責開車。',
        effects: { social: 2, health: -1 }, money: 0, flagsAdd: ['driving_safe'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '覺得沒醉，自己開車回家',
        result: '你發動了車子。酒精會讓反應變慢，自己常常感覺不出來。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '你遇到臨檢，酒測超過標準。罰了好幾萬元，駕照被吊扣，車子也被拖走。家人整晚沒有說話。', effects: { happy: -7, social: -5, finance: -1 }, money: -9, flagsAdd: ['license_lost'], flagsRemove: [], delayedEffects: [{ years: 2, title: '可以重新開車了', text: '吊扣的時間結束了。從那天起，你喝了酒就不碰車鑰匙。', conditions: { flagsAny: ['license_lost'] }, effects: {}, money: 0, flagsAdd: [], flagsRemove: ['license_lost'] }] },
          { chance: 35, result: '你撞上了別人，對方受傷住院。你要賠償、上法院，也留下犯罪紀錄，工作受到影響。那個人的家人也哭了。有些事不能重來，酒後絕對不開車。', effects: { happy: -14, social: -10, health: -5 }, money: -45, flagsAdd: ['license_lost', 'case_record'], flagsRemove: [], delayedEffects: [{ years: 6, title: '重新被信任', text: '你完成法院要求的事，也一直參加交通安全服務。信任一點一點回來。', conditions: { flagsAny: ['case_record', 'license_lost'] }, effects: {}, money: 0, flagsAdd: [], flagsRemove: ['case_record', 'license_lost'] }] },
          { chance: 15, result: '車子擦撞路邊護欄，修車花了好多錢。家人又氣又怕，好幾天睡不著。你想到差點撞到的人，手一直發抖。', effects: { happy: -7, social: -6, health: -2 }, money: -6, flagsAdd: ['driving_safe'], flagsRemove: [] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_227', ageMin: 67, ageMax: 71,
    title: '還想繼續上班嗎',
    text: '你過了法定退休年齡，公司說：「你想做多久，我們一起談。」',
    conditions: { flagsAll: ['still_work'], flagsNone: ['job_retired'] },
    weight: 60, once: true, follow: true,
    choices: [
      {
        text: '正式退休，開始領退休金',
        result: '歡送會上你唱了一首歌。以後的每個早晨，都要自己找事做。',
        effects: { health: 4, happy: 3, social: -2 }, money: 0, flagsAdd: ['job_retired'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '改成半天，帶新人',
        result: '收入少了一些，年輕人遇到問題還是第一個找你。',
        effects: { social: 4, health: 1, finance: -1 }, money: 0, flagsAdd: ['job_parttime', 'mentor'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '再做幾年，保持原本的節奏',
        result: '你還是第一個到公司。晚一點請領，以後每個月的退休金會多一些，體力也用得更多。',
        effects: { finance: 3, skill: 2, health: -4 }, money: 0, flagsAdd: ['work_more'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_228', ageMin: 18, ageMax: 19,
    title: '第一次公投',
    text: '十八歲可以投公投了！選總統和縣市長，則要等到二十歲。公報上正反意見都有。',
    conditions: {},
    weight: 14, once: true,
    choices: [
      {
        text: '先讀正反兩方的說法',
        result: '你讀了兩個晚上，發現題目比想像中複雜。投下票時，心裡很踏實。',
        effects: { literacy: 5, happy: -1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和家人朋友討論再決定',
        result: '你們意見不同，差點吵起來。後來約好：先聽完，再說話。',
        effects: { social: 2, literacy: 3, happy: -2 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '這次不去投',
        result: '你在家休息了一天。結果出來時，你有點好奇，如果去了會怎麼選。',
        effects: { health: 2, happy: 1, literacy: -2, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_229', ageMin: 20, ageMax: 30,
    title: '第一次投票',
    text: '滿二十歲，你收到了選舉的投票通知單。候選人的看板掛滿整條街。',
    conditions: {},
    weight: 14, once: true,
    choices: [
      {
        text: '查每個人的政見和做過的事',
        result: '你比對了三個網站，花掉一個下午。有些支票很漂亮，卻沒說錢從哪裡來。',
        effects: { literacy: 5, finance: 1, health: -1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '去聽候選人的說明會',
        result: '你舉手問了公車的問題。回答很短，你還是記了下來。站太久腿好痠。',
        effects: { literacy: 3, social: 3, health: -2 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '看誰的廣告最多就投誰',
        result: '投完很輕鬆。半年後，你才發現他的政見和你想的不一樣。',
        effects: { health: 2, happy: 1, literacy: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_230', ageMin: 28, ageMax: 65,
    title: '路口要不要裝紅綠燈',
    text: '社區開會討論危險的路口。有人怕塞車，有人擔心孩子的安全。',
    conditions: {},
    weight: 9, once: true,
    choices: [
      {
        text: '參加會議，說出自己的觀察',
        result: '你數了一星期的車流量。大家投票決定先試辦三個月，你也少睡了好幾天。',
        effects: { social: 4, literacy: 2, health: -2 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '當志工，早上幫忙導護',
        result: '你每天早起半小時，孩子們會大聲說早安。',
        effects: { social: 5, happy: 2, health: -2, skill: -1 }, money: 0, flagsAdd: ['volunteer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '交給別人決定',
        result: '你把時間留給家裡。後來的決定不完全合你的意，但也只能接受。',
        effects: { health: 2, happy: -1, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_231', ageMin: 11, ageMax: 17,
    title: '讓人生氣的影片',
    text: '同學傳來一段影片，標題寫著：「太過分了！」大家都在罵影片裡的人。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '找完整的影片來看',
        result: '原來影片只剪了最吵的十秒。你花了一節下課，也請大家先不要罵。',
        effects: { literacy: 5, social: -1, happy: -1, skill: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先不轉傳，問問大人',
        result: '大人陪你查日期和來源。你錯過了群組的熱烈討論，心裡比較踏實。',
        effects: { literacy: 4, social: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '跟著留言一起罵',
        result: '你打了一長串留言，按下送出。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '你發現影片是假的，趕快刪除留言，鼓起勇氣說對不起。', effects: { literacy: 4, happy: -3, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 42 } } }, chance: 30 }] },
          { chance: 50, result: '影片裡的人收到幾百則難聽的話，好幾天不敢出門。你看到澄清時，心裡很不好受。', effects: { literacy: 4, happy: -5, social: -3 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 42 } } }, chance: -30 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_232', ageMin: 12, ageMax: 18,
    title: '按下送出之前',
    text: '你很不喜歡某個人的貼文，手指停在鍵盤上。網路上的話，也會有法律責任。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '只說事情，不罵人',
        result: '你改了三次才送出。對方沒有完全同意，但認真回了你。',
        effects: { social: 3, literacy: 3, health: -1 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不留言，去做別的事',
        result: '你關掉手機去打球。心裡還是有一點不服氣。',
        effects: { health: 3, happy: -1, literacy: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '罵個痛快再說',
        result: '按讚的人很多，你開心了一下。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '你越看越不安，自己刪掉留言並道歉。', effects: { literacy: 3, happy: -3, social: -1 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 42 } } }, chance: 25 }] },
          { chance: 50, result: '對方截圖告訴了學校，家人也一起被找去談。你學到匿名不等於沒有責任。', effects: { literacy: 4, happy: -6, social: -4, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 42 } } }, chance: -25 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_233', ageMin: 24, ageMax: 66,
    title: '照片是真的嗎',
    text: '新聞群組出現一張驚人的災害照片。有人募款，也有人說是 AI 做的。',
    conditions: {},
    weight: 9, once: true,
    choices: [
      {
        text: '用圖片搜尋，找最早的來源',
        requires: { stats: { literacy: { min: 48 } } }, lockedText: '需要識讀力 48 以上，才會使用這個方法',
        result: '這張圖是 AI 生成的，連路牌的字都怪怪的。你查了半小時，提醒大家別匯款。',
        effects: { literacy: 4, social: 2, health: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '找政府和公益團體的公告',
        result: '你找到正式的捐款管道，捐了一千元，也晚了一天才知道真相。',
        effects: { literacy: 3, social: 2 }, money: -0.1, flagsAdd: ['giver'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '看起來很可憐，馬上匯款',
        result: '你打開手機銀行，急著想幫忙。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 45, result: '銀行行員多問了一句，你停下來查證，保住了錢。', effects: { literacy: 4, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: 30 }] },
          { chance: 55, result: '募款帳戶是假的，你的五千元拿不回來。你的好心沒有錯，錯的是騙人的人。', effects: { literacy: 5, happy: -4 }, money: -0.5, flagsAdd: ['scam_aware'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: -30 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_234', ageMin: 8, ageMax: 13,
    title: '教室後面的回收桶',
    text: '回收桶裡混著便當盒和飲料，味道很重。老師問：「誰有好辦法？」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '做標示，下課時教大家分',
        result: '兩個星期後乾淨多了。你少玩了好幾次下課，衣服還沾到奶茶。',
        effects: { social: 3, skill: 2, happy: -1 }, money: 0, flagsAdd: ['leader'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '帶環保杯和餐具，從自己開始',
        result: '每天要自己洗，有時會忘記帶。好朋友也開始跟著帶。',
        effects: { health: 1, finance: 2, social: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請老師安排輪流',
        result: '大家都有輪到，你也不能自己選日子，還遇到味道最重的星期五。',
        effects: { skill: 1, social: 2, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_235', ageMin: 24, ageMax: 60,
    title: '夏天的電費單',
    text: '電費單比上個月多了一倍。冷氣吹得很舒服，發電也需要能源。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '換節能家電，洗濾網',
        result: '先花了一筆錢，後來每個月的電費慢慢變少。',
        effects: { finance: 4, literacy: 1 }, money: -2, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '調高溫度，搭配電風扇',
        result: '前幾天有點熱，後來習慣了。電費少了一點，你也更常去圖書館。',
        effects: { finance: 3, skill: 1, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '照原本的方式用',
        result: '你睡得很好，帳單也很驚人。你開始好奇電從哪裡來。',
        effects: { health: 2, happy: 2, finance: -1 }, money: -0.6, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_236', ageMin: 34, ageMax: 70,
    title: '越來越熱的夏天',
    text: '今年第三個熱浪警報。菜價變高，公園裡的老樹也枯了幾棵。',
    conditions: {},
    weight: 9, once: true,
    choices: [
      {
        text: '和鄰居一起種樹、做遮陰',
        result: '你們曬得好黑，種下二十棵樹。要等好幾年才看得到樹蔭。',
        effects: { social: 4, happy: 2, health: -2 }, money: 0, flagsAdd: ['nature_love'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '改變通勤和飲食習慣',
        result: '你多搭車、少開車，吃在地的菜。每天要早起二十分鐘。',
        effects: { health: 3, finance: 2, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '替家裡做好防熱準備',
        result: '你買了窗簾和水壺，也提醒獨居的鄰居喝水。花了一筆錢，心裡踏實許多。',
        effects: { literacy: 2, social: 2, health: 1 }, money: -0.8, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_237', ageMin: 23, ageMax: 32,
    title: '薪水單上的小字',
    text: '你的薪水比說好的少了一些。單子上寫著：勞保、健保、所得稅。',
    conditions: {},
    weight: 14, once: true,
    choices: [
      {
        text: '一項一項弄懂',
        result: '健保讓生病的人付得起醫藥費，勞保是老了或受傷時的保障。你查資料查到眼睛痠。',
        effects: { finance: 4, literacy: 4, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '問會計和有經驗的同事',
        result: '同事說，他去年住院就是靠健保省下好多錢。你請他喝了一杯咖啡。',
        effects: { social: 3, finance: 3 }, money: -0.02, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '有領到就好，不管它',
        result: '你省下時間去看電影。後來公司算錯一次，你過了很久才發現。',
        effects: { happy: 3, finance: -2, literacy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_238', ageMin: 27, ageMax: 60,
    title: '五月的報稅單',
    text: '五月到了，該報所得稅。稅金會變成道路、學校、消防隊和圖書館。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '自己上網報，核對每一筆',
        result: '你發現漏了一筆可以扣除的費用。弄到半夜，也更懂錢去了哪裡。',
        effects: { finance: 4, literacy: 3, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請專業的人幫忙',
        result: '花了一點錢，省下很多時間。你還是把每一頁都看過才簽名。',
        effects: { finance: 2, health: 1 }, money: -0.3, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '少寫一筆收入，應該不會被發現',
        result: '你一直擔心電話響起。幾個月後收到通知，要補稅，還加上罰款。',
        effects: { happy: -4, finance: 2, literacy: 1 }, money: -3, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_239', ageMin: 8, ageMax: 14,
    title: '同學家的祭典',
    text: '原住民族的同學邀你去部落參加祭典。他說：「來之前，我先告訴你一些規矩。」',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '先請教哪些地方不能拍照',
        result: '你把手機收起來，坐了好久的車。同學的阿公教你一首歌，也說了歌的意思。',
        effects: { social: 4, literacy: 2, health: -1 }, money: 0, flagsAdd: ['explorer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '只問：「可以穿你們的衣服拍照嗎？」',
        result: '同學告訴你，衣服上的圖案有家族的意義，不是道具。你有點不好意思，也多懂了一點。',
        effects: { literacy: 3, social: 1, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '這次先不去，請他回來分享',
        result: '他帶回照片和小米糕。你聽得好羨慕，有點後悔沒有去。',
        effects: { social: 2, literacy: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_240', ageMin: 7, ageMax: 12,
    title: '每個人的家',
    text: '老師請大家畫「我的家」。有人畫兩個媽媽，有人畫阿嬤，也有人畫了兩間房子。',
    conditions: {},
    weight: 9, once: true,
    choices: [
      {
        text: '好奇地問同學，也聽他說',
        result: '他說：「你可以問，但不要一直笑。」你記住了，自己的畫來不及塗完。',
        effects: { social: 4, literacy: 1, skill: -1 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '有人取笑時，請他停下來',
        result: '教室安靜了三秒。那個人不太高興，你的同學對你點點頭。',
        effects: { social: 3, happy: 1, health: -1 }, money: 0, flagsAdd: ['brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '專心把自己的家畫好',
        result: '你畫得很仔細，連貓都有。後來才知道旁邊的同學很難過。',
        effects: { skill: 2, happy: 2, social: -2 }, money: 0, flagsAdd: ['art_practice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_241', ageMin: 9, ageMax: 15,
    title: '換一種規則來打球',
    text: '班上要比躲避球。坐輪椅的同學說：「我也想上場。」',
    conditions: {},
    weight: 9, once: true,
    choices: [
      {
        text: '一起想新規則',
        result: '大家改了場地和傳球方法。比賽慢了一點，他投中了關鍵的一球。',
        effects: { social: 5, literacy: 1, health: -1 }, money: 0, flagsAdd: ['leader'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先問他想怎麼參加',
        result: '他說自己很會看戰術。你們花了整節課練習，沒有分出輸贏。',
        effects: { social: 4, skill: 1, happy: -1 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '照原本的規則比',
        result: '比賽很刺激，你流了滿身汗。他在場邊看著，後來說希望下次能一起。',
        effects: { health: 3, happy: 2, social: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_242', ageMin: 25, ageMax: 58,
    title: '新來的同事',
    text: '新同事從另一個國家來工作。開會時，他常常安靜不說話。',
    conditions: {},
    weight: 9, once: true,
    choices: [
      {
        text: '放慢說話，會後再問他的想法',
        result: '他的點子解決了大家卡住的問題。每次開會多了十分鐘。',
        effects: { social: 4, skill: 2, health: -1 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請他教大家幾句家鄉話',
        result: '他先問：「你們真的想學嗎？」你們學得歪歪扭扭，午休時間都用完了。',
        effects: { social: 4, literacy: 2, health: -1 }, money: 0, flagsAdd: ['explorer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '幫他把事情都做完',
        result: '工作很快完成，你累壞了。後來他說，他其實想自己試試看。',
        effects: { health: -2, social: -1, literacy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_243', ageMin: 9, ageMax: 12,
    title: '自己安排的下午',
    text: '家裡很安靜，功課、籃球和平板都在等你。沒有人規定要先做哪一件。',
    conditions: { flagsAll: ['after_free'] },
    weight: 20, once: true, follow: true,
    choices: [
      {
        text: '自己畫一張時間表',
        result: '有兩天沒照表做，你改了一次。到了學期末，你已經習慣先寫功課。',
        effects: { skill: 4, finance: 1, happy: -1 }, money: 0, flagsAdd: ['self_study'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先去公園玩到天黑',
        result: '你認識了三個新朋友，功課寫到眼睛快閉上。',
        effects: { health: 4, social: 3, skill: -3 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先看一下影片',
        result: '「一下」變成兩個小時。你很開心，也聽到媽媽在門口嘆氣。',
        effects: { happy: 4, skill: -3, social: -1 }, money: 0, flagsAdd: ['screen_heavy'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_244', ageMin: 9, ageMax: 15,
    title: '補習班的第三節課',
    text: '已經晚上八點半，你的肚子在叫。老師又發下一張考卷。',
    conditions: { flagsAny: ['after_cram', 'after_cram2'] },
    weight: 20, once: true, follow: true,
    choices: [
      {
        text: '再撐一下，把錯題弄懂',
        result: '你終於懂了最難的那題。回家倒頭就睡，連故事都沒說。',
        effects: { skill: 4, health: -3, happy: -1 }, money: 0, flagsAdd: ['study_hard'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和家人討論少補一科',
        result: '家人聽你說完，一起重排時間。有一科進步變慢，你們多了一起吃晚餐的日子。',
        effects: { social: 4, happy: 3, skill: -2 }, money: 0, flagsAdd: ['parents_close', 'brave_voice'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和補習班的朋友一起唸',
        result: '你們互相考來考去，笑得太大聲被提醒。進度比別人慢了一點。',
        effects: { social: 3, skill: 2, happy: 1, health: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_245', ageMin: 19, ageMax: 23,
    title: '末班公車上的課本',
    text: '晚上十點，你剛下課，明天早上七點要上班。報告還差兩頁。',
    conditions: { flagsAny: ['way_work', 'way_night', 'night_school'] },
    weight: 20, once: true, follow: true,
    choices: [
      {
        text: '和老師商量，晚兩天交',
        result: '老師給了你兩天，也扣了一點分數。你終於睡滿七個小時。',
        effects: { health: 4, literacy: 1, skill: -1 }, money: 0, flagsAdd: ['asks_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和同學分工，互相照顧',
        result: '大家都有工作，約時間很難。每個人帶一樣宵夜，報告就寫完了。',
        effects: { social: 5, skill: 2, health: -2 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '自己拚到天亮',
        result: '報告拿到高分，上班時你把糖加成了鹽。',
        effects: { skill: 5, health: -5, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_246', ageMin: 25, ageMax: 32,
    title: '就學貸款的帳單',
    text: '手機跳出通知：就學貸款要開始還了。這筆錢曾經陪你走進教室。',
    conditions: { flagsAny: ['way_loan', 'hs_loan'], flagsNone: ['loan_done'] },
    weight: 30, once: true, follow: true,
    choices: [
      {
        text: '設定自動扣款，每期準時還',
        result: '每個月少了一點零用錢，信用紀錄一格一格變好。',
        effects: { finance: 5, happy: -1 }, money: 0, flagsAdd: ['saving_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '收入不夠時，先問銀行怎麼緩繳',
        result: '你帶著資料去申請，手續跑了兩趟。原來遇到困難時，可以先問、先辦手續。',
        effects: { finance: 4, literacy: 2, health: -1 }, money: 0, flagsAdd: ['asks_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先拿去旅行，帳單以後再說',
        result: '風景很美，帳單也越疊越高。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '你趕在期限前補上，嚇出一身冷汗。', effects: { happy: 3, finance: 2 }, money: -3, flagsAdd: [], flagsRemove: [] },
          { chance: 40, result: '你忘了好幾期，信用紀錄受到影響，以後借錢會比較貴。', effects: { happy: -2, finance: 4 }, money: -3, flagsAdd: ['credit_bad'], flagsRemove: [] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_247', ageMin: 9, ageMax: 13,
    title: '免費的閃亮造型',
    text: '遊戲聊天室跳出一行字：「限時十分鐘，免費領造型！」連結打開後，要你輸入帳號和密碼。',
    conditions: {},
    weight: 40, once: true,
    choices: [
      {
        text: '停下來，去遊戲官方網站查',
        result: '官方公告沒有這個活動。十分鐘過去了，你有點可惜，帳號還好好的。',
        effects: { literacy: 4, happy: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請大人一起看看',
        result: '爸爸發現網址多了一個怪字母，你們一起檢舉。今天的遊戲時間也用完了。',
        effects: { literacy: 3, social: 2, happy: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '怕來不及，先輸入再說',
        result: '你的手指飛快打字，倒數只剩一分鐘。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '按下送出前，你看到網址怪怪的，趕快關掉，再把密碼換成新的。', effects: { literacy: 4, happy: -1, health: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: 30 }, { conditions: { stats: { literacy: { max: 36 } } }, chance: -20 }] },
          { chance: 50, result: '帳號被改了密碼，練了半年的角色不見了。你很難過。騙人的人很會讓人著急，這不是你的錯。', effects: { literacy: 3, happy: -5 }, money: 0, flagsAdd: ['scam_victim'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: -30 }, { conditions: { stats: { literacy: { max: 36 } } }, chance: 20 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_248', ageMin: 10, ageMax: 15,
    title: '半價的遊戲點數',
    text: '有人私訊你：「點數半價，代你儲值！先付一千元，再給我帳號密碼。」',
    conditions: {},
    weight: 40, once: true,
    choices: [
      {
        text: '查評價，再去官方管道看價格',
        result: '他的帳號上星期才開，留言都長得一樣。你決定存久一點，買官方的。',
        effects: { literacy: 4, finance: 2, happy: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '打 165 問問看',
        result: '接電話的人很有耐心，說這種手法很常見。你緊張得手心冒汗，也記住了這三個數字。',
        effects: { literacy: 4, social: 1, health: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先付錢，省一半很划算',
        result: '你帶著存下來的零用錢，走進超商。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 40, result: '付款前，超商店員問你：「是認識的人嗎？」你停下來想，把錢收回口袋。', effects: { literacy: 4, finance: 2, happy: -2 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: 30 }, { conditions: { stats: { literacy: { max: 36 } } }, chance: -20 }] },
          { chance: 60, result: '對方收了錢就把你封鎖，一千元不見了。能騙到你，是因為他們每天都在練習騙人。', effects: { literacy: 3, finance: 3, happy: -5 }, money: -0.1, flagsAdd: ['scam_victim'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: -30 }, { conditions: { stats: { literacy: { max: 36 } } }, chance: 20 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_249', ageMin: 10, ageMax: 16,
    title: '幫我收一下驗證碼',
    text: '好朋友的帳號傳來訊息：「快！幫我收驗證碼，再借我一千元。」他平常不會這樣說話。',
    conditions: {},
    weight: 40, once: true,
    choices: [
      {
        text: '打電話問他本人',
        result: '朋友嚇一跳：「我沒有傳啊！」原來他的帳號被盜了。你們花了一個晚上提醒大家。',
        effects: { literacy: 4, social: 3, health: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先不回，明天到學校當面問',
        result: '他說帳號被盜了，謝謝你沒有上當。你一整晚都在想，會不會害他等太久。',
        effects: { literacy: 3, social: 2, happy: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '朋友有急事，馬上幫忙',
        result: '你擔心朋友，趕快打開簡訊。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '你發現簡訊寫著「驗證碼請勿告訴他人」，手指停了下來。', effects: { literacy: 4, happy: -2 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: 30 }, { conditions: { stats: { literacy: { max: 36 } } }, chance: -20 }] },
          { chance: 50, result: '你的帳號也被盜了，借出去的一千元也不見了。你想幫朋友，這份心意沒有錯，下次先確認本人。', effects: { literacy: 3, social: -1, happy: -4 }, money: -0.1, flagsAdd: ['scam_victim'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: -30 }, { conditions: { stats: { literacy: { max: 36 } } }, chance: 20 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_250', ageMin: 11, ageMax: 17,
    title: '恭喜你中大獎',
    text: '手機跳出：「恭喜抽中最新手機！先付五百元手續費，今天就寄出。」你不記得參加過抽獎。',
    conditions: {},
    weight: 40, once: true,
    choices: [
      {
        text: '到品牌官方網站查活動',
        result: '官網寫著：「我們不會要求先付錢。」你開心了三分鐘，手機還是原來那一支。',
        effects: { literacy: 4, happy: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '拿給老師或家人看',
        result: '老師把它當成今天的例子，全班一起找出五個可疑的地方。你有點不好意思。',
        effects: { literacy: 3, social: 3, happy: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '手續費不多，先付再說',
        result: '你按下「立即領獎」。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 45, result: '付款頁面要你填爸媽的信用卡號碼。你覺得不對勁，關掉了畫面。', effects: { literacy: 4, happy: -2 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: 30 }, { conditions: { stats: { literacy: { max: 36 } } }, chance: -20 }] },
          { chance: 55, result: '付了五百元，對方又要你付稅金。你才發現，根本沒有手機。先停下來，就不會再損失更多。', effects: { literacy: 3, finance: 2, happy: -4 }, money: -0.05, flagsAdd: ['scam_victim'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: -30 }, { conditions: { stats: { literacy: { max: 36 } } }, chance: 20 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_251', ageMin: 12, ageMax: 18,
    title: '便宜一半的耳機',
    text: '你想要很久的耳機，有人只賣半價。賣家說：「不要用平台付款，直接匯給我比較快。」',
    conditions: {},
    weight: 40, once: true,
    choices: [
      {
        text: '留在平台上，查賣家評價',
        result: '好幾個人留言說沒收到東西。你多花一點錢，跟評價好的賣家買。',
        effects: { literacy: 4, finance: 2 }, money: -0.1, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '約家人一起去店裡看',
        result: '店裡比較貴，可以試聽，也能保固。你決定再存兩個月。',
        effects: { finance: 4, social: 1, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '怕被買走，先匯兩千元',
        result: '你拿出存了好久的零用錢。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 40, result: '匯款前，你再看一次賣家頁面，發現照片是從別的地方抓來的。好險！', effects: { literacy: 4, finance: 2, happy: -2 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: 30 }, { conditions: { stats: { literacy: { max: 36 } } }, chance: -20 }] },
          { chance: 60, result: '等了兩個星期，箱子裡只有一包衛生紙。錢是你辛苦存的，生氣和難過都很正常。', effects: { literacy: 3, finance: 3, happy: -5 }, money: -0.2, flagsAdd: ['scam_victim'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 48 } } }, chance: -30 }, { conditions: { stats: { literacy: { max: 36 } } }, chance: 20 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_252', ageMin: 8, ageMax: 12,
    title: '超準的心理測驗',
    text: '「測測你是哪種動物！」做到最後一題，它要你填姓名、地址、學校班級和身分證字號。',
    conditions: {},
    weight: 40, once: true,
    choices: [
      {
        text: '停下來，問大人能不能填',
        result: '媽媽說，測驗不需要知道你住哪裡。你沒看到結果，一直好奇自己是哪種動物。',
        effects: { literacy: 4, happy: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '關掉它，和同學自己出題',
        result: '你們畫了一整張動物圖鑑。大家寫得很慢，下課時間都用完了。',
        effects: { social: 3, skill: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '快填完，想看結果',
        result: '你一格一格往下填。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '填到地址時你覺得奇怪，把字刪掉，關掉網頁。', effects: { literacy: 4, happy: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 46 } } }, chance: 30 }, { conditions: { stats: { literacy: { max: 34 } } }, chance: -20 }] },
          { chance: 50, result: '你是「水獺」！隔天家裡開始接到陌生人的電話。家人陪你檢舉，也教你哪些資料要保密。', effects: { literacy: 4, happy: -3, social: -1 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 46 } } }, chance: -30 }, { conditions: { stats: { literacy: { max: 34 } } }, chance: 20 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_253', ageMin: 10, ageMax: 16,
    title: '照片裡藏了什麼',
    text: '你拍了一張超好看的照片想公開。制服上有學校和班級，背後還有你家的門牌。',
    conditions: {},
    weight: 40, once: true,
    choices: [
      {
        text: '先把資料遮住，只給認識的人看',
        result: '按讚的人少了一點，看得到的都是你認識的朋友。',
        effects: { literacy: 4, social: 1, happy: -1 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請家人幫忙檢查',
        result: '姊姊一眼就看到門牌。你們重拍了二十分鐘，笑得停不下來。',
        effects: { literacy: 3, social: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '直接公開，大家都這樣',
        result: '照片很快就有好多人按讚。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 55, result: '朋友傳訊息提醒你，你馬上刪掉重發。', effects: { literacy: 4, social: 1, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 46 } } }, chance: 25 }] },
          { chance: 45, result: '陌生人留言說出你的學校和班級，問你幾點放學。你很害怕，告訴家人和老師，他們陪你處理。', effects: { literacy: 4, happy: -5 }, money: 0, flagsAdd: ['boundaries'], flagsRemove: [], adjust: [{ conditions: { stats: { literacy: { min: 46 } } }, chance: -25 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_254', ageMin: 10, ageMax: 18,
    title: '一直沒說出口的事',
    text: '你被騙了。這幾天你吃不下飯，不敢告訴別人。其實越早說，越有機會補救。',
    conditions: { flagsAll: ['scam_victim'] },
    weight: 60, once: true, follow: true,
    choices: [
      {
        text: '告訴家人，一起報警、打 165',
        result: '家人抱抱你：「謝謝你告訴我。」你們帶著對話紀錄去報案，花了一整個下午。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 45, result: '處理得很快，帳號找了回來，也追回一些損失。', effects: { social: 3, literacy: 3, happy: 2, health: -1 }, money: 0.1, flagsAdd: ['asks_help', 'scam_aware'], flagsRemove: [] },
          { chance: 55, result: '這次沒有追回來，對方的帳號被停用了，不會再騙到下一個人。你終於睡得著了。', effects: { social: 3, literacy: 3, happy: 1, health: -1 }, money: 0, flagsAdd: ['asks_help', 'scam_aware'], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '先找老師或輔導老師說',
        result: '老師沒有罵你，陪你打電話給家人，也幫你改好密碼。說的時候，你還是哭了。',
        effects: { social: 3, literacy: 3, happy: -1 }, money: 0, flagsAdd: ['asks_help', 'scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '自己改密碼、封鎖對方',
        result: '帳號安全了，沒有再損失。這件事放在心裡，好重。過了很久你才告訴朋友，他說他也遇過。',
        effects: { literacy: 3, skill: 1, happy: -3 }, money: 0, flagsAdd: ['scam_aware'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_255', ageMin: 22, ageMax: 38,
    title: '同事遞來一根菸',
    text: '休息時間，同事走向屋頂：「一起去抽一根，順便聊聊？」',
    conditions: { flagsNone: ['smoke_daily'] },
    weight: 18, once: true, shared: true,
    choices: [
      {
        text: '謝謝，我不抽，買杯豆漿陪你聊',
        result: '同事笑著說好。你聞到滿身菸味，回家洗了兩次頭。工作的八卦少聽了一點。',
        effects: { social: 1, health: 1, happy: -1 }, money: 0, flagsAdd: ['smoke_none'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '偶爾抽一根，聊天比較自在',
        result: '你多認識了幾個人，喉嚨整個下午都癢癢的。尼古丁會讓人越來越想抽。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 70, result: '之後你只有聚會時才抽。', effects: { social: 2, health: -2 }, money: -0.1, flagsAdd: ['smoke_some'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['smoked'] }, chance: -25 }] },
          { chance: 30, result: '一個月後，你發現口袋裡自己也放了一包。', effects: { social: 1, health: -3 }, money: -0.3, flagsAdd: ['smoke_daily'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['smoked'] }, chance: 25 }] }
        ],
        delayedEffects: []
      },
      {
        text: '每次休息都一起去',
        result: '聊天的時間變多了，你也變成每天要抽一包。一年的菸錢，夠你出國玩一趟。',
        effects: { social: 2, health: -4, happy: -1 }, money: 0, flagsAdd: ['smoke_daily'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_256', ageMin: 24, ageMax: 40,
    title: '壓力好大的晚上',
    text: '工作做不完，便利商店的燈還亮著。有人說：「抽一根就不煩了。」',
    conditions: { flagsNone: ['smoke_daily', 'smoke_quit'] },
    weight: 8, once: true, shared: true,
    choices: [
      {
        text: '去河邊跑步，流一身汗',
        result: '煩惱還在，但你終於睡著了。隔天小腿痠得要扶樓梯。',
        effects: { health: 3, happy: 1, skill: -1 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '打電話給朋友說說話',
        result: '你們聊到手機發燙。事情沒有解決，心裡輕了一半，睡覺時間也少了一半。',
        effects: { social: 3, happy: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '買一包試試看',
        result: '頭有點暈，煩惱只停了五分鐘。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '你把剩下的丟掉了，覺得不適合自己。', effects: { health: -2, happy: -1 }, money: -0.1, flagsAdd: ['smoke_some'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['smoked'] }, chance: -25 }] },
          { chance: 40, result: '明天壓力又來，你又買了一包。慢慢變成每天都要抽。', effects: { health: -3, happy: -1 }, money: -0.3, flagsAdd: ['smoke_daily'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['smoked'] }, chance: 25 }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_257', ageMin: 30, ageMax: 62,
    title: '戒菸門診的號碼牌',
    text: '爬三層樓就喘了。診所門口貼著：「想戒菸，我們陪你。」',
    conditions: { flagsAll: ['smoke_daily'] },
    weight: 34, once: false, gap: 5,
    choices: [
      {
        text: '掛號，用藥物和諮詢一起戒',
        result: '醫生說，上癮是身體的反應，不是你不夠努力。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '三個月後，你聞得到花香，飯也變好吃了。省下來的菸錢，你拿去買了新球鞋。', effects: { health: 4, happy: 2, finance: 2 }, money: -0.3, flagsAdd: ['smoke_quit', 'comeback'], flagsRemove: ['smoke_daily'], adjust: [{ conditions: { flagsAll: ['exercise_habit'] }, chance: 10 }] },
          { chance: 40, result: '撐了六個星期又抽了。護理師說：「很多人要試好幾次，下次再來。」', effects: { health: 1, happy: -2 }, money: -0.3, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['exercise_habit'] }, chance: -10 }] }
        ],
        delayedEffects: []
      },
      {
        text: '從今天起，靠自己一口氣戒掉',
        result: '前三天，你煩躁得一直吃餅乾。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 30, result: '第一百天，你在日曆上畫了一顆大星星。', effects: { health: 4, happy: 3, finance: 2 }, money: 0, flagsAdd: ['smoke_quit', 'comeback'], flagsRemove: ['smoke_daily'], adjust: [{ conditions: { flagsAny: ['good_friend', 'partner'] }, chance: 12 }] },
          { chance: 70, result: '第五天壓力一來，又點了一根。沒有成功也不是白費，你知道哪個時候最難熬了。', effects: { happy: -2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { flagsAny: ['good_friend', 'partner'] }, chance: -12 }] }
        ],
        delayedEffects: []
      },
      {
        text: '現在還沒準備好',
        result: '你把傳單摺好放進抽屜。菸還是每天一包，咳嗽也是。',
        effects: { health: -2, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_258', ageMin: 32, ageMax: 65,
    title: '家人畫的一張圖',
    text: '家人在牆上貼了一張圖：大大的你，旁邊有一團灰灰的煙。「我們想要你陪久一點。」',
    conditions: { flagsAll: ['smoke_daily'] },
    weight: 20, once: false, gap: 5,
    choices: [
      {
        text: '請全家一起幫忙戒',
        result: '大家陪你散步、嚼口香糖，也聽你發脾氣。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '半年後，那張圖上的煙，被改畫成一朵雲。', effects: { social: 4, health: 4, happy: 1 }, money: 0, flagsAdd: ['smoke_quit', 'family_time'], flagsRemove: ['smoke_daily'] },
          { chance: 50, result: '過年時又抽了起來。你有點難過，家人說：「我們再試一次。」', effects: { social: 2, happy: -2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '先不在家裡抽，慢慢減量',
        result: '家裡的空氣變好了。你每天走到巷口才抽，數量少了幾根，還是會咳。',
        effects: { social: 2, health: -1, finance: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不想談這件事',
        result: '飯桌安靜下來。圖還貼在牆上，沒有人再提。',
        effects: { social: -3, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_259', ageMin: 24, ageMax: 45,
    title: '應酬桌上的乾杯',
    text: '客戶舉起酒杯：「乾了這杯，我們就是朋友！」桌上的人都看著你。',
    conditions: { flagsNone: ['drink_heavy'] },
    weight: 18, once: true, shared: true,
    choices: [
      {
        text: '以茶代酒，說明天要開車',
        result: '有人說你掃興，也有人偷偷把自己的杯子換成茶。談話少了一點熱鬧。',
        effects: { health: 1, social: -1, literacy: 1 }, money: 0, flagsAdd: ['drink_none'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '喝一小杯，再換成水',
        result: '氣氛很好，你臉紅紅的，搭計程車回家。隔天有點沒精神。',
        effects: { social: 2, health: -1 }, money: -0.1, flagsAdd: ['drink_some'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '每次都喝到最後',
        result: '大家說你豪爽。慢慢地，一個星期有四天都喝醉，早上開會時頭好痛。',
        effects: { social: 2, health: -4, skill: -1 }, money: 0, flagsAdd: ['drink_heavy'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_260', ageMin: 25, ageMax: 50,
    title: '同學會的最後一攤',
    text: '畢業好多年，大家又聚在一起。有人喊：「不醉不歸！」',
    conditions: { flagsNone: ['drink_heavy'] },
    weight: 10, once: true, shared: true,
    choices: [
      {
        text: '點果汁，聊到最後',
        result: '你記得每個人說的話，還幫忙叫了三台計程車。到家時已經半夜。',
        effects: { social: 3, health: -1 }, money: 0, flagsAdd: ['drink_none'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '小酌一點，十點先回家',
        result: '你錯過了最後的合照，隔天早上神清氣爽。',
        effects: { social: 1, health: -1, happy: 1 }, money: -0.1, flagsAdd: ['drink_some'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '陪大家喝到醉',
        result: '你笑到流淚，也吐在鞋子上。後來你們每個週末都約。',
        effects: { social: 2, happy: 1, health: -4 }, money: -0.3, flagsAdd: ['drink_heavy'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_261', ageMin: 28, ageMax: 65,
    title: '肝指數的紅字',
    text: '健檢報告上，肝指數亮起紅字。醫生問：「一個星期喝幾天？」',
    conditions: { flagsAll: ['drink_heavy'] },
    weight: 34, once: false, gap: 5,
    choices: [
      {
        text: '看醫生，請專業的人陪你戒酒',
        result: '你說出真正的數字，醫生點點頭：「願意說，就是開始。」',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 62, result: '半年後指數變正常了，你也記得每個晚上發生的事。', effects: { health: 4, happy: 1, finance: 2 }, money: -0.5, flagsAdd: ['drink_quit', 'comeback'], flagsRemove: ['drink_heavy'] },
          { chance: 38, result: '聚會時又喝多了。你有點洩氣，醫生幫你重新訂了計畫。', effects: { health: 1, happy: -2 }, money: -0.5, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '先減量，只在週末喝一小杯',
        result: '你把冰箱裡的酒換成麥茶。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '三個月後，早上不再頭痛，錢也省下來了。', effects: { health: 3, finance: 2, happy: -1 }, money: 0, flagsAdd: ['drink_some'], flagsRemove: ['drink_heavy'] },
          { chance: 50, result: '週末變成週四開始。你發現自己一個人很難，需要有人幫忙。', effects: { health: -1, happy: -2, literacy: 1 }, money: 0, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '再觀察看看',
        result: '報告被壓在書下面。肚子常常不舒服，工作也出了幾次錯。',
        effects: { health: -3, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_262', ageMin: 26, ageMax: 62,
    title: '沒有被記得的生日',
    text: '昨天是家人的生日，你喝醉了，在客廳睡到中午。桌上留著一塊蛋糕。',
    conditions: { flagsAll: ['drink_heavy'] },
    weight: 20, once: false, gap: 5,
    choices: [
      {
        text: '道歉，請家人陪你一起改變',
        result: '你說得很慢，家人握住你的手。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 55, result: '你把空出來的晚上拿去散步和煮飯。明年的生日，你記得清清楚楚。', effects: { social: 4, health: 3, happy: 1 }, money: 0, flagsAdd: ['drink_quit', 'family_time'], flagsRemove: ['drink_heavy'] },
          { chance: 45, result: '忍了兩個月，又喝醉了一次。這次你自己先說出來，也約好再試。', effects: { social: 2, happy: -2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '約定每次最多一杯',
        result: '你有時做得到，有時做不到。家人幫你把約定貼在冰箱上。',
        effects: { social: 1, health: 1, happy: -1 }, money: 0, flagsAdd: ['drink_some'], flagsRemove: ['drink_heavy'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '覺得只是太累了',
        result: '蛋糕放到壞掉。家人說話越來越短。',
        effects: { social: -4, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_263', ageMin: 25, ageMax: 60,
    title: '停車場的鑰匙，又一次',
    text: '又喝到很晚。你摸到口袋裡的車鑰匙，頭有點暈。這個月已經是第三次了。',
    conditions: { flagsAll: ['drink_heavy'] },
    weight: 22, once: false,
    choices: [
      {
        text: '把鑰匙交給店家，叫車回家',
        result: '花了幾百元，隔天再來拿車。你開始想，是不是喝得太常了。',
        effects: { finance: 1, literacy: 1, happy: -1 }, money: -0.1, flagsAdd: ['driving_safe'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '打電話請家人來接',
        result: '家人穿著睡衣來了，一路沒有說話。你平安到家，也看見他們的擔心。',
        effects: { social: -1, literacy: 2, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '路很近，自己開',
        result: '酒後開車，最先消失的是反應，不是距離。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 55, result: '臨檢攔下了你。罰了好多錢，駕照被吊扣，車也被拖走。', effects: { happy: -7, social: -5, finance: -1 }, money: -9, flagsAdd: ['license_lost'], flagsRemove: [], delayedEffects: [{ years: 2, title: '可以重新開車了', text: '吊扣的時間結束了。從那天起，你喝了酒就不碰車鑰匙。', conditions: { flagsAny: ['license_lost'] }, effects: {}, money: 0, flagsAdd: [], flagsRemove: ['license_lost'] }] },
          { chance: 45, result: '你撞傷了人，要賠償，也要上法院。那個人和他的家人，要花很久才能恢復。酒後絕對不開車。', effects: { happy: -14, social: -10, health: -5 }, money: -45, flagsAdd: ['license_lost', 'case_record'], flagsRemove: [], delayedEffects: [{ years: 6, title: '重新被信任', text: '你完成法院要求的事，也一直參加交通安全服務。信任一點一點回來。', conditions: { flagsAny: ['case_record', 'license_lost'] }, effects: {}, money: 0, flagsAdd: [], flagsRemove: ['case_record', 'license_lost'] }] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_264', ageMin: 23, ageMax: 26, milestone: 'after_grad',
    title: '畢業之後的早晨',
    text: '鬧鐘不再為了上課響起。同學有人開始上班，有人還在想。你呢？',
    conditions: { flagsNone: ['work_early', 'job_soldier', 'stay_home'] },
    weight: 10, once: true,
    choices: [
      {
        text: '打開電腦，開始找工作',
        result: '你寄出二十封履歷，收到三封回信，心情像坐雲霄飛車。',
        effects: { finance: 2, skill: 1, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請老師和學長姐介紹，先去實習',
        result: '實習的錢不多，你常常搞錯影印機的按鈕，也認識了願意教你的人。',
        effects: { social: 3, skill: 2, health: -2 }, money: 0, flagsAdd: ['asks_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先在家休息，想清楚再出發',
        result: '你睡到自然醒，把想看的書都看了。家人說：「好，我們先幫你。」同學的聚會，你開始找理由不去。',
        effects: { happy: 4, health: 2, social: -2 }, money: 0, flagsAdd: ['stay_home'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '提不起勁，想先待在房間裡',
        result: '你不是懶，是心裡好像沒電了。家人每天敲門，問你要不要一起吃飯。',
        effects: { happy: -3, social: -2, health: 1 }, money: 0, flagsAdd: ['stay_home', 'stay_low'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_265', ageMin: 27, ageMax: 50,
    title: '合約到期的那一天',
    text: '公司說，合約到期後不再續約。你抱著一箱東西，站在捷運站門口。',
    conditions: { flagsNone: ['stay_home', 'job_public', 'job_teacher', 'job_soldier', 'job_shop', 'job_farmer', 'job_retired'] },
    weight: 6, once: true, shared: true,
    choices: [
      {
        text: '隔天就開始找新工作',
        result: '你面試了七次，換到一間比較遠、工作內容差不多的公司，中間有兩個月沒有收入。',
        effects: { skill: 2, finance: 2, happy: -3 }, money: -5, flagsAdd: ['layoff'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先回家休息一陣子',
        result: '你把鬧鐘關掉，陪家人買菜。錢只出不進，你每天都說：「下個月再找。」',
        effects: { happy: 3, health: 2, finance: -1 }, money: 0, flagsAdd: ['layoff', 'stay_home'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先做半天的工作，慢慢找方向',
        result: '收入少了一半，也多出時間上課和休息。',
        effects: { health: 2, skill: 1, finance: -1 }, money: 0, flagsAdd: ['layoff', 'job_parttime'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_266', ageMin: 24, ageMax: 38,
    title: '飯桌上的水電單',
    text: '你在家休息好一陣子了。爸爸把水電單放在桌上，小聲說：「能不能一起分擔一點？」',
    conditions: { flagsAll: ['stay_home'] },
    weight: 60, once: true, follow: true,
    choices: [
      {
        text: '找一份半天的工作，慢慢開始',
        result: '第一天站得腳好痠。領到薪水時，你幫全家買了雞排，大家吃得特別開心。',
        effects: { social: 2, finance: 3, health: -2 }, money: 0, flagsAdd: ['job_parttime'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先分擔家事，再想下一步',
        result: '你負責煮飯和洗衣服，家人輕鬆多了。家裡的存款還是一點一點變少。',
        effects: { social: 3, skill: 1, happy: -1 }, money: 0, flagsAdd: ['cooking'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '請就業服務站幫忙找正職',
        result: '服務人員陪你改履歷、練習面試。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 65, result: '第四次面試，對方說：「下星期可以來上班嗎？」', effects: { finance: 3, skill: 2, happy: -1 }, money: 0, flagsAdd: ['job_office', 'helped_back'], flagsRemove: [] },
          { chance: 35, result: '還沒有找到。服務人員說：「空了一段時間，本來就比較難，我們繼續試。」', effects: { skill: 2, literacy: 1, happy: -2 }, money: 0, flagsAdd: ['asks_help'], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '覺得被催，回房間關上門',
        result: '門關上時，你其實也很難過。那個晚上，全家都沒有睡好。',
        effects: { social: -4, happy: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_267', ageMin: 23, ageMax: 60,
    title: '房間裡的窗簾',
    text: '窗簾好幾個月沒有拉開。你很想出門，身體卻好重。媽媽在門外說：「我陪你去找人聊聊，好嗎？」',
    conditions: { flagsAll: ['stay_low'] },
    weight: 70, once: true, follow: true,
    choices: [
      {
        text: '去看醫生和心理師',
        result: '醫生說，這和感冒一樣需要治療。你花了好幾個月，慢慢有了力氣。',
        effects: { happy: 6, health: 2, social: 1 }, money: -1, flagsAdd: ['asks_help', 'comeback'], flagsRemove: ['stay_low'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先陪家人散步，一天十分鐘',
        result: '第一天走到巷口就想回家。第三十天，你跟賣豆花的阿姨說了早安。',
        effects: { health: 3, social: 3, happy: 2, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: ['stay_low'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '再等等，還不想說',
        result: '媽媽說：「沒關係，我明天再問你。」她真的每天都來。日子過得很慢。',
        effects: { social: -1, happy: -2, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_268', ageMin: 26, ageMax: 44,
    title: '爸媽說要退休了',
    text: '爸爸的背彎了一點。他說：「我們要退休了，以後能幫你的會變少。」',
    conditions: { flagsAll: ['stay_home'] },
    weight: 60, once: true, follow: true,
    choices: [
      {
        text: '重新開始找正職',
        result: '履歷上有一段空白，你老實說明，也說了這段時間學到什麼。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 55, result: '有一位主管願意給你機會。薪水比同學低，你卻很珍惜。', effects: { skill: 3, finance: 3, happy: -1 }, money: 0, flagsAdd: ['job_service'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['stay_long'] }, chance: -15 }, { conditions: { flagsAll: ['stay_verylong'] }, chance: -15 }] },
          { chance: 45, result: '這次沒有錄取。你把寄出的履歷畫成表格，明天再寄五封。', effects: { literacy: 2, happy: -3 }, money: 0, flagsAdd: [], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['stay_long'] }, chance: 15 }, { conditions: { flagsAll: ['stay_verylong'] }, chance: 15 }] }
        ],
        delayedEffects: []
      },
      {
        text: '參加職業訓練，學一技之長',
        result: '你和二十歲的同學一起練習接電線，手上多了好幾個水泡。結訓後，師傅收你當助手。',
        effects: { skill: 5, finance: 2, health: -2 }, money: 0, flagsAdd: ['job_electrician', 'helped_back', 'comeback'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先做兼職，照顧自己的零用錢',
        result: '收入不多，你開始有固定出門的時間，也認識了同事。',
        effects: { social: 3, finance: 2, health: -1 }, money: 0, flagsAdd: ['job_parttime'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先用家裡的存款過日子',
        result: '生活跟以前差不多。你看到媽媽把旅行的計畫，悄悄收進抽屜。',
        effects: { happy: 1, social: -2, finance: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_269', ageMin: 28, ageMax: 60,
    title: '就業服務站的那張椅子',
    text: '你在門口走了三圈才進去。服務人員倒了一杯水：「不用急，我們一步一步來。」',
    conditions: { flagsAll: ['stay_home'] },
    weight: 60, once: false, gap: 5, follow: true,
    choices: [
      {
        text: '把握機會，應徵正職',
        result: '你練習了好多次自我介紹。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '你錄取了！第一個月好累，第二個月開始有人找你一起吃午餐。', effects: { social: 3, skill: 3, health: -2 }, money: 0, flagsAdd: ['job_office', 'helped_back', 'comeback'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['stay_long'] }, chance: -15 }, { conditions: { flagsAll: ['stay_verylong'] }, chance: -10 }] },
          { chance: 40, result: '還差一點點。對方寫信說，歡迎你明年再來試。', effects: { literacy: 2, skill: 1, happy: -2 }, money: 0, flagsAdd: ['asks_help'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['stay_long'] }, chance: 15 }, { conditions: { flagsAll: ['stay_verylong'] }, chance: 10 }] }
        ],
        delayedEffects: []
      },
      {
        text: '從一週三天的工作開始',
        result: '你選了圖書館的整理工作。書歸位了，你的作息也歸位了，薪水只有一點點。',
        effects: { health: 2, social: 2, skill: 1, finance: -1 }, money: 0, flagsAdd: ['job_parttime', 'helped_back'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '拿了資料，再想想',
        result: '資料放在桌上，過了一個月、兩個月。至少，你知道這扇門在哪裡了。',
        effects: { literacy: 1, happy: -1, skill: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_270', ageMin: 40, ageMax: 58,
    title: '換你照顧他們',
    text: '媽媽住院了。你陪她做檢查、買便當，才發現家裡的存款，已經不夠請人照顧。',
    conditions: { flagsAll: ['stay_home'], flagsNone: ['parents_gone'] },
    weight: 60, once: true, follow: true,
    choices: [
      {
        text: '兼職加照顧，和兄弟姊妹分工',
        result: '你早上打工、下午去醫院。很累，但大家第一次一起排班表。',
        effects: { social: 4, finance: 2, health: -4 }, money: 0, flagsAdd: ['job_parttime', 'care_parents'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '申請長照服務，自己去找正職',
        result: '打 1966 就能問長照服務。居服員來幫忙，你也重新出門找工作。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 55, result: '你找到離醫院不遠的工作，下班就去陪她說話。', effects: { social: 2, skill: 2, finance: 3, health: -2 }, money: 0, flagsAdd: ['job_service', 'helped_back', 'comeback'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['stay_long'] }, chance: -10 }] },
          { chance: 45, result: '工作還沒有著落，照顧的部分先有人幫忙了。你沒有那麼慌了。', effects: { literacy: 3, happy: -1 }, money: 0, flagsAdd: ['asks_help'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['stay_long'] }, chance: 10 }] }
        ],
        delayedEffects: []
      },
      {
        text: '留在家裡全心照顧',
        result: '媽媽常說有你在真好。你的存款越來越少，也越來越少和朋友聯絡。',
        effects: { social: 2, health: -3, finance: -2 }, money: -3, flagsAdd: ['care_parents'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_271', ageMin: 50, ageMax: 64,
    title: '只剩你的家',
    text: '爸媽都離開了。房間好安靜，家裡的支援也停了。桌上有一封信：「慢慢來，我們相信你。」',
    conditions: { flagsAll: ['stay_home'], flagsNone: ['parents_gone'] },
    weight: 90, once: true, follow: true,
    choices: [
      {
        text: '把信收好，去找工作',
        result: '你哭了好幾天，然後穿上乾淨的襯衫。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 50, result: '社區的廚房需要人手，大家教你切菜，也陪你說話。', effects: { social: 4, skill: 2, finance: 3, health: -2 }, money: 15, flagsAdd: ['parents_gone', 'job_service', 'comeback'], flagsRemove: [] },
          { chance: 50, result: '找了幾個地方都還沒有回音。里長幫你介紹了半天的工作。', effects: { social: 2, finance: 2, happy: -2 }, money: 15, flagsAdd: ['parents_gone', 'job_parttime'], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '請社工和親友一起想辦法',
        result: '社工陪你把帳單一張張攤開，也幫你申請補助和訓練課程。',
        effects: { literacy: 3, social: 3, happy: -1 }, money: 15, flagsAdd: ['parents_gone', 'asks_help', 'accept_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先靠留下來的存款生活',
        result: '你照原本的樣子過日子。存款簿的數字，一頁比一頁小。',
        effects: { happy: -3, health: -1, finance: -2 }, money: 15, flagsAdd: ['parents_gone'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_272', ageMin: 24, ageMax: 62,
    title: '領到薪水的那個晚上',
    text: '重新工作一段時間了。你看著薪水單，想起那些不敢出門的日子。',
    conditions: { flagsAll: ['stay_back'] },
    weight: 70, once: true, follow: true,
    choices: [
      {
        text: '請家人吃一頓飯，說謝謝',
        result: '爸爸一直夾菜給你，眼睛紅紅的。這頓飯花掉你三天的薪水。',
        effects: { social: 5, happy: 4 }, money: -0.4, flagsAdd: ['family_time', 'comeback'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '報名進修，讓自己站得更穩',
        result: '下班後再上課，好累。你發現落後的部分，真的可以慢慢追上。',
        effects: { skill: 5, finance: 1, health: -2 }, money: -1.5, flagsAdd: ['comeback', 'self_study'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '從半天工作轉成正職',
        requires: { flagsAll: ['job_parttime'] }, lockedText: '現在不是半天工作',
        result: '主管說：「早就想問你了。」你的責任變多，休息變少，收入也穩定了。',
        effects: { finance: 4, skill: 2, health: -2 }, money: 0, flagsAdd: ['job_office', 'comeback'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '陪另一個在家很久的人出門',
        result: '你陪他走進就業服務站，自己請了半天假。你說：「我也在門口走了三圈。」',
        effects: { social: 5, happy: 3 }, money: -0.2, flagsAdd: ['kind_heart', 'comeback'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_273', ageMin: 65, ageMax: 65, milestone: 'retire',
    title: '六十五歲的早晨',
    text: '同年的朋友都在辦退休。你的生活看起來沒有變，但你也想替以後的日子做一點安排。',
    conditions: { flagsAll: ['stay_home'] },
    weight: 1000, once: true,
    choices: [
      {
        text: '去區公所問清楚可以申請的補助',
        result: '承辦人員一項一項說明。領到的錢不多，三餐和看病比較不用擔心了。',
        effects: { literacy: 3, finance: 2, happy: -1 }, money: 0, flagsAdd: ['job_retired', 'accept_help'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '到社區據點幫忙，也交朋友',
        result: '你負責擺椅子、泡茶。有人問：「你明天還會來嗎？」回家時腰有點痠。',
        effects: { social: 6, happy: 4, health: -1 }, money: 0, flagsAdd: ['job_retired', 'volunteer'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '照原來的步調過日子',
        result: '你還是一個人吃飯、看電視。窗外的樹長高了好多。',
        effects: { happy: 1, social: -2 }, money: 0, flagsAdd: ['job_retired'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_274', ageMin: 9, ageMax: 60,
    title: '防災包要放什麼',
    text: '新聞提醒大家準備防災包。家裡的大書櫃，好像一推就會晃。',
    conditions: {},
    weight: 12, once: true,
    choices: [
      {
        text: '準備水、乾糧、手電筒，也固定書櫃',
        result: '花了一個週末和一點錢，手還被螺絲刮了一下。防災包就放在門邊。',
        effects: { literacy: 3, skill: 1, happy: -1 }, money: -0.2, flagsAdd: ['quake_ready'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先和家人約好集合地點，練習一次',
        result: '你們練習趴下、掩護、穩住，笑成一團。書櫃還沒有固定。',
        effects: { social: 3, literacy: 2, health: -1 }, money: 0, flagsAdd: ['quake_ready'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '以後再說，先去玩',
        result: '你度過了開心的週末。書櫃還是會晃。',
        effects: { happy: 3, literacy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_275', ageMin: 12, ageMax: 75,
    title: '搖晃的那一刻',
    text: '深夜，床開始左右搖晃，杯子掉到地上。是地震！',
    conditions: {},
    weight: 12, once: true,
    choices: [
      {
        text: '趴下、掩護、穩住，躲到桌子下',
        result: '你抓住桌腳，心跳好快。搖晃停了，你才慢慢爬出來。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '只有幾個杯子破了，你和家人都平安。', effects: { literacy: 2, happy: -1 }, money: 0, flagsAdd: ['quake_felt'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['quake_ready'] }, chance: 30 }] },
          { chance: 40, result: '櫃子倒下來，壓壞了電腦。還好你躲在桌下，人沒有受傷。', effects: { literacy: 2, happy: -3 }, money: -2, flagsAdd: ['quake_felt'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['quake_ready'] }, chance: -30 }] }
        ],
        delayedEffects: []
      },
      {
        text: '先衝到廚房關瓦斯',
        result: '地板像在跳舞，你差點站不穩。離火源遠的時候，應該先保護自己。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 60, result: '你撞到桌角，瘀青了好幾天。', effects: { health: -3, literacy: 2 }, money: 0, flagsAdd: ['quake_felt'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['quake_ready'] }, chance: 20 }] },
          { chance: 40, result: '架上的東西掉下來，打到你的肩膀，縫了三針。', effects: { health: -6, literacy: 2 }, money: -0.5, flagsAdd: ['quake_felt'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['quake_ready'] }, chance: -20 }] }
        ],
        delayedEffects: []
      },
      {
        text: '趕快往外面跑',
        result: '樓梯間很暗，大家擠在一起。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 55, result: '你扭到腳，也嚇壞了。後來才知道，搖晃時在室內先掩護比較安全。', effects: { health: -4, literacy: 3, happy: -1 }, money: 0, flagsAdd: ['quake_felt'], flagsRemove: [] },
          { chance: 45, result: '門口的玻璃碎片割傷了腳。你在醫院裡，把正確的動作記了下來。', effects: { health: -6, literacy: 3 }, money: -0.3, flagsAdd: ['quake_felt'], flagsRemove: [] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_276', ageMin: 12, ageMax: 76,
    title: '搖完以後',
    text: '餘震還沒有完全停。電話打不通，走廊有一點怪味道。',
    conditions: { flagsAll: ['quake_felt'] },
    weight: 14, once: true,
    choices: [
      {
        text: '打開門窗，檢查瓦斯，不開電燈',
        result: '瓦斯管真的鬆了。你關掉開關，在樓下等人來修，吹了三個小時的風。',
        effects: { literacy: 4, skill: 1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '去敲獨居鄰居的門',
        result: '奶奶坐在地上發抖。你陪她等到天亮，自己一夜沒睡。',
        effects: { social: 5, health: -2 }, money: 0, flagsAdd: ['kind_heart'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '傳訊息報平安，到空地集合',
        result: '大家用訊息互相確認，讓電話留給需要救援的人。晚上好冷，你忘了帶外套。',
        effects: { social: 2, literacy: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '馬上回去整理房間',
        result: '餘震又來了，書掉下來砸到腳。你決定等安全了再收。',
        effects: { health: -3, literacy: 2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_277', ageMin: 31, ageMax: 60,
    title: '越來越安靜的晚餐',
    text: '你和伴侶坐在同一張桌子，各自看著手機。好久沒有好好說話了。',
    conditions: { flagsAll: ['partner'] },
    weight: 10, once: true,
    choices: [
      {
        text: '約定每週一個晚上，只聽對方說',
        result: '第一次很尷尬，第二次有人哭了。你推掉了不少工作。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 68, result: '慢慢地，晚餐又有了笑聲。', effects: { social: 5, happy: 3, finance: -1 }, money: 0, flagsAdd: ['family_time'], flagsRemove: [] },
          { chance: 32, result: '你們說出了真心話，也發現彼此想要的生活不一樣了，決定和平分開。', effects: { social: -2, happy: -4, literacy: 1 }, money: 0, flagsAdd: ['separated'], flagsRemove: ['partner', 'married'], split: 30 }
        ],
        delayedEffects: []
      },
      {
        text: '一起去找諮商師',
        result: '諮商師請你們輪流說，不打斷。好幾次你都想站起來走掉。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 78, result: '你們學會吵架時先停十分鐘。', effects: { social: 5, happy: 2 }, money: -2, flagsAdd: ['asks_help'], flagsRemove: [] },
          { chance: 22, result: '最後你們決定分開，也學會好好說再見。', effects: { social: 1, happy: -3 }, money: -2, flagsAdd: ['asks_help', 'separated'], flagsRemove: ['partner', 'married'], split: 30 }
        ],
        delayedEffects: []
      },
      {
        text: '坐下來談，和平分開',
        result: '你們依照協議分配存款和東西，在門口互相說謝謝。這段感情結束了，但它曾經很真實。',
        effects: { happy: -4, social: -3, literacy: 2 }, money: 0, split: 30, flagsAdd: ['separated'], flagsRemove: ['partner', 'married'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '先不說，忙自己的事',
        result: '日子照常過，安靜也照常。心裡有一個地方，一直空空的。',
        effects: { finance: 2, social: -4, happy: -3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_278', ageMin: 31, ageMax: 62,
    title: '兩個家的行事曆',
    text: '你和孩子的另一位家長分開住了。孩子問：「那我的生日，要在哪裡過？」',
    conditions: { flagsAll: ['separated', 'child'] },
    weight: 80, once: true, follow: true,
    choices: [
      {
        text: '輪流照顧，一起訂行事曆',
        result: '孩子有兩支牙刷、兩個書包。你們常常要改時間，但不在他面前吵架。',
        effects: { social: 4, literacy: 1, health: -2 }, money: 0, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '孩子主要跟你住，另一位常來陪',
        result: '你一個人接送、煮飯、簽聯絡簿，累得坐著也會睡著。孩子常常抱你一下。',
        effects: { social: 4, health: -4, finance: -1 }, money: -3, flagsAdd: ['family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '孩子主要跟對方住，你每週陪他',
        result: '你把每個星期六都留給他。送他回去的路上，車裡特別安靜。',
        effects: { social: 2, happy: -3, health: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_279', ageMin: 34, ageMax: 80,
    title: '有人約你喝茶',
    text: '社區課程上認識的人，笑起來很溫暖。他問你，要不要一起去喝杯茶。',
    conditions: { flagsAny: ['separated', 'widowed'], flagsNone: ['partner'] },
    weight: 25, once: true,
    choices: [
      {
        text: '慢慢認識，再試一次',
        result: '你們花了很久才牽起手。要重新配合另一個人的習慣，有時也會鬧彆扭。',
        effects: { social: 5, happy: 5, finance: -1, health: -1 }, money: 0, flagsAdd: ['partner'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '當談得來的朋友',
        result: '你們每個月爬一次山。這樣的距離，剛剛好。',
        effects: { social: 4, happy: 2, skill: -1 }, money: 0, flagsAdd: ['good_friend'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '享受一個人的生活',
        result: '你把週末留給自己：看展覽、煮麵、睡午覺。偶爾有點安靜，大多數時候很自在。',
        effects: { happy: 4, health: 1, social: -1 }, money: 0, flagsAdd: ['single_happy'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_280', ageMin: 68, ageMax: 84,
    title: '枕頭旁邊的位置',
    text: '陪你走了好多年的伴侶，在一個安靜的早晨離開了。衣櫃裡，還有他的味道。',
    conditions: { flagsAll: ['partner'] },
    weight: 12, once: true,
    choices: [
      {
        text: '請家人和朋友陪你說說他',
        result: '大家說起他的糗事，你邊哭邊笑。想念不會不見，會慢慢變得溫暖。',
        effects: { social: 4, happy: -5 }, money: 0, flagsAdd: ['widowed'], flagsRemove: ['partner', 'married'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '重新安排每天的生活',
        result: '你學會自己換燈泡，早上去公園，晚上寫日記給他。一開始很難，後來有了新的節奏。',
        effects: { health: 1, skill: 2, happy: -4 }, money: 0, flagsAdd: ['widowed', 'single_happy'], flagsRemove: ['partner', 'married'],
        probability: [],
        delayedEffects: []
      },
      {
        text: '找心理師或支持團體',
        result: '同樣失去伴侶的人圍坐一圈，不用解釋，大家都懂。',
        effects: { social: 3, happy: -3 }, money: -1, flagsAdd: ['widowed', 'asks_help'], flagsRemove: ['partner', 'married'],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_281', ageMin: 38, ageMax: 56,
    title: '爸媽想談以後的事',
    text: '爸爸拿出一張紙：「有些事，趁大家都好好的，先說清楚。」兄弟姊妹互相看了一眼。',
    conditions: { flagsNone: ['parents_gone'] },
    weight: 8, once: true, shared: true,
    choices: [
      {
        text: '陪爸媽把想法寫成遺囑',
        result: '你們請教了懂法律的人，跑了兩趟。說完後，爸爸輕鬆地去泡了一壺茶。',
        effects: { literacy: 3, social: 3, happy: -1 }, money: -0.5, flagsAdd: ['will_talk'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '全家先開會，聽每個人的想法',
        result: '有人在意房子，有人擔心誰來照顧。會開得很久，至少沒有人把話悶在心裡。',
        effects: { social: 4, literacy: 1, health: -1 }, money: 0, flagsAdd: ['will_talk'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不想談，換個話題',
        result: '你怕想到那一天。爸爸把紙摺好，放回抽屜。',
        effects: { happy: 1, social: -2 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_282', ageMin: 56, ageMax: 66,
    title: '老家的鑰匙',
    text: '爸媽都離開了，留下老房子、一點存款，還有一些沒有付完的帳單。兄弟姊妹坐在客廳裡。',
    conditions: { flagsNone: ['parents_gone', 'stay_home'] },
    weight: 20, once: true, shared: true,
    choices: [
      {
        text: '大家一起商量怎麼分',
        result: '你們先還清帳單和稅，再一項一項談。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 70, result: '有人要房子，有人拿存款，你分到一些錢和爸爸的手錶。', effects: { social: 3, happy: -3, literacy: 1 }, money: 50, flagsAdd: ['parents_gone'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['will_talk'] }, chance: 22 }] },
          { chance: 30, result: '為了房子，你們好幾年沒有一起過年。你分到了錢，心裡卻空空的。', effects: { social: -6, happy: -5 }, money: 42, flagsAdd: ['parents_gone'], flagsRemove: [], adjust: [{ conditions: { flagsAll: ['will_talk'] }, chance: -22 }] }
        ],
        delayedEffects: []
      },
      {
        text: '依照法律的規定平均分',
        result: '子女原則上每個人分到的一樣多。手續跑了半年，老房子賣掉那天，你在門口站了很久。',
        effects: { literacy: 3, happy: -4, health: -1 }, money: 45, flagsAdd: ['parents_gone'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '依照爸媽的遺囑來辦',
        requires: { flagsAll: ['will_talk'] }, lockedText: '爸媽沒有事先說好',
        result: '每個人都分到一封信。照顧爸媽最多的姊姊拿到房子，大家都點了頭。',
        effects: { social: 4, literacy: 2, happy: -3 }, money: 38, flagsAdd: ['parents_gone'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '接下老房子，負責整修和貸款',
        result: '你保住了回憶，也接下剩下的貸款、稅金和漏水的屋頂。',
        effects: { happy: -1, finance: 2, health: -2 }, money: -20, flagsAdd: ['parents_gone'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_283', ageMin: 69, ageMax: 83,
    title: '寫給家人的一封信',
    text: '你想起以前爸媽的事，也想讓家人以後少一點煩惱。',
    conditions: {},
    weight: 10, once: true,
    choices: [
      {
        text: '把財產和心願寫清楚，請人見證',
        result: '你照著規定的方式寫好遺囑。花了一點錢，心裡像整理完一個大抽屜。',
        effects: { literacy: 3, finance: 2, social: 1 }, money: -0.5, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '找大家回來，當面說',
        result: '孩子說不想聽這個，後來還是坐下來。說完後，大家一起包了水餃。',
        effects: { social: 5, happy: 1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '寫下回憶，不談財產',
        result: '你寫了三十頁，手好痠。家人搶著看你年輕時的糗事，分東西的事還沒有人知道。',
        effects: { happy: 4, skill: 1, literacy: -1, health: -1 }, money: 0, flagsAdd: ['life_story'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_284', ageMin: 22, ageMax: 62,
    title: '彩券行的紅燈籠',
    text: '新聞說頭獎有好幾億。彩券行門口排著長長的隊伍。',
    conditions: { flagsNone: ['bet_addict', 'bet_quit'] },
    weight: 8, once: true, shared: true,
    choices: [
      {
        text: '花一百元，買一個小小的夢',
        result: '你和家人討論中獎後要做什麼，笑了一整晚。隔天對號碼，一個都沒中。',
        effects: { happy: 3, social: 1, finance: -1 }, money: -0.01, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '不排隊，把錢存起來',
        result: '朋友笑你沒有夢想。你在本子上寫：頭獎的機會，比被雷打到還小。',
        effects: { finance: 3, literacy: 1, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '拿兩萬元買，想要翻身',
        result: '你買了厚厚一疊，手心都是汗。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 96, result: '中了幾張小獎，加起來一千元。剩下的錢，都變成了廢紙。', effects: { finance: 3, happy: -4 }, money: -1.9, flagsAdd: [], flagsRemove: [] },
          { chance: 4, result: '中了十萬元！你好開心，馬上想：「再買多一點，會不會更多？」', effects: { happy: 5, finance: -3 }, money: 8, flagsAdd: ['bet_itch'], flagsRemove: [] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_285', ageMin: 23, ageMax: 48,
    title: '群組裡的賺錢截圖',
    text: '朋友傳來截圖：「虛擬貨幣三天賺一倍！」也有人每天買賣股票，說不用上班了。',
    conditions: { flagsNone: ['bet_addict', 'bet_quit'] },
    weight: 8, once: true, shared: true,
    choices: [
      {
        text: '看懂風險，不參加',
        result: '群組裡天天有人炫耀，你有時會羨慕。你也發現，賠錢的人都不說話。',
        effects: { finance: 3, literacy: 3, happy: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '拿一小筆賠得起的錢試試',
        result: '你每天看手機三十次。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 35, result: '賺了五千元，扣掉手續費剩一點點。你決定見好就收。', effects: { finance: 3, literacy: 2, health: -1 }, money: 0.3, flagsAdd: [], flagsRemove: [] },
          { chance: 65, result: '賠了一半。你把它當成學費，刪掉了程式。', effects: { finance: 4, literacy: 2, happy: -2 }, money: -2, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '把存款都投進去，還借了一點',
        result: '數字上上下下，你晚上睡不著。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 25, result: '你賺了二十萬元！心裡有個聲音說：「再一次，就能賺更多。」', effects: { happy: 5, health: -2, finance: -3 }, money: 20, flagsAdd: ['bet_itch'], flagsRemove: [] },
          { chance: 75, result: '一個晚上跌掉大半。錢沒有了，借的錢還是要還。', effects: { happy: -8, finance: 4, health: -3 }, money: -30, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_286', ageMin: 22, ageMax: 60,
    title: '朋友的球賽下注單',
    text: '看球時，朋友說：「有下注才刺激！」他拿出運動彩券，問你要不要一起。',
    conditions: { flagsNone: ['bet_addict', 'bet_quit'] },
    weight: 7, once: true, shared: true,
    choices: [
      {
        text: '單純看球，為喜歡的隊加油',
        result: '你們喊到沒有聲音。朋友輸了錢，下半場都不說話。',
        effects: { happy: 3, social: 1, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '只買一百元，當作娛樂',
        result: '輸了，也就是一杯飲料的錢。你發現自己沒有好好看球，一直在看分數。',
        effects: { happy: 1, finance: -1 }, money: -0.01, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '覺得一定會贏，押三萬元',
        result: '比賽最後三分鐘，你不敢呼吸。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 35, result: '贏了兩萬多元！你開始研究明天的比賽，連晚餐都忘了吃。', effects: { happy: 4, finance: -3, health: -1 }, money: 2.5, flagsAdd: ['bet_itch'], flagsRemove: [] },
          { chance: 65, result: '輸了。你想把錢贏回來，又買了一次，還是輸。', effects: { happy: -5, finance: 2 }, money: -6, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_287', ageMin: 23, ageMax: 68,
    title: '再贏一次就好',
    text: '上次贏錢的感覺，一直留在心裡。手機又跳出通知：「今天加碼！」',
    conditions: { flagsAll: ['bet_itch'] },
    weight: 90, once: true, follow: true,
    choices: [
      {
        text: '把贏來的錢存起來，刪掉程式',
        result: '你的手指停了很久才按下去。之後幾天有點無聊，但是睡得很好。',
        effects: { finance: 5, literacy: 2, happy: -2 }, money: 0, flagsAdd: ['bet_quit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '告訴家人，請他們提醒你',
        result: '家人沒有罵你，幫你把提款卡收好。你有點不自在，也鬆了一口氣。',
        effects: { social: 3, finance: 3, happy: -1 }, money: 0, flagsAdd: ['bet_quit'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '加碼，這次要贏更多',
        result: '贏來的錢全部放進去，還加上自己的存款。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 88, result: '全部輸光了。你想贏回來，越想越停不下來。', effects: { happy: -9, finance: -2, social: -3 }, money: -38, flagsAdd: ['bet_addict'], flagsRemove: [] },
          { chance: 12, result: '又贏了一些。你更相信自己有好運，開始每天下注，後來輸得更多。', effects: { happy: 3, social: -4, finance: -4 }, money: -12, flagsAdd: ['bet_addict'], flagsRemove: [] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_288', ageMin: 23, ageMax: 75,
    title: '抽屜裡的借據',
    text: '家人在抽屜裡找到一張借據。你說：「我只是想把輸的贏回來。」',
    conditions: { flagsAll: ['bet_addict'] },
    weight: 80, once: false, gap: 5, follow: true,
    choices: [
      {
        text: '說出來，去醫院找專業的人幫忙',
        result: '醫生說，停不下來也是一種病，可以治療。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 65, result: '你把錢交給家人保管，每週和支持團體見面。一年後，你帶全家去看海。', effects: { social: 4, happy: 4, finance: 4 }, money: -1, flagsAdd: ['bet_quit', 'asks_help', 'comeback'], flagsRemove: ['bet_addict'] },
          { chance: 35, result: '中間又賭了一次，你自己打電話告訴醫生。他說：「你有打來，就很好。」', effects: { literacy: 2, happy: -2 }, money: -4, flagsAdd: ['asks_help'], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '請家人管錢，自己慢慢改',
        result: '提款卡和密碼都交出去了。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 45, result: '沒有錢下注的日子，你重新開始打球。', effects: { health: 2, social: 2, finance: 3 }, money: 0, flagsAdd: ['bet_quit'], flagsRemove: ['bet_addict'] },
          { chance: 55, result: '你還是找到地方借錢。家人很難過，說需要更多人來幫忙。', effects: { social: -4, happy: -3 }, money: -8, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '再賭一次，贏了就停',
        result: '你把手邊的錢都押了下去。',
        effects: {}, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 93, result: '又輸了。欠的錢變多，家人的眼神也變了。', effects: { happy: -7, social: -5 }, money: -15, flagsAdd: [], flagsRemove: [] },
          { chance: 7, result: '贏了一點，你還是沒有停，一個月後全部輸回去了。', effects: { happy: -4, social: -3 }, money: -8, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_289', ageMin: 38, ageMax: 43,
    title: '孩子放學以後',
    text: '孩子上小學了。老師問：「放學後，誰來接他？」你想起自己小時候的下午。',
    conditions: { flagsAll: ['child'] },
    weight: 95, once: true, follow: true,
    choices: [
      {
        text: '送他去補習班和才藝班',
        result: '孩子學得快，晚餐常常在車上吃。你要多賺一點，也少聽到他說學校的事。',
        effects: { finance: -1, social: -2, skill: 1 }, money: 0, flagsAdd: ['kid_cram'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '送他去安親班',
        result: '作業有人陪、下課有人接，你可以安心上班。孩子說，好想早一點回家。',
        effects: { finance: 1, social: -1, health: 1 }, money: 0, flagsAdd: ['kid_club'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '留在學校參加課後照顧',
        result: '費用不高，他每天和同學跑到滿頭大汗。你得趕在六點前到校門口。',
        effects: { social: 1, finance: 2, health: -1 }, money: 0, flagsAdd: ['kid_care'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '調整工作，自己陪他',
        result: '你們一起煮飯、寫作業、吵架又和好。你的升遷慢了一點。',
        effects: { social: 4, happy: 3, skill: -2 }, money: 0, flagsAdd: ['kid_self', 'family_time'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_290', ageMin: 44, ageMax: 49,
    title: '孩子想換一種下午',
    text: '孩子上國中了，他說：「我可以自己決定放學後做什麼嗎？」',
    conditions: { flagsAny: ['kid_cram', 'kid_club', 'kid_care', 'kid_self'] },
    weight: 40, once: true,
    choices: [
      {
        text: '讓他試試看自己安排，你多陪一點',
        result: '第一個月很亂，第二個月他自己貼了時間表。你少接了兩個案子。',
        effects: { social: 4, happy: 1, finance: -2 }, money: 0, flagsAdd: ['kid_self'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '一起算費用，選一科補習就好',
        result: '他選了數學。省下的錢，你們約好一起去旅行。他的英文要自己加油。',
        effects: { finance: 3, social: 2, literacy: 1, health: -1 }, money: -1, flagsAdd: ['kid_club'], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '照原來的安排，先不要改',
        result: '他點點頭，沒有再說話。成績很穩定，你有點想念他以前講不停的樣子。',
        effects: { skill: 1, social: -3, finance: 1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
  {
    id: 'event_291', ageMin: 50, ageMax: 55,
    title: '孩子的錄取通知',
    text: '孩子考上了大學，全家跳了起來。冷靜下來後，你打開了計算機。',
    conditions: { flagsAll: ['child'] },
    weight: 20, once: true,
    choices: [
      {
        text: '幫他付學費和生活費',
        result: '他可以專心讀書。你的退休計畫，往後延了一點。',
        effects: { social: 3, happy: 3, finance: -1 }, money: -34, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '付學費，生活費請他打工',
        result: '他常常喊累，也學會了記帳。你有時會偷偷多匯一點。',
        effects: { finance: 3, social: 1, health: -1 }, money: -22, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      },
      {
        text: '和他一起申請就學貸款',
        result: '你說：「我也想幫你更多，我們一起想辦法。」他說，這是他自己的投資。',
        effects: { finance: 3, literacy: 2, happy: -2 }, money: -10, flagsAdd: [], flagsRemove: [],
        probability: [],
        delayedEffects: []
      }
    ]
  },
];
