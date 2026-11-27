export { RS_COLORS, RS_FPS, RS_HEIGHT, RS_TRANSITION_PLAN, RS_WIDTH } from './palette';
export type { RSBackdropMood } from './palette';
export { RS_DEM_REGIONS, projectLonLatToDemPx } from './demRegions';
export type { RsDemRegionMeta } from './demRegions';
export {
  RS_ANNOTATIONS,
  RS_CHAPTERS,
  RS_CUE_TIMES,
  RS_DURATION_SEC,
  RS_SUBTITLES,
  RS_TITLE_CARD_WINDOW,
  RS_TOTAL_FRAMES,
} from './timeline';
export type { RSAnnotationCue, RSChapter, RSSubtitleCue } from './timeline';

// Real geographic river polylines [lonDeg, latDeg] projected onto Terrarium Web Mercator maps
export const YANGTZE_LONLAT: Array<[number, number]> = [
  [96.8, 33.4],
  [99.1, 30.8],
  [100.0, 27.2],
  [102.8, 26.5],
  [104.6, 28.8],
  [106.5, 29.6],
  [108.4, 31.0],
  [111.3, 30.7],
  [112.9, 29.5],
  [114.3, 30.6],
  [116.1, 29.7],
  [118.8, 32.1],
  [121.6, 31.35],
];

export const YELLOW_LONLAT: Array<[number, number]> = [
  [97.5, 34.8],
  [100.8, 35.9],
  [103.8, 36.1],
  [106.5, 38.5],
  [107.4, 40.9],
  [111.1, 40.3],
  [110.5, 36.2],
  [110.3, 34.6],
  [113.6, 34.9],
  [114.6, 34.85],
  [116.9, 36.7],
  [119.1, 37.75],
];

// Middle & lower Yangtze polyline specifically for `yangtze_flood` & `china_dual` zoom overlays
export const YANGTZE_LOWER_LONLAT: Array<[number, number]> = [
  [111.1, 30.75],
  [112.1, 30.2],
  [113.0, 29.5],
  [114.3, 30.58],
  [115.9, 29.8],
  [117.1, 30.55],
  [118.78, 32.06],
  [119.8, 32.25],
  [121.65, 31.4],
];

// Lower Yellow River suspended reach (Taohuayu / Zhengzhou -> Kaifeng -> Jinan -> Bohai)
export const YELLOW_LOWER_LONLAT: Array<[number, number]> = [
  [110.3, 34.6],
  [112.5, 34.8],
  [113.65, 34.92],
  [114.6, 34.88],
  [115.6, 35.6],
  [116.95, 36.72],
  [118.3, 37.45],
  [119.15, 37.75],
];

// Qinling-Huaihe 800mm annual precipitation boundary
export const QINLING_HUAIHE_LONLAT: Array<[number, number]> = [
  [105.6, 33.8],
  [108.8, 33.9],
  [112.0, 33.3],
  [115.6, 32.6],
  [119.8, 33.8],
];

// South-to-North Water Diversion Middle & East Routes
export const SNWD_MID_LONLAT: Array<[number, number]> = [
  [111.5, 32.6], // Danjiangkou
  [112.9, 33.7],
  [113.6, 34.8], // Zhengzhou
  [114.3, 36.1],
  [114.5, 38.0], // Shijiazhuang
  [116.4, 39.9], // Beijing
];

export const SNWD_EAST_LONLAT: Array<[number, number]> = [
  [119.5, 32.4], // Yangzhou
  [118.9, 33.6],
  [117.4, 34.7], // Xuzhou / Nansi Lake
  [116.3, 36.1],
  [116.8, 37.3],
  [117.2, 39.1], // Tianjin
];
