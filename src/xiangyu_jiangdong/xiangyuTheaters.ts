/**
 * 《假如项羽在垓下成功突围，退回江东》v9.0 全 16 套鲜活历史叙事视觉装置剧场库
 * 融汇竹简原典卷轴（《史记》、杜牧 VS 王安石、李清照）、宋锦传世古画、汉画像石、d3-geo 长江淮水兵棋与双轨平行时间轴
 */
import type { XiangyuImageBank } from './constants';
import { drawJiangdongWargameMap } from './geoJiangdongMap';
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
import { XIANGYU_PALETTE } from './palette';
import { drawEditorialText } from './stageTheme';

/** 1. 装置 1（0.12s – titleCard.startSec）：《晚笑堂》项羽像 + 3D 西楚霸王兵符重砸 +「渡江？」红章 */
export function drawXiangyuHookTheater(
  ctx: CanvasRenderingContext2D,
  images: XiangyuImageBank,
  opts: { w: number; sec: number; tLocal: number; shockProgress: number },
): void {
  const { w, sec, tLocal, shockProgress } = opts;
  const shock = smoothstep(0, 1, clamp01(shockProgress));
  const dropP = easeOutCubic(clamp01(tLocal / 0.25));
  const bounce = dropP < 1 ? 0 : Math.abs(Math.sin((tLocal - 0.25) * 16)) * Math.exp(-(tLocal - 0.25) * 8) * 28;
  const cubeY = lerp(120, 485, dropP) - bounce;

  ctx.save();
  drawClassicalPortraitMedallion(ctx, images.xiangyuPortrait, {
    x: 80,
    y: 265,
    w: 400,
    h: 645,
    progress: clamp01(tLocal * 1.6),
    nameTitle: '项羽 · 西楚霸王',
    eraOrRole: '清《晚笑堂竹庄画传》',
    accentColor: '#E6C378',
    isLight: false,
    focusYBias: 0.28,
  });

  drawProjected3DCube(ctx, {
    cx: 745,
    cy: cubeY,
    size: 185,
    rotX: 0.36 + sec * 0.28,
    rotY: -0.45 + sec * 0.65,
    wireframeMix: smoothstep(0.35, 0.72, tLocal) * 0.32,
    faceLabels: ['西楚', '霸王', '202BC', '乌江', '江东', '一战'],
    baseColor: [212, 182, 126],
    wireColor: '#F5D78E',
    groundShadowY: 635,
  });

  if (tLocal >= 0.2 && tLocal <= 0.65) {
    drawCinematicSparks(ctx, 745, 625, (tLocal - 0.2) * 3.0, 202, 28, '#F5D78E');
  }

  drawWaxSealStamp(ctx, {
    x: 745,
    y: 785,
    label: '渡江？',
    dt: Math.max(0, sec - 0.32),
    size: 112,
    angleRad: -0.1,
    color: '#B91C1C',
  });

  const cardA = smoothstep(0.02, 0.14, tLocal);
  ctx.save();
  ctx.globalAlpha *= cardA;
  ctx.fillStyle = 'rgba(28, 18, 16, 0.86)';
  ctx.strokeStyle = shock > 0.3 ? 'rgba(245, 215, 142, 0.78)' : 'rgba(220, 38, 38, 0.45)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(78, 975, w - 185, 360, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '公元前 202 年 · 乌江亭长檥船待渡', 515, 1045, {
    size: 38,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });

  const wavePts: [number, number][] = [];
  for (let i = 0; i <= 24; i += 1) {
    const u = i / 24;
    const wx = lerp(128, 895, u);
    const wy =
      1155 -
      (u > 0.42 ? Math.sin((u - 0.42) * 20) * 18 * shock + smoothstep(0.42, 0.9, u) * 34 * shock : 0);
    wavePts.push([wx, wy]);
  }
  drawProgressivePolyline(ctx, wavePts, smoothstep(0.08, 0.72, tLocal), {
    color: shock > 0.3 ? '#F5D78E' : '#EF4444',
    width: 4.5,
    glowColor: 'rgba(245, 215, 142, 0.55)',
    glowBlur: 12,
  });

  drawEditorialText(
    ctx,
    shock > 0.2 ? '杀回中原逆转国运，还是终难敌大汉？' : '仅凭二十八骑突围乌江，只差迈步登船的一念',
    515,
    1265,
    {
      size: 31,
      isLight: false,
      color: shock > 0.2 ? '#FEF3C7' : '#CBD5E1',
      weight: 800,
    },
  );
  ctx.restore();
  ctx.restore();
}

