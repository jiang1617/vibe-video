# Remotion 路线：把本方法论跑在 Remotion 里

> 本仓库默认路线是 **Canvas + `window.render(t)`**；本文档面向想改用 **Remotion**（React 时间线视频框架）的人。方法论——讲解设计、字幕稿、结构、质量门——**与渲染技术无关，全部照用**；要换的只是第 5–6 步的工程实现。本文用原创表述整理 Remotion 路线的做法（技术事实参考其公开文档）。

## 1. 什么时候选 Remotion 路线

| 需求 | 选 |
|---|---|
| 纯代码动画直出、零依赖、渲染管线最轻 | Canvas 默认路线 |
| 要剪辑真实视频/音频素材、逐字对轴 | **Remotion** |
| 要复杂文字排版、自动测量/适配文本 | **Remotion**（自带文本测量与适配工具） |
| 要参数化模板（改几个字段就出一期新片） | **Remotion**（schema 参数化 + Studio 内改） |
| 要浏览器里实时预览、边看边改 | 两者都可以（Canvas 用 `--serve`，Remotion 用 Studio） |

## 2. 心智模型对照表

两个路线的本质是同一条铁律：**画面 = 时间 t 的纯函数**。差异只在表达方式：

| 本仓库 Canvas 契约 | Remotion 对应物 |
|---|---|
| `window.render(t)`，t 是秒 | `useCurrentFrame()` 拿帧号；`useVideoConfig().fps` 换算秒——**永远用 fps 换算，不许写死 30** |
| `seg/ss(t,a,b)` + 缓动 | `interpolate(frame,[a*fps,b*fps],[0,1],{extrapolateLeft/Right:"clamp",easing})`——**两端必须 clamp**，等价于我们的 seg 夹取 |
| 自带缓动库 E.out3/spring | `Easing.bezier(...)` / `Easing.spring({damping})`；缩放动画加 `output:"perceptual-scale"`（否则大尺寸时感知速度不均） |
| `fade(t,a,b,fin,fout)` 包络 | `Sequence` 的 `from` + 淡入淡出插值；相邻场景衔接用 `TransitionSeries`（转场时长会**缩短**总时长，编排时要计入） |
| 一站一个函数 | 一个场景一个组件；多场景视频给每个"站"独立组件，父层把每站的 props 和时刻**内联写清** |
| 固定种子 `rng(seed)` | 同样禁止 `Math.random()`；用带种子的发生器（如 mulberry32）放在模块顶层 |
| 禁计时器/禁帧间状态 | **CSS `transition` / `animation` / Tailwind 动画类一律禁用**——它们不随帧渲染，输出会错；一切动效都由帧号驱动 |
| 字幕永远最后画 | 字幕做成顶层组件压在最上；全片常驻层（水印/角标）同理 |
| `document.fonts.ready` 坑 | 用官方字体包加载（类型安全且**阻塞到字体就绪**才出帧），从根上消掉我们踩过的"前几帧回退字体"坑 |

## 3. Remotion 路线的跑片流程（对应七步）

1–4 步（选题、剧本、分镜、确认）与本仓库完全一致；密度体检 `check_density.py` 照用。

