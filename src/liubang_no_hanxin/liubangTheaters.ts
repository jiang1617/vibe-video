/**
 * 《假如刘邦没有遇到韩信》v10.0 全 16 套精工实测古舆 × 立体具象装置剧场库
 */
import type { LiubangImageBank } from './constants';
import { LB_CITATIONS } from './constants';
import { drawChuhanDemMap } from './geoChuhanMap';
import {
  clamp01,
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
  drawProjected3DCube,
  drawWaxSealStamp,
  easeOutCubic,
  lerp,
  seededRandV8,
  smoothstep,
} from './motionEngine';
import { drawEditorialText } from './stageTheme';

/** 1. 装置 1（0.12s – titleCard.startSec）：南薰殿《汉高祖像》+ 裂开 3D 青铜虎符重砸 +「无信？」红章 */
export function drawLiubangHookTheater(
  ctx: CanvasRenderingContext2D,
  images: LiubangImageBank,
  opts: { w: number; sec: number; tLocal: number; shockProgress: number },
): void {
  const { w, sec, tLocal, shockProgress } = opts;
  const shock = smoothstep(0, 1, clamp01(shockProgress));
  const dropP = easeOutCubic(clamp01(tLocal / 0.26));
  const bounce =
    dropP < 1 ? 0 : Math.abs(Math.sin((tLocal - 0.26) * 16)) * Math.exp(-(tLocal - 0.26) * 8) * 26;
  const cubeY = lerp(120, 485, dropP) - bounce;

  ctx.save();
  drawClassicalPortraitMedallion(ctx, images.liubangPortrait, {
    x: 68,
    y: 255,
    w: 400,
    h: 640,
    progress: clamp01(tLocal * 1.5),
    nameTitle: '刘邦 · 汉高祖',
    eraOrRole: '南薰殿传世御容',
    accentColor: '#F5D78E',
    isLight: false,
    focusYBias: 0.14,
  });

  // 裂开错位的 3D 青铜拜将虎符（亮赤金全实体金属着色，确保各角度都通透闪耀）
  const splitGap = smoothstep(0.32, 0.85, tLocal) * 26;
  drawProjected3DCube(ctx, {
    cx: 740 - splitGap,
    cy: cubeY - splitGap * 0.3,
    size: 162,
    rotX: 0.35 + sec * 0.26,
    rotY: -0.46 + sec * 0.58,
    wireframeMix: 0,
    faceLabels: ['大汉', '206BC', '拜将', '兵权', '关中', '缺席'],
    baseColor: [244, 212, 146],
    wireColor: '#F5D78E',
    groundShadowY: 635,
  });

  if (tLocal >= 0.2 && tLocal <= 0.65) {
    drawCinematicSparks(ctx, 740, 620, (tLocal - 0.2) * 3.0, 206, 28, '#F5D78E');
  }

  drawWaxSealStamp(ctx, {
    x: 745,
    y: 785,
    label: '无信？',
    dt: Math.max(0, sec - 0.32),
    size: 112,
    angleRad: -0.1,
    color: '#B91C1C',
  });

  // 底部历史推演切入牌
  const cardA = smoothstep(0.02, 0.14, tLocal);
  ctx.save();
  ctx.globalAlpha *= cardA;
  ctx.fillStyle = 'rgba(15, 23, 38, 0.88)';
  ctx.strokeStyle = shock > 0.3 ? 'rgba(245, 215, 142, 0.78)' : 'rgba(220, 38, 38, 0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(68, 965, w - 165, 365, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '公元前 206 年 · 汉中群龙无帅假设', 515, 1035, {
    size: 36,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });

  drawEditorialText(ctx, '若无「国士无双」韩信登台拜将', 515, 1120, {
    size: 40,
    isLight: false,
    color: '#FFF7ED',
    serif: true,
    weight: 900,
  });

  drawEditorialText(ctx, '靠萧何守粮、张良谋画，大汉能打赢彭城与齐楚吗？', 515, 1205, {
    size: 28,
    isLight: false,
    color: '#FCA5A5',
    weight: 700,
    maxWidth: w - 220,
  });

  const pulseW = lerp(160, w - 280, smoothstep(0.18, 0.9, tLocal));
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.roundRect(515 - pulseW * 0.5, 1268, pulseW, 8, 4);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** 2. 装置 2：后置 3.2s 粒子聚字片名卡《无信之汉》 */
export function drawTitleCardTheater(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  p: number,
): void {
  const progress = clamp01(p);
  const rand = seededRandV8(206);
  const startPts: [number, number][] = [];
  const targetPts: [number, number][] = [];
  const count = 210;

  for (let i = 0; i < count; i += 1) {
    const a = rand() * Math.PI * 2;
    const rr = 140 + rand() * 340;
    startPts.push([w * 0.5 + Math.cos(a) * rr, h * 0.44 + Math.sin(a) * rr]);

    // 聚成秦岭山脊剪影与中心竖立长戟
    if (i < 150) {
      const k = i / 150;
      const mx = lerp(130, 910, k);
      const ridge =
        Math.sin(k * Math.PI * 3.1) * 85 +
        Math.sin(k * Math.PI * 7.2) * 32 +
        Math.exp(-Math.pow((k - 0.5) * 4, 2)) * 95;
      targetPts.push([mx, 580 - ridge + (rand() - 0.5) * 20]);
    } else {
      const k = (i - 150) / 60;
      targetPts.push([518 + (rand() - 0.5) * 14, lerp(340, 620, k)]);
    }
  }

  drawParticleMorphFormation(ctx, {
    startPoints: startPts,
    targetPoints: targetPts,
    progress: smoothstep(0.02, 0.62, progress),
    colors: ['#F5D78E', '#DC2626', '#F59E0B', '#93C5FD'],
    radius: 3.1,
    seed: 206,
  });

  const textA = smoothstep(0.24, 0.62, progress) * (1 - smoothstep(0.88, 1.0, progress));
  ctx.save();
  ctx.globalAlpha = textA;
  drawEditorialText(ctx, '平行历史兵棋深度推演', 515, 742, {
    size: 32,
    isLight: false,
    color: '#F5D78E',
    weight: 800,
  });
  drawEditorialText(ctx, '无 信 之 汉', 515, 868, {
    size: 112,
    isLight: false,
    color: '#FFFBEB',
    serif: true,
    weight: 900,
  });
  drawEditorialText(ctx, '如果刘邦当年在汉中没遇到韩信', 515, 976, {
    size: 38,
    isLight: false,
    color: '#FCA5A5',
    serif: true,
    weight: 800,
  });
  drawEditorialText(ctx, '史料实证 · Terrarium DEM 实测地形沙盘', 515, 1044, {
    size: 26,
    isLight: false,
    color: '#94A3B8',
    weight: 700,
  });
  ctx.restore();

  if (progress > 0.35 && progress < 0.72) {
    drawCinematicSparks(ctx, 518, 430, (progress - 0.35) * 2.2 + sec * 0.01, 77, 16, '#F5D78E');
  }
}