/** 2. 装置 2（3.2s 后置片名卡）：金火微粒聚成长江波涛弧线 + 烫金衬线大字《重渡江东》 */
export function drawXiangyuTitleCard(
  ctx: CanvasRenderingContext2D,
  opts: { w: number; h: number; progress: number },
): void {
  const { w, h, progress } = opts;
  const cx = w * 0.5;
  const cy = h * 0.44;
  const p = clamp01(progress);
  const fadeOut = 1 - smoothstep(0.84, 1.0, p);

  const rand = seededRandV8(202);
  const starts: [number, number][] = [];
  const targets: [number, number][] = [];
  for (let i = 0; i < 160; i += 1) {
    starts.push([cx + (rand() - 0.5) * 900, cy + (rand() - 0.5) * 860]);
    const u = i / 159;
    const tx = lerp(170, w - 170, u);
    const wave = Math.sin(u * Math.PI * 3) * 34 + Math.exp(-Math.pow((u - 0.5) / 0.18, 2)) * 52;
    targets.push([tx, cy + 168 - wave + (rand() - 0.5) * 10]);
  }

  ctx.save();
  ctx.globalAlpha *= fadeOut;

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
    seed: 202,
  });

  const wavePts: [number, number][] = [];
  for (let i = 0; i <= 42; i += 1) {
    const u = i / 42;
    const rx = lerp(170, w - 170, u);
    const rh = Math.sin(u * Math.PI * 3) * 32 + Math.exp(-Math.pow((u - 0.5) / 0.18, 2)) * 50;
    wavePts.push([rx, cy + 168 - rh]);
  }
  drawProgressivePolyline(ctx, wavePts, smoothstep(0.24, 0.72, p), {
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
    drawEditorialText(ctx, '乌江亭长待渡 · 公元前 202 年平行推演', cx, cy - 130, {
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
    ctx.fillText('重渡江东', cx, cy - 22);
    ctx.filter = 'none';

    drawEditorialText(ctx, '假如项羽垓下突围真上了那条船', cx, cy + 225, {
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

/** 3. 装置 3（c03–c05）：0202 BC 滚轮 + 垓下→阴陵→东城→乌江真地理突围沙盘 + 战损阶梯 */
export function drawGaixiaBreakoutTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; sec: number; progress: number },
): void {
  const { cx, sec, progress } = opts;
  const p = clamp01(progress);

  drawOdometerRoll(ctx, {
    x: 80,
    y: 268,
    fromText: '0206',
    toText: '0202',
    progress: smoothstep(0.02, 0.35, p),
    subLabel: '公元前 202 年冬 · 四面楚歌垓下决战',
    fontSize: 56,
    color: '#F5D78E',
    subColor: '#CBD5E1',
    ruleColor: 'rgba(230, 195, 120, 0.4)',
  });

  drawEditorialText(ctx, '汉军 30万 VS 楚军 10万', 735, 315, {
    size: 28,
    isLight: false,
    color: '#7DD3FC',
    weight: 900,
  });

  drawJiangdongWargameMap(ctx, {
    cx,
    cy: 730,
    scale: 2850,
    centerLon: 117.4,
    centerLat: 32.6,
    sec,
    isLightStage: false,
    mode: 'gaixia_breakout',
    phaseProgress: smoothstep(0.04, 0.85, p),
    clipBox: { x: 80, y: 425, w: 865, h: 615, radius: 18, drawFrame: true },
  });

  // 底部 3 级突围战损条（y: 1085..1375）
  const stripA = smoothstep(0.12, 0.45, p);
  ctx.save();
  ctx.globalAlpha *= stripA;
  const steps = [
    { label: '垓下大营', val: '十万缺粮', col: '#93C5FD' },
    { label: '夜溃南出', val: '八百壮骑', col: '#F5D78E' },
    { label: '东城快战', val: '仅剩28骑', col: '#FCA5A5' },
  ];
  steps.forEach((st, idx) => {
    const sx = 82 + idx * 295;
    ctx.fillStyle = 'rgba(24, 16, 15, 0.86)';
    ctx.strokeStyle = st.col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(sx, 1090, 274, 185, 16);
    ctx.fill();
    ctx.stroke();
    drawEditorialText(ctx, st.label, sx + 137, 1146, { size: 28, isLight: false, color: '#CBD5E1' });
    drawEditorialText(ctx, st.val, sx + 137, 1218, { size: 38, isLight: false, color: st.col, serif: true, weight: 900 });
  });
  drawEditorialText(ctx, '斩汉将、杀都尉、独自杀穿灌婴五千铁骑封锁直抵乌江！', cx, 1338, {
    size: 28,
    isLight: false,
    color: '#F5D78E',
    weight: 800,
    maxWidth: 850,
  });
  ctx.restore();
}

/** 4. 装置 4（c06–c07）：东汉战车画像石实拍 + 《史记·项羽本纪》竹简原典 */
export function drawShijiScrollTheater(
  ctx: CanvasRenderingContext2D,
  images: XiangyuImageBank,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  drawEditorialPhotoPlate(ctx, images.hanBattleRelief, {
    x: 84,
    y: 265,
    w: 860,
    h: 505,
    progress: p,
    creditText: '东京国立博物馆藏 · 东汉车马战阵画像石',
    captionText: '“乌江亭长檥船待：今独臣有船，汉军至无以渡”',
    isLight: true,
    borderColor: '#9A6312',
  });

  drawBambooScrollCalligraphy(ctx, {
    cx,
    cy: 1098,
    w: 845,
    h: 470,
    openProgress: smoothstep(0.06, 0.72, p),
    sourceTitle: '司马迁《史记·项羽本纪》原文实录',
    quoteLines: [
      '江东虽小，地方千里，',
      '众数十万人，亦足王也。',
      '愿大王急渡。',
    ],
    highlightWord: '亦足王也',
    plainGloss: '白话：东南千里沃土加数十万丁口，完全够重立西楚王庭',
    sealLabel: '史记',
    isLight: true,
  });
}

/** 5. 装置 5（a2.startSec–c10）：改写乌江渡口（抹除自刎败笔 → 红舟过江姑苏会稽翻红） */
export function drawWujiangCrossTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; sec: number; progress: number },
): void {
  const { cx, sec, progress } = opts;
  const p = clamp01(progress);

  ctx.save();
  ctx.fillStyle = 'rgba(51, 65, 85, 0.55)';
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(78, 265, 410, 175, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '原历史线 · 遗憾谢幕', 283, 315, { size: 26, isLight: false, color: '#94A3B8' });
  drawEditorialText(ctx, '无颜见父老 → 自刎', 283, 380, { size: 30, isLight: false, color: '#CBD5E1', weight: 900 });
  const crossP = smoothstep(0.08, 0.36, p);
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
  drawEditorialText(ctx, '推演改写 · 忍辱东渡', 727, 315, { size: 26, isLight: false, color: '#F5D78E' });
  drawEditorialText(ctx, '收起傲气 → 登舟过江', 727, 380, { size: 32, isLight: false, color: '#FFF7DF', weight: 900 });
  ctx.restore();

  drawJiangdongWargameMap(ctx, {
    cx,
    cy: 845,
    scale: 2550,
    centerLon: 118.7,
    centerLat: 31.7,
    sec,
    isLightStage: false,
    mode: 'wujiang_cross',
    phaseProgress: p,
    clipBox: { x: 78, y: 472, w: 865, h: 745, radius: 18, drawFrame: true },
  });

  if (p > 0.35) {
    drawWaxSealStamp(ctx, {
      x: 245,
      y: 720,
      label: '天堑',
      dt: (p - 0.35) * 1.8,
      size: 98,
      angleRad: -0.15,
      color: '#B91C1C',
    });
  }

  ctx.save();
  ctx.globalAlpha *= smoothstep(0.15, 0.45, p);
  ctx.fillStyle = 'rgba(24, 16, 15, 0.86)';
  ctx.strokeStyle = 'rgba(245, 215, 142, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(78, 1255, 860, 125, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '乌江亭长独控渡船，灌婴五千铁骑只能困死北岸干瞪眼！', 508, 1317, {
    size: 28,
    isLight: false,
    color: '#FEF3C7',
    maxWidth: 810,
  });
  ctx.restore();
}

