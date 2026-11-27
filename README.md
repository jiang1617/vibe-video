# Vibe Video (`vibe-video`)

> AI-driven programmatic knowledge, history, physics, geography & game-theory video studio built with **Remotion 4**, **HTML5 Canvas 2D**, deterministic mathematical simulations, **Neural TTS word/cue sync**, and modular **Agent Video Skills** (`.agents/skills/`).

本仓库是一个全代码驱动（Code-as-Director）的知识短视频与中长片创作工作区，内含 **23 套完整独立视频工程**（涵盖 **9:16 抖音全面屏防裁切竖屏**与 **16:9 横屏长片**，总计 `62` 个 Remotion Composition 注册项），以及持续演进至 `v10.1.0` 的 **`vibe-knowledge-video`** 等 10 套专业视频与动效 Agent Skills。

---

## 核心特性

- **电影级 Canvas 2D + Remotion 矢量/摄影混排引擎**：在 `motion_v5_kit.ts` ~ `motion_v10_kit.ts` 中封装了春弹/阻尼相机系统（`applyPoseCamera`、`evaluateDirectorShot`）、明暗对比纸墨/星铜/霜蓝/暮光舞台、多变形青花碎片/机械齿轮/青铜天平/多米诺因果链/六维罗盘/双轨时间轴等可复用科学历史剧场组件。
- **v10.1.0 抖音全面屏防裁切安全区（`DOUYIN_SAFE_ZONE`）**：背景全出血铺满 `1080×1920` 不留黑边，核心正文与视觉组件自动锁入 `x ∈ [116, 916]`（800px 安全宽）、底部 `48px` 单行字幕（`<= 14` 字/句）抬升至 `bottom = 356px`，双比例封面核心区居中于 `x ∈ [114, 966]`，彻底免疫全面屏手机裁切与底部/右侧 UI 遮挡。
- **音画严丝合缝工作流**：内置基于 Neural TTS 真实波形切分生成 `timeline.ts` 与伴音混音母带的脚本（`scripts/build_*.py` + `.agents/skills/vibe-knowledge-video/scripts/tts_narrate_mix.py`），支持 `0.12s` 直出开腔、后置粒子聚字片名卡、自动静音检测与单声道削波防护。
- **真实物理与博弈确定性仿真**：包含 `240` 块石料坍塌堆积、`48` 节点 Kuramoto 振子心率锁相、`100` 智能体演化博弈、`110` 颗双腔气体热力学扩散、`22` 栋建筑抛物线撕裂、`d3-geo` + Natural Earth / SRTM DEM 古地理地形与河流演进等可复现模拟。

---

## 内置 Agent Skills（`.agents/skills/`）

| Skill | 说明 |
| :--- | :--- |
| `vibe-knowledge-video` (`v10.1.0`) | 核心知识短视频工业化流水线（含 `motion_v5~v10_kit`、TTS 混音、封面双层嵌入、密度质检与全面屏安全区规范） |
| `video-talkcraft` | 中文口播文案 + 配音 → 字级时间戳 + 层矩阵分镜动效成片流 |
| `video-shotcraft` | 产品宣传片与 Ink Press 模板分镜录制系统 |
| `stage-and-camera` | 3D 斜角舞台、壁纸背景、闭合弹簧与运镜语法 |
| `disney-animation-rule-skill` | 迪士尼 12 动画法则的程序化运动工程规范 |
| `light-spotlight-render` | 可配置摆角与光效的聚光灯扫字 HTML 揭示动画 |
| `sfx-sync` & `mix-master` | 帧级 UI/物理拟音合成与社媒响度母带（`-14 LUFS`）处理 |
| `remotion-best-practices` & `remotion-tts-sync` | Remotion 动画最佳实践与 TTS 语音同步工具 |

---

## 视频作品目录（23 套 · `src/Root.tsx` 共 62 个合成）

### 一、9:16 竖屏防裁/高能科普与历史推演系列（`1080×1920`）