/** 3. 装置 3：0206 BC 滚轮 + 实测 DEM 夜战特写沙盘（汉中孤地、烧绝栈道与三秦封锁） */
export function drawHanzhongTrapTheater(
  ctx: CanvasRenderingContext2D,
  images: LiubangImageBank,
  opts: { w: number; sec: number; p: number },
): void {
  const { w, sec, p } = opts;

  drawOdometerRoll(ctx, {
    x: 68,
    y: 256,
    fromText: '0207 BC',
    toText: '0206 BC',
    progress: smoothstep(0.02, 0.36, p),
    subLabel: '汉中困局 · 巴蜀门户锁死',
    fontSize: 56,
    color: '#F5D78E',
    subColor: '#CBD5E1',
  });

  drawChuhanDemMap(ctx, images, {
    box: { x: 64, y: 365, w: w - 156, h: 980 },
    sec,
    isLightStage: false,
    mode: 'hanzhong_trap',
    phaseProgress: p,
    zoom: 1.04,
    titleBadge: '前206年 · 秦岭巴蜀实测地形沙盘',
  });

  // 左下战略状态简明注脚胶囊
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 38, 0.92)';
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(68, 1372, w - 164, 102, 14);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '张良献策烧绝栈道以示无意东出，章邯等三秦拥兵死守北方关口', 520, 1424, {
    size: 25,
    isLight: false,
    color: '#FFF7ED',
    weight: 700,
    maxWidth: w - 210,
  });
  ctx.restore();
}

/** 4. 装置 4：元青花《萧何追韩信图》梅瓶 + 《史记·淮阴侯列传》竹简（国士无双） */
export function drawXiaoheChaseScrollTheater(
  ctx: CanvasRenderingContext2D,
  images: LiubangImageBank,
  opts: { w: number; p: number },
): void {
  const { w, p } = opts;

  drawEditorialPhotoPlate(ctx, images.xiaoheMeiping, {
    x: 64,
    y: 248,
    w: w - 156,
    h: 550,
    progress: smoothstep(0.04, 0.34, p),
    creditText: '南京市博物馆镇馆国宝',
    captionText: '元青花《萧何月下追韩信图》梅瓶',
    isLight: true,
    borderColor: '#0369A1',
  });

  drawBambooScrollCalligraphy(ctx, {
    cx: 515,
    cy: 1125,
    w: w - 172,
    h: 540,
    openProgress: smoothstep(0.16, 0.85, p),
    sourceTitle: '《史记·淮阴侯列传》· 正史原本',
    quoteLines: ['诸将易得耳。', '至如信者，国士无双。', '必欲争天下，非信无所与计事者。'],
    highlightWord: '国士无双',
    plainGloss: '白话译：普通猛将好找，能独当一面的兵仙只有他一个！',
    sealLabel: '国士',
    isLight: true,
  });
}