/** 6. 装置 6（c10–c12）：长江天堑实拍全铺 + 汉军步骑陆战 VS 水师空白金属切分盘 */
export function drawYangtzeBarrierTheater(
  ctx: CanvasRenderingContext2D,
  images: XiangyuImageBank,
  opts: { progress: number },
): void {
  const p = clamp01(opts.progress);

  drawEditorialPhotoPlate(ctx, images.yangtzeRiver, {
    x: 84,
    y: 265,
    w: 860,
    h: 515,
    progress: p,
    creditText: '大江烟波天堑实拍 · 宽阔水面天然绝险',
    captionText: '关中中原步骑强悍，却恰恰缺乏跨江作战的大型水师',
    isLight: true,
    borderColor: '#0F766E',
  });

  drawSplitCoinPie(ctx, {
    cx: 252,
    cy: 1085,
    radius: 126,
    leftRatio: 0.82,
    splitProgress: smoothstep(0.1, 0.62, p),
    leftLabel: '陆军',
    rightLabel: '水缺',
    leftColor: '#D9A043',
    rightColor: XIANGYU_PALETTE.jiangdongJade,
  });

  ctx.save();
  ctx.globalAlpha *= smoothstep(0.14, 0.46, p);
  ctx.fillStyle = 'rgba(236, 244, 241, 0.9)';
  ctx.strokeStyle = 'rgba(15, 118, 110, 0.52)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(512, 915, 432, 355, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '水战盲区决定南北对峙', 728, 982, {
    size: 31,
    isLight: true,
    color: '#0F766E',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '刘邦铁骑止于北岸，难越天险', 728, 1062, {
    size: 27,
    isLight: true,
    color: '#172330',
    maxWidth: 390,
  });
  drawEditorialText(ctx, '正如后世赤壁东吴、东晋南渡', 728, 1138, {
    size: 27,
    isLight: true,
    color: '#9A6312',
    weight: 900,
    maxWidth: 390,
  });
  drawEditorialText(ctx, '划江而治格局将提前四百年！', 728, 1214, {
    size: 27,
    isLight: true,
    color: '#B91C1C',
    weight: 900,
    maxWidth: 390,
  });
  ctx.restore();
}

