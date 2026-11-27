/**
 * motion_v8_kit.ts — Vibe 知识大赏 v8.0 爆款高频机制与《运气的形状》级电影微质感引擎
 * 完全向后兼容导出 motion_v7_kit（及 v6 / v5 全部接口），并新增 10 大高阶影视实景组件：
 *   1. drawOdometerRoll — 机械表盘式年份/大数字逐位滚动器（复刻左上角年份滚动切换）
 *   2. drawBlurWipeText — 左→右失焦到锐利聚焦的电影感字幕/金句扫现
 *   3. drawWaxSealStamp — 带过冲冲击与压印阴影的朱砂红漆印章（「中断」「赢」「输」结论重锤）
 *   4. drawSplitCoinPie — 金属圆盘按比例切分与扇形分离动画（复刻 5:2 / 15:1 分配）
 *   5. drawProjected3DCube & drawCubeCrossUnfold — 真 3D 透视立方体（受光面+落影+火星）与 6 面十字平面展开
 *   6. drawParticleMorphFormation — 数千微粒从散射/前序图形磁吸聚合成新矩阵或几何轮廓
 *   7. drawLiveConvergenceChart — 实时对数坐标大数收敛折线图（亲眼见证乱跳曲线收敛到真相虚线）
 *   8. drawLiveSubdividingHistogram — 1→4→16→64→128 动态加密柱图 + 顶部平滑发光钟形包络曲线
 *   9. drawLiveBranchingTree — 渐进式贝塞尔决策/因果分叉树 + 关键路径红金高亮
 *  10. drawGaltonSimulation — 固定种子物理高尔顿钉板百珠弹跳落槽堆叠模拟
 *  11. drawTactileStageFinish & drawSpatialSplitReveal — 胶片/宣纸微质感暗角聚光台面 + 装置平滑左移让位
 */

import {
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  noise2D,
  smoothstep,
  springCurve,
} from './motion_v7_kit';

export * from './motion_v7_kit';

/** 确定性伪随机数（同一帧永远一致，保证 Remotion 多并发渲染零抖动） */
export function seededRandV8(seed: number): () => number {
  let s = (Math.floor(seed) || 1) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * 1. 机械里程表式年份/数字滚轮（复刻《运气的形状》左上角 1494→1564→1713 逐位上滚）
 */
export function drawOdometerRoll(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    fromText: string;
    toText: string;
    progress: number; // 0..1 滚动进度
    subLabel?: string;
    fontSize?: number;
    color?: string;
    subColor?: string;
    ruleColor?: string;
  },
): void {
  const {
    x,
    y,
    fromText,
    toText,
    progress,
    subLabel,
    fontSize = 54,
    color = '#E6C378',
    subColor = 'rgba(235, 232, 224, 0.78)',
    ruleColor = 'rgba(230, 195, 120, 0.35)',
  } = opts;
  const p = clamp01(progress);
  const len = Math.max(fromText.length, toText.length);
  const aStr = fromText.padStart(len, ' ');
  const bStr = toText.padStart(len, ' ');
  const charW = fontSize * 0.62;
  const boxH = fontSize * 1.18;

  ctx.save();
  ctx.font = `700 ${fontSize}px "Noto Serif SC", "Songti SC", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < len; i += 1) {
    const chA = aStr[i];
    const chB = bStr[i];
    const cx = x + i * charW + charW * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - charW * 0.58, y - boxH * 0.5, charW * 1.16, boxH);
    ctx.clip();

    if (chA === chB) {
      ctx.fillStyle = color;
      ctx.fillText(chB, cx, y);
    } else {
      // 从右往左轻微错峰滚动，营造真实机械表盘咬合感
      const stagger = (len - 1 - i) * 0.08;
      const local = easeInOutCubic(clamp01((p - stagger) / Math.max(0.25, 1 - stagger)));
      const dy = local * boxH;
      ctx.fillStyle = color;
      ctx.globalAlpha = 1 - local * 0.85;
      ctx.fillText(chA, cx, y - dy);
      ctx.globalAlpha = 0.15 + local * 0.85;
      ctx.fillText(chB, cx, y + boxH - dy);
    }
    ctx.restore();
  }

  // 底部细金分割线与地点/主题副标
  const totalW = Math.max(len * charW + 18, 175);
  ctx.strokeStyle = ruleColor;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y + boxH * 0.54);
  ctx.lineTo(x + totalW, y + boxH * 0.54);
  ctx.stroke();

  if (subLabel) {
    ctx.font = '500 24px "Noto Serif SC", "Songti SC", "Noto Sans SC", serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = subColor;
    ctx.fillText(subLabel, x, y + boxH * 0.54 + 26);
  }
  ctx.restore();
}

/**
 * 2. 电影级从左向右“失焦→锐利聚焦”文字扫现（复刻《运气的形状》高级感字幕与金句）
 */
export function drawBlurWipeText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    progress: number; // 0..1 扫现进度
    size: number;
    color?: string;
    align?: CanvasTextAlign;
    serif?: boolean;
    weight?: number;
    shadowColor?: string;
  },
): void {
  const {
    progress,
    size,
    color = '#F3EFE6',
    align = 'center',
    serif = true,
    weight = 700,
    shadowColor = 'rgba(0, 0, 0, 0.72)',
  } = opts;
  const p = clamp01(progress);
  if (p <= 0.005 || !text) return;

  ctx.save();
  const fontFam = serif
    ? '"Noto Serif SC", "Songti SC", Georgia, serif'
    : '"Noto Sans SC", "Microsoft YaHei", sans-serif';
  ctx.font = `${weight} ${size}px ${fontFam}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((acc, w) => acc + w, 0);
  let curX = align === 'center' ? x - totalW / 2 : align === 'right' ? x - totalW : x;

  const baseAlpha = ctx.globalAlpha;
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const cw = widths[i];
    const charStart = (i / Math.max(1, chars.length)) * 0.62;
    const local = smoothstep(charStart, charStart + 0.38, p);
    if (local <= 0.01) {
      curX += cw;
      continue;
    }

    const blurPx = (1 - local) * 7.5;
    const driftY = (1 - local) * 6;
    ctx.save();
    ctx.globalAlpha = baseAlpha * local;
    ctx.fillStyle = color;
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = 10 + blurPx * 1.4;
    if (blurPx > 0.6) {
      ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    }
    ctx.fillText(ch, curX, y + driftY);
    ctx.restore();
    curX += cw;
  }
  ctx.restore();
}

