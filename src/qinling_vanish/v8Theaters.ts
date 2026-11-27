/**
 * 《假如没有南北分界线的秦岭》v8.0 全新 15 套高密度实景物理模拟与电影微质感剧场库
 * 彻底淘汰“静态地图飘两条虚线撑 25 秒”，每一镜均有真实物理模拟、粒子重组、3D 实体解构或实时计算曲线！
 */
import {
  clamp01,
  drawCinematicSparks,
  drawCubeCrossUnfold,
  drawLiveBranchingTree,
  drawLiveConvergenceChart,
  drawOdometerRoll,
  drawParticleMorphFormation,
  drawProgressivePolyline,
  drawProjected3DCube,
  drawSplitCoinPie,
  drawWaxSealStamp,
  easeInOutCubic,
  easeOutCubic,
  evaluateSpatialShift,
  lerp,
  noise2D,
  seededRandV8,
  smoothstep,
} from './motionEngine';
import { QINLING_PALETTE } from './palette';
import { drawEditorialText } from './stageTheme';

/** 1. 开场暴击装置（0.12s–7.5s）：3D 秦岭地质岩砖高速坠落溅火星 → 金线透视解构 → 碎裂塌平 + 警报仪表 */
export function drawHook3DMountainBlock(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    sec: number;
    tLocal: number; // 0..1 钩子总进度
    shatterProgress: number; // 0 = 完整旋转，1 = 碎裂成平地触发警报
  },
): void {
  const { cx, cy, sec, tLocal, shatterProgress } = opts;
  const fallP = easeOutCubic(clamp01(tLocal / 0.24));
  const bounce = fallP < 1 ? 0 : Math.abs(Math.sin((tLocal - 0.24) * 16)) * Math.exp(-(tLocal - 0.24) * 8) * 32;
  const blockY = lerp(cy - 440, cy, fallP) - bounce;
  const wireMix = smoothstep(0.32, 0.56, tLocal) * (1 - shatterProgress * 0.4);
  const sh = smoothstep(0, 1, clamp01(shatterProgress));

  ctx.save();
  // 旋转 3D 立体岩块（坍塌时压扁并裂出碎岩粒子）
  ctx.save();
  const squashY = lerp(1, 0.12, sh);
  const stretchX = lerp(1, 1.38, sh);
  ctx.translate(cx, blockY + sh * 110);
  ctx.scale(stretchX, squashY);
  ctx.globalAlpha *= 1 - sh * 0.55;
  drawProjected3DCube(ctx, {
    cx: 0,
    cy: 0,
    size: 250,
    rotX: 0.42 + sec * 0.35,
    rotY: -0.55 + sec * 0.72,
    rotZ: 0.08 * Math.sin(sec * 1.4),
    wireframeMix: wireMix,
    faceLabels: sh > 0.12 ? undefined : ['秦岭', '3771m', '0℃线', '800mm', '1600km', '南北界'],
    baseColor: [212, 198, 168],
    wireColor: '#E6C378',
    groundShadowY: sh < 0.2 ? 175 : undefined,
  });
  ctx.restore();

  // 落地瞬间金石微尘溅射
  if (tLocal >= 0.20 && tLocal <= 0.62) {
    drawCinematicSparks(ctx, cx, cy + 145, (tLocal - 0.20) * 3.2, 2026, 26, '#E6C378');
  }

  // 线框阶段浮现双维尺寸极细标尺（一旦开始坍塌立即退隐，绝不与警报仪表撞字）
  if (wireMix > 0.25 && sh < 0.06) {
    ctx.save();
    ctx.globalAlpha *= smoothstep(0.25, 0.55, wireMix) * (1 - sh / 0.06);
    drawEditorialText(ctx, '1,600 KM  ·  3,771 M', cx, cy - 220, {
      size: 32,
      isLight: false,
      color: '#E6C378',
      serif: true,
      weight: 700,
    });
    ctx.restore();
  }

  // 坍塌阶段（c02）：底部左右双警报读数瞬间暴跌（成都气温 & 京津水量）
  if (sh > 0.08) {
    const a = smoothstep(0.08, 0.45, sh);
    const cdTemp = lerp(5.6, -4.2, sh);
    const waterPct = Math.round(lerp(100, 38, sh));
    ctx.save();
    ctx.globalAlpha *= a;

    // 碎岩星尘向外飞散
    const rand = seededRandV8(901);
    for (let i = 0; i < 42; i += 1) {
      const ang = rand() * Math.PI * 2;
      const dist = (40 + rand() * 290) * easeOutCubic(sh);
      const px = cx + Math.cos(ang) * dist;
      const py = cy + 80 + Math.sin(ang) * dist * 0.48;
      ctx.fillStyle = i % 3 === 0 ? '#E05344' : '#E6C378';
      ctx.beginPath();
      ctx.arc(px, py, 2.2 + rand() * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 左侧成都气温暴跌仪表
    drawEditorialText(ctx, '成都冬季均温', cx - 225, cy - 235, {
      size: 28,
      isLight: false,
      color: '#94A3B8',
      weight: 700,
    });
    drawEditorialText(ctx, `${cdTemp >= 0 ? '+' : ''}${cdTemp.toFixed(1)}℃`, cx - 225, cy - 170, {
      size: 64,
      isLight: false,
      color: cdTemp < 0 ? '#60A5FA' : '#34D399',
      serif: true,
      weight: 900,
    });

    // 右侧丹江口来水骤降仪表
    drawEditorialText(ctx, '丹江口入库水量', cx + 225, cy - 235, {
      size: 28,
      isLight: false,
      color: '#94A3B8',
      weight: 700,
    });
    drawEditorialText(ctx, `${waterPct}%`, cx + 225, cy - 170, {
      size: 64,
      isLight: false,
      color: waterPct < 60 ? '#F87171' : '#38BDF8',
      serif: true,
      weight: 900,
    });
    ctx.restore();
  }
  ctx.restore();
}

/** 2. 后置粒子聚字片名卡（3.2s，复刻《运气的形状》8–11s 金沙聚字+核心金色山脊曲线） */
export function drawParticleTitleCard(
  ctx: CanvasRenderingContext2D,
  opts: {
    w: number;
    h: number;
    progress: number; // 0..1 历经粒子汇聚(0..0.38) -> 烫金高光停驻(0.38..0.85) -> 柔散(0.85..1)
  },
): void {
  const { w, h, progress } = opts;
  const cx = w * 0.5;
  const cy = h * 0.45;
  const p = clamp01(progress);
  const fadeOut = 1 - smoothstep(0.84, 1.0, p);

  // 生成粒子起点（四周星散）与目标点（山脊波峰带）
  const rand = seededRandV8(777);
  const starts: [number, number][] = [];
  const targets: [number, number][] = [];
  for (let i = 0; i < 160; i += 1) {
    starts.push([cx + (rand() - 0.5) * 900, cy + (rand() - 0.5) * 900]);
    const u = i / 159;
    const tx = lerp(170, w - 170, u);
    const ridgeH =
      Math.exp(-Math.pow((u - 0.42) / 0.16, 2)) * 96 +
      Math.exp(-Math.pow((u - 0.62) / 0.12, 2)) * 68;
    targets.push([tx, cy + 162 - ridgeH + (rand() - 0.5) * 14]);
  }

  ctx.save();
  ctx.globalAlpha *= fadeOut;

  // 放射状微金光束（复刻原片片名卡放射光）
  const beamA = smoothstep(0.18, 0.52, p) * 0.12;
  if (beamA > 0.005) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = `rgba(230, 195, 120, ${beamA.toFixed(3)})`;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 24; i += 1) {
      const ang = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 70, Math.sin(ang) * 70);
      ctx.lineTo(Math.cos(ang) * 460, Math.sin(ang) * 460);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 粒子螺旋聚集成山脊光尘
  drawParticleMorphFormation(ctx, {
    startPoints: starts,
    targetPoints: targets,
    progress: smoothstep(0.0, 0.52, p),
    colors: ['#F5D78E', '#E6C378', '#FFF7DF'],
    radius: 2.8,
    seed: 777,
  });

  // 金色连贯秦岭轮廓线自绘（位于主标题正下方并留出清朗间距）
  const ridgePts: [number, number][] = [];
  for (let i = 0; i <= 48; i += 1) {
    const u = i / 48;
    const rx = lerp(170, w - 170, u);
    const rh =
      Math.exp(-Math.pow((u - 0.42) / 0.16, 2)) * 88 +
      Math.exp(-Math.pow((u - 0.62) / 0.12, 2)) * 62;
    ridgePts.push([rx, cy + 162 - rh]);
  }
  drawProgressivePolyline(ctx, ridgePts, smoothstep(0.24, 0.72, p), {
    color: '#F5D78E',
    width: 3.6,
    glowColor: 'rgba(245, 215, 142, 0.85)',
    glowBlur: 18,
  });

  // 烫金衬线大字主片名（从轻微失焦到锐利清晰）
  const titleIn = smoothstep(0.18, 0.54, p);
  if (titleIn > 0.01) {
    ctx.save();
    ctx.globalAlpha *= titleIn;
    if (titleIn < 0.92) {
      ctx.filter = `blur(${((1 - titleIn) * 8).toFixed(1)}px)`;
    }
    drawEditorialText(ctx, 'DE FORMA QINLING  ·  CHINA DIVIDE', cx, cy - 122, {
      size: 26,
      isLight: false,
      color: 'rgba(230, 195, 120, 0.78)',
      serif: false,
      weight: 700,
    });

    // 渐变烫金主标题
    ctx.font = '900 108px "Noto Serif SC", "Songti SC", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tg = ctx.createLinearGradient(0, cy - 64, 0, cy + 36);
    tg.addColorStop(0, '#FFF8DF');
    tg.addColorStop(0.48, '#E6C378');
    tg.addColorStop(1, '#B38232');
    ctx.fillStyle = tg;
    ctx.shadowColor = 'rgba(230, 195, 120, 0.52)';
    ctx.shadowBlur = 28;
    ctx.fillText('消失的秦岭', cx, cy - 22);
    ctx.filter = 'none';

    drawEditorialText(ctx, '假如中国南北分界线一夜归零', cx, cy + 216, {
      size: 36,
      isLight: false,
      color: '#EAE4D5',
      serif: true,
      weight: 600,
    });
    drawEditorialText(ctx, '—— VIBE 科普大赏 · EARTH LAB ——', cx, cy + 276, {
      size: 26,
      isLight: false,
      color: 'rgba(230, 195, 120, 0.65)',
      weight: 600,
    });
    ctx.restore();
  }
  ctx.restore();
}

/** 3. 装置 3：机械滚轮标尺 + 6 面南北地理属性十字展开图（复刻 1564 骰子展开） */
export function drawQinlingFacesUnfoldTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    progress: number; // 0..1
  },
): void {
  const { cx, cy, progress } = opts;
  const p = clamp01(progress);

  ctx.save();
  drawOdometerRoll(ctx, {
    x: 78,
    y: 315,
    fromText: p < 0.55 ? '0000' : '1600',
    toText: p < 0.55 ? '1600' : '3771',
    progress: p < 0.55 ? smoothstep(0.02, 0.42, p) : smoothstep(0.55, 0.92, p),
    subLabel: p < 0.55 ? '东西绵延 · 公里（KM）' : '主峰太白山 · 海拔（M）',
    fontSize: 60,
    color: '#9A6312',
    subColor: '#2F445C',
    ruleColor: 'rgba(154, 99, 18, 0.35)',
  });

  // 立方体展开成 6 格南北地理特质十字阵列
  drawCubeCrossUnfold(ctx, {
    cx,
    cy: cy + 32,
    cellSize: 146,
    unfoldProgress: smoothstep(0.06, 0.65, p),
    labels: ['北·干冷', '黄土', '秦岭脊', '3771m', '南·湿润', '竹林绿水'],
    fillColor: '#FAF5E8',
    textColor: '#1B3A38',
  });

  // 底部左右反差短锚点（彻底避开十字阵底格）
  if (p > 0.35) {
    ctx.save();
    ctx.globalAlpha *= smoothstep(0.35, 0.7, p);
    drawEditorialText(ctx, '山北：半干旱黄土', cx - 235, cy + 435, {
      size: 28,
      isLight: true,
      color: '#9A6312',
      weight: 800,
    });
    drawEditorialText(ctx, '山南：亚热带常绿', cx + 235, cy + 435, {
      size: 28,
      isLight: true,
      color: '#0F766E',
      weight: 800,
    });
    ctx.restore();
  }
  ctx.restore();
}

