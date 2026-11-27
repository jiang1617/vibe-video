/**
 * 《假如诸葛亮北伐成功》v9.0 全 16 套鲜活历史叙事视觉装置剧场库
 * 融合竹简古文原典动态卷轴、宋锦古画对峙、3D兵棋翻旗沙盘、动态倾斜天平、平行分叉时间轴与胡汉融合星阵！
 */
import type { ZhugeImageBank } from './constants';
import { drawGuanzhongWargameMap } from './geoGuanzhongMap';
import {
  clamp01,
  drawBambooScrollCalligraphy,
  drawCinematicSparks,
  drawClassicalPortraitMedallion,
  drawEditorialPhotoPlate,
  drawLiveBranchingTree,
  drawOdometerRoll,
  drawParallelTimelineFork,
  drawParticleMorphFormation,
  drawPowerBalanceScale,
  drawProgressivePolyline,
  drawProjected3DCube,
  drawSplitCoinPie,
  drawTacticalToken,
  drawWaxSealStamp,
  easeOutCubic,
  lerp,
  seededRandV8,
  smoothstep,
} from './motionEngine';
import { ZHUGE_PALETTE } from './palette';
import { drawEditorialText } from './stageTheme';

/** 1. 装置 1（0.12s – titleCard.startSec）：南薰殿诸葛亮像 + 大汉 3D 帅印砸落 + 命运红线崩裂 */
export function drawZhugeHookTheater(
  ctx: CanvasRenderingContext2D,
  images: ZhugeImageBank,
  opts: { w: number; sec: number; tLocal: number; shockProgress: number },
): void {
  const { w, sec, tLocal, shockProgress } = opts;
  const shock = smoothstep(0, 1, clamp01(shockProgress));
  const dropP = easeOutCubic(clamp01(tLocal / 0.25));
  const bounce = dropP < 1 ? 0 : Math.abs(Math.sin((tLocal - 0.25) * 16)) * Math.exp(-(tLocal - 0.25) * 8) * 28;
  const cubeY = lerp(120, 485, dropP) - bounce;

  ctx.save();
  // 左置：南薰殿本《诸葛亮像》宋锦装裱框
  drawClassicalPortraitMedallion(ctx, images.zhugePortrait, {
    x: 80,
    y: 265,
    w: 400,
    h: 645,
    progress: clamp01(tLocal * 1.6),
    nameTitle: '诸葛亮 · 蜀汉丞相',
    eraOrRole: '明人绘《南薰殿本》',
    accentColor: '#E6C378',
    isLight: false,
    focusYBias: 0.16,
  });

  // 右上：3D 立体赤金帅印重砸登场
  drawProjected3DCube(ctx, {
    cx: 745,
    cy: cubeY,
    size: 185,
    rotX: 0.36 + sec * 0.28,
    rotY: -0.45 + sec * 0.65,
    wireframeMix: smoothstep(0.35, 0.72, tLocal) * 0.32,
    faceLabels: ['大汉', '丞相', '228年', '长安', '北伐', '旧都'],
    baseColor: [212, 182, 126],
    wireColor: '#F5D78E',
    groundShadowY: 635,
  });

  if (tLocal >= 0.2 && tLocal <= 0.65) {
    drawCinematicSparks(ctx, 745, 625, (tLocal - 0.2) * 3.0, 228, 28, '#F5D78E');
  }

  // 右下帅印落章
  drawWaxSealStamp(ctx, {
    x: 745,
    y: 785,
    label: '北定中原',
    dt: Math.max(0, sec - 0.35),
    size: 112,
    angleRad: -0.1,
    color: '#B91C1C',
  });

  // 下方高能历史推演悬念冲击卡（strictly y: 970..1360）
  const cardA = smoothstep(0.02, 0.15, tLocal);
  ctx.save();
  ctx.globalAlpha *= cardA;
  ctx.fillStyle = 'rgba(28, 20, 16, 0.84)';
  ctx.strokeStyle = shock > 0.3 ? 'rgba(245, 215, 142, 0.78)' : 'rgba(230, 195, 120, 0.42)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(78, 975, w - 185, 360, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '公元 228 年 · 若汉军攻入长安', 515, 1045, {
    size: 38,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });

  // 命运脉冲折线
  const wavePts: [number, number][] = [];
  for (let i = 0; i <= 24; i += 1) {
    const u = i / 24;
    const wx = lerp(128, 895, u);
    const wy =
      1155 -
      (u > 0.42 ? Math.sin((u - 0.42) * 20) * 18 * shock + smoothstep(0.42, 0.9, u) * 34 * shock : 0);
    wavePts.push([wx, wy]);
  }
  drawProgressivePolyline(ctx, wavePts, smoothstep(0.1, 0.75, tLocal), {
    color: shock > 0.3 ? '#F5D78E' : '#EF4444',
    width: 4.5,
    glowColor: 'rgba(245, 215, 142, 0.55)',
    glowBlur: 12,
  });

  drawEditorialText(
    ctx,
    shock > 0.2 ? '少流三百年乱世血泪，还是彻底统一？' : '以蜀汉一州孤军，撼动曹魏九州铁壁',
    515,
    1265,
    {
      size: 32,
      isLight: false,
      color: shock > 0.2 ? '#FEF3C7' : '#CBD5E1',
      weight: 800,
    },
  );
  ctx.restore();
  ctx.restore();
}