**第 5 步·代码实现**：
- 脚手架：`npx create-video@latest --yes --blank` 建空模板，装依赖；若工程内已有历史期作品，**严禁覆盖或删除 `src/Root.tsx` 与 `package.json` 中的既有合成与脚本**，按 `src/<topic_slug>/` 独立分包追加新 `<Composition>`（正文 + 16:9 封面 + 3:4 封面）。
- **Windows / PowerShell 环境防坑**：若终端提示找不到 `npm.cmd` / `node`（如 `fnm` 管理版本），执行前固定带环境注入：`$env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User"); fnm env --shell powershell | Out-String | Invoke-Expression`。
- **手机端清晰与零 Emoji 铁律**：中文主字幕定格 **`52px` 单行（≤ 22 汉字，零折行）** + `26–28px` 英文斜体；Canvas 主画布可读标注与卡片正文 **`≥ 22px`**；**严禁使用 Unicode Emoji**（Windows 无头 Chromium 缺彩色字库会变成 `▯` 方框），所有 icon 用 Canvas 路径绘制或文字徽章。
- **预览先行**：项目能跑的第一时间启动 Studio（`npx remotion studio`，Agent 环境加 `--no-open` 然后打开它打印的本地网址），**边写边让用户看着改**——这条和 Canvas 路线的 `--serve` 预览是同一个纪律，但 Remotion 的热更新预览更好用。
- 结构：每个"站"一个组件（或按幕拆分 `Canvas.tsx` 绘制函数 + 共享 HUD 层 + 主字幕层）；相邻站用渐入/内容形变或 `TransitionSeries.Sequence`（转场缩短总时长需计入）。
- 时长动态化：拍数由 script 数据驱动时，用 `calculateMetadata` 从 props 算总时长，不手写死。
- 文本：标题/字幕的最长行用文本测量工具量宽（或字数硬控 ≤ 22 字），确保永不超行。
- 装包用 `npx remotion add 包名`，版本自动匹配。

**第 6 步·全覆盖抽帧 QA + 渲染合成**：
- 全覆盖静帧批量导出（**v3.0 实测提速**：不要对 `src/index.ts` 循环调 `remotion still`——每次都会重新打包并拷贝整个 `public/`（多期 WAV 时 200MB+）。先打包一次，再对打包目录出静帧与全片）：
  `npx.cmd remotion bundle src/index.ts --out-dir=out/<slug>_bundle`
  `npx.cmd remotion still out/<slug>_bundle <CompId> out/<slug>_stills/f_<frame>.png --frame=<frame> --log=error`（循环各帧）
  `npx.cmd remotion render out/<slug>_bundle <CompId> out/<slug>-1080p.mp4`（改代码后须重新 bundle）
- **外部图片版权**：Wikimedia Commons 上古画扫描件多为公有领域，但现代实拍照片（博物馆文物照、遗址照）常为 CC BY / CC BY-SA，需要署名。下载时记下每张图的文件页与许可，写进分镜文档“图源与许可”表；画面上只有确认是公有领域的才可写“公版”。
- 按**每幕每一拍至少 1 张（12–16 张均匀关键帧）+ 两张封面图**，用看图工具**逐张全检**；排查标题线交叉、柱状图文字压框、圆环边距过紧、字符截断、图片未加载与 `▯` 乱码；修复代码后仅重渲修改帧二次看图，**零缺陷后才启动全片渲染**。
- **公版古画/文物图层确定性加载（v3.0）**：在 `Canvas.tsx` 中使用 `delayRender()` + `Promise.all` 预加载 `staticFile('<slug>_assets/...')` 下的所有 `HTMLImageElement`，全部 `onload` 后再调用 `continueRender()`，从而在 `ctx.drawImage` 中实现 100% 零闪烁的古画卷轴展示、微距放大镜（Magnifying Loupe）与朱批高亮。
- 全片渲染：`npx.cmd remotion render src/index.ts <TopicCompId> out/<slug>-1080p.mp4`（注意：2D Canvas 软件光栅渲染主要由多核 `chrome-headless-shell` 吃 CPU ~50%+ 属正常现象，GPU 占用低不用强改 `--gl`）。后台长任务发起后直接等待通知完成，不轮询。
- 双比例高点击封面（每期必产 + 双保险直嵌 MP4）：在 `Root.tsx` 为新主题成对注册 `<Composition id="<Topic>Cover16x9" width={1920} height={1080} durationInFrames={1} ... />` 与 `<Composition id="<Topic>Cover3x4" width={1080} height={1440} durationInFrames={1} ... />`，导出 `out/<slug>-cover-16x9.png` 与 `out/<slug>-cover-3x4.png`，并看图核验小拇指缩略图 1 秒可读性；同时必须在主视频合成的最顶层加入 `<Sequence from={0} durationInFrames={15}>` 挂载 `16:9` 封面（`0.00s–0.28s` 实底展示、`0.28s–0.45s` 在首句配音前的 0.45s 前奏期平滑消融进第一幕，零音画漂移），并在 `remotion render` 后调用 `python .agents/skills/vibe-knowledge-video/scripts/embed_cover.py out/<slug>-1080p.mp4 out/<slug>-cover-16x9.png` 无损封装 MP4 `attached_pic` 封面流。
- **v5.0 共享动效与转场工程套件（`assets/motion_v5_kit.ts`）**：
  - 新项目必须引入 `motion_v5_kit.ts`（拷入 `src/<slug>/motionEngine.ts`），用 `springCurve(dt, k, d)` 与 `disneyActionCurve()` 取代单一 `smoothstep`；
  - 用 `evaluateSceneTransitionPose(sec, startSec, endSec, inMode, outMode)` 与 `applyPoseCamera()` 为每幕境界分配四式之一（`push_through` / `whip_left` / `whip_right` / `overexpose_flip` / `particle_weld` / `pullback_cool`），严禁整片纯 alpha crossfade 淡出淡入，且背景绘制必须外扩覆盖 `-320..2240` 安全边距防甩镜露边；
  - 前后对比命题（如地形改貌/气候突变）优先使用 `drawSplitCompareSlider()` 同构图叠加滑动揭示，取代小图左右并列；
  - 声音层使用 `tts_narrate_mix.py` v5.0 立体声移动 SFX（`pan` → `panEnd`）与 85Hz 高通 + 2.8kHz 清晰度人声均衡，导出前校验 `sfxAudit.peakLimitPass === true`。
