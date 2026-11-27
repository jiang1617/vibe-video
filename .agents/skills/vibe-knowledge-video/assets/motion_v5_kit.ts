/**
 * motion_v5_kit.ts — Vibe 知识大赏 v5.0 共享电影级动效与转场物理核心库
 * 融合 disney-animation-rule-skill、stage-and-camera 与 video-talkcraft 六式运动承接转场：
 *   1. Closed-form physical springs (无状态确定性闭合弹簧)
 *   2. Anticipation -> Impact -> Squash/Stretch -> Overshoot -> Settle 动作分层
 *   3. Boundary-matched camera transitions:
 *      - push_through (推穿承接)
 *      - whip_left / whip_right (横甩同向刹停 + 二段回稳)
 *      - overexpose_flip (径向不对称过曝翻页)
 *      - particle_weld (同 seed 物质粒子溶接跨场)
 *      - pullback_cool (冷却后拉收敛)
 *   4. Same-frame Split-Compare Wipe Slider (同构图前后滑动对比揭示)
 *   5. Fluid / Flow Streamline & Topographic Relief Helpers
 */

export const CANVAS_W = 1920;
export const CANVAS_H = 1080;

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

export function easeInCubic(t: number): number {
  const x = clamp01(t);
  return x * x * x;
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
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

/**
 * Closed-form physical spring solver (stage-and-camera / disney-animation-rule-skill).
 * Evaluated strictly from elapsed seconds dt (zero frame-to-frame state).
 * Presets:
 *  - Snappy UI / Pins: k=320, d=26 (crisp response, slight natural energy)
 *  - Containers / Map Cameras: k=170, d=26 (critically-damped heavyweight smoothness)
 *  - Dramatic Stamp / Callout Pop: k=220, d=16 (controlled overshoot & damped settle)
 */
export const SPRING_UI = { k: 320, d: 26 };
export const SPRING_CAMERA = { k: 165, d: 26 };
export const SPRING_POP = { k: 220, d: 16 };
export const SPRING_HEAVY = { k: 120, d: 24 };

export function springCurve(dt: number, k = 170, d = 26): number {
  if (dt <= 0) return 0;
  if (dt > 5.0) return 1;
  const w0 = Math.sqrt(k);
  const zeta = d / (2 * w0);
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return (
      1 -
      Math.exp(-zeta * w0 * dt) *
        (Math.cos(wd * dt) + ((zeta * w0) / wd) * Math.sin(wd * dt))
    );
  }
  return 1 - Math.exp(-w0 * dt) * (1 + w0 * dt);
}

/**
 * Disney 3-phase action curve: Anticipation pullback -> Fast Commit -> Damped Overshoot Settle
 */
export function disneyActionCurve(
  dt: number,
  durSec: number,
  pullback = 0.08,
  k = 230,
  d = 18
): number {
  if (dt <= 0) return 0;
  const antiDur = Math.min(0.16, durSec * 0.24);
  if (dt < antiDur) {
    return -pullback * Math.sin((dt / antiDur) * Math.PI);
  }
  return springCurve(dt - antiDur, k, d);
}

export function dampedWave(t: number, freq = 18, decay = 4.2): number {
  if (t <= 0) return 0;
  return Math.sin(t * freq) * Math.exp(-t * decay);
}

export type TransitionMode =
  | 'push_through'
  | 'whip_left'
  | 'whip_right'
  | 'overexpose_flip'
  | 'particle_weld'
  | 'pullback_cool';

export interface SceneCameraPose {
  scale: number;
  x: number;
  y: number;
  rotRad: number;
  alpha: number;
  streakIntensity: number; // directional velocity speed-lines during whip-pan
  streakDir: number; // -1 = left, +1 = right
  flashAlpha: number; // asymmetric radial overexpose intensity centered on cut
}

/**
 * Computes continuous, velocity-matched camera pose across scene boundaries (v5.0).
 * Guaranteed zero velocity break & never freezes at a flat wall during holds.
 */
