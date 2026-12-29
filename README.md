# 我的人生我選擇

給台灣國小五、六年級學生的網頁人生體驗遊戲。玩家從出生走到晚年（一般是 85 歲，健康長期很差會提早一些），在每個選擇裡體驗取捨，看見早期習慣怎麼影響後來的人生。沒有標準答案，讀書、技職、創業、藝術、運動、照顧家庭、做志工都可以有幸福的結局。

- 三種長度：快速版 30 題、期末標準版 55 題、完整版 80 題
- 老師可以建立班級代碼，讓全班從同一個起點出發；不用代碼也能自己選卡或隨機抽卡
- 每個階段選一次「生活重心」；六項狀態（含識讀力）；現金、存款、投資、負債分開記
- 結局有一組不含姓名的短代碼，老師頁可以彙整全班的結果
- 放學後的安排、公私立學雜費、就學貸款、半工半讀、進修部與兵役，都會影響後面的人生
- 抽菸、喝酒、賭博與在家休息是會持續好幾年的狀態，每年影響健康與金錢，也都有好轉的機會
- 不用登入、不收集資料、不連接外部服務；進度只存在瀏覽器裡
- 純 HTML／CSS／JavaScript，不需要安裝或建置

## 開啟遊戲

**本機**：下載整個專案，直接用瀏覽器打開 `index.html`。

**GitHub Pages**：到 repo 的 Settings → Pages，Source 選 `Deploy from a branch`，分支選 `main`、資料夾選 `/ (root)`，按 Save。一兩分鐘後就能用 `https://你的帳號.github.io/my-life-my-choice/` 開啟。

## 上課怎麼用

1. 首頁按「老師討論頁」，選遊玩長度，並指定要全班相同的起始卡（角色性別、生活地區、家庭背景、興趣天賦）。沒指定的由代碼決定。
2. 把 8 碼班級代碼或連結（`…/index.html#class=…`）給學生。學生在首頁按「輸入班級代碼」也可以。
3. 同代碼的起點、共同事件、選項順序和運氣都相同，只差在各自的重心與選擇。男生服役時，兵役題會換掉 19～35 歲的兩三題共同題。
4. 玩完後，學生把結局代碼交給老師。老師貼到「彙整全班結局」，就能看到結局分布、平均狀態與資產分布。資料只存在老師那台裝置。
5. 老師頁另有 10 題討論問題與「課綱對照」，學生的遊戲畫面不會出現課綱用語。

| 長度 | 題數 | 進入遊戲後的畫面數 | 估計時間 |
| --- | --- | --- | --- |
| 快速版 | 30 | 69 | 約 13 分鐘 |
| 期末標準版 | 55 | 119 | 約 21 分鐘 |
| 完整版 | 80 | 169 | 約 29 分鐘 |

畫面數＝題目與結果各一頁，加上 8 次階段畫面和 1 頁結局；開局另外約 3～4 頁。時間以每分鐘讀 350 字、每題想 5 秒推算，沒有經過學生實測。

## 檔案

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 入口 |
| `css/style.css` | 樣式 |
| `js/game.js` | 引擎（抽題、結算、存檔）與畫面、插圖 |
| `data/events.js` | **所有事件**、職業表、人生標記名稱 |
| `data/endings.js` | 所有結局 |
| `tools/check-events.mjs` | 事件檢查工具 |
| `tools/simulate.mjs` | 模擬上千個人生，檢查平衡 |

## 新增一個事件

1. 打開 `data/events.js`，捲到最下面，找到最後的 `];`。
2. 把下面的範例貼在 `];` 的**前一行**，改成你的內容，`id` 換成沒用過的代號。
3. 執行檢查工具，看到「全部通過檢查」就完成了。不需要修改其他程式。

