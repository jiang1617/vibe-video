export const BRAESS_WIDTH = 1920;
export const BRAESS_HEIGHT = 1080;
export const BRAESS_FPS = 30;
export const BRAESS_DURATION_SEC = 225;
export const BRAESS_TOTAL_FRAMES = BRAESS_DURATION_SEC * BRAESS_FPS; // 6750

export const BRAESS_COLORS = {
  bgDeep: '#050712',
  bgCenter: '#0D1329',
  panelBg: 'rgba(12, 18, 39, 0.88)',
  panelBorder: 'rgba(252, 211, 77, 0.28)',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#94A3B8',
  gold: '#E5B85B',
  goldBright: '#FCD34D',
  orange: '#FB923C',
  cyan: '#38BDF8',
  cyanBright: '#7DD3FC',
  emerald: '#34D399',
  crimson: '#F43F5E',
  redGlow: '#FB7185',
  paper: '#EDE4D3',
  paperInk: '#1E2433',
  sealRed: '#B53A2F',
} as const;

export interface BraessChapter {
  id: number;
  title: string;
  tag: string;
  startSec: number;
  endSec: number;
}

export const BRAESS_CHAPTERS: BraessChapter[] = [
  {
    id: 1,
    title: '越修越堵',
    tag: '早高峰 08:00 · 导航奇观',
    startSec: 0,
    endSec: 21.0,
  },
  {
    id: 2,
    title: '两条老路',
    tag: '没有新桥前 · 65 分钟',
    startSec: 21.0,
    endSec: 56.0,
  },
  {
    id: 3,
    title: '超级捷径',
    tag: '多修一条桥 · 全城涌入',
    startSec: 56.0,
    endSec: 98.0,
  },
  {
    id: 4,
    title: '退不回去',
    tag: '明明更堵 · 为什么没人退',
    startSec: 98.0,
    endSec: 132.0,
  },
  {
    id: 5,
    title: '真的拆桥',
    tag: '1969 · 1990 · 2005 真实城市',
    startSec: 132.0,
    endSec: 168.0,
  },
  {
    id: 6,
    title: '不止开车',
    tag: '微信群与抄近道陷阱',
    startSec: 168.0,
    endSec: 202.0,
  },
  {
    id: 7,
    title: '少即是多',
    tag: '把路留给真正流畅的方向',
    startSec: 202.0,
    endSec: 225.0,
  },
];

export interface BraessSubtitle {
  startSec: number;
  endSec: number;
  zh: string;
  en: string;
}