/**
 * 3. 朱砂红漆印章重砸动效（带弹簧过冲缩放、刻痕微框与压印落影）
 */
export function drawWaxSealStamp(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    label: string;
    dt: number; // 从砸落开始经过的秒数（<0 不绘制）
    size?: number;
    color?: string;
    angleRad?: number;
  },
): void {
  const { x, y, label, dt, size = 76, color = '#B9382C', angleRad = -0.08 } = opts;
  if (dt < 0) return;

  // 从 1.85x 空中砸落，带干脆弹簧回弹落定 1.0x
  const sp = springCurve(dt, 240, 17);
  const scale = lerp(1.85, 1.0, sp);
  const alpha = smoothstep(0, 0.08, dt);

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(angleRad);
  ctx.scale(scale, scale);

  // 压印冲击外圈微光环（前 0.25s 扩散）
  if (dt < 0.28) {
    const ringP = easeOutCubic(dt / 0.28);
    ctx.strokeStyle = color;
    ctx.globalAlpha = (1 - ringP) * 0.65;
    ctx.lineWidth = 3 * (1 - ringP);
    ctx.beginPath();
    ctx.roundRect(-size * (0.52 + ringP * 0.35), -size * (0.52 + ringP * 0.35), size * (1.04 + ringP * 0.7), size * (1.04 + ringP * 0.7), 10);
    ctx.stroke();
    ctx.globalAlpha = alpha;
  }

  // 印泥实体方章
  ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-size / 2, -size / 2, size, size, 8);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255, 236, 224, 0.85)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-size / 2 + 5, -size / 2 + 5, size - 10, size - 10, 5);
  ctx.stroke();

  // 篆/衬线白字（支持显式 \n、2字纵排、3字2+1、4字经典2×2印章格）
  ctx.fillStyle = '#FDF6EE';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (label.includes('\n')) {
    const parts = label.split('\n').filter(Boolean);
    ctx.font = `900 ${Math.round(size * (parts.length <= 2 ? 0.3 : 0.25))}px "Noto Serif SC", "Songti SC", serif`;
    if (parts.length === 1) {
      ctx.fillText(parts[0], 0, 2, size - 14);
    } else {
      ctx.fillText(parts[0], 0, -size * 0.18, size - 14);
      ctx.fillText(parts.slice(1).join(''), 0, size * 0.2, size - 14);
    }
  } else {
    const chars = Array.from(label);
    if (chars.length === 1) {
      ctx.font = `900 ${Math.round(size * 0.56)}px "Noto Serif SC", "Songti SC", serif`;
      ctx.fillText(label, 0, 2);
    } else if (chars.length === 2) {
      ctx.font = `900 ${Math.round(size * 0.34)}px "Noto Serif SC", "Songti SC", serif`;
      ctx.fillText(chars[0], 0, -size * 0.19);
      ctx.fillText(chars[1], 0, size * 0.2);
    } else if (chars.length === 4) {
      ctx.font = `900 ${Math.round(size * 0.29)}px "Noto Serif SC", "Songti SC", serif`;
      ctx.fillText(chars.slice(0, 2).join(''), 0, -size * 0.18, size - 14);
      ctx.fillText(chars.slice(2, 4).join(''), 0, size * 0.2, size - 14);
    } else {
      ctx.font = `900 ${Math.round(size * 0.27)}px "Noto Serif SC", "Songti SC", serif`;
      const splitAt = Math.ceil(chars.length / 2);
      ctx.fillText(chars.slice(0, splitAt).join(''), 0, -size * 0.18, size - 14);
      ctx.fillText(chars.slice(splitAt).join(''), 0, size * 0.2, size - 14);
    }
  }
  ctx.restore();
}