```js
  {
    id: 'event_292', ageMin: 10, ageMax: 12,
    title: '雨天的球場',
    text: '約好要打球，天空卻下起大雨。隊友問你：「還去嗎？」',
    conditions: { flagsAny: ['sport_team', 'exercise_habit'] },
    weight: 10, once: true,
    choices: [
      {
        text: '改到室內練體能',
        result: '沒有比賽那麼好玩，但大家的默契變好了，回家時全身痠痛。',
        effects: { health: 3, social: 2, happy: -1 }, money: 0, flagsAdd: ['exercise_habit'], flagsRemove: [],
        probability: [],
        delayedEffects: [
          { years: 30, title: '身體記得的事', text: '小時候的運動習慣，讓你中年時體力不錯。', conditions: { flagsAll: ['exercise_habit'] }, effects: { health: 4 }, money: 0, flagsAdd: [], flagsRemove: [] }
        ]
      },
      {
        text: '冒雨去打',
        result: '你們在雨中追著球跑。',
        effects: { happy: 3 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [
          { chance: 70, result: '回家沖了熱水澡，平安無事。', effects: { social: 2 }, money: 0, flagsAdd: [], flagsRemove: [] },
          { chance: 30, result: '地板太滑，你扭傷了腳，休息了兩個星期。', effects: { health: -5 }, money: -0.1, flagsAdd: [], flagsRemove: [] }
        ],
        delayedEffects: []
      },
      {
        text: '在家看書、傳訊息聊天',
        result: '你看完一本小說，身體沒有動到，但心情很放鬆。',
        effects: { skill: 2, happy: 2, health: -1 }, money: 0, flagsAdd: [], flagsRemove: [],
        probability: [], delayedEffects: []
      }
    ]
  },
```

### 事件欄位

| 欄位 | 說明 |
| --- | --- |
| `id` | 不重複的英文代號。發布後不要再改，舊存檔會用到 |
| `ageMin`、`ageMax` | 可以出現的年齡（0～85） |
| `title`、`text` | 標題與內容。內容建議 60 字以內 |
| `conditions` | 出現條件；沒有條件寫 `{}` |
| `weight` | 抽取權重，一般是 10；越大越常出現 |
| `once` | `true` 一生只出現一次；`false` 至少隔 8 年可以再出現 |
| `choices` | 2～4 個選項 |
| `shared` | （選填）`true` 表示雖然有條件，仍可以排成全班的共同題（不會排進「回應過去選擇」的位置）；條件不符的人會換成別題 |
| `gap` | （選填）`once: false` 的事件至少隔幾年再出現，預設 8 |
| `follow` | （選填）`true` 表示接續前面選擇的事件（例如借了學貸後收到帳單），條件符合時會優先出現 |
| `milestone` | （選填）里程碑：`after_school`、`after_junior`、`hs_choice`、`hs_type`、`after_hs`、`uni_type`、`major`、`study_money`、`after_grad`（畢業之後）、`first_job`、`partner`、`child`、`home`、`retire`、`final`；男生另有 `service_start`、`service_duty`、`service_skill`。條件符合時一定會遇到，同一個里程碑可以有很多版本，年齡範圍要包含該時刻 |

### 選項欄位

| 欄位 | 說明 |
| --- | --- |
| `text` | 選項文字，建議 20 字以內 |
| `result` | 選擇後發生的事，請寫出「得到什麼、付出什麼」 |
| `effects` | 狀態變化，每項 -20～20，一般用 1～6。`health` 健康、`skill` 學習與技能、`literacy` 識讀力、`social` 人際、`happy` 快樂、`finance` 財務觀念 |
| `money` | 金錢變化，單位萬元：`0.1` 是一千元，`-6` 是花六萬元。收入進現金；花費先用現金，不夠用存款補，再不夠才變負債 |
| `accounts` | （選填）直接指定帳戶：`{ cash, save, invest, debt }`，例如 `{ debt: 5 }` 是多欠五萬 |
| `transfer` | （選填）搬動錢：`{ from: 'save', to: 'invest', percent: 40 }` |
| `split` | （選填）分開時依協議分出去的存款與投資百分比（1～60） |
| `relief` | （選填）債務協商，減少負債的百分比。一生最多 2 次，並會讓信用受損 |
| `house` | （選填）買房，寫房價（萬元），會算進淨資產 |
| `healthCap` | （選填）改變健康上限：`-10` 是受傷，`8` 是復健恢復 |
| `flagsAdd`、`flagsRemove` | 新增、移除人生標記 |
| `probability` | 機率結果；不需要就寫 `[]`。各結果的 `chance` 加起來要是 100。結果會接在 `result` 後面，選項本身的效果也會發生 |
| `delayedEffects` | 幾年後（`years`）才發生的影響；可加 `conditions`，到時候符合才發生 |
| `requires`、`lockedText` | （選填）選這個選項的條件，以及不符合時顯示的說明。至少要有一個選項沒有 `requires` |
| `loan` | （選填）貸款：`{ name: '創業貸款', amount: 60, rate: 3, years: 7 }`，之後每年自動還本息 |
| `insurable` | （選填）`true` 表示有保險時，這筆花費由保險分擔 65% |

