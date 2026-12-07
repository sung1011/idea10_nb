# 工程落地点

纯前端 Vue 3 + Vite + TypeScript，GitHub Pages 发布。无后端、无 Service Worker、无离线缓存、无外部音频文件（由 Web Audio API 实时合成轻木琴音效并支持静音）。

## 结构

- `src/logic/makeProblem.ts` 出题：`RANGE_MAX=10` 仍是坐车/跷跷板/盖碗固定上限；`DEFAULT_RANGE=10`、`RANGE_LIMIT=999`；`normalizeRange` 把空/0/非正回 10，小数取最近正整数，超过 999 按 999。`N > 30` 时走 $O(\text{count})$ 拒绝采样避免百万级候选枚举；`updateMissedKeys` 维护最近答错算式并在新轮温和混入最多 2 道。加法 `a+b≤N`，减法被减数 `a≤N` 且 `a≥b`。一轮 10 题不重复，混合必含加减，含 0 题每轮最多 1 道（只约束普通算式）。跷跷板/小老鼠新局走 `makeNoZeroRound`（a、b、得数都不为 0）
- `src/storage/appStorage.ts` 键 `idea10Nb.v1`，内部 version 5：统计+对局同一 JSON；读 v1/v2/v3/v4 升到 5 并保留已有对局，缺青蛙统计当 0，缺青蛙对局当空。可选 `unlockedStickers`、`missedKeys`、`soundEnabled`（默认省略保持向后兼容）；可选 `rangeMax`，缺字段按 10
- `src/storage/playSnapshot.ts` 校验并规范化可恢复对局（含 `seesaw`/`bowl`）；算术 `stickerId`、坐车/跷跷板/盖碗贴纸可选；旧算术 emoji 保留；非法贴纸 ID 忽略，只降级奖励
- `src/logic/stickerPool.ts` & `src/components/stickerAlbum.vue`：25 个 ID 洗牌袋，发完才重洗；`resolveUnlockedStickers` 支持从现有贴纸袋回推历史已得贴纸并在 5×5 `stickerAlbum` 弹窗展示；`public/stickers/sticker-*.svg` 独立资源
- `src/logic/speakTask.ts` & `src/logic/soundEffects.ts`：预监听 `voiceschanged` 缓存中文语音包；`createSoundPlayer` 基于 `AudioContext` 零体积合成按键、跳跃、过关木琴音，受 `soundEnabled` 控制
- `src/logic/appVersion.ts` / `src/composables/useAppVersions.ts` 用构建常量 `__APP_VERSION__` 和远端 `versions.json` 比较，前台 60 秒轮询并在 `visibilitychange` 后台挂起时自动暂停
- `src/session/appSession.ts`、`src/session/sessionSnapshot.ts`、`src/session/sessionKeyboard.ts` 模块化管理练习 / 完成 / 设置 / 坐车 / 跷跷板 / 盖碗 / 青蛙状态机与全玩法物理键盘闭环；四个图形玩法完成页复用 `src/components/roundComplete.vue`；青蛙逐格跳跃期间仅在起跳与落定写盘，避免动画中途高频同步写 `localStorage`
- `src/logic/playKind.ts` / `src/components/playSwitch.vue`：左上原生 select，选项「➕ 算式 / ⚖️ 跷跷板 / 🐭 小老鼠 / 🐸 青蛙 / 🚂 小火车 / 🐊 小鳄鱼 / 🚌 坐车」，value 为 practice/seesaw/bowl/frog/train/croc/bus；设置页无下拉，仍显示静态「设置」
- `src/logic/trainProblem.ts` / `trainMove.ts` / `trainStage.vue` / `trainView.vue`：每局 10 题双车厢凑数（半数 target=10 凑十），5 节备选车厢必含至少一组解且支持多解判定；铁轨枕木刻度配小红旗在确认时零文字展示恰好/差一截（`short`）/超出一截（`over`）
- `src/logic/crocProblem.ts` / `crocMove.ts` / `crocStage.vue` / `crocView.vue`：每局 10 题比大小（遵循 `add`/`sub`/`mix` 模式，覆盖 `>`/`=`/`<`），三键直选后小鳄鱼张嘴朝向并同时升起左右等高单位积木塔直观对比高低
- `src/logic/frogProblem.ts` / `frogMove.ts`：新局用 `makeFrogRound`，10 以内且 a、b、落点都不为 0，题目不重复。混合模式 10 题全程 `下一题.a = 上一题.answer`，到 10 只减、到 1 只加，能避开时不立刻用同样步数折返。只加/只减能接上就接上，落到 10 或 1（或该点已没有未用过的步）才换起点。进行中的旧局不重抽。荷叶 1–10 从左往右沿相连折线交错排开（前进向右、后退向左）。选中只记 `picked`，青蛙仍停在起点；确认后按数字一格一格跳。正确 `cheer` 1000ms 后下一题，错误溅水后回到起点并清空选择。磁盘快照把跳跃收成 idle：答对已到下一题，答错仍是本题。`prefers-reduced-motion` 不逐格跳，直接落到结果再进下一题或回起点
- `src/logic/seesawProblem.ts` / `seesawMove.ts`：复用 `makeNoZeroRound` 出新题，□=`b`；左盘开题=`a`（存档字段仍叫 `play.right`，idle 原点必须是 a），右盘固定=`answer`；确认后左盘整批 `a±□`；倾角 `(right-left)*7` 夹在 ±28°；正确 `level` 420ms 回平后 `cheer` 1000ms 再下一题，错误停实际倾角 `hold` 800ms 再还原；磁盘快照把 `level`/`cheer` 收成下一题 idle，`hold` 收成原题 idle。旧档 0 变化题仍可继续
- `src/logic/bowlProblem.ts` / `bowlMove.ts`：复用 `makeNoZeroRound` 出新题，□=`b`；加法明盘=`a`、总数=`answer`，减法明盘=`answer`、总数=`a`，袋里永远是 b。内存开场 `bounce` 1000ms 后 `cover` 700ms 整团装进袋子，结束后才可确认；`intro` 不落盘。选数不揭袋不预演；正确揭袋两边跳 1000ms 后下一题，错误不揭袋晃 800ms 后清空输入；点大数字只朗读总数；旧 v4 无 intro 字段读成已装好 idle。存档字段仍是 `bowl` / `bowlComplete`。旧档 0 变化题仍可继续
- `src/components/bowlStage.vue` / `bowlView.vue`：实木桌面舞台，总数圆木牌居中置于舞台顶部，左侧圆木浅碟装明面豆子，右侧全身小老鼠+束口麻布袋 SVG；idle 后「？」或数字叠在袋子正面补丁处，揭袋时收起；键盘仍在底部；开场/装走期间不显示输入
- `src/logic/busRoute.ts` / `busMove.ts`：可解 10 题、当站撤回、发车少/多、四类错误方向；正确发车 `leave` 420ms 驶离后换题，再 `enter` 420ms 驶入；第 10 题只驶出；`prefers-reduced-motion` 用 360ms 车灯闪而不位移
- 五种玩法进度共用 `progressLabel.vue`：保留 `data-progress` 文案「第 x / 10 题」并配 10 颗立体进度圆珠；不再用地标路线条
- 390 窄屏车头在车顶右侧（挡风玻璃），车灯在保险杠，轮子压在车身下沿，不占第五列座位、不靠裁切藏车头
- `src/views/` 算术、完成、设置、坐车、跷跷板、小老鼠/盖碗、青蛙跳荷叶（统一木玩绘本风，儿童主流程少字，靠盘面数量、木篮倾角与荷叶光环传达）；设置内页签「题目」「更新」；题目页「算式范围」数字框 +「以内」，说明只作用于普通算式
- `src/components/` 立体键帽数字键盘、等轴立体木块托盘、圆珠进度条、暖金软垫贴纸卡、绘本动物头像、圆润巴士、数量帮助、更新框、木纹跷跷板梁与果篮红苹果、小老鼠麻布袋与笑脸豆子舞台、V 口叶脉荷叶池塘、胶囊玩法下拉；完成页共用 `stickerCard` 显示 25 款 SVG（旧算术完成页可仍显示当时的 emoji）；答对/答错反馈是 CSS/SVG 对勾、星光、重试箭头与轻晃，无新位图，`pointer-events: none`
- 动物 / 巴士 / 路线 / 车票 / 跷跷板用 Vue+SVG/CSS，与游戏页同一组件；完成页再玩为文字或图形按钮，奖励图为独立 SVG 贴纸，无贴纸 PNG
- `src/composables/useInstallPrompt.ts` 缓存 `beforeinstallprompt`，不注册 Service Worker
- `public/manifest.webmanifest` 与 `public/icons/`：添加到主屏幕 / standalone；图标 `purpose` 仅为 `any`
- `yiqisuan-assets/approved-app-icon.jpg` 用户确认的主图标原图；`scripts/makeIcons.sh` 只做高质量缩放转 PNG