/**
 * 4. 金属圆盘按比例切分与扇形分离（复刻 1494 金币切开 5:2 / 15:1）
 */
export function drawSplitCoinPie(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    radius: number;
    leftRatio: number; // 0..1 例如 5/7 或 15/16
    splitProgress: number; // 0 = 完整金币，1 = 切开分离
    leftLabel?: string;
    rightLabel?: string;
    leftColor?: string;
    rightColor?: string;
  },
): void {
  const {
    cx,
    cy,
    radius,
    leftRatio,
    splitProgress,
    leftLabel,
    rightLabel,
    leftColor = '#D9B467',
    rightColor = '#C44D3A',
  } = opts;
  const sp = easeInOutCubic(clamp01(splitProgress));
  const rRatio = clamp01(1 - leftRatio);
  const rightHalfAngle = Math.PI * rRatio;
  const sep = sp * radius * 0.85;

  const drawSlice = (
    ox: number,
    startAng: number,
    endAng: number,
    fillHex: string,
    label?: string,
    labelOffset = 0,
  ) => {
    ctx.save();
    ctx.translate(cx + ox, cy);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;

    const grad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.25, radius * 0.1, 0, 0, radius);
    grad.addColorStop(0, '#FFF3D1');
    grad.addColorStop(0.45, fillHex);
    grad.addColorStop(1, '#4A3418');
    ctx.fillStyle = fillHex === rightColor ? fillHex : grad;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, startAng, endAng);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 244, 214, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    if (label && sp > 0.25) {
      ctx.globalAlpha = smoothstep(0.25, 0.7, sp);
      ctx.font = `900 ${Math.max(22, Math.round(radius * 0.32))}px "Noto Serif SC", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = fillHex === rightColor ? '#FFF5EE' : '#24180B';
      ctx.fillText(label, labelOffset, 2);
    }
    ctx.restore();
  };

  // 左大块（主体）与右小扇（被切出的一份）
  const rightOff = leftRatio > 0.8 ? radius * 0.64 : radius * 0.44;
  drawSlice(-sep * 0.45, rightHalfAngle, Math.PI * 2 - rightHalfAngle, leftColor, leftLabel, -radius * 0.44);
  drawSlice(sep * 0.95, -rightHalfAngle, rightHalfAngle, rightColor, rightLabel, rightOff);
}

/**
 * 5A. 真 3D 透视投影实体立方体（带法线受光着色、圆润内框、地面投影环与可选线框透视解构）
 */
export function drawProjected3DCube(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    size: number;
    rotX: number;
    rotY: number;
    rotZ?: number;
    wireframeMix?: number; // 0 = 实体象牙立方体，1 = 透视金线框 + 各面标注
    faceLabels?: string[]; // 6 个面文字，如 ['1/6','1/6','1/6','1/6','1/6','1/6']
    baseColor?: [number, number, number];
    wireColor?: string;
    groundShadowY?: number;
  },
): void {
  const {
    cx,
    cy,
    size,
    rotX,
    rotY,
    rotZ = 0,
    wireframeMix = 0,
    faceLabels,
    baseColor = [236, 228, 210],
    wireColor = '#E6C378',
    groundShadowY,
  } = opts;

  const h = size * 0.5;
  const verts: [number, number, number][] = [
    [-h, -h, -h],
    [h, -h, -h],
    [h, h, -h],
    [-h, h, -h],
    [-h, -h, h],
    [h, -h, h],
    [h, h, h],
    [-h, h, h],
  ];

  const cxR = Math.cos(rotX), sxR = Math.sin(rotX);
  const cyR = Math.cos(rotY), syR = Math.sin(rotY);
  const czR = Math.cos(rotZ), szR = Math.sin(rotZ);
  const fov = size * 4.4;

  const transformed = verts.map(([vx, vy, vz]) => {
    const y1 = vy * cxR - vz * sxR;
    const z1 = vy * sxR + vz * cxR;
    const x2 = vx * cyR + z1 * syR;
    const z2 = -vx * syR + z1 * cyR;
    const x3 = x2 * czR - y1 * szR;
    const y3 = x2 * szR + y1 * czR;
    const persp = fov / (fov + z2 + size * 1.4);
    return { x: cx + x3 * persp, y: cy + y3 * persp, z: z2 };
  });

  // 地面接触椭圆形投影与柔光环
  if (groundShadowY !== undefined) {
    ctx.save();
    const distScale = clamp01(1 - Math.abs(groundShadowY - cy) / (size * 3.2));
    const rx = size * (0.68 + 0.25 * (1 - distScale));
    const ry = rx * 0.22;
    const sg = ctx.createRadialGradient(cx, groundShadowY, 4, cx, groundShadowY, rx);
    sg.addColorStop(0, `rgba(0, 0, 0, ${0.52 * distScale})`);
    sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(cx, groundShadowY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(230, 195, 120, ${0.26 * distScale})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, groundShadowY, rx * 1.12, ry * 1.15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const faces: { idx: [number, number, number, number]; labelIdx: number }[] = [
    { idx: [4, 5, 6, 7], labelIdx: 0 }, // front
    { idx: [1, 0, 3, 2], labelIdx: 1 }, // back
    { idx: [0, 4, 7, 3], labelIdx: 2 }, // left
    { idx: [5, 1, 2, 6], labelIdx: 3 }, // right
    { idx: [0, 1, 5, 4], labelIdx: 4 }, // top
    { idx: [3, 7, 6, 2], labelIdx: 5 }, // bottom
  ];

  const wf = clamp01(wireframeMix);
  const sorted = faces
    .map((f) => {
      const pts = f.idx.map((k) => transformed[k]);
      const avgZ = (pts[0].z + pts[1].z + pts[2].z + pts[3].z) * 0.25;
      // 2D 叉积判断正面朝向
      const cross =
        (pts[1].x - pts[0].x) * (pts[2].y - pts[0].y) -
        (pts[1].y - pts[0].y) * (pts[2].x - pts[0].x);
      return { ...f, pts, avgZ, cross, frontFacing: cross > 0 };
    })
    .sort((a, b) => b.avgZ - a.avgZ);

  ctx.save();
  for (const f of sorted) {
    if (!f.frontFacing && wf < 0.05) continue;
    const { pts } = f;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.lineTo(pts[3].x, pts[3].y);
    ctx.closePath();

    if (f.frontFacing && wf < 0.96) {
      // 依据深度与高度简易漫反射着光，做出立体明暗面
      const shade = clamp01(0.58 + (-f.avgZ / (size * 1.1)) * 0.36);
      const r = Math.round(baseColor[0] * shade);
      const g = Math.round(baseColor[1] * shade);
      const b = Math.round(baseColor[2] * shade);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(1 - wf * 0.85).toFixed(3)})`;
      ctx.fill();
    }

    ctx.strokeStyle = wf > 0.15 ? wireColor : 'rgba(60, 48, 34, 0.38)';
    ctx.globalAlpha = f.frontFacing ? 0.92 : wf * 0.35;
    ctx.lineWidth = lerp(1.6, 2.2, wf);
    ctx.stroke();

    // 仅在面积充足的正面绘制标签（自动限宽防出框），深色透视态改用亮金高对比
    if (faceLabels && faceLabels[f.labelIdx] && f.frontFacing && f.cross > size * size * 0.14) {
      const fcx = (pts[0].x + pts[1].x + pts[2].x + pts[3].x) * 0.25;
      const fcy = (pts[0].y + pts[1].y + pts[2].y + pts[3].y) * 0.25;
      const lblFs = Math.max(18, Math.round(size * 0.145));
      ctx.font = `700 ${lblFs}px "Noto Serif SC", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = wf > 0.22 ? wireColor : '#1E1B18';
      ctx.globalAlpha = 0.94;
      ctx.fillText(faceLabels[f.labelIdx], fcx, fcy, size * 0.52);
    }
  }
  ctx.restore();
}

/**
 * 5B. 立方体 6 面十字展开动画（复刻 1564 卡尔达诺 3D 骰子物理摊平为 6 个 1/6 方块）
 */
export function drawCubeCrossUnfold(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    cellSize: number;
    unfoldProgress: number; // 0 = 叠合在中央，1 = 完整展开成十字 6 格
    labels?: string[];
    fillColor?: string;
    textColor?: string;
  },
): void {
  const {
    cx,
    cy,
    cellSize,
    unfoldProgress,
    labels = ['1/6', '1/6', '1/6', '1/6', '1/6', '1/6'],
    fillColor = '#F0E6CE',
    textColor = '#1F1A14',
  } = opts;
  const p = easeOutCubic(clamp01(unfoldProgress));
  const offsets: [number, number][] = [
    [0, -1],
    [-1, 0],
    [0, 0],
    [1, 0],
    [0, 1],
    [0, 2],
  ];

  ctx.save();
  offsets.forEach(([gx, gy], idx) => {
    const localP = smoothstep(idx * 0.06, Math.min(1, idx * 0.06 + 0.55), p);
    const x = cx + gx * (cellSize + 4) * localP;
    const y = cy + gy * (cellSize + 4) * localP;
    const sc = lerp(0.86, 1.0, localP);

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= smoothstep(0, 0.25, localP);
    ctx.shadowColor = 'rgba(230, 195, 120, 0.28)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = fillColor;
    ctx.beginPath();
    ctx.roundRect(-cellSize / 2, -cellSize / 2, cellSize, cellSize, 10);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(130, 106, 68, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.font = `700 ${Math.max(22, Math.round(cellSize * 0.225))}px "Noto Serif SC", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = textColor;
    ctx.fillText(labels[idx] ?? '', 0, 2, cellSize - 18);
    ctx.restore();
  });
  ctx.restore();
}