/** 4. 装置 5 & 7：240 颗实体冰蓝粒子撞击高墙反弹 vs 高墙塌平暴冲盆地！（高密度真实物理粒子碰撞模拟） */
export function drawColdParticleCollisionSim(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    w: number;
    h: number;
    sec: number;
    wallCollapse: number; // 0 = 3771m 高个保安拦截 2000m 寒潮；1 = 山脊压扁归零，240 冰粒全线溃坝淹没成都
    stampDt1?: number; // 「失守」印章
    stampDt2?: number; // 「霜冻」印章
  },
): void {
  const { cx, cy, w, h, sec, wallCollapse, stampDt1 = -1, stampDt2 = -1 } = opts;
  const col = smoothstep(0, 1, clamp01(wallCollapse));
  const leftX = cx - w * 0.5;
  const rightX = cx + w * 0.5;
  const floorY = cy + h * 0.34;
  const wallX = cx - 28;
  const peakH = lerp(310, 14, col);
  const coldTopY = floorY - 175; // 2000m 寒潮高度明显矮于 3771m 秦岭！

  ctx.save();
  // 左上机械表盘滚轮：拦截态展示 3,771m vs 2,000m；失守态温度从 +5.6 惨跌至 -4.0℃！
  if (col < 0.08) {
    drawOdometerRoll(ctx, {
      x: 78,
      y: 312,
      fromText: '2000',
      toText: '3771',
      progress: smoothstep(0.15, 0.85, (sec % 9) / 4),
      subLabel: '秦岭海拔 3,771m ＞ 寒潮厚 2,000m',
      fontSize: 56,
      color: '#7DD3FC',
      subColor: '#CBD5E1',
      ruleColor: 'rgba(125, 211, 252, 0.38)',
    });
  } else {
    drawOdometerRoll(ctx, {
      x: 78,
      y: 312,
      fromText: '+5.6',
      toText: '-4.0',
      progress: col,
      subLabel: '成都冬季均温骤降（℃） · 失守警报',
      fontSize: 58,
      color: '#F87171',
      subColor: '#FECACA',
      ruleColor: 'rgba(248, 113, 113, 0.45)',
    });
  }

  // 地表横切线与左右地域区标
  ctx.strokeStyle = 'rgba(148, 197, 232, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(leftX, floorY);
  ctx.lineTo(rightX, floorY);
  ctx.stroke();

  // 2000m 高度参考虚线
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.48)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(leftX, coldTopY);
  ctx.lineTo(rightX, coldTopY);
  ctx.stroke();
  ctx.restore();
  drawEditorialText(ctx, '寒潮厚度 ~2,000m', leftX + 140, coldTopY - 24, {
    size: 26,
    isLight: false,
    color: '#93C5FD',
    weight: 700,
  });

  // 右侧四川盆地暖罩（山在暖金安宁，山塌被深寒冰蓝吞噬）
  const basinGrad = ctx.createRadialGradient(wallX + 240, floorY - 70, 20, wallX + 240, floorY - 70, 260);
  if (col < 0.4) {
    basinGrad.addColorStop(0, `rgba(245, 158, 11, ${(0.24 * (1 - col * 2)).toFixed(3)})`);
    basinGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
  } else {
    basinGrad.addColorStop(0, `rgba(56, 189, 248, ${(0.34 * col).toFixed(3)})`);
    basinGrad.addColorStop(1, 'rgba(29, 78, 216, 0)');
  }
  ctx.fillStyle = basinGrad;
  ctx.fillRect(wallX, floorY - 320, rightX - wallX, 320);

  // 立体青铜翡翠秦岭纵剖面（带左右受光面明暗，告别扁平绿色三角！）
  ctx.save();
  // 左侧迎风冷光坡面
  const leftSlope = ctx.createLinearGradient(wallX - 115, floorY - peakH, wallX, floorY);
  leftSlope.addColorStop(0, col > 0.5 ? '#64748B' : '#2D7D6E');
  leftSlope.addColorStop(1, col > 0.5 ? '#334155' : '#133A36');
  ctx.fillStyle = leftSlope;
  ctx.beginPath();
  ctx.moveTo(wallX - 118, floorY);
  ctx.quadraticCurveTo(wallX - 42, floorY - peakH * 0.72, wallX, floorY - peakH);
  ctx.lineTo(wallX, floorY);
  ctx.closePath();
  ctx.fill();

  // 右侧背风暖影坡面
  const rightSlope = ctx.createLinearGradient(wallX, floorY - peakH, wallX + 118, floorY);
  rightSlope.addColorStop(0, col > 0.5 ? '#475569' : '#1A4E47');
  rightSlope.addColorStop(1, col > 0.5 ? '#1E293B' : '#0B2422');
  ctx.fillStyle = rightSlope;
  ctx.beginPath();
  ctx.moveTo(wallX, floorY - peakH);
  ctx.quadraticCurveTo(wallX + 46, floorY - peakH * 0.68, wallX + 118, floorY);
  ctx.lineTo(wallX, floorY);
  ctx.closePath();
  ctx.fill();

  // 金色山脊脊线高光
  ctx.strokeStyle = col > 0.6 ? '#EF4444' : '#E6C378';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(wallX - 118, floorY);
  ctx.quadraticCurveTo(wallX - 42, floorY - peakH * 0.72, wallX, floorY - peakH);
  ctx.quadraticCurveTo(wallX + 46, floorY - peakH * 0.68, wallX + 118, floorY);
  ctx.stroke();
  ctx.restore();

  drawEditorialText(
    ctx,
    col > 0.55 ? '防风高墙已抹平 (0m)' : '秦岭 3,771m · 高个子保安',
    wallX,
    floorY - peakH - 36,
    {
      size: 28,
      isLight: false,
      color: col > 0.55 ? '#F87171' : '#E6C378',
      serif: true,
      weight: 800,
    },
  );

  // 核心重头戏：220 颗确定性物理冰蓝寒潮粒子（有山时在山前真实撞击弹回翻卷；山塌后全速冲入成都盆地！）
  const rand = seededRandV8(1654);
  for (let i = 0; i < 220; i += 1) {
    const speed = 0.24 + rand() * 0.34;
    const phase = (rand() + sec * speed) % 1;
    const baseHeight = 14 + rand() * 165;
    const isOverTop = baseHeight > peakH * 0.92;

    let px: number;
    let py: number;
    let alpha = 0.85;

    if (!isOverTop && col < 0.35) {
      // 被秦岭死死拦截并沿迎风坡翻卷反弹！
      const hitX = wallX - 24 - (1 - baseHeight / Math.max(40, peakH)) * 88;
      const rawX = lerp(leftX, hitX + 60, phase);
      if (rawX <= hitX) {
        px = rawX;
        py = floorY - baseHeight + Math.sin(sec * 5 + i) * 6;
      } else {
        const rebound = rawX - hitX;
        px = hitX - rebound * 0.65;
        py = floorY - baseHeight - rebound * 0.72;
        alpha = clamp01(1 - rebound / 65) * 0.9;
      }
    } else {
      // 高墙塌陷！220 颗冰粒长驱直入冲垮右侧盆地！
      const maxReach = lerp(wallX - 30, rightX - 10, clamp01((col - 0.15) / 0.65));
      px = lerp(leftX, maxReach, phase);
      const spillDrop = px > wallX ? smoothstep(wallX, wallX + 160, px) * 34 : 0;
      py = floorY - baseHeight + spillDrop + Math.sin(sec * 6 + i * 0.7) * 7;
      py = Math.min(floorY - 6, py);
    }

    const r = 2.6 + (i % 4) * 1.1;
    ctx.fillStyle = i % 5 === 0 ? '#E0F2FE' : '#60A5FA';
    ctx.globalAlpha = alpha * Math.sin(phase * Math.PI);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 底部左右城市状态对照
  drawEditorialText(ctx, '西安 ~0℃（寒风滞留）', leftX + 165, floorY + 54, {
    size: 28,
    isLight: false,
    color: '#93C5FD',
    weight: 800,
  });
  drawEditorialText(
    ctx,
    col > 0.45 ? '成都/重庆 → 跌破 0℃ 柑橘霜冻!' : '汉中 2.8℃ · 成都 5.6℃（安宁）',
    wallX + 215,
    floorY + 54,
    {
      size: 28,
      isLight: false,
      color: col > 0.45 ? '#F87171' : '#FBBF24',
      weight: 900,
    },
  );

  // 朱砂红漆印章重砸（「失守」「霜冻」）
  if (stampDt1 >= 0) {
    drawWaxSealStamp(ctx, { x: cx + 210, y: cy - 150, label: '失守', dt: stampDt1, size: 96, angleRad: -0.14 });
  }
  if (stampDt2 >= 0) {
    drawWaxSealStamp(ctx, { x: cx + 295, y: cy - 45, label: '霜冻', dt: stampDt2, size: 92, angleRad: 0.11, color: '#2563EB' });
  }
  ctx.restore();
}

