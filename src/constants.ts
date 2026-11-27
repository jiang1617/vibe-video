export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const FPS = 30;
export const DURATION_SECONDS = 56;
export const TOTAL_FRAMES = FPS * DURATION_SECONDS;

export const COLORS = {
  bgVoid: '#06080E',
  bgGradientInner: '#0C1220',
  gridDot: 'rgba(148, 163, 184, 0.12)',
  gridAxis: 'rgba(148, 163, 184, 0.05)',
  cyan: '#38BDF8',
  cyanBright: '#7DD3FC',
  emerald: '#34D399',
  gold: '#FBBF24',
  amber: '#F59E0B',
  crimson: '#FB7185',
  redHot: '#EF4444',
  slateMuted: '#64748B',
  slateLight: '#94A3B8',
  textPrimary: '#F8FAFC',
  glassBg: 'rgba(10, 15, 28, 0.72)',
  glassBorder: 'rgba(148, 163, 184, 0.16)',
} as const;

export const NODES = {
  S: { x: 410, y: 515, label: 'S', sub: 'ORIGIN' },
  A: { x: 960, y: 245, label: 'A', sub: 'NORTH HUB' },
  B: { x: 960, y: 785, label: 'B', sub: 'SOUTH HUB' },
  E: { x: 1510, y: 515, label: 'E', sub: 'TARGET' },
} as const;

export interface SubtitleCue {
  id: string;
  startSec: number;
  endSec: number;
  zh: string;
  en: string;
}

export interface ChapterCue {
  id: string;
  startSec: number;
  endSec: number;
  index: string;
  titleZh: string;
  titleEn: string;
}

export const CHAPTERS: ChapterCue[] = [
  {
    id: 'act1',
    startSec: 0,
    endSec: 8,
    index: '01',
    titleZh: '对称均衡',
    titleEn: 'SYMMETRIC EQUILIBRIUM',
  },
  {
    id: 'act2',
    startSec: 8,
    endSec: 17,
    index: '02',
    titleZh: '零耗时捷径',
    titleEn: 'THE ZERO-COST SHORTCUT',
  },
  {
    id: 'act3',
    startSec: 17,
    endSec: 31,
    index: '03',
    titleZh: '理性坍塌',
    titleEn: 'RATIONAL DEFECTION',
  },
  {
    id: 'act4',
    startSec: 31,
    endSec: 39,
    index: '04',
    titleZh: '纳什锁死',
    titleEn: 'NASH LOCK-IN',
  },
  {
    id: 'act5',
    startSec: 39,
    endSec: 49,
    index: '05',
    titleZh: '少即是多',
    titleEn: 'LESS IS MORE',
  },
  {
    id: 'act6',
    startSec: 49,
    endSec: 56,
    index: '06',
    titleZh: '布莱斯悖论',
    titleEn: "BRAESS'S PARADOX",
  },
];

export const SUBTITLES: SubtitleCue[] = [
  {
    id: 's1',
    startSec: 0.6,
    endSec: 4.1,
    zh: '4,000 辆车，两条完全对称的路',
    en: '4,000 commuters. Two symmetric routes.',
  },
  {
    id: 's2',
    startSec: 4.4,
    endSec: 7.8,
    zh: '车流完美均摊，每人耗时 65 分钟',
    en: 'Traffic splits evenly. Everyone arrives in 65 min.',
  },
  {
    id: 's3',
    startSec: 8.6,
    endSec: 12.6,
    zh: '现在，中央修通了一条零耗时的超级捷径',
    en: 'Now, a zero-cost shortcut opens from A to B.',
  },
  {
    id: 's4',
    startSec: 13.0,
    endSec: 16.8,
    zh: '走新路只需 40 分钟，谁会拒绝呢？',
    en: 'The new path takes just 40 min. Why not take it?',
  },
  {
    id: 's5',
    startSec: 17.5,
    endSec: 21.6,
    zh: '每个人都理性地选择了更快的路线',
    en: 'Every driver rationally chooses the faster path.',
  },
  {
    id: 's6',
    startSec: 22.0,
    endSec: 26.4,
    zh: '捷径将全部车流汇入同一段瓶颈',
    en: 'The shortcut funnels every car into the same bottlenecks.',
  },
  {
    id: 's7',
    startSec: 26.8,
    endSec: 30.8,
    zh: '最终，全员耗时从 65 分钟恶化到 80 分钟',
    en: "Result: everyone's commute worsens from 65 to 80 min.",
  },
  {
    id: 's8',
    startSec: 31.5,
    endSec: 35.1,
    zh: '更残酷的是，没有人敢独自改回原路',
    en: 'Worse still, no single driver can afford to switch back.',
  },
  {
    id: 's9',
    startSec: 35.4,
    endSec: 38.8,
    zh: '个人理性的总和，锁死了集体的最优解',
    en: 'Individual rationality locks in collective failure.',
  },
  {
    id: 's10',
    startSec: 39.6,
    endSec: 43.6,
    zh: '唯一的破局之道，是拆掉那条“多余”的捷径',
    en: 'The only fix: close the shortcut.',
  },
  {
    id: 's11',
    startSec: 44.0,
    endSec: 48.6,
    zh: '减少选择之后，系统反而重归畅通',
    en: 'Removing a road makes everyone arrive faster.',
  },
];
