# 分镜与音画脚本：《如果地球同时拥有三颗月亮》（Vibe 知识大赏 v4.6 NASA 真实纹理 + 3D Z 排序版）

- **主合成 ID**：`ThreeMoonsEarth` (`1920×1080 / 30fps / 5341 帧 / 178.033s`)
- **双比例封面 ID**：`ThreeMoonsCover16x9` (`1920×1080`)、`ThreeMoonsCover3x4` (`1080×1440`)
- **视觉升级要点（铁律 24 落地）**：全部地球、月球、火山/冰月卫星与日全食全部使用紧裁黑边后的 NASA / Wikimedia Commons 真实高清摄影与等距纹理 + 球面晨昏线 + 大气瑞利光环 + **前后 3D Z 深度排序（真正实现卫星与行星环穿过地球后方被遮挡、前方飞越地球本体）**。
- **声音方案（三轨母带 `public/three_moons_audio.wav`）**：
  - **配音轨**：Edge Neural TTS (`zh-CN-YunjianNeural`, `rate=+4%`)，39 句中文实测波形反推零漂移 `src/three_moons/timeline.ts`（RMS `-20.01 dBFS` / Peak `0.8448`）。
  - **配乐轨**：*We Never* 无缝续接，侧链平滑自动闪避（RMS `-23.90 dBFS` / Peak `0.5641`）。
  - **SFX 拟音轨**：32 组帧级锚定 SFX（`whoosh` 提前切点 `150ms`、`riser_impact` 撞击前 `80ms` 收束、`hurricane_swell`、`tectonic_rumble`、`mountain_crack`、`clock_tick`、`shimmer`），总混音峰值 `0.89` 零削波。

---

## 六幕全景分镜

| 幕次 | 时间区间（秒） | 核心视觉奇观与 3D 真实纹理机制 | SFX 节点 | 科学依据 / 图源 |
|---|---|---|---|---|
| **第一幕 · 三月当空** | `0.00 – 29.73` | 夜空海平面倒映 LROC 月面、FullMoon2010 与 Europa 三颗真实卫星，浪墙骤起触发震撼片名卡 (`12.09–18.29s`)；拉升展示 150 万公里地球希尔球内 3D Z-排序拥挤轨道 | `shimmer`, `riser_impact`, `data_ping`, `tectonic_rumble` | 地球希尔球约 `1.5×10⁶ km` |
| **第二幕 · 十倍巨潮** | `29.73 – 59.981` | `F ∝ 1/d³` 反三次方定律；三星连珠（Syzygy）引力激光聚焦 NASA 地球，蓝色海洋潮汐椭球剧烈拉伸；右侧沿海摩天大楼剖面遭 `40m+` 巨浪吞没并露干涸海床 | `whoosh`, `hurricane_swell`, `data_ping`, `riser_impact` | 潮汐三次方反比、三星连珠共振、现代平均潮差 `1~2 m` |
| **第三幕 · 白夜与狂暴地壳** | `59.981 – 95.475` | 夜空 `×8` 眩光抹平银河；切出 `2017 日全食实景日冕` 与掠过大陆的本影暗斑；并置 `NASA Galileo 真彩色木卫一 Io (1:2:4 共振)` 与地幔熔岩裂隙脉冲震颤的地球 | `whoosh`, `shimmer`, `clock_tick`, `tectonic_rumble`, `mountain_crack` | 拉普拉斯 `1:2:4` 共振、木卫一潮汐火山 |
| **第四幕 · 三体混沌** | `95.475 – 122.364` | 对比木星 `5300 万 km` 与地球狭小稳定区；实演三大混沌终局：外月沿双曲线引力弹弓甩飞、双月相撞迸发火花冲击波、内月螺旋跌向洛希极限红线 | `whoosh`, `data_ping`, `clock_tick`, `riser_impact`, `tectonic_rumble` | 三体引力扰动与长期轨道不稳定 |
| **第五幕 · 撕裂成环** | `122.364 – 147.933` | 内月触碰 `18,000 km (2.44 R⊕)` 流体洛希极限拉伸炸裂，演化为**真 3D 前后遮挡行星光环**横跨地球并投射千里赤道暗影带，流星火雨袭来、卫星全灭 | `whoosh`, `clock_tick`, `riser_impact`, `shimmer`, `heat_wind`, `mountain_crack` | 流体洛希极限公式、`Roche Ring Shadow Cooling` |
| **第六幕 · 唯一月亮的温柔** | `147.933 – 178.033` | 切回 NASA `Apollo 17` 蓝色弹珠揭示真实捕手 `2024 PT5 (~11 m)` 与天问二号目标震荡天星 `Kamoʻoalewa (~40–100 m)`；最终展示唯一月球锁定 `23.4°` 黄赤交角陀螺仪，金句与文献署名落版 | `whoosh`, `data_ping`, `shimmer` | `2024 PT5`、震荡天星实测、`23.4°` 轴倾角稳态 |