/** 5. 装置 5：古舆青绿 DEM（陈仓奇袭与还定三秦——抹除韩信照样拿下关中） */
export function drawChencangReverseTheater(
  ctx: CanvasRenderingContext2D,
  images: LiubangImageBank,
  opts: { w: number; sec: number; p: number },
): void {
  const { w, sec, p } = opts;

  drawChuhanDemMap(ctx, images, {
    box: { x: 64, y: 245, w: w - 156, h: 900 },
    sec,
    isLightStage: true,
    mode: 'chencang_breakout',
    phaseProgress: p,
    zoom: 1.04,
    titleBadge: '前206年冬 · 还定三秦故道沙盘',
  });

  // 下方正史反直觉论据条
  const cardA = smoothstep(0.15, 0.45, p);
  ctx.save();
  ctx.globalAlpha *= cardA;
  ctx.fillStyle = 'rgba(255, 250, 238, 0.96)';
  ctx.strokeStyle = '#B91C1C';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(68, 1175, w - 164, 295, 16);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '反直觉推演结论 · 无韩信仍能出关定三秦', 102, 1228, {
    size: 31,
    isLight: true,
    color: '#991B1B',
    serif: true,
    weight: 900,
    align: 'left',
  });

  drawEditorialText(ctx, '1. 冲阵主力：曹参、周勃、樊哙破陈仓战章邯', 102, 1296, {
    size: 25,
    isLight: true,
    color: '#172330',
    weight: 800,
    align: 'left',
    maxWidth: 660,
  });
  drawEditorialText(ctx, '2. 民心筹谋：秦民怨三秦久矣，张良运筹足以破局', 102, 1356, {
    size: 25,
    isLight: true,
    color: '#172330',
    weight: 800,
    align: 'left',
    maxWidth: 660,
  });

  drawWaxSealStamp(ctx, {
    x: 885,
    y: 1320,
    label: '出关成',
    dt: p > 0.45 ? (p - 0.45) * 2.4 : -1,
    size: 92,
    angleRad: -0.1,
    color: '#B91C1C',
  });
  ctx.restore();
}

/** 6. 装置 6：夜战全盘 DEM（前205年彭城五十六万惨败 + 东汉画像石对照） */
export function drawPengchengRoutTheater(
  ctx: CanvasRenderingContext2D,
  images: LiubangImageBank,
  opts: { w: number; sec: number; p: number },
): void {
  const { w, sec, p } = opts;

  drawChuhanDemMap(ctx, images, {
    box: { x: 64, y: 240, w: w - 156, h: 825 },
    sec,
    isLightStage: false,
    mode: 'pengcheng_rout',
    phaseProgress: p,
    zoom: 1.03,
    titleBadge: '前205年 · 彭城东征惨败兵棋',
  });

  // 下方左侧东汉车骑画像石实拍 + 右侧兵力悬殊战报对照
  drawEditorialPhotoPlate(ctx, images.hanBattleRelief, {
    x: 68,
    y: 1094,
    w: 420,
    h: 375,
    progress: smoothstep(0.18, 0.52, p),
    creditText: '东汉石刻馆藏',
    captionText: '两汉车骑激战画像石',
    isLight: false,
    borderColor: '#F59E0B',
  });

  const statA = smoothstep(0.28, 0.58, p);
  ctx.save();
  ctx.globalAlpha *= statA;
  ctx.fillStyle = 'rgba(20, 12, 14, 0.92)';
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.58)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(514, 1094, w - 604, 375, 16);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '彭城一战 · 暴露无帅真相', 725, 1146, {
    size: 30,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });

  drawEditorialText(ctx, '汉联军：56 万人', 725, 1218, {
    size: 32,
    isLight: false,
    color: '#FCA5A5',
    weight: 900,
  });
  drawEditorialText(ctx, '项羽精骑：3 万人', 725, 1272, {
    size: 32,
    isLight: false,
    color: '#FBBF24',
    weight: 900,
  });
  drawEditorialText(ctx, '刘邦擅聚人却不擅大兵团会战，', 725, 1345, {
    size: 24,
    isLight: false,
    color: '#E2E8F0',
    weight: 700,
  });
  drawEditorialText(ctx, '离开韩信立刻被打回荥阳防线！', 725, 1388, {
    size: 24,
    isLight: false,
    color: '#FCA5A5',
    weight: 800,
  });
  ctx.restore();
}

