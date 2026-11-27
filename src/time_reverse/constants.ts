import {
  TR_ANNOTATIONS,
  TR_CHAPTERS,
  TR_CUE_TIMES,
  TR_DURATION_SEC,
  TR_FPS,
  TR_HEIGHT,
  TR_SUBTITLES,
  TR_TITLE_CARD_WINDOW,
  TR_TOTAL_FRAMES,
  TR_WIDTH,
} from './timeline';

export {
  TR_ANNOTATIONS,
  TR_CHAPTERS,
  TR_CUE_TIMES,
  TR_DURATION_SEC,
  TR_FPS,
  TR_HEIGHT,
  TR_SUBTITLES,
  TR_TITLE_CARD_WINDOW,
  TR_TOTAL_FRAMES,
  TR_WIDTH,
};

export const TR_SHOW_LABEL = 'VIBE 物理推演 · ARROW OF TIME';
export const TR_COVER_SUBTITLE = '若时间真能一键倒流，最先降临的不是童年，而是绝对漆黑与瞬间失忆';

export type TimeReverseChapterTiming = {
  act: number;
  label: string;
  subLabel: string;
  startSec: number;
  endSec: number;
};

export const TR_ACTS: TimeReverseChapterTiming[] = TR_CHAPTERS.map((ch) => ({
  ...ch,
}));

export function getActWindow(actId: number): TimeReverseChapterTiming {
  const found = TR_ACTS.find((a) => a.act === actId);
  return found ?? TR_ACTS[0];
}

export function cueSec(id: string): { startSec: number; endSec: number; midSec: number } {
  const c = TR_CUE_TIMES[id as keyof typeof TR_CUE_TIMES];
  if (!c) {
    return { startSec: 0, endSec: 0, midSec: 0 };
  }
  return c;
}

export const TR_MEDIA_ASSETS = {
  atomicClock: 'time_reverse_assets/atomic_clock.jpg',
  boltzmannTomb: 'time_reverse_assets/boltzmann_tomb.jpg',
  watchMovement: 'time_reverse_assets/watch_movement.jpg',
  sdoSun: 'time_reverse_assets/sdo_sun.jpg',
  hubbleDeepField: 'time_reverse_assets/hubble_deep_field.jpg',
  boltzmannPortrait: 'time_reverse_assets/boltzmann_portrait.jpg',
} as const;

export interface TimeReverseImageBank {
  atomicClock: HTMLImageElement | null;
  boltzmannTomb: HTMLImageElement | null;
  watchMovement: HTMLImageElement | null;
  sdoSun: HTMLImageElement | null;
  hubbleDeepField: HTMLImageElement | null;
  boltzmannPortrait: HTMLImageElement | null;
}

/** 科学文献依据与示意图规范声明（全部收敛至结尾卡片，字长 <= 32 汉字防出框） */
export const TR_CITATIONS = [
  '1. L. Boltzmann (1877)：统计熵公式 S = k ln W 与不可逆性',
  '2. S. Hawking (1988)《时间简史》& Don Page：三大时间之箭修正',
  '3. R. Feynman (1949)：正电子等价于逆时间传播的电子轨迹',
  '4. Lesovik et al. (2019) Sci. Rep.：IBM 量子计算机 85% 局域反转',
] as const;