/** 7. 装置 7（c12–c14）：动态国力杠杆天平（中原四年焦土 VS 会稽江东鱼盐农桑完整） */
export function drawJiangdongBalanceTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  drawOdometerRoll(ctx, {
    x: 82,
    y: 278,
    fromText: '04',
    toText: '01',
    progress: smoothstep(0.05, 0.55, p),
    subLabel: '历经 4 年焦土拉锯（中原） VS 完整保存战力（江东）',
    fontSize: 60,
    color: XIANGYU_PALETTE.chuCrimson,
    subColor: '#2F445C',
    ruleColor: 'rgba(154, 99, 18, 0.35)',
  });

  // 天平从看似绝望慢慢摆正到“划江暂且均势”
  const tilt = lerp(-0.24, -0.02, smoothstep(0.12, 0.72, p));
  drawPowerBalanceScale(ctx, {
    cx,
    cy: 645,
    w: 790,
    tiltAngle: tilt,
    leftTitle: '江东 · 会稽根基',
    leftMetric: '鱼盐完整',
    leftSub: '方圆千里未遭战火焚掠',
    leftColor: XIANGYU_PALETTE.jiangdongJade,
    rightTitle: '中原 · 战后汉地',
    rightMetric: '赤地千里',
    rightSub: '白骨露于野，百姓困乏',
    rightColor: XIANGYU_PALETTE.hanIndigo,
    isLight: true,
  });

  const stripA = smoothstep(0.08, 0.35, p);
  ctx.save();
  ctx.globalAlpha *= stripA;
  ctx.fillStyle = 'rgba(30, 58, 138, 0.08)';
  ctx.strokeStyle = 'rgba(30, 58, 138, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(82, 1055, 860, 125, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '汉军虽名义一统中原，实则连年疲弊、国库粮饷急待休养', 512, 1117, {
    size: 29,
    isLight: true,
    color: '#1E3A8A',
    weight: 800,
    maxWidth: 810,
  });

  ctx.fillStyle = 'rgba(15, 118, 110, 0.1)';
  ctx.strokeStyle = 'rgba(15, 118, 110, 0.48)';
  ctx.beginPath();
  ctx.roundRect(82, 1205, 860, 125, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '反观江南依托富饶鱼盐农桑，足以支撑西楚迅速喘息重整', 512, 1267, {
    size: 29,
    isLight: true,
    color: '#065F46',
    weight: 900,
    maxWidth: 810,
  });
  ctx.restore();
}

/** 8. 装置 8（c14–a2.endSec）：楚汉故垒遗迹实拍 + 120 粒吴中散点凝聚为楚军战阵 */
export function drawRegroupArmyTheater(
  ctx: CanvasRenderingContext2D,
  images: XiangyuImageBank,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  drawEditorialPhotoPlate(ctx, images.chuFortress, {
    x: 84,
    y: 265,
    w: 860,
    h: 475,
    progress: p,
    creditText: '楚汉广武鸿沟遗迹 · 「汉霸二王城」古碑',
    captionText: '八千子弟虽折，项氏宗族与吴越旧部在江东号召犹在',
    isLight: true,
    borderColor: '#B91C1C',
  });

  drawEditorialText(ctx, '吴中残勇与各郡子弟重新向霸王旗下集结成阵', cx, 800, {
    size: 29,
    isLight: true,
    color: '#9A6312',
    weight: 900,
  });

  const rand = seededRandV8(8000);
  const starts: [number, number][] = [];
  const targets: [number, number][] = [];
  const cols = 15;
  const rows = 7;
  for (let i = 0; i < cols * rows; i += 1) {
    starts.push([cx + (rand() - 0.5) * 760, 990 + (rand() - 0.5) * 300]);
    const r = Math.floor(i / cols);
    const c = i % cols;
    targets.push([cx - 336 + c * 48, 858 + r * 43]);
  }

  drawParticleMorphFormation(ctx, {
    startPoints: starts,
    targetPoints: targets,
    progress: smoothstep(0.06, 0.62, p),
    colors: ['#B91C1C', '#9A6312', '#172330'],
    radius: 5.5,
    seed: 8000,
  });

  if (p > 0.35) {
    drawWaxSealStamp(ctx, {
      x: 842,
      y: 1200,
      label: '再起',
      dt: (p - 0.35) * 2.0,
      size: 88,
      angleRad: -0.12,
      color: '#B91C1C',
    });
  }

  drawEditorialText(ctx, '不出一年，江南便会再次立起数万“项家楚军”！', cx - 22, 1300, {
    size: 33,
    isLight: true,
    color: '#B91C1C',
    serif: true,
    weight: 900,
    maxWidth: 780,
  });
}

