import { BRAESS_COLORS, BRAESS_HEIGHT, BRAESS_WIDTH } from './constants';

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface StarDot {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  vx: number;
  vy: number;
}

const NIGHT_STARS: StarDot[] = (() => {
  const rng = mulberry32(681990);
  const arr: StarDot[] = [];
  for (let i = 0; i < 90; i++) {
    arr.push({
      x: rng() * BRAESS_WIDTH,
      y: rng() * BRAESS_HEIGHT,
      r: 0.7 + rng() * 1.5,
      phase: rng() * Math.PI * 2,
      speed: 0.5 + rng() * 1.2,
      vx: (rng() - 0.5) * 4.5,
      vy: -1.2 - rng() * 2.8,
    });
  }
  return arr;
})();

export function drawBraessBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number
): void {
  const bg = ctx.createRadialGradient(
    BRAESS_WIDTH * 0.5,
    BRAESS_HEIGHT * 0.42,
    80,
    BRAESS_WIDTH * 0.5,
    BRAESS_HEIGHT * 0.5,
    BRAESS_WIDTH * 0.75
  );
  bg.addColorStop(0, BRAESS_COLORS.bgCenter);
  bg.addColorStop(1, BRAESS_COLORS.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, BRAESS_WIDTH, BRAESS_HEIGHT);

  // Faint urban grid map lines across hero canvas zone (y: 120..700)
  ctx.save();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.045)';
  ctx.lineWidth = 1;
  for (let gx = 120; gx <= 1800; gx += 120) {
    ctx.beginPath();
    ctx.moveTo(gx, 115);
    ctx.lineTo(gx, 700);
    ctx.stroke();
  }
  for (let gy = 140; gy <= 680; gy += 90) {
    ctx.beginPath();
    ctx.moveTo(120, gy);
    ctx.lineTo(1800, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Gentle drifting cosmic embers
  for (let i = 0; i < NIGHT_STARS.length; i++) {
    const s = NIGHT_STARS[i];
    const sx = (s.x + s.vx * sec + BRAESS_WIDTH) % BRAESS_WIDTH;
    const sy = (s.y + s.vy * sec + BRAESS_HEIGHT) % BRAESS_HEIGHT;
    const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(sec * s.speed + s.phase));
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 7 === 0
        ? `rgba(252, 211, 77, ${(0.22 * tw).toFixed(3)})`
        : `rgba(186, 230, 253, ${(0.17 * tw).toFixed(3)})`;
    ctx.fill();
  }
}

export function drawPanelCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor = 'rgba(125, 211, 252, 0.28)',
  fillColor = 'rgba(11, 16, 36, 0.86)',
  radius = 22
): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = borderColor;
  ctx.stroke();
  ctx.restore();
}

