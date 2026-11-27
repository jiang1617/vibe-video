import type { ChuhanDemImages } from './geoChuhanMap';
import {
  LB_ANNOTATIONS,
  LB_CHAPTERS,
  LB_CUE_TIMES,
  LB_DURATION_SEC,
  LB_FPS,
  LB_HEIGHT,
  LB_SUBTITLES,
  LB_TITLE_CARD_WINDOW,
  LB_TOTAL_FRAMES,
  LB_WIDTH,
} from './timeline';

export {
  LB_ANNOTATIONS,
  LB_CHAPTERS,
  LB_CUE_TIMES,
  LB_DURATION_SEC,
  LB_FPS,
  LB_HEIGHT,
  LB_SUBTITLES,
  LB_TITLE_CARD_WINDOW,
  LB_TOTAL_FRAMES,
  LB_WIDTH,
};

export const LIUBANG_SHOW_LABEL = 'VIBE 历史推演 · HAN & CHU';
export const LIUBANG_COVER_SUBTITLE = '如果没有那座拜将台，汉家四百年基业还会写出来吗？';

export type LiubangChapterTiming = {
  act: number;
  label: string;
  subLabel: string;
  startSec: number;
  endSec: number;
};

export const LB_ACTS: LiubangChapterTiming[] = LB_CHAPTERS.map((ch) => ({
  ...ch,
}));

export function getActWindow(actId: number): LiubangChapterTiming {
  const found = LB_ACTS.find((a) => a.act === actId);
  return found ?? LB_ACTS[0];
}

export function cueSec(id: string): { startSec: number; endSec: number; midSec: number } {
  const c = LB_CUE_TIMES[id as keyof typeof LB_CUE_TIMES];
  if (!c) {
    return { startSec: 0, endSec: 0, midSec: 0 };
  }
  return c;
}

/** 8 张开源古画文物 + 4 张实测 Terrarium DEM 浮雕舆图底图 */
export const LB_MEDIA_ASSETS = {
  liubangPortrait: 'liubang_no_hanxin_assets/liubang_portrait.jpg',
  hanxinPortrait: 'liubang_no_hanxin_assets/hanxin_portrait.jpg',
  xiangyuPortrait: 'liubang_no_hanxin_assets/xiangyu_portrait.jpg',
  hanBattleRelief: 'liubang_no_hanxin_assets/han_battle_relief.jpg',
  qinlingPass: 'liubang_no_hanxin_assets/qinling_pass.jpg',
  xiaoheMeiping: 'liubang_no_hanxin_assets/xiaohe_meiping.jpg',
  xiaohePortrait: 'liubang_no_hanxin_assets/xiaohe_portrait.jpg',
  zhangliangPortrait: 'liubang_no_hanxin_assets/zhangliang_portrait.jpg',
  demChuhanParchment: 'liubang_no_hanxin_dem/dem_chuhan_theatre_parchment.jpg',
  demChuhanNight: 'liubang_no_hanxin_dem/dem_chuhan_theatre_night.jpg',
  demGuanzhongParchment: 'liubang_no_hanxin_dem/dem_guanzhong_central_parchment.jpg',
  demGuanzhongNight: 'liubang_no_hanxin_dem/dem_guanzhong_central_night.jpg',
} as const;

export interface LiubangImageBank extends ChuhanDemImages {
  liubangPortrait: HTMLImageElement | null;
  hanxinPortrait: HTMLImageElement | null;
  xiangyuPortrait: HTMLImageElement | null;
  hanBattleRelief: HTMLImageElement | null;
  qinlingPass: HTMLImageElement | null;
  xiaoheMeiping: HTMLImageElement | null;
  xiaohePortrait: HTMLImageElement | null;
  zhangliangPortrait: HTMLImageElement | null;
}

/** 正史典籍依据（每条 <= 33 字防挤压） */
export const LB_CITATIONS = [
  '1. 《史记·淮阴侯列传》：诸将易得耳。至如信者，国士无双',
  '2. 《史记·高祖本纪》：汉王部五诸侯兵凡五十六万，败于彭城',
  '3. 《史记·高祖本纪》：割鸿沟而西者为汉，而东者为楚',
  '4. 《史记·高祖本纪》：此三者皆人杰也，吾能用之',
] as const;