/** 5. 装置 6：三城温标动态柱图平滑空间让位（复刻高尔顿钉板让位技巧） */
export function drawCityTempBarsSpatialShift(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    growProgress: number; // 0..1 柱图生长
    shiftProgress: number; // 0..1 柱图平滑下沉缩小给上方都江堰实拍让位
  },
): void {
  const { cx, cy, growProgress, shiftProgress } = opts;
  const gp = easeOutCubic(clamp01(growProgress));
  const pose = evaluateSpatialShift(
    shiftProgress,
    { x: cx, y: cy, scale: 1.0 },
    { x: cx, y: cy + 325, scale: 0.84 },
  );

  const cities = [
    { name: '西安（山北）', temp: 0.2, display: '~0℃', color: '#60A5FA' },
    { name: '汉中（秦岭南）', temp: 2.8, display: '2.8℃', color: '#34D399' },
    { name: '成都（两山呵护）', temp: 5.6, display: '5.6℃', color: '#FBBF24' },
  ];

  ctx.save();
  ctx.translate(pose.x, pose.y);
  ctx.scale(pose.scale, pose.scale);

  drawEditorialText(ctx, '一月平均气温 · 同纬度跨山实测对照', 0, -205, {
    size: 32,
    isLight: false,
    color: '#E6C378',
    serif: true,
    weight: 800,
  });

  const baseY = 125;
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-360, baseY);
  ctx.lineTo(360, baseY);
  ctx.stroke();

  cities.forEach((c, idx) => {
    const bx = (idx - 1) * 245;
    const localP = smoothstep(idx * 0.16, Math.min(1, idx * 0.16 + 0.65), gp);
    const maxH = 260;
    const bh = Math.max(26, (c.temp / 6.0) * maxH * localP);

    const barGrad = ctx.createLinearGradient(0, baseY - bh, 0, baseY);
    barGrad.addColorStop(0, c.color);
    barGrad.addColorStop(1, 'rgba(15, 23, 42, 0.35)');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(bx - 52, baseY - bh, 104, bh, [10, 10, 0, 0]);
    ctx.fill();

    drawEditorialText(ctx, c.display, bx, baseY - bh - 34, {
      size: 40,
      isLight: false,
      color: c.color,
      serif: true,
      weight: 900,
    });
    drawEditorialText(ctx, c.name, bx, baseY + 38, {
      size: 26,
      isLight: false,
      color: '#E2E8F0',
      weight: 700,
    });
  });
  ctx.restore();
}