/** 9. 装置 9（a3.startSec–c18）：刘邦 VS 韩信传世古画对峙 +「兔未死」红章 */
export function drawLiuBangVsHanXinTheater(
  ctx: CanvasRenderingContext2D,
  images: XiangyuImageBank,
  opts: { w: number; progress: number },
): void {
  const { w, progress } = opts;
  const p = clamp01(progress);

  drawEditorialText(ctx, '霸王若在江南喘过气来，大汉朝堂谁最寝食难安？', 515, 275, {
    size: 33,
    isLight: false,
    color: '#93C5FD',
    serif: true,
    weight: 900,
  });

  drawClassicalPortraitMedallion(ctx, images.liubangPortrait, {
    x: 68,
    y: 335,
    w: 405,
    h: 590,
    progress: p,
    nameTitle: '汉高祖 · 刘邦',
    eraOrRole: '传世《汉高祖像》古画',
    accentColor: '#60A5FA',
    isLight: false,
    focusYBias: 0.14,
  });

  drawClassicalPortraitMedallion(ctx, images.hanxinPortrait, {
    x: 548,
    y: 335,
    w: 405,
    h: 590,
    progress: smoothstep(0.08, 0.85, p),
    nameTitle: '兵仙 · 韩信',
    eraOrRole: '明人绘《韩信像轴》',
    accentColor: '#F5D78E',
    isLight: false,
    focusYBias: 0.14,
  });

  ctx.save();
  ctx.fillStyle = '#B91C1C';
  ctx.strokeStyle = '#F5D78E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(510, 625, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '衡', 510, 627, { size: 36, isLight: false, color: '#FFF8DF', serif: true, weight: 900 });
  ctx.restore();

  if (p > 0.32) {
    drawWaxSealStamp(ctx, {
      x: 750,
      y: 785,
      label: '兔未死',
      dt: (p - 0.32) * 2.1,
      size: 100,
      angleRad: 0.14,
      color: '#B91C1C',
    });
  }

  ctx.save();
  ctx.globalAlpha *= smoothstep(0.14, 0.55, p);
  ctx.fillStyle = 'rgba(13, 23, 38, 0.88)';
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(72, 990, w - 190, 355, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '原史线定律：“狡兔死，良狗烹；高鸟尽，良弓藏”', 515, 1065, {
    size: 30,
    isLight: false,
    color: '#CBD5E1',
    maxWidth: 830,
  });
  drawEditorialText(ctx, '但只要项羽活在江东，刘邦就绝对不敢对韩信下死手！', 515, 1145, {
    size: 30,
    isLight: false,
    color: '#F5D78E',
    weight: 900,
    maxWidth: 830,
  });
  drawEditorialText(ctx, '失去“先杀霸王再清功臣”窗口，汉初君臣猜忌瞬间引爆！', 515, 1235, {
    size: 31,
    isLight: false,
    color: '#7DD3FC',
    weight: 900,
    maxWidth: 830,
  });
  ctx.restore();
}

