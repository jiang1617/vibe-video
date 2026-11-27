import {
  applyPoseCamera,
  drawFilmFinishOverlay,
  drawLiquidWaveWipe,
  drawTransitionOverlays,
  SceneCameraPose,
} from '../../.agents/skills/vibe-knowledge-video/assets/motion_v6_kit';
import { RS_HEIGHT, RS_WIDTH } from './palette';

export {
  SPRING_CAMERA,
  SPRING_HEAVY,
  SPRING_POP,
  SPRING_UI,
  clamp01,
  dampedWave,
  disneyActionCurve,
  drawChromaticImpact,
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
    RS_WIDTH,
    RS_HEIGHT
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
    RS_WIDTH,
    RS_HEIGHT
  );
}

export function drawVerticalTransitionOverlays(
  ctx: CanvasRenderingContext2D,
  pose: SceneCameraPose,
  accentColor = '#38BDF8',
  sec = 0
): void {
  drawTransitionOverlays(ctx, pose, accentColor, sec, RS_WIDTH, RS_HEIGHT);
}

export function drawVerticalFilmFinish(
  ctx: CanvasRenderingContext2D,
  sec: number
): void {
  drawFilmFinishOverlay(ctx, sec, RS_WIDTH, RS_HEIGHT);
}
