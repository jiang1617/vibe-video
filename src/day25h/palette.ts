export const D25_WIDTH = 1080;
export const D25_HEIGHT = 1920;
export const D25_FPS = 30;

export const D25_COLORS = {
  bgDeep: '#030816',
  bgSlate: '#061124',
  chronoCyan: '#38BDF8',
  solarAmber: '#F59E0B',
  alertCoral: '#FB7185',
  dangerRed: '#F43F5E',
  bioTeal: '#2DD4BF',
  polarIce: '#93C5FD',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#94A3B8',
} as const;

export type D25BackdropMood =
  | 'chrono_brake'
  | 'ocean_shift'
  | 'orbit_crash'
  | 'circadian_red'
  | 'lunar_future';

export const D25_TRANSITION_PLAN = {
  act1Out: 'wave_wipe',
  act2In: 'wave_wipe',
  act2Out: 'whip_left',
  act3In: 'whip_left',
  act3Out: 'shock_ripple',
  act4In: 'shock_ripple',
  act4Out: 'warp_zoom',
  act5In: 'warp_zoom',
} as const;

export interface DeepTimeMilestone {
  eraLabel: string;
  eraTime: string;
  dayHours: string;
  yearDays: string;
  subNote: string;
  accent: string;
}

export const DEEP_TIME_MILESTONES: DeepTimeMilestone[] = [
  {
    eraLabel: '远古地球',
    eraTime: '14亿年前',
    dayHours: '18.7 h',
    yearDays: '一年约 469 天',
    subNote: '转得像陀螺飞快',
    accent: '#93C5FD',
  },
  {
    eraLabel: '恐龙时代',
    eraTime: '7000万年前',
    dayHours: '23.5 h',
    yearDays: '一年 372 天',
    subNote: '贝壳化石日轮实测',
    accent: '#38BDF8',
  },
  {
    eraLabel: '现代地球',
    eraTime: '今天',
    dayHours: '24.0 h',
    yearDays: '一年 365 天',
    subNote: '我们习惯的 86400 秒',
    accent: '#2DD4BF',
  },
  {
    eraLabel: '未来宿命',
    eraTime: '约2亿年后',
    dayHours: '25.0 h',
    yearDays: '一年约 351 天',
    subNote: '月亮慢慢踩出的结果',
    accent: '#F59E0B',
  },
];
