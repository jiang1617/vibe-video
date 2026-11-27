# 分镜与音画脚本：《假如青藏高原变成了平原，会对中国乃至周边产生什么影响？》（Vibe 知识大赏 v5.0 版）

- **主合成 ID**：`TibetPlainWorld`（`1920×1080 / 30fps`，第 `0–14` 帧无缝植入 `16:9` 海报封面并经 `embed_cover.py` 双保险封入 `attached_pic`）
- **双比例高点击封面**：`TibetPlainCover16x9`（`1920×1080`）、`TibetPlainCover3x4`（`1080×1440`）
- **v5.0 观感四大升级核心**：
  1. **闭合物理弹簧与动作分层**：全部 UI 指标、地理标注、脉冲波采用 `motionEngine.ts`（源自 `motion_v5_kit.ts`）物理阻尼弹簧 + 预备/过冲/回稳曲线，告别生硬线性滑动，并全程保持相机极缓推拉；
  2. **四式运动承接转场**：幕间严格匹配叙事动作流向——`Act 1→2` 推穿深入（`push_through`）、`Act 2→3` 同向横甩（`whip_left` + 二段回稳 + 速度拖尾）、`Act 3→4` 同种子粒子上升溶接（`particle_weld`）、`Act 4→5` 不对称径向过曝翻页（`overexpose_flip`）、`Act 5→6` 冷却后拉收敛（`pullback_cool`）；
  3. **真实 NASA 遥感实拍 + 同构图对比滑窗**：基于 Wikimedia Commons NASA MODIS / ISS 实拍（`tibet_modis.jpg`, `himalayas_iss.jpg`, `china_topo.jpg`, `taklamakan_nasa.jpg`, `yangtze_mouth.jpg`, `tibet_lakes.jpg`），并加入同像素坐标锁定 `SplitCompareSlider` 直接左右滑动揭示「烟雨江南 30°N」与「副高荒漠 30°N」对比；
  4. **v5.0 立体声朝向 SFX + 人声净化混音**：配音轨施加 `85 Hz` 高通去闷 + `2.8 kHz` 清晰度均衡；新增 `plateau_collapse`、`monsoon_gush`、`arctic_blizzard`、`river_dryup`、`sandstorm_sweep`、`whip_whoosh`、`arrival_chime`、`sub_drop` 随画面方向做立体声像移动（`pan → panEnd`）。

---

## 六幕全景分镜与转场编排

| 幕次 | 转场进/出 | 核心视觉机制与物理戏剧 | 核心 SFX 节拍 | 科学文献 / 实拍图源 |
|---|---|---|---|---|
| **0. 首帧直出封面** | `0.00–0.45s` | `TibetPlainCover` 满屏定格 0.28s 后于前奏窗平滑溶解进入第一幕（零音画漂移） | 无干扰，音乐起势 | NASA ISS Himalayas 实拍 + 海拔归零视觉对比 |
| **第一幕 · 世界屋脊塌陷** | 进:`无`<br>出:`push_through` | 3D 亚欧地壳模型聚焦青藏 + 实拍 NASA MODIS 卫片；6.2s 纯享暗金片名卡；北纬 30° 地形剖面实测海拔由 `4,500m → 220m` 坍塌并伴随岩层热脉冲 | `sub_drop`, `clock_tick`, `plateau_collapse`, `riser_impact`, `shimmer` | NASA MODIS Tibetan Plateau (`Public Domain`), 丁林团队青藏隆升高度研究 |
| **第二幕 · 江南差点变撒哈拉** | 进:`push_through`<br>出:`whip_left` | 260 粒双向耦合气流（高空热泵吸湿 + 西风急流分流）→ 惊天反转亮起北纬 30° 开罗/利雅得/杭州同纬度带；**同构图滑动揭示窗**左右扫开「烟雨江南」与「副高荒漠」实景对比 | `monsoon_gush` (`pan -0.5→+0.4`), `sandstorm_sweep` (`pan -0.7→+0.7`), `sub_drop`, `whip_whoosh` | 中科院青藏所丁林/吴国雄等数值模拟实验；`yangtze_mouth.jpg` vs `taklamakan_nasa.jpg` (NASA) |
| **第三幕 · 西风洗牌与寒潮南下** | 进:`whip_left`<br>出:`particle_weld` | 甩镜刹停转入欧亚全景风场：大西洋西风湿气绕阻减弱斜插塔里木与河西，同时西伯利亚蓝色极涡失去喜马拉雅 8000m 挡板直扑恒河平原，新德里温度计骤跌 | `data_ping`, `monsoon_gush`, `arctic_blizzard`, 粒子上升溶接点 | Liu & Yin / Boos & Kuang 南亚季风与寒潮阻隔研究 |
| **第四幕 · 亚洲水塔熄火** | 进:`particle_weld`<br>出:`overexpose_flip` | 上升冰晶粒子在画面中央聚拢成「亚洲水塔」实拍群湖圆盘，随后长江、黄河、澜沧江、恒河、印度河五条放射水脉逐段断流熄灭，下游受灾人口仪表停在 `~20 亿` | `arrival_chime`, `river_dryup`, `sub_drop`, `riser_impact` | 第二次青藏科考水塔变化公报；`tibet_lakes.jpg` (`NASA Earth Observatory`) |
| **第五幕 · 胡焕庸线与地缘剧变** | 进:`overexpose_flip`<br>出:`pullback_cool` | `china_topo.jpg` 全息地形底图：一边展示「成都—拉萨—中亚」平直高速铁道光束，另一边天平揭示「大河摇篮蒸发 + 胡焕庸线坍塌 + 八千米边界天堑归零」地缘冲突升维 | `rail_pass` (`pan -0.8→+0.8`), `sub_drop`, `arrival_chime` | `china_topo.jpg` (`NASA SRTM`), 胡焕庸人口线与华夏旱农文明格局 |
| **第六幕 · 地球最温柔的盾牌** | 进:`pullback_cool`<br>出:`余韵落版` | 全片唯一 `scale 0.91 → 0.99` 后拉沉浸收尾：NASA ISS 珠峰实拍星环渐亮，三重守护徽章（热泵 / 寒盾 / 水塔）逐次点亮后落出完整文献与图源清单 | `shimmer`, `arrival_chime` | 司马迁/科考文献风格严格标注；NASA / Wikimedia 图源致谢 |
