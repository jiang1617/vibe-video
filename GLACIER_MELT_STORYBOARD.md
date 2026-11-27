# 《假如地球上所有的冰川一夜融化》分镜与术语核实工作单（v6.5.0）

- **合成 ID**：`GlacierMeltVertical`（1080×1920 @ 30fps，9:16 竖屏手机科普）
- **封面合成**：`GlacierMeltCover9x16`（1080×1920） / `GlacierMeltCover3x4`（1080×1440）
- **核心科研锚点**：
  1. **USGS / NSIDC 全球冰量账本**：若地球上所有陆地冰盖与山地冰川融化，海平面总计上升约 **66 米**（约 22 层楼高）；其中**南极冰盖**占全球冰量约 **91%**（贡献 **~58 米**），**格陵兰冰盖**占 **8%**（贡献 **7.4 米**），其余全部山地冰川与冰帽不到 **1%**（约 **0.5 米**）。
  2. **全球淡水占比（USGS）**：地球淡水仅占总水量的约 2.5%，而这有限淡水中 **68.7%** 被封存在冰川与极地冰盖之中。
  3. **NASA GRACE / GRACE-FO 实时监测与 AMOC**：格陵兰目前平均每年失冰 **264–280 Gt（约 2,700 亿吨）**，南极约 **130–150 Gt（约 1,400 亿吨）**，合计年均失冰超 **4,000 亿吨**；大量冷淡水涌入北大西洋会降低表层海水密度与下沉动力，拖慢甚至阻断大西洋经向翻转环流（AMOC）。
  4. **NASA BedMachine Antarctica / 冰后回弹 / 地球自转（PNAS 2024）**：南极总冰量约 **2,700 万 km³**；剥去几公里厚冰层后，西南极大量基岩其实低于海平面形成群岛，东南极为大陆高原；失去重压后地壳会像弹簧向上长期反弹（最高近千米）并诱发火山地震；两极冰水向赤道重分布会增大地球转动惯量，略微减慢地球自转、延长昼长。

---

## 大众科普“少术语·秒懂”四锚点映射

| 保留科学术语 | 生活化白话比喻 | 出现幕次 | 严禁出现的生僻晦涩词 |
| :--- | :--- | :--- | :--- |
| **陆冰 vs 浮冰** | 往满杯倒水会溢出 vs 杯里冰块融化不涨水 | 第 1 幕 | 阿基米德排水体积差、等静压平衡 |
| **大西洋洋流（AMOC）** | 地球暖气输送带（冷淡水卡停传送带） | 第 3 幕 | 温盐环流密度跃层、北大西洋深层水 |
| **冰后回弹** | 松开手的巨型弹簧（压弯地壳向上弹起） | 第 4 幕 | 冰川均衡调整（GIA）、地幔粘滞弛豫 |
| **地球自转减速** | 花样滑冰选手张开双臂降速 | 第 4 幕 | 转动惯量张量二阶矩、角动量非守恒微扰 |

---

## 7 列分镜脚本与镜头设计（45 句，单行 zh ≤ 15 汉字，en ≤ 52 字符）

