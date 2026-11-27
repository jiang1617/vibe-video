# 分镜与音画脚本：《假如太平洋海平面上升 50 米，会对周边哪些国家造成什么影响？》（Vibe 知识大赏 v6.0 版）

- **主合成 ID**：`PacificRise50m`（`1920×1080 / 30fps`，第 `0–14` 帧无缝植入 `16:9` 海报封面并经 `embed_cover.py` 无损封入 `attached_pic`）
- **双比例高点击封面**：`PacificCover16x9`（`1920×1080`）、`PacificCover3x4`（`1080×1440`）
- **核心开源项目与实测数据整合**：
  - **开源矢量地球引擎**：`d3-geo` (`geoOrthographic` / `geoPath` / `geoGraticule10` / `geoInterpolate`) + `topojson-client` + Natural Earth `world-atlas/countries-110m.json`；
  - **开源程序化流体噪声**：`@remotion/noise`（`noise2D` 驱动涌浪波峰、水线弯月面与流体扫屏 `drawLiquidWaveWipe`）；
  - **实测数字高程 DEM 淹没**：基于 **AWS Open Data / Mapzen Terrarium DEM** 瓦片（公式 `elev = (R*256 + G + B/256) - 32768`）真实测算 `0–10m` / `10–30m` / `30–50m` 渐进淹没区与精确 Web Mercator 坐标投影；
  - **核实科学数据**：南极冰盖全融潜在海平面上升 **`~58–60 m`**、格陵兰冰盖 **`~7.4 m`**、全球陆冰总计 **`~65 m`**（NASA/USGS/NSIDC）；图瓦卢最高海拔 **`4.6 m`**（居民环礁均高 `1–2 m`）；上海平均 **`~4 m`**、江苏平均 **`~24 m`**；关东平原主体 `20–30 m`；越南湄公河三角洲平均 **`~0.8 m`**（近两千万居民）；泰国曼谷 **`~1.5 m`**；印尼雅加达约 **`40%`** 市区已低于海平面；美国加州萨克拉门托约 **`~9 m`**；澳大利亚约 **`85%`** 人口集中沿海带；
  - **v6.0 广播级人声母带与逐句动态韵律**：选用 `zh-CN-YunyangNeural` 沉稳纪录片男声，对钩子、转折与落版单独调节 `rate` / `pitch`，全句经过 `_broadcast_vocal_master`（75Hz 高通 + 165Hz 胸腔 + 340Hz 去闷 + 3kHz 字头清晰 + 8.5kHz 空气感 + 光学压缩 + 立体声播音棚早期反射），并叠加 `ocean_surge` / `sonar_ping` / `water_submerge` / `ice_calving` / `wave_wipe_sfx` / `cinematic_boom` 等立体声 SFX。

---

## 六幕全景分镜与转场编排

| 幕次 | 转场进/出 | 核心视觉机制与物理戏剧 | 核心 SFX 节拍 | 实测 DEM / 实拍图源 |
|---|---|---|---|---|
| **0. 首帧直出封面** | `0.00–0.45s` | `PacificCover` 直出真实中国东部 `+50m` Terrarium DEM 淹没图与朱砂「50米 淹没」印章 | 音乐起势 | `dem_china_50m.jpg` (AWS Terrarium DEM) |
| **第一幕 · 五十米有多恐怖？** | 进:`无`<br>出:`wave_wipe` | `drawWaterlineCutaway` 水线剖面演示 `0→50m` 淹没图瓦卢 `4.6m` 礁岛与 **16 层海岸高楼**（水下丁达尔光束）；`6.2s` 旋转 3D 太平洋矢量地球片名卡；南极 `58m` vs 格陵兰 `7.4m` 冰量柱 | `ocean_surge`, `clock_tick`, `cinematic_boom`, `water_submerge`, `ice_calving`, `wave_wipe_sfx` | `antarctica_ice.jpg` (`Public domain` NASA) + `d3-geo` 矢量球 |
| **第二幕 · 岛国与东亚黄金腹地** | 进:`wave_wipe`<br>出:`iris_portal` | `d3-geo` 3D 太平洋球微距环礁国家群 + `tuvalu_atoll.jpg`；切换**中国东部真实 Terrarium DEM** `0→10→30→50m` 渐进水淹，联动 `shanghai_iss.jpg` 夜光实拍，标注上海 `4m`、江苏 `24m`、华北退缩四百公里、泰山成岛、珠三角内湾 | `sonar_ping`, `water_submerge`, `ocean_surge`, `sub_drop`, `cinematic_boom` | `dem_china_*`, `tuvalu_atoll.jpg`, `shanghai_iss.jpg` (`Public domain`) |
| **第三幕 · 日本列岛与东南亚粮仓** | 进:`iris_portal`<br>出:`whip_left` | 声呐聚焦切入**日本列岛真实 DEM 同构图对比滑窗**（`0m` vs `+50m` 关东/大阪/名古屋淹没）+ `tokyo_iss.jpg`；转入**东南亚真实 DEM** `0→50m` 渐进淹没 + `mekong_nasa.jpg`，标注湄公河 `0.8m`（2000 万人米仓）、曼谷 `1.5m` 与雅加达 `40%` 低洼 | `sonar_ping`, `ocean_surge`, `water_submerge`, `whip_whoosh` (`pan +0.75→-0.8`) | `dem_japan_*`, `dem_sea_*`, `tokyo_iss.jpg`, `mekong_nasa.jpg` (`Public domain`) |
| **第四幕 · 太平洋东岸与南岸分化** | 进:`whip_left`<br>出:`particle_weld` | 横甩入**美国加州真实 DEM 淹没**（金门海峡突破淹没萨克拉门托 `9m`，中央谷地变成南北内海）+ `sf_bay_iss.jpg`；随后 3D `d3-geo` 地球旋转向南，高亮**智利/秘鲁安第斯山盾阻挡** vs **澳大利亚 85% 沿海聚居红线** | `arrival_chime`, `ocean_surge`, `sub_drop`, `cinematic_boom` | `dem_cali_*`, `sf_bay_iss.jpg` (`Public domain`) + `d3-geo` Natural Earth |
| **第五幕 · 全球供应链大断链** | 进:`particle_weld`<br>出:`overexpose_flip` | 颗粒溶接成全盆地 `d3-geo` 太平洋矢量地球，7 条大圆跨洋航弧连通上海港、东京湾、新加坡与洛杉矶港，依次爆发 `drawChromaticImpact` 红蓝微色差断链告警 | `sub_drop`, `sonar_ping`, `clock_tick`, `cinematic_boom`, `riser_impact` | `d3-geo` + `topojson-client` + `world-atlas/countries-110m.json` |
| **第六幕 · 倒计时其实早已开始** | 进:`pullback_cool`<br>出:`余韵落版` | 全片唯一冷却后拉：严谨点明全融需千年而 **`0.5–1m` 叠加风暴潮** 已在眼前，依次点亮「雅加达迁都」「图瓦卢数字立国」「海岸韧性工程」三柱石，并完整落出 IPCC / NASA / Terrarium DEM / Natural Earth 学术与图源声明 | `shimmer`, `arrival_chime` | IPCC AR6 / NASA / USGS / Mapzen Terrarium / Natural Earth / Wikimedia |