機率結果裡還可以用 `adjust`，讓以前的習慣改變機會：`adjust: [{ conditions: { flagsAll: ['driving_safe'] }, chance: -25 }]`。

### 條件寫法

可以同時寫好幾項，全部符合才算成立：

```js
conditions: {
  flagsAll: ['child'],                     // 全部都要有
  flagsAny: ['job_nurse', 'job_social'],   // 至少有一個
  flagsNone: ['credit_debt'],              // 都不能有
  stats: { health: { max: 40 }, skill: { min: 60 } },
  money: { min: 50 },                      // 現金＋存款－負債（萬元）
  assets: { min: 200 },                    // 再加上投資
  accounts: { debt: { max: 10 } }          // 單一帳戶
}
```

### 人生標記

標記是自己取的英文名稱，例如 `exercise_habit`，現有的可以在 `data/events.js` 上方查到。要讓學生看到中文名稱，就在 `GAME_FLAGS` 加一行。

這些開頭的標記同時只會有一個，新的會取代舊的：`job_`（職業）、`edu_`（學歷）、`home_`（居住）、`track_`（高中職類別）、`study_`（正在念書）、`major_`（專長）、`focus_`（生活重心）、`after_`（放學後的安排，到國中畢業）、`way_`（大專就學方式）、`smoke_`、`drink_`、`bet_`（菸、酒、賭博習慣）、`kid_`（自己孩子放學後的安排）。

- 起始卡：`region_north`、`region_central`、`region_south`、`region_east`；`family_dual`、`family_shop`、`family_three`、`family_farm`、`family_public`、`family_single`、`family_new`、`family_grand`；`talent_sport`、`talent_art`、`talent_read`、`talent_maker`、`talent_tech`、`talent_care`
- 生活重心（只在該階段有）：`focus_study`、`focus_health`、`focus_people`、`focus_hobby`、`focus_rest`、`focus_money`
- 持續狀態：`addict_phone` 手機成癮、`burnout` 過勞、`injury` 舊傷、`chronic` 慢性病、`disabled` 行動不便、`debt_spiral` 債務螺旋、`credit_bad` 信用受損、`isolated` 孤單太久；另有 `hospitalized`（住過院）、`separated`（分開生活）。事件可以拿它們當條件，也能用 `flagsRemove` 讓狀態好轉
- 性別：`gender_m`、`gender_f`；服完兵役 `served`
- 放學後：`after_cram`、`after_club`、`after_care`、`after_free`；國中 `after_cram2`、`after_night2`、`after_self2`
- 學校與就學方式：`hs_public`、`hs_private`、`hs_night`、`hs_loan`；`uni_public`、`uni_private`；`way_family`、`way_loan`、`way_work`、`way_night`；還清學貸 `loan_done`
- 習慣：`smoke_none`、`smoke_some`、`smoke_daily`、`smoke_quit`；`drink_none`、`drink_some`、`drink_heavy`、`drink_quit`；`bet_itch`、`bet_addict`、`bet_quit`
- 在家休息：`stay_home`（狀態）、`stay_low` 提不起勁、`stay_tight` 家裡存款快用完、`stay_long`／`stay_verylong` 滿 5／10 年、`stay_back` 重新出發、`stay_broke` 長期靠家人且存款用完。加上任何 `job_` 就會結束在家休息
- 家庭：`separated` 分開、`widowed` 喪偶、`parents_gone` 爸媽過世、`will_talk` 事先談過；`kid_cram`、`kid_club`、`kid_care`、`kid_self`
- 學歷（23 歲起，進修部 24 歲）：`edu_highschool`、`edu_vocational`、`edu_training`、`edu_tech`、`edu_university`、`edu_master`

新增職業時，在 `GAME_JOBS` 加一行年收入，再用 `flagsAdd: ['job_你的職業']` 讓玩家得到它。

## 檢查工具

需要 Node.js 18 以上，不用安裝套件。

```bash
node tools/check-events.mjs
```