| Cue | 幕次 | 屏幕大白话字幕（zh ≤ 15字） | 英文副标题（en ≤ 52 chars） | 配音文稿（带自然气口停顿） | 画面舞台与动效动作 | 音效与转场 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| c01 | Act 1 | 假如地球所有冰川一夜融化 | What if all ice on Earth melted overnight | 假如，地球上所有的冰川与冰盖，一夜之间全部融化，世界会变成什么样？ | 封面溶解入 Title Card；3D 极地冰盖发光并开始剥离 | `cinematic_boom` |
| c02 | Act 1 | 海平面将暴涨整整六十六米 | Global oceans would surge sixty-six meters | 第一秒最直观的冲击：全球海平面将一口气暴涨整整六十六米！ | 英雄数字 `66 米` 脉冲浮现，地球海岸线浅蓝海侵泛起 | `ocean_surge` |
| c03 | Act 1 | 相当于二十二层楼高的水墙 | A wall of water twenty-two stories tall | 六十六米什么概念？相当于一道二十二层楼高的巨型水墙，推向陆地。 | 高度剖面尺度标示 22 层楼水墙冲击效果 | `water_submerge` |
| c04 | Act 1 | 其中九成以上来自南极冰盖 | Over ninety percent sits in Antarctica | 那么多水从哪来？地球陆地冰九成以上都压在南极洲头上。 | 地球倾斜仰视南极洲巨型白冰盖高光点亮 `91%` | `shimmer` |
| c05 | Act 1 | 单是南极就占去五十八米 | Antarctica alone holds fifty-eight meters | 如果南极冰盖全化了，仅它一家就能把全球海平面推高五十八米。 | 南极板块占比柱状对比 + `58 米` 英雄计数器 | `data_ping` |
| c06 | Act 1 | 格陵兰岛贡献七点四米水位 | Greenland adds another seven point four | 排第二的是格陵兰岛冰盖，占全球冰量百分之八，能贡献七点四米。 | 地球北转聚焦格陵兰，标出 `8% · 7.4 米` | `arrival_chime` |
| c07 | Act 1 | 所有高山冰川加起来仅半米 | All mountain glaciers add half a meter | 至于大家熟悉的阿尔卑斯、喜马拉雅这些高山冰川，全部加起来其实只有约半米。 | 高山冰川对比标点亮 `0.5 米 (<1%)` | `data_ping` |
| c08 | Act 1 | 为什么北极海冰融化不涨水 | Why melting Arctic sea ice barely raises seas | 等等，北冰洋那么多浮冰怎么不算在内？因为海冰本来就泡在水里。 | **锚点①剧场**：双透明玻璃杯对比登场 | `ice_calving` |
| c09 | Act 1 | 浮冰占了体积，陆冰才是增量 | Floating ice displaces water, land ice pours in | 就像杯里的冰块化了水面不涨，只有陆地上的冰水倒进杯子才会溢出来！ | 右杯陆冰水滴注入水位线暴涨，`wave_wipe` 波浪转入第 2 幕 | `wave_wipe_sfx` |
| c10 | Act 2 | 六十多米海水扑向沿海城市 | Sixty-six meters slam into coastal skylines | 现在把这六十六米水位放到世界地图上，地球海岸线几乎被彻底重写。 | `coastal_megacity.jpg` 无框天际线全出血入镜 | `ocean_surge` |
| c11 | Act 2 | 无数摩天楼底部将浸泡海底 | Skyscrapers stand submerged waist deep at sea | 无数繁华滨海城市的摩天大楼，底下一两百米内的街区全数浸泡水底。 | 实拍摩天楼画面叠加动态 0m→20m→40m→66m 蓝色透明水墙上涨 | `water_submerge` |
| c12 | Act 2 | 我国东部两大平原连片变海 | China eastern plains sink beneath blue water | 把镜头拉向东亚，我国地势低平的东部两大平原将大片连成汪洋。 | 3D 地球推近东亚中国东部沿海，深海蓝精确 clip 漫入华北/长江流域 | `sonar_ping` |
| c13 | Act 2 | 华北与长三角瞬间告别海岸线 | Major deltas vanish beneath the rising tide | 华北平原、长三角与珠三角低地大面积退缩，昔日港口统统沉入海底。 | 坐标脉冲高亮京津/长三角/珠三角淹没区 | `sub_drop` |
| c14 | Act 2 | 泰山脚下出现山东海上孤岛 | Shandong highlands turn into a lonely island | 有趣的是，地势较高的泰山和胶东丘陵不会沉，反而变成一座海上大孤岛。 | 高亮保留山东孤岛轮廓对比四周汪洋 | `data_ping` |
| c15 | Act 2 | 整个孟加拉国几乎从地图抹去 | Nearly all of Bangladesh disappears underwater | 往南看，海拔极低的孟加拉国以及恒河三角洲，几乎整片从地图上抹去。 | 镜头南移孟加拉湾，三角洲被海洋蓝色吞没 | `water_submerge` |
| c16 | Act 2 | 欧洲低地荷兰丹麦全线失守 | Lowland Europe sinks beneath Atlantic waves | 转向西边的欧洲，低地国家荷兰、丹麦以及广袤的北欧平原全线失守。 | 地球平顺旋至欧洲与大西洋，北海内侵深蓝扩张 | `whoosh` |
| c17 | Act 2 | 伦敦巴黎威尼斯沦为海底遗迹 | London and Venice become underwater ruins | 伦敦、威尼斯甚至连通大西洋的巴黎低谷，都将成为新一代潜水博物馆。 | 欧洲名城水深标记脉冲闪烁 | `arrival_chime` |
| c18 | Act 2 | 黑海与里海在欧亚腹地牵手 | The Black and Caspian Seas merge into one | 就连黑海也会涨水溢出海峡，与原本内陆的里海在欧亚腹地连成巨型内海！ | 欧亚黑海-里海内陆连通水带发光打通 | `shimmer` |
| c19 | Act 2 | 北美佛罗里达彻底沉入大西洋 | Florida vanishes completely under the ocean | 而在北美，整条佛罗里达半岛彻底消失，南美的亚马孙也会倒灌出内海湾。 | 地球西转美洲收尾，`whip_left` 高速甩镜入第 3 幕 | `whip_whoosh` |
| c20 | Act 3 | 比淹没更要命的是淡水危机 | Worse than flooding is losing drinking water | 很多人以为这只是买船的问题，其实比淹没更要命的，是全人类的淡水危机！ | 全屏警报光学耀斑 + 地球淡水占比环形拆解 | `riser_impact` |
| c21 | Act 3 | 地球近七成淡水被冻在冰里 | Nearly seventy percent of freshwater is ice | 地球表面只有不到百分之三的水是淡水，而其中百分之六十八点七都冻在冰里。 | 英雄数字 `68.7%` 极速弹出，“宝贵淡水库”提示 | `data_ping` |
| c22 | Act 3 | 一夜融化全倾倒进咸水海洋 | All that pure water dumps into salty oceans | 冰川一夜全融，意味着人类最干净、最巨大的淡水储蓄罐，全倒进了咸水海里！ | 蓝色淡水瀑布注入咸水大海流失条动效 | `water_submerge` |
| c23 | Act 3 | 亚洲水塔雪山消失，大河断流 | Asian water towers dry up as glaciers go | 同时，被称为亚洲水塔的喜马拉雅雪山彻底光秃，长江黄河印度河失去夏季补给。 | `himalaya_glacier.jpg` 全出血实拍 + 雪线退缩去冰效 | `river_dryup` |
| c24 | Act 3 | 十多亿人瞬间面临吃水断粮 | Over a billion people face severe water crisis | 靠雪水灌溉的农田与城市干涸，亚洲十多亿人将立刻面临吃水与粮食危机。 | 枯黄河网对比与警示数字 `10亿+ 人口影响` | `sub_drop` |
| c25 | Act 3 | 冰冷水冲淡了北大西洋盐度 | Cold meltwater dilutes North Atlantic salt | 与此同时，格陵兰排出的海量极地淡水涌进北大西洋，把高盐海水猛烈冲淡。 | `greenland_meltwater.jpg` 融水河切入叠加北大西洋淡水扩散 | `ocean_surge` |
| c26 | Act 3 | 海水变轻沉不下去，洋流卡死 | Lighter water stops sinking and stalls currents | 盐度一降海水就变轻，沉不到海底，大西洋上那条地球暖气输送带当场卡死！ | **锚点②剧场**：3D 地球红色暖流被冰蓝淡水团堵截熄火 | `arctic_blizzard` |
| c27 | Act 3 | 地球暖气传送带在欧洲熄火 | Earth ocean heater shuts off across Europe | 没了暖流送热，明明在全球变暖的地球上，西欧和北欧反而可能陷入剧烈寒潮。 | 欧洲板块凝结冰青寒潮，“暖气断供”对比提示 | `heat_wind` |
| c28 | Act 3 | 失去白冰反光，地球疯吸太阳热 | Without bright ice mirrors, oceans trap heat | 而少了雪白冰盖反射八成多阳光，深色海水把太阳热全吃进去，引发气候失控！ | 白冰 85% 反射 vs 深海 10% 吸热剧场，`shock_ripple` 炸入第 4 幕 | `cinematic_boom` |
| c29 | Act 4 | 剥掉几公里冰层后，南极长啥样 | What hides beneath miles of Antarctic ice | 如果我们能把两三公里厚的冰层全部剥走，真实的南极大陆到底长什么样？ | `antarctica_ice_sheet.jpg` 剥离过渡至南极点底视地球 | `sonar_ping` |
| c30 | Act 4 | 卫星透视揭开深埋海底的真相 | Radar scans reveal the true hidden continent | 依靠美国宇航局 BedMachine 穿透雷达，科学家早已绘制出冰下基岩地图。 | 雷达扫描绿蓝线扫过南极底视地球，`iceMelt` 剥离至 100% | `shimmer` |
| c31 | Act 4 | 东半边是高原，西半边变群岛 | Eastern highlands meet western island chains | 原来没有冰的南极并非铁板一块，东边是古老高原，西边大块陆地其实沉在海底变成群岛！ | 高亮东西南极地质分裂对比与浅海裂谷群岛 | `arrival_chime` |
| c32 | Act 4 | 两千七百万立方公里重压消失 | Crushing weight vanishes across the crust | 别忘了，那层冰总重达到两千七百万立方公里，把地壳硬生生压凹进地幔。 | 英雄大字 `2,700万 km³ 冰压卸载` | `tectonic_rumble` |
| c33 | Act 4 | 压弯的地壳像弹簧向上猛弹 | Bent bedrock springs upward like a giant coil | 当万亿吨重担一夜卸掉，被压扁的地球外壳就会像松开手的巨型弹簧猛烈回弹！ | **锚点③剧场**：巨型物理弹簧从压弯状态猛然向上反弹 | `mountain_crack` |
| c34 | Act 4 | 剧烈回弹将唤醒沉睡地震火山 | Rebounding crust awakens quakes and volcanoes | 这种地壳反弹不仅高度可达数百上千米，还会释放应力，唤醒无数地震与火山。 | 地壳脉冲地震同心圆与红橙火山热点闪现 | `tectonic_rumble` |
| c35 | Act 4 | 更离奇的是地球自转都变慢了 | Strangely enough, Earth spin begins to slow | 更让人跌破眼镜的是：连地球每天转圈的速度，都会因为融冰悄悄变慢！ | 地球自转轴脉冲与计时警示灯亮起 | `data_ping` |
| c36 | Act 4 | 两极海量冰水涌向赤道那一圈 | Polar water rushes outward to the equator | 本来集中蹲在南北两极旋转轴附近的重物，融化后全涌向胖胖的赤道那一圈。 | 蓝金水流箭标从两极向赤道鼓起迁移 | `whoosh` |
| c37 | Act 4 | 就像花滑选手张开双臂减速 | Just like a spinning skater opening their arms | 就像旋转的花样滑冰运动员突然张开双臂，地球转得慢了一点，一天偷偷变长！ | **锚点④剧场**：花滑旋转简图对比 + `warp_zoom` 光速入终幕 | `shimmer` |
| c38 | Act 5 | 所幸现实中全融化需要数千年 | Luckily full melting takes thousands of years | 所幸，大自然把所有冰川彻底融完至少需要几千年，绝不会真的一夜发生。 | 时间尺度从一夜拉宽至数千年平缓波浪 | `arrival_chime` |
| c39 | Act 5 | 但警报早已在我们眼前拉响 | Yet the alarm is already ringing right now | 但是，这并不代表我们高枕无忧——融化的警报，此刻就响在眼前！ | `calving_glacier.jpg` 巨大冰川崩解入海实拍冲击 | `ice_calving` |
| c40 | Act 5 | NASA卫星测出每年少四千亿吨冰 | Satellites track four hundred billion tons lost | 美国宇航局重力卫星实测：地球现在每年正在净流失超过四千亿吨冰川！ | 实测仪表盘大字：`4,000+ 亿吨/年` | `data_ping` |
| c41 | Act 5 | 格陵兰两千七百亿吨正在入海 | Greenland sheds nearly three hundred gigatons | 光是格陵兰每年就化掉约两千七百亿吨，南极也正在每年流失一千四百亿吨。 | 格陵兰 `2700亿吨` + 南极 `1400亿吨` 双柱脉冲 | `ocean_surge` |
| c42 | Act 5 | 即便本世纪只涨一两米也够呛 | Even one or two meters hits coastal homes | 不必等到六十六米，哪怕本世纪海平面只上升一到两米，就已经足够改变全球格局。 | 1–2 米海平面配合风暴潮淹没低洼带演示 | `sub_drop` |
| c43 | Act 5 | 无数沿海港湾将被风暴潮吞没 | Storm surges will test every seawall on Earth | 叠加台风与天文大潮，无数沿海都市、盐碱良田和百年海塘都将面临残酷考验。 | 地球蓝金边缘呼吸与海防警报线闪烁 | `cinematic_boom` |
| c44 | Act 5 | 你所在的城市海拔超过66米吗 | Is your city above sixty-six meters high | 我们或许不用太慌张，但值得低头算一算：你现在脚下的海拔，超过六十六米吗？ | 淡入高可读提问大字与海拔坐标尺 | `arrival_chime` |
| c45 | Act 5 | 评论区留下你的海拔坐标，下期见 | Drop your elevation below, see you next time | 在评论区写下你的城市和海拔，点赞收藏，我们下个假设见！ | 4 条权威科学实证文献清单完整收尾 | `sub_drop` |
