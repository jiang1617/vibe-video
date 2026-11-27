# v10.0 实测地形沙盘与具象兵棋示意图规范（Cartography & Illustrated Diagrams v10）

> 针对「地理折线过于简陋、非地图示意图停留在抽象几条线段或孤立圆圈」的痛点，v10.0 建立在实测数字高程（AWS/Mapzen Terrarium DEM）与立体矢量具象绘画之上，全面服务中国历史博弈、战争推演与古今人文题材。

## 1. 实测地形沙盘管线（双视觉模态）

使用 `scripts/build_chuhan_dem_maps.py`（或同构项目脚本）基于 AWS/Mapzen Terrarium `z=6` 真实海拔瓦片，严格以 Web Mercator 投影裁切战区，同步导出同源两套色彩模式的高清浮雕底图（长边 `1180px`）及像素级经纬度投影文件 `demRegions.ts`：

1. **古舆青绿宣纸版 (`*_parchment.jpg`)**：适配浅色宋锦宣纸舞台（`#F6F2E9`）。
   - 海洋：`#DCEAF0 → #BFD8E4` 淡青玉水域。
   - 平原/河谷：`#EAE5D2 → #CFD9BD` 温润青绿；丘陵山地平滑过渡至古画赭石/石青（`#C2B28F → #9A7D5B → #786049`），柔和山影（`0.64..1.14`）叠加古铜海岸线。
2. **夜战青铜沙盘版 (`*_night.jpg`)**：适配深墨夜战暗账舞台（`#0B1220`）。
   - 海洋：`#0B1626 → #060D18` 深邃玄海；平原 `#172736 → #1F3542`；秦岭/太行等山脉棱脊呈现温润青铜暗金浮雕（`#3A4A4D → #6B5C46 → #9C835E`），锐利立体山影（`0.42..1.28`）配细青蓝海岸勾边。

## 2. `motion_v10_kit.ts` 核心精工组件清单

所有新项目通过 `export * from '.../motion_v10_kit'` 自动获得向下兼容全部 v9/v8/v7/v6/v5 接口及以下 10 组具象绘件：

- `drawIllustratedMapFrame`：铜钉沙盘厚框、四角汉代回纹角饰、内暗角渐晕、淡经纬丝网、八向矢量罗盘仪（Compass Rose，「北」标）与古代汉里比例尺。
- `drawSmoothRiverChannel`：对高密度实测河道点执行 Catmull-Rom 样条平滑，三层发光河槽 + 流速光波虚线 + 带描边古河名标签。
- `drawTerritoryBlob`：平滑闭合势力疆域半透明渐变填色、发光疆界线与居中柔和地名水印。
- `drawCitadelMarker`：微缩汉代城台梯形夯土、城垛、拱门、箭楼/关隘/栈道剪影 + 随时间摇曳的三角战旗（支持 `flipToHanProgress` 翻旗归汉冲击波）+ 高对比城名牌与状态小徽章。
- `drawRibbonArmyArrow`：渐宽立体丝带行军箭带、双边描金边、流动流光箭头、双倒钩青铜箭镞与尖端微粒尘焰（支持 `main_assault` / `flank_raid` / `retreat_shatter`）。
- `drawBattleClashMarker`：交叉青铜双戟碰撞图标、星芒火花、冲击波纹与深底金框战役战果牌（如 `彭城 · 3万破56万`）。
- `drawBronzeScaleIllustrated`：阶梯青铜座 + 刻度圆盘指针 + 雕花横梁 + 垂直重力悬链 + 立体弧面铜盘 + 具象堆叠的兵符/粮袋/玉玺砝码方块。
- `drawHeroAbilityCompass`：六维兵法青铜罗盘对比图（多圈网格、端头维标、双阵营填色轮廓与顶点光珠）。
- `drawDominoCausalChain`：立体透视青铜简牌多米诺倾倒因果链（碰撞火花、发光传导管、已倾变色与后果铭牌）。
- `drawEpicParallelScrollTrack`：青铜刻尺年标底座 + 双轨丝绸发光平行历史轴 + 立体微图标节点卡片 + 朱砂篆印。

## 3. 防遮挡与性能守则

- 所有地图画布标注严格保证 `fontSize >= 22px`，城名与状态胶囊避开河道与临近旗帜。
- DEM 地形底图在 Canvas 组件挂载时通过 Remotion `delayRender` 一次性预加载，严禁逐帧做重度像素滤镜运算，单帧 Canvas 绘制维持高效零卡顿。