export function drawPillText(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  textColor: string,
  bgColor: string,
  borderColor: string,
  fontSize = 26
): void {
  ctx.save();
  ctx.font = `700 ${fontSize}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`;
  const metrics = ctx.measureText(text);
  const boxW = metrics.width + 44;
  const boxH = fontSize + 18;
  ctx.beginPath();
  ctx.roundRect(x - boxW * 0.5, y - boxH * 0.5, boxW, boxH, boxH * 0.5);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

export function drawTinyCar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  bodyColor: string,
  sec: number,
  isJammed = false,
  tag?: string,
  tagOffsetY = -32
): void {
  ctx.save();
  ctx.translate(x, y);

  // Subtle jitter when stuck in red traffic
  if (isJammed) {
    ctx.translate(Math.sin(sec * 18 + x) * 0.8, 0);
  }

  ctx.save();
  ctx.rotate(angle);

  // Headlight beam cone in front
  if (!isJammed) {
    const beam = ctx.createLinearGradient(12, 0, 32, 0);
    beam.addColorStop(0, 'rgba(254, 240, 138, 0.42)');
    beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(12, -5);
    ctx.lineTo(32, -12);
    ctx.lineTo(32, 12);
    ctx.lineTo(12, 5);
    ctx.closePath();
    ctx.fill();
  }

  // Car body pill
  ctx.beginPath();
  ctx.roundRect(-14, -8, 28, 16, 5);
  ctx.fillStyle = bodyColor;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.stroke();

  // Windshield strip
  ctx.beginPath();
  ctx.roundRect(1, -5.5, 6, 11, 2);
  ctx.fillStyle = '#0F172A';
  ctx.fill();

  // Glowing brake tail lights on rear when jammed!
  if (isJammed) {
    const blink = 0.55 + 0.45 * Math.sin(sec * 8 + x * 0.1);
    ctx.fillStyle = `rgba(251, 113, 133, ${blink.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(-14, -5, 3.8, 0, Math.PI * 2);
    ctx.arc(-14, 5, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  if (tag) {
    drawPillText(
      ctx,
      0,
      tagOffsetY,
      tag,
      '#FFFFFF',
      'rgba(244, 63, 94, 0.92)',
      '#FDA4AF',
      22
    );
  }

  ctx.restore();
}

export interface RoadMapConfig {
  cx: number;
  cy: number;
  w: number;
  h: number;
  sec: number;
  northBridgeMin: number;
  southBridgeMin: number;
  wideRoadMin: number;
  shortcutMin: number;
  showShortcut: boolean;
  shortcutBuildPct: number; // 0..1
  shortcutMode: 'none' | 'gold' | 'river';
  trafficPattern: 'split' | 'all_shortcut' | 'wang_detour' | 'rebalanced';
  jamRatio: number; // 0 (smooth green) -> 1 (bright crimson jam)
  highlightWang?: boolean;
  hideLabels?: boolean;
}

export function drawCityRoadNetwork(
  ctx: CanvasRenderingContext2D,
  cfg: RoadMapConfig
): void {
  const {
    cx,
    cy,
    w,
    h,
    sec,
    northBridgeMin,
    southBridgeMin,
    wideRoadMin,
    shortcutMin,
    showShortcut,
    shortcutBuildPct,
    shortcutMode,
    trafficPattern,
    jamRatio,
    highlightWang = false,
    hideLabels = false,
  } = cfg;

  const S = { x: cx - w * 0.5, y: cy };
  const A = { x: cx, y: cy - h * 0.5 };
  const B = { x: cx, y: cy + h * 0.5 };
  const E = { x: cx + w * 0.5, y: cy };

  const narrowCol =
    jamRatio > 0.65
      ? BRAESS_COLORS.crimson
      : jamRatio > 0.25
        ? BRAESS_COLORS.orange
        : BRAESS_COLORS.emerald;
  const wideCol =
    trafficPattern === 'all_shortcut' ? '#334155' : BRAESS_COLORS.emerald;

  // Helper to draw a styled highway edge
  const drawEdge = (
    p1: { x: number; y: number },
    p2: { x: number; y: number },
    stroke: string,
    lineW: number,
    dashed = false
  ) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineCap = 'round';
    ctx.lineWidth = lineW + 10;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.stroke();

    ctx.lineWidth = lineW;
    ctx.strokeStyle = stroke;
    if (dashed) ctx.setLineDash([12, 12]);
    ctx.stroke();
    ctx.restore();
  };

  // Wide avenues (thicker, super steady green)
  drawEdge(A, E, wideCol, 16, false);
  drawEdge(S, B, wideCol, 16, false);

  // Narrow old bridges (thinner, turn bright red when everyone jams them!)
  drawEdge(S, A, narrowCol, 10, false);
  drawEdge(B, E, narrowCol, 10, false);

  // Middle vertical link (Shortcut bridge OR demolished into Cheonggyecheon blue river!)
  if (showShortcut && shortcutBuildPct > 0.01) {
    const midEndY = lerp(A.y, B.y, shortcutBuildPct);
    if (shortcutMode === 'river') {
      // Beautiful flowing blue river park replacing the demolished highway!
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(A.x, A.y + 18);
      for (let ry = A.y + 18; ry <= B.y - 18; ry += 8) {
        const wave = Math.sin(sec * 2.8 + ry * 0.05) * 8;
        ctx.lineTo(A.x + wave, ry);
      }
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.stroke();
      ctx.lineWidth = 10;
      ctx.strokeStyle = BRAESS_COLORS.cyanBright;
      ctx.stroke();
      ctx.restore();
    } else {
      drawEdge(
        A,
        { x: A.x, y: midEndY },
        jamRatio > 0.65 ? BRAESS_COLORS.crimson : BRAESS_COLORS.goldBright,
        12,
        true
      );
    }
  }

  // Animated car fleet! Deterministic smooth loops!
  const drawCarOnEdge = (
    p1: { x: number; y: number },
    p2: { x: number; y: number },
    tNorm: number,
    col: string,
    jammed: boolean,
    tag?: string,
    tagOffsetY = -32
  ) => {
    const x = lerp(p1.x, p2.x, tNorm);
    const y = lerp(p1.y, p2.y, tNorm);
    const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    drawTinyCar(ctx, x, y, ang, col, sec, jammed, tag, tagOffsetY);
  };

  if (trafficPattern === 'split' || trafficPattern === 'rebalanced') {
    const speed = 0.28;
    for (let i = 0; i < 8; i++) {
      const pNorth = (sec * speed + i / 8) % 1;
      if (pNorth < 0.45) {
        drawCarOnEdge(S, A, pNorth / 0.45, BRAESS_COLORS.emerald, false);
      } else {
        drawCarOnEdge(A, E, (pNorth - 0.45) / 0.55, BRAESS_COLORS.emerald, false);
      }
      const pSouth = (sec * speed + (i + 0.5) / 8) % 1;
      if (pSouth < 0.55) {
        drawCarOnEdge(S, B, pSouth / 0.55, BRAESS_COLORS.cyanBright, false);
      } else {
        drawCarOnEdge(B, E, (pSouth - 0.55) / 0.45, BRAESS_COLORS.cyanBright, false);
      }
    }
  } else {
    // Cars crowding onto S -> A -> B -> E shortcut!
    const speed = lerp(0.32, 0.11, jamRatio);
    const isJammed = jamRatio > 0.45;
    const carColor = isJammed ? '#FDA4AF' : BRAESS_COLORS.goldBright;
    for (let i = 0; i < 15; i++) {
      const p = (sec * speed + i / 15) % 1;
      if (p < 0.42) {
        drawCarOnEdge(S, A, p / 0.42, carColor, isJammed);
      } else if (p < 0.58) {
        drawCarOnEdge(A, B, (p - 0.42) / 0.16, carColor, isJammed);
      } else {
        drawCarOnEdge(B, E, (p - 0.58) / 0.42, carColor, isJammed);
      }
    }

    // Special red test car ("小王") trying the old North Wide road A -> E (takes 85m!)
    if (highlightWang) {
      const wp = (sec * 0.18) % 1;
      if (wp < 0.45) {
        drawCarOnEdge(S, A, wp / 0.45, '#F43F5E', true, '小王试老路', 36);
      } else {
        drawCarOnEdge(
          A,
          E,
          (wp - 0.45) / 0.55,
          '#F43F5E',
          true,
          '小王: 85分!',
          36
        );
      }
    }
  }

  // City Origin / Junction / Destination Nodes
  const nodes = [
    { pt: S, title: '城西出发', col: BRAESS_COLORS.cyanBright },
    { pt: E, title: '公司打卡', col: BRAESS_COLORS.emerald },
  ];
  for (const n of nodes) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(n.pt.x, n.pt.y, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = n.col;
    ctx.stroke();
    ctx.restore();

    if (!hideLabels) {
      ctx.font = '800 28px "Noto Sans SC", sans-serif';
      ctx.fillStyle = BRAESS_COLORS.textMain;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(n.title, n.pt.x, n.pt.y + 36);
    }
  }

  for (const j of [
    { pt: A, title: '北路口' },
    { pt: B, title: '南路口' },
  ]) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(j.pt.x, j.pt.y, 14, 0, Math.PI * 2);
    ctx.fillStyle = BRAESS_COLORS.goldBright;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0F172A';
    ctx.stroke();
    if (!hideLabels) {
      ctx.font = '700 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = BRAESS_COLORS.textSub;
      ctx.textAlign = 'center';
      ctx.textBaseline = j.pt === A ? 'bottom' : 'top';
      ctx.fillText(
        j.title,
        j.pt.x,
        j.pt === A ? j.pt.y - 22 : j.pt.y + 22
      );
    }
    ctx.restore();
  }

  // Clear offset time labels along each segment (never covering road cars!)
  if (!hideLabels) {
    const midSA = { x: (S.x + A.x) * 0.5 - 76, y: (S.y + A.y) * 0.5 - 40 };
    const midAE = { x: (A.x + E.x) * 0.5 + 86, y: (A.y + E.y) * 0.5 - 52 };
    const midSB = { x: (S.x + B.x) * 0.5 - 76, y: (S.y + B.y) * 0.5 + 42 };
    const midBE = { x: (B.x + E.x) * 0.5 + 76, y: (B.y + E.y) * 0.5 + 42 };

    drawPillText(
      ctx,
      midSA.x,
      midSA.y,
      `北窄桥 · ${Math.round(northBridgeMin)}分`,
      '#FFFFFF',
      jamRatio > 0.65 ? 'rgba(190, 18, 60, 0.92)' : 'rgba(15, 23, 42, 0.9)',
      narrowCol,
      24
    );
    drawPillText(
      ctx,
      midAE.x,
      midAE.y,
      `北宽路 · 稳走${Math.round(wideRoadMin)}分`,
      '#FFFFFF',
      'rgba(15, 23, 42, 0.9)',
      wideCol,
      24
    );
    drawPillText(
      ctx,
      midSB.x,
      midSB.y,
      `南宽路 · 稳走${Math.round(wideRoadMin)}分`,
      '#FFFFFF',
      'rgba(15, 23, 42, 0.9)',
      wideCol,
      24
    );
    drawPillText(
      ctx,
      midBE.x,
      midBE.y,
      `南窄桥 · ${Math.round(southBridgeMin)}分`,
      '#FFFFFF',
      jamRatio > 0.65 ? 'rgba(190, 18, 60, 0.92)' : 'rgba(15, 23, 42, 0.9)',
      narrowCol,
      24
    );

    if (showShortcut && shortcutBuildPct > 0.85) {
      if (shortcutMode === 'river') {
        drawPillText(
          ctx,
          A.x,
          cy,
          '拆桥变蓝河公园',
          '#0F172A',
          BRAESS_COLORS.cyanBright,
          '#FFFFFF',
          24
        );
      } else {
        drawPillText(
          ctx,
          A.x,
          cy,
          `超级捷径 · ${shortcutMin}分`,
          '#0F172A',
          BRAESS_COLORS.goldBright,
          '#FFFFFF',
          24
        );
      }
    }
  }
}
