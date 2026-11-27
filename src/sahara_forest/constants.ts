import {
  SF_ANNOTATIONS,
  SF_CHAPTERS,
  SF_CUE_TIMES,
  SF_DURATION_SEC,
  SF_FPS,
  SF_HEIGHT,
  SF_SUBTITLES,
  SF_TITLE_CARD_WINDOW,
  SF_TOTAL_FRAMES,
  SF_WIDTH,
} from './timeline';

export {
  SF_ANNOTATIONS,
  SF_CHAPTERS,
  SF_CUE_TIMES,
  SF_DURATION_SEC,
  SF_FPS,
  SF_HEIGHT,
  SF_SUBTITLES,
  SF_TITLE_CARD_WINDOW,
  SF_TOTAL_FRAMES,
  SF_WIDTH,
};

export const SF_SHOW_LABEL = 'VIBE 科普大赏 · EARTH LAB';
export const SF_COVER_SUBTITLE = '当920万km²黄沙停止飘扬，亚马孙雨林为何率先倒下？';

export type SaharaChapterTiming = {
  act: number;
  label: string;
  subLabel: string;
  startSec: number;
  endSec: number;
};

export const SF_ACTS: SaharaChapterTiming[] = SF_CHAPTERS.map((ch) => ({
  ...ch,
}));

export function getActWindow(actId: number): SaharaChapterTiming {
  const found = SF_ACTS.find((a) => a.act === actId);
  return found ?? SF_ACTS[0];
}

export function cueSec(id: string): { startSec: number; endSec: number; midSec: number } {
  const c = SF_CUE_TIMES[id as keyof typeof SF_CUE_TIMES];
  if (!c) {
    return { startSec: 0, endSec: 0, midSec: 0 };
  }
  return c;
}

/** 实拍证据图片资源映射（对应 public/sahara_forest_assets/） */
export const SAHARA_MEDIA_ASSETS = {
  dustPlume: 'sahara_forest_assets/sahara_dust_plume.jpg',
  bodele: 'sahara_forest_assets/bodele_depression.jpg',
  amazon: 'sahara_forest_assets/amazon_rainforest.jpg',
  tassili: 'sahara_forest_assets/tassili_rock_art.jpg',
  hurricane: 'sahara_forest_assets/atlantic_hurricane.jpg',
} as const;

/** 科研权威参考文献列表（结尾高可读文献卡） */
export const SAHARA_CITATIONS = [
  '1. Yu, H. et al. (2015) · NASA CALIPSO 跨洋撒哈拉沙尘磷输送实测 · Geophys. Res. Lett.',
  '2. Pausata, F. et al. (2017) · 非洲绿化对反照率与大西洋飓风的激发效应 · PNAS / Sci. Adv.',
  '3. Tierney, J. et al. (2017) · 非洲湿润期（Green Sahara）气候反转纪录 · Science Advances',
  '4. UNCCD & AU (2007–2026) · 非洲“绿色长城（Great Green Wall）”8,000 km 治沙工程简报',
] as const;