/** 2. 装置 2（3.2s 后置片名卡）：金火微粒聚成长安城阙轮廓 + 烫金衬线大字《北伐若成》 */
export function drawZhugeTitleCard(
  ctx: CanvasRenderingContext2D,
  opts: { w: number; h: number; progress: number },
): void {
  const { w, h, progress } = opts;
  const cx = w * 0.5;
  const cy = h * 0.44;
  const p = clamp01(progress);
  const fadeOut = 1 - smoothstep(0.84, 1.0, p);

  const rand = seededRandV8(228);
  const starts: [number, number][] = [];
  const targets: [number, number][] = [];
  for (let i = 0; i < 160; i += 1) {
    starts.push([cx + (rand() - 0.5) * 900, cy + (rand() - 0.5) * 860]);
    const u = i / 159;
    const tx = lerp(175, w - 175, u);
    // 长安城楼与阙台剪影曲线
    const battlement = Math.abs(u - 0.5) < 0.14 ? 86 : Math.abs(u - 0.5) < 0.28 ? 48 : 18;
    targets.push([tx, cy + 168 - battlement + (rand() - 0.5) * 10]);
  }

  ctx.save();
  ctx.globalAlpha *= fadeOut;

  // 放射状微金光束
  const beamA = smoothstep(0.16, 0.52, p) * 0.14;
  if (beamA > 0.005) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = `rgba(230, 195, 120, ${beamA.toFixed(3)})`;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 24; i += 1) {
      const ang = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 76, Math.sin(ang) * 76);
      ctx.lineTo(Math.cos(ang) * 460, Math.sin(ang) * 460);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawParticleMorphFormation(ctx, {
    startPoints: starts,
    targetPoints: targets,
    progress: smoothstep(0.0, 0.52, p),
    colors: ['#F5D78E', '#E6C378', '#DC2626'],
    radius: 3.0,
    seed: 228,
  });

  // 金线勾勒城郭金线
  const wallPts: [number, number][] = [];
  for (let i = 0; i <= 40; i += 1) {
    const u = i / 40;
    const rx = lerp(175, w - 175, u);
    const rh = Math.abs(u - 0.5) < 0.13 ? 86 : Math.abs(u - 0.5) < 0.27 ? 46 : 16;
    wallPts.push([rx, cy + 168 - rh]);
  }
  drawProgressivePolyline(ctx, wallPts, smoothstep(0.24, 0.72, p), {
    color: '#F5D78E',
    width: 3.4,
    glowColor: 'rgba(245, 215, 142, 0.85)',
    glowBlur: 18,
  });

  const titleIn = smoothstep(0.16, 0.54, p);
  if (titleIn > 0.01) {
    ctx.save();
    ctx.globalAlpha *= titleIn;
    if (titleIn < 0.92) {
      ctx.filter = `blur(${((1 - titleIn) * 8).toFixed(1)}px)`;
    }
    drawEditorialText(ctx, '建兴六年 · 公元二二八年平行推演', cx, cy - 130, {
      size: 28,
      isLight: false,
      color: 'rgba(230, 195, 120, 0.88)',
      weight: 800,
    });

    ctx.font = '900 118px "Noto Serif SC", "Songti SC", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tg = ctx.createLinearGradient(0, cy - 68, 0, cy + 36);
    tg.addColorStop(0, '#FFF8DF');
    tg.addColorStop(0.5, '#E6C378');
    tg.addColorStop(1, '#B38232');
    ctx.fillStyle = tg;
    ctx.shadowColor = 'rgba(230, 195, 120, 0.58)';
    ctx.shadowBlur = 30;
    ctx.fillText('北伐若成', cx, cy - 22);
    ctx.filter = 'none';

    drawEditorialText(ctx, '假如诸葛亮真的克复了长安', cx, cy + 225, {
      size: 38,
      isLight: false,
      color: '#EAE4D5',
      serif: true,
      weight: 700,
    });
    drawEditorialText(ctx, '—— VIBE 历史推演 · 正史沙盘 ——', cx, cy + 286, {
      size: 26,
      isLight: false,
      color: 'rgba(230, 195, 120, 0.7)',
      weight: 700,
    });
    ctx.restore();
  }
  ctx.restore();
}

/** 3. 装置 3（c03–c04）：武侯祠《前出师表》石刻实拍 + 竹简动态展开写就千古原典 */
export function drawChushibiaoSteleTheater(
  ctx: CanvasRenderingContext2D,
  images: ZhugeImageBank,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  drawEditorialPhotoPlate(ctx, images.chushibiaoStele, {
    x: 84,
    y: 265,
    w: 860,
    h: 515,
    progress: p,
    creditText: '成都武侯祠藏 · 《前出师表》名碑石刻',
    captionText: '“受任于败军之际，奉命于危难之间”',
    isLight: true,
    borderColor: '#9A6312',
  });

  drawBambooScrollCalligraphy(ctx, {
    cx,
    cy: 1105,
    w: 845,
    h: 475,
    openProgress: smoothstep(0.08, 0.82, p),
    sourceTitle: '诸葛亮《前出师表》· 建兴五年（227年）',
    quoteLines: [
      '今南方已定，兵甲已足，',
      '当奖率三军，北定中原，',
      '攘除奸凶，兴复汉室，还于旧都。',
    ],
    highlightWord: '还于旧都',
    plainGloss: '白话：倾尽蜀汉最后一搏，也要夺回大汉长安洛阳旧都',
    sealLabel: '出师表',
    isLight: true,
  });
}

