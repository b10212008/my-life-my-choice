/*
 * 結局資料。遊戲結束時，先挑出符合 conditions 的結局，再比較分數，分數最高的就是玩家的結局。
 * 分數 = base + 六項狀態 × weights + 擁有的標記加分 bonus
 * 所以結局不會只看金錢或學歷。conditions 的寫法和事件一樣；沒有條件的結局是保底。
 * hard：true 的結局只留給健康低於 25、快樂低於 35 或人際低於 32 的人生；這種時候也不會得到其他結局。
 * 新結局請加在最後面，不要調動順序，舊的結局代碼才能正確讀取。
 * scene：結局插圖，可用 home、stage、shop、work、mountain、field、sea、class、party、sunrise
 */
window.GAME_ENDINGS = [
  {
    id: 'ordinary', name: '平凡幸福', scene: 'home',
    conditions: {}, base: 38, weights: { happy: 0.2, social: 0.1, health: 0.1 }, bonus: { simple_life: 3 },
    text: '你沒有上過新聞，也沒有驚天動地的故事。可是早餐店老闆記得你的口味，回家時有一盞燈亮著。把普通的日子好好過完，是一件很了不起的事。'
  },
  {
    id: 'expert', name: '專業達人', scene: 'work',
    conditions: { flagsAny: ['expert_path', 'cert', 'edu_master', 'job_engineer', 'mentor'], stats: { skill: { min: 62 } } },
    base: 24, weights: { skill: 0.37, literacy: 0.09 }, bonus: { expert_path: 7, cert: 3, edu_master: 5, mentor: 4, self_study: 3, ai_skill: 2 },
    text: '你把一件事做了很久很久，久到別人遇到難題時，第一個想到的就是你。那些反覆練習的夜晚沒有消失，它們變成了你手上的功夫。'
  },
  {
    id: 'helper', name: '熱心助人', scene: 'party',
    conditions: { flagsAny: ['volunteer', 'helper_path', 'giver', 'job_social'], stats: { social: { min: 55 } } },
    base: 23, weights: { social: 0.36, happy: 0.1 }, bonus: { volunteer: 4, helper_path: 9, giver: 6, kind_heart: 3, job_social: 4, hero_moment: 3 },
    text: '你可能不記得幫過多少人，但他們記得你。有人因為你的一句話沒有放棄，有人接過你的手，又去牽起下一個人。'
  },
  {
    id: 'founder', name: '創業有成', scene: 'shop',
    conditions: { flagsAll: ['founder_win'], money: { min: 0 } },
    base: 43, weights: { finance: 0.25, skill: 0.1 }, bonus: { leader: 3, mentor: 2, cooking: 2 },
    text: '你把一個點子變成一間真的店，也嘗過擔心付不出房租的夜晚。招牌會舊，但客人推開門時的那句「老闆，一樣的」，永遠是新的。'
  },
  {
    id: 'artist', name: '藝術人生', scene: 'stage',
    conditions: { flagsAny: ['art_show', 'job_musician', 'job_designer', 'job_writer', 'art_practice'], stats: { happy: { min: 55 } } },
    base: 24, weights: { happy: 0.3, skill: 0.12 }, bonus: { art_show: 8, art_practice: 5, job_musician: 7, job_designer: 5, job_writer: 5, talent_art: 3, side_hobby: 2 },
    text: '你用聲音、顏色或文字，把說不清楚的感覺變成別人也看得懂的東西。收入有高有低，但你從來沒有忘記怎麼發光。'
  },
  {
    id: 'longevity', name: '健康長壽', scene: 'mountain',
    conditions: { flagsAny: ['exercise_habit', 'regular_check'], stats: { health: { min: 54 } } },
    base: 26, weights: { health: 0.5 }, bonus: { exercise_habit: 5, regular_check: 4, body_aware: 3, senior_run: 6, safe_home: 2 },
    text: '八十五歲的你，早上還能自己走到公園。這不只是運氣，是一次次早睡、散步和按時檢查，慢慢替自己存下來的禮物。'
  },
  {
    id: 'family', name: '家庭溫暖', scene: 'home',
    conditions: { flagsAny: ['partner', 'child', 'family_time', 'parents_close'], stats: { social: { min: 56 } } },
    base: 22, weights: { social: 0.32, happy: 0.12 }, bonus: { family_time: 5, child: 3, grandchild: 5, parents_close: 4, care_parents: 3, married: 2, partner: 1 },
    text: '餐桌上的位子換過好幾次，笑聲一直都在。你花了很多時間陪伴，錯過了一些別的機會，卻成為好多人心裡「家」的樣子。'
  },
  {
    id: 'freedom', name: '安心自由', scene: 'sea',
    conditions: { flagsAny: ['saving_habit', 'invest_index', 'safety_fund'], stats: { finance: { min: 65 } }, assets: { min: 500 } },
    base: 34, weights: { finance: 0.3, happy: 0.08 }, bonus: { saving_habit: 3, invest_index: 4, safety_fund: 4, insurance: 2, simple_life: 3 },
    text: '你沒有一夜致富，而是一年一年慢慢存、慢慢學。錢沒有替你買到快樂，但它讓你在重要的時刻，可以說「好」，也可以說「不」。'
  },
  {
    id: 'restart', name: '晚年重新開始', scene: 'class',
    conditions: { flagsAll: ['late_learn'] },
    base: 41, weights: { skill: 0.1, literacy: 0.05, happy: 0.14 }, bonus: { senior_degree: 12, art_practice: 2, ai_skill: 2, side_hobby: 2, explorer: 2 },
    text: '別人說這個年紀該休息了，你卻背起書包坐進教室。學新東西很慢、很常忘記，但你證明了一件事：開始，沒有截止日期。'
  },
  {
    id: 'rainbow', name: '風雨後的彩虹', scene: 'sunrise',
    conditions: { flagsAll: ['comeback'], flagsAny: ['layoff', 'major_illness', 'scam_victim', 'credit_debt', 'injury', 'startup_end', 'chronic'] },
    base: 47, weights: { happy: 0.14, social: 0.1 }, bonus: { layoff: 3, recovered: 5, asks_help: 4, startup_end: 4, scam_victim: 3 },
    text: '你的人生有過幾場大雨，有些不是你能控制的。你難過、求助、休息，再站起來。彩虹不是因為沒下雨才出現的。'
  },
  {
    id: 'craft', name: '職人之路', scene: 'work',
    conditions: { flagsAny: ['major_craft', 'track_voc'], stats: { skill: { min: 52 } } },
    base: 33, weights: { skill: 0.25, happy: 0.08 }, bonus: { maker_skill: 4, cert: 5, cooking: 3, mentor: 4, major_craft: 5, track_voc: 2 },
    text: '你的手比履歷更會說話。一盞修好的燈、一道熱騰騰的菜、一台重新發動的車，城市裡有好多地方，都留著你的手藝。'
  },
  {
    id: 'land', name: '與土地作伴', scene: 'field',
    conditions: { flagsAll: ['nature_love'] },
    base: 41, weights: { health: 0.14, happy: 0.16 }, bonus: { green_farm: 9, volunteer: 2, region_south: 2, region_east: 2, simple_life: 3 },
    text: '你懂得看雲、聽風，也知道一顆番茄要等多久才會紅。土地從來不催人，你也學會了用自己的速度生活。'
  },
  {
    id: 'friends', name: '好友滿座', scene: 'party',
    conditions: { flagsAll: ['good_friend'], stats: { social: { min: 60 } } },
    base: 25, weights: { social: 0.38, happy: 0.1 }, bonus: { leader: 2, cohousing: 6, boundaries: 2, brave_voice: 2, single_happy: 4 },
    text: '生日那天，屋子裡擠滿了人，還有人站到門外。你一直記得回訊息、記得傾聽、記得說對不起。友情就是這樣，一點一點養大的。'
  },
  {
    id: 'solo', name: '自在獨行', scene: 'mountain',
    conditions: { flagsAll: ['single_happy'], flagsNone: ['partner'] },
    base: 40, weights: { happy: 0.26 }, bonus: { explorer: 5, side_hobby: 4, pet: 4, boundaries: 2, reading_habit: 2 },
    text: '你一個人吃飯、旅行、看電影，也一個人學會照顧自己。你的生活不缺一塊，它本來就是完整的形狀。'
  },
  {
    id: 'explorer', name: '看過世界的人', scene: 'sea',
    conditions: { flagsAll: ['explorer'] },
    base: 41, weights: { happy: 0.16, literacy: 0.1 }, bonus: { reading_habit: 3, life_story: 5, ai_skill: 2, side_hobby: 2, brave_voice: 2 },
    text: '你迷過路、搭錯車，也在陌生的地方被陌生人幫助過。口袋裡的車票都褪色了，你的眼睛卻一直很亮。'
  },
  {
    id: 'slowly', name: '還在路上', scene: 'sunrise',
    hard: true, conditions: {},
    base: 50, weights: {}, bonus: { asks_help: 2 },
    text: '這一生有些路走得特別辛苦，身體、心情或帳單常常讓你喘不過氣。可是你走到了這裡，也還有人願意坐在你身邊。明天早上，仍然可以做一個小小的、新的選擇。'
  },
  {
    id: 'busy', name: '忙碌的一生', scene: 'work',
    hard: true, conditions: { assets: { min: 500 } }, base: 60, weights: {}, bonus: { leader: 1 },
    text: '你存了很多錢，也完成了很多工作。只是身體、心情或身邊的人，常常等不到你有空。帳戶裡的數字很大，屋子裡卻有點安靜。如果可以把時間分成幾份，你想多留一份給誰？'
  },
  {
    id: 'quiet', name: '安靜的窗邊', scene: 'sunrise',
    hard: true, conditions: { stats: { social: { max: 32 } } }, base: 56, weights: {}, bonus: { isolated: 2 },
    text: '你習慣一個人撐過很多事，電話也很久沒有響了。窗外有個孩子向你揮手，你也舉起了手。有時候，一句「你好」就是新的開始。'
  },
  {
    id: 'relaunch', name: '晚一點也能出發', scene: 'sunrise',
    conditions: { flagsAll: ['stay_back'], flagsNone: ['stay_broke'] },
    base: 43, weights: { happy: 0.14, social: 0.1 }, bonus: { comeback: 3, helped_back: 3, asks_help: 2, family_time: 2, kind_heart: 1 },
    text: '你曾經在家裡停下來好長一段時間，也曾經站在門口，不敢推開門。後來你還是走了出去，一步比一步穩。每個人的時鐘不一樣，你的只是晚一點響。'
  },
  {
    id: 'waiting', name: '門還沒有關上', scene: 'home',
    hard: true, conditions: { flagsAll: ['stay_broke'] }, base: 64, weights: {}, bonus: { asks_help: 1 },
    text: '你在家裡住了大半輩子，家人的支援停了，存款也用完了，日子過得很吃力。社工每個月會來看你，隔壁的孩子會幫你提菜。幫忙的人一直都在，那扇門，也還沒有關上。'
  }
];