/**
 * 6. 粒子散射与磁吸矩阵重组引擎（复刻 1662 伦敦死亡公报书页炸成星点再吸聚成两座高密度点阵）
 */
export function drawParticleMorphFormation(
  ctx: CanvasRenderingContext2D,
  opts: {
    startPoints: [number, number][];
    targetPoints: [number, number][];
    progress: number; // 0 = 初始分布，0.5 = 悬浮星尘涡旋，1 = 精准磁吸成目标点阵
    colors?: string[];
    radius?: number;
    seed?: number;
  },
): void {
  const {
    startPoints,
    targetPoints,
    progress,
    colors = ['#E6C378', '#CBD5E1'],
    radius = 2.6,
    seed = 1662,
  } = opts;
  const count = Math.min(startPoints.length, targetPoints.length);
  if (count === 0) return;

  const p = clamp01(progress);
  const rand = seededRandV8(seed);
  const baseAlpha = ctx.globalAlpha;

  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const delay = rand() * 0.24;
    const local = easeInOutCubic(clamp01((p - delay) / Math.max(0.25, 1 - delay)));
    const sx = startPoints[i][0];
    const sy = startPoints[i][1];
    const tx = targetPoints[i][0];
    const ty = targetPoints[i][1];

    // 中途添加有机弧线漂移，避免死板直线平移
    const arcLift = Math.sin(local * Math.PI);
    const jitterX = (rand() - 0.5) * 140 * arcLift;
    const jitterY = (rand() - 0.5) * 110 * arcLift;
    const x = lerp(sx, tx, local) + jitterX;
    const y = lerp(sy, ty, local) + jitterY;

    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = baseAlpha * (0.55 + 0.45 * (1 - arcLift * 0.35));
    ctx.beginPath();
    ctx.arc(x, y, radius * (1 + arcLift * 0.35), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * 7. 实时对数坐标大数收敛折线图（复刻 1713 伯努利抽球从乱跳逐步收束至真实比例虚线）
 */
export function drawLiveConvergenceChart(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    targetValue: number; // 例如 0.60
    maxSamples: number; // 例如 25550
    progress: number; // 0..1 实时演算进度
    seed?: number;
    titlePrefix?: string;
    targetLabel?: string;
    isLight?: boolean;
  },
): void {
  const {
    x,
    y,
    w,
    h,
    targetValue,
    maxSamples,
    progress,
    seed = 1713,
    titlePrefix = '第',
    targetLabel = `真实比例 ${targetValue.toFixed(2)}`,
    isLight = false,
  } = opts;
  const p = clamp01(progress);
  const steps = 110;
  const rand = seededRandV8(seed);

  // 用固定种子预计算真实感收敛轨迹（前段剧烈抖动，后段按 1/sqrt(N) 收束）
  const logMax = Math.log10(Math.max(10, maxSamples));
  const series: { n: number; val: number }[] = [];
  let running = targetValue + (rand() - 0.5) * 0.55;
  for (let i = 0; i <= steps; i += 1) {
    const frac = i / steps;
    const n = Math.max(1, Math.round(Math.pow(10, frac * logMax)));
    const sigma = 0.46 / Math.sqrt(Math.max(1, n * 0.35));
    const sample = clamp01(targetValue + (rand() - 0.5) * 2.2 * sigma);
    running = lerp(running, sample, i < 12 ? 0.65 : 0.32);
    series.push({ n, val: clamp01(running) });
  }

  const activeIdx = Math.max(1, Math.floor(p * steps));
  const cur = series[activeIdx];
  const axisColor = isLight ? 'rgba(20, 33, 49, 0.32)' : 'rgba(226, 232, 240, 0.25)';
  const textColor = isLight ? '#142131' : '#F3EFE6';
  const lineColor = isLight ? '#0F766E' : '#F2D28B';

  ctx.save();
  // 坐标轴与目标虚线
  ctx.strokeStyle = axisColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();

  const targetY = y + h * (1 - clamp01(targetValue));
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = isLight ? 'rgba(180, 83, 9, 0.55)' : 'rgba(230, 195, 120, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x, targetY);
  ctx.lineTo(x + w, targetY);
  ctx.stroke();
  ctx.restore();

  // 折线绘制
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.shadowColor = isLight ? 'rgba(15, 118, 110, 0.25)' : 'rgba(242, 210, 139, 0.5)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  for (let i = 0; i <= activeIdx; i += 1) {
    const px = x + (i / steps) * w;
    const py = y + h * (1 - series[i].val);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // 末端脉冲光点
  const tipX = x + (activeIdx / steps) * w;
  const tipY = y + h * (1 - cur.val);
  ctx.fillStyle = lineColor;
  ctx.beginPath();
  ctx.arc(tipX, tipY, 6, 0, Math.PI * 2);
  ctx.fill();

  // 顶部实时跳动读数与目标标注
  ctx.shadowBlur = 0;
  ctx.font = '700 30px "Noto Serif SC", Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = textColor;
  ctx.fillText(
    `${titlePrefix} ${cur.n.toLocaleString('en-US')} 次 · 占比 ${cur.val.toFixed(3)}`,
    x + w,
    y - 24,
  );
  ctx.font = '600 24px "Noto Sans SC", sans-serif';
  ctx.fillStyle = isLight ? '#B45309' : '#E6C378';
  ctx.fillText(targetLabel, x + w, targetY - 14);
  ctx.restore();
}

/**
 * 8. 动态倍增细分直方图 + 顶部发光正态包络线（复刻 1733 棣莫弗 1→4→16→64→128 硬币演化）
 */
export function drawLiveSubdividingHistogram(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    progress: number; // 0..1 历经 5 档细分并在 0.72..1.0 绘出光滑包络线
    isLight?: boolean;
    curveLabel?: string;
  },
): void {
  const { x, y, w, h, progress, isLight = false, curveLabel = '钟形曲线' } = opts;
  const p = clamp01(progress);
  const tiers = [2, 5, 13, 27, 45];
  const tierIdx = Math.min(tiers.length - 1, Math.floor(p * tiers.length));
  const bins = tiers[tierIdx];
  const barW = w / bins;

  ctx.save();
  for (let i = 0; i < bins; i += 1) {
    const u = (i + 0.5) / bins;
    const z = (u - 0.5) * 6.0;
    const bell = Math.exp(-0.5 * z * z);
    const bh = bell * h * 0.92;
    const bx = x + i * barW;
    const by = y + h - bh;

    const grad = ctx.createLinearGradient(0, by, 0, y + h);
    if (isLight) {
      grad.addColorStop(0, 'rgba(15, 118, 110, 0.78)');
      grad.addColorStop(1, 'rgba(15, 118, 110, 0.14)');
    } else {
      grad.addColorStop(0, 'rgba(230, 195, 120, 0.78)');
      grad.addColorStop(1, 'rgba(230, 195, 120, 0.12)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(bx + 1.5, by, Math.max(2, barW - 3), bh);
  }

  // 后段沿柱顶描出平滑发光包络曲线
  const envP = smoothstep(0.62, 0.96, p);
  if (envP > 0.02) {
    ctx.strokeStyle = isLight ? '#B45309' : '#FFF1C2';
    ctx.lineWidth = 3.6;
    ctx.shadowColor = isLight ? 'rgba(180, 83, 9, 0.35)' : 'rgba(255, 241, 194, 0.8)';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    const maxI = Math.max(2, Math.floor(80 * envP));
    for (let i = 0; i <= maxI; i += 1) {
      const u = i / 80;
      const z = (u - 0.5) * 6.0;
      const px = x + u * w;
      const py = y + h - Math.exp(-0.5 * z * z) * h * 0.93;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    if (envP > 0.7 && curveLabel) {
      ctx.shadowBlur = 0;
      ctx.font = '700 30px "Noto Serif SC", serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = isLight ? '#B45309' : '#E6C378';
      ctx.fillText(curveLabel, x + w * 0.68, y + h * 0.32);
    }
  }
  ctx.restore();
}

/**
 * 9. 渐进式贝塞尔因果/概率分叉树（复刻 1654 帕斯卡 16 未来分支 + 唯一红光路径高亮）
 */
export function drawLiveBranchingTree(
  ctx: CanvasRenderingContext2D,
  opts: {
    x: number;
    y: number;
    w: number;
    h: number;
    depth?: number; // 默认 4 层 -> 16 末端
    progress: number; // 0..1 逐层生长进度
    highlightBottomPath?: boolean;
    mainColor?: string;
    highlightColor?: string;
  },
): void {
  const {
    x,
    y,
    w,
    h,
    depth = 4,
    progress,
    highlightBottomPath = true,
    mainColor = 'rgba(230, 195, 120, 0.62)',
    highlightColor = '#E05344',
  } = opts;
  const p = clamp01(progress);
  const colW = w / depth;

  ctx.save();
  for (let d = 0; d < depth; d += 1) {
    const levelP = smoothstep(d / depth, (d + 0.95) / depth, p);
    if (levelP <= 0.01) continue;
    const nodes = 1 << d;
    const x0 = x + d * colW;
    const x1 = x + (d + 1) * colW;
    const xDraw = lerp(x0, x1, easeOutCubic(levelP));

    for (let i = 0; i < nodes; i += 1) {
      const y0 = y + ((i + 0.5) / nodes) * h;
      for (let child = 0; child < 2; child += 1) {
        const cIdx = i * 2 + child;
        const y1 = y + ((cIdx + 0.5) / (nodes * 2)) * h;
        const isBottom = highlightBottomPath && i === nodes - 1 && child === 1;

        ctx.strokeStyle = isBottom ? highlightColor : mainColor;
        ctx.lineWidth = isBottom ? 3.8 : 1.7;
        ctx.shadowColor = isBottom ? highlightColor : 'transparent';
        ctx.shadowBlur = isBottom ? 12 : 0;

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        const mx = lerp(x0, xDraw, 0.5);
        const yEnd = lerp(y0, y1, easeOutCubic(levelP));
        ctx.bezierCurveTo(mx, y0, mx, yEnd, xDraw, yEnd);
        ctx.stroke();
      }
      // 节点亮圆点
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFF7E6';
      ctx.beginPath();
      ctx.arc(x0, y0, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * 10. 固定种子物理高尔顿钉板模拟器（复刻 1873 百颗金珠沿三角钉阵碰撞下落并实时堆叠出正态柱图）
 */
export function drawGaltonSimulation(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    w: number;
    h: number;
    progress: number; // 0..1 掉落与堆叠进度
    rows?: number;
    beadCount?: number;
    seed?: number;
    beadColor?: string;
    isLight?: boolean;
  },
): void {
  const {
    cx,
    cy,
    w,
    h,
    progress,
    rows = 10,
    beadCount = 160,
    seed = 1873,
    beadColor = '#E6C378',
    isLight = false,
  } = opts;
  const p = clamp01(progress);
  const rand = seededRandV8(seed);
  const topY = cy - h * 0.44;
  const pegBotY = cy + h * 0.05;
  const floorY = cy + h * 0.45;
  const pegSpanX = w * 0.72;
  const dx = pegSpanX / (rows + 1);
  const dy = (pegBotY - topY) / rows;

  ctx.save();
  // 外框与槽隔板
  ctx.strokeStyle = isLight ? 'rgba(20, 33, 49, 0.25)' : 'rgba(230, 195, 120, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 14);
  ctx.stroke();

  // 绘制三角形金属钉阵
  ctx.fillStyle = isLight ? '#475569' : 'rgba(230, 195, 120, 0.65)';
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c <= r; c += 1) {
      const px = cx + (c - r * 0.5) * dx;
      const py = topY + r * dy;
      ctx.beginPath();
      ctx.arc(px, py, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 槽隔板线
  const bins = rows + 1;
  ctx.strokeStyle = isLight ? 'rgba(20, 33, 49, 0.16)' : 'rgba(230, 195, 120, 0.22)';
  ctx.lineWidth = 1.4;
  for (let b = 0; b <= bins; b += 1) {
    const bx = cx + (b - bins * 0.5) * dx;
    ctx.beginPath();
    ctx.moveTo(bx, pegBotY + 12);
    ctx.lineTo(bx, floorY);
    ctx.stroke();
  }

  // 固定种子逐珠模拟碰撞路径与槽内落位
  const binCounts = new Array<number>(bins).fill(0);
  const beadR = Math.max(3.2, Math.min(5.2, dx * 0.19));

  for (let k = 0; k < beadCount; k += 1) {
    const turns: number[] = [];
    let pos = 0;
    for (let r = 0; r < rows; r += 1) {
      const dir = rand() < 0.5 ? -0.5 : 0.5;
      pos += dir;
      turns.push(pos);
    }
    const finalBin = Math.max(0, Math.min(bins - 1, Math.round(pos + rows * 0.5)));
    const launchT = (k / beadCount) * 0.72;
    const fallDur = 0.26;
    const localT = (p - launchT) / fallDur;
    if (localT < 0) continue;

    ctx.fillStyle = beadColor;
    if (localT >= 1) {
      const stackIdx = binCounts[finalBin];
      binCounts[finalBin] += 1;
      const colSub = stackIdx % 2;
      const rowSub = Math.floor(stackIdx / 2);
      const bx = cx + (finalBin - (bins - 1) * 0.5) * dx + (colSub - 0.5) * beadR * 1.9;
      const by = floorY - beadR - rowSub * beadR * 1.95;
      ctx.beginPath();
      ctx.arc(bx, by, beadR, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const rowFloat = localT * rows;
      const r0 = Math.min(rows - 1, Math.floor(rowFloat));
      const frac = rowFloat - r0;
      const prevPos = r0 === 0 ? 0 : turns[r0 - 1];
      const curPos = turns[r0];
      const bx = cx + lerp(prevPos, curPos, easeOutCubic(frac)) * dx;
      const by = topY + (r0 + frac) * dy;
      ctx.beginPath();
      ctx.arc(bx, by, beadR * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * 11. 材质微质感台面与电影级暗角聚光（同时服务深色暗房与浅色宣纸/青绿舞台，彻底告别扁平 PPT 塑料感）
 */
export function drawTactileStageFinish(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sec: number,
  opts: {
    isLight: boolean;
    horizonYRatio?: number; // 若传入如 0.72，绘制柔和物理台面地平线
    vignetteStrength?: number;
  },
): void {
  const { isLight, horizonYRatio, vignetteStrength = 0.22 } = opts;

  ctx.save();
  // 可选微光物理台面（复刻《运气的形状》3D 骰子落地桌面质感）
  if (horizonYRatio !== undefined) {
    const hy = h * horizonYRatio;
    const tableGrad = ctx.createLinearGradient(0, hy, 0, h);
    if (isLight) {
      tableGrad.addColorStop(0, 'rgba(20, 33, 49, 0.055)');
      tableGrad.addColorStop(1, 'rgba(20, 33, 49, 0.01)');
    } else {
      tableGrad.addColorStop(0, 'rgba(255, 240, 210, 0.055)');
      tableGrad.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
    }
    ctx.fillStyle = tableGrad;
    ctx.fillRect(0, hy, w, h - hy);

    ctx.strokeStyle = isLight ? 'rgba(20, 33, 49, 0.14)' : 'rgba(230, 195, 120, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, hy);
    ctx.lineTo(w, hy);
    ctx.stroke();
  }

  // 柔和镜头暗角聚光（Vignette）把视线牢牢聚焦到舞台中心
  const vg = ctx.createRadialGradient(w * 0.5, h * 0.44, Math.min(w, h) * 0.26, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.62);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(
    1,
    isLight
      ? `rgba(42, 34, 24, ${(vignetteStrength * 0.55).toFixed(3)})`
      : `rgba(2, 4, 9, ${(vignetteStrength * 1.4).toFixed(3)})`,
  );
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);

  // 克制确定性胶片/宣纸微粒噪点（不闪烁、增加印刷级细腻质感）
  ctx.fillStyle = isLight ? 'rgba(72, 56, 36, 0.045)' : 'rgba(248, 240, 224, 0.045)';
  for (let i = 0; i < 64; i += 1) {
    const gx = noise2D('film_gx', i * 1.13, Math.floor(sec * 8) * 0.17) * w;
    const gy = noise2D('film_gy', i * 2.07, Math.floor(sec * 8) * 0.13) * h;
    ctx.fillRect(gx, gy, 2, 2);
  }
  ctx.restore();
}

/**
 * 12. 空间平滑让位辅助器（复刻高尔顿钉板由居中滑向左侧给右侧金句腾出舞台）
 */
export function evaluateSpatialShift(
  progress: number,
  from: { x: number; y: number; scale: number },
  to: { x: number; y: number; scale: number },
): { x: number; y: number; scale: number } {
  const k = easeInOutCubic(clamp01(progress));
  return {
    x: lerp(from.x, to.x, k),
    y: lerp(from.y, to.y, k),
    scale: lerp(from.scale, to.scale, k),
  };
}
