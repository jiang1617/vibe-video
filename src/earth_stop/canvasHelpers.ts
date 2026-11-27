import { ES_COLORS, ES_HEIGHT, ES_WIDTH } from './constants';

export interface ESImageMap {
  worldMap?: HTMLImageElement;
  apolloEarth?: HTMLImageElement;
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

/**
 * Disney overshoot follow-through curve
 */
export function easeOutBack(t: number, overshoot = 1.65): number {
  const c = clamp01(t) - 1;
  return 1 + (overshoot + 1) * c * c * c + overshoot * c * c;
}

/**
 * Disney anticipation dip curve
 */
export function easeInBack(t: number, overshoot = 1.4): number {
  const x = clamp01(t);
  return (overshoot + 1) * x * x * x - overshoot * x * x;
}

/**
 * Closed-form damped harmonic oscillation (recoid / tectonic tremor)
 */
export function dampedWave(t: number, freq = 14, decay = 4.6): number {
  if (t <= 0) return 0;
  return Math.sin(t * freq) * Math.exp(-t * decay);
}

/**
 * Two-phase Disney anticipation -> launch curve:
 * Pulls slightly back during [0..0.28], then bursts cleanly forward [0.28..1.0].
 */
export function anticipationCurve(t: number, pullback = 0.14): number {
  const x = clamp01(t);
  if (x < 0.28) {
    const p = x / 0.28;
    return -pullback * Math.sin(p * Math.PI);
  }
  return easeOutBack((x - 0.28) / 0.72, 1.35);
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

export interface CameraState {
  zoom: number;
  panX: number;
  panY: number;
  shakeX?: number;
  shakeY?: number;
}

/**
 * Virtual Camera Rig (G1 from video-talkcraft):
 * Applies deterministic zoom + pan + shake around viewport center while HUD sits unscaled above.
 */
export function applyCamera(
  ctx: CanvasRenderingContext2D,
  cam: CameraState,
  fn: () => void
): void {
  ctx.save();
  ctx.translate(
    ES_WIDTH * 0.5 + (cam.panX || 0) + (cam.shakeX || 0),
    ES_HEIGHT * 0.5 + (cam.panY || 0) + (cam.shakeY || 0)
  );
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-ES_WIDTH * 0.5, -ES_HEIGHT * 0.5);
  fn();
  ctx.restore();
}

interface CosmicStar {
  x: number;
  y: number;
  depth: number;
  r: number;
  phase: number;
  speed: number;
}

const DEEP_STARS: CosmicStar[] = (() => {
  const rng = mulberry32(1670465);
  const arr: CosmicStar[] = [];
  for (let i = 0; i < 140; i++) {
    arr.push({
      x: rng() * ES_WIDTH,
      y: rng() * ES_HEIGHT,
      depth: 0.35 + rng() * 0.85,
      r: 0.7 + rng() * 1.6,
      phase: rng() * Math.PI * 2,
      speed: 0.5 + rng() * 1.4,
    });
  }
  return arr;
})();

export type BackdropTint =
  | 'calm_blue'
  | 'alert_red'
  | 'thermal_split'
  | 'serene_gold';

/**
 * Full-Bleed Cosmic Backdrop with parallax stars & orbital astrolabe reticle
 */
export function drawCosmicBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number,
  tint: BackdropTint = 'calm_blue'
): void {
  const bg = ctx.createRadialGradient(
    ES_WIDTH * 0.5,
    ES_HEIGHT * 0.44,
    60,
    ES_WIDTH * 0.5,
    ES_HEIGHT * 0.5,
    ES_WIDTH * 0.82
  );
  if (tint === 'alert_red') {
    bg.addColorStop(0, '#1B0C18');
    bg.addColorStop(0.55, '#0B0918');
    bg.addColorStop(1, ES_COLORS.bgDeep);
  } else if (tint === 'thermal_split') {
    bg.addColorStop(0, '#12182E');
    bg.addColorStop(1, '#040610');
  } else if (tint === 'serene_gold') {
    bg.addColorStop(0, '#101A36');
    bg.addColorStop(0.65, '#070C1D');
    bg.addColorStop(1, ES_COLORS.bgDeep);
  } else {
    bg.addColorStop(0, ES_COLORS.bgSpace);
    bg.addColorStop(1, ES_COLORS.bgDeep);
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, ES_WIDTH, ES_HEIGHT);

  if (tint === 'thermal_split') {
    const heat = ctx.createRadialGradient(120, 440, 20, 120, 440, 680);
    heat.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
    heat.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = heat;
    ctx.fillRect(0, 0, ES_WIDTH, ES_HEIGHT);

    const cold = ctx.createRadialGradient(1800, 440, 20, 1800, 440, 680);
    cold.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
    cold.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = cold;
    ctx.fillRect(0, 0, ES_WIDTH, ES_HEIGHT);
  }

  // Faint orbital coordinate circles rotating smoothly
  ctx.save();
  ctx.translate(ES_WIDTH * 0.5, ES_HEIGHT * 0.45);
  ctx.rotate(sec * 0.012);
  ctx.strokeStyle =
    tint === 'alert_red'
      ? 'rgba(244, 63, 94, 0.06)'
      : 'rgba(125, 211, 252, 0.05)';
  ctx.lineWidth = 1.4;
  for (const r of [290, 430, 580]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Parallax twinkling stars
  for (let i = 0; i < DEEP_STARS.length; i++) {
    const s = DEEP_STARS[i];
    const sx = (s.x - sec * 3.5 * s.depth + ES_WIDTH * 4) % ES_WIDTH;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(sec * s.speed + s.phase));
    ctx.beginPath();
    ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 7 === 0
        ? `rgba(252, 211, 77, ${(0.35 * tw).toFixed(3)})`
        : `rgba(226, 232, 240, ${(0.28 * tw).toFixed(3)})`;
    ctx.fill();
  }
}

