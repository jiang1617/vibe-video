export const GUOMAN_COLORS = {
  bgInk: '#07070A',
  crimsonFlame: '#FF3B1D',
  moltenGold: '#FFB830',
  cyanArc: '#38E8FF',
  bossBlood: '#C81428',
  bossCrimsonGlow: '#FF2A45',
  paperWhite: '#F7F3EA',
  inkShadow: '#050508',
} as const;

export const GUOMAN_FONTS = {
  calligraphy:
    '"STXingkai", "华文行楷", "STLiti", "华文隶书", "STKAITI", "KaiTi", "STKaiti", serif',
  sans: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "SimHei", sans-serif',
  mono: '"Consolas", "SFMono-Regular", monospace',
} as const;

/** 抖音 / B站竖屏 9:16 安全区常量 (基于 1080x1920 画布) */
export const GUOMAN_SAFE_AREA = {
  subtitleBottomPx: 295,
  leftMarginPx: 68,
  rightMarginPx: 118,
  topMarginPx: 120,
} as const;

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - (1 - x) ** 3;
}

export function easeInCubic(t: number): number {
  const x = clamp01(t);
  return x * x * x;
}

export function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x >= 1 ? 1 : 1 - 2 ** (-10 * x);
}

/** 过冲回弹缓动（适合大字砸落 / 冲击缩放） */
export function easeOutBack(t: number, overshoot = 1.70158): number {
  const x = clamp01(t) - 1;
  return 1 + (overshoot + 1) * x ** 3 + overshoot * x ** 2;
}

/** 确定性伪随机 [0, 1)，保证 Remotion 多线程乱序渲染绝对一致 */
export function seededRand(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