/** 4. 装置 4（c05–a1.endSec）：动态国力倾斜天平（蜀汉 94万 VS 曹魏 443万，1 : 4.7） */
export function drawThreeKingdomsBalanceTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  // 顶部机械滚轮揭示国力鸿沟
  drawOdometerRoll(ctx, {
    x: 82,
    y: 278,
    fromText: p < 0.45 ? '000' : '094',
    toText: p < 0.45 ? '094' : '443',
    progress: p < 0.45 ? smoothstep(0.02, 0.4, p) : smoothstep(0.45, 0.88, p),
    subLabel: p < 0.45 ? '蜀汉全国在籍人口（万人）' : '曹魏在籍人口（万人）· 近乎五倍',
    fontSize: 60,
    color: p < 0.45 ? ZHUGE_PALETTE.hanCrimson : ZHUGE_PALETTE.weiIndigo,
    subColor: '#2F445C',
    ruleColor: 'rgba(154, 99, 18, 0.35)',
  });

  drawEditorialText(ctx, '实测兵力对比 ≈ 1 : 4.7', 745, 328, {
    size: 28,
    isLight: true,
    color: '#B91C1C',
    weight: 900,
  });

  // 中部倾斜国力天平（蜀汉轻翘，曹魏重沉）
  const tilt = lerp(0, -0.24, smoothstep(0.1, 0.65, p));
  drawPowerBalanceScale(ctx, {
    cx,
    cy: 645,
    w: 790,
    tiltAngle: tilt,
    leftTitle: '季汉 · 一州孤军',
    leftMetric: '94万口',
    leftSub: '带甲将士 10.2 万',
    leftColor: ZHUGE_PALETTE.hanCrimson,
    rightTitle: '曹魏 · 坐拥九州',
    rightMetric: '443万口',
    rightSub: '雄兵三十万以上',
    rightColor: ZHUGE_PALETTE.weiIndigo,
    isLight: true,
  });

  // 底部两枚实据对照条（y: 1055..1370）
  const stripA = smoothstep(0.06, 0.28, p);
  ctx.save();
  ctx.globalAlpha *= stripA;
  ctx.fillStyle = 'rgba(185, 28, 28, 0.08)';
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(82, 1055, 860, 128, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '蜀汉极限家底：仅 28 万户，粮食全靠盆地一隅供给', 512, 1119, {
    size: 30,
    isLight: true,
    color: '#7F1D1D',
    weight: 800,
    maxWidth: 810,
  });

  ctx.fillStyle = 'rgba(30, 58, 138, 0.08)';
  ctx.strokeStyle = 'rgba(30, 58, 138, 0.45)';
  ctx.beginPath();
  ctx.roundRect(82, 1208, 860, 128, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '《三国志·后主传/元帝纪》：正常打消耗战，蜀汉绝无胜算', 512, 1272, {
    size: 30,
    isLight: true,
    color: '#1E3A8A',
    weight: 800,
    maxWidth: 810,
  });
  ctx.restore();
}

/** 5. 装置 5（a2.startSec–c11）：建兴六年出祁山，秦陇 d3-geo 兵棋翻红 + 《三国志》竹简原典 */
export function drawJianxingSixWarTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; sec: number; progress: number },
): void {
  const { cx, sec, progress } = opts;
  const p = clamp01(progress);

  drawOdometerRoll(ctx, {
    x: 80,
    y: 268,
    fromText: '0227',
    toText: '0228',
    progress: smoothstep(0.02, 0.35, p),
    subLabel: '公元 228 年春 · 建兴六年首出祁山',
    fontSize: 56,
    color: '#F5D78E',
    subColor: '#CBD5E1',
    ruleColor: 'rgba(230, 195, 120, 0.4)',
  });

  // 战区真地理沙盘（独立框裁切，严禁国界填充遮挡顶部滚轮与标题）
  drawGuanzhongWargameMap(ctx, {
    cx,
    cy: 730,
    scale: 3350,
    centerLon: 107.6,
    centerLat: 34.45,
    sec,
    isLightStage: false,
    mode: 'qishan_flip',
    phaseProgress: smoothstep(0.08, 0.88, p),
    clipBox: { x: 80, y: 425, w: 865, h: 615, radius: 18, drawFrame: true },
  });

  // 下方正史竹简弹出（strictly y: 1075..1395）
  drawBambooScrollCalligraphy(ctx, {
    cx,
    cy: 1235,
    w: 840,
    h: 310,
    openProgress: smoothstep(0.32, 0.85, p),
    sourceTitle: '陈寿《三国志·诸葛亮传》原文实录',
    quoteLines: ['南安、天水、安定三郡叛魏应亮，', '关中响震。'],
    highlightWord: '关中响震',
    plainGloss: '凉州门户三座重镇一夜翻红归汉，整个关中措手不及',
    sealLabel: '响震',
    isLight: false,
  });
}

