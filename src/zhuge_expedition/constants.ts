import {
  ZG_ANNOTATIONS,
  ZG_CHAPTERS,
  ZG_CUE_TIMES,
  ZG_DURATION_SEC,
  ZG_FPS,
  ZG_HEIGHT,
  ZG_SUBTITLES,
  ZG_TITLE_CARD_WINDOW,
  ZG_TOTAL_FRAMES,
  ZG_WIDTH,
} from './timeline';

export {
  ZG_ANNOTATIONS,
  ZG_CHAPTERS,
  ZG_CUE_TIMES,
  ZG_DURATION_SEC,
  ZG_FPS,
  ZG_HEIGHT,
  ZG_SUBTITLES,
  ZG_TITLE_CARD_WINDOW,
  ZG_TOTAL_FRAMES,
  ZG_WIDTH,
};

export const ZHUGE_SHOW_LABEL = 'VIBE 历史推演 · THREE KINGDOMS';
export const ZHUGE_COVER_SUBTITLE = '建兴六年若守住街亭、克复长安，东亚三百年国运将如何改写？';

export type ZhugeChapterTiming = {
  act: number;
  label: string;
  subLabel: string;
  startSec: number;
  endSec: number;
};

export const ZG_ACTS: ZhugeChapterTiming[] = ZG_CHAPTERS.map((ch) => ({
  ...ch,
}));

export function getActWindow(actId: number): ZhugeChapterTiming {
  const found = ZG_ACTS.find((a) => a.act === actId);
  return found ?? ZG_ACTS[0];
}

export function cueSec(id: string): { startSec: number; endSec: number; midSec: number } {
  const c = ZG_CUE_TIMES[id as keyof typeof ZG_CUE_TIMES];
  if (!c) {
    return { startSec: 0, endSec: 0, midSec: 0 };
  }
  return c;
}

/** 诸葛亮北伐推演开源历史古画与实拍影像映射 */
export const ZHUGE_MEDIA_ASSETS = {
  zhugePortrait: 'zhuge_expedition_assets/zhuge_portrait.jpg',
  simaYiPortrait: 'zhuge_expedition_assets/sima_yi_portrait.jpg',
  chushibiaoStele: 'zhuge_expedition_assets/chushibiao_stele.jpg',
  mingWoodblock: 'zhuge_expedition_assets/ming_woodblock.jpg',
  wuhouShrine: 'zhuge_expedition_assets/wuhou_shrine.jpg',
  qinlingPass: 'zhuge_expedition_assets/qinling_pass.jpg',
} as const;

export interface ZhugeImageBank {
  zhugePortrait: HTMLImageElement | null;
  simaYiPortrait: HTMLImageElement | null;
  chushibiaoStele: HTMLImageElement | null;
  mingWoodblock: HTMLImageElement | null;
  wuhouShrine: HTMLImageElement | null;
  qinlingPass: HTMLImageElement | null;
}

/** 正史典籍权威参考出处（精简短行，确保竖屏 1:1 原比例无挤压高清排版） */
export const ZHUGE_CITATIONS = [
  '1. 陈寿《三国志·诸葛亮传》：三郡叛魏应亮，关中响震',
  '2. 《三国志·后主传/元帝纪》：蜀 94 万口 VS 魏 443 万口',
  '3. 诸葛亮《前/后出师表》：北定中原，还于旧都，死而后已',
  '4. 房玄龄《晋书》：八王之乱耗空国力，公元 311 年永嘉南渡',
] as const;