/** 7. 装置 7：六维兵法青铜罗盘对比图（尖刀猛将群 VS 兵仙韩信天堑） */
export function drawHeroCompassTheater(
  ctx: CanvasRenderingContext2D,
  opts: { w: number; p: number },
): void {
  const { w, p } = opts;

  ctx.save();
  ctx.fillStyle = 'rgba(20, 14, 16, 0.88)';
  ctx.strokeStyle = 'rgba(245, 215, 142, 0.36)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(64, 245, w - 156, 1225, 20);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '刘邦帐下名将六维战力星盘', 515, 312, {
    size: 40,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });

  drawHeroAbilityCompass(ctx, {
    cx: 515,
    cy: 750,
    radius: 265,
    progress: p,
    seriesA: { name: '曹参·灌婴等猛将群', color: '#38BDF8', fillRgba: 'rgba(56, 189, 248, 0.24)' },
    seriesB: { name: '缺失的兵仙 · 韩信', color: '#F59E0B', fillRgba: 'rgba(245, 158, 11, 0.16)' },
    axes: [
      { label: '万人冲阵', aVal: 0.92, bVal: 0.95 },
      { label: '跨战区大兵团', aVal: 0.34, bVal: 1.0 },
      { label: '死地出奇谋', aVal: 0.3, bVal: 0.98 },
      { label: '攻城野战', aVal: 0.82, bVal: 0.92 },
      { label: '水战决胜', aVal: 0.28, bVal: 0.96 },
      { label: '借势合纵', aVal: 0.42, bVal: 0.94 },
    ],
    isLight: false,
  });

  // 底部三项短板胶囊提示
  const badges = [
    { t: '尖刀充沛', sub: '曹参灌婴可冲万元防线', col: '#38BDF8' },
    { t: '战略空白', sub: '无人能独立辟十万北伐线', col: '#EF4444' },
  ];
  badges.forEach((b, idx) => {
    const bx = 92 + idx * 442;
    const by = 1175;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = b.col;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(bx, by, 408, 170, 14);
    ctx.fill();
    ctx.stroke();

    drawEditorialText(ctx, b.t, bx + 204, by + 56, {
      size: 32,
      isLight: false,
      color: b.col,
      serif: true,
      weight: 900,
    });
    drawEditorialText(ctx, b.sub, bx + 204, by + 114, {
      size: 24,
      isLight: false,
      color: '#F1F5F9',
      weight: 700,
    });
  });

  drawWaxSealStamp(ctx, {
    x: 878,
    y: 1205,
    label: '缺统帅',
    dt: p > 0.58 ? (p - 0.58) * 2.2 : -1,
    size: 88,
    angleRad: 0.08,
    color: '#B91C1C',
  });
  ctx.restore();
}

/** 8. 装置 8：古舆青绿全盘 DEM（安邑—井陉背水—燕—潍水北伐链被彻底抹除归零） */
export function drawNorthernVoidTheater(
  ctx: CanvasRenderingContext2D,
  images: LiubangImageBank,
  opts: { w: number; sec: number; p: number },
): void {
  const { w, sec, p } = opts;

  drawChuhanDemMap(ctx, images, {
    box: { x: 64, y: 242, w: w - 156, h: 920 },
    sec,
    isLightStage: true,
    mode: 'northern_arc_erased',
    phaseProgress: p,
    zoom: 1.03,
    titleBadge: '前204—前203年 · 缺失韩信的北方四省',
  });

  // 下方正史 vs 无韩信 四战役归零清单卡
  const items = [
    { name: '木罂破魏', note: '河东仍属魏' },
    { name: '井陉破赵', note: '二十万赵军在' },
    { name: '传檄定燕', note: '燕地按兵观望' },
    { name: '潍水斩龙且', note: '二十万齐楚未损' },
  ];
  items.forEach((it, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 68 + col * 442;
    const by = 1192 + row * 140;
    const erased = p > 0.48 + idx * 0.08;
    ctx.save();
    ctx.fillStyle = erased ? 'rgba(127, 29, 29, 0.94)' : 'rgba(255, 250, 238, 0.95)';
    ctx.strokeStyle = erased ? '#F59E0B' : '#94A3B8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, 418, 118, 12);
    ctx.fill();
    ctx.stroke();

    drawEditorialText(ctx, it.name, bx + 209, by + 38, {
      size: 28,
      isLight: !erased,
      color: erased ? '#FECACA' : '#172330',
      serif: true,
      weight: 900,
    });
    drawEditorialText(ctx, erased ? `归零 -> ${it.note}` : '正史韩信战功', bx + 209, by + 82, {
      size: 24,
      isLight: !erased,
      color: erased ? '#FDE047' : '#475569',
      weight: 800,
    });
    ctx.restore();
  });
}