每個選項都要有取捨，只有好處的選項會出現提醒。會檢查 id 重複、欄位缺少、年齡範圍、選項數量、機率總和、數值範圍，以及條件引用的標記和職業是否存在，並指出事件 id。語法錯誤會指出行數與最接近的事件。

```bash
node tools/simulate.mjs
```

模擬 1,440 個人生（3 種長度 × 12 種玩法 × 40 次），列出資產、狀態、家庭背景差距、投資報酬、畫面數與結局分布，並核對每個階段的收支、學雜費、兵役年份與退休年齡。最後會用同一批種子，比較課後安排、性別、公私立與就學方式的差距，以及抽菸、喝酒、在家休息、孩子課後安排與賭博各組的差距。加上 `fast`（`node tools/simulate.mjs 40 fast`）會略過最後這幾組。

事件寫錯時，遊戲會跳過那個事件，並在首頁和老師頁列出 id。少逗號這類語法錯誤會讓整個檔案讀不到，這時遊戲會顯示說明畫面。

## 抽題與存檔

- 每個階段約有三分之二是「共同題」，只由種子決定，同種子的全班會遇到相同事件；其餘是依過去選擇出現的「回響題」。
- 同一事件至少隔 8 年才會再出現；用字相似的事件不會緊接出現。兩者都自動判斷，不用替事件分類。
- 要讓全班題目相同，所有人要用同一版事件庫。起始卡與結局只能往後加，舊代碼才讀得出來。
- 存檔會記錄遊戲與事件庫版本，以及已排好的題目。新增事件後舊存檔可以繼續；事件被移除時會在原位置換一題。1.0 到 3.1 版的存檔會自動轉換；舊存檔沒有設定性別，所以不會遇到兵役。2.0 版的班級代碼仍可輸入，但抽到的題目會依新版事件庫。
- 健康低於 25、快樂低於 35 或人際低於 32 時，只會得到 `hard: true` 的結局。
- 每年結算一次收入、生活費、房租、保險、貸款、利息與投資。金額是方便教學的概估，以現在的物價計算，沒有計入通貨膨脹。

## 金額與制度的依據

**教學估計**：薪水、房價、生活費、課後安排費用、學雜費與補助後的自付額，都是方便比較的概估，每年、每校、每個縣市都不同。要調整時，改 `js/game.js` 的 `ROUTINES`（課後安排）、`TUITION`（學雜費區間）、`HABITS`（菸酒賭博的開銷與影響）、`KID_CARE`（孩子課後費用）和 `data/events.js` 的 `GAME_JOBS`（薪水）。

**依制度寫的部分**（2026 年 12 月查證，上課前請再確認有沒有修法）：

| 項目 | 遊戲裡的寫法 |
| --- | --- |
| 退休 | 法定退休年齡 65 歲，可和雇主談好繼續工作；退休金 65 歲起領，晚領每年多 4%，最多 20% |
| 投票 | 公投 18 歲、選舉 20 歲（選舉年齡下修有修法討論） |
| 兵役 | 男生一年義務役；替代役需符合家庭因素等法定條件。遊戲沒有放宗教因素與免役 |
| 就學貸款 | 在學時利息由政府補助；畢業（服完兵役）後遊戲以兩年寬限期、年利率 0.8% 計算 |
| 學雜費 | 高中職免學費、私立大專減免，遊戲直接用扣掉補助後的區間；私立高中職實付金額各校差異大，屬估計 |
| 課後照顧 | 經濟弱勢等身分可減免；遊戲簡化成家裡儲蓄很少時免費 |
| 網路詐騙 | 可打 165 反詐騙專線（先掛掉可疑電話再打）、查官方管道、向本人確認；追回損失是機率，不保證。事件只寫怎麼辨識與求助 |
| 菸酒 | 只有 22 歲以上會遇到成人吸菸與喝酒的選擇；一天一包的菸錢以一年 4.5 萬元估計。戒菸可以找戒菸門診或專線 0800-636363 |
| 地震 | 趴下、掩護、穩住；離火源遠時先保護自己，不要衝去關火 |
| 繼承 | 沒有遺囑時，子女依法律原則上平均分；拋棄繼承、稅額等細節沒有放進遊戲 |
| 賭博 | 每個押大錢的選項，長期平均都是賠錢 |
| 酒駕 | 罰款、吊扣駕照與刑事責任，罰款金額是概估 |
