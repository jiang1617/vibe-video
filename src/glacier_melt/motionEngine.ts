/**
 * 《假如地球上所有的冰川一夜融化》动效引擎桥接
 * 直接复用 v6.5.0 电影级动效工具集与 Disney 动画规律曲线。
 */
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
  drawAnamorphicFlare,
  drawChromaticImpact,
  drawCinematicSparks,
  drawFilmFinishOverlay,
  drawLiquidWaveWipe,
  drawShockwaveRippleWipe,
  drawSonarIrisOverlay,
  drawSplitCompareSlider,
  drawSpotlightFocus,
  drawTransitionOverlays,
  drawWarpSpeedTransition,
  drawWaterlineCutaway,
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
  TransitionModeV6,
} from '../../.agents/skills/vibe-knowledge-video/assets/motion_v6_kit';
