import {
  applyPoseCamera,
  drawFilmFinishOverlay,
  drawLiquidWaveWipe,
  drawShockwaveRippleWipe,
  drawSpotlightFocus,
  drawTransitionOverlays,
  drawWarpSpeedTransition,
  SceneCameraPose,
} from '../../.agents/skills/vibe-knowledge-video/assets/motion_v6_kit';
import { D25_HEIGHT, D25_WIDTH } from './palette';

export {
  SPRING_CAMERA,
  SPRING_HEAVY,
  SPRING_POP,
  SPRING_UI,
  clamp01,
  dampedWave,
  disneyActionCurve,
  drawAnamorphicFlare,
  drawChromaticImpact,
  drawCinematicSparks,
  drawParticleWeldOverlay,
  drawSonarIrisOverlay,
  drawSplitCompareSlider,
  easeInCubic,
  easeInOutCubic,
  easeOutCubic,
  evaluateSceneTransitionPoseV6,
  lerp,
  mulberry32,
  noise2D,
  smoothstep,
  springCurve,
} from '../../.agents/skills/vibe-knowledge-video/assets/motion_v6_kit';
export type {
  SceneCameraPose,
  TransitionMode,
  TransitionModeV6,
} from '../../.agents/skills/vibe-knowledge-video/assets/motion_v6_kit';

export function applyVerticalPose(
  ctx: CanvasRenderingContext2D,
  pose: SceneCameraPose,
  extraPanX = 0,
  extraPanY = 0,
  shakeX = 0,
  shakeY = 0,
  fn: () => void
): void {
  applyPoseCamera(
    ctx,
    pose,
    extraPanX,
    extraPanY,
    shakeX,
    shakeY,
    fn,
    D25_WIDTH,
    D25_HEIGHT
  );
}

export function drawVerticalSpotlight(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strength = 0.38,
  tintRgb = '56, 189, 248'
): void {
  drawSpotlightFocus(
    ctx,
    cx,
    cy,
    radius,
    strength,
    tintRgb,
    D25_WIDTH,
    D25_HEIGHT
  );
}

export function drawVerticalWaveWipe(
  ctx: CanvasRenderingContext2D,
  sec: number,
  cutSec: number,
  direction: 'left' | 'right' = 'left',
  colorDeep = '#03182E',
  colorMid = '#0284C7',
  colorFoam = '#E0F2FE'
): void {
  drawLiquidWaveWipe(
    ctx,
    sec,
    cutSec,
    direction,
    colorDeep,
    colorMid,
    colorFoam,
    D25_WIDTH,
    D25_HEIGHT
  );
}

export function drawVerticalShockRipple(
  ctx: CanvasRenderingContext2D,
  sec: number,
  cutSec: number,
  cx = D25_WIDTH * 0.5,
  cy = D25_HEIGHT * 0.45,
  accentColor = '#FB7185'
): void {
  drawShockwaveRippleWipe(
    ctx,
    sec,
    cutSec,
    cx,
    cy,
    accentColor,
    D25_WIDTH,
    D25_HEIGHT
  );
}

export function drawVerticalWarpZoom(
  ctx: CanvasRenderingContext2D,
  sec: number,
  cutSec: number,
  cx = D25_WIDTH * 0.5,
  cy = D25_HEIGHT * 0.44,
  accentColor = '#38BDF8'
): void {
  drawWarpSpeedTransition(
    ctx,
    sec,
    cutSec,
    cx,
    cy,
    accentColor,
    D25_WIDTH,
    D25_HEIGHT
  );
}

export function drawVerticalTransitionOverlays(
  ctx: CanvasRenderingContext2D,
  pose: SceneCameraPose,
  accentColor = '#38BDF8',
  sec = 0
): void {
  drawTransitionOverlays(ctx, pose, accentColor, sec, D25_WIDTH, D25_HEIGHT);
}

export function drawVerticalFilmFinish(
  ctx: CanvasRenderingContext2D,
  sec: number
): void {
  drawFilmFinishOverlay(ctx, sec, D25_WIDTH, D25_HEIGHT);
}