/** 6. 装置 6（c11–c13）：街亭守道改写兵棋推演（抹去舍水上山败笔，当道锁喉挡张郃） */
export function drawJietingHoldTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; sec: number; progress: number },
): void {
  const { cx, sec, progress } = opts;
  const p = clamp01(progress);

  // 顶部双战术对照卡（y: 265..455）
  ctx.save();
  ctx.fillStyle = 'rgba(51, 65, 85, 0.55)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(78, 265, 410, 175, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '原历史线 · 马谡大错', 283, 315, { size: 26, isLight: false, color: '#94A3B8' });
  drawEditorialText(ctx, '舍水上山 → 绝水崩溃', 283, 380, { size: 30, isLight: false, color: '#CBD5E1', weight: 900 });
  // 红叉划线抹除错误打法
  const crossP = smoothstep(0.12, 0.42, p);
  if (crossP > 0.02) {
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(118, 360);
    ctx.lineTo(lerp(118, 448, crossP), lerp(360, 405, crossP));
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(185, 28, 28, 0.24)';
  ctx.strokeStyle = '#F5D78E';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(512, 265, 430, 175, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '推演改写 · 诸葛亮本令', 727, 315, { size: 26, isLight: false, color: '#F5D78E' });
  drawEditorialText(ctx, '当道扎营 → 铁锁卡喉', 727, 380, { size: 32, isLight: false, color: '#FFF7DF', weight: 900 });
  ctx.restore();

  // 中部沙盘兵棋（张郃骑兵被死死卡在街亭之外，独立框裁切不遮顶部对比卡）
  drawGuanzhongWargameMap(ctx, {
    cx,
    cy: 845,
    scale: 3350,
    centerLon: 108.4,
    centerLat: 34.4,
    sec,
    isLightStage: false,
    mode: 'jieting_hold',
    phaseProgress: p,
    clipBox: { x: 78, y: 472, w: 865, h: 745, radius: 18, drawFrame: true },
  });

  if (p > 0.38) {
    drawWaxSealStamp(ctx, {
      x: 245,
      y: 720,
      label: '铁锁阵',
      dt: (p - 0.38) * 1.8,
      size: 98,
      angleRad: -0.15,
      color: '#B91C1C',
    });
  }

  // 底部战局推演卡片（y: 1245..1385）
  ctx.save();
  ctx.globalAlpha *= smoothstep(0.2, 0.65, p);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(78, 1255, 860, 130, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '王平万人依托水源构筑工事，张郃五万铁骑一步也跨不过陇山', 508, 1320, {
    size: 28,
    isLight: false,
    color: '#E2E8F0',
    maxWidth: 810,
  });
  ctx.restore();
}

/** 7. 装置 7（c13–c15）：汉旗东卷长安潼关 + 秦蜀雄关实拍（秦岭秒变大汉后方铁盾） */
export function drawChanganShieldTheater(
  ctx: CanvasRenderingContext2D,
  images: ZhugeImageBank,
  opts: { cx: number; sec: number; progress: number },
): void {
  const { cx, sec, progress } = opts;
  const p = clamp01(progress);

  drawGuanzhongWargameMap(ctx, {
    cx,
    cy: 560,
    scale: 3050,
    centerLon: 108.6,
    centerLat: 34.2,
    sec,
    isLightStage: false,
    mode: 'changan_push',
    phaseProgress: p,
    clipBox: { x: 84, y: 268, w: 860, h: 590, radius: 18, drawFrame: true },
  });

  // 下方接入秦蜀雄关真实摄影实拍（与沙盘形成虚实对照）
  drawEditorialPhotoPlate(ctx, images.qinlingPass, {
    x: 84,
    y: 895,
    w: 860,
    h: 495,
    progress: smoothstep(0.12, 0.9, p),
    creditText: '中国西北雄关 · 古代关隘砖砌城门实景',
    captionText: '关中既得、锁死潼关：秦岭立刻变身大汉稳固铁盾',
    isLight: false,
    borderColor: '#E6C378',
  });

  if (p > 0.45) {
    drawWaxSealStamp(ctx, {
      x: 825,
      y: 945,
      label: '护汉盾',
      dt: (p - 0.45) * 2.0,
      size: 94,
      angleRad: 0.14,
      color: '#B91C1C',
    });
  }
}

/** 8. 装置 8（c15–a3.startSec）：后勤逆转天平（蜀道十石耗八 -> 关中八百里沃野屯田 + 凉州铁骑） */
export function drawLogisticsFlipTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  drawEditorialText(ctx, '北伐最大死穴逆转 · 粮草与骑兵自给自足', cx, 290, {
    size: 34,
    isLight: true,
    color: '#9A6312',
    serif: true,
    weight: 900,
  });

  // 上排双切分金属盘（蜀道惨痛损耗 VS 关中沃野全留）
  drawSplitCoinPie(ctx, {
    cx: 280,
    cy: 475,
    radius: 120,
    leftRatio: 0.8,
    splitProgress: smoothstep(0.05, 0.5, p),
    leftLabel: '耗8成',
    rightLabel: '余2成',
    leftColor: '#94A3B8',
    rightColor: '#B91C1C',
  });
  drawEditorialText(ctx, '旧途 · 蜀道运粮十石耗八', 280, 628, { size: 27, isLight: true, color: '#475569' });

  drawSplitCoinPie(ctx, {
    cx: 745,
    cy: 475,
    radius: 120,
    leftRatio: 0.88,
    splitProgress: smoothstep(0.2, 0.65, p),
    leftLabel: '屯田',
    rightLabel: '自给',
    leftColor: '#0F766E',
    rightColor: '#D97706',
  });
  drawEditorialText(ctx, '新局 · 关中沃野零折损', 745, 628, { size: 27, isLight: true, color: '#0F766E', weight: 900 });

  // 中部天平从严重左倾逆转归正
  const tilt = lerp(-0.22, 0.0, smoothstep(0.14, 0.68, p));
  drawPowerBalanceScale(ctx, {
    cx,
    cy: 865,
    w: 790,
    tiltAngle: tilt,
    leftTitle: '关中千里沃野',
    leftMetric: '屯田充盈',
    leftSub: '彻底摆脱剑阁木牛流马',
    leftColor: '#0F766E',
    rightTitle: '凉州与陇右牧场',
    rightMetric: '战马成群',
    rightSub: '补全汉军稀缺重骑兵',
    rightColor: '#B45309',
    isLight: true,
  });

  ctx.save();
  ctx.globalAlpha *= smoothstep(0.16, 0.42, p);
  ctx.fillStyle = 'rgba(15, 118, 110, 0.12)';
  ctx.strokeStyle = 'rgba(15, 118, 110, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(82, 1230, 860, 118, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '不再五次缺粮退兵：大汉第一次能长期驻扎在北方！', 512, 1289, {
    size: 30,
    isLight: true,
    color: '#065F46',
    weight: 900,
    maxWidth: 810,
  });
  ctx.restore();
}

