# 分镜与音画脚本：《假如长江和黄河的河床位置完全对调，会发生什么？》（9:16 竖屏手机版）

- **主合成 ID**：`RiversSwapVertical`（`1080×1920 / 30fps`，第 `0–14` 帧无缝植入 `9:16` 海报封面并经 `embed_cover.py` 无损封入 `attached_pic`）
- **双比例高点击封面**：`RiversSwapCover9x16`（`1080×1920`）、`RiversSwapCover3x4`（`1080×1440`）
- **手机端极清视觉与安全区设计**：
  - **顶部安全留白**：`y = 0..135` 避开手机状态栏；`y = 140..248` 为顶栏双胶囊（左 `@Vibe知识大赏 + 幕次`，右动态水文数值读数）。
  - **主视觉剧场区**：`y = 268..1430`、`x ∈ [52, 956]` 避让右侧抖音交互按键与底栏；Canvas 内所有地图标注与剖面文字一律 **`≥ 28px` 粗体**，关键数值 **`92–124px`**，全片 **零 Emoji**。
  - **手机单行超大字幕区**：固定于 `bottom: 255px`（`y ≈ 1465..1665`），避让底部互动文案区；中文主字幕 **`56px` 超粗黑体**，每句严格 **`≤ 13` 字单行不换行**（`100%` 防截断），配 `26px` 英文对照。
- **核心核实数据与实景/DEM 资产**：
  - **水量与泥沙对比**：长江年均径流量约 **`9600 亿 m³`**，黄河天然年均径流量仅约 **`580 亿 m³`**（相差约 **`16.5 倍`**）；黄河历史天然年均输沙量高达 **`16 亿吨`**，远超长江。
  - **工程与治理现实**：南水北调东、中线一期全面通水以来累计调水已突破 **`920 亿 m³`**（超过一条半黄河年径流）；黄土高原大规模退耕还林还草与淤地坝治理后，近十年黄河年均来沙量已从 `16 亿吨` 骤降至 **`1.7–3 亿吨`**（降幅达 **`80%–90%`**），配合小浪底水利枢纽调水调沙护岸。
  - **开源实测 DEM 地图**（AWS Open Data / Mapzen Terrarium）：`china_dual`（中国双河全景 + 柔化琥珀黄土高原）、`yangtze_flood`（长江中下游 `0–40m` 低地 `31.89%` + 东海 `0–12m` 咸潮楔）、`north_plain`（华北平原 `0–60m` 水廊对照）。
  - **实景公版影像**：NASA `Building Up the Yellow River Delta.jpeg`、`Shanghai Yangtze River ISS`、`Three Gorges Dam, China.jpg`、`Sediment in the Yellow Sea (MODIS)` 与 CC0 `Xiaolangdi Dam`。

---

## 五幕竖屏全景分镜与转场编排

| 幕次 | 转场进/出 | 核心视觉机制与物理戏剧 | 核心 SFX 节拍 | 实测 DEM / 实拍图源 |
|---|---|---|---|---|
| **0. 首帧直出封面** | `0.00–0.45s` | `RiversSwapCover` 直出全中国双河地形与长江/黄河矢量对调箭头、朱红「16倍水量」印章 | 音乐前奏起势 | `dem_china_dual_base.jpg` |
| **第一幕 · 河床瞬间对调** | 进:`无`<br>出:`wave_wipe` | 上层 `china_dual` 真实地形显示长江/黄河实际轨迹，中段发生空间翻转对调动画；`5.8s` 竖屏专属片名卡；下部双河 **径流量柱 (`9600亿` vs `580亿`) 与输沙量柱 (`16亿吨`)** 液位飙升对比 | `ocean_surge`, `clock_tick`, `cinematic_boom`, `sub_drop`, `wave_wipe_sfx` | `dem_china_dual_base.jpg` + 真实经纬度坐标线 |
| **第二幕 · 第一场雨就崩盘** | 进:`wave_wipe`<br>出:`iris_portal` | `2A 南方`：垂直分屏，上方 **`drawRiverbedCutaway` 地上悬河剖面**（河床高出地面 `+10m`，江水灌入瞬间溃决倾泻！），下方 `yangtze_flood` 实测低地淹没图点亮武汉/洞庭/鄱阳/太湖 + `yangtze_shanghai.jpg`；<br>`2B 北方`：宽深峡谷槽内涓涓细流 + 黄色泥沙颗粒沉降淤塞 + `yellow_river_delta.jpg` | `water_submerge`, `ocean_surge`, `cinematic_boom`, `sonar_ping`, `sub_drop` | `dem_yangtze_flood_*`, `yangtze_shanghai.jpg`, `yellow_river_delta.jpg` |
| **第三幕 · 换床不换天必复原** | 进:`iris_portal`<br>出:`whip_left` | 声呐光圈切入 `china_dual` 高亮**秦岭—淮河 800mm 降水线**与**黄土高原产沙箭矢**；随后进入纵向双河 **`0年 → 1000年` 地貌自愈模拟剖面**（北槽逐层回填抬升成新悬河，南床被暴雨切穿松软沙堤下切基岩重构新长江）+ `yellow_sea_sediment.jpg` 浅海羽流图 | `sonar_ping`, `clock_tick`, `ocean_surge`, `whip_whoosh` | `dem_china_dual_base.jpg`, `yellow_sea_sediment.jpg` |
| **第四幕 · 若连水沙彻底互换** | 进:`whip_left`<br>出:`particle_weld` | `4A 北方`：竖屏同构图滑动揭示 **`drawSplitCompareSlider` 华北平原**（`现状悬河` vs `9600亿北江`），点亮郑州/开封/济南内河港，紧接 `@remotion/noise` 寒潮 `0°C` 冰晶结晶锁死航道；<br>`4B 南方与历史`：`yangtze_flood` 亮起**东海咸潮倒灌红楔**直扑上海太湖 + 中原/江南重心与大运河「北粮南运」竖向演变卡片 + `three_gorges.jpg` | `arrival_chime`, `ocean_surge`, `ice_calving`, `sub_drop`, `cinematic_boom` | `dem_north_plain_*`, `dem_yangtze_flood_saline.png`, `three_gorges.jpg` |
| **第五幕 · 不换河床也能改天** | 进:`pullback_cool`<br>出:`余韵落版` | 颗粒溶接切出全中国 `china_dual` **南水北调东中线蓝色输水脉动 (`920亿+ m³`) + 黄土高原翠绿蜕变 (`16亿吨 → 2~3亿吨`)**，联袂 CC0 `xiaolangdi.jpg` 调水调沙实景，最终落出水利部/黄委/NASA/Terrarium DEM 引用与免责声明 | `shimmer`, `arrival_chime`, `water_submerge` | `dem_china_dual_base.jpg`, `xiaolangdi.jpg` |
