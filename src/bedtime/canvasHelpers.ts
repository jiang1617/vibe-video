import { BEDTIME_COLORS, BEDTIME_HEIGHT, BEDTIME_WIDTH } from './constants';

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

interface StarParticle {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
}

const STARS: StarParticle[] = (() => {
  const rng = mulberry32(202611);
  const arr: StarParticle[] = [];
  for (let i = 0; i < 95; i++) {
    arr.push({
      x: rng() * BEDTIME_WIDTH,
      y: rng() * BEDTIME_HEIGHT,
      r: 0.8 + rng() * 1.6,
      phase: rng() * Math.PI * 2,
      speed: 0.6 + rng() * 1.4,
      driftX: (rng() - 0.5) * 4.0,
      driftY: -1.4 - rng() * 3.5,
    });
  }
  return arr;
})();

export function drawBedtimeBackdrop(
  ctx: CanvasRenderingContext2D,
  sec: number
): void {
  const bg = ctx.createRadialGradient(
    BEDTIME_WIDTH * 0.5,
    BEDTIME_HEIGHT * 0.42,
    80,
    BEDTIME_WIDTH * 0.5,
    BEDTIME_HEIGHT * 0.5,
    BEDTIME_WIDTH * 0.72
  );
  bg.addColorStop(0, BEDTIME_COLORS.bgCenter);
  bg.addColorStop(1, BEDTIME_COLORS.bgDeep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, BEDTIME_WIDTH, BEDTIME_HEIGHT);

  // Subtle midnight clock dial arcs behind hero zone
  ctx.save();
  ctx.translate(BEDTIME_WIDTH * 0.5, 415);
  for (const r of [240, 390, 540]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.038)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  // 12 subtle radial clock ticks
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 525, Math.sin(a) * 525);
    ctx.lineTo(Math.cos(a) * 545, Math.sin(a) * 545);
    ctx.strokeStyle = 'rgba(229, 184, 91, 0.07)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();

  // Gentle ambient particles
  for (let i = 0; i < STARS.length; i++) {
    const s = STARS[i];
    const sx = (s.x + s.driftX * sec + BEDTIME_WIDTH) % BEDTIME_WIDTH;
    const sy = (s.y + s.driftY * sec + BEDTIME_HEIGHT) % BEDTIME_HEIGHT;
    const twinkle =
      0.26 + 0.74 * (0.5 + 0.5 * Math.sin(sec * s.speed + s.phase));
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 6 === 0
        ? `rgba(252, 211, 77, ${(0.24 * twinkle).toFixed(3)})`
        : `rgba(186, 230, 253, ${(0.18 * twinkle).toFixed(3)})`;
    ctx.fill();
  }
}

export function drawPanelCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor = 'rgba(125, 211, 252, 0.25)',
  fillColor = 'rgba(12, 18, 40, 0.84)',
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
  const padX = 22;
  const boxW = metrics.width + padX * 2;
  const boxH = fontSize + 18;
  ctx.beginPath();
  ctx.roundRect(x - boxW * 0.5, y - boxH * 0.5, boxW, boxH, boxH * 0.5);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