/** 9. 装置 9（a3.startSec–c19）：《诸葛亮像》VS《司马懿像》裂屏对峙 + 司马懿彻底丧失守城筹码 */
export function drawDualHeroesVsTheater(
  ctx: CanvasRenderingContext2D,
  images: ZhugeImageBank,
  opts: { w: number; progress: number },
): void {
  const { w, progress } = opts;
  const p = clamp01(progress);

  drawEditorialText(ctx, '若长安易主，曹魏阵营将如何剧烈震荡？', 515, 275, {
    size: 34,
    isLight: false,
    color: '#93C5FD',
    serif: true,
    weight: 900,
  });

  // 左：诸葛亮（南薰殿本）
  drawClassicalPortraitMedallion(ctx, images.zhugePortrait, {
    x: 68,
    y: 335,
    w: 405,
    h: 590,
    progress: p,
    nameTitle: '诸葛亮',
    eraOrRole: '据关中 · 握进攻主动',
    accentColor: '#F5D78E',
    isLight: false,
    focusYBias: 0.16,
  });

  // 右：司马懿（注意：清宫古画主体偏下半幅，必须 focusYBias: 0.72 保护官帽头部！）
  drawClassicalPortraitMedallion(ctx, images.simaYiPortrait, {
    x: 548,
    y: 335,
    w: 405,
    h: 590,
    progress: smoothstep(0.1, 0.9, p),
    nameTitle: '司马懿',
    eraOrRole: '清宫《历代名臣像》',
    accentColor: '#60A5FA',
    isLight: false,
    focusYBias: 0.72,
  });

  // 中央 VS 徽章 + 司马懿一侧「失筹码」红漆重章
  ctx.save();
  ctx.fillStyle = '#B91C1C';
  ctx.strokeStyle = '#F5D78E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(510, 625, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, 'VS', 510, 627, { size: 36, isLight: false, color: '#FFF8DF', serif: true, weight: 900 });
  ctx.restore();

  if (p > 0.35) {
    drawWaxSealStamp(ctx, {
      x: 750,
      y: 785,
      label: '失筹码',
      dt: (p - 0.35) * 2.1,
      size: 100,
      angleRad: 0.14,
      color: '#B91C1C',
    });
  }

  // 下方锐评对垒板（y: 980..1360）
  ctx.save();
  ctx.globalAlpha *= smoothstep(0.18, 0.68, p);
  ctx.fillStyle = 'rgba(13, 23, 38, 0.88)';
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(72, 990, w - 190, 355, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '原史线上的司马懿：靠高壁深沟“熬死诸葛亮”立威篡权', 515, 1065, {
    size: 30,
    isLight: false,
    color: '#CBD5E1',
    maxWidth: 830,
  });
  drawEditorialText(ctx, '可若丢掉长安、洛阳直接暴露在汉军锋刃之下：', 515, 1145, {
    size: 30,
    isLight: false,
    color: '#F5D78E',
    weight: 900,
    maxWidth: 830,
  });
  drawEditorialText(ctx, '败军重罪压顶，他绝不可能再有时间慢慢篡夺曹魏大权！', 515, 1235, {
    size: 32,
    isLight: false,
    color: '#FCA5A5',
    weight: 900,
    maxWidth: 830,
  });
  ctx.restore();
}

