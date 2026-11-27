# 《布莱斯悖论 · Braess's Paradox》分镜脚本

- **作品定位**：Vibe 知识大赏 · 无旁白口播 / 双语字幕 / 动态粒子与几何推演
- **画幅与规格**：`1920 × 1080`（16:9 横屏） · `30 fps` · 总时长 `56s`（`1680 frames`）
- **视觉基调**：深空暗色背景（`#06080E`）+ 极细微点阵网格；流光粒子与霓虹辉光；克制的等宽遥测 HUD；无多余装饰。
- **数学设定**：总车流 4,000 辆；可变耗时路段 `S→A` 与 `B→E` 耗时均为 `40 × 流量比例`（半载 20 min，满载 40 min）；固定高速 `A→E` 与 `S→B` 恒定 `45 min`；捷径 `A→B` 耗时 `0 min`。

---

## 分镜时间轴明细

| 幕次 | 时间范围 | 帧范围 (30fps) | 画面与粒子动态 | 右上角 HUD 数据 | 底部双语字幕（中 / 英） | 音乐情绪 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Act 1<br>对称均衡** | `00:00 – 00:08` | `0 – 240` | 深空点阵淡入，菱形路网从 `S` 向 `A/B` 再向 `E` 依次绘制；144 颗青蓝色流光粒子从 `S` 均匀分流 50% 走上路、50% 走下路，速度轻快平稳。 | `65.0 min`<br>`EQUILIBRIUM`<br>分流：`100% / 0%` | `0.6s–4.1s`：<br>4,000 辆车，两条完全对称的路<br>*4,000 commuters. Two symmetric routes.*<br><br>`4.4s–7.8s`：<br>车流完美均摊，每人耗时 65 分钟<br>*Traffic splits evenly. Everyone arrives in 65 min.* | Dsus2 低沉温暖铺底 + 60 BPM 轻柔心跳脉冲 |
| **Act 2<br>零耗时捷径** | `00:08 – 00:17` | `240 – 510` | `8.4s` 中央节点 `A→B` 垂直拉出一条金色光束捷径（标注 `0 min`），带向下流动的引导箭头。`12.2s` 一颗耀眼的金色“先驱探测粒子”沿 `S→A→B→E` 极速穿行，实时弹出 `40 min PATH` 尾迹。 | `65.0 min`<br>徽章切为金色：<br>`SHORTCUT: 40 MIN` | `8.6s–12.6s`：<br>现在，中央修通了一条零耗时的超级捷径<br>*Now, a zero-cost shortcut opens from A to B.*<br><br>`13.0s–16.8s`：<br>走新路只需 40 分钟，谁会拒绝呢？<br>*The new path takes just 40 min. Why not take it?* | 伴随轻柔高频金属钟鸣（Chime），制造“发现捷径”的诱惑感 |
| **Act 3<br>理性坍塌** | `00:17 – 00:31` | `510 – 930` | 粒子出于个体理性陆续抛弃 `A→E` 与 `S→B`（两条固定高速暗淡为虚线），全数涌入 `S→A→B→E`。`S→A` 和 `B→E` 密度翻倍、流速减半、粒子密集成簇并由青变琥珀再变绯红，路牌读数从 `20 min` 爬升至 `40 min`。 | `65.0 → 80.0 min`<br>折线图陡峭上扬<br>徽章翻红：`+15.0 MIN WORSE`<br>捷径占比 `0% → 100%` | `17.5s–21.6s`：<br>每个人都理性地选择了更快的路线<br>*Every driver rationally chooses the faster path.*<br><br>`22.0s–26.4s`：<br>捷径将全部车流汇入同一段瓶颈<br>*The shortcut funnels every car into the same bottlenecks.*<br><br>`26.8s–30.8s`：<br>最终，全员耗时从 65 分钟恶化到 80 分钟<br>*Result: everyone's commute worsens from 65 to 80 min.* | 加入微弱不协和弦张力层（Eb3），营造压迫与焦灼氛围 |
| **Act 4<br>纳什锁死** | `00:31 – 00:39` | `930 – 1170` | 系统锁死在全红拥堵态。`32.0s` 触发反事实推演：一条青色虚线探针尝试沿旧路 `S→A→E` 突围，旁白浮窗实时核算：`40 + 45 = 85 min (> 80)`，改道反而更慢，探针熄灭。 | `80.0 min`<br>保持峰值红线<br>捷径占比 `100%` | `31.5s–35.1s`：<br>更残酷的是，没有人敢独自改回原路<br>*Worse still, no single driver can afford to switch back.*<br><br>`35.4s–38.8s`：<br>个人理性的总和，锁死了集体的最优解<br>*Individual rationality locks in collective failure.* | 张力持续悬停 |
| **Act 5<br>少即是多** | `00:39 – 00:49` | `1170 – 1470` | `39.6s` 一道锋利红光斜切过 `A→B` 中点，金色捷径应声断裂消散。车流被迫重新分散至 `S→A→E` 与 `S→B→E`，红光褪去恢复为流动的电光青，`S→A` 与 `B→E` 车速加快，路牌回落至 `20 min`。 | `80.0 → 65.0 min`<br>折线图回落基线<br>恢复 `EQUILIBRIUM` | `39.6s–43.6s`：<br>唯一的破局之道，是拆掉那条“多余”的捷径<br>*The only fix: close the shortcut.*<br><br>`44.0s–48.6s`：<br>减少选择之后，系统反而重归畅通<br>*Removing a road makes everyone arrive faster.* | 断裂瞬态低音脉冲，随后不协和音退去，重归澄澈 Dsus2 |
| **Act 6<br>留白尾声** | `00:49 – 00:56` | `1470 – 1680` | 路网背景优雅暗化为 24% 透明度继续微弱脉动；屏幕中央浮现极简标题卡：`DIETRICH BRAESS · 1968` / `布莱斯悖论` / `+1 SHORTCUT → 65 min → 80 min` 与双语核心结语。 | 随背景一同隐退留白 | 居中标题卡：<br>局部的捷径，有时正是全局的拥堵<br>*Adding capacity to a network can reduce overall performance.* | 缓慢淡出留白 |