export function drawBatteryMeter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pct: number,
  label: string,
  fillColor: string,
  sec: number,
  isCharging = false
): void {
  const clamped = clamp01(pct / 100);
  ctx.save();

  // Battery cap on right or top (horizontal clean pill battery)
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
  ctx.stroke();

  // Positive terminal tip on top
  ctx.beginPath();
  ctx.roundRect(x + w * 0.34, y - 12, w * 0.32, 12, 5);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
  ctx.fill();

  // Inner liquid fill rising from bottom
  const innerPad = 8;
  const innerX = x + innerPad;
  const innerW = w - innerPad * 2;
  const innerMaxH = h - innerPad * 2;
  const fillH = Math.max(8, innerMaxH * clamped);
  const fillTop = y + h - innerPad - fillH;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(innerX, y + innerPad, innerW, innerMaxH, 10);
  ctx.clip();

  // Gentle slosh wave on top surface
  ctx.beginPath();
  ctx.moveTo(innerX, y + h);
  for (let px = 0; px <= innerW; px += 8) {
    const wave =
      Math.sin(sec * 3.8 + px * 0.06) * (clamped > 0.05 && clamped < 0.96 ? 4 : 1);
    ctx.lineTo(innerX + px, fillTop + wave);
  }
  ctx.lineTo(innerX + innerW, y + h);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, fillTop, 0, y + h);
  grad.addColorStop(0, fillColor);
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.4)');
  ctx.fillStyle = fillColor;
  ctx.fill();

  // Rising healing bubbles if charging
  if (isCharging) {
    for (let b = 0; b < 5; b++) {
      const cycle = ((sec * 0.75 + b * 0.21) % 1);
      const bx = innerX + (0.2 + 0.6 * ((b * 0.37) % 1)) * innerW;
      const by = y + h - innerPad - cycle * fillH;
      ctx.beginPath();
      ctx.arc(bx, by, 3.5 + (b % 3), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fill();
    }
  }
  ctx.restore();

  // Big clear % text centered inside battery
  ctx.font = '800 38px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 8;
  ctx.fillText(`${Math.round(pct)}%`, x + w * 0.5, y + h * 0.5);
  ctx.shadowBlur = 0;

  // Label below
  ctx.font = '700 28px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillStyle = BEDTIME_COLORS.textMain;
  ctx.fillText(label, x + w * 0.5, y + h + 38);

  ctx.restore();
}

export function drawPhoneFeedScreen(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  sec: number,
  isLit = true,
  clockText = '01:38'
): void {
  ctx.save();
  // Soft phone glow
  if (isLit) {
    const glow = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.5,
      10,
      x + w * 0.5,
      y + h * 0.5,
      w * 1.4
    );
    glow.addColorStop(0, 'rgba(125, 211, 252, 0.38)');
    glow.addColorStop(0.5, 'rgba(251, 146, 60, 0.14)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, w * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Phone bezel
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 24);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = isLit ? '#94A3B8' : '#334155';
  ctx.stroke();

  if (!isLit) {
    // Dark sleeping screen
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 8, w - 16, h - 16, 18);
    ctx.fillStyle = '#070B16';
    ctx.fill();
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('已息屏', x + w * 0.5, y + h * 0.5);
    ctx.restore();
    return;
  }

  // Lit scrolling clip feed
  const sx = x + 9;
  const sy = y + 9;
  const sw = w - 18;
  const sh = h - 18;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 17);
  ctx.clip();

  const cardPeriod = 1.45;
  const swipeIdx = Math.floor(sec / cardPeriod);
  const swipeFrac = clamp01(((sec % cardPeriod) - 1.05) / 0.35);
  const scrollEase = easeInOutCubic(swipeFrac);

  const feedPalettes = [
    ['#1D4ED8', '#F97316', '搞笑猫咪'],
    ['#7C3AED', '#FACC15', '美食探店'],
    ['#BE123C', '#38BDF8', '八卦吃瓜'],
    ['#047857', '#FDE047', '开箱盲盒'],
  ];

  for (let offset = 0; offset <= 1; offset++) {
    const idx = (swipeIdx + offset) % feedPalettes.length;
    const pal = feedPalettes[idx];
    const cardY = sy + (offset - scrollEase) * sh;

    const cg = ctx.createLinearGradient(sx, cardY, sx, cardY + sh);
    cg.addColorStop(0, pal[0]);
    cg.addColorStop(1, '#0F172A');
    ctx.fillStyle = cg;
    ctx.fillRect(sx, cardY, sw, sh);

    // Mini animated circle emblem in video card
    const bob = Math.sin(sec * 5 + idx) * 8;
    ctx.beginPath();
    ctx.arc(sx + sw * 0.5, cardY + sh * 0.48 + bob, sw * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = pal[1];
    ctx.globalAlpha = 0.88;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Right side little heart/comment dots
    for (let d = 0; d < 3; d++) {
      ctx.beginPath();
      ctx.arc(sx + sw - 18, cardY + sh * (0.58 + d * 0.11), 6, 0, Math.PI * 2);
      ctx.fillStyle = d === 0 ? '#FB7185' : 'rgba(255,255,255,0.78)';
      ctx.fill();
    }

    // Bottom clip label pill
    ctx.font = '700 20px "Noto Sans SC", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`▶ ${pal[2]}`, sx + 12, cardY + sh - 16);
  }

  // Status clock bar on top
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(sx, sy, sw, 32);
  ctx.font = '800 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#F8FAFC';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clockText, sx + sw * 0.5, sy + 17);

  ctx.restore();
  ctx.restore();
}