/** 6. 装置 8：渐进式贝塞尔因果决策分叉树（复刻 1654 帕斯卡 16 分支） */
export function drawWinterDominoBranchTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    progress: number;
  },
): void {
  const { cx, cy, progress } = opts;
  const p = clamp01(progress);

  ctx.save();
  drawEditorialText(ctx, '拆掉防风墙 · 冬季多米诺因果推演树', cx, cy - 355, {
    size: 36,
    isLight: false,
    color: '#E6C378',
    serif: true,
    weight: 900,
  });

  const treeX = 245;
  const treeY = cy - 265;
  const treeW = 470;
  const treeH = 540;

  drawLiveBranchingTree(ctx, {
    x: treeX,
    y: treeY,
    w: treeW,
    h: treeH,
    depth: 3, // 8 个清晰可读终端结果
    progress: p,
    highlightBottomPath: true,
    mainColor: 'rgba(125, 211, 252, 0.58)',
    highlightColor: '#F87171',
  });

  // 起点标注
  drawEditorialText(ctx, '秦岭归零', treeX - 88, treeY + treeH * 0.5, {
    size: 30,
    isLight: false,
    color: '#F87171',
    serif: true,
    weight: 900,
  });

  // 右侧 8 路归类归纳标注
  if (p > 0.55) {
    const a = smoothstep(0.55, 0.9, p);
    ctx.save();
    ctx.globalAlpha *= a;
    const labels = [
      { y: treeY + treeH * 0.16, text: '川渝冻害', color: '#7DD3FC' },
      { y: treeY + treeH * 0.40, text: '柑橘绝收', color: '#7DD3FC' },
      { y: treeY + treeH * 0.64, text: '茶园霜枯', color: '#FBBF24' },
      { y: treeY + treeH * 0.88, text: '供暖能耗×2', color: '#F87171' },
    ];
    for (const lb of labels) {
      drawEditorialText(ctx, lb.text, treeX + treeW + 110, lb.y, {
        size: 28,
        isLight: false,
        color: lb.color,
        weight: 800,
      });
    }
    ctx.restore();
  }
  ctx.restore();
}