/** 10. 装置 10（c18–c20）：汉初异姓王多米诺 4 层 16 枝因果树 */
export function drawVassalKingsTreeTheater(
  ctx: CanvasRenderingContext2D,
  opts: { progress: number },
): void {
  const p = clamp01(opts.progress);

  drawEditorialText(ctx, '猛虎卧南，汉初异姓王格局瞬间大洗牌', 515, 280, {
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

  const nodes = [
    { y: 440, tag: '第一环 · 猛虎蹲江东', desc: '刘邦须留猛将镇慑江南', col: '#93C5FD' },
    { y: 635, tag: '第二环 · 削藩受阻', desc: '韩信彭越握重兵暂不能杀', col: '#F5D78E' },
    { y: 830, tag: '第三环 · 各自观望', desc: '英布等楚系故将心生二心', col: '#FDBA74' },
    { y: 1025, tag: '终局红线 · 叛乱联动', desc: '大汉刚建便面临二次撕裂', col: '#F87171' },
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
  drawEditorialText(ctx, '倘若刘邦流露一丝杀意，淮阴与九江极可能当场倒戈！', 515, 1275, {
    size: 31,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
    maxWidth: 860,
  });
  ctx.restore();
}

/** 11. 装置 11（c20–c22）：淮河韩信 + 英布 + 江东项羽南北夹击兵棋沙盘 */
export function drawPincerStrategyTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; sec: number; progress: number },
): void {
  const { cx, sec, progress } = opts;
  const p = clamp01(progress);

  drawJiangdongWargameMap(ctx, {
    cx,
    cy: 600,
    scale: 3150,
    centerLon: 118.0,
    centerLat: 32.5,
    sec,
    isLightStage: false,
    mode: 'pincer_threat',
    phaseProgress: p,
    clipBox: { x: 80, y: 268, w: 865, h: 660, radius: 18, drawFrame: true },
  });

  // 下方南北联动对比双卡（y: 970..1355）
  ctx.save();
  ctx.globalAlpha *= smoothstep(0.12, 0.45, p);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
  ctx.strokeStyle = '#F5D78E';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(80, 975, 415, 365, 18);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '韩信谋略 · 下邳据淮', 287, 1045, { size: 30, isLight: false, color: '#F5D78E', serif: true });
  drawEditorialText(ctx, '昔曾暗中犹豫“三分天下”', 287, 1125, { size: 26, isLight: false, color: '#E2E8F0', maxWidth: 375 });
  drawEditorialText(ctx, '若与英布夹淮水反汉，直截归路', 287, 1205, { size: 26, isLight: false, color: '#FCA5A5', maxWidth: 375 });

  ctx.fillStyle = 'rgba(185, 28, 28, 0.2)';
  ctx.strokeStyle = '#EF4444';
  ctx.beginPath();
  ctx.roundRect(530, 975, 415, 365, 18);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '项羽武勇 · 渡江北上', 737, 1045, { size: 30, isLight: false, color: '#FCA5A5', serif: true });
  drawEditorialText(ctx, '重掌吴楚锋锐趁乱北叩中原', 737, 1125, { size: 26, isLight: false, color: '#E2E8F0', maxWidth: 375 });
  drawEditorialText(ctx, '刚建国的大汉将立遭腹背裂解', 737, 1205, { size: 26, isLight: false, color: '#F5D78E', maxWidth: 375 });
  ctx.restore();
}

/** 12. 装置 12（c22–a3.endSec）：唐·杜牧《题乌江亭》VS 宋·王安石《叠题乌江亭》双竹简锋芒对辩 */
export function drawPoetsDebateTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  // 上竹简：杜牧《题乌江亭》
  drawBambooScrollCalligraphy(ctx, {
    cx,
    cy: 485,
    w: 845,
    h: 410,
    openProgress: smoothstep(0.02, 0.5, p),
    sourceTitle: '唐 · 杜牧《题乌江亭》正方观点',
    quoteLines: ['胜败兵家事不期，包羞忍耻是男儿。', '江东子弟多才俊，卷土重来未可知。'],
    highlightWord: '卷土重来未可知',
    plainGloss: '白话：军事上仍有逆风翻盘、东山再起的可能',
    sealLabel: '杜牧',
    isLight: true,
  });

  // 中央交锋 VS 标记（位于 y: 745，完全在上下两简 706..785? Wait: 485+205+16=706, 1085-205-16=864 -> midpoint 785!）
  ctx.save();
  ctx.globalAlpha *= smoothstep(0.18, 0.48, p);
  ctx.fillStyle = '#B91C1C';
  ctx.strokeStyle = '#9A6312';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cx - 175, 756, 350, 56, 28);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '千年文豪历史大辩论', cx, 784, {
    size: 28,
    isLight: false,
    color: '#FFF8DF',
    serif: true,
    weight: 900,
  });
  ctx.restore();

  // 下竹简：王安石《叠题乌江亭》
  drawBambooScrollCalligraphy(ctx, {
    cx,
    cy: 1085,
    w: 845,
    h: 410,
    openProgress: smoothstep(0.24, 0.72, p),
    sourceTitle: '宋 · 王安石《叠题乌江亭》冷峻反问',
    quoteLines: ['百战疲劳壮士哀，中原一败势难回。', '江东子弟今虽在，肯与君王卷土来？'],
    highlightWord: '肯与君王卷土来',
    plainGloss: '白话：打得太惨痛了，江东父老还愿陪你卖命吗？',
    sealLabel: '安石',
    isLight: true,
  });
}