| 主题作品 | Composition ID | 渲染命令 (`npm run ...`) | 封面命令 | 分镜文档 |
| :--- | :--- | :--- | :--- | :--- |
| 《假如时间真的可以倒流》 | `TimeReverseVertical` | `render:time-reverse` | `cover:time-reverse` | [`TIME_REVERSE_STORYBOARD.md`](./TIME_REVERSE_STORYBOARD.md) |
| 《假如刘邦没有遇到韩信》 | `LiubangNoHanxinVertical` | `render:liubang-no-hanxin` | `cover:liubang-no-hanxin` | [`LIUBANG_NO_HANXIN_STORYBOARD.md`](./LIUBANG_NO_HANXIN_STORYBOARD.md) |
| 《假如项羽成功退回江东》 | `XiangyuJiangdongVertical` | `render:xiangyu-jiangdong` | `cover:xiangyu-jiangdong` | [`XIANGYU_JIANGDONG_STORYBOARD.md`](./XIANGYU_JIANGDONG_STORYBOARD.md) |
| 《假如诸葛亮北伐成功》 | `ZhugeExpeditionVertical` | `render:zhuge-expedition` | `cover:zhuge-expedition` | [`ZHUGE_EXPEDITION_STORYBOARD.md`](./ZHUGE_EXPEDITION_STORYBOARD.md) |
| 《假如没有南北分界线秦岭》 | `QinlingVanishVertical` | `render:qinling-vanish` | `cover:qinling-vanish` | [`QINLING_VANISH_STORYBOARD.md`](./QINLING_VANISH_STORYBOARD.md) |
| 《假如地球所有冰川一夜融化》 | `GlacierMeltVertical` | `render:glacier-melt` | `cover:glacier-melt` | [`GLACIER_MELT_STORYBOARD.md`](./GLACIER_MELT_STORYBOARD.md) |
| 《假如撒哈拉沙漠一夜变成森林》 | `SaharaForestVertical` | `render:sahara-forest` | `cover:sahara-forest` | [`SAHARA_FOREST_STORYBOARD.md`](./SAHARA_FOREST_STORYBOARD.md) |
| 《假如一天变成 25 小时》 | `Day25hVertical` | `render:day25h` | `cover:day25h` | [`DAY_25H_STORYBOARD.md`](./DAY_25H_STORYBOARD.md) |
| 《假如黄河与长江互换河道》 | `RiversSwapVertical` | `render:rivers-swap` | `cover:rivers-swap` | [`RIVERS_SWAP_STORYBOARD.md`](./RIVERS_SWAP_STORYBOARD.md) |
| 《国漫风格高燃概念演示》 | `GuomanDemoVertical` | `render:guoman-demo` | `cover:guoman-demo` | — |

### 二、16:9 横屏长片与思维实验系列（`1920×1080`）

| 主题作品 | Composition ID | 渲染命令 (`npm run ...`) | 分镜文档 |
| :--- | :--- | :--- | :--- |
| 《假如海平面一夜暴涨 50 米》 | `PacificRise50m` | `render:pacific-50m` | [`PACIFIC_50M_STORYBOARD.md`](./PACIFIC_50M_STORYBOARD.md) |
| 《假如清朝提前两百年开放海禁》 | `QingOpenWorld` | `render:qing-open` | [`QING_OPEN_STORYBOARD.md`](./QING_OPEN_STORYBOARD.md) |
| 《假如青藏高原变成平原》 | `TibetPlainWorld` | `render:tibet` | [`TIBET_STORYBOARD.md`](./TIBET_STORYBOARD.md) |
| 《假如大秦帝国二世不亡》 | `QinNeverFell` | `render:qin` | [`QIN_STORYBOARD.md`](./QIN_STORYBOARD.md) |
| 《假如地球突然拥有三颗月亮》 | `ThreeMoonsEarth` | `render:three-moons` | [`THREE_MOONS_STORYBOARD.md`](./THREE_MOONS_STORYBOARD.md) |
| 《假如七大洲重新拼成超大陆》 | `SupercontinentWorld` | `render:supercontinent` | [`SUPERCONTINENT_STORYBOARD.md`](./SUPERCONTINENT_STORYBOARD.md) |
| 《科举制度》 | `ImperialExamination` | `render:keju` | [`KEJU_STORYBOARD.md`](./KEJU_STORYBOARD.md) |
| 《假如地球突然停止自转》 | `EarthStopSpinning` | `render:earth-stop` | [`EARTH_STOP_STORYBOARD.md`](./EARTH_STOP_STORYBOARD.md) |
| 《春秋战国》 | `SpringAutumnWarringStates` | `render:spring-autumn` | [`SPRING_AUTUMN_STORYBOARD.md`](./SPRING_AUTUMN_STORYBOARD.md) |
| 《为什么越晚越不想睡（报复性熬夜）》 | `BedtimeProcrastination` | `render:bedtime` | [`BEDTIME_STORYBOARD.md`](./BEDTIME_STORYBOARD.md) |
| 《普世仪式》 | `UniversalRituals` | `render:rituals` | [`RITUALS_STORYBOARD.md`](./RITUALS_STORYBOARD.md) |
| 《时间的裂痕：遍历性破缺与凯利判据》 | `ErgodicityParadox` | `render:ergodicity` | [`ERGODICITY_STORYBOARD.md`](./ERGODICITY_STORYBOARD.md) |
| 《布莱斯悖论（Braess's Paradox）》 | `BraessParadox` | `render:braess` | [`STORYBOARD.md`](./STORYBOARD.md) |

