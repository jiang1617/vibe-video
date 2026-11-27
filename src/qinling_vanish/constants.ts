import {
  QL_ANNOTATIONS,
  QL_CHAPTERS,
  QL_CUE_TIMES,
  QL_DURATION_SEC,
  QL_FPS,
  QL_HEIGHT,
  QL_SUBTITLES,
  QL_TITLE_CARD_WINDOW,
  QL_TOTAL_FRAMES,
  QL_WIDTH,
} from './timeline';

export {
  QL_ANNOTATIONS,
  QL_CHAPTERS,
  QL_CUE_TIMES,
  QL_DURATION_SEC,
  QL_FPS,
  QL_HEIGHT,
  QL_SUBTITLES,
  QL_TITLE_CARD_WINDOW,
  QL_TOTAL_FRAMES,
  QL_WIDTH,
};

export const QL_SHOW_LABEL = 'VIBE 科普大赏 · EARTH LAB';
export const QL_COVER_SUBTITLE = '1月0℃线与800mm雨线一旦归零，天府之国与京津饮水会怎样？';

export type QinlingChapterTiming = {
  act: number;
  label: string;
  subLabel: string;
  startSec: number;
  endSec: number;
};

export const QL_ACTS: QinlingChapterTiming[] = QL_CHAPTERS.map((ch) => ({
  ...ch,
}));

export function getActWindow(actId: number): QinlingChapterTiming {
  const found = QL_ACTS.find((a) => a.act === actId);
  return found ?? QL_ACTS[0];
}

export function cueSec(id: string): { startSec: number; endSec: number; midSec: number } {
  const c = QL_CUE_TIMES[id as keyof typeof QL_CUE_TIMES];
  if (!c) {
    return { startSec: 0, endSec: 0, midSec: 0 };
  }
  return c;
}

/** 秦岭主题权威实拍影像资源映射 */
export const QINLING_MEDIA_ASSETS = {
  taibai: 'qinling_vanish_assets/qinling_taibai.jpg',
  chengdu: 'qinling_vanish_assets/chengdu_basin.jpg',
  hanjiang: 'qinling_vanish_assets/hanjiang_danjiangkou.jpg',
  panda: 'qinling_vanish_assets/qinling_panda.jpg',
  ibis: 'qinling_vanish_assets/crested_ibis.jpg',
} as const;

/** 科研与水文权威文献参考索引 */
export const QINLING_CITATIONS = [
  '1. 中国科学院地理所 · 秦岭—淮河 1月0℃等温线与 800mm 等降水量线综合气候区划',
  '2. 水利部长江水利委员会 · 汉江上游与丹江口水库（多年均入库 ~374 亿m³）及南水北调中线水文志',
  '3. 中国气象局国家气候中心 · 西安(-0.3~1.6℃)/汉中(2.8℃)/成都(5.6℃) 一月气候标准值与寒潮阻挡机制',
  '4. 中科院动物所 (1981–2025) · 陕西洋县 7 只野生朱鹮复壮与秦岭第四纪冰期避难所生态研究',
] as const;