/** 13. 装置 13（a4.startSec–c27）：前202–前180年双轨平行历史分叉时间轴（残酷真相：偏安十年却难一统） */
export function drawChuHanForkTheater(
  ctx: CanvasRenderingContext2D,
  opts: { progress: number },
): void {
  const p = clamp01(opts.progress);

  drawEditorialText(ctx, '把推演拉长二十年 · 真实而残酷的结局', 515, 290, {
    size: 38,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '前 202 年过江那一脚，究竟能走多远？', 515, 348, {
    size: 28,
    isLight: false,
    color: '#CBD5E1',
  });

  drawParallelTimelineFork(ctx, {
    x: 72,
    cy: 785,
    w: 880,
    progress: smoothstep(0, 0.72, p),
    startYearLabel: '前202',
    upperTrackLabel: '推演新史 · 南楚过江线',
    lowerTrackLabel: '原历史线 · 大汉一统线',
    upperNodes: [
      { year: '前200', title: '划江对峙' },
      { year: '前196', title: '诸侯拉锯' },
      { year: '前191', title: '偏安十年' },
      { year: '前184', title: '势衰难进' },
    ],
    lowerNodes: [
      { year: '前202', title: '乌江自刎' },
      { year: '前202', title: '大汉建立' },
      { year: '前196', title: '平定诸侯' },
      { year: '前180', title: '文景前夜' },
    ],
    sealLabel: '难翻盘',
  });

  ctx.save();
  ctx.globalAlpha *= smoothstep(0.28, 0.72, p);
  ctx.fillStyle = 'rgba(28, 18, 16, 0.86)';
  ctx.strokeStyle = 'rgba(245, 215, 142, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(78, 1215, 860, 152, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '过江能保命十年，逼刘邦承认“楚河汉界”割据事实', 508, 1265, {
    size: 28,
    isLight: false,
    color: '#F5D78E',
    weight: 900,
  });
  drawEditorialText(ctx, '但想重演刘邦逆风翻盘一统中原，胜算微乎其微！', 508, 1322, {
    size: 29,
    isLight: false,
    color: '#FCA5A5',
    weight: 900,
  });
  ctx.restore();
}

/** 14. 装置 14（c27–a4.endSec）：双重历史死穴对比卡 + 北方 80% VS 江南 20% 金属底盘切分盘 */
export function drawFatalFlawsTheater(
  ctx: CanvasRenderingContext2D,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  // 上排双死穴对比卡（y: 268..595）
  ctx.save();
  ctx.fillStyle = 'rgba(185, 28, 28, 0.08)';
  ctx.strokeStyle = 'rgba(185, 28, 28, 0.46)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(72, 270, 425, 315, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '死穴一 · 经济体量悬殊', 284, 326, { size: 30, isLight: true, color: '#B91C1C', serif: true });
  drawEditorialText(ctx, '汉初江南尚属开发早期', 284, 400, { size: 27, isLight: true, color: '#172330', maxWidth: 385 });
  drawEditorialText(ctx, '江东人口还不足天下两成', 284, 466, { size: 27, isLight: true, color: '#7F1D1D', weight: 900, maxWidth: 385 });
  drawEditorialText(ctx, '久耗之下难敌关中与中原', 284, 530, { size: 26, isLight: true, color: '#475569', maxWidth: 385 });

  ctx.fillStyle = 'rgba(30, 58, 138, 0.08)';
  ctx.strokeStyle = 'rgba(30, 58, 138, 0.46)';
  ctx.beginPath();
  ctx.roundRect(528, 270, 425, 315, 16);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '死穴二 · 人心与制度代差', 740, 326, { size: 30, isLight: true, color: '#1E3A8A', serif: true });
  drawEditorialText(ctx, '新安坑卒、焚咸阳尽失民望', 740, 400, { size: 27, isLight: true, color: '#172330', maxWidth: 385 });
  drawEditorialText(ctx, '仍行旧贵族分封导致内耗', 740, 466, { size: 27, isLight: true, color: '#1E3A8A', weight: 900, maxWidth: 385 });
  drawEditorialText(ctx, '反观刘邦郡县制越打越强', 740, 530, { size: 26, isLight: true, color: '#475569', maxWidth: 385 });
  ctx.restore();

  // 下部：北方 80% vs 江南 20% 金属切分盘
  drawSplitCoinPie(ctx, {
    cx: 254,
    cy: 955,
    radius: 128,
    leftRatio: 0.8,
    splitProgress: smoothstep(0.12, 0.65, p),
    leftLabel: '北方8成',
    rightLabel: '2成',
    leftColor: '#D9A043',
    rightColor: XIANGYU_PALETTE.chuCrimson,
  });

  ctx.save();
  ctx.globalAlpha *= smoothstep(0.18, 0.55, p);
  ctx.fillStyle = 'rgba(255, 250, 238, 0.9)';
  ctx.strokeStyle = 'rgba(154, 99, 18, 0.5)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(512, 785, 432, 345, 18);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, '时代车轮滚滚向前', 728, 855, { size: 32, isLight: true, color: '#9A6312', serif: true });
  drawEditorialText(ctx, '关中沃野与成熟文官官僚', 728, 938, { size: 27, isLight: true, color: '#172330', maxWidth: 390 });
  drawEditorialText(ctx, '已压过个人勇武与家族私兵', 728, 1012, { size: 27, isLight: true, color: '#1E3A8A', weight: 900, maxWidth: 390 });
  drawEditorialText(ctx, '西楚无法阻挡汉帝国一统', 728, 1085, { size: 27, isLight: true, color: '#B91C1C', weight: 900, maxWidth: 390 });
  ctx.restore();

  drawEditorialText(ctx, '大一统取代分封旧梦，才是两千年前最底层的历史逻辑', cx, 1285, {
    size: 31,
    isLight: true,
    color: '#172330',
    serif: true,
    weight: 900,
    maxWidth: 860,
  });
}

