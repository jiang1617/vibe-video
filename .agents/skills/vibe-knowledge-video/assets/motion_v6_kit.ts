/**
 * motion_v6_kit.ts — Vibe 知识大赏 v6.0 流体转场、水文剖面与开源噪声程序化动效套件
 * 兼容导出 motion_v5_kit.ts 全部核心物理弹簧与 6 式转场，并整合 @remotion/noise 与真实水文动力学：
 *   1. evaluateSceneTransitionPoseV6 — 支持 'wave_wipe' 涌浪水墙扫屏 与 'iris_portal' 测深声呐光圈转场 + 内置非甩镜边缘防重影裁剪
 *   2. drawLiquidWaveWipe — 确定性 noise2D 多层深海涌浪墙 + 亮白浪沫脊线跨幕横扫
 *   3. drawSonarIrisOverlay — 同心声呐脉冲聚焦圈
 *   4. drawWaterlineCutaway — 物理水线剖面剧场（波浪弯月面 + 丁达尔水下光柱 + 上升气泡 + 16层楼/环礁对比标尺）
 *   5. drawChromaticImpact — 重大撞击节点红蓝微色差冲击波环
 *   6. drawFilmFinishOverlay — 纪录片极轻光学暗角微扫（通透不灰蒙）
 */

import { noise2D } from '@remotion/noise';
import {
  CANVAS_H,
  CANVAS_W,
  applyPoseCamera,
  clamp01,
  dampedWave,
  disneyActionCurve,
  drawParticleWeldOverlay,
  drawSplitCompareSlider,
  drawTransitionOverlays,
  easeInCubic,
  easeInOutCubic,
  easeOutCubic,
  evaluateSceneTransitionPose,
  lerp,
  mulberry32,
  SceneCameraPose,
  smoothstep,
  SPRING_CAMERA,
  SPRING_HEAVY,
  SPRING_POP,
  SPRING_UI,
  springCurve,
  TransitionMode,
} from './motion_v5_kit';

export {
  CANVAS_H,
  CANVAS_W,
  SPRING_CAMERA,
  SPRING_HEAVY,
  SPRING_POP,
  SPRING_UI,
  applyPoseCamera,
  clamp01,
  dampedWave,
  disneyActionCurve,
  drawParticleWeldOverlay,
  drawSplitCompareSlider,
  drawTransitionOverlays,
  easeInCubic,
  easeInOutCubic,
  easeOutCubic,
  evaluateSceneTransitionPose,
  lerp,
  mulberry32,
  noise2D,
  smoothstep,
  springCurve,
};

export type { SceneCameraPose, TransitionMode };

export type TransitionModeV6 =
  | TransitionMode
  | 'wave_wipe'
  | 'iris_portal'
  | 'warp_zoom'
  | 'shock_ripple';