/** 9. 装置 9：精工青铜雕花砝码天平（荥阳成皋前线拉锯彻底失衡） */
export function drawXingyangScaleTheater(
  ctx: CanvasRenderingContext2D,
  opts: { w: number; sec: number; p: number },
): void {
  const { w, sec, p } = opts;

  ctx.save();
  ctx.fillStyle = 'rgba(255, 250, 238, 0.88)';
  ctx.strokeStyle = 'rgba(130, 88, 36, 0.42)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(64, 245, w - 156, 1225, 20);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '荥阳成皋持久战 · 战略重负砝码天平', 515, 315, {
    size: 38,
    isLight: true,
    color: '#7C2D12',
    serif: true,
    weight: 900,
  });

  // 失去北方牵制导致天平从微妙均势急剧向右侧楚军倾沉
  const baseTilt = lerp(-0.04, -0.22, smoothstep(0.14, 0.72, p));
  const sway = Math.sin(sec * 2.1) * 0.014;

  drawBronzeScaleIllustrated(ctx, {
    cx: 515,
    cy: 730,
    w: w - 210,
    tiltAngle: baseTilt + sway,
    leftTitle: '汉 · 荥阳死守线',
    leftMetric: p > 0.45 ? '只守难攻' : '苦撑成皋',
    leftSub: '萧何关中倾力输血难反攻',
    leftWeights: p > 0.35 ? ['萧何转饷', '彭越游击'] : ['萧何转饷'],
    rightTitle: '楚 · 全域合围重压',
    rightMetric: p > 0.45 ? '无后顾之忧' : '精锐齐聚',
    rightSub: '魏赵燕齐与龙且二十万仍在',
    rightWeights: ['项羽主力', '龙且未损', '齐赵观望', '无北线牵制'],
    leftColor: '#B91C1C',
    rightColor: '#B45309',
    isLight: true,
  });

  drawEditorialText(ctx, '彭越几万游击队难以撼动主战场，关中粮运只能维持消耗平衡', 515, 1342, {
    size: 25,
    isLight: true,
    color: '#172330',
    weight: 800,
    maxWidth: w - 210,
  });
  ctx.restore();
}

/** 10. 装置 10：5 块立体青铜简牌多米诺连锁因果链 */
export function drawDominoTheater(
  ctx: CanvasRenderingContext2D,
  opts: { w: number; p: number },
): void {
  const { w, p } = opts;

  ctx.save();
  ctx.fillStyle = 'rgba(13, 21, 36, 0.88)';
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.36)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(64, 245, w - 156, 1225, 20);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '缺失北方兵权的五步多米诺崩盘链', 515, 315, {
    size: 40,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });

  drawDominoCausalChain(ctx, {
    x: 68,
    y: 410,
    w: w - 164,
    h: 820,
    progress: p,
    cards: [
      { step: '第一环', title: '无人统帅', fallout: '北线归零' },
      { step: '第二环', title: '齐赵未定', fallout: '四方割据' },
      { step: '第三环', title: '龙且未死', fallout: '二十万在' },
      { step: '第四环', title: '荥阳苦耗', fallout: '无力反攻' },
      { step: '第五环', title: '鸿沟罢兵', fallout: '永久定界' },
    ],
    isLight: false,
  });

  drawWaxSealStamp(ctx, {
    x: 245,
    y: 1125,
    label: '战略锁死',
    dt: p > 0.62 ? (p - 0.62) * 2.8 : -1,
    size: 102,
    angleRad: -0.1,
    color: '#B91C1C',
  });

  drawEditorialText(ctx, '牵一发而动全身 · 战略侧翼彻底缺失', 515, 1358, {
    size: 28,
    isLight: false,
    color: '#93C5FD',
    weight: 800,
  });
  ctx.restore();
}

/** 11. 装置 11：夜战全盘 DEM（203 BC 鸿沟之约变成永久楚河汉界） */
export function drawHonggouPermanentTheater(
  ctx: CanvasRenderingContext2D,
  images: LiubangImageBank,
  opts: { w: number; sec: number; p: number },
): void {
  const { w, sec, p } = opts;

  drawOdometerRoll(ctx, {
    x: 68,
    y: 256,
    fromText: '0205 BC',
    toText: '0203 BC',
    progress: smoothstep(0.02, 0.42, p),
    subLabel: '鸿沟之约 · 不再撕毁而是定格',
    fontSize: 56,
    color: '#F5D78E',
    subColor: '#93C5FD',
  });

  drawChuhanDemMap(ctx, images, {
    box: { x: 64, y: 365, w: w - 156, h: 930 },
    sec,
    isLightStage: false,
    mode: 'honggou_permanent',
    phaseProgress: p,
    zoom: 1.04,
    titleBadge: '前203年 · 鸿沟东西对峙真实边界图',
  });

  ctx.save();
  ctx.fillStyle = 'rgba(13, 21, 36, 0.92)';
  ctx.strokeStyle = 'rgba(245, 215, 142, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(68, 1324, w - 164, 132, 14);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '割鸿沟以西为汉（关中巴蜀）', 108, 1368, {
    size: 27,
    isLight: false,
    color: '#FDE68A',
    serif: true,
    weight: 900,
    align: 'left',
  });
  drawEditorialText(ctx, '割鸿沟以东为楚（淮泗齐鲁永久对峙）', 108, 1414, {
    size: 26,
    isLight: false,
    color: '#FCA5A5',
    serif: true,
    weight: 800,
    align: 'left',
  });

  drawWaxSealStamp(ctx, {
    x: 878,
    y: 1388,
    label: '中分天下',
    dt: p > 0.56 ? (p - 0.56) * 2.5 : -1,
    size: 96,
    angleRad: -0.08,
    color: '#B91C1C',
  });
  ctx.restore();
}