/** 15. 装置 15（a5.startSec–c35）：霸王古画与江景并置 + 李清照《夏日绝句》竹简千古升华 */
export function drawLiQingzhaoPoemTheater(
  ctx: CanvasRenderingContext2D,
  images: XiangyuImageBank,
  opts: { cx: number; progress: number },
): void {
  const { cx, progress } = opts;
  const p = clamp01(progress);

  drawClassicalPortraitMedallion(ctx, images.xiangyuPortrait, {
    x: 82,
    y: 265,
    w: 350,
    h: 510,
    progress: p,
    nameTitle: '西楚霸王 · 项羽',
    eraOrRole: '宁折不弯傲骨',
    accentColor: '#E6C378',
    isLight: false,
    focusYBias: 0.28,
  });

  drawEditorialPhotoPlate(ctx, images.yangtzeRiver, {
    x: 462,
    y: 265,
    w: 482,
    h: 510,
    progress: p,
    creditText: '浩渺大江 · 英雄终章',
    captionText: '宁死不做东南偏安之主',
    isLight: false,
    borderColor: '#E6C378',
  });

  drawBambooScrollCalligraphy(ctx, {
    cx,
    cy: 1095,
    w: 850,
    h: 440,
    openProgress: smoothstep(0.06, 0.72, p),
    sourceTitle: '宋 · 李清照《夏日绝句》千年绝响',
    quoteLines: ['生当作人杰，死亦为鬼雄。', '至今思项羽，不肯过江东。'],
    highlightWord: '不肯过江东',
    plainGloss: '正因没有苟活渡江，霸王才成为中华风骨的永恒图腾',
    sealLabel: '鬼雄',
    isLight: false,
  });
}

/** 16. 装置 16（c35–endSec）：开场 3D「西楚·霸王」兵符与楚汉棋子归位（首尾呼应）+ 灵魂提问 + 出处 */
export function drawXiangyuClosingTheater(
  ctx: CanvasRenderingContext2D,
  opts: { w: number; sec: number; citations: readonly string[]; progress: number },
): void {
  const { w, sec, citations, progress } = opts;
  const cx = 515;
  const p = smoothstep(0, 1, clamp01(progress));

  ctx.save();
  ctx.globalAlpha *= p;

  drawTacticalToken(ctx, {
    x: 245,
    y: 410,
    label: '楚',
    subTag: '不肯过江',
    faction: 'han',
    radius: 40,
    isLight: false,
  });
  drawTacticalToken(ctx, {
    x: 785,
    y: 410,
    label: '汉',
    subTag: '四百一统',
    faction: 'wei',
    radius: 40,
    isLight: false,
  });
  drawProjected3DCube(ctx, {
    cx,
    cy: 405,
    size: 152,
    rotX: 0.38 + sec * 0.24,
    rotY: sec * 0.58,
    wireframeMix: 0,
    faceLabels: ['西楚', '霸王', '202BC', '乌江', '鬼雄', '风骨'],
    baseColor: [222, 198, 146],
    wireColor: '#F5D78E',
    groundShadowY: 518,
  });

  drawEditorialText(ctx, '如果当年站在乌江渡口的人是你', cx, 598, {
    size: 44,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '你会选择忍辱登船卷土重来，还是傲骨长存？', cx, 666, {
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

  drawEditorialText(ctx, '本期史籍出处与历代诗论参考依据', cx, 782, {
    size: 28,
    isLight: false,
    color: '#7DD3FC',
    weight: 900,
  });

  citations.forEach((line, idx) => {
    const la = clamp01((p - idx * 0.08) / 0.3);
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

  drawEditorialText(ctx, 'VIBE 历史推演 · 评论区写下你的乌江选择', cx, 1272, {
    size: 32,
    isLight: false,
    color: '#34D399',
    weight: 900,
  });
  ctx.restore();
}