- 音频与终检：用 `python .agents/skills/vibe-knowledge-video/scripts/prepare_bgm.py public/<bgm>.wav --duration <总时长秒>` 从 `assets/we_never_bgm.mp3` 生成与合成严格等长（>160s 自动平滑交叠续接）的 WAV，再作为 `<Audio src={staticFile('<bgm>.wav')} />` 层写入合成；`prepare_bgm.py` 已内含开头防爆音起音与结尾 3.8s 余弦淡出，`<Audio>` 的 `volume` 仅需 `0.12s` 淡入、适度增益（如 `0.82`）。全片渲完用自带 `ffprobe.exe` 核验视频宽高/帧率/音频流与总时长（`300s` / 目标秒数 ±0.1s 内）。

**第 7 步·自检**：`qa_check.py` 照用（它只看成片文件）；看图改图用 Studio 预览 + 抽帧。

## 4. 参数化：一次搭台，期期复用

Remotion 路线最大的长线收益是**模板化**：把分镜表做成 Zod schema（每拍的字幕、染色词、年代戳、画面类型），合成注册 defaultProps。以后做新一期，改一份 JSON 就能在 Studio 里预览成片——这正是"同一套版式换内容"的工程化形态。建议按本仓库的教学样例思路搭一个 `template` 合成，之后每期只改数据。

## 5. 与质量门的对接

- 三问、六种呈现动作、1/5 不画、颜色词汇、密度红线：**原样执行**，与渲染器无关。
- 看图改图的毛病表：Remotion 路线同样适用（主体大小、字幕带侵入、转场清晰度），工具换成 Studio 预览 + 抽帧。
- 数字纪律：模拟依然放纯函数模块、固定种子、载入算完查表——在 React 里就是"模块顶层算好，组件里只查表"，**不许**在组件体内跑模拟。

## 6. 版权与致谢

本文档为原创撰写；Remotion 相关 API 名称与行为属公开技术事实，学习时以其官方开源文档为准。使用 Remotion 注意其官方授权条款（公司规模超过一定范围渲染需商业授权，具体以其官网说明为准）。