export const BRAESS_SUBTITLES: BraessSubtitle[] = [
  // Act 1: Hook (0 - 15.2s; 15.2 - 21s Title Card silence)
  {
    startSec: 0.7,
    endSec: 4.1,
    zh: '家门口天天大塞车，市政府决定多修一条免费高架。',
    en: 'Tired of daily gridlock, the city built a brand-new highway shortcut.',
  },
  {
    startSec: 4.4,
    endSec: 8.1,
    zh: '可刚通车那天，全城老司机却全看傻了眼。',
    en: 'Yet the moment it opened, every driver got stuck even worse.',
  },
  {
    startSec: 8.4,
    endSec: 11.9,
    zh: '明明多出一条大马路，上班居然「慢了整整十六分钟」。',
    en: 'An extra lane added — and every commute slowed down by 16 minutes.',
  },
  {
    startSec: 12.2,
    endSec: 15.0,
    zh: '而且越有名的城市，越容易掉进这个怪圈。',
    en: 'And the busiest cities fall into this trap time and time again.',
  },

  // Act 2: Two Roads Before (21 - 56s)
  {
    startSec: 22.0,
    endSec: 26.5,
    zh: '不用复杂数字，咱们拿四千辆车现场跑一趟看看。',
    en: 'Forget heavy math — let us watch 4,000 cars run the morning commute live.',
  },
  {
    startSec: 27.2,
    endSec: 32.0,
    zh: '从西边城郊进城上班，原本只有北路和南路两条老路。',
    en: 'Getting from West Suburbs to Downtown starts with just two old routes.',
  },
  {
    startSec: 32.8,
    endSec: 38.0,
    zh: '每条路都由两段拼起来：一段「窄桥」，一段「大宽路」。',
    en: 'Each route pairs one narrow bridge with one wide boulevard.',
  },
  {
    startSec: 38.8,
    endSec: 44.2,
    zh: '大宽路稳得很，车再多永远只走「四十五分钟」。',
    en: 'The wide boulevard never clogs — always a steady 45 minutes.',
  },
  {
    startSec: 45.0,
    endSec: 50.2,
    zh: '老窄桥却看脸色：人少二十分钟过，挤满人直接拖翻倍。',
    en: 'The narrow bridge depends on crowds: fast when empty, brutal when packed.',
  },
  {
    startSec: 50.8,
    endSec: 55.5,
    zh: '两路平分车流，大家稳稳「六十五分钟」到公司。',
    en: 'With cars split evenly, everyone calmly arrives in 65 minutes.',
  },

  // Act 3: Opening the Shortcut -> Congestion Jumps to 81 Min (56 - 98s)
  {
    startSec: 57.0,
    endSec: 61.8,
    zh: '就在这时，市长轰隆修好一条连起南北的「超级大立交」。',
    en: 'Then the city opens a gleaming overpass linking the two routes.',
  },
  {
    startSec: 62.5,
    endSec: 67.5,
    zh: '过这座新桥快如闪电，几乎不花时间，「一分钟」直达。',
    en: 'Crossing this brand-new link takes almost nothing — just 1 minute.',
  },
  {
    startSec: 68.2,
    endSec: 73.5,
    zh: '第一批出门的聪明司机一算账，当场乐坏了：',
    en: 'Early drivers glance at the map and spot a brilliant trick:',
  },
  {
    startSec: 74.2,
    endSec: 79.8,
    zh: '北桥二十分，跨新桥一分钟，再走南桥二十分！',
    en: 'North bridge 20 min, jump the overpass 1 min, South bridge 20 min!',
  },
  {
    startSec: 80.5,
    endSec: 85.2,
    zh: '全程只要「四十一分钟」，比老路快出半顿早饭！',
    en: 'Only 41 minutes total — saving nearly half an hour!',
  },
  {
    startSec: 86.0,
    endSec: 91.5,
    zh: '消息传开，四千辆车疯了一样全往近道里钻！',
    en: 'Word spreads fast. Every single driver crowds onto the shortcut.',
  },
  {
    startSec: 92.2,
    endSec: 97.5,
    zh: '两座窄桥塞进双倍车，直接涨成「八十一分钟」！',
    en: 'Both old bridges choke on double traffic — locking everyone at 81 minutes.',
  },

  // Act 4: Why nobody switches back (98 - 132s)
  {
    startSec: 99.0,
    endSec: 103.8,
    zh: '有人急了：既然都堵成八十一分钟，退回走老路不香吗？',
    en: 'Wait: if everyone is stuck at 81 minutes, why not go back to the old way?',
  },
  {
    startSec: 104.5,
    endSec: 110.2,
    zh: '红车试走老路：窄桥四十分再加宽路四十五分。',
    en: 'Test it with one red car: 40 minutes on the packed bridge plus 45 on the boulevard.',
  },
  {
    startSec: 111.0,
    endSec: 116.2,
    zh: '加起来要「八十五分钟」，比挤新桥还要更慢！',
    en: 'That adds up to 85 minutes — even slower than staying jammed on the shortcut.',
  },
  {
    startSec: 117.0,
    endSec: 122.2,
    zh: '只要大家还挤在近道，单靠你改道「只会更亏」。',
    en: 'As long as others take the shortcut, switching alone only hurts you.',
  },
  {
    startSec: 123.0,
    endSec: 131.2,
    zh: '人人都选最划算的路，合力把全城锁进堵坑里。',
    en: 'Every driver makes the smartest personal choice — and traps the entire city.',
  },

  // Act 5: Real World Proof — Stuttgart, New York, Seoul (132 - 168s)
  {
    startSec: 133.0,
    endSec: 138.2,
    zh: '这可不是电脑编的故事，真实世界已经应验过三次：',
    en: 'This isn’t just theory on a screen. Real cities learned it the hard way:',
  },
  {
    startSec: 139.0,
    endSec: 145.0,
    zh: '六九年斯图加特新街更堵，封死新路反倒顺了。',
    en: 'Stuttgart, 1969: built a new road, traffic got worse — closing it cleared the jam.',
  },
  {
    startSec: 145.8,
    endSec: 152.2,
    zh: '九零年纽约封死四十二街，全城没瘫反而更快！',
    en: 'New York, 1990: shut down 42nd Street for Earth Day — traffic actually flowed faster.',
  },
  {
    startSec: 153.0,
    endSec: 159.5,
    zh: '首尔更狠：拆掉六车道高架，原地改成清溪川小河！',
    en: 'Seoul went further: tore down a six-lane highway and turned it into a river park.',
  },
  {
    startSec: 160.2,
    endSec: 167.2,
    zh: '高架一拆捷径一关，车流均匀分流，掉回六十五分！',
    en: 'With the shortcut gone, cars naturally rebalance — back to 65 green minutes.',
  },

  // Act 6: Everyday Life Equivalents (168 - 202s)
  {
    startSec: 169.0,
    endSec: 174.2,
    zh: '不光开车堵车，上班过日子，我们也天天踩这坑：',
    en: 'This trap doesn’t only happen on highways — it shows up everywhere:',
  },
  {
    startSec: 175.0,
    endSec: 181.2,
    zh: '新拉个「跨部门大群」，人人都发，反倒九十九加。',
    en: 'Create one “quick” group chat for everyone, and 99+ pings bury every real answer.',
  },
  {
    startSec: 182.0,
    endSec: 188.5,
    zh: '景区临时加一条「捷径小门」，全挤成沙丁鱼。',
    en: 'Open one narrow side exit in a crowded hall, and everyone piles into a bottleneck.',
  },
  {
    startSec: 189.2,
    endSec: 195.8,
    zh: '零门槛、谁都能冲的「热门捷径」，最先挤瘫痪。',
    en: 'The easiest-looking shortcut attracts the entire crowd until nobody moves.',
  },
  {
    startSec: 196.4,
    endSec: 201.5,
    zh: '反倒是看着老实的「慢宽路」，稳稳当当先到终点。',
    en: 'While the plain, steady wide road quietly delivers you there first.',
  },

  // Act 7: Quiet City Night Ending (202 - 225s)
  {
    startSec: 202.5,
    endSec: 208.2,
    zh: '多修一条路，有时不是多个选择，而是多个诱饵。',
    en: 'One more option isn’t always freedom — sometimes it is just bait.',
  },
  {
    startSec: 208.8,
    endSec: 215.0,
    zh: '再见人人疯抢的捷径，不如走旁边那条安静宽路。',
    en: 'Next time everyone fights for the narrow shortcut, try the quiet wide avenue.',
  },
];