export function evaluateSceneTransitionPoseV6(
  sec: number,
  startSec: number,
  endSec: number,
  inMode: TransitionModeV6 | 'none',
  outMode: TransitionModeV6 | 'none',
  holdPushBase = 1.0,
  holdPushGain = 0.045
): SceneCameraPose {
  const mapV5 = (m: TransitionModeV6 | 'none'): TransitionMode | 'none' => {
    if (
      m === 'wave_wipe' ||
      m === 'iris_portal' ||
      m === 'warp_zoom' ||
      m === 'shock_ripple'
    ) {
      return 'none';
    }
    return m;
  };

  const base = evaluateSceneTransitionPose(
    sec,
    startSec,
    endSec,
    mapV5(inMode),
    mapV5(outMode),
    holdPushBase,
    holdPushGain
  );

  let { scale, x, y, rotRad, alpha, streakIntensity, streakDir, flashAlpha } = base;
  const dur = Math.max(1.0, endSec - startSec);

  // Clean non-whip cut sharpening prevents heavy background cards from double-exposing
  const isWhipIn = inMode === 'whip_left' || inMode === 'whip_right';
  const isWhipOut = outMode === 'whip_left' || outMode === 'whip_right';

  if (inMode === 'wave_wipe' && startSec > 0.1) {
    const dt = sec - startSec;
    alpha = smoothstep(startSec - 0.45, startSec - 0.3, sec);
    if (dt < 0.55) {
      const sp = 1 - easeOutCubic(clamp01((dt + 0.12) / 0.67));
      x += 48 * sp;
    }
  } else if (inMode === 'iris_portal' && startSec > 0.1) {
    const dt = sec - startSec;
    alpha = smoothstep(startSec - 0.02, startSec + 0.18, sec);
    if (dt < 0.6) {
      const sp = 1 - easeOutCubic(clamp01((dt + 0.12) / 0.72));
      scale += 0.12 * sp;
    }
  } else if (inMode === 'warp_zoom' && startSec > 0.1) {
    const dt = sec - startSec;
    alpha = smoothstep(startSec - 0.02, startSec + 0.18, sec);
    if (dt < 0.75) {
      const sp = 1 - easeOutCubic(clamp01((dt + 0.14) / 0.89));
      scale -= 0.14 * sp;
    }
  } else if (inMode === 'shock_ripple' && startSec > 0.1) {
    const dt = sec - startSec;
    alpha = smoothstep(startSec - 0.02, startSec + 0.16, sec);
    if (dt < 0.65) {
      const sp = 1 - easeOutCubic(clamp01((dt + 0.1) / 0.75));
      scale += 0.09 * sp;
    }
  } else if (!isWhipIn && inMode !== 'none' && startSec > 0.1) {
    alpha = Math.min(alpha, smoothstep(startSec - 0.02, startSec + 0.18, sec));
  }

  if (outMode === 'wave_wipe' && endSec < 900) {
    const dt = sec - endSec;
    alpha = Math.min(alpha, 1 - smoothstep(endSec + 0.35, endSec + 0.48, sec));
    if (dt > -0.45) {
      const push = easeInCubic(clamp01((dt + 0.45) / 0.52));
      x -= 52 * push;
    }
  } else if (outMode === 'iris_portal' && endSec < 900) {
    const dt = sec - endSec;
    alpha = Math.min(alpha, 1 - smoothstep(endSec - 0.18, endSec + 0.02, sec));
    if (dt > -0.48) {
      const push = easeInCubic(clamp01((dt + 0.48) / 0.54));
      scale += 0.16 * push;
    }
  } else if (outMode === 'warp_zoom' && endSec < 900) {
    const dt = sec - endSec;
    alpha = Math.min(alpha, 1 - smoothstep(endSec - 0.14, endSec + 0.01, sec));
    if (dt > -0.5) {
      const push = easeInCubic(clamp01((dt + 0.5) / 0.56));
      scale += 0.28 * push;
      streakIntensity = Math.max(streakIntensity, push * 0.72);
    }
  } else if (outMode === 'shock_ripple' && endSec < 900) {
    const dt = sec - endSec;
    alpha = Math.min(alpha, 1 - smoothstep(endSec - 0.14, endSec + 0.01, sec));
    if (dt > -0.45) {
      const push = easeInCubic(clamp01((dt + 0.45) / 0.52));
      scale -= 0.08 * push;
      flashAlpha = Math.max(flashAlpha, Math.sin(clamp01((dt + 0.24) / 0.48) * Math.PI) * 0.22);
    }
  } else if (!isWhipOut && outMode !== 'none' && endSec < 900 && sec > endSec - 0.22) {
    alpha = Math.min(alpha, 1 - smoothstep(endSec - 0.18, endSec + 0.02, sec));
  }

  // Ensure end of last scene stays opaque until clip end
  if (dur < 0) alpha = 1;

  return {
    scale,
    x,
    y,
    rotRad,
    alpha: clamp01(alpha),
    streakIntensity: clamp01(streakIntensity),
    streakDir,
    flashAlpha: clamp01(flashAlpha),
  };
}

/**
 * Fluid Ocean Wave-Wipe Bridge across a scene cut (uses deterministic @remotion/noise)
 */