export interface EarthGlobeConfig {
  cx: number;
  cy: number;
  radius: number;
  rotLonDeg: number;
  oblateRatio?: number; // 1.0 = sphere, up to 1.09 exaggerated equatorial bulge
  worldImg?: HTMLImageElement;
  terminatorMode?: 'normal' | 'frozen_split' | 'none';
  polarFloodProg?: number; // 0 -> 1 oceans migrating to poles & arid equator
  coreCutawayProg?: number; // 0 -> 1 reveals lower-right mantle/liquid iron outer core
  faultGlowProg?: number; // 0 -> 1 glowing crustal fractures during 24h restart
  atmosphereColor?: string;
  velocityArcProg?: number; // 0 -> 1 glowing equatorial spin arrow around front
  sec?: number;
}

/**
 * Pseudo-3D Continuous Earth Hero Renderer using wrapped NASA Blue Marble map texture,
 * oblate deformation, polar ocean flood simulation, thermal split, & interior cutaway.
 */
export function drawEarthGlobe(
  ctx: CanvasRenderingContext2D,
  cfg: EarthGlobeConfig
): void {
  const {
    cx,
    cy,
    radius,
    rotLonDeg,
    oblateRatio = 1.0,
    worldImg,
    terminatorMode = 'normal',
    polarFloodProg = 0,
    coreCutawayProg = 0,
    faultGlowProg = 0,
    atmosphereColor = ES_COLORS.oceanCyan,
    velocityArcProg = 0,
    sec = 0,
  } = cfg;

  ctx.save();
  ctx.translate(cx, cy);
  const scaleX = oblateRatio;
  const scaleY = 2.0 - oblateRatio;
  ctx.scale(scaleX, scaleY);

  // Outer atmosphere Rayleigh halo
  const halo = ctx.createRadialGradient(0, 0, radius * 0.85, 0, 0, radius * 1.28);
  halo.addColorStop(0, 'rgba(56, 189, 248, 0.30)');
  halo.addColorStop(0.55, 'rgba(56, 189, 248, 0.12)');
  halo.addColorStop(1, 'rgba(4, 7, 18, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.28, 0, Math.PI * 2);
  ctx.fill();

  // Clip sphere interior
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();

  // Deep ocean fallback fill
  ctx.fillStyle = '#062147';
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  // Wrapped equirectangular world map (eastward spin shifts texture right smoothly)
  if (worldImg && worldImg.complete && worldImg.naturalWidth > 0) {
    const mapW = radius * 3.8;
    const mapH = radius * 2.15;
    const normShift = (((rotLonDeg % 360) + 360) % 360) / 360;
    const shiftX = normShift * mapW;
    // Slight vertical trim on equirectangular polar ice + horizontally seamless tiling
    for (let k = -1; k <= 1; k++) {
      ctx.drawImage(
        worldImg,
        shiftX + k * mapW - mapW * 0.5,
        -mapH * 0.5,
        mapW,
        mapH
      );
    }
  }

  // Polar ocean migration simulation (0..1): poles flood cyan-blue, equatorial band dries into sandy supercontinent!
  if (polarFloodProg > 0.01) {
    const fp = clamp01(polarFloodProg);
    // Dry equatorial megacontinent ring
    const eqGrad = ctx.createLinearGradient(0, -radius * 0.45, 0, radius * 0.45);
    eqGrad.addColorStop(0, 'rgba(180, 130, 74, 0)');
    eqGrad.addColorStop(0.28, `rgba(194, 146, 86, ${(fp * 0.72).toFixed(2)})`);
    eqGrad.addColorStop(0.5, `rgba(217, 168, 96, ${(fp * 0.85).toFixed(2)})`);
    eqGrad.addColorStop(0.72, `rgba(194, 146, 86, ${(fp * 0.72).toFixed(2)})`);
    eqGrad.addColorStop(1, 'rgba(180, 130, 74, 0)');
    ctx.fillStyle = eqGrad;
    ctx.fillRect(-radius, -radius * 0.5, radius * 2, radius);

    // North & South Pole rising oceans
    const northOcean = ctx.createLinearGradient(0, -radius, 0, -radius * 0.25);
    northOcean.addColorStop(0, `rgba(14, 165, 233, ${(fp * 0.90).toFixed(2)})`);
    northOcean.addColorStop(0.65, `rgba(56, 189, 248, ${(fp * 0.75).toFixed(2)})`);
    northOcean.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = northOcean;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 0.8);

    const southOcean = ctx.createLinearGradient(0, radius, 0, radius * 0.25);
    southOcean.addColorStop(0, `rgba(14, 165, 233, ${(fp * 0.90).toFixed(2)})`);
    southOcean.addColorStop(0.65, `rgba(56, 189, 248, ${(fp * 0.75).toFixed(2)})`);
    southOcean.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = southOcean;
    ctx.fillRect(-radius, radius * 0.2, radius * 2, radius * 0.8);
  }

  // Crustal plate tectonic fault fractures glowing red/amber on 24h restart
  if (faultGlowProg > 0.01) {
    const fg = clamp01(faultGlowProg);
    ctx.save();
    ctx.globalAlpha = fg;
    ctx.strokeStyle = '#FF6B35';
    ctx.shadowColor = '#F43F5E';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 3.5;
    const cracks: Array<Array<[number, number]>> = [
      [[-0.55, -0.35], [-0.28, -0.18], [-0.15, 0.08], [0.12, 0.22], [0.42, 0.45]],
      [[0.15, -0.68], [0.22, -0.32], [0.05, -0.05], [0.28, 0.20]],
      [[-0.72, 0.15], [-0.38, 0.25], [-0.18, 0.52]],
    ];
    for (const c of cracks) {
      ctx.beginPath();
      ctx.moveTo(c[0][0] * radius, c[0][1] * radius);
      for (let i = 1; i < c.length; i++) {
        ctx.lineTo(c[i][0] * radius, c[i][1] * radius);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3D Spherical Shading (limb darkening + Specular day/night terminator)
  if (terminatorMode === 'frozen_split') {
    const splitG = ctx.createLinearGradient(-radius, 0, radius, 0);
    splitG.addColorStop(0, 'rgba(251, 191, 36, 0.34)');
    splitG.addColorStop(0.45, 'rgba(245, 158, 11, 0.10)');
    splitG.addColorStop(0.55, 'rgba(15, 23, 42, 0.65)');
    splitG.addColorStop(1, 'rgba(4, 12, 34, 0.92)');
    ctx.fillStyle = splitG;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

    // Subtle twilight ring gradient vertically across center
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.lineTo(0, radius);
    ctx.stroke();
  } else if (terminatorMode === 'normal') {
    const lightG = ctx.createRadialGradient(
      -radius * 0.32,
      -radius * 0.28,
      radius * 0.12,
      radius * 0.12,
      radius * 0.12,
      radius * 1.12
    );
    lightG.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    lightG.addColorStop(0.58, 'rgba(4, 12, 28, 0.18)');
    lightG.addColorStop(1, 'rgba(2, 5, 14, 0.78)');
    ctx.fillStyle = lightG;
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  }

  // Spherical limb vignette for crisp optical roundness
  const limb = ctx.createRadialGradient(0, 0, radius * 0.72, 0, 0, radius);
  limb.addColorStop(0, 'rgba(0,0,0,0)');
  limb.addColorStop(1, 'rgba(2, 6, 20, 0.72)');
  ctx.fillStyle = limb;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);

  // Lower-right Core Cutaway Wedge (reveals Mantle + Swirling Liquid Iron Outer Core + Inner Core!)
  if (coreCutawayProg > 0.01) {
    const cp = clamp01(coreCutawayProg);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(radius, 0);
    ctx.arc(0, 0, radius, 0, lerp(0, Math.PI * 0.56, easeOutCubic(cp)));
    ctx.closePath();
    ctx.clip();

    // Mantle orange-red
    ctx.fillStyle = '#9A3412';
    ctx.fillRect(0, 0, radius, radius);
    // Outer liquid iron core swirling yellow-orange
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.56, 0, Math.PI * 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    // Convection eddies inside outer core
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.42, sec * 0.8, sec * 0.8 + 0.9);
    ctx.stroke();
    // Solid inner core blazing white-gold
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
    ctx.fillStyle = '#FEF9C3';
    ctx.fill();
    ctx.restore();

    // Clean bevel rim along cutaway edges
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(radius, 0);
    ctx.lineTo(0, 0);
    const endA = lerp(0, Math.PI * 0.56, easeOutCubic(cp));
    ctx.lineTo(Math.cos(endA) * radius, Math.sin(endA) * radius);
    ctx.stroke();
  }

  ctx.restore(); // end sphere clip

  // Thin crisp rim highlight around globe
  ctx.strokeStyle = atmosphereColor;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha *= 0.72;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Equatorial curved spin velocity tangent arc in front of globe
  if (velocityArcProg > 0.01) {
    const vp = clamp01(velocityArcProg);
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = ES_COLORS.sunGold;
    ctx.lineWidth = 4.5;
    ctx.shadowColor = ES_COLORS.sunGold;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      radius * 1.14,
      radius * 0.22,
      0,
      Math.PI * 0.82,
      lerp(Math.PI * 0.82, Math.PI * 0.16, vp),
      true
    );
    ctx.stroke();

    // Arrowhead at east end of arc when nearly drawn
    if (vp > 0.75) {
      const ang = lerp(Math.PI * 0.82, Math.PI * 0.16, vp);
      const ax = Math.cos(ang) * radius * 1.14;
      const ay = Math.sin(ang) * radius * 0.22;
      ctx.fillStyle = ES_COLORS.sunGold;
      ctx.beginPath();
      ctx.arc(ax, ay, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Full-Bleed Borderless Callout Pin (Leader Line + Glowing Node + Crisp Open Typography)
 * Replaces bulky rectangular boxes for science explanations!
 */
export function drawCalloutPin(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  tx: number,
  ty: number,
  title: string,
  sub: string,
  color: string = ES_COLORS.sunGold,
  progress = 1,
  align: 'left' | 'right' = 'left'
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  ctx.save();
  ctx.globalAlpha *= p;

  // Glowing anchor dot on feature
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

  // Elbow leader line drawing cleanly toward text anchor
  const elbowX = lerp(ax, tx, 0.45);
  const lineP = clamp01(p * 1.4);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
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

  // Borderless high-contrast typography next to leader end
  const textFade = smoothstep(0.35, 0.85, p);
  if (textFade > 0.01) {
    const padX = align === 'left' ? tx + 14 : tx - 14;
    ctx.globalAlpha *= textFade;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 12;

    ctx.font = '800 28px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = color;
    ctx.fillText(title, padX, ty - 14);

    if (sub) {
      ctx.font = '600 22px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = ES_COLORS.textMain;
      ctx.fillText(sub, padX, ty + 20);
    }
  }

  ctx.restore();
}

/**
 * Giant Kinetic Big Number centerpiece (zero box, optical presence directly in space)
 */
export function drawKineticBigNumber(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  numberText: string,
  unit: string,
  label: string,
  color: string = ES_COLORS.sunGold,
  progress = 1,
  sec = 0
): void {
  const p = clamp01(progress);
  if (p <= 0.01) return;

  const sc = lerp(0.82, 1.0, easeOutBack(p, 1.15));
  const pulse = 18 + Math.sin(sec * 3) * 6;

  ctx.save();
  ctx.globalAlpha *= p;
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.shadowColor = color;
  ctx.shadowBlur = pulse;
  ctx.font = '900 106px "JetBrains Mono", "Noto Sans SC", sans-serif';
  ctx.fillStyle = color;
  ctx.fillText(numberText, 0, -14);
  ctx.shadowBlur = 0;

  if (unit) {
    ctx.font = '800 32px "JetBrains Mono", "Noto Sans SC", sans-serif';
    ctx.fillStyle = ES_COLORS.textMain;
    ctx.fillText(unit, 0, 52);
  }
  if (label) {
    ctx.font = '700 24px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = ES_COLORS.textSub;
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
  color: string = ES_COLORS.dangerRed,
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
  const tw = metrics.width + 20;
  const startX =
    ctx.textAlign === 'center'
      ? x - tw * 0.5
      : ctx.textAlign === 'right'
        ? x - tw
        : x - 6;

  const revealW = tw * easeOutCubic(p);

  ctx.save();
  ctx.beginPath();
  ctx.rect(startX - 4, y - 56, revealW + 8, 112);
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

export function drawSlamStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  label: string,
  sec: number,
  slamAtSec: number,
  opts?: {
    color?: string;
    angle?: number;
    fontSize?: number;
    bgFill?: string;
  }
): void {
  const dt = sec - slamAtSec;
  if (dt < 0) return;

  const color = opts?.color ?? ES_COLORS.dangerRed;
  const bgFill = opts?.bgFill ?? 'rgba(225, 29, 72, 0.22)';
  const fontSize = opts?.fontSize ?? 28;
  const angle = opts?.angle ?? -0.06;

  const slamProg = clamp01(dt / 0.28);
  const scale = dt < 0.28 ? lerp(2.2, 1.0, easeOutBack(slamProg, 1.15)) : 1.0;
  const alpha = clamp01(dt / 0.12);

  drawShockwaveRing(ctx, cx, cy, dt - 0.1, 140, color, 0.65);

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  ctx.font = `900 ${fontSize}px "Noto Sans SC", "PingFang SC", sans-serif`;
  const w = Math.max(150, ctx.measureText(label).width + 38);
  const h = fontSize + 24;

  ctx.strokeStyle = color;
  ctx.fillStyle = bgFill;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 1);
  ctx.restore();
}

export function drawVelocityArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  progress: number,
  color: string = ES_COLORS.sunGold,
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
  if (dashed) ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(cx, cy, lineWidth + 2.5, 0, Math.PI * 2);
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