/** 7. 装置 9：物理水汽爬坡凝雨模拟 + 实时透明水箱飙升至 374 亿m³！（“云朵榨汁机”） */
export function drawCloudJuicerTankSim(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    sec: number;
    fillProgress: number; // 0..1 水箱实时灌满至 374 亿m³
  },
): void {
  const { cx, cy, sec, fillProgress } = opts;
  const fp = easeOutCubic(clamp01(fillProgress));
  const groundY = cy - 10;

  ctx.save();
  // 左上滚动水库入库水量表盘（0 → 374 亿m³）
  drawOdometerRoll(ctx, {
    x: 78,
    y: 312,
    fromText: '000',
    toText: '374',
    progress: fp,
    subLabel: '汉江年均注入丹江口（亿立方米）',
    fontSize: 60,
    color: '#0369A1',
    subColor: '#2F445C',
    ruleColor: 'rgba(3, 105, 161, 0.35)',
  });

  // 立体青绿南坡山脊
  const peakH = 225;
  ctx.fillStyle = '#2F5D50';
  ctx.beginPath();
  ctx.moveTo(cx - 260, groundY);
  ctx.quadraticCurveTo(cx - 80, groundY - peakH * 0.8, cx - 20, groundY - peakH);
  ctx.quadraticCurveTo(cx + 70, groundY - peakH * 0.72, cx + 220, groundY);
  ctx.closePath();
  ctx.fill();

  // 右侧 80 颗暖湿海风粒子沿南坡被迫爬升 → 遇冷变深蓝雨滴砸入底部水箱！
  const rand = seededRandV8(374);
  for (let i = 0; i < 90; i += 1) {
    const phase = (rand() + sec * (0.45 + rand() * 0.35)) % 1;
    if (phase < 0.52) {
      // 暖湿水汽向右上方爬坡
      const u = phase / 0.52;
      const wx = lerp(cx + 360, cx + 25, u);
      const wy = lerp(groundY - 35, groundY - peakH - 18, easeInOutCubic(u)) + (rand() - 0.5) * 28;
      ctx.fillStyle = '#0D9488';
      ctx.globalAlpha = 0.75 * Math.sin(u * Math.PI);
      ctx.beginPath();
      ctx.arc(wx, wy, 4.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // 凝结成密集蓝雨丝垂直砸向南坡与下方计量水箱
      const u = (phase - 0.52) / 0.48;
      const rx = cx + 10 + (rand() - 0.5) * 145;
      const ry = lerp(groundY - peakH + 10, groundY + 135, u);
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.85 * (1 - u * 0.3);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 16);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // 云团剪影
  ctx.fillStyle = '#334155';
  for (const [dx, dy, r] of [
    [-40, 8, 34],
    [8, -10, 44],
    [60, 8, 34],
  ] as const) {
    ctx.beginPath();
    ctx.arc(cx + 35 + dx, groundY - peakH - 22 + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 下方透明玻璃计量水箱（实时液面波动飙升至 374 亿m³）
  const tankW = 540;
  const tankH = 195;
  const tankX = cx - tankW * 0.5;
  const tankY = groundY + 120;
  const waterH = tankH * (0.14 + 0.74 * fp);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(tankX, tankY, tankW, tankH, 16);
  ctx.clip();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.fillRect(tankX, tankY, tankW, tankH);

  const wg = ctx.createLinearGradient(0, tankY + tankH - waterH, 0, tankY + tankH);
  wg.addColorStop(0, '#38BDF8');
  wg.addColorStop(1, '#0369A1');
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.moveTo(tankX, tankY + tankH);
  for (let x = tankX; x <= tankX + tankW; x += 24) {
    const wave = Math.sin(x * 0.035 - sec * 6) * 5;
    ctx.lineTo(x, tankY + tankH - waterH + wave);
  }
  ctx.lineTo(tankX + tankW, tankY + tankH);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#1E3A5F';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(tankX, tankY, tankW, tankH, 16);
  ctx.stroke();

  drawEditorialText(ctx, `丹江口入库水量：${Math.round(fp * 374)} 亿m³`, cx, tankY + tankH * 0.55, {
    size: 34,
    isLight: false,
    color: '#FFFFFF',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '科普锚点③ · 秦岭南坡＝巨型“云朵榨汁机”', cx, tankY + tankH + 46, {
    size: 28,
    isLight: true,
    color: '#0369A1',
    weight: 800,
  });
  ctx.restore();
}

/** 8. 装置 10：金属水盘切分 95% 汉江供水占比（配合上方 ISS 空间站丹江口实拍） */
export function drawDanjiangkouSharePieTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    progress: number;
  },
): void {
  const { cx, cy, progress } = opts;
  const p = clamp01(progress);

  ctx.save();
  // 竖屏上下居中精排：金属水盘居上，双行数据说明居下，彻底避免 5% 扇片撞字
  drawSplitCoinPie(ctx, {
    cx,
    cy: cy - 68,
    radius: 120,
    leftRatio: 0.94,
    splitProgress: smoothstep(0.15, 0.78, p),
    leftLabel: '95%',
    rightLabel: '5%',
    leftColor: '#0284C7',
    rightColor: '#B45309',
  });

  drawEditorialText(ctx, '汉江贡献丹江口超 95% 入库清泉', cx, cy + 108, {
    size: 34,
    isLight: true,
    color: '#0369A1',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '南水北调中线水源头 · 直供京津豫冀千万家庭', cx, cy + 162, {
    size: 28,
    isLight: true,
    color: '#2F445C',
    weight: 700,
  });
  ctx.restore();
}

/** 9. 装置 11：实时水文衰减折线图 + 沙尘微粒南侵 + 「告急」红章重砸 */
export function drawHydrologyCollapseTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    sec: number;
    progress: number;
    stampDt: number;
  },
): void {
  const { cx, cy, sec, progress, stampDt } = opts;
  const p = clamp01(progress);

  ctx.save();
  // 借用 v8 实时收敛折线组件呈现“入库水量跌向干涸”实时演算过程
  drawLiveConvergenceChart(ctx, {
    x: 118,
    y: cy - 165,
    w: 775,
    h: 360,
    targetValue: 0.24,
    maxSamples: 374,
    progress: p,
    seed: 202603,
    titlePrefix: '拆山推演 · 样本',
    targetLabel: '汉江来水跌穿警戒线',
    isLight: true,
  });

  // 叠加西北黄沙粒子从左上向右下席卷
  const rand = seededRandV8(445);
  for (let i = 0; i < 65; i += 1) {
    const phase = (rand() + sec * (0.28 + rand() * 0.22)) % 1;
    const dx = lerp(70, 960, phase);
    const dy = lerp(cy + 150, cy + 390, phase) + (rand() - 0.5) * 90;
    ctx.fillStyle = '#B45309';
    ctx.globalAlpha = 0.42 * p * Math.sin(phase * Math.PI);
    ctx.beginPath();
    ctx.arc(dx, dy, 2.5 + rand() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawEditorialText(ctx, '水库水位告急  ·  西北风沙趁势南下', cx, cy + 295, {
    size: 32,
    isLight: true,
    color: QINLING_PALETTE.cinnabarAlert,
    serif: true,
    weight: 900,
  });

  if (stampDt >= 0) {
    drawWaxSealStamp(ctx, { x: cx + 245, y: cy - 25, label: '告急', dt: stampDt, size: 102, angleRad: -0.12 });
  }
  ctx.restore();
}

/** 10. 装置 12：垂直海拔“一山四季”四层生态带剖解（搭配上方野生大熊猫实拍） */
export function drawAltitudeBiosphereLayers(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    progress: number;
    degrade: number; // 0 = 立体繁盛，1 = 山平退化消失
  },
): void {
  const { cx, cy, progress, degrade } = opts;
  const p = clamp01(progress);
  const dg = clamp01(degrade);
  const bands = [
    { alt: '3,000m+', name: '高山草甸与冷杉带', color: '#334155' },
    { alt: '2,000m', name: '箭竹林 · 大熊猫与金丝猴', color: '#0F766E' },
    { alt: '1,200m', name: '针阔混交林 · 秦岭羚牛', color: '#15803D' },
    { alt: '600m', name: '暖湿河谷 · 朱鹮与亚热带林', color: '#B45309' },
  ];

  ctx.save();
  drawEditorialText(
    ctx,
    dg > 0.45 ? '山脊归零 · 垂直微气候带全线坍缩' : '科普锚点④ · “一山四季”第四纪冰期诺亚方舟',
    cx,
    cy - 165,
    {
      size: 30,
      isLight: true,
      color: dg > 0.45 ? QINLING_PALETTE.cinnabarAlert : QINLING_PALETTE.ridgeJade,
      serif: true,
      weight: 900,
    },
  );

  bands.forEach((b, idx) => {
    const localP = smoothstep(idx * 0.14, Math.min(1, idx * 0.14 + 0.55), p);
    const bw = lerp(240, 740, (idx + 1) / 4) * localP;
    const bh = lerp(56, 18, dg);
    const by = cy - 105 + idx * lerp(68, 26, dg);

    ctx.save();
    ctx.globalAlpha *= localP * (1 - dg * 0.45);
    ctx.fillStyle = dg > 0.55 ? '#94A3B8' : b.color;
    ctx.beginPath();
    ctx.roundRect(cx - bw / 2, by, bw, bh, 10);
    ctx.fill();

    if (dg < 0.65 && localP > 0.5) {
      drawEditorialText(ctx, `${b.alt} · ${b.name}`, cx, by + bh * 0.5, {
        size: 26,
        isLight: false,
        color: '#F8FAFC',
        weight: 800,
        maxWidth: bw - 24,
      });
    }
    ctx.restore();
  });
  ctx.restore();
}

/** 11. 装置 13：1981 洋县 7 只朱鹮 → 数千只生命点阵粒子爆发！（复刻 1662 伦敦点阵绝技） */
export function drawIbisPopulationExplosionTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    explodeProgress: number; // 0 = c25 严格停在 1981 孤零零 7 颗红点；0→1 = c26 爆发裂变出 240 点生命星阵
  },
): void {
  const { cx, cy, explodeProgress } = opts;
  const explodeP = smoothstep(0, 1, clamp01(explodeProgress));

  ctx.save();
  // 左上滚轮 1981 → 2025
  drawOdometerRoll(ctx, {
    x: 78,
    y: 305,
    fromText: '1981',
    toText: '2025',
    progress: explodeP,
    subLabel: explodeP < 0.35 ? '陕西洋县 · 野生仅存 7 只' : '深谷庇护 · 全球复壮至数千只',
    fontSize: 56,
    color: explodeP < 0.35 ? '#B91C1C' : '#0F766E',
    subColor: '#2F445C',
    ruleColor: 'rgba(185, 28, 28, 0.35)',
  });

  // 7 颗起点红点 → 260 颗整齐矩阵生命星点
  const totalDots = 240;
  const starts: [number, number][] = [];
  const targets: [number, number][] = [];
  const cols = 24;
  const spacing = 26;
  const gridW = (cols - 1) * spacing;
  const rows = Math.ceil(totalDots / cols);
  const gridH = (rows - 1) * spacing;

  for (let i = 0; i < totalDots; i += 1) {
    // 全部 240 颗粒子从中央那 7 只朱鹮坐标点爆发裂变！
    const seedIdx = i % 7;
    const sx = cx + (seedIdx - 3) * 44;
    const sy = cy + (seedIdx % 2 === 0 ? -10 : 12);
    starts.push([sx, sy]);

    const r = Math.floor(i / cols);
    const c = i % cols;
    targets.push([cx - gridW / 2 + c * spacing, cy - gridH / 2 + r * spacing]);
  }

  if (explodeP < 0.04) {
    // 1981 孤零零的 7 颗朱砂生命火种
    for (let k = 0; k < 7; k += 1) {
      const sx = cx + (k - 3) * 44;
      const sy = cy + (k % 2 === 0 ? -10 : 12);
      ctx.fillStyle = '#B91C1C';
      ctx.shadowColor = 'rgba(185, 28, 28, 0.55)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(sx, sy, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  } else {
    drawParticleMorphFormation(ctx, {
      startPoints: starts,
      targetPoints: targets,
      progress: explodeP,
      colors: ['#B91C1C', '#D97706', '#0F766E'],
      radius: 4.5,
      seed: 1981,
    });
  }

  const liveCount = explodeP < 0.05 ? 7 : Math.round(lerp(7, 9000, Math.pow(explodeP, 1.8)));
  drawEditorialText(
    ctx,
    explodeP < 0.05 ? '1981 年全球野生仅剩：7 只' : `今日全球种群复壮：>${liveCount.toLocaleString('en-US')} 只`,
    cx,
    cy + gridH * 0.5 + 62,
    {
      size: 34,
      isLight: true,
      color: explodeP < 0.05 ? '#B91C1C' : '#0F766E',
      serif: true,
      weight: 900,
    },
  );
  ctx.restore();
}

/** 12. 装置 14：南北风物金属圆盘切分 + 四角前文器物线稿回响（复刻 113s 高尔顿四器物回响） */
export function drawTwoChinasEchoFinale(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    progress: number;
    sec: number;
  },
): void {
  const { cx, cy, progress, sec } = opts;
  const p = clamp01(progress);

  ctx.save();
  // 背景四隅幽微前文器物线稿回响（3D 立方体、折线、山脊、星阵）
  ctx.save();
  ctx.globalAlpha = 0.14 * p;
  ctx.strokeStyle = '#E6C378';
  ctx.lineWidth = 1.6;
  // 左上：立体山块线稿
  ctx.strokeRect(110, 360, 72, 72);
  ctx.strokeRect(128, 342, 72, 72);
  // 右上：水文曲线线稿
  ctx.beginPath();
  ctx.moveTo(780, 410);
  ctx.quadraticCurveTo(840, 330, 910, 405);
  ctx.stroke();
  // 左下：分支树线稿
  ctx.beginPath();
  ctx.moveTo(110, 1210);
  ctx.lineTo(170, 1175);
  ctx.moveTo(110, 1210);
  ctx.lineTo(170, 1245);
  ctx.stroke();
  // 右下：7 星点线稿
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.arc(800 + i * 18, 1210 + (i % 2) * 14, 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  drawEditorialText(ctx, '秦岭 — 淮河 · 一线划开两个绚烂中国', cx, cy - 285, {
    size: 38,
    isLight: false,
    color: '#E6C378',
    serif: true,
    weight: 900,
  });

  // 中央金属圆盘一分为二（暖金岭北 vs 天青岭南）
  drawSplitCoinPie(ctx, {
    cx,
    cy: cy - 45,
    radius: 165,
    leftRatio: 0.5,
    splitProgress: smoothstep(0.08, 0.65, p),
    leftLabel: '岭北',
    rightLabel: '岭南',
    leftColor: '#D9A043',
    rightColor: '#0284C7',
  });

  // 左右精致圆角双卡
  const cardA = smoothstep(0.28, 0.72, p);
  ctx.save();
  ctx.globalAlpha *= cardA;
  ctx.fillStyle = 'rgba(230, 195, 120, 0.11)';
  ctx.strokeStyle = 'rgba(230, 195, 120, 0.58)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - 400, cy + 175, 375, 130, 18);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '北方风物', cx - 212, cy + 215, { size: 28, isLight: false, color: '#F5D78E', serif: true });
  drawEditorialText(ctx, '棉袄 · 麦面 · 集中供暖', cx - 212, cy + 266, { size: 28, isLight: false, color: '#F8FAFC', weight: 800 });

  ctx.fillStyle = 'rgba(56, 189, 248, 0.11)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.58)';
  ctx.beginPath();
  ctx.roundRect(cx + 25, cy + 175, 375, 130, 18);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '南方画卷', cx + 212, cy + 215, { size: 28, isLight: false, color: '#7DD3FC', serif: true });
  drawEditorialText(ctx, '烟雨 · 稻米 · 四季青绿', cx + 212, cy + 266, { size: 28, isLight: false, color: '#F8FAFC', weight: 800 });
  ctx.restore();

  // 微弱金色流光微尘
  if (p > 0.4) {
    drawCinematicSparks(ctx, cx, cy - 45, (sec % 4) * 0.5, 505, 12, '#E6C378');
  }
  ctx.restore();
}

/** 13. 装置 15：首尾闭环——开场 3D 秦岭岩砖重塑归位 + 互动提问与 4 条权威依据落版 */
export function drawCallbackClosingTheater(
  ctx: CanvasRenderingContext2D,
  opts: {
    w: number;
    h: number;
    sec: number;
    citations: readonly string[];
    progress: number;
  },
): void {
  const { w, sec, citations, progress } = opts;
  const cx = w * 0.5;
  const p = smoothstep(0, 1, clamp01(progress));

  ctx.save();
  ctx.globalAlpha *= p;

  // 首尾呼应：开场碎裂的 3D 秦岭立体石砖重新完整旋转悬停在顶部中央！
  drawProjected3DCube(ctx, {
    cx,
    cy: 420,
    size: 155,
    rotX: 0.40 + sec * 0.25,
    rotY: sec * 0.55,
    wireframeMix: 0.28,
    faceLabels: ['秦岭', '3771m', '0℃', '800mm', '1600km', '南北'],
    baseColor: [222, 206, 174],
    wireColor: '#E6C378',
    groundShadowY: 538,
  });

  drawEditorialText(ctx, '你家在秦岭南边，还是北边呢？', cx, 615, {
    size: 50,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '1,600 公里沉默岩石 · 几千万年撑起锦绣山河', cx, 682, {
    size: 30,
    isLight: false,
    color: '#EAE4D5',
    weight: 700,
  });

  ctx.strokeStyle = 'rgba(230, 195, 120, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(130, 742);
  ctx.lineTo(w - 130, 742);
  ctx.stroke();

  drawEditorialText(ctx, '本期地理、水文与生态权威依据', cx, 792, {
    size: 28,
    isLight: false,
    color: '#7DD3FC',
    weight: 800,
  });

  citations.forEach((line, idx) => {
    const la = clamp01((p - idx * 0.1) / 0.35);
    ctx.save();
    ctx.globalAlpha *= la;
    drawEditorialText(ctx, line, 72, 868 + idx * 88, {
      size: 26,
      isLight: false,
      color: '#CBD5E1',
      align: 'left',
      weight: 600,
      maxWidth: 880,
    });
    ctx.restore();
  });

  drawEditorialText(ctx, 'VIBE 科普大赏 · 评论区聊聊你家乡冬天的气温', cx, 1265, {
    size: 30,
    isLight: false,
    color: '#34D399',
    weight: 800,
  });
  ctx.restore();
}
