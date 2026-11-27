import {
  XY_ANNOTATIONS,
  XY_CHAPTERS,
  XY_CUE_TIMES,
  XY_DURATION_SEC,
  XY_FPS,
  XY_HEIGHT,
  XY_SUBTITLES,
  XY_TITLE_CARD_WINDOW,
  XY_TOTAL_FRAMES,
  XY_WIDTH,
} from './timeline';

export {
  XY_ANNOTATIONS,
  XY_CHAPTERS,
  XY_CUE_TIMES,
  XY_DURATION_SEC,
  XY_FPS,
  XY_HEIGHT,
  XY_SUBTITLES,
  XY_TITLE_CARD_WINDOW,
  XY_TOTAL_FRAMES,
  XY_WIDTH,
};

export const XIANGYU_SHOW_LABEL = 'VIBE 历史推演 · CHU & HAN';
export const XIANGYU_COVER_SUBTITLE = '若当年真踏上乌江小船，他真能卷土重来、改写四百年大汉吗？';

export type XiangyuChapterTiming = {
  act: number;
  label: string;
  subLabel: string;
  startSec: number;
  endSec: number;
};

export const XY_ACTS: XiangyuChapterTiming[] = XY_CHAPTERS.map((ch) => ({
  ...ch,
}));

export function getActWindow(actId: number): XiangyuChapterTiming {
  const found = XY_ACTS.find((a) => a.act === actId);
  return found ?? XY_ACTS[0];
}

export function cueSec(id: string): { startSec: number; endSec: number; midSec: number } {
  const c = XY_CUE_TIMES[id as keyof typeof XY_CUE_TIMES];
  if (!c) {
    return { startSec: 0, endSec: 0, midSec: 0 };
  }
  return c;
}

/** 项羽过江东历史推演开源古画与实拍影像映射 */
export const XIANGYU_MEDIA_ASSETS = {
  xiangyuPortrait: 'xiangyu_jiangdong_assets/xiangyu_portrait.jpg',
  liubangPortrait: 'xiangyu_jiangdong_assets/liubang_portrait.jpg',
  hanxinPortrait: 'xiangyu_jiangdong_assets/hanxin_portrait.jpg',
  hanBattleRelief: 'xiangyu_jiangdong_assets/han_battle_relief.jpg',
  yangtzeRiver: 'xiangyu_jiangdong_assets/yangtze_river.jpg',
  chuFortress: 'xiangyu_jiangdong_assets/chu_fortress.jpg',
} as const;

export interface XiangyuImageBank {
  xiangyuPortrait: HTMLImageElement | null;
  liubangPortrait: HTMLImageElement | null;
  hanxinPortrait: HTMLImageElement | null;
  hanBattleRelief: HTMLImageElement | null;
  yangtzeRiver: HTMLImageElement | null;
  chuFortress: HTMLImageElement | null;
}

/** 正史典籍与历代名篇权威依据（每条 <= 33 字防挤压） */
export const XIANGYU_CITATIONS = [
  '1. 司马迁《史记·项羽本纪》：江东虽小，地方千里，众数十万人',
  '2. 《史记·高祖本纪/淮阴侯列传》：韩信将三十万当垓下，后遭削藩',
  '3. 杜牧《题乌江亭》VS 王安石《叠题乌江亭》：千年卷土重来之辩',
  '4. 宋·李清照《夏日绝句》：至今思项羽，不肯过江东',
] as const;