export function drawBrainBuddy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  sec: number,
  role: 'blue' | 'orange',
  mood: 'strong' | 'exhausted' | 'held_back' | 'party'
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const isBlue = role === 'blue';
  const mainCol = isBlue ? BEDTIME_COLORS.bluePlanner : BEDTIME_COLORS.orange;
  const glowCol = isBlue
    ? 'rgba(56, 189, 248, 0.35)'
    : 'rgba(251, 146, 60, 0.38)';

  const bob =
    mood === 'exhausted'
      ? Math.sin(sec * 1.4) * 3
      : mood === 'party'
        ? Math.abs(Math.sin(sec * 5.2)) * -12
        : Math.sin(sec * 2.8) * 4;

  ctx.translate(0, bob);

  // Soft aura
  const aura = ctx.createRadialGradient(0, -10, 12, 0, -10, 95);
  aura.addColorStop(0, mood === 'exhausted' ? 'rgba(100,116,139,0.18)' : glowCol);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -10, 95, 0, Math.PI * 2);
  ctx.fill();

  // Body (rounded cute pill-bean character)
  const slump = mood === 'exhausted' ? 0.14 : mood === 'party' ? Math.sin(sec * 5.2) * 0.08 : 0;
  ctx.rotate(slump);

  ctx.beginPath();
  ctx.roundRect(-48, -58, 96, 108, 44);
  ctx.fillStyle = mood === 'exhausted' ? '#475569' : mainCol;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = mood === 'exhausted' ? '#64748B' : '#FFFFFF';
  ctx.stroke();

  if (isBlue) {
    // Neat little glasses on Careful Blue
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(-18, -14, 13, 0, Math.PI * 2);
    ctx.arc(18, -14, 13, 0, Math.PI * 2);
    ctx.moveTo(-5, -14);
    ctx.lineTo(5, -14);
    ctx.stroke();

    if (mood === 'exhausted') {
      // Closed sleepy lines
      ctx.beginPath();
      ctx.moveTo(-26, -13);
      ctx.quadraticCurveTo(-18, -8, -10, -13);
      ctx.moveTo(10, -13);
      ctx.quadraticCurveTo(18, -8, 26, -13);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Open sleepy mouth
      ctx.beginPath();
      ctx.ellipse(0, 12, 7, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#0F172A';
      ctx.fill();

      // Floating Zzz
      const zFloat = (sec * 0.8) % 1;
      ctx.font = '800 28px "Inter", sans-serif';
      ctx.fillStyle = `rgba(125, 211, 252, ${(1 - zFloat).toFixed(2)})`;
      ctx.textAlign = 'center';
      ctx.fillText('Zzz', 52 + zFloat * 14, -55 - zFloat * 28);
    } else {
      // Sharp determined eyes
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(-18, -14, 5, 0, Math.PI * 2);
      ctx.arc(18, -14, 5, 0, Math.PI * 2);
      ctx.fill();
      // Serious mouth
      ctx.beginPath();
      ctx.moveTo(-12, 12);
      ctx.lineTo(12, 12);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
  } else {
    // Playful Orange: expressive excited eyes & little orange spark hair tuft
    ctx.beginPath();
    ctx.moveTo(-6, -58);
    ctx.quadraticCurveTo(0, -82, 12, -62);
    ctx.quadraticCurveTo(22, -78, 20, -54);
    ctx.fillStyle = '#FCD34D';
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-18, -14, mood === 'held_back' ? 6 : 7.5, 0, Math.PI * 2);
    ctx.arc(18, -14, mood === 'held_back' ? 6 : 7.5, 0, Math.PI * 2);
    ctx.fill();
    // Eye sparkle
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-16, -16, 2.5, 0, Math.PI * 2);
    ctx.arc(20, -16, 2.5, 0, Math.PI * 2);
    ctx.fill();

    if (mood === 'party') {
      // Big joyful D-grin
      ctx.beginPath();
      ctx.arc(0, 6, 16, 0, Math.PI);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      // Little party confetti sparks around head
      for (let s = 0; s < 4; s++) {
        const ang = sec * 3 + s * (Math.PI * 0.5);
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * 72, Math.sin(ang) * 52 - 15, 5, 0, Math.PI * 2);
        ctx.fillStyle = s % 2 === 0 ? '#FCD34D' : '#F43F5E';
        ctx.fill();
      }
    } else {
      // Cheeky wavy smile
      ctx.beginPath();
      ctx.arc(0, 10, 10, 0.2, Math.PI - 0.2);
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawSleepyViewer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  sec: number,
  state: 'scrolling' | 'startled' | 'sleeping'
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Cozy pillow / blanket base arc
  ctx.beginPath();
  ctx.roundRect(-110, 48, 220, 66, 30);
  ctx.fillStyle = '#1E293B';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.stroke();

  // Head bobbing gently when sleepy & scrolling
  const headNod =
    state === 'scrolling' ? Math.max(0, Math.sin(sec * 2.1)) * 0.14 : 0;
  ctx.save();
  ctx.rotate(headNod);

  // Head
  ctx.beginPath();
  ctx.arc(0, -10, 64, 0, Math.PI * 2);
  ctx.fillStyle = '#E2E8F0';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle =
    state === 'sleeping' ? BEDTIME_COLORS.emerald : BEDTIME_COLORS.blueBright;
  ctx.stroke();

  if (state === 'sleeping') {
    // Peaceful curved closed eyes + blush
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-34, -14);
    ctx.quadraticCurveTo(-22, -4, -10, -14);
    ctx.moveTo(10, -14);
    ctx.quadraticCurveTo(22, -4, 34, -14);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 10, 11, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Floating peaceful Zzz
    for (let z = 0; z < 3; z++) {
      const p = ((sec * 0.45 + z * 0.33) % 1);
      ctx.font = `800 ${Math.round(24 + z * 5)}px "Inter", sans-serif`;
      ctx.fillStyle = `rgba(52, 211, 153, ${(1 - p).toFixed(2)})`;
      ctx.textAlign = 'center';
      ctx.fillText('Z', 56 + p * 30, -54 - p * 48);
    }
  } else if (state === 'startled') {
    // Wide open startled eyes
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-22, -16, 9, 0, Math.PI * 2);
    ctx.arc(22, -16, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 14, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Half-shut drooping eyes + dark under-eye circles!
    // Under-eye dark circles (panda bags!)
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-22, -8, 13, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(22, -8, 13, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Droopy half-lids
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(-22, -15, 11, 4.5, 0.08, 0, Math.PI * 2);
    ctx.ellipse(22, -15, 11, 4.5, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // Subtle phone light reflection glow on chin/face
    ctx.beginPath();
    ctx.arc(0, 18, 8, 0, Math.PI);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Soft glowing Zzz/sleepy cue while still scrolling
    const zFloat = (sec * 0.65) % 1;
    const zVis = Math.sin(zFloat * Math.PI);
    ctx.font = '800 28px "Noto Sans SC", "Inter", sans-serif';
    ctx.fillStyle = `rgba(186, 230, 253, ${(0.9 * zVis).toFixed(2)})`;
    ctx.textAlign = 'center';
    ctx.fillText('困...', -72 - zFloat * 14, -52 - zFloat * 28);
  }
  ctx.restore();

  ctx.restore();
}