/** 12. 装置 12：青铜年标 + 双轨丝绸发光平行历史分叉轴 */
export function drawParallelHistoryTheater(
  ctx: CanvasRenderingContext2D,
  opts: { w: number; p: number },
): void {
  const { w, p } = opts;

  ctx.save();
  ctx.fillStyle = 'rgba(13, 21, 36, 0.90)';
  ctx.strokeStyle = 'rgba(245, 215, 142, 0.36)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(64, 245, w - 156, 1225, 20);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '前 203 — 前 150 年平行时间分叉线', 515, 315, {
    size: 38,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });

  drawEpicParallelScrollTrack(ctx, {
    x: 84,
    cy: 865,
    w: w - 196,
    progress: p,
    startYearLabel: '203 BC',
    upperTrackLabel: '推演新史 · 长期群雄割据线（大一统推迟）',
    lowerTrackLabel: '真实历史 · 垓下破楚定鼎四百载大汉线',
    upperNodes: [
      { year: '203 BC', title: '鸿沟定界' },
      { year: '198 BC', title: '霸王早逝' },
      { year: '185 BC', title: '齐赵分疆' },
      { year: '150 BC', title: '再图一统' },
    ],
    lowerNodes: [
      { year: '202 BC', title: '垓下合围' },
      { year: '202 BC', title: '定鼎长安' },
      { year: '180 BC', title: '文景开篇' },
      { year: '140 BC', title: '汉武盛世' },
    ],
    sealLabel: '推迟半世纪',
    isLight: false,
  });
  ctx.restore();
}

/** 13. 装置 13：三杰承重支柱神殿具象示意图（含萧何/张良古画并置 + 缺柱梁倾） */
export function drawThreeHeroesPillarTheater(
  ctx: CanvasRenderingContext2D,
  images: LiubangImageBank,
  opts: { w: number; sec: number; p: number },
): void {
  const { w, sec, p } = opts;

  // 顶部萧何与张良两幅博物馆古像对称陈列（调高 focusYBias 避开三才图会顶部墨书边）
  drawClassicalPortraitMedallion(ctx, images.xiaohePortrait, {
    x: 72,
    y: 245,
    w: 416,
    h: 455,
    progress: smoothstep(0.04, 0.4, p),
    nameTitle: '萧何 · 镇国家守粮道',
    eraOrRole: '明《三才图会》刻像',
    accentColor: '#9A6312',
    isLight: true,
    focusYBias: 0.46,
  });

  drawClassicalPortraitMedallion(ctx, images.zhangliangPortrait, {
    x: 536,
    y: 245,
    w: 416,
    h: 455,
    progress: smoothstep(0.12, 0.48, p),
    nameTitle: '张良 · 运筹帷幄奇谋',
    eraOrRole: '传世留侯古画像',
    accentColor: '#9A6312',
    isLight: true,
    focusYBias: 0.14,
  });

  // 下方具象青铜神殿梁柱（三根承重柱：第三柱韩信抽离后右梁骤然倾塌！）
  const collapse = smoothstep(0.45, 0.9, p);
  const beamTilt = collapse * 0.14;
  const gx = 512;
  const baseY = 1410;
  const topY = 850;

  ctx.save();
  ctx.fillStyle = 'rgba(255, 250, 238, 0.90)';
  ctx.strokeStyle = 'rgba(130, 88, 36, 0.42)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(68, 725, w - 164, 745, 18);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '大汉帝业承重神殿 · 缺一柱则倾', 515, 774, {
    size: 32,
    isLight: true,
    color: '#7C2D12',
    serif: true,
    weight: 900,
  });

  // 神殿石基台
  ctx.fillStyle = '#4A3728';
  ctx.beginPath();
  ctx.roundRect(120, baseY, 790, 28, 6);
  ctx.fill();

  const pillars = [
    { x: 240, title: '柱一·萧何', sub: '后勤供粮', missing: false, col: '#B45309' },
    { x: 515, title: '柱二·张良', sub: '战略运筹', missing: false, col: '#0369A1' },
    { x: 790, title: '柱三·韩信', sub: '独当一面', missing: true, col: '#DC2626' },
  ];

  pillars.forEach((pl) => {
    const alpha = pl.missing ? Math.max(0.16, 1 - collapse * 0.84) : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (pl.missing && collapse > 0.2) {
      ctx.setLineDash([8, 8]);
    }
    const pW = 148;
    const pH = baseY - (topY + 46);
    const pY = topY + 46;

    const pGrad = ctx.createLinearGradient(pl.x - pW * 0.5, 0, pl.x + pW * 0.5, 0);
    pGrad.addColorStop(0, '#4A3418');
    pGrad.addColorStop(0.5, pl.col);
    pGrad.addColorStop(1, '#4A3418');
    ctx.fillStyle = pl.missing ? 'rgba(220, 38, 38, 0.25)' : pGrad;
    ctx.strokeStyle = pl.col;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(pl.x - pW * 0.5, pY, pW, pH, 8);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '900 24px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = pl.missing ? '#B91C1C' : '#FFFBEB';
    ctx.fillText(pl.title, pl.x, pY + pH * 0.36);
    ctx.font = '800 22px "Noto Sans SC", sans-serif';
    ctx.fillText(pl.missing ? (collapse > 0.4 ? '无将补位' : pl.sub) : pl.sub, pl.x, pY + pH * 0.58);
    ctx.restore();
  });

  // 倾斜神殿大梁顶盖（受右柱消失影响向右下倾斜压落）
  ctx.save();
  ctx.translate(gx - 220, topY + 42);
  ctx.rotate(beamTilt);
  ctx.fillStyle = '#5C3D1E';
  ctx.strokeStyle = '#E6C378';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-140, -34, 800, 42, 8);
  ctx.fill();
  ctx.stroke();

  ctx.font = '900 26px "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFF7DF';
  ctx.fillText(collapse > 0.4 ? '东柱失撑 · 关东破局大梁倾颓' : '汉初三杰并立支柱', 260, -12);
  ctx.restore();

  if (collapse > 0.35 && collapse < 0.78) {
    drawCinematicSparks(ctx, 790, topY + 80, (collapse - 0.35) * 2.5 + sec * 0.01, 313, 18, '#EF4444');
  }
  ctx.restore();
}