/** 10. 装置 10（c19–c21）：曹魏中枢政治内爆贝塞尔因果树 */
export function drawWeiPoliticsTreeTheater(
  ctx: CanvasRenderingContext2D,
  opts: { progress: number },
): void {
  const p = clamp01(opts.progress);

  drawEditorialText(ctx, '洛阳西门洞开 · 曹魏政治链条多米诺内爆', 515, 280, {
    size: 36,
    isLight: false,
    color: '#7DD3FC',
    serif: true,
    weight: 900,
  });

  drawLiveBranchingTree(ctx, {
    x: 84,
    y: 350,
    w: 580,
    h: 720,
    depth: 4,
    progress: smoothstep(0.0, 0.62, p),
    highlightBottomPath: true,
    mainColor: 'rgba(147, 197, 253, 0.48)',
    highlightColor: '#EF4444',
  });

  // 右侧因果节点标牌（避开右侧 HUD）
  const nodes = [
    { y: 440, tag: '第一环 · 关中全失', desc: '魏明帝曹叡急调禁军西防', col: '#93C5FD' },
    { y: 635, tag: '第二环 · 连番易帅', desc: '曹真与司马懿集团彼此猜忌', col: '#F5D78E' },
    { y: 830, tag: '第三环 · 门阀裂变', desc: '世家大族看低曹魏正统，纷纷观望', col: '#FDBA74' },
    { y: 1025, tag: '终局红线 · 提前坍塌', desc: '司马氏要么被清算，要么仓促兵变', col: '#F87171' },
  ];
  nodes.forEach((n, idx) => {
    const a = smoothstep(idx * 0.1, idx * 0.1 + 0.22, p);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(15, 28, 48, 0.86)';
    ctx.strokeStyle = n.col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(665, n.y - 68, 290, 136, 14);
    ctx.fill();
    ctx.stroke();

    drawEditorialText(ctx, n.tag, 810, n.y - 26, { size: 26, isLight: false, color: n.col, weight: 900, maxWidth: 265 });
    drawEditorialText(ctx, n.desc, 810, n.y + 24, { size: 26, isLight: false, color: '#E2E8F0', weight: 600, maxWidth: 265 });
    ctx.restore();
  });

  ctx.save();
  ctx.globalAlpha *= smoothstep(0.24, 0.5, p);
  drawEditorialText(ctx, '曹魏一旦在内耗中摇晃，东吴孙权还会怎么选？', 515, 1275, {
    size: 32,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
    maxWidth: 860,
  });
  ctx.restore();
}

/** 11. 装置 11（c21–c23）：明万历木刻版画全铺 + 蜀吴魏新格局金属切分盘 */
export function drawMingWoodblockAndShareTheater(
  ctx: CanvasRenderingContext2D,
  images: ZhugeImageBank,
  opts: { progress: number },
): void {
  const p = clamp01(opts.progress);

  drawEditorialPhotoPlate(ctx, images.mingWoodblock, {
    x: 84,
    y: 265,
    w: 860,
    h: 530,
    progress: p,
    creditText: '明万历十九年《三国志通俗演义》刻本插画',
    captionText: '既据天府益州，再握三秦关陇：蜀汉战争潜力瞬间翻倍',
    isLight: true,
    borderColor: '#9A6312',
  });

  // 左下：金属圆盘展示版图权重重洗（短字标牌居中，绝不溢出撞字）
  drawSplitCoinPie(ctx, {
    cx: 268,
    cy: 1095,
    radius: 132,
    leftRatio: 0.65,
    splitProgress: smoothstep(0.12, 0.65, p),
    leftLabel: '汉 · 强',
    rightLabel: '吴',
    leftColor: ZHUGE_PALETTE.hanCrimson,
    rightColor: ZHUGE_PALETTE.wuEmerald,
  });

  // 右下：东吴压制卡（x: 495..945, y: 920..1295）
  ctx.save();
  ctx.globalAlpha *= smoothstep(0.16, 0.48, p);
  ctx.fillStyle = 'rgba(255, 250, 238, 0.88)';
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.55)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(495, 920, 445, 360, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '东吴的背刺野心归零', 717, 988, {
    size: 32,
    isLight: true,
    color: '#0F766E',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '过去汉弱：孙权总想背后捡便宜', 717, 1072, {
    size: 27,
    isLight: true,
    color: '#475569',
    maxWidth: 400,
  });
  drawEditorialText(ctx, '今汉强：汉军随时能顺江东下', 717, 1148, {
    size: 27,
    isLight: true,
    color: '#B91C1C',
    weight: 900,
    maxWidth: 400,
  });
  drawEditorialText(ctx, '魏吴皆不敢再轻动兵戈', 717, 1225, {
    size: 28,
    isLight: true,
    color: '#172330',
    weight: 900,
    maxWidth: 400,
  });
  ctx.restore();
}

