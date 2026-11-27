/**
 * 《假如时间真的可以倒流》v10.1 全 16 套具象物理/机械实验剧场库
 * 全部核心内容严格锁入 DOUYIN_SAFE_ZONE (x ∈ [116, 916], w = 800, cx = 516, y ∈ [248, 1390])
 */
import { TR_CITATIONS, type TimeReverseImageBank } from './constants';
import {
  clamp01,
  DOUYIN_SAFE_ZONE,
  drawBambooScrollCalligraphy,
  drawBronzeScaleIllustrated,
  drawCinematicSparks,
  drawClassicalPortraitMedallion,
  drawDominoCausalChain,
  drawEditorialPhotoPlate,
  drawEpicParallelScrollTrack,
  drawHeroAbilityCompass,
  drawOdometerRoll,
  drawParticleMorphFormation,
  drawProgressivePolyline,
  drawWaxSealStamp,
  easeOutCubic,
  lerp,
  seededRandV8,
  smoothstep,
} from './motionEngine';
import { drawEditorialText } from './stageTheme';

const SZ = DOUYIN_SAFE_ZONE;
const SAFE_X = SZ.left + 8; // 124
const SAFE_W = SZ.width - 16; // 784
const SAFE_CX = SZ.cx; // 516

/** 公共精密矢量绘件：带咬合锯齿齿轮、罗马数字盘与可控制正反走向指针的立体黄铜怀表 */
export function drawPrecisionBrassPocketWatch(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    r: number;
    sec: number;
    reverseSpin: boolean;
    speedMult?: number;
    labelText?: string;
    isLight?: boolean;
  },
): void {
  const { cx, cy, r, sec, reverseSpin, speedMult = 1, labelText, isLight = false } = opts;
  const dir = reverseSpin ? -1 : 1;

  ctx.save();
  // 顶部怀表提环与旋转表冠
  ctx.strokeStyle = '#C99E4E';
  ctx.lineWidth = Math.max(4, r * 0.055);
  ctx.beginPath();
  ctx.arc(cx, cy - r * 1.18, r * 0.16, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#B45309';
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - r * 0.11, cy - r * 1.12, r * 0.22, r * 0.15, 4);
  ctx.fill();
  ctx.stroke();

  // 厚重黄铜外圈阴影与拉丝金属环
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  const rimG = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rimG.addColorStop(0, '#F8DF9C');
  rimG.addColorStop(0.45, '#B47C2C');
  rimG.addColorStop(1, '#5C3D12');
  ctx.fillStyle = rimG;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // 内部镂空深蓝黑机芯底盘
  const innerR = r * 0.84;
  ctx.fillStyle = isLight ? '#182234' : '#0B121F';
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#F5D78E';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // 内部两颗相互啮合的黄铜锯齿齿轮
  const drawGear = (gx: number, gy: number, gr: number, teeth: number, rot: number, fill: string) => {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(rot);
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i += 1) {
      const a = (i * Math.PI) / teeth;
      const rr = i % 2 === 0 ? gr : gr * 0.84;
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0B121F';
    ctx.beginPath();
    ctx.arc(0, 0, gr * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = fill;
    ctx.lineWidth = 2.5;
    for (let s = 0; s < 3; s += 1) {
      const a = (s * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -gr * 0.44, Math.sin(a) * -gr * 0.44);
      ctx.lineTo(Math.cos(a) * gr * 0.44, Math.sin(a) * gr * 0.44);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawGear(cx - innerR * 0.25, cy + innerR * 0.16, innerR * 0.34, 14, sec * dir * 1.4 * speedMult, 'rgba(245, 215, 142, 0.45)');
  drawGear(cx + innerR * 0.28, cy - innerR * 0.15, innerR * 0.26, 11, -sec * dir * 1.78 * speedMult, 'rgba(56, 189, 248, 0.36)');

  // 12 刻度环
  ctx.strokeStyle = '#FFF5D6';
  for (let i = 0; i < 60; i += 1) {
    const a = (i * Math.PI * 2) / 60;
    const isHour = i % 5 === 0;
    const r0 = innerR * (isHour ? 0.80 : 0.88);
    const r1 = innerR * 0.94;
    ctx.lineWidth = isHour ? 2.6 : 1.1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // 时针、分针、高速逆转/正转亮红秒针
  const secAngle = -Math.PI / 2 + sec * dir * 2.2 * speedMult;
  const minAngle = -Math.PI / 2 + sec * dir * 0.35 * speedMult;
  const hourAngle = -Math.PI / 2 + sec * dir * 0.08 * speedMult - 0.6;

  const drawHand = (ang: number, len: number, wid: number, col: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.strokeStyle = col;
    ctx.lineWidth = wid;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-len * 0.16, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();
    ctx.restore();
  };

  drawHand(hourAngle, innerR * 0.48, 5, '#FFFBEB');
  drawHand(minAngle, innerR * 0.68, 3.6, '#F5D78E');
  drawHand(secAngle, innerR * 0.82, 2.6, reverseSpin ? '#EF4444' : '#38BDF8');

  // 中心紫宝石轴承钉
  ctx.fillStyle = reverseSpin ? '#DC2626' : '#0284C7';
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFBEB';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 方向提示旋转箭头弧
  const arcR = r * 1.14;
  ctx.strokeStyle = reverseSpin ? 'rgba(239, 68, 68, 0.78)' : 'rgba(56, 189, 248, 0.78)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, arcR, Math.PI * 0.18, Math.PI * 0.82);
  ctx.stroke();
  const arrowTipAngle = reverseSpin ? Math.PI * 0.82 : Math.PI * 0.18;
  const ax = cx + Math.cos(arrowTipAngle) * arcR;
  const ay = cy + Math.sin(arrowTipAngle) * arcR;
  ctx.fillStyle = reverseSpin ? '#EF4444' : '#38BDF8';
  ctx.beginPath();
  ctx.arc(ax, ay, 5.5, 0, Math.PI * 2);
  ctx.fill();

  if (labelText) {
    drawEditorialText(ctx, labelText, cx, cy + r + 42, {
      size: 25,
      isLight,
      color: reverseSpin ? '#FCA5A5' : '#7DD3FC',
      weight: 800,
    });
  }
  ctx.restore();
}

/** 1. 装置 1（0.12s 开场钩子）：立体倒转黄铜机械怀表 + 18 块碎片悬浮倒聚 +「倒流？」红章 */
export function drawHookClockTheater(
  ctx: CanvasRenderingContext2D,
  opts: { sec: number; tLocal: number; shockProgress: number },
): void {
  const { sec, tLocal, shockProgress } = opts;
  const dropP = easeOutCubic(clamp01(tLocal / 0.25));
  const watchY = lerp(180, 480, dropP);

  drawPrecisionBrassPocketWatch(ctx, {
    cx: 315,
    cy: watchY,
    r: 152,
    sec,
    reverseSpin: true,
    speedMult: 1.5,
    labelText: '指针逆转中  Δt < 0',
    isLight: false,
  });

  // 右侧 16 块带青花纹饰陶瓷杯碎片先飞散再倒流重聚成具象瓷杯轮廓
  const reassembleP = smoothstep(0.16, 0.88, tLocal);
  const cupCx = 716;
  const cupCy = 482;
  const cupPts: [number, number, boolean][] = [
    // 杯沿拱弧 (带青花钴蓝釉边)
    [-58, -56, true], [-30, -61, true], [0, -63, true], [30, -61, true], [58, -56, true],
    // 杯身中腰收弧
    [-52, -20, false], [-18, -22, false], [18, -22, false], [52, -20, false],
    [-42, 18, false], [0, 20, true], [42, 18, false],
    // 杯底圈足与右侧杯耳碎片
    [-28, 52, true], [0, 56, false], [28, 52, true], [72, -16, true],
  ];
  const rand = seededRandV8(101);
  ctx.save();
  // 背景柔和瓷杯聚拢轮廓虚线参考环
  ctx.strokeStyle = `rgba(125, 211, 252, ${(0.22 + reassembleP * 0.45).toFixed(2)})`;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(cupCx - 64, cupCy - 62);
  ctx.quadraticCurveTo(cupCx - 54, cupCy + 42, cupCx - 30, cupCy + 64);
  ctx.lineTo(cupCx + 30, cupCy + 64);
  ctx.quadraticCurveTo(cupCx + 54, cupCy + 42, cupCx + 64, cupCy - 62);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < cupPts.length; i += 1) {
    const [dxCup, dyCup, isRim] = cupPts[i];
    const tx = cupCx + dxCup;
    const ty = cupCy + dyCup;
    const spreadAng = rand() * Math.PI * 2;
    const spreadR = 68 + rand() * 58;
    const sx = cupCx + Math.cos(spreadAng) * spreadR;
    const sy = Math.min(cupCy + 76, cupCy + Math.sin(spreadAng) * spreadR - 6);
    const px = lerp(sx, tx, easeOutCubic(reassembleP));
    const py = lerp(sy, ty, easeOutCubic(reassembleP));
    const rot = lerp((rand() - 0.5) * 2.4, 0, reassembleP);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.fillStyle = isRim ? '#EFF6FF' : i % 2 === 0 ? '#F8FAFC' : '#E2E8F0';
    ctx.strokeStyle = isRim ? '#3B82F6' : '#94A3B8';
    ctx.lineWidth = isRim ? 2.0 : 1.5;
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(13, -12 + (i % 3) * 3);
    ctx.lineTo(15, 11);
    ctx.lineTo(-10 + (i % 2) * 4, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (isRim) {
      ctx.strokeStyle = '#1D4ED8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-10, -7);
      ctx.lineTo(10, -8);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();

  drawEditorialText(ctx, '青花瓷杯碎片倒流重聚', cupCx, cupCy + 114, {
    size: 24,
    isLight: false,
    color: '#BAE6FD',
    weight: 800,
  });

  drawWaxSealStamp(ctx, {
    x: 808,
    y: 668,
    label: '倒流',
    dt: Math.max(0, sec - 0.3),
    size: 94,
    angleRad: -0.1,
    color: '#B91C1C',
  });

  if (tLocal >= 0.16 && tLocal <= 0.65) {
    drawCinematicSparks(ctx, 716, 482, (tLocal - 0.16) * 2.8, 88, 22, '#F5D78E');
  }

  // 下方安全区内物理发问卡（严格落入 SAFE_X..SAFE_X+SAFE_W）
  const cardA = smoothstep(0.02, 0.16, tLocal);
  const shock = smoothstep(0, 1, clamp01(shockProgress));
  ctx.save();
  ctx.globalAlpha *= cardA;
  ctx.fillStyle = 'rgba(11, 17, 30, 0.90)';
  ctx.strokeStyle = shock > 0.3 ? 'rgba(245, 215, 142, 0.78)' : 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, 760, SAFE_W, 520, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '物理学思想实验 · TIME REVERSAL', SAFE_CX, 835, {
    size: 30,
    isLight: false,
    color: '#7DD3FC',
    weight: 800,
  });
  drawEditorialText(ctx, '如果物理规律突然全体倒放', SAFE_CX, 922, {
    size: 40,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '碎掉的瓷杯不仅不会如你所愿飞回桌面', SAFE_CX, 1005, {
    size: 28,
    isLight: false,
    color: '#FFFBEB',
    weight: 700,
    maxWidth: SAFE_W - 64,
  });
  drawEditorialText(ctx, '光、声音、氧气与大脑记忆会先在第一秒改写一切！', SAFE_CX, 1075, {
    size: 26,
    isLight: false,
    color: '#FCA5A5',
    weight: 800,
    maxWidth: SAFE_W - 64,
  });

  // 底部实时热力学逆时读数胶囊条（替代空白进度条）
  const revTime = lerp(0.0, 4.6, reassembleP).toFixed(2);
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(SAFE_X + 52, 1148, SAFE_W - 104, 86, 12);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, `热力学推演计时  Δt = -${revTime} s  ←  0.00 s`, SAFE_CX, 1178, {
    size: 24,
    isLight: false,
    color: '#7DD3FC',
    weight: 800,
  });
  drawEditorialText(ctx, '第 1 秒优先触发：视网膜全盲 · 声波倒吸 · 记忆同步擦除', SAFE_CX, 1212, {
    size: 22,
    isLight: false,
    color: '#E2E8F0',
    weight: 700,
    maxWidth: SAFE_W - 130,
  });
  ctx.restore();
}

/** 2. 装置 2：后置 3.2s 粒子聚字片名卡《逆流之箭》（严格收拢在安全区内） */
export function drawTitleCardTheater(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  p: number,
): void {
  const progress = clamp01(p);
  const rand = seededRandV8(1877);
  const startPts: [number, number][] = [];
  const targetPts: [number, number][] = [];
  const count = 210;

  for (let i = 0; i < count; i += 1) {
    const a = rand() * Math.PI * 2;
    const rr = 120 + rand() * 290;
    startPts.push([SAFE_CX + Math.cos(a) * rr, h * 0.42 + Math.sin(a) * rr]);

    // 聚合成沙漏双锥轮廓与向左逆流的锋利箭头
    if (i < 140) {
      const k = (i / 140) * Math.PI * 2;
      const topCone = i < 70;
      const sx = topCone ? lerp(-145, 145, (i % 70) / 69) : lerp(-145, 145, ((i - 70) % 70) / 69);
      const sy = topCone ? -145 + Math.abs(sx) * 0.95 : 145 - Math.abs(sx) * 0.95;
      targetPts.push([SAFE_CX + sx + Math.sin(k) * 4, 485 + sy]);
    } else {
      const k = (i - 140) / 70;
      targetPts.push([lerp(720, 310, k), 485 + (rand() - 0.5) * 14]);
    }
  }

  drawParticleMorphFormation(ctx, {
    startPoints: startPts,
    targetPoints: targetPts,
    progress: smoothstep(0.02, 0.62, progress),
    colors: ['#F5D78E', '#38BDF8', '#F59E0B', '#FCA5A5'],
    radius: 3.1,
    seed: 1877,
  });

  const textA = smoothstep(0.22, 0.62, progress) * (1 - smoothstep(0.88, 1.0, progress));
  ctx.save();
  ctx.globalAlpha = textA;
  drawEditorialText(ctx, '硬核物理热力学深度推演', SAFE_CX, 725, {
    size: 32,
    isLight: false,
    color: '#7DD3FC',
    weight: 800,
  });
  drawEditorialText(ctx, '逆 流 之 箭', SAFE_CX, 845, {
    size: 102,
    isLight: false,
    color: '#FFFBEB',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '如果时间真的可以倒流，人类将面对什么', SAFE_CX, 950, {
    size: 34,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 800,
    maxWidth: SAFE_W - 24,
  });
  drawEditorialText(ctx, '玻尔兹曼 · 霍金 · 费曼 · IBM 量子实验', SAFE_CX, 1020, {
    size: 25,
    isLight: false,
    color: '#94A3B8',
    weight: 700,
    maxWidth: SAFE_W - 24,
  });
  ctx.restore();

  if (progress > 0.35 && progress < 0.72) {
    drawCinematicSparks(ctx, SAFE_CX, 485, (progress - 0.35) * 2.2 + sec * 0.01, 18, 16, '#7DD3FC');
  }
}

/** 3. 装置 3：上下双槽木框绒呢台球碰撞模拟（正放 t+ VS 倒放 t- 微观时间对称） */
export function drawBilliardSymmetryTheater(
  ctx: CanvasRenderingContext2D,
  opts: { p: number },
): void {
  const { p } = opts;

  const drawTable = (y0: number, title: string, timeTag: string, tAnim: number, accent: string) => {
    const tW = SAFE_W;
    const tH = 490;
    // 实木外框 + 青墨绒呢台面
    ctx.save();
    ctx.fillStyle = '#5C3D1E';
    ctx.strokeStyle = '#C99E4E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(SAFE_X, y0, tW, tH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F4C3A';
    ctx.beginPath();
    ctx.roundRect(SAFE_X + 20, y0 + 20, tW - 40, tH - 40, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(245, 215, 142, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    drawEditorialText(ctx, title, SAFE_X + 46, y0 + 56, {
      size: 28,
      isLight: false,
      color: '#FFFBEB',
      serif: true,
      weight: 900,
      align: 'left',
    });
    drawEditorialText(ctx, timeTag, SAFE_X + tW - 46, y0 + 56, {
      size: 26,
      isLight: false,
      color: accent,
      weight: 900,
      align: 'right',
    });

    // 白母球与 10 颗彩球三角阵碰撞/聚合动画（严格钳位在绿色呢绒内部安全边内）
    const hitT = 0.28;
    const scatter = clamp01((tAnim - hitT) / 0.68);
    const hitProg = clamp01(tAnim / hitT);
    const apexX = SAFE_X + tW * 0.56;
    const apexY = y0 + tH * 0.56;

    const minX = SAFE_X + 48;
    const maxX = SAFE_X + tW - 48;
    const minY = y0 + 92;
    const maxY = y0 + tH - 46;

    const cueX = Math.max(minX, Math.min(maxX, tAnim < hitT ? lerp(SAFE_X + 120, apexX - 28, hitProg) : lerp(apexX - 28, SAFE_X + 260, scatter)));
    const cueY = Math.max(minY, Math.min(maxY, tAnim < hitT ? apexY : apexY + scatter * 78));

    // 母球轨迹线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(SAFE_X + 120, apexY);
    ctx.lineTo(cueX, cueY);
    ctx.stroke();
    ctx.setLineDash([]);

    // 白球
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.arc(cueX, cueY, 17, 0, Math.PI * 2);
    ctx.fill();

    // 三角阵 10 球
    const rand = seededRandV8(42);
    const cols = ['#EF4444', '#F59E0B', '#3B82F6', '#A855F7', '#F97316'];
    let idx = 0;
    for (let row = 0; row < 4; row += 1) {
      for (let c = 0; c <= row; c += 1) {
        const bx0 = apexX + row * 31;
        const by0 = apexY + (c - row * 0.5) * 35;
        const vx = (70 + rand() * 145) * (0.4 + row * 0.18);
        const vy = ((c - row * 0.5) * 58 + (rand() - 0.5) * 76);
        const bx = Math.max(minX, Math.min(maxX, bx0 + easeOutCubic(scatter) * vx));
        const by = Math.max(minY, Math.min(maxY, by0 + easeOutCubic(scatter) * vy));

        ctx.fillStyle = cols[idx % cols.length];
        ctx.beginPath();
        ctx.arc(bx, by, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(bx - 5, by - 5, 4.5, 0, Math.PI * 2);
        ctx.fill();
        idx += 1;
      }
    }
    ctx.restore();
  };

  drawTable(272, '录像正放：母球撞散球阵', 't 顺行 (+)', p, '#38BDF8');
  drawTable(804, '录像倒放：散球精巧聚回一角', 't 逆行 (-)', clamp01(1 - p), '#F59E0B');

  drawWaxSealStamp(ctx, {
    x: 805,
    y: 784,
    label: '对称',
    dt: p > 0.35 ? (p - 0.35) * 2.2 : -1,
    size: 86,
    angleRad: -0.08,
    color: '#0369A1',
  });
}

/** 4. 装置 4：1877 滚轮 + 维也纳玻尔兹曼墓碑实拍 + S = k ln W 卷轴 */
export function drawBoltzmannTombTheater(
  ctx: CanvasRenderingContext2D,
  images: TimeReverseImageBank,
  opts: { p: number },
): void {
  const { p } = opts;

  drawOdometerRoll(ctx, {
    x: SAFE_X + 6,
    y: 282,
    fromText: '1850',
    toText: '1877',
    progress: smoothstep(0.02, 0.38, p),
    subLabel: '维也纳 · 物理统计熵增诞生',
    fontSize: 54,
    color: '#991B1B',
    subColor: '#475569',
    ruleColor: 'rgba(130, 88, 36, 0.35)',
  });

  drawEditorialPhotoPlate(ctx, images.boltzmannTomb, {
    x: SAFE_X,
    y: 388,
    w: SAFE_W,
    h: 484,
    progress: smoothstep(0.06, 0.42, p),
    creditText: '维也纳中央公墓实拍',
    captionText: '墓碑顶端永久铭刻熵公式：S = k·log W',
    isLight: true,
    borderColor: '#9A6312',
  });

  drawBambooScrollCalligraphy(ctx, {
    cx: SAFE_CX,
    cy: 1135,
    w: SAFE_W - 12,
    h: 455,
    openProgress: smoothstep(0.18, 0.85, p),
    sourceTitle: '统计力学第一基石 · 1877 年',
    quoteLines: ['S = k ln W', '熵总是向微观排列数 W 更大的方向增长'],
    highlightWord: 'S = k ln W',
    plainGloss: '通俗译：世界从有序走向混乱的概率压倒一切！',
    sealLabel: '熵增',
    isLight: true,
  });
}

/** 5. 装置 5：双腔玻璃真空舱 110 颗气体分子扩散模拟 + 天文概率读数 */
export function drawGasChamberTheater(
  ctx: CanvasRenderingContext2D,
  opts: { sec: number; p: number },
): void {
  const { sec, p } = opts;
  const openT = smoothstep(0.16, 0.56, p);
  const boxX = SAFE_X;
  const boxY = 258;
  const boxW = SAFE_W;
  const boxH = 665;

  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '双腔容器气体扩散实验（110 颗碰撞分子）', SAFE_CX, boxY + 46, {
    size: 30,
    isLight: true,
    color: '#0C4A6E',
    serif: true,
    weight: 900,
  });

  // 内部玻璃容器
  const cX = boxX + 44;
  const cY = boxY + 95;
  const cW = boxW - 88;
  const cH = 480;
  ctx.fillStyle = '#0B1526';
  ctx.strokeStyle = '#7DD3FC';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(cX, cY, cW, cH, 14);
  ctx.fill();
  ctx.stroke();

  // 中央可抽离金属隔板
  const gateLift = smoothstep(0.12, 0.35, p);
  const midX = cX + cW * 0.5;
  ctx.strokeStyle = '#F5D78E';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(midX, cY);
  ctx.lineTo(midX, lerp(cY + cH, cY + 28, gateLift));
  ctx.stroke();

  // 110 颗热运动分子从左半室极速扩散占满左右双室
  const rand = seededRandV8(777);
  for (let i = 0; i < 110; i += 1) {
    const startX = lerp(cX + 26, midX - 24, rand());
    const startY = lerp(cY + 26, cY + cH - 26, rand());
    const endX = lerp(cX + 26, cX + cW - 26, rand());
    const endY = lerp(cY + 26, cY + cH - 26, rand());
    const jitterX = Math.sin(sec * (3.2 + (i % 5)) + i) * 18;
    const jitterY = Math.cos(sec * (2.8 + (i % 4)) + i * 1.3) * 18;
    const mx = Math.max(cX + 16, Math.min(cX + cW - 16, lerp(startX, endX, openT) + jitterX));
    const my = Math.max(cY + 16, Math.min(cY + cH - 16, lerp(startY, endY, openT) + jitterY));

    ctx.fillStyle = i % 2 === 0 ? '#38BDF8' : '#FB923C';
    ctx.beginPath();
    ctx.arc(mx, my, 5.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 下方天文数字归零概率读数牌
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(boxX, 955, boxW, 385, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '想等 10²³ 颗气体分子自己退回左边一侧？', SAFE_CX, 1030, {
    size: 30,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
    maxWidth: boxW - 48,
  });
  drawEditorialText(ctx, '自发重聚概率 ≈ 1 / 10¹⁰⁰⁰⁰⁰⁰...', SAFE_CX, 1135, {
    size: 42,
    isLight: false,
    color: '#FCA5A5',
    weight: 900,
    maxWidth: boxW - 48,
  });
  drawEditorialText(ctx, '哪怕等到宇宙毁灭再重来一万次也不可能自然发生', SAFE_CX, 1240, {
    size: 25,
    isLight: false,
    color: '#CBD5E1',
    weight: 700,
    maxWidth: boxW - 56,
  });
  ctx.restore();
}

/** 6. 装置 6：精工青铜雕花砝码天平（整齐低熵态 1 种 VS 混乱高熵态天文态数） */
export function drawEntropyScaleTheater(
  ctx: CanvasRenderingContext2D,
  opts: { sec: number; p: number },
): void {
  const { sec, p } = opts;

  ctx.save();
  ctx.fillStyle = 'rgba(255, 250, 238, 0.90)';
  ctx.strokeStyle = 'rgba(130, 88, 36, 0.42)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, 270, SAFE_W, 1090, 20);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '为什么宇宙从不倒带 · 排列数压倒性天平', SAFE_CX, 336, {
    size: 34,
    isLight: true,
    color: '#7C2D12',
    serif: true,
    weight: 900,
    maxWidth: SAFE_W - 40,
  });

  const tilt = lerp(-0.04, -0.22, smoothstep(0.12, 0.72, p)) + Math.sin(sec * 2.1) * 0.014;
  drawBronzeScaleIllustrated(ctx, {
    cx: SAFE_CX,
    cy: 718,
    w: 670,
    tiltAngle: -tilt, // 正偏斜右盘下沉重如山！
    leftTitle: '整齐态 · 低熵',
    leftMetric: '仅 1 种',
    leftSub: '碎瓷复原仅1种',
    leftWeights: ['完好如初'],
    rightTitle: '混乱态 · 高熵',
    rightMetric: '天文级排法',
    rightSub: '散乱态压倒一切',
    rightWeights: ['亿万散落', '热耗散', '扩散态', '不可逆'],
    leftColor: '#0369A1',
    rightColor: '#B91C1C',
    isLight: true,
  });

  drawEditorialText(ctx, '时间箭头不是有人推着走，而是概率逼着万物冲向混乱大海', SAFE_CX, 1272, {
    size: 25,
    isLight: true,
    color: '#172330',
    weight: 800,
    maxWidth: SAFE_W - 60,
  });
  ctx.restore();
}

/** 7. 装置 7：核爆反转一——NASA SDO 太阳实拍 + 光子倒射回太阳，瞬间漆黑全盲 */
export function drawBlindSunOpticsTheater(
  ctx: CanvasRenderingContext2D,
  images: TimeReverseImageBank,
  opts: { sec: number; p: number },
): void {
  const { sec, p } = opts;
  const rev = smoothstep(0.28, 0.56, p);

  ctx.save();
  ctx.fillStyle = 'rgba(10, 14, 24, 0.92)';
  ctx.strokeStyle = rev > 0.5 ? '#EF4444' : '#F59E0B';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, 250, SAFE_W, 1110, 20);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(
    ctx,
    rev > 0.5 ? '物理规律倒放第 1 秒 · 光学反转致盲！' : '正常世界（t > 0）：光子正向撞击视网膜',
    SAFE_CX,
    318,
    {
      size: 32,
      isLight: false,
      color: rev > 0.5 ? '#FCA5A5' : '#F5D78E',
      serif: true,
      weight: 900,
      maxWidth: SAFE_W - 40,
    },
  );

  // 左侧 NASA SDO 太阳圆形裁切特写
  const sunCx = SAFE_X + 165;
  const sunCy = 550;
  const sunR = 132;
  ctx.save();
  const corona = ctx.createRadialGradient(sunCx, sunCy, sunR * 0.7, sunCx, sunCy, sunR * 1.38);
  corona.addColorStop(0, 'rgba(249, 115, 22, 0.55)');
  corona.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(sunCx, sunCy, sunR * 1.38, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(sunCx, sunCy, sunR, 0, Math.PI * 2);
  ctx.clip();
  if (images.sdoSun && images.sdoSun.complete) {
    ctx.drawImage(images.sdoSun, sunCx - sunR * 1.12, sunCy - sunR * 1.12, sunR * 2.24, sunR * 2.24);
  } else {
    ctx.fillStyle = '#F97316';
    ctx.fillRect(sunCx - sunR, sunCy - sunR, sunR * 2, sunR * 2);
  }
  ctx.restore();

  drawEditorialText(ctx, 'NASA SDO 太阳', sunCx, sunCy + sunR + 30, {
    size: 24,
    isLight: false,
    color: '#FDE68A',
    weight: 800,
  });

  // 右侧立体人眼晶状体与视网膜剖面
  // 右侧：高精解剖光学剖面眼球与视神经（光照入网膜亮青金，倒流退光立刻失活暗黑）
  const eyeCx = SAFE_X + SAFE_W - 155;
  const eyeCy = 550;
  const eyeR = 104;
  ctx.save();
  // 后侧视神经干连接
  ctx.fillStyle = rev > 0.5 ? '#1E293B' : '#0EA5E9';
  ctx.strokeStyle = rev > 0.5 ? '#475569' : '#7DD3FC';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(eyeCx + eyeR - 8, eyeCy - 18);
  ctx.lineTo(eyeCx + eyeR + 28, eyeCy - 12);
  ctx.lineTo(eyeCx + eyeR + 28, eyeCy + 12);
  ctx.lineTo(eyeCx + eyeR - 8, eyeCy + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 巩膜主腔体与眼底渐变
  const sclG = ctx.createRadialGradient(eyeCx - 25, eyeCy, 10, eyeCx, eyeCy, eyeR);
  if (rev > 0.5) {
    sclG.addColorStop(0, '#090D16');
    sclG.addColorStop(1, '#020408');
  } else {
    sclG.addColorStop(0, '#1E3A5F');
    sclG.addColorStop(1, '#0B172A');
  }
  ctx.fillStyle = sclG;
  ctx.strokeStyle = rev > 0.5 ? '#64748B' : '#38BDF8';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(eyeCx, eyeCy, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 前角膜弧隆起
  ctx.fillStyle = rev > 0.5 ? 'rgba(51, 65, 85, 0.28)' : 'rgba(125, 211, 252, 0.25)';
  ctx.strokeStyle = rev > 0.5 ? '#64748B' : '#BAE6FD';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(eyeCx - 74, eyeCy, 52, Math.PI * 0.55, Math.PI * 1.45);
  ctx.fill();
  ctx.stroke();

  // 虹膜与瞳孔开口
  ctx.strokeStyle = rev > 0.5 ? '#334155' : '#F59E0B';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(eyeCx - 76, eyeCy - 60);
  ctx.lineTo(eyeCx - 76, eyeCy - 22);
  ctx.moveTo(eyeCx - 76, eyeCy + 22);
  ctx.lineTo(eyeCx - 76, eyeCy + 60);
  ctx.stroke();

  // 双凸晶状体（正转焦点聚光，倒转失暗）
  ctx.fillStyle = rev > 0.5 ? 'rgba(30, 41, 59, 0.65)' : 'rgba(56, 189, 248, 0.42)';
  ctx.strokeStyle = rev > 0.5 ? '#475569' : '#7DD3FC';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(eyeCx - 50, eyeCy, 16, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 眼底聚焦光锥 + 视网膜感光细胞阵（仅正常世界时高亮金黄传导，全黑即熄灭）
  if (rev <= 0.5) {
    const beamG = ctx.createLinearGradient(eyeCx - 42, eyeCy, eyeCx + 82, eyeCy);
    beamG.addColorStop(0, 'rgba(253, 224, 71, 0.40)');
    beamG.addColorStop(1, 'rgba(56, 189, 248, 0.14)');
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(eyeCx - 42, eyeCy - 24);
    ctx.lineTo(eyeCx + 86, eyeCy - 6);
    ctx.lineTo(eyeCx + 86, eyeCy + 6);
    ctx.lineTo(eyeCx - 42, eyeCy + 24);
    ctx.closePath();
    ctx.fill();
  }
  for (let rIdx = -4; rIdx <= 4; rIdx += 1) {
    const ra = rIdx * 0.16;
    const rxNode = eyeCx + Math.cos(ra) * (eyeR - 14);
    const ryNode = eyeCy + Math.sin(ra) * (eyeR - 14);
    ctx.fillStyle = rev > 0.5 ? '#334155' : Math.abs(rIdx) <= 1 ? '#FDE047' : '#38BDF8';
    ctx.beginPath();
    ctx.arc(rxNode, ryNode, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawEditorialText(ctx, rev > 0.5 ? '无光入眼 · 漆黑' : '人类双眼视网膜', eyeCx, eyeCy + 138, {
    size: 24,
    isLight: false,
    color: rev > 0.5 ? '#FCA5A5' : '#BAE6FD',
    weight: 800,
  });

  // 中央穿梭光粒子（正转向右飞入瞳孔；反转后从瞳孔向左倒射回太阳！）
  for (let lane = -1; lane <= 1; lane += 1) {
    const py = sunCy + lane * 44;
    const xStart = sunCx + sunR + 18;
    const xEnd = eyeCx - 98;
    const flowPhase = (sec * 1.6 + lane * 0.25) % 1;
    const xCur = rev > 0.5 ? lerp(xEnd, xStart, flowPhase) : lerp(xStart, xEnd, flowPhase);

    ctx.strokeStyle = rev > 0.5 ? 'rgba(239, 68, 68, 0.35)' : 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(xStart, py);
    ctx.lineTo(xEnd, py);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = rev > 0.5 ? '#F87171' : '#FDE047';
    ctx.beginPath();
    ctx.arc(xCur, py, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // 下方光学结论卡
  ctx.fillStyle = rev > 0.5 ? 'rgba(127, 29, 29, 0.32)' : 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = rev > 0.5 ? '#EF4444' : '#38BDF8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(SAFE_X + 34, 825, SAFE_W - 68, 460, 16);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '视觉的物理学前提：光子撞进眼睛，再化成生物电信号', SAFE_CX, 910, {
    size: 27,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
    maxWidth: SAFE_W - 110,
  });
  drawEditorialText(ctx, '当所有光子轨迹反转、从视网膜倒退射回太阳——', SAFE_CX, 1005, {
    size: 26,
    isLight: false,
    color: '#FFFBEB',
    weight: 700,
    maxWidth: SAFE_W - 110,
  });
  drawEditorialText(ctx, '视神经零激活，你第一秒迎来的将是绝对全黑的世界！', SAFE_CX, 1085, {
    size: 28,
    isLight: false,
    color: '#FCA5A5',
    weight: 900,
    maxWidth: SAFE_W - 110,
  });

  drawWaxSealStamp(ctx, {
    x: 810,
    y: 1210,
    label: '瞬间全盲',
    dt: p > 0.48 ? (p - 0.48) * 2.2 : -1,
    size: 98,
    angleRad: -0.09,
    color: '#B91C1C',
  });
  ctx.restore();
}

/** 8. 装置 8：声波倒吸 + 呼吸与热流逆向双实验舱 */
export function drawSoundBreathReverseTheater(
  ctx: CanvasRenderingContext2D,
  opts: { sec: number; p: number },
): void {
  const { sec, p } = opts;

  // 上舱：声波由耳膜倒抽静音
  ctx.save();
  ctx.fillStyle = 'rgba(255, 252, 244, 0.92)';
  ctx.strokeStyle = '#0369A1';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, 272, SAFE_W, 502, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '现象一 · 声波倒抽回乐器 · 听觉彻底静音', SAFE_CX, 330, {
    size: 30,
    isLight: true,
    color: '#0C4A6E',
    serif: true,
    weight: 900,
  });

  const waveY = 518;
  const leftMicX = SAFE_X + 90;
  const rightEarX = SAFE_X + SAFE_W - 90;

  // 示波器参考中线与刻度点
  ctx.strokeStyle = 'rgba(3, 105, 161, 0.22)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(leftMicX, waveY);
  ctx.lineTo(rightEarX, waveY);
  ctx.stroke();
  ctx.setLineDash([]);

  const absorbEdge = lerp(rightEarX, leftMicX, smoothstep(0.1, 0.85, p));
  ctx.strokeStyle = '#0284C7';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let sx = leftMicX; sx <= rightEarX; sx += 8) {
    const active = sx <= absorbEdge ? 1 : 0.05;
    const amp = active * 72 * Math.sin(sx * 0.06 - sec * 12) * Math.sin(((sx - leftMicX) / (rightEarX - leftMicX)) * Math.PI);
    if (sx === leftMicX) ctx.moveTo(sx, waveY + amp);
    else ctx.lineTo(sx, waveY + amp);
  }
  ctx.stroke();

  drawEditorialText(ctx, '发声体回吸声波', leftMicX + 46, 682, { size: 24, isLight: true, color: '#0369A1' });
  drawEditorialText(ctx, '耳膜无震动 → 死寂', rightEarX - 66, 682, { size: 24, isLight: true, color: '#B91C1C' });

  // 下舱：肺泡氧气倒流逃逸 + 冷水吸热反沸（带矢量温度计柱与液泡上升）
  ctx.fillStyle = 'rgba(255, 252, 244, 0.92)';
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, 815, SAFE_W, 535, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '现象二 · 氧气倒逃出肺 & 热流自发逆聚', SAFE_CX, 875, {
    size: 30,
    isLight: true,
    color: '#92400E',
    serif: true,
    weight: 900,
  });

  // 右侧温度计实时逆升温展示
  const tempNorm = smoothstep(0.2, 0.88, p);
  const tempVal = Math.round(lerp(24, 98, tempNorm));
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(SAFE_X + 46, 956, 326, 332, 14);
  ctx.fill();
  drawEditorialText(ctx, '氧气逆向逸出肺泡', SAFE_X + 209, 1016, { size: 25, isLight: false, color: '#7DD3FC' });
  const rand = seededRandV8(901);
  for (let i = 0; i < 16; i += 1) {
    const ox = SAFE_X + 86 + rand() * 246;
    const oy = lerp(1248, 1060, (sec * 0.7 + rand()) % 1);
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(ox, oy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#291512';
  ctx.beginPath();
  ctx.roundRect(SAFE_X + 412, 956, 326, 332, 14);
  ctx.fill();
  drawEditorialText(ctx, '冷水倒吸周围热能', SAFE_X + 575, 1016, { size: 25, isLight: false, color: '#FDE68A' });

  // 矢量动态水银温度计柱
  const thX = SAFE_X + 464;
  const thTop = 1068;
  const thH = 120;
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.45)';
  ctx.lineWidth = 2;
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(thX - 9, thTop, 18, thH, 9);
  ctx.fill();
  ctx.stroke();

  const fillH = Math.max(22, tempNorm * (thH - 8));
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.roundRect(thX - 5, thTop + thH - 4 - fillH, 10, fillH, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(thX, thTop + thH + 8, 14, 0, Math.PI * 2);
  ctx.fill();

  drawEditorialText(ctx, `${tempVal}°C`, SAFE_X + 602, 1138, {
    size: 70,
    isLight: false,
    color: '#EF4444',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '不降温反而自发沸腾', SAFE_X + 575, 1236, { size: 23, isLight: false, color: '#FCA5A5' });
  ctx.restore();
}

/** 9. 装置 9：核爆反转二——大脑突触记忆磁带抹除（霍金心理学时间之箭） */
export function drawMemoryEraseBrainTheater(
  ctx: CanvasRenderingContext2D,
  opts: { sec: number; p: number },
): void {
  const { sec, p } = opts;
  const eraseStep = smoothstep(0.08, 0.92, p);

  ctx.save();
  ctx.fillStyle = 'rgba(13, 21, 38, 0.90)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, 250, SAFE_W, 1110, 20);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '霍金《时间简史》：记忆依赖熵增，而非相反', SAFE_CX, 320, {
    size: 32,
    isLight: false,
    color: '#7DD3FC',
    serif: true,
    weight: 900,
    maxWidth: SAFE_W - 44,
  });

  // 顶部倒带记忆磁带时间尺
  const eras = ['童年碎片', '十年前', '昨天记忆', '前一分钟'];
  eras.forEach((er, idx) => {
    const bx = SAFE_X + 36 + idx * 182;
    const erased = eraseStep > (3 - idx) * 0.24;
    ctx.fillStyle = erased ? 'rgba(30, 41, 59, 0.45)' : 'rgba(185, 28, 28, 0.88)';
    ctx.strokeStyle = erased ? '#475569' : '#F5D78E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, 382, 166, 62, 10);
    ctx.fill();
    ctx.stroke();
    drawEditorialText(ctx, erased ? '已抹除' : er, bx + 83, 413, {
      size: 22,
      isLight: false,
      color: erased ? '#64748B' : '#FFFBEB',
    });
  });

  // 中央立体发光大脑神经网络（22 个突触节点依次熄灭熄灰）
  const brainCx = SAFE_CX;
  const brainCy = 700;
  const rand = seededRandV8(2026);
  const nodes: [number, number][] = [];
  for (let i = 0; i < 22; i += 1) {
    const a = (i / 22) * Math.PI * 2 + 0.3;
    const rx = (i % 3 === 0 ? 185 : i % 2 === 0 ? 125 : 65) + (rand() - 0.5) * 32;
    const ry = rx * 0.72;
    nodes.push([brainCx + Math.cos(a) * rx, brainCy + Math.sin(a) * ry]);
  }

  // 外层脑叶双弧柔光轮廓
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.38)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(brainCx, brainCy, 235, 165, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 突触连线
  for (let i = 0; i < nodes.length; i += 1) {
    const n1 = nodes[i];
    const n2 = nodes[(i + 5) % nodes.length];
    const active = eraseStep < i / nodes.length;
    ctx.strokeStyle = active ? 'rgba(245, 158, 11, 0.55)' : 'rgba(71, 85, 105, 0.25)';
    ctx.lineWidth = active ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.moveTo(n1[0], n1[1]);
    ctx.lineTo(n2[0], n2[1]);
    ctx.stroke();
  }

  nodes.forEach(([nx, ny], idx) => {
    const alive = eraseStep < idx / nodes.length;
    ctx.fillStyle = alive ? '#FBBF24' : '#334155';
    ctx.beginPath();
    ctx.arc(nx, ny, alive ? 9 + Math.sin(sec * 6 + idx) * 2 : 6, 0, Math.PI * 2);
    ctx.fill();
  });

  drawWaxSealStamp(ctx, {
    x: 808,
    y: 780,
    label: '毫无察觉',
    dt: p > 0.62 ? (p - 0.62) * 2.4 : -1,
    size: 98,
    angleRad: -0.08,
    color: '#B91C1C',
  });

  // 底部真相揭秘板
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(SAFE_X + 34, 965, SAFE_W - 68, 330, 16);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '写入一段记忆 = 脑神经元耗散 ATP 热量增熵', SAFE_CX, 1045, {
    size: 27,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
    maxWidth: SAFE_W - 110,
  });
  drawEditorialText(ctx, '当时间倒退回昨晚 21:00，海马体恰好同步擦除昨晚记忆', SAFE_CX, 1128, {
    size: 25,
    isLight: false,
    color: '#FFFBEB',
    weight: 700,
    maxWidth: SAFE_W - 110,
  });
  drawEditorialText(ctx, '心理学时间之箭与热力学之箭强绑：你永远以为时间仍在顺走', SAFE_CX, 1212, {
    size: 25,
    isLight: false,
    color: '#FCA5A5',
    weight: 800,
    maxWidth: SAFE_W - 110,
  });
  ctx.restore();
}

/** 10. 装置 10：立体青铜简牌 5 步多米诺连锁因果崩塌（强留记忆致因果撕裂） */
export function drawParadoxDominoTheater(
  ctx: CanvasRenderingContext2D,
  opts: { p: number },
): void {
  const { p } = opts;

  ctx.save();
  ctx.fillStyle = 'rgba(11, 17, 32, 0.90)';
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, 250, SAFE_W, 1110, 20);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '若强行保留大脑记忆 · 五重物理因果多米诺撕裂', SAFE_CX, 322, {
    size: 32,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
    maxWidth: SAFE_W - 40,
  });

  drawDominoCausalChain(ctx, {
    x: SAFE_X + 6,
    y: 390,
    w: SAFE_W - 12,
    h: 775,
    progress: p,
    cards: [
      { step: '第一撞', title: '光子倒飞', fallout: '瞬间全盲' },
      { step: '第二撞', title: '声波倒吸', fallout: '四周死寂' },
      { step: '第三撞', title: '氧气逃逸', fallout: '肺部真空' },
      { step: '第四撞', title: '热流逆转', fallout: '冻伤沸腾' },
      { step: '第五撞', title: '脑区矛盾', fallout: '因果撕裂' },
    ],
    isLight: false,
  });

  drawWaxSealStamp(ctx, {
    x: 278,
    y: 1095,
    label: '因果撕裂',
    dt: p > 0.58 ? (p - 0.58) * 2.6 : -1,
    size: 98,
    angleRad: -0.09,
    color: '#B91C1C',
  });

  drawEditorialText(ctx, '人无法置身宇宙热力学之外扮演旁观者', SAFE_CX, 1295, {
    size: 27,
    isLight: false,
    color: '#7DD3FC',
    weight: 800,
    maxWidth: SAFE_W - 60,
  });
  ctx.restore();
}

/** 11. 装置 11：1949 滚轮 + 玻尔兹曼像旁展示立体费曼时空光锥图 */
export function drawFeynmanDiagramTheater(
  ctx: CanvasRenderingContext2D,
  images: TimeReverseImageBank,
  opts: { p: number },
): void {
  const { p } = opts;

  drawOdometerRoll(ctx, {
    x: SAFE_X + 6,
    y: 284,
    fromText: '1877',
    toText: '1949',
    progress: smoothstep(0.02, 0.36, p),
    subLabel: '费曼量子电动力学 · 时空图',
    fontSize: 54,
    color: '#B91C1C',
    subColor: '#475569',
    ruleColor: 'rgba(130, 88, 36, 0.35)',
  });

  drawClassicalPortraitMedallion(ctx, images.boltzmannPortrait, {
    x: SAFE_X + SAFE_W - 290,
    y: 274,
    w: 282,
    h: 344,
    progress: smoothstep(0.06, 0.42, p),
    nameTitle: '统计巨匠 · 玻尔兹曼',
    eraOrRole: '宏观单行锁定',
    accentColor: '#9A6312',
    isLight: true,
    focusYBias: 0.18,
  });

  // 下方立体费曼时空图（严格居中于 SAFE_X..SAFE_X+SAFE_W, y: 650..1355）
  ctx.save();
  ctx.fillStyle = 'rgba(255, 250, 238, 0.94)';
  ctx.strokeStyle = '#9A6312';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, 648, SAFE_W, 710, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '费曼视角：正电子 = 逆着时间轴前进的电子', SAFE_CX, 705, {
    size: 30,
    isLight: true,
    color: '#172330',
    serif: true,
    weight: 900,
    maxWidth: SAFE_W - 44,
  });

  // 左侧时间坐标轴箭头
  const axisX = SAFE_X + 74;
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(axisX, 1260);
  ctx.lineTo(axisX, 780);
  ctx.lineTo(axisX - 10, 800);
  ctx.moveTo(axisX, 780);
  ctx.lineTo(axisX + 10, 800);
  ctx.stroke();
  drawEditorialText(ctx, '时间 t ↑', axisX + 12, 760, { size: 22, isLight: true, color: '#475569', align: 'left' });

  // 费曼轨迹点
  const v1: [number, number] = [SAFE_X + 260, 1020];
  const v2: [number, number] = [SAFE_X + 560, 1020];
  const progLine = smoothstep(0.14, 0.85, p);

  // 电子 e- 顺时间向上折线（蓝）
  drawProgressivePolyline(ctx, [[SAFE_X + 185, 1235], v1, [SAFE_X + 225, 795]], progLine, {
    color: '#0284C7',
    width: 6,
  });
  // 光子 γ 波浪传递线（金）
  const wavePts: [number, number][] = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    wavePts.push([lerp(v1[0], v2[0], t), lerp(v1[1], v2[1], t) + Math.sin(t * Math.PI * 6) * 16]);
  }
  drawProgressivePolyline(ctx, wavePts, smoothstep(0.32, 0.88, p), {
    color: '#D97706',
    width: 4.5,
  });

  // 正电子 e+ 逆着时间向下标注轨迹（红）
  drawProgressivePolyline(ctx, [[SAFE_X + 635, 795], v2, [SAFE_X + 595, 1235]], smoothstep(0.45, 0.96, p), {
    color: '#DC2626',
    width: 6.5,
  });

  // 碰撞亮核点
  [v1, v2].forEach(([vx, vy]) => {
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.arc(vx, vy, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  drawEditorialText(ctx, '电子 e- (顺时 ↑)', SAFE_X + 260, 1285, { size: 24, isLight: true, color: '#0284C7' });
  drawEditorialText(ctx, '虚光子 γ 传能', SAFE_CX + 35, 965, { size: 23, isLight: true, color: '#B45309' });
  drawEditorialText(ctx, '正电子 e+ (逆时 ↓)', SAFE_X + 575, 1285, { size: 24, isLight: true, color: '#DC2626' });
  ctx.restore();
}

/** 12. 装置 12：2019 滚轮 + NIST 实验图 + IBM 量子计算机 85% 局域反转环 */
export function drawQuantumReversalTheater(
  ctx: CanvasRenderingContext2D,
  images: TimeReverseImageBank,
  opts: { sec: number; p: number },
): void {
  const { sec, p } = opts;

  drawOdometerRoll(ctx, {
    x: SAFE_X + 6,
    y: 292,
    fromText: '1949',
    toText: '2019',
    progress: smoothstep(0.02, 0.36, p),
    subLabel: 'Scientific Reports · 实验室突破',
    fontSize: 54,
    color: '#7DD3FC',
    subColor: '#CBD5E1',
  });

  drawEditorialPhotoPlate(ctx, images.atomicClock, {
    x: SAFE_X + SAFE_W - 290,
    y: 276,
    w: 282,
    h: 334,
    progress: smoothstep(0.06, 0.42, p),
    creditText: 'NIST 原子钟原型',
    captionText: '量子极寒态操控平台',
    isLight: false,
    borderColor: '#38BDF8',
  });

  // 中央双量子比特布洛赫球相位倒转仪
  const boxY = 636;
  ctx.save();
  ctx.fillStyle = 'rgba(13, 21, 38, 0.92)';
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, boxY, SAFE_W, 716, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, 'MIPT × 阿贡实验室（IBM 量子计算机实测）', SAFE_CX, boxY + 50, {
    size: 28,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
    maxWidth: SAFE_W - 44,
  });

  // 左：布洛赫球与持续拉莫尔旋进、赤道相位光弧动画
  const bx = SAFE_X + 195;
  const by = boxY + 238;
  const br = 118;
  const sphereGlow = ctx.createRadialGradient(bx, by, 10, bx, by, br * 1.15);
  sphereGlow.addColorStop(0, `rgba(56, 189, 248, ${(0.14 + 0.08 * Math.sin(sec * 3.1)).toFixed(3)})`);
  sphereGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = sphereGlow;
  ctx.beginPath();
  ctx.arc(bx, by, br * 1.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(bx, by, br, br * 0.32, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 赤道绕行发光相位轨迹弧与量子光点
  const orbAng = sec * 2.6;
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.85)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let s = 0; s <= 14; s += 1) {
    const a = orbAng - s * 0.09;
    const px = bx + Math.cos(a) * br;
    const py = by + Math.sin(a) * br * 0.32;
    if (s === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(bx + Math.cos(orbAng) * br, by + Math.sin(orbAng) * br * 0.32, 6.5, 0, Math.PI * 2);
  ctx.fill();

  const stateAng = lerp(-0.2, -1.9, smoothstep(0.14, 0.65, p)) + Math.sin(sec * 2.8) * 0.22;
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx + Math.cos(stateAng) * br * 0.85, by + Math.sin(stateAng) * br * 0.85);
  ctx.stroke();
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.arc(bx + Math.cos(stateAng) * br * 0.85, by + Math.sin(stateAng) * br * 0.85, 8.5, 0, Math.PI * 2);
  ctx.fill();
  drawEditorialText(ctx, '2 Qubits 量子比特', bx, by + br + 30, { size: 23, isLight: false, color: '#BAE6FD' });

  // 右：85% 成功率进度环与脉冲呼吸环
  const rx = SAFE_X + SAFE_W - 195;
  const ry = by;
  const rr = 94;
  const ringPulse = (sec * 1.15) % 1;
  ctx.strokeStyle = `rgba(16, 185, 129, ${(0.42 * (1 - ringPulse)).toFixed(3)})`;
  ctx.lineWidth = 4 * (1 - ringPulse * 0.5);
  ctx.beginPath();
  ctx.arc(rx, ry, rr + ringPulse * 24, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(51, 65, 85, 0.65)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(rx, ry, rr, 0, Math.PI * 2);
  ctx.stroke();

  const succP = smoothstep(0.18, 0.66, p) * 0.85;
  const endAng = -Math.PI / 2 + Math.PI * 2 * succP;
  ctx.strokeStyle = '#10B981';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(rx, ry, rr, -Math.PI / 2, endAng);
  ctx.stroke();

  ctx.fillStyle = '#A7F3D0';
  ctx.beginPath();
  ctx.arc(rx + Math.cos(endAng) * rr, ry + Math.sin(endAng) * rr, 6 + 2 * Math.sin(sec * 5), 0, Math.PI * 2);
  ctx.fill();

  drawEditorialText(ctx, `${Math.round(succP * 100)}%`, rx, ry - 6, {
    size: 46,
    isLight: false,
    color: '#6EE7B7',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '倒回成功率', rx, ry + 32, { size: 22, isLight: false, color: '#E2E8F0' });

  // 底部能耗代偿对比条：局部 -ΔS vs 外机房 +12ΔS 持续疯狂排热动态流
  const bY = boxY + 452;
  const bH = 232;
  ctx.fillStyle = 'rgba(153, 27, 27, 0.28)';
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(SAFE_X + 34, bY, SAFE_W - 68, bH, 14);
  ctx.fill();
  ctx.stroke();

  // 框体左右两侧边缘上升排热微粒（避开居中文案区）
  const heatRand = seededRandV8(2019);
  for (let i = 0; i < 14; i += 1) {
    const isLeftSide = i % 2 === 0;
    const pxSide = isLeftSide
      ? SAFE_X + 46 + heatRand() * 38
      : SAFE_X + SAFE_W - 84 + heatRand() * 38;
    const rise = (sec * 0.85 + heatRand()) % 1;
    const pySide = lerp(bY + bH - 22, bY + 20, rise);
    const sway = Math.sin(sec * 4.5 + i) * 6;
    ctx.fillStyle = `rgba(251, 146, 60, ${((1 - Math.abs(rise - 0.5) * 2) * 0.72).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(pxSide + sway, pySide, 3.8 + heatRand() * 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  drawEditorialText(ctx, '代价守恒 · 全局总熵依旧暴涨', SAFE_CX, bY + 36, {
    size: 27,
    isLight: false,
    color: '#FCA5A5',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '芯片内 2 粒子局域熵减  vs  机房制冷向外疯狂散热', SAFE_CX, bY + 82, {
    size: 24,
    isLight: false,
    color: '#FFFBEB',
    maxWidth: SAFE_W - 110,
  });
  drawEditorialText(ctx, '局部微倒流靠更庞大外部耗能买单，并非违反物理定律', SAFE_CX, bY + 122, {
    size: 22,
    isLight: false,
    color: '#CBD5E1',
    maxWidth: SAFE_W - 110,
  });

  // 对比能量槽：左紧凑冰蓝芯片局域逆转 vs 右宽幅赤红滚涌排热波流
  const barX = SAFE_X + 64;
  const barY = bY + 158;
  const barW = SAFE_W - 128;
  const barH = 44;
  const coldW = 134;
  const heatX = barX + coldW + 14;
  const heatW = barW - coldW - 14;

  ctx.fillStyle = 'rgba(2, 132, 199, 0.85)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, coldW, barH, 10);
  ctx.fill();
  drawEditorialText(ctx, '芯片 -ΔS', barX + coldW * 0.5, barY + barH * 0.5, {
    size: 22,
    isLight: false,
    color: '#E0F2FE',
    weight: 900,
  });

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(heatX, barY, heatW, barH, 10);
  ctx.clip();
  const hGrad = ctx.createLinearGradient(heatX, barY, heatX + heatW, barY);
  hGrad.addColorStop(0, '#B91C1C');
  hGrad.addColorStop(0.55, '#DC2626');
  hGrad.addColorStop(1, '#F97316');
  ctx.fillStyle = hGrad;
  ctx.fillRect(heatX, barY, heatW, barH);

  // 向右持续涌动的斜纹热流波带
  ctx.fillStyle = 'rgba(254, 240, 138, 0.30)';
  const stripeGap = 44;
  const shift = (sec * 135) % stripeGap;
  for (let sx = heatX - stripeGap * 2 + shift; sx < heatX + heatW + stripeGap; sx += stripeGap) {
    ctx.beginPath();
    ctx.moveTo(sx, barY + barH);
    ctx.lineTo(sx + 16, barY);
    ctx.lineTo(sx + 32, barY);
    ctx.lineTo(sx + 16, barY + barH);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(heatX, barY, heatW, barH, 10);
  ctx.stroke();

  drawEditorialText(ctx, '外机房持续狂暴排热  +12ΔS →', heatX + heatW * 0.5, barY + barH * 0.5, {
    size: 22,
    isLight: false,
    color: '#FFFBEB',
    weight: 900,
    maxWidth: heatW - 20,
  });
  ctx.restore();
}

/** 13. 装置 13：哈勃超深空 + 双轨平行轴（1988 霍金初猜坍缩倒流 VS 唐·佩奇证伪修正） */
export function drawHawkingHubbleTheater(
  ctx: CanvasRenderingContext2D,
  images: TimeReverseImageBank,
  opts: { p: number },
): void {
  const { p } = opts;

  drawEditorialPhotoPlate(ctx, images.hubbleDeepField, {
    x: SAFE_X,
    y: 272,
    w: SAFE_W,
    h: 356,
    progress: smoothstep(0.04, 0.36, p),
    creditText: 'NASA / ESA 哈勃极深空',
    captionText: '万千星系正在加速膨胀，大坍缩遥遥无期',
    isLight: false,
    borderColor: '#7DD3FC',
  });

  ctx.save();
  ctx.fillStyle = 'rgba(13, 21, 38, 0.92)';
  ctx.strokeStyle = 'rgba(245, 215, 142, 0.38)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, 652, SAFE_W, 708, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '物理史上著名“认错修正” · 霍金 VS 唐·佩奇', SAFE_CX, 706, {
    size: 30,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
    maxWidth: SAFE_W - 44,
  });

  drawEpicParallelScrollTrack(ctx, {
    x: SAFE_X + 6,
    cy: 1034,
    w: SAFE_W - 12,
    progress: p,
    startYearLabel: '1988',
    upperTrackLabel: '初版《时间简史》错猜：坍缩则时间倒流',
    lowerTrackLabel: '学生唐·佩奇证明修正：即便收缩照样增熵',
    upperNodes: [
      { year: '早期猜想', title: '宇宙膨胀结束' },
      { year: '转向收缩', title: '以为时序倒转' },
      { year: '被证明误', title: '公开认错修正' },
    ],
    lowerNodes: [
      { year: '佩奇推导', title: '坍缩阶段混乱' },
      { year: '黑洞暴增', title: '无序仍在扩大' },
      { year: '铁律不改', title: '时间依旧向前' },
    ],
    sealLabel: '照样增熵',
    isLight: false,
  });
  ctx.restore();
}

/** 14. 装置 14：六维物理制约青铜罗盘（影视倒流幻想 VS 物理现实极限） */
export function drawRealityCompassTheater(
  ctx: CanvasRenderingContext2D,
  opts: { p: number },
): void {
  const { p } = opts;

  ctx.save();
  ctx.fillStyle = 'rgba(255, 250, 238, 0.92)';
  ctx.strokeStyle = 'rgba(130, 88, 36, 0.44)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, 270, SAFE_W, 1090, 20);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '物理可行性边界 · 电影剧本 vs 真实自然界', SAFE_CX, 330, {
    size: 32,
    isLight: true,
    color: '#7C2D12',
    serif: true,
    weight: 900,
    maxWidth: SAFE_W - 40,
  });

  drawHeroAbilityCompass(ctx, {
    cx: SAFE_CX,
    cy: 732,
    radius: 192,
    progress: p,
    seriesA: { name: '科学实验室现实现界', color: '#0369A1', fillRgba: 'rgba(2, 132, 199, 0.25)' },
    seriesB: { name: '科幻影视的倒流幻想', color: '#D97706', fillRgba: 'rgba(217, 119, 6, 0.16)' },
    axes: [
      { label: '微观方程可逆', aVal: 0.94, bVal: 0.95 },
      { label: '宏观人体倒流', aVal: 0.04, bVal: 1.0 },
      { label: '无外部耗能', aVal: 0.05, bVal: 0.98 },
      { label: '保留原有记忆', aVal: 0.08, bVal: 0.96 },
      { label: '双量子局域拨回', aVal: 0.85, bVal: 0.85 },
      { label: '常温自发复原', aVal: 0.03, bVal: 0.98 },
    ],
    isLight: true,
  });

  // 底部总结双框
  const boxes = [
    { t: '微观量子极微回拨', s: '极低温2比特85%几率逆转', col: '#0369A1' },
    { t: '宏观全面倒带禁区', s: '光学热力学记忆全部封杀', col: '#B91C1C' },
  ];
  boxes.forEach((b, idx) => {
    const bx = SAFE_X + 24 + idx * 372;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.strokeStyle = b.col;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(bx, 1142, 356, 165, 14);
    ctx.fill();
    ctx.stroke();

    drawEditorialText(ctx, b.t, bx + 178, 1198, { size: 26, isLight: true, color: b.col, serif: true, weight: 900 });
    drawEditorialText(ctx, b.s, bx + 178, 1256, { size: 22, isLight: true, color: '#172330', weight: 700, maxWidth: 332 });
  });

  drawWaxSealStamp(ctx, {
    x: 812,
    y: 1054,
    label: '单向锁死',
    dt: p > 0.58 ? (p - 0.58) * 2.4 : -1,
    size: 86,
    angleRad: 0.08,
    color: '#B91C1C',
  });
  ctx.restore();
}

/** 15. 装置 15：机械怀表高清实拍 + 暮光宣纸卷轴升华「此刻」 */
export function drawCherishScrollTheater(
  ctx: CanvasRenderingContext2D,
  images: TimeReverseImageBank,
  opts: { p: number },
): void {
  const { p } = opts;

  drawEditorialPhotoPlate(ctx, images.watchMovement, {
    x: SAFE_X,
    y: 250,
    w: SAFE_W,
    h: 460,
    progress: smoothstep(0.04, 0.36, p),
    creditText: '机械怀表齿轮擒纵微距',
    captionText: '所有相遇与温度，全长在这声不可折返的滴答里',
    isLight: false,
    borderColor: '#F5D78E',
  });

  drawBambooScrollCalligraphy(ctx, {
    cx: SAFE_CX,
    cy: 1035,
    w: SAFE_W - 12,
    h: 535,
    openProgress: smoothstep(0.14, 0.85, p),
    sourceTitle: '给单程时间的一封信',
    quoteLines: ['正因为熵增从不回头，', '阳光才能温柔落进你的眼中，', '记忆才能替你留住昨天的重逢。'],
    highlightWord: '从不回头',
    plainGloss: '单程车票虽带遗憾，却是生命存在与相逢的前提！',
    sealLabel: '此刻',
    isLight: false,
  });
}

/** 16. 装置 16：首尾呼应立体黄铜怀表顺时针重启 + 互动问答 + 4 条权威学术出处 */
export function drawClosingClockTheater(
  ctx: CanvasRenderingContext2D,
  opts: { sec: number; p: number },
): void {
  const { sec, p } = opts;

  drawPrecisionBrassPocketWatch(ctx, {
    cx: SAFE_CX,
    cy: 425,
    r: 132,
    sec,
    reverseSpin: false,
    speedMult: 1.0,
    labelText: '恢复正向奔赴此刻  Δt > 0',
    isLight: false,
  });

  drawWaxSealStamp(ctx, {
    x: 810,
    y: 420,
    label: '惜时',
    dt: p > 0.3 ? (p - 0.3) * 2.2 : -1,
    size: 86,
    angleRad: -0.08,
    color: '#0284C7',
  });

  drawEditorialText(ctx, '如果倒回 3 分钟却要忘掉记忆，你还会按吗？', SAFE_CX, 668, {
    size: 32,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
    maxWidth: SAFE_W - 24,
  });
  drawEditorialText(ctx, '欢迎在评论区留下你的物理学哲学选择', SAFE_CX, 725, {
    size: 25,
    isLight: false,
    color: '#CBD5E1',
    weight: 700,
  });

  // 底部文献出处与规范免责声明卡（严格缩至 SAFE_X..SAFE_X+SAFE_W）
  ctx.save();
  ctx.fillStyle = 'rgba(11, 17, 30, 0.92)';
  ctx.strokeStyle = 'rgba(230, 195, 120, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(SAFE_X, 780, SAFE_W, 575, 16);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '学术依据与科学边界声明', SAFE_CX, 838, {
    size: 30,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });

  TR_CITATIONS.forEach((line, idx) => {
    const la = smoothstep(0.16 + idx * 0.12, 0.48 + idx * 0.12, p);
    ctx.save();
    ctx.globalAlpha = la;
    drawEditorialText(ctx, line, SAFE_X + 34, 922 + idx * 80, {
      size: 23,
      isLight: false,
      color: '#F1F5F9',
      align: 'left',
      maxWidth: SAFE_W - 68,
    });
    ctx.restore();
  });

  drawEditorialText(ctx, '注：光学/声学/量子画面为科普物理推演示意图，非宏观时空穿梭', SAFE_CX, 1295, {
    size: 22,
    isLight: false,
    color: '#7DD3FC',
    weight: 700,
    maxWidth: SAFE_W - 68,
  });
  ctx.restore();
}