export function drawLiquidWaveWipe(
  ctx: CanvasRenderingContext2D,
  sec: number,
  cutSec: number,
  direction: 'left' | 'right' = 'left',
  colorDeep = '#03182E',
  colorMid = '#0284C7',
  colorFoam = '#E0F2FE',
  canvasW = CANVAS_W,
  canvasH = CANVAS_H
): void {
  const dt = sec - cutSec;
  if (dt < -0.48 || dt > 0.52) return;

  const p = clamp01((dt + 0.46) / 0.94);
  // Sweeps across full width from right-to-left (direction === 'left') or left-to-right
  const dir = direction === 'left' ? -1 : 1;
  const pad = Math.round(canvasW * 0.24);
  const frontX =
    dir < 0 ? lerp(canvasW + pad, -pad, p) : lerp(-pad, canvasW + pad, p);
  const waveBandW = Math.round(canvasW * 0.28);
  const alphaEnv = Math.sin(p * Math.PI);

  ctx.save();
  ctx.globalAlpha = clamp01(alphaEnv * 1.15);

  const buildWaveRibbon = (
    offset: number,
    width: number,
    amp: number,
    freq: number,
    seed: number,
    fill: string | CanvasGradient,
    strokeFoam?: string
  ) => {
    const cx = frontX - dir * offset;
    const steps = 36;
    ctx.beginPath();
    // Leading noisy crest edge
    for (let i = 0; i <= steps; i++) {
      const y = (i / steps) * canvasH;
      const n = noise2D(`wave_${seed}`, i * freq, sec * 2.2);
      const wx = cx + dir * n * amp;
      if (i === 0) ctx.moveTo(wx, y);
      else ctx.lineTo(wx, y);
    }
    // Trailing noisy edge
    for (let i = steps; i >= 0; i--) {
      const y = (i / steps) * canvasH;
      const n2 = noise2D(`wave_b_${seed}`, i * freq, sec * 1.8);
      const wx = cx - dir * width + dir * n2 * (amp * 0.7);
      ctx.lineTo(wx, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();

    if (strokeFoam) {
      ctx.strokeStyle = strokeFoam;
      ctx.lineWidth = 4.5;
      ctx.shadowColor = colorFoam;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const y = (i / steps) * canvasH;
        const n = noise2D(`wave_${seed}`, i * freq, sec * 2.2);
        const wx = cx + dir * n * amp;
        if (i === 0) ctx.moveTo(wx, y);
        else ctx.lineTo(wx, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  };

  // Back deep abyss surge + mid luminous cyan layer + luminous crisp foam edge
  buildWaveRibbon(110, waveBandW * 1.1, 48, 0.14, 1, colorDeep + 'E0');
  buildWaveRibbon(40, waveBandW * 0.72, 62, 0.18, 2, colorMid + 'C8');
  buildWaveRibbon(0, 140, 56, 0.22, 3, 'rgba(56, 189, 248, 0.55)', colorFoam);

  ctx.restore();
}

/**
 * Bathymetric Sonar Iris Overlay across a scene transition
 */
export function drawSonarIrisOverlay(
  ctx: CanvasRenderingContext2D,
  sec: number,
  cutSec: number,
  cx = CANVAS_W * 0.5,
  cy = CANVAS_H * 0.45,
  accentColor = '#38BDF8'
): void {
  const dt = sec - cutSec;
  if (dt < -0.45 || dt > 0.55) return;

  const p = clamp01((dt + 0.42) / 0.92);
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const localP = clamp01((p - i * 0.12) / 0.75);
    if (localP <= 0 || localP >= 1) continue;
    const r = lerp(45, 1180, easeOutCubic(localP));
    const a = (1 - localP) * (1 - localP) * 0.78;
    ctx.globalAlpha = a;
    ctx.strokeStyle = i === 0 ? '#E0F2FE' : accentColor;
    ctx.lineWidth = Math.max(1.5, (5 - i) * (1 - localP));
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export interface WaterlineCutawayOpts {
  x: number;
  y: number;
  w: number;
  h: number;
  maxMeters: number;
  currentMeters: number;
  sec: number;
  tuvaluMaxMeters?: number; // e.g. 4.6m coral atoll on left
  buildingFloors?: number; // e.g. 16 stories (~48-50m landmark)
  accentColor?: string;
}

/**
 * Physical Waterline Cutaway Theater (shows Tuvalu atoll & 16-story skyscraper drowning under 0 -> 50m)
 */
export function drawWaterlineCutaway(
  ctx: CanvasRenderingContext2D,
  opts: WaterlineCutawayOpts
): void {
  const {
    x,
    y,
    w,
    h,
    maxMeters,
    currentMeters,
    sec,
    tuvaluMaxMeters = 4.6,
    buildingFloors = 16,
    accentColor = '#38BDF8',
  } = opts;

  const frac = clamp01(currentMeters / maxMeters);
  const bottomY = y + h;
  const usableH = h * 0.84;
  const waterY = bottomY - usableH * frac;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.clip();

  // Cross-section sky/abyss backdrop
  const skyGrad = ctx.createLinearGradient(0, y, 0, bottomY);
  skyGrad.addColorStop(0, '#071327');
  skyGrad.addColorStop(1, '#040A16');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(x, y, w, h);

  // Subtle horizontal elevation grid lines (10m..50m)
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let m = 10; m <= maxMeters; m += 10) {
    const gy = bottomY - (m / maxMeters) * usableH;
    const is50 = m === maxMeters;
    ctx.strokeStyle = is50 ? 'rgba(244, 63, 94, 0.55)' : 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = is50 ? 2 : 1.2;
    ctx.setLineDash(is50 ? [8, 6] : [4, 6]);
    ctx.beginPath();
    ctx.moveTo(x + 24, gy);
    ctx.lineTo(x + w - 84, gy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = is50 ? '#FB7185' : 'rgba(203, 213, 225, 0.72)';
    ctx.fillText(`+${m}m`, x + w - 18, gy);
  }

  // Left silhouette: Coral Atoll Island (4.6m)
  const atollH = Math.max(14, (tuvaluMaxMeters / maxMeters) * usableH);
  const atollX = x + w * 0.24;
  ctx.fillStyle = '#B45309';
  ctx.beginPath();
  ctx.moveTo(atollX - 115, bottomY);
  ctx.quadraticCurveTo(atollX - 55, bottomY - atollH, atollX, bottomY - atollH * 1.15);
  ctx.quadraticCurveTo(atollX + 60, bottomY - atollH, atollX + 120, bottomY);
  ctx.closePath();
  ctx.fill();

  // Tiny palm tuft & village roof on atoll
  ctx.fillStyle = '#34D399';
  ctx.fillRect(atollX - 28, bottomY - atollH - 18, 3, 18);
  ctx.beginPath();
  ctx.arc(atollX - 26, bottomY - atollH - 20, 10, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#FCD34D';
  ctx.fillRect(atollX + 14, bottomY - atollH - 12, 26, 12);

  // Right-center silhouette: 16-story coastal high-rise (~48m = 16 * 3m floors)
  const bldgH = (48 / maxMeters) * usableH;
  const bldgW = 136;
  const bldgX = x + w * 0.56 - bldgW * 0.5;
  const bldgTop = bottomY - bldgH;
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.42)';
  ctx.lineWidth = 2;
  ctx.fillRect(bldgX, bldgTop, bldgW, bldgH);
  ctx.strokeRect(bldgX, bldgTop, bldgW, bldgH);

  // Floor window strips (turn dark/cyan below waterline, amber above!)
  const floorStep = bldgH / buildingFloors;
  for (let f = 0; f < buildingFloors; f++) {
    const wy = bldgTop + f * floorStep + floorStep * 0.28;
    const submerged = wy > waterY;
    for (let c = 0; c < 4; c++) {
      ctx.fillStyle = submerged
        ? 'rgba(56, 189, 248, 0.16)'
        : 'rgba(252, 211, 77, 0.78)';
      ctx.fillRect(bldgX + 14 + c * 29, wy, 18, Math.max(4, floorStep * 0.46));
    }
  }

  // Labels above silhouettes (drawn before water overlay so submerged status reads physically)
  ctx.textAlign = 'center';
  ctx.font = '800 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = currentMeters > tuvaluMaxMeters ? '#FB7185' : '#FCD34D';
  ctx.fillText(`图瓦卢最高 4.6m`, atollX, bottomY - atollH - 44);
  ctx.fillStyle = currentMeters >= 48 ? '#FB7185' : '#E0F2FE';
  ctx.fillText(`16 层滨海住宅 (~48m)`, x + w * 0.56, bldgTop - 20);

  // Dynamic Procedural Water Body using @remotion/noise
  if (currentMeters > 0.2) {
    const wavePts = 48;
    ctx.beginPath();
    ctx.moveTo(x, bottomY + 10);
    for (let i = 0; i <= wavePts; i++) {
      const px = x + (i / wavePts) * w;
      const n = noise2D('water_surf', i * 0.22, sec * 1.65);
      const py = waterY + n * 7 + Math.sin(i * 0.45 + sec * 3.2) * 3.5;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(x + w, bottomY + 10);
    ctx.closePath();

    const waterGrad = ctx.createLinearGradient(0, waterY, 0, bottomY);
    waterGrad.addColorStop(0, 'rgba(14, 165, 233, 0.62)');
    waterGrad.addColorStop(0.45, 'rgba(3, 105, 161, 0.72)');
    waterGrad.addColorStop(1, 'rgba(7, 29, 62, 0.84)');
    ctx.fillStyle = waterGrad;
    ctx.fill();

    // Underwater Tyndall light rays (clipped below wave line)
    ctx.save();
    ctx.clip();
    for (let r = 0; r < 5; r++) {
      const rx = x + w * (0.14 + r * 0.19) + Math.sin(sec * 0.6 + r) * 24;
      const rayGrad = ctx.createLinearGradient(rx, waterY, rx + 70, bottomY);
      rayGrad.addColorStop(0, 'rgba(186, 230, 253, 0.16)');
      rayGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(rx - 22, waterY - 10);
      ctx.lineTo(rx + 26, waterY - 10);
      ctx.lineTo(rx + 120, bottomY + 10);
      ctx.lineTo(rx + 25, bottomY + 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Specular wave crest foam meniscus line
    ctx.strokeStyle = '#E0F2FE';
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let i = 0; i <= wavePts; i++) {
      const px = x + (i / wavePts) * w;
      const n = noise2D('water_surf', i * 0.22, sec * 1.65);
      const py = waterY + n * 7 + Math.sin(i * 0.45 + sec * 3.2) * 3.5;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.restore();

  // Outer tank bezel
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.58)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.stroke();
  ctx.restore();
}

/**
 * Chromatic Split Shockwave Ring (restrained cyan + crimson RGB separation on impact nodes)
 */
export function drawChromaticImpact(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  elapsedSec: number,
  maxRadius = 110
): void {
  if (elapsedSec <= 0 || elapsedSec >= 0.72) return;
  const p = clamp01(elapsedSec / 0.72);
  const r = maxRadius * easeOutCubic(p);
  const a = (1 - p) * (1 - p) * 0.8;
  const shift = (1 - p) * 7;

  ctx.save();
  ctx.globalAlpha = a;
  ctx.lineWidth = Math.max(1.5, 5 * (1 - p));

  ctx.strokeStyle = '#F43F5E';
  ctx.beginPath();
  ctx.arc(cx - shift, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(cx + shift, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Very light documentary lens sheen & outer corner vignette (never washes out contrast!)
 */
export function drawFilmFinishOverlay(
  ctx: CanvasRenderingContext2D,
  sec: number,
  canvasW = CANVAS_W,
  canvasH = CANVAS_H
): void {
  ctx.save();
  const minDim = Math.min(canvasW, canvasH);
  const maxDim = Math.max(canvasW, canvasH);
  const vig = ctx.createRadialGradient(
    canvasW * 0.5,
    canvasH * 0.48,
    minDim * 0.45,
    canvasW * 0.5,
    canvasH * 0.5,
    maxDim * 0.65
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(2, 6, 18, 0.36)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Subtle slow diagonal anamorphic lens shimmer
  const drift = ((sec * 0.04) % 1) * canvasW;
  const sheen = ctx.createLinearGradient(drift - 240, 0, drift + 240, canvasH);
  sheen.addColorStop(0, 'rgba(56, 189, 248, 0)');
  sheen.addColorStop(0.5, 'rgba(186, 230, 253, 0.025)');
  sheen.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.restore();
}

/**
 * v6.5 Cinematic Anamorphic Horizontal Flare & Core Starburst
 */
export function drawAnamorphicFlare(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  intensity = 1.0,
  colorCore = '#FFFFFF',
  colorStreak = '#38BDF8',
  spanW = 720
): void {
  const a = clamp01(intensity);
  if (a <= 0.01) return;
  const baseAlpha = ctx.globalAlpha;

  ctx.save();
  ctx.globalAlpha = baseAlpha * a;

  const hGrad = ctx.createLinearGradient(cx - spanW * 0.5, cy, cx + spanW * 0.5, cy);
  hGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
  hGrad.addColorStop(0.32, `${colorStreak}44`);
  hGrad.addColorStop(0.5, `${colorCore}E8`);
  hGrad.addColorStop(0.68, `${colorStreak}44`);
  hGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, spanW * 0.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 88);
  glow.addColorStop(0, `${colorCore}D8`);
  glow.addColorStop(0.35, `${colorStreak}55`);
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 88, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * v6.5 Full-Bleed Theater Spotlight Focus (replaces heavy card borders)
 */
export function drawSpotlightFocus(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strength = 0.35,
  tintRgb = '56, 189, 248',
  canvasW = CANVAS_W,
  canvasH = CANVAS_H
): void {
  const st = clamp01(strength);
  if (st <= 0.01) return;
  const baseAlpha = ctx.globalAlpha;

  ctx.save();
  ctx.globalAlpha = baseAlpha * st;
  const spot = ctx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius);
  spot.addColorStop(0, `rgba(${tintRgb}, 0.24)`);
  spot.addColorStop(0.65, `rgba(${tintRgb}, 0.07)`);
  spot.addColorStop(1, 'rgba(3, 8, 22, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.restore();
}

/**
 * v6.5 Deterministic Impact / Fracture Sparks (mulberry32 physics)
 */
export function drawCinematicSparks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  elapsedSec: number,
  seed = 1047,
  count = 24,
  color = '#FBBF24',
  spreadAngle = Math.PI * 2
): void {
  if (elapsedSec <= 0 || elapsedSec >= 1.1) return;
  const p = clamp01(elapsedSec / 1.1);
  const env = (1 - p) * (1 - p);
  const rng = mulberry32(seed);
  const baseAlpha = ctx.globalAlpha;

  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const baseAng = -Math.PI * 0.5 + (rng() - 0.5) * spreadAngle;
    const speed = 130 + rng() * 290;
    const gravity = 210 * elapsedSec * elapsedSec;
    const dist = speed * elapsedSec * (1 - 0.35 * p);
    const sx = cx + Math.cos(baseAng) * dist;
    const sy = cy + Math.sin(baseAng) * dist + gravity;
    const tailDist = Math.max(0, dist - 26 * (1 - p * 0.6));
    const tx = cx + Math.cos(baseAng) * tailDist;
    const ty = cy + Math.sin(baseAng) * tailDist + gravity * 0.85;

    ctx.globalAlpha = baseAlpha * env * (0.55 + rng() * 0.45);
    ctx.strokeStyle = i % 4 === 0 ? '#FFFFFF' : color;
    ctx.lineWidth = 2.0 + rng() * 2.2;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(sx, sy);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * v6.5 Shockwave Ripple Transition Overlay (energetic concentric rings + soft RGB flash)
 */
export function drawShockwaveRippleWipe(
  ctx: CanvasRenderingContext2D,
  sec: number,
  cutSec: number,
  cx = CANVAS_W * 0.5,
  cy = CANVAS_H * 0.45,
  accentColor = '#FB7185',
  canvasW = CANVAS_W,
  canvasH = CANVAS_H
): void {
  const dt = sec - cutSec;
  if (dt < -0.45 || dt > 0.52) return;
  const p = clamp01((dt + 0.44) / 0.92);
  const maxR = Math.hypot(canvasW, canvasH) * 0.82;
  const baseAlpha = ctx.globalAlpha;

  ctx.save();
  for (let i = 0; i < 3; i++) {
    const lp = clamp01((p - i * 0.1) / 0.78);
    if (lp <= 0 || lp >= 1) continue;
    const r = lerp(30, maxR, easeOutCubic(lp));
    ctx.globalAlpha = baseAlpha * (1 - lp) * (1 - lp) * 0.85;
    ctx.strokeStyle = i === 0 ? '#FFFFFF' : accentColor;
    ctx.lineWidth = Math.max(2, (12 - i * 3) * (1 - lp));
    ctx.shadowColor = accentColor;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * v6.5 Radial Warp-Speed Star-Streak Transition (deep-time cosmic leap)
 */
export function drawWarpSpeedTransition(
  ctx: CanvasRenderingContext2D,
  sec: number,
  cutSec: number,
  cx = CANVAS_W * 0.5,
  cy = CANVAS_H * 0.44,
  accentColor = '#38BDF8',
  canvasW = CANVAS_W,
  canvasH = CANVAS_H
): void {
  const dt = sec - cutSec;
  if (dt < -0.52 || dt > 0.52) return;
  const p = clamp01((dt + 0.5) / 1.0);
  const env = Math.sin(p * Math.PI);
  const maxLen = Math.hypot(canvasW, canvasH) * 0.72;
  const rng = mulberry32(99071);
  const baseAlpha = ctx.globalAlpha;

  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const ang = rng() * Math.PI * 2;
    const phase = (rng() + p * (0.9 + rng() * 0.7)) % 1;
    const r0 = lerp(65, maxLen * 0.75, phase * phase);
    const r1 = r0 + lerp(40, 220, env) * (0.6 + rng() * 0.6);
    ctx.globalAlpha = baseAlpha * env * (0.35 + rng() * 0.55);
    ctx.strokeStyle = i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? accentColor : '#F59E0B';
    ctx.lineWidth = 1.8 + rng() * 2.6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.stroke();
  }
  ctx.restore();
}