/** 12. 装置 12（c23–a4.startSec）：《隆中对》竹简呼应 + 诸葛亮→蒋琬→费祎→姜维贤相接力轴 */
export function drawSuccessionLineupTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  drawBambooScrollCalligraphy(ctx, {
    cx,
    cy: 472,
    w: 850,
    h: 370,
    openProgress: smoothstep(0.02, 0.55, p),
    sourceTitle: '陈寿《三国志·隆中对》千古构想',
    quoteLines: ['命一上将将荆州之军以向宛、洛，', '将军身率益州之众出于秦川。'],
    highlightWord: '出于秦川',
    plainGloss: '不再困老于巴蜀盆地，“出于秦川”的蓝图终于握在手里',
    sealLabel: '隆中',
    isLight: true,
  });

  drawEditorialText(ctx, '蜀汉人才梯队接力 · 乱世提前收束', cx, 738, {
    size: 32,
    isLight: true,
    color: '#9A6312',
    serif: true,
    weight: 900,
  });

  // 横向连贯金色时间纽带 + 4枚将星接力棋子
  const team = [
    { name: '亮', full: '诸葛亮', role: '总揽军政' },
    { name: '琬', full: '蒋琬', role: '坐镇关中' },
    { name: '祎', full: '费祎', role: '理政安民' },
    { name: '维', full: '姜维', role: '率骑东进' },
  ];

  ctx.save();
  const trackP = smoothstep(0.1, 0.65, p);
  ctx.strokeStyle = 'rgba(180, 125, 45, 0.35)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(180, 920);
  ctx.lineTo(860, 920);
  ctx.stroke();

  ctx.strokeStyle = ZHUGE_PALETTE.hanCrimson;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(180, 920);
  ctx.lineTo(lerp(180, 860, trackP), 920);
  ctx.stroke();

  team.forEach((m, idx) => {
    const mx = lerp(180, 855, idx / 3);
    const active = smoothstep(0.06 + idx * 0.12, 0.2 + idx * 0.12, p);
    ctx.save();
    ctx.globalAlpha *= Math.max(0.25, active);
    drawTacticalToken(ctx, {
      x: mx,
      y: 920,
      label: m.name,
      subTag: m.full,
      faction: 'han',
      radius: 42,
      scale: lerp(0.86, 1.06, active),
      isLight: true,
    });
    drawEditorialText(ctx, m.role, mx, 1028, {
      size: 26,
      isLight: true,
      color: '#475569',
      weight: 800,
    });
    ctx.restore();
  });

  ctx.globalAlpha *= smoothstep(0.22, 0.48, p);
  ctx.fillStyle = 'rgba(185, 28, 28, 0.1)';
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.48)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(82, 1140, 860, 148, 18);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '接班体系完整 + 关中强基，三国乱世将在更健康的大汉手里提前一统！', 512, 1214, {
    size: 30,
    isLight: true,
    color: '#7F1D1D',
    weight: 900,
    maxWidth: 810,
  });
  ctx.restore();
}

/** 13. 装置 13（a4.startSec–c29）：228–316 双轨平行历史分叉时间轴（彻底升华：是否能避免五胡乱华） */
export function drawWuhuForkTheater(
  ctx: CanvasRenderingContext2D,
  opts: { progress: number },
): void {
  const p = clamp01(opts.progress);

  drawEditorialText(ctx, '最改写东亚三百年国运的一次分叉', 515, 290, {
    size: 38,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '公元 228 年街亭一声哨响，撕开截然不同的两条命运线', 515, 348, {
    size: 28,
    isLight: false,
    color: '#CBD5E1',
  });

  drawParallelTimelineFork(ctx, {
    x: 72,
    cy: 785,
    w: 880,
    progress: p,
    startYearLabel: '228年',
    upperNodes: [
      { year: '234', title: '固守关陇' },
      { year: '260', title: '强汉一统' },
      { year: '290', title: '盛世兴农' },
      { year: '311', title: '四海安澜' },
    ],
    lowerNodes: [
      { year: '249', title: '高平陵变' },
      { year: '265', title: '西晋腐化' },
      { year: '291', title: '八王自残' },
      { year: '311', title: '五胡南渡' },
    ],
    sealLabel: '消弭',
  });

  // 底部痛点解读框（y: 1215..1375）
  ctx.save();
  ctx.globalAlpha *= smoothstep(0.35, 0.8, p);
  ctx.fillStyle = 'rgba(28, 20, 16, 0.86)';
  ctx.strokeStyle = 'rgba(245, 215, 142, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(78, 1215, 860, 152, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '历史铁律：北方崩塌源于西晋“八王内战”自毁长城', 508, 1265, {
    size: 28,
    isLight: false,
    color: '#FCA5A5',
    weight: 900,
  });
  drawEditorialText(ctx, '若严明守法的季汉王师驻守长安，北方脊梁百年不倾！', 508, 1322, {
    size: 30,
    isLight: false,
    color: '#F5D78E',
    weight: 900,
  });
  ctx.restore();
}

/** 14. 装置 14（c29–a5.startSec）：民族治理对比方阵 + 140 颗分裂散点融居重组成大汉安邦矩阵 */
export function drawEthnicHarmonyMatrixTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  // 上排双治国路径对照卡片（y: 265..565）
  ctx.save();
  ctx.fillStyle = 'rgba(185, 28, 28, 0.08)';
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(72, 270, 425, 280, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '原历史 · 西晋失政', 284, 326, { size: 30, isLight: true, color: '#B91C1C', serif: true });
  drawEditorialText(ctx, '门阀豪奢 · 虐待榨取氐羌', 284, 398, { size: 27, isLight: true, color: '#172330', maxWidth: 385 });
  drawEditorialText(ctx, '内耗空虚引爆“衣冠南渡”', 284, 466, { size: 27, isLight: true, color: '#7F1D1D', weight: 900, maxWidth: 385 });

  ctx.fillStyle = 'rgba(15, 118, 110, 0.1)';
  ctx.strokeStyle = 'rgba(15, 118, 110, 0.52)';
  ctx.beginPath();
  ctx.roundRect(528, 270, 425, 280, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '诸葛亮 · 攻心治戎', 740, 326, { size: 30, isLight: true, color: '#0F766E', serif: true });
  drawEditorialText(ctx, '借鉴七擒南中：赏罚严明', 740, 398, { size: 27, isLight: true, color: '#172330', maxWidth: 385 });
  drawEditorialText(ctx, '关陇军屯融合 · 胡汉共居', 740, 466, { size: 27, isLight: true, color: '#065F46', weight: 900, maxWidth: 385 });
  ctx.restore();

  // 中下：140 颗零散冲突粒子随治理推进融合为秩序井然的大汉中原星阵
  drawEditorialText(ctx, '从族群撕裂冲突 → 演化成秩序井然的关陇融合阵图', cx, 645, {
    size: 28,
    isLight: true,
    color: '#9A6312',
    weight: 900,
  });

  const rand = seededRandV8(311);
  const starts: [number, number][] = [];
  const targets: [number, number][] = [];
  const cols = 14;
  const rows = 10;
  for (let i = 0; i < cols * rows; i += 1) {
    starts.push([cx + (rand() - 0.5) * 760, 965 + (rand() - 0.5) * 410]);
    const r = Math.floor(i / cols);
    const c = i % cols;
    targets.push([cx - 325 + c * 50, 775 + r * 42]);
  }

  drawParticleMorphFormation(ctx, {
    startPoints: starts,
    targetPoints: targets,
    progress: smoothstep(0.05, 0.56, p),
    colors: ['#B91C1C', '#D97706', '#0F766E'],
    radius: 5.2,
    seed: 311,
  });

  drawEditorialText(
    ctx,
    p < 0.45 ? '原本必流的三百年乱世之血...' : '没有八王自残，衣冠南渡悲剧或许清零！',
    cx,
    1290,
    {
      size: 34,
      isLight: true,
      color: p < 0.45 ? '#B91C1C' : '#0F766E',
      serif: true,
      weight: 900,
    },
  );
}

