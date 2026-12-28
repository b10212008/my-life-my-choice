# 我的人生我選擇

給台灣國小五、六年級學生的網頁人生體驗遊戲。玩家從出生走到 85 歲，在每個選擇裡體驗取捨，看見早期習慣怎麼影響後來的人生。沒有標準答案，讀書、技職、創業、藝術、運動、照顧家庭、做志工都可以有幸福的結局。

- 三種長度：快速版 30 題、期末標準版 55 題、完整版 80 題
- 「全班相同種子」或「每個人隨機」
- 不用登入、不收集資料、不連接外部服務；進度只存在瀏覽器裡
- 純 HTML／CSS／JavaScript，不需要安裝或建置

## 開啟遊戲

**本機**：下載整個專案，直接用瀏覽器打開 `index.html`。

**GitHub Pages**：到 repo 的 Settings → Pages，Source 選 `Deploy from a branch`，分支選 `main`、資料夾選 `/ (root)`，按 Save。一兩分鐘後就能用 `https://你的帳號.github.io/my-life-my-choice/` 開啟。

**班級連結**：在「老師討論頁」選好長度與班級密碼，複製連結給學生，例如 `…/index.html#len=standard&seed=601`。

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
    id: 'event_187', ageMin: 10, ageMax: 12,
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
| `milestone` | （選填）里程碑：`hs_choice`、`after_hs`、`major`、`first_job`、`partner`、`child`、`home`、`retire`、`final`。這些時刻每次都會遇到，同一個里程碑可以有很多版本，年齡範圍要包含該時刻 |

### 選項欄位

| 欄位 | 說明 |
| --- | --- |
| `text` | 選項文字，建議 20 字以內 |
| `result` | 選擇後發生的事，請寫出「得到什麼、付出什麼」 |
| `effects` | 狀態變化，每項 -20～20，一般用 1～6。`health` 健康、`skill` 學習與技能、`social` 人際、`happy` 快樂、`finance` 財務觀念 |
| `money` | 金錢變化，單位萬元：`0.1` 是一千元，`-6` 是花六萬元 |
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
  money: { min: 50 }                       // 萬元
}
```

### 人生標記

標記是自己取的英文名稱，例如 `exercise_habit`，現有的可以在 `data/events.js` 上方查到。要讓學生看到中文名稱，就在 `GAME_FLAGS` 加一行。

這些開頭的標記同時只會有一個，新的會取代舊的：`job_`（職業）、`edu_`（學歷）、`home_`（居住）、`track_`（高中職類別）、`study_`（正在念書）、`major_`（專長）。

- 起始卡：`region_north`、`region_central`、`region_south`、`region_east`；`family_rich`、`family_mid`、`family_low`、`family_grand`、`family_shop`；`talent_sport`、`talent_art`、`talent_read`、`talent_maker`、`talent_tech`、`talent_care`
- 學歷（23 歲起）：`edu_highschool`、`edu_vocational`、`edu_training`、`edu_tech`、`edu_university`、`edu_master`

新增職業時，在 `GAME_JOBS` 加一行年收入，再用 `flagsAdd: ['job_你的職業']` 讓玩家得到它。

## 檢查工具

需要 Node.js 18 以上，不用安裝套件。

```bash
node tools/check-events.mjs
```

會檢查 id 重複、欄位缺少、年齡範圍、選項數量、機率總和、數值範圍，以及條件引用的標記和職業是否存在，並指出事件 id。語法錯誤會指出行數與最接近的事件。

```bash
node tools/simulate.mjs
```

模擬 1,320 個人生（3 種長度 × 11 種玩法 × 40 次），列出金錢、數值與結局分布。

事件寫錯時，遊戲會跳過那個事件，並在首頁和老師頁列出 id。少逗號這類語法錯誤會讓整個檔案讀不到，這時遊戲會顯示說明畫面。

## 抽題與存檔

- 每個階段約有三分之二是「共同題」，只由種子決定，同種子的全班會遇到相同事件；其餘是依過去選擇出現的「回響題」。
- 要讓全班題目相同，所有人要用同一版事件庫與相同的長度。
- 存檔會記錄遊戲與事件庫版本，以及已排好的題目。新增事件後舊存檔可以繼續；事件被移除時會在原位置換一題。
- 每年結算一次收入、生活費、房租、保險、貸款、利息與投資。金額是方便教學的概估，以現在的物價計算，沒有計入通貨膨脹。