## 统计

- 练习次数：完成 10 题进入完成页时 +1
- 首次答对：该题第一次确定就对（可用提示）
- 使用提示：该题第一次展开积木
- 三项都在完成时一次性写入；未完成算术/坐车/跷跷板/盖碗每次有效操作后自动写入，刷新继续；完成页 `settled`/`accounted` 防重复计次
- 贴纸只在 `finishRound` / `finishBus` / `finishSeesaw` / `finishBowl` 从共用袋抽一次并写入；刷新和玩法切回读已存 ID，不重抽；旧坐车/跷跷板完成档缺字段展示默认星星，不消耗袋、不加次数；hydrate 不为补奖额外写盘
- 设置页不入库：刷新回到进入设置前的玩法；设置中已改模式则磁盘上新开算术和盖碗并保留坐车与跷跷板（现有 pendingMode）
- 初始化未 hydrate 前不写盘，避免空白快照覆盖有效进度；写失败沿用「写入失败，未保存。」
- 坐车四项（坐车次数 / 独立完成 / 调整次数 / 坐车提示）仅 10 题完成时写入；旧 v1 缺字段当 0
- 跷跷板三项（跷跷板次数 / 首次答对 / 跷跷板提示）独立统计，不计算术练习次数；旧档缺字段当 0
- 盖碗三项（盖碗次数 / 首次答对 / 盖碗提示）独立统计，完成十题才落盘；旧档缺字段当 0
- 独立完成允许发车试错和点动物撤回，只要没点开车顶对照；调整只计发车失败
- 旧 `idea10Nb.v1` 可继续读；ack 在单独键 `idea10Nb.ackedVersion`
- 记录不跨设备；独立窗口与浏览器标签页可能隔离

## 更新

- 前台每 60 秒（后台挂起自动暂停，切回前台立即刷新）`no-store` 拉 `/idea10_nb/versions.json?t=`
- 远端版本号大于当前构建才提示；不把尚未加载的新版本写成 ack
- 设置按钮右下 popover，内部 sticky「更新」；设置页打开时隐藏
- 「更新」用 `_reload` 时间戳 `location.replace`，不注册 Service Worker；顶部 popover 与设置页同一 `applyUpdate`，有未完成进度也不再二次确认
- `applyUpdate` 用 `updating` 锁一次刷新，防止连点多次 `location.replace`；刷新前不 ack 远端版本

## 桌面 App

- `display: standalone`，`id` / `start_url` / `scope` 均为 `/idea10_nb/`
- 主题色与背景色 `#fff4e4`
- 仍需联网加载；不加离线缓存
- 设置「更新」页未处于独立窗口时显示「安装到桌面」；有系统安装事件才 `prompt()`，否则给平台指引

## 部署

推送到 `main` 后 `.github/workflows/deployPages.yml` 构建 `dist/` 并发布。

线上地址：https://sung1011.github.io/idea10_nb/

Vite `base` 为 `/idea10_nb/`。