export function evaluateSceneTransitionPose(
  sec: number,
  startSec: number,
  endSec: number,
  inMode: TransitionMode | 'none',
  outMode: TransitionMode | 'none',
  holdPushBase = 1.0,
  holdPushGain = 0.045
): SceneCameraPose {
  const dur = Math.max(1.0, endSec - startSec);
  const progress = clamp01((sec - startSec) / dur);
  let scale = lerp(holdPushBase, holdPushBase + holdPushGain, progress);
  let x = 0;
  let y = 0;
  let rotRad = 0;
  let alpha = 1;
  let streakIntensity = 0;
  let streakDir = -1;
  let flashAlpha = 0;

  // --- INCOMING BOUNDARY AROUND startSec ---
  if (inMode !== 'none' && startSec > 0.1) {
    const dt = sec - startSec;
    if (inMode === 'whip_left' || inMode === 'whip_right') {
      const sign = inMode === 'whip_left' ? 1 : -1; // leaves -x, enters from +x in same direction
      streakDir = -sign;
      const fin = clamp01((dt + 0.16) / 0.28);
      alpha *= fin;
      if (dt < 0.44) {
        const bp = clamp01((dt + 0.14) / 0.56);
        const settleP = 1 - Math.pow(1 - bp, 3);
        x += sign * 480 * (1 - settleP);
        scale += 0.08 * (1 - settleP);
        streakIntensity = Math.max(streakIntensity, (1 - settleP) * 0.92);
        // 2-stage rotational settle so angle stabilizes cleanly without stopping motion!
        const rotDecay = 1 - clamp01((dt + 0.10) / 0.88);
        rotRad += sign * 0.022 * (1 - easeOutCubic(1 - rotDecay));
      }
    } else if (inMode === 'push_through') {
      const fin = smoothstep(startSec - 0.26, startSec + 0.24, sec);
      alpha *= fin;
      if (dt < 0.65) {
        const settle = 1 - easeOutCubic(clamp01((dt + 0.20) / 0.85));
        scale += 0.16 * settle;
        streakIntensity = Math.max(streakIntensity, 0.35 * settle);
      }
    } else if (inMode === 'overexpose_flip') {
      const fin = smoothstep(startSec - 0.22, startSec + 0.20, sec);
      alpha *= fin;
      if (dt < 0.62) {
        const settle = 1 - easeOutCubic(clamp01((dt + 0.16) / 0.78));
        scale += 0.26 * settle;
      }
      // Asymmetric post-cut light falloff (rise is handled by outgoing side!)
      if (dt >= -0.02 && dt < 0.44) {
        flashAlpha = Math.max(
          flashAlpha,
          0.46 * (1 - easeOutCubic(clamp01((dt + 0.02) / 0.46)))
        );
      }
    } else if (inMode === 'particle_weld') {
      const fin = smoothstep(startSec - 0.28, startSec + 0.28, sec);
      alpha *= fin;
      if (dt < 0.55) {
        const settle = 1 - easeOutCubic(clamp01((dt + 0.22) / 0.77));
        scale += 0.03 * settle;
        y += 14 * settle;
      }
    } else if (inMode === 'pullback_cool') {
      const fin = smoothstep(startSec - 0.30, startSec + 0.32, sec);
      alpha *= fin;
      // Only transition mode allowed to start slightly < 1.0 and pull into equilibrium!
      const pullP = easeOutCubic(clamp01((dt + 0.25) / 1.15));
      scale = lerp(0.91, 1.0, pullP) + holdPushGain * progress;
    }
  }

  // --- OUTGOING BOUNDARY AROUND endSec ---
  if (outMode !== 'none') {
    const dt = sec - endSec; // negative before cut, >=0 slightly into overlap
    if (outMode === 'whip_left' || outMode === 'whip_right') {
      const sign = outMode === 'whip_left' ? -1 : 1;
      streakDir = sign;
      const fout = 1 - smoothstep(endSec - 0.12, endSec + 0.18, sec);
      alpha *= fout;
      if (dt > -0.44) {
        const wp = easeInCubic(clamp01((dt + 0.44) / 0.50));
        x += sign * 500 * wp;
        rotRad += sign * 0.024 * wp;
        streakIntensity = Math.max(streakIntensity, wp * 0.95);
      }
    } else if (outMode === 'push_through') {
      const fout = 1 - smoothstep(endSec - 0.20, endSec + 0.26, sec);
      alpha *= fout;
      if (dt > -0.55) {
        const push = easeInCubic(clamp01((dt + 0.55) / 0.65));
        scale += 0.30 * push;
        streakIntensity = Math.max(streakIntensity, 0.40 * push);
      }
    } else if (outMode === 'overexpose_flip') {
      const fout = 1 - smoothstep(endSec - 0.18, endSec + 0.22, sec);
      alpha *= fout;
      if (dt > -0.52) {
        const push = easeInCubic(clamp01((dt + 0.52) / 0.62));
        scale += 0.42 * push;
      }
      // Pre-cut radial light surge peaking right at endSec
      if (dt > -0.28 && dt <= 0.02) {
        const rise = easeInCubic(clamp01((dt + 0.28) / 0.28));
        flashAlpha = Math.max(flashAlpha, 0.48 * rise);
      }
    } else if (outMode === 'particle_weld') {
      const fout = 1 - smoothstep(endSec - 0.25, endSec + 0.28, sec);
      alpha *= fout;
      if (dt > -0.55) {
        const lift = easeInCubic(clamp01((dt + 0.55) / 0.62));
        y -= 18 * lift;
        scale += 0.03 * lift;
      }
    } else if (outMode === 'pullback_cool') {
      const fout = 1 - smoothstep(endSec - 0.26, endSec + 0.30, sec);
      alpha *= fout;
    }
  }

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
 * Applies full CameraPose (zoom + pan + shake + micro-tilt) around canvas center
 */
export function applyPoseCamera(
  ctx: CanvasRenderingContext2D,
  pose: SceneCameraPose,
  extraPanX = 0,
  extraPanY = 0,
  shakeX = 0,
  shakeY = 0,
  fn: () => void,
  canvasW?: number,
  canvasH?: number
): void {
  const cw = canvasW ?? (ctx.canvas?.width || CANVAS_W);
  const ch = canvasH ?? (ctx.canvas?.height || CANVAS_H);
  ctx.save();
  ctx.globalAlpha *= pose.alpha;
  ctx.translate(
    cw * 0.5 + pose.x + extraPanX + shakeX,
    ch * 0.5 + pose.y + extraPanY + shakeY
  );
  if (Math.abs(pose.rotRad) > 1e-5) ctx.rotate(pose.rotRad);
  ctx.scale(pose.scale, pose.scale);
  ctx.translate(-cw * 0.5, -ch * 0.5);
  fn();
  ctx.restore();
}

/**
 * Deterministic directional velocity smear lines during whip-pan / push-through transitions
 */
export function drawTransitionOverlays(
  ctx: CanvasRenderingContext2D,
  pose: SceneCameraPose,
  accentColor = '#38BDF8',
  sec = 0,
  canvasW?: number,
  canvasH?: number
): void {
  const cw = canvasW ?? (ctx.canvas?.width || CANVAS_W);
  const ch = canvasH ?? (ctx.canvas?.height || CANVAS_H);
  if (pose.streakIntensity > 0.05) {
    ctx.save();
    ctx.globalAlpha = pose.streakIntensity * 0.34;
    const rng = mulberry32(90125);
    for (let i = 0; i < 22; i++) {
      const y = 70 + rng() * (ch - 140);
      const len = 180 + rng() * 380;
      const xBase = rng() * cw;
      const x = ((xBase + pose.streakDir * sec * 2400) % (cw + 400)) - 200;
      const g = ctx.createLinearGradient(x, y, x + len * pose.streakDir, y);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, accentColor);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.5 + rng() * 2.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len * pose.streakDir, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (pose.flashAlpha > 0.01) {
    ctx.save();
    const maxDim = Math.max(cw, ch);
    const g = ctx.createRadialGradient(
      cw * 0.5,
      ch * 0.46,
      20,
      cw * 0.5,
      ch * 0.46,
      maxDim * 0.55
    );
    g.addColorStop(0, `rgba(255, 250, 235, ${pose.flashAlpha.toFixed(3)})`);
    g.addColorStop(
      0.5,
      `rgba(253, 224, 71, ${(pose.flashAlpha * 0.45).toFixed(3)})`
    );
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();
  }
}

/**
 * video-talkcraft Particle-Weld Transition:
 * Same seeded particle flock ascends continuously across a scene cut (outward before cut -> coalesce after cut)
 */
export function drawParticleWeldOverlay(
  ctx: CanvasRenderingContext2D,
  sec: number,
  cutSec: number,
  seed: number,
  box: { cx: number; cy: number; w: number; h: number },
  colorOut: string,
  colorIn: string,
  count = 42
): void {
  const dt = sec - cutSec;
  if (dt < -0.65 || dt > 0.85) return;

  const rng = mulberry32(seed);
  ctx.save();
  for (let i = 0; i < count; i++) {
    const ox = (rng() - 0.5) * box.w;
    const oy = (rng() - 0.5) * box.h;
    const delay = rng() * 0.22;
    const riseH = 140 + rng() * 190;
    const sway = (rng() - 0.5) * 84;
    const size = 3.5 + rng() * 6.5;

    // Continuous upward stream centered on dt = 0:
    // tNorm in [-1, 1], where -1 = at rest in outgoing object, 0 = crossing cut mid-air, +1 = settled in new object
    const localT = clamp01((dt + 0.60 - delay) / 1.15);
    if (localT <= 0.01 || localT >= 0.99) continue;

    const alpha = Math.sin(localT * Math.PI);
    const x = box.cx + ox + Math.sin(localT * Math.PI) * sway;
    // Before cut rises above box.cy; after cut keeps rising from below toward box.cy!
    const y =
      localT < 0.5
        ? box.cy + oy - easeOutCubic(localT * 2) * riseH * 0.65
        : box.cy + oy + (1 - easeOutCubic((localT - 0.5) * 2)) * riseH * 0.65;

    ctx.globalAlpha = alpha * 0.88;
    ctx.fillStyle = localT < 0.5 ? colorOut : colorIn;
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(x, y, size * (0.65 + 0.35 * alpha), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Same-frame Split-Compare Wipe Slider (video-talkcraft `split-compare-slider`):
 * Compares BEFORE vs AFTER inside exact pixel-locked coordinates so zero position hunting happens!
 */
export function drawSplitCompareSlider(
  ctx: CanvasRenderingContext2D,
  opts: {
    cx: number;
    cy: number;
    w: number;
    h: number;
    dividerFrac: number; // 0 = all AFTER, 1 = all BEFORE
    labelBefore: string;
    labelAfter: string;
    drawBefore: () => void;
    drawAfter: () => void;
    borderAccent?: string;
    fontSize?: number;
  }
): void {
  const {
    cx,
    cy,
    w,
    h,
    dividerFrac,
    labelBefore,
    labelAfter,
    drawBefore,
    drawAfter,
    borderAccent = 'rgba(245, 158, 11, 0.55)',
    fontSize = 22,
  } = opts;
  const x0 = cx - w * 0.5;
  const y0 = cy - h * 0.5;
  const p = clamp01(dividerFrac);
  const splitX = x0 + w * p;

  ctx.save();
  // Outer rounded frame clip
  ctx.beginPath();
  ctx.roundRect(x0, y0, w, h, 18);
  ctx.clip();

  // Bottom layer: AFTER full frame
  ctx.save();
  drawAfter();
  ctx.restore();

  // Top layer: BEFORE clipped strictly to left of splitX
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, w * p, h);
  ctx.clip();
  drawBefore();
  ctx.restore();

  // Crisp glowing divider bar + center handle knob
  ctx.strokeStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 14;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(splitX, y0);
  ctx.lineTo(splitX, y0 + h);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Handle circle + directional chevrons (pure Canvas paths, zero Emoji)
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(splitX, cy, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#FCD34D';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(splitX - 6, cy - 6);
  ctx.lineTo(splitX - 11, cy);
  ctx.lineTo(splitX - 6, cy + 6);
  ctx.moveTo(splitX + 6, cy - 6);
  ctx.lineTo(splitX + 11, cy);
  ctx.lineTo(splitX + 6, cy + 6);
  ctx.stroke();

  // Reveal labels ONLY when that side owns >= 26% width (prevents cramped label overlapping!)
  ctx.font = `800 ${fontSize}px "Noto Sans SC", sans-serif`;
  ctx.textBaseline = 'middle';
  const pillH = fontSize + 14;
  if (p >= 0.26) {
    const bw = ctx.measureText(labelBefore).width + 28;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x0 + 20, y0 + 18, bw, pillH, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E0F2FE';
    ctx.textAlign = 'center';
    ctx.fillText(labelBefore, x0 + 20 + bw * 0.5, y0 + 18 + pillH * 0.5);
  }
  if (1 - p >= 0.26) {
    const aw = ctx.measureText(labelAfter).width + 28;
    ctx.fillStyle = 'rgba(30, 12, 16, 0.86)';
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.78)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x0 + w - 20 - aw, y0 + 18, aw, pillH, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFE4E6';
    ctx.textAlign = 'center';
    ctx.fillText(labelAfter, x0 + w - 20 - aw * 0.5, y0 + 18 + pillH * 0.5);
  }

  ctx.restore();

  // Frame crisp border on top
  ctx.save();
  ctx.strokeStyle = borderAccent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x0, y0, w, h, 18);
  ctx.stroke();
  ctx.restore();
}
