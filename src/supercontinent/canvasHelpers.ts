import { SCBackdropMood, SC_COLORS, SC_HEIGHT, SC_WIDTH } from './palette';

export interface SCImageMap {
  pangaea200?: HTMLImageElement;
  pangaeaUltima?: HTMLImageElement;
  driftContour?: HTMLImageElement;
  apolloEarth?: HTMLImageElement;
  worldMap?: HTMLImageElement;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp01(t);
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

export function easeOutBack(t: number, overshoot = 1.55): number {
  const c = clamp01(t) - 1;
  return 1 + (overshoot + 1) * c * c * c + overshoot * c * c;
}

/**
 * Disney two-phase Anticipation -> Acceleration -> Overshoot Settle
 */
export function anticipationCurve(t: number, pullback = 0.12): number {
  const x = clamp01(t);
  if (x < 0.25) {
    return -pullback * Math.sin((x / 0.25) * Math.PI);
  }
  return easeOutCubic((x - 0.25) / 0.75);
}

export function dampedWave(t: number, freq = 16, decay = 4.4): number {
  if (t <= 0) return 0;
  return Math.sin(t * freq) * Math.exp(-t * decay);
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface CameraState {
  zoom: number;
  panX: number;
  panY: number;
  shakeX?: number;
  shakeY?: number;
}

export function applyCamera(
  ctx: CanvasRenderingContext2D,
  cam: CameraState,
  fn: () => void
): void {
  ctx.save();
  ctx.translate(
    SC_WIDTH * 0.5 + cam.panX + (cam.shakeX ?? 0),
    SC_HEIGHT * 0.5 + cam.panY + (cam.shakeY ?? 0)
  );
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-SC_WIDTH * 0.5, -SC_HEIGHT * 0.5);
  fn();
  ctx.restore();
}

const COSMIC_STARS = (() => {
  const rng = mulberry32(2500001);
  return Array.from({ length: 145 }, (_, i) => ({
    x: rng() * SC_WIDTH,
    y: rng() * SC_HEIGHT,
    depth: 0.3 + rng() * 0.9,
    r: 0.8 + rng() * 1.6,
    phase: rng() * Math.PI * 2,
    speed: 0.45 + rng() * 1.35,
    gold: i % 8 === 0,
  }));
})();

export function drawCosmicStage(
  ctx: CanvasRenderingContext2D,
  sec: number,
  mood: SCBackdropMood = 'ocean_blue',
  driftContour?: HTMLImageElement,
  contourAlpha = 0.05
): void {
  const bg = ctx.createRadialGradient(
    SC_WIDTH * 0.5,
    SC_HEIGHT * 0.46,
    50,
    SC_WIDTH * 0.5,
    SC_HEIGHT * 0.5,
    SC_WIDTH * 0.85
  );
  if (mood === 'inferno_red') {
    bg.addColorStop(0, '#220C14');
    bg.addColorStop(0.55, '#0F0814');
    bg.addColorStop(1, SC_COLORS.bgDeep);
  } else if (mood === 'tectonic_amber') {
    bg.addColorStop(0, '#1C1414');
    bg.addColorStop(0.55, '#0C0B1B');
    bg.addColorStop(1, SC_COLORS.bgDeep);
  } else if (mood === 'storm_teal') {
    bg.addColorStop(0, '#091E36');
    bg.addColorStop(0.55, '#061124');
    bg.addColorStop(1, SC_COLORS.bgDeep);
  } else if (mood === 'serene_gold') {
    bg.addColorStop(0, '#101A36');
    bg.addColorStop(0.65, '#070C1D');
    bg.addColorStop(1, SC_COLORS.bgDeep);
  } else {
    bg.addColorStop(0, SC_COLORS.bgSpace);
    bg.addColorStop(1, SC_COLORS.bgDeep);
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SC_WIDTH, SC_HEIGHT);

  // Faint tectonic contour watermark on dark void
  if (
    contourAlpha > 0.005 &&
    driftContour &&
    driftContour.complete &&
    driftContour.naturalWidth > 0
  ) {
    ctx.save();
    ctx.globalAlpha = contourAlpha;
    ctx.globalCompositeOperation = 'screen';
    const dw = SC_WIDTH * 0.86;
    const dh = (dw * driftContour.naturalHeight) / driftContour.naturalWidth;
    ctx.drawImage(
      driftContour,
      (SC_WIDTH - dw) * 0.5,
      (SC_HEIGHT - dh) * 0.48,
      dw,
      dh
    );
    ctx.restore();
  }

  // Slow orbital latitude/longitude astrolabe rings
  ctx.save();
  ctx.translate(SC_WIDTH * 0.5, SC_HEIGHT * 0.46);
  ctx.rotate(sec * 0.01);
  ctx.strokeStyle =
    mood === 'inferno_red'
      ? 'rgba(244, 63, 94, 0.07)'
      : 'rgba(125, 211, 252, 0.055)';
  ctx.lineWidth = 1.3;
  for (const r of [310, 460, 620]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  for (const s of COSMIC_STARS) {
    const sx = (s.x - sec * 3.0 * s.depth + SC_WIDTH * 4) % SC_WIDTH;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(sec * s.speed + s.phase));
    ctx.beginPath();
    ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = s.gold
      ? `rgba(252, 211, 77, ${(0.36 * tw).toFixed(3)})`
      : `rgba(226, 232, 240, ${(0.26 * tw).toFixed(3)})`;
    ctx.fill();
  }
}

/**
 * 7-Continent Stylized Geometry in Normalized Globe Space ([-1..1])
 * Morphs cleanly from modern scattered layout -> docked Central Supercontinent.
 */
interface ContinentSpec {
  id: string;
  label: string;
  poly: Array<[number, number]>; // centered local polygon normalized
  spreadPos: [number, number];
  spreadRot: number;
  mergedPos: [number, number];
  mergedRot: number;
}

export const CONTINENT_SPECS: ContinentSpec[] = [
  {
    id: 'NA',
    label: '北美',
    poly: [
      [-0.19, -0.14],
      [-0.04, -0.22],
      [0.14, -0.16],
      [0.18, -0.02],
      [0.06, 0.09],
      [-0.04, 0.19],
      [-0.14, 0.06],
    ],
    spreadPos: [-0.46, -0.26],
    spreadRot: -0.08,
    mergedPos: [-0.21, -0.19],
    mergedRot: 0.14,
  },
  {
    id: 'SA',
    label: '南美',
    poly: [
      [-0.09, -0.19],
      [0.08, -0.14],
      [0.14, -0.02],
      [0.07, 0.12],
      [-0.02, 0.25],
      [-0.09, 0.08],
      [-0.11, -0.08],
    ],
    spreadPos: [-0.30, 0.25],
    spreadRot: 0.05,
    mergedPos: [-0.14, 0.19],
    mergedRot: -0.06,
  },
  {
    id: 'AF',
    label: '非洲',
    poly: [
      [-0.13, -0.17],
      [0.05, -0.18],
      [0.16, -0.06],
      [0.13, 0.08],
      [0.04, 0.24],
      [-0.06, 0.14],
      [-0.14, -0.02],
    ],
    spreadPos: [0.04, 0.10],
    spreadRot: 0.0,
    mergedPos: [0.02, 0.10],
    mergedRot: 0.02,
  },
  {
    id: 'EU',
    label: '欧亚',
    poly: [
      [-0.25, -0.08],
      [-0.06, -0.20],
      [0.16, -0.18],
      [0.31, -0.06],
      [0.24, 0.11],
      [0.06, 0.14],
      [-0.16, 0.10],
    ],
    spreadPos: [0.28, -0.26],
    spreadRot: 0.04,
    mergedPos: [0.16, -0.17],
    mergedRot: -0.10,
  },
  {
    id: 'IN',
    label: '印度',
    poly: [
      [-0.08, -0.08],
      [0.09, -0.07],
      [0.06, 0.08],
      [-0.01, 0.13],
    ],
    spreadPos: [0.27, 0.06],
    spreadRot: -0.15,
    mergedPos: [0.18, 0.06],
    mergedRot: 0.12,
  },
  {
    id: 'AU',
    label: '澳洲',
    poly: [
      [-0.13, -0.07],
      [0.06, -0.11],
      [0.15, -0.01],
      [0.09, 0.10],
      [-0.08, 0.08],
    ],
    spreadPos: [0.54, 0.30],
    spreadRot: 0.0,
    mergedPos: [0.26, 0.25],
    mergedRot: -0.28,
  },
  {
    id: 'AN',
    label: '南极',
    poly: [
      [-0.22, -0.06],
      [0.0, -0.10],
      [0.22, -0.04],
      [0.16, 0.08],
      [-0.14, 0.09],
    ],
    spreadPos: [0.02, 0.64],
    spreadRot: 0.0,
    mergedPos: [0.03, 0.39],
    mergedRot: -0.04,
  },
];

export interface MorphGlobeOpts {
  cx: number;
  cy: number;
  radius: number;
  mergeProg: number; // 0 = modern 7 continents, 1 = 1 unified supercontinent
  sec: number;
  showForceVectors?: boolean;
  sutureGlow?: number; // 0..1 glowing mountain scar between fused plates
  infernoHeat?: number; // 0..1 interior 50°C glow inside supercontinent core
  habitableShrink?: number; // 0..1 emphasizes green strip shrinking to 8%-16% outer rim
  hideLabels?: boolean;
  viewAngleOcean?: boolean; // rotates globe to Panthalassa mega-ocean view
}

export function drawMorphingContinentsGlobe(
  ctx: CanvasRenderingContext2D,
  opts: MorphGlobeOpts
): void {
  const {
    cx,
    cy,
    radius,
    mergeProg,
    sec,
    showForceVectors = false,
    sutureGlow = 0,
    infernoHeat = 0,
    habitableShrink = 0,
    hideLabels = false,
    viewAngleOcean = false,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);

  // Atmosphere Rayleigh scattering glow
  const haloColor =
    infernoHeat > 0.45
      ? 'rgba(244, 63, 94, 0.28)'
      : 'rgba(56, 189, 248, 0.28)';
  const halo = ctx.createRadialGradient(0, 0, radius * 0.82, 0, 0, radius * 1.32);
  halo.addColorStop(0, haloColor);
  halo.addColorStop(0.55, 'rgba(56, 189, 248, 0.10)');
  halo.addColorStop(1, 'rgba(4, 7, 18, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.32, 0, Math.PI * 2);
  ctx.fill();

  // Clip sphere interior
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();

  // Deep abyssal Panthalassa ocean gradient
  const oc = ctx.createRadialGradient(
    -radius * 0.28,
    -radius * 0.25,
    radius * 0.1,
    0,
    0,
    radius * 1.05
  );
  oc.addColorStop(0, '#0C4A6E');
  oc.addColorStop(0.55, '#072A4D');
  oc.addColorStop(1, '#031126');
  ctx.fillStyle = oc;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  // Latitude / Longitude graticule lines subtly drifting
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.14)';
  ctx.lineWidth = 1.2;
  for (const lat of [-0.6, -0.3, 0, 0.3, 0.6]) {
    const yy = lat * radius;
    const hw = Math.sqrt(Math.max(0, 1 - lat * lat)) * radius;
    ctx.beginPath();
    ctx.moveTo(-hw, yy);
    ctx.lineTo(hw, yy);
    ctx.stroke();
  }
  const lonOffset = viewAngleOcean ? 0.55 : 0;
  for (const l of [-0.6, -0.2, 0.2, 0.6]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(8, Math.abs(l + lonOffset * 0.2) * radius), radius, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (!viewAngleOcean) {
    const mp = clamp01(mergeProg);

    // Draw shallow continental shelf aura around each plate
    for (const c of CONTINENT_SPECS) {
      const px = lerp(c.spreadPos[0], c.mergedPos[0], mp) * radius;
      const py = lerp(c.spreadPos[1], c.mergedPos[1], mp) * radius;
      const rot = lerp(c.spreadRot, c.mergedRot, mp);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);

      ctx.beginPath();
      c.poly.forEach(([vx, vy], i) => {
        const sx = vx * radius;
        const sy = vy * radius;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.closePath();

      // Habitable fringe vs scorching interior fill
      if (habitableShrink > 0.05) {
        ctx.fillStyle = `rgba(153, 27, 27, ${(0.55 + habitableShrink * 0.38).toFixed(2)})`;
      } else if (infernoHeat > 0.05) {
        ctx.fillStyle = `rgba(217, 119, 6, ${(0.45 + infernoHeat * 0.45).toFixed(2)})`;
      } else {
        ctx.fillStyle = c.id === 'AN' ? '#CBD5E1' : '#1E6F5C';
      }
      ctx.fill();

      // Coastline border: lush emerald when fragmented, amber/emerald thin edge when baked
      ctx.lineWidth = habitableShrink > 0.3 ? 4.5 : 2.8;
      ctx.strokeStyle =
        habitableShrink > 0.3
          ? SC_COLORS.landEmerald
          : infernoHeat > 0.4
            ? '#FBBF24'
            : '#6EE7B7';
      ctx.stroke();
      ctx.restore();
    }

    // Supercontinent inland core inferno hotspot overlay (40-50°C center baked desert)
    if (infernoHeat > 0.02) {
      const hRadius = radius * lerp(0.18, 0.39, infernoHeat);
      const hg = ctx.createRadialGradient(
        radius * 0.02,
        -radius * 0.01,
        8,
        radius * 0.02,
        -radius * 0.01,
        hRadius
      );
      hg.addColorStop(0, `rgba(239, 68, 68, ${(infernoHeat * 0.94).toFixed(2)})`);
      hg.addColorStop(0.55, `rgba(245, 158, 11, ${(infernoHeat * 0.72).toFixed(2)})`);
      hg.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(radius * 0.02, -radius * 0.01, hRadius, 0, Math.PI * 2);
      ctx.fill();

      // Expanding isothermal rings
      ctx.strokeStyle = `rgba(254, 202, 202, ${(infernoHeat * 0.55).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      for (const frac of [0.45, 0.72, 0.95]) {
        ctx.beginPath();
        ctx.arc(radius * 0.02, -radius * 0.01, hRadius * frac, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // Glowing Central Pangaean Collision Mountain Sutures
    if (sutureGlow > 0.02) {
      ctx.save();
      ctx.globalAlpha = sutureGlow;
      ctx.strokeStyle = '#FCD34D';
      ctx.shadowColor = '#F59E0B';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 4.2;
      const sutures: Array<Array<[number, number]>> = [
        [[-0.18, -0.06], [-0.05, -0.10], [0.06, -0.04], [0.14, 0.03]],
        [[-0.08, -0.01], [-0.07, 0.14], [-0.03, 0.24]],
        [[0.08, -0.11], [0.17, -0.06], [0.19, 0.09]],
      ];
      for (const s of sutures) {
        ctx.beginPath();
        s.forEach(([x, y], i) => {
          if (i === 0) ctx.moveTo(x * radius, y * radius);
          else ctx.lineTo(x * radius, y * radius);
        });
        ctx.stroke();
      }
      ctx.restore();
    }

    // Vector force arrows showing plates slamming inward
    if (showForceVectors && mp < 0.92) {
      for (const c of CONTINENT_SPECS) {
        const x1 = lerp(c.spreadPos[0], c.mergedPos[0], mp * 0.6) * radius;
        const y1 = lerp(c.spreadPos[1], c.mergedPos[1], mp * 0.6) * radius;
        const x2 = c.mergedPos[0] * radius;
        const y2 = c.mergedPos[1] * radius;
        const dx = x2 - x1;
        const dy = y2 - y1;
        if (Math.hypot(dx, dy) > 22) {
          drawVelocityArrow(
            ctx,
            x1,
            y1,
            lerp(x1, x2, 0.72),
            lerp(y1, y2, 0.72),
            1,
            SC_COLORS.sunGold,
            3,
            true
          );
        }
      }
    }

    // Subtle crisp continent abbreviations / names
    if (!hideLabels) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Noto Sans SC", "PingFang SC", sans-serif';
      for (const c of CONTINENT_SPECS) {
        if (c.id === 'IN' && mp > 0.75) continue; // avoid overlap in dense suture core
        const px = lerp(c.spreadPos[0], c.mergedPos[0], mp) * radius;
        const py = lerp(c.spreadPos[1], c.mergedPos[1], mp) * radius;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
        ctx.fillText(c.label, px + 1.5, py + 1.5);
        ctx.fillStyle = c.id === 'AN' ? '#0F172A' : '#F8FAFC';
        ctx.fillText(c.label, px, py);
      }
    }
  } else {
    // Back hemisphere view: Massive Panthalassa Super-Ocean (~70% globe) with coastal rim hint
    ctx.strokeStyle = 'rgba(110, 231, 183, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-radius * 0.96, 0, radius * 0.56, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();

    // Flowing equatorial ocean gyres
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
    ctx.lineWidth = 2.5;
    for (let k = -2; k <= 2; k++) {
      const yy = k * radius * 0.25;
      const offset = ((sec * 42 + k * 55) % (radius * 1.4)) - radius * 0.7;
      ctx.beginPath();
      ctx.moveTo(offset - 60, yy);
      ctx.quadraticCurveTo(offset, yy - 12, offset + 75, yy);
      ctx.stroke();
    }
  }

  // Spherical limb shading for volumetric 3D illusion
  const shade = ctx.createRadialGradient(
    -radius * 0.32,
    -radius * 0.28,
    radius * 0.14,
    radius * 0.14,
    radius * 0.12,
    radius * 1.1
  );
  shade.addColorStop(0, 'rgba(255,255,255,0.06)');
  shade.addColorStop(0.58, 'rgba(3,10,28,0.16)');
  shade.addColorStop(1, 'rgba(2,5,16,0.78)');
  ctx.fillStyle = shade;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  ctx.restore(); // end sphere clip

  // Outer atmosphere crisp rim
  ctx.strokeStyle =
    infernoHeat > 0.45 ? SC_COLORS.infernoRed : SC_COLORS.oceanCyan;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Archival Paleogeographic Plate with optional moving Golden Micro-Loupe
 */
export function drawArchivalMapPlate(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number,
  caption: string,
  progress: number,
  loupePosNorm?: { x: number; y: number; r: number; label: string }
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  ctx.save();
  ctx.globalAlpha *= p;
  ctx.translate(cx, cy);
  const scale = lerp(0.92, 1.0, easeOutCubic(p));
  ctx.scale(scale, scale);

  const iw = img && img.naturalWidth > 0 ? img.naturalWidth : 1280;
  const ih = img && img.naturalHeight > 0 ? img.naturalHeight : 640;
  const fit = Math.min(maxW / iw, maxH / ih);
  const drawW = iw * fit;
  const drawH = ih * fit;

  // Museum dark gold frame shadow & backing
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 32;
  ctx.fillStyle = '#091124';
  ctx.beginPath();
  ctx.roundRect(-drawW * 0.5 - 16, -drawH * 0.5 - 16, drawW + 32, drawH + 62, 14);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = 'rgba(252, 211, 77, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-drawW * 0.5, -drawH * 0.5, drawW, drawH, 6);
    ctx.clip();
    ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);

    // Optical Golden Loupe Zoom inspecting coastal fit
    if (loupePosNorm) {
      const lx = -drawW * 0.5 + loupePosNorm.x * drawW;
      const ly = -drawH * 0.5 + loupePosNorm.y * drawH;
      const lr = loupePosNorm.r;
      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.clip();
      const mag = 1.65;
      ctx.drawImage(
        img,
        -drawW * 0.5 - lx * (mag - 1),
        -drawH * 0.5 - ly * (mag - 1),
        drawW * mag,
        drawH * mag
      );
      ctx.restore();

      ctx.strokeStyle = SC_COLORS.sunGold;
      ctx.lineWidth = 4;
      ctx.shadowColor = SC_COLORS.sunGold;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.font = '800 22px "Noto Sans SC", "PingFang SC", sans-serif';
      const tw = ctx.measureText(loupePosNorm.label).width + 24;
      ctx.fillStyle = 'rgba(4, 7, 18, 0.90)';
      ctx.beginPath();
      ctx.roundRect(lx - tw * 0.5, ly + lr + 10, tw, 34, 17);
      ctx.fill();
      ctx.strokeStyle = SC_COLORS.sunGold;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = SC_COLORS.sunGold;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(loupePosNorm.label, lx, ly + lr + 27);
    }
    ctx.restore();
  }

  ctx.font = '700 22px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillStyle = SC_COLORS.textSub;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(caption, 0, drawH * 0.5 + 24);

  ctx.restore();
}

export function drawCalloutPin(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  tx: number,
  ty: number,
  title: string,
  sub: string,
  color: string = SC_COLORS.sunGold,
  progress = 1,
  align: 'left' | 'right' = 'left'
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  ctx.save();
  ctx.globalAlpha *= p;

  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(ax, ay, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ax, ay, 11, 0, Math.PI * 2);
  ctx.stroke();

  const elbowX = lerp(ax, tx, 0.45);
  const lineP = clamp01(p * 1.45);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  if (lineP < 0.5) {
    const sp = lineP * 2;
    ctx.lineTo(lerp(ax, elbowX, sp), lerp(ay, ty, sp));
  } else {
    const sp = (lineP - 0.5) * 2;
    ctx.lineTo(elbowX, ty);
    ctx.lineTo(lerp(elbowX, tx, sp), ty);
  }
  ctx.stroke();

  const textFade = smoothstep(0.32, 0.85, p);
  if (textFade > 0.01) {
    const padX = align === 'left' ? tx + 14 : tx - 14;
    ctx.globalAlpha *= textFade;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 12;

    ctx.font = '800 28px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(title, padX, ty - 14);

    if (sub) {
      ctx.font = '600 22px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = SC_COLORS.textMain;
      ctx.fillText(sub, padX, ty + 20);
    }
  }
  ctx.restore();
}

export function drawKineticBigNumber(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  numberText: string,
  unit: string,
  label: string,
  color: string = SC_COLORS.sunGold,
  progress = 1,
  sec = 0
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  const sc = lerp(0.84, 1.0, easeOutBack(p, 1.1));
  const pulse = 18 + Math.sin(sec * 3) * 6;

  ctx.save();
  ctx.globalAlpha *= p;
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.shadowColor = color;
  ctx.shadowBlur = pulse;
  ctx.font = '900 104px "JetBrains Mono", "Noto Sans SC", sans-serif';
  ctx.fillStyle = color;
  ctx.fillText(numberText, 0, -14);
  ctx.shadowBlur = 0;

  if (unit) {
    ctx.font = '800 32px "JetBrains Mono", "Noto Sans SC", sans-serif';
    ctx.fillStyle = SC_COLORS.textMain;
    ctx.fillText(unit, 0, 52);
  }
  if (label) {
    ctx.font = '700 24px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SC_COLORS.textSub;
    ctx.fillText(label, 0, 90);
  }
  ctx.restore();
}

export function drawShockwaveRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  ageSec: number,
  maxRadius = 240,
  color: string = SC_COLORS.infernoRed,
  duration = 0.85
): void {
  if (ageSec <= 0 || ageSec >= duration) return;
  const p = clamp01(ageSec / duration);
  const r = lerp(24, maxRadius, easeOutCubic(p));
  ctx.save();
  ctx.globalAlpha *= (1 - p) * 0.85;
  ctx.strokeStyle = color;
  ctx.lineWidth = lerp(7, 1.2, p);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawBrushRevealText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  progress: number,
  opts: {
    font: string;
    fillStyle: string;
    align?: CanvasTextAlign;
    glowTipColor?: string;
  }
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  ctx.save();
  ctx.font = opts.font;
  ctx.textAlign = opts.align ?? 'center';
  ctx.textBaseline = 'middle';
  const metrics = ctx.measureText(text);
  const tw = metrics.width + 24;
  const startX =
    ctx.textAlign === 'center'
      ? x - tw * 0.5
      : ctx.textAlign === 'right'
        ? x - tw
        : x - 6;

  const revealW = tw * easeOutCubic(p);

  ctx.save();
  ctx.beginPath();
  ctx.rect(startX - 4, y - 58, revealW + 8, 116);
  ctx.clip();
  ctx.fillStyle = opts.fillStyle;
  ctx.fillText(text, x, y);
  ctx.restore();

  if (p > 0.04 && p < 0.96 && opts.glowTipColor) {
    const tipX = startX + revealW;
    const tipGlow = ctx.createRadialGradient(tipX, y, 1, tipX, y, 26);
    tipGlow.addColorStop(0, opts.glowTipColor);
    tipGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tipGlow;
    ctx.beginPath();
    ctx.arc(tipX, y, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawVelocityArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  progress: number,
  color: string = SC_COLORS.sunGold,
  lineWidth = 4,
  dashed = false
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;
  const cx = lerp(x1, x2, p);
  const cy = lerp(y1, y2, p);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  if (dashed) ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, lineWidth + 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFloatingPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  textColor: string,
  bgColor: string,
  borderColor: string,
  fontSize = 24
): void {
  ctx.save();
  ctx.font = `800 ${fontSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
  const bw = ctx.measureText(text).width + 44;
  const bh = fontSize + 18;
  ctx.beginPath();
  ctx.roundRect(x - bw * 0.5, y - bh * 0.5, bw, bh, bh * 0.5);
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
