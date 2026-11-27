import {
  GM_ANNOTATIONS,
  GM_CHAPTERS,
  GM_CUE_TIMES,
  GM_DURATION_SEC,
  GM_FPS,
  GM_HEIGHT,
  GM_SUBTITLES,
  GM_TITLE_CARD_WINDOW,
  GM_TOTAL_FRAMES,
  GM_WIDTH,
} from './timeline';

export {
  GM_ANNOTATIONS,
  GM_CHAPTERS,
  GM_CUE_TIMES,
  GM_DURATION_SEC,
  GM_FPS,
  GM_HEIGHT,
  GM_SUBTITLES,
  GM_TITLE_CARD_WINDOW,
  GM_TOTAL_FRAMES,
  GM_WIDTH,
};

export const GM_SHOW_LABEL = 'VIBE 科普大赏 · EARTH LAB';
export const GM_COVER_SUBTITLE = '全球海平面暴涨66米：哪些城市归海？地球又会如何颤抖？';

export type GlacierChapterTiming = {
  act: number;
  label: string;
  subLabel: string;
  startSec: number;
  endSec: number;
};

export const GM_ACTS: GlacierChapterTiming[] = GM_CHAPTERS.map((ch) => ({
  ...ch,
}));

export function getActWindow(actId: number): GlacierChapterTiming {
  const found = GM_ACTS.find((a) => a.act === actId);
  return found ?? GM_ACTS[0];
}

export function cueSec(id: string): { startSec: number; endSec: number; midSec: number } {
  const c = GM_CUE_TIMES[id as keyof typeof GM_CUE_TIMES];
  if (!c) {
    return { startSec: 0, endSec: 0, midSec: 0 };
  }
  return c;
}

/** 权威实拍影像资源映射（对应 public/glacier_melt_assets/） */
export const GLACIER_MEDIA_ASSETS = {
  antarctica: 'glacier_melt_assets/antarctica_ice_sheet.jpg',
  greenland: 'glacier_melt_assets/greenland_meltwater.jpg',
  himalaya: 'glacier_melt_assets/himalaya_glacier.jpg',
  coastalCity: 'glacier_melt_assets/coastal_megacity.jpg',
  calving: 'glacier_melt_assets/calving_glacier.jpg',
} as const;

/** 科研权威参考文献列表（结尾高可读文献卡） */
export const GLACIER_CITATIONS = [
  '1. USGS Water Science School & NSIDC · 全球冰川全融 ~66m 海升与 68.7% 冰冻淡水占比',
  '2. NASA GRACE / GRACE-FO · 格陵兰 (~270 Gt/年) 与南极 (~140 Gt/年) 实时重力失冰监测',
  '3. Morlighem, M. et al. (2020) · NASA BedMachine 南极冰下群岛与裂谷地形图 · Nature Geosci.',
  '4. Shahvandi, M. K. et al. (2024) · 极地融冰迁移赤道减慢地球自转与昼长效应 · PNAS',
] as const;
