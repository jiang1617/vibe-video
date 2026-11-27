# 分镜与音画脚本：《如果大陆连成一块》（Vibe 知识大赏 v4.5 有声大片版）

- **主合成 ID**：`SupercontinentWorld` (`1920×1080 / 30fps / 5166 帧 / 172.200s`)
- **双比例封面 ID**：`SupercontinentCover16x9` (`1920×1080`)、`SupercontinentCover3x4` (`1080×1440`)
- **声音方案（三轨母带 `public/supercontinent_audio.wav`）**：
  - **配音轨**：开源 Edge Neural TTS (`zh-CN-YunjianNeural`, `rate=+4%`)，39 句逐句合成并反推生成零漂移 `src/supercontinent/timeline.ts`（RMS `-20.38 dBFS` / Peak `0.8448`）。
  - **配乐轨**：内置主题曲 *We Never* 无缝等长续接，侧链平滑自动闪避（说话段增益 ~`0.21`，片名卡/转场/结尾回升至 ~`0.64`，RMS `-24.08 dBFS`）。
  - **SFX 拟音轨**：33 个帧级锚定拟音（`whoosh` 提前切点 `150ms`、`riser_impact` 撞击前 `80ms` 收束 + 中频岩石脆响、`tectonic_rumble`、`mountain_crack`、`heat_wind`、`hurricane_swell`、`rail_pass`、`clock_tick`、`shimmer`），总混音峰值 `0.89` 零削波。

---

## 六幕全景分镜

| 幕次 | 时间区间（秒） | 核心视觉奇观与物理动效（全出血反 PPT） | SFX 节点 | 关键事实 / 图源 |
|---|---|---|---|---|
| **第一幕 · 大陆碰撞** | `0.00 – 28.455` | 七大洲板块蓄力后撤→加速碰撞→阻尼震屏+熔岩冲击波；`10.65–16.85s` 电影暗金片名卡；切入真实重建图与金色微距放大镜巡游 | `tectonic_rumble`, `rail_pass`, `riser_impact`, `shimmer`, `clock_tick` | 2.5 亿年前盘古大陆 (`Pangaea_200Ma.jpg`, Wikimedia CC BY-SA 4.0) |
| **第二幕 · 万米天堑** | `28.455 – 56.657` | 地壳对撞挤压剖面、褶皱抬升至 `10,800 m` 超越珠峰标尺；横移进入雨影粒子引擎：迎风坡倾盆暴雨 vs 背风坡炽热焚风荒漠 `2,000+ km` | `whoosh`, `mountain_crack`, `heat_wind` | 盘古中央山脉与地形雨影效应（推演示意） |
| **第三幕 · 五十度炼狱** | `56.657 – 90.639` | 内陆丧失海洋缓冲、夏季升温 `50°C` 等温线爆燃；超级季风双向周期翻转；三重热力叠加推动宜居绿环缩窄至 `8%–16%` | `whoosh`, `heat_wind`, `hurricane_swell`, `riser_impact`, `data_ping` | Farnsworth et al., *Nature Geoscience* (2023)（太阳 `+2.5%`、火山 CO2、湿球极限） |
| **第四幕 · 泛大洋狂飙** | `90.639 – 116.357` | 背面 70% 单一泛大洋视角，`345 km/h` 超级飓风螺旋风暴眼加速撞岸；澳洲与马达加斯加孤岛保护盾碎裂，物种竞争同质化 | `whoosh`, `hurricane_swell`, `riser_impact`, `tectonic_rumble` | Panthalassa 长风区飓风与孤岛隔离崩溃机制 |
| **第五幕 · 文明大洗牌** | `116.357 – 143.027` | 泛大陆夜间金色高铁光脉直连北京-巴黎-纽约-里约；随后蓝色海运航线熄灭打叉，80%+ 贸易依赖遭破坏，沿海 14 处咽喉节点闪红摩擦 | `whoosh`, `rail_pass`, `data_ping`, `mountain_crack` | UNCTAD 海运贸易占比超八成统计 |
| **第六幕 · 终极盘古** | `143.027 – 172.200` | `+0 Ma → +250 Ma` 地质时钟驱动大陆再次合拢并叠化出终极盘古轮廓；渐隐入 Apollo 17 蓝色弹珠与金色落版金句、学术与署名声明 | `whoosh`, `clock_tick`, `tectonic_rumble`, `shimmer` | 板块实测速率 `2–10 cm/yr`；Scotese `PangeaUltima.png` (CC0)；NASA Apollo 17 |

---

## 抖音发布文案模板（待交付核验后随片提供）

- `Vibe知识大赏 | 《如果大陆连成一块，世界会变成啥样？》`
- 正文摘要包含：`2023年 Nature Geoscience`、布里斯托大学 Farnsworth 团队、`40-50°C`、仅剩 `8%-16%` 哺乳动物宜居带、`+250 Ma` 终极盘古。