---

## 快速开始

### 1. 环境准备

- **Node.js**：推荐 Node 18 / 20+
- **Python 3.10+**：用于生成配音混音 `.wav`（依赖 `edge-tts` / `numpy` / `scipy` / `pillow` 等）与素材抓取

```bash
# 安装前端与 Remotion 依赖
npm install
```

### 2. 重建音频与素材（仓库未包含大体积 `.wav` 文件）

为了保持轻量仓库体验（不提交数百 MB 的合成音频），在渲染带语音/配乐的视频前，请先运行对应脚本重新生成 `.wav` 音轨（例如以《假如时间真的可以倒流》为例）：

```bash
# 安装配音与音频处理依赖
pip install edge-tts numpy scipy pillow

# 若需重新拉取 Wikimedia / NASA 公共领域素材
python scripts/fetch_time_reverse_assets.py

# 合成广播级配音 + 背景音乐 + 拟音混音 -> public/audio/time-reverse-mix.wav
python scripts/build_time_reverse_audio.py
```

其他作品的音轨可通过对应 `scripts/build_*.py` 生成（背景氛围底噪可通过 `python scripts/generate_ambient.py` 生成）。

### 3. 预览、类型检查与导出成片

```bash
# 启动 Remotion Studio 可视化调试
npm run studio

# 全工程 TypeScript 类型检查
npm run typecheck

# 渲染单部作品（例如《假如时间真的可以倒流》1080×1920 MP4）
npm run render:time-reverse

# 导出 9:16 与 3:4 双比例海报封面
npm run cover:time-reverse
```

> Windows PowerShell 若受执行策略限制，可改用 `npm.cmd run <script>`。

---

## 目录结构

```text
vibe-video/
├── .agents/skills/          # 视频导演、动效、TTS 同步、混音与镜头语言 Skills
├── colab/                   # 可选云端 TTS (IndexTTS2 / GPT-SoVITS) Colab 笔记本与文档
├── public/                  # 公共版权图像与 DEM 地形数据包 (*_assets / *_dem)
├── scripts/                 # 配音混音 (build_*.py) 与科普文物素材抓取 (fetch_*.py) 脚本
├── src/                     # 23 套视频主工程源码、剧场组件、timeline 与 Root 注册入口
├── *_STORYBOARD.md          # 各主题分镜与科学/历史引文设计档案
├── remotion.config.ts
├── tsconfig.json
└── package.json
```

---

## 素材声明与开源协议

- 仓库内 `public/*_assets/` 中的科学实拍与历史馆藏图像均来自 NASA / ESA / Wikimedia Commons 等公共领域或 `CC BY / CC BY-SA` 开源许可渠道，具体出处与授权说明详见各作品对应的 `*_STORYBOARD.md` 与目录内的 `manifest.json`。
- 本项目代码基于 [MIT License](./LICENSE) 开源。