export interface BraessAnnotation {
  startSec: number;
  endSec: number;
  text: string;
}

export const BRAESS_ANNOTATIONS: BraessAnnotation[] = [
  {
    startSec: 0.8,
    endSec: 14.8,
    text: '真实反直觉奇观 · 花大钱多修一条路，全城反而集体晚到 16 分钟',
  },
  {
    startSec: 22.0,
    endSec: 55.5,
    text: '路况规则示意 · 老窄桥人一多就翻倍堵，大宽路车再多也稳走 45 分',
  },
  {
    startSec: 57.0,
    endSec: 85.2,
    text: '第 1 批聪明人算盘 · 北窄桥 20 + 超级新桥 1 + 南窄桥 20 = 只花 41 分钟',
  },
  {
    startSec: 86.0,
    endSec: 97.5,
    text: '全城跟风坍塌 · 4000 辆车同时挤过两座老窄桥，用时狂飙至 81 分钟',
  },
  {
    startSec: 99.0,
    endSec: 131.2,
    text: '退不回去的锁死 · 单车改走老路需要 85 分，没人肯当那个“吃亏的先退者”',
  },
  {
    startSec: 133.0,
    endSec: 159.5,
    text: '历史真事还原 · 斯图加特封新路、纽约封 42 街、首尔拆掉清溪高架',
  },
  {
    startSec: 160.2,
    endSec: 167.2,
    text: '减法奇迹 · 拆掉中间诱饵捷径后，南北老路自动均分车流回到 65 分钟',
  },
  {
    startSec: 169.0,
    endSec: 201.5,
    text: '日常生活同款 · 微信大群刷屏 / 抢近道踩踏 / 零门槛红海赛道',
  },
  {
    startSec: 202.5,
    endSec: 215.0,
    text: '1968 年德国学者 Dietrich Braess 发现的「少即是多」交通与生活定律',
  },
];