/** 14. 装置 14：项羽 VS 刘邦传世古画裂屏对峙（印刓敝不予 VS 筑坛拜大将） */
export function drawMonarchsContrastTheater(
  ctx: CanvasRenderingContext2D,
  images: LiubangImageBank,
  opts: { w: number; p: number },
): void {
  const { w, p } = opts;

  // 左：《晚笑堂》项羽像
  drawClassicalPortraitMedallion(ctx, images.xiangyuPortrait, {
    x: 64,
    y: 245,
    w: 422,
    h: 575,
    progress: smoothstep(0.05, 0.42, p),
    nameTitle: '项羽 · 印刓敝不予',
    eraOrRole: '韩信原在其下做执戟郎',
    accentColor: '#9A6312',
    isLight: true,
    focusYBias: 0.28,
  });

  // 右：南薰殿《汉高祖刘邦像》
  drawClassicalPortraitMedallion(ctx, images.liubangPortrait, {
    x: 540,
    y: 245,
    w: 422,
    h: 575,
    progress: smoothstep(0.12, 0.48, p),
    nameTitle: '刘邦 · 筑坛拜大将',
    eraOrRole: '破格授全军兵符印信',
    accentColor: '#B91C1C',
    isLight: true,
    focusYBias: 0.14,
  });

  // 中央 VS 鎏金双环徽
  ctx.save();
  ctx.fillStyle = '#B91C1C';
  ctx.strokeStyle = '#FFFBEB';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(513, 520, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawEditorialText(ctx, 'VS', 513, 521, {
    size: 32,
    isLight: false,
    color: '#FFF7DF',
    serif: true,
    weight: 900,
  });

  // 下方具象封赏匣对比（锁住的金印 vs 打开授印）
  const boxes = [
    {
      x: 68,
      title: '霸王格局 · 锁闭吝封',
      quote: '“印刓敝，忍不能予”',
      note: '官印棱角摸平仍攥死在自己手中',
      col: '#78350F',
    },
    {
      x: 536,
      title: '汉王格局 · 豁达用将',
      quote: '“斋戒设坛，拜为大将”',
      note: '敢把半壁兵权托付曾为逃兵的韩信',
      col: '#B91C1C',
    },
  ];

  boxes.forEach((bx, idx) => {
    const a = smoothstep(0.24 + idx * 0.14, 0.62 + idx * 0.14, p);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.fillStyle = 'rgba(255, 250, 238, 0.96)';
    ctx.strokeStyle = bx.col;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(bx.x, 855, 422, 575, 16);
    ctx.fill();
    ctx.stroke();

    // 具象金属印匣矢量图（左锁链扣死 / 右托盘献大印）
    const icX = bx.x + 211;
    const icY = 985;
    ctx.fillStyle = idx === 0 ? '#475569' : '#B45309';
    ctx.beginPath();
    ctx.roundRect(icX - 64, icY - 34, 128, 68, 10);
    ctx.fill();
    ctx.strokeStyle = '#F5D78E';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.font = '900 28px "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFBEB';
    ctx.fillText(idx === 0 ? '锁死不封' : '登坛授印', icX, icY + 1);

    drawEditorialText(ctx, bx.title, icX, 1110, {
      size: 28,
      isLight: true,
      color: bx.col,
      serif: true,
      weight: 900,
    });
    drawEditorialText(ctx, bx.quote, icX, 1192, {
      size: 30,
      isLight: true,
      color: '#172330',
      serif: true,
      weight: 900,
    });
    drawEditorialText(ctx, bx.note, icX, 1272, {
      size: 24,
      isLight: true,
      color: '#475569',
      weight: 700,
      maxWidth: w > 900 ? 380 : 340,
    });
    ctx.restore();
  });
  ctx.restore();
}

/** 15. 装置 15：秦岭天险长卷 + 《史记·高祖本纪》竹简“此三者皆人杰也，吾能用之” */
export function drawSouthPalaceScrollTheater(
  ctx: CanvasRenderingContext2D,
  images: LiubangImageBank,
  opts: { w: number; p: number },
): void {
  const { w, p } = opts;

  drawEditorialPhotoPlate(ctx, images.qinlingPass, {
    x: 64,
    y: 250,
    w: w - 156,
    h: 500,
    progress: smoothstep(0.04, 0.36, p),
    creditText: '秦岭古栈道雄关',
    captionText: '明主破格识才，方有出关问鼎之基',
    isLight: false,
    borderColor: '#E6C378',
  });

  drawBambooScrollCalligraphy(ctx, {
    cx: 515,
    cy: 1115,
    w: w - 168,
    h: 590,
    openProgress: smoothstep(0.14, 0.85, p),
    sourceTitle: '《史记·高祖本纪》· 洛阳南宫定论',
    quoteLines: [
      '连百万之军，战必胜，攻必取，吾不如韩信。',
      '此三者，皆人杰也，',
      '吾能用之，此吾所以取天下也。',
    ],
    highlightWord: '吾能用之',
    plainGloss: '伯乐成全千里马，海纳百川的格局才是第一兵法！',
    sealLabel: '人杰',
    isLight: false,
  });
}

/** 16. 装置 16：首尾呼应 3D 合壁虎符 + 互动发问 + 正史依据落版 */
export function drawClosingCitationsTheater(
  ctx: CanvasRenderingContext2D,
  opts: { w: number; sec: number; p: number },
): void {
  const { w, sec, p } = opts;
  const fuseP = smoothstep(0.06, 0.55, p);

  drawProjected3DCube(ctx, {
    cx: 515,
    cy: 455,
    size: 162,
    rotX: 0.38 + Math.sin(sec * 0.7) * 0.1,
    rotY: sec * 0.65,
    wireframeMix: (1 - fuseP) * 0.38,
    faceLabels: ['人杰', '吾用之', '三杰', '大汉', '202BC', '一统'],
    baseColor: [224, 192, 132],
    wireColor: '#F5D78E',
    groundShadowY: 605,
  });

  drawWaxSealStamp(ctx, {
    x: 825,
    y: 445,
    label: '重审',
    dt: fuseP > 0.6 ? (fuseP - 0.6) * 2.2 : -1,
    size: 86,
    angleRad: -0.1,
    color: '#B91C1C',
  });

  drawEditorialText(ctx, '如果汉中未现拜将台，天下会在哪一年一统？', 515, 705, {
    size: 34,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
    maxWidth: w - 160,
  });
  drawEditorialText(ctx, '欢迎在评论区留下你的历史推演判断', 515, 766, {
    size: 26,
    isLight: false,
    color: '#CBD5E1',
    weight: 700,
  });

  // 底部正史出处与实测 DEM 说明卡
  ctx.save();
  ctx.fillStyle = 'rgba(13, 21, 36, 0.90)';
  ctx.strokeStyle = 'rgba(230, 195, 120, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(68, 845, w - 164, 595, 16);
  ctx.fill();
  ctx.stroke();

  drawEditorialText(ctx, '史料索引与地图绘制依据', 515, 905, {
    size: 32,
    isLight: false,
    color: '#F5D78E',
    serif: true,
    weight: 900,
  });

  LB_CITATIONS.forEach((line, idx) => {
    const la = smoothstep(0.18 + idx * 0.12, 0.52 + idx * 0.12, p);
    ctx.save();
    ctx.globalAlpha = la;
    drawEditorialText(ctx, line, 108, 995 + idx * 82, {
      size: 26,
      isLight: false,
      color: '#F1F5F9',
      align: 'left',
      maxWidth: w - 245,
    });
    ctx.restore();
  });

  drawEditorialText(ctx, '注：战局沙盘基于 AWS/Terrarium 实测 DEM 与《史记》行军史料推演', 515, 1365, {
    size: 24,
    isLight: false,
    color: '#93C5FD',
    weight: 700,
    maxWidth: w - 220,
  });
  ctx.restore();
}