/** 15. 装置 15（a5.startSec–c34）：成都武侯祠实拍全铺 + 「鞠躬尽瘁，死而后已」竹简千古升华 */
export function drawWuhouShrinePoemTheater(
  ctx: CanvasRenderingContext2D,
  images: ZhugeImageBank,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  drawEditorialPhotoPlate(ctx, images.wuhouShrine, {
    x: 84,
    y: 265,
    w: 860,
    h: 510,
    progress: p,
    creditText: '成都武侯祠园林实景 · 丞相祠堂何处寻',
    captionText: '历史从不给如果，六出祁山终成五丈原秋风',
    isLight: false,
    borderColor: '#E6C378',
  });

  drawBambooScrollCalligraphy(ctx, {
    cx,
    cy: 1095,
    w: 850,
    h: 440,
    openProgress: smoothstep(0.08, 0.85, p),
    sourceTitle: '诸葛亮《后出师表》· 千古脊梁',
    quoteLines: ['臣鞠躬尽力，死而后已。', '至于成败利钝，非臣之明所能逆睹也。'],
    highlightWord: '死而后已',
    plainGloss: '明知难于登天仍寸步不退，才成中国人两千年的风骨标尺',
    sealLabel: '武侯',
    isLight: false,
  });
}

/** 16. 装置 16（c34–endSec）：开头 3D 大汉帅印与长安汉旗归位（首尾呼应）+ 互动提问 + 正史出处落版 */
export function drawZhugeClosingTheater(
  ctx: CanvasRenderingContext2D,
  opts: { w: number; sec: number; citations: readonly string[]; progress: number },
): void {
  const { w, sec, citations, progress } = opts;
  const cx = 515;
  const p = smoothstep(0, 1, clamp01(progress));

  ctx.save();
  ctx.globalAlpha *= p;

  // 首尾呼应：开场大汉 3D 立体帅印归位长安城头，两翼托起大汉棋子！
  drawTacticalToken(ctx, {
    x: 245,
    y: 410,
    label: '汉',
    subTag: '克长安',
    faction: 'han',
    radius: 40,
    isLight: false,
  });
  drawTacticalToken(ctx, {
    x: 785,
    y: 410,
    label: '汉',
    subTag: '锁潼关',
    faction: 'han',
    radius: 40,
    isLight: false,
  });
  drawProjected3DCube(ctx, {
    cx,
    cy: 405,
    size: 152,
    rotX: 0.38 + sec * 0.24,
    rotY: sec * 0.58,
    wireframeMix: 0.22,
    faceLabels: ['大汉', '丞相', '长安', '一统', '忠魂', '228'],
    baseColor: [222, 198, 146],
    wireColor: '#F5D78E',
    groundShadowY: 518,
  });

  drawEditorialText(ctx, '北伐若成，天下早已换另一番春色', cx, 598, {
    size: 44,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '你心中蜀汉北伐最意难平的一步，是错守街亭吗？', cx, 666, {
    size: 30,
    isLight: false,
    color: '#EAE4D5',
    weight: 800,
    maxWidth: 880,
  });

  ctx.strokeStyle = 'rgba(230, 195, 120, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 728);
  ctx.lineTo(w - 140, 728);
  ctx.stroke();

  drawEditorialText(ctx, '本期正史与金石典籍出处依据', cx, 782, {
    size: 28,
    isLight: false,
    color: '#7DD3FC',
    weight: 900,
  });

  citations.forEach((line, idx) => {
    const la = clamp01((p - idx * 0.1) / 0.35);
    ctx.save();
    ctx.globalAlpha *= la;
    drawEditorialText(ctx, line, 74, 862 + idx * 88, {
      size: 26,
      isLight: false,
      color: '#CBD5E1',
      align: 'left',
      weight: 600,
      maxWidth: 880,
    });
    ctx.restore();
  });

  drawEditorialText(ctx, 'VIBE 历史推演 · 评论区留下你的平行推演', cx, 1272, {
    size: 32,
    isLight: false,
    color: '#34D399',
    weight: 900,
  });
  ctx.restore();
}
