export const BEDTIME_WIDTH = 1920;
export const BEDTIME_HEIGHT = 1080;
export const BEDTIME_FPS = 30;
export const BEDTIME_DURATION_SEC = 225;
export const BEDTIME_TOTAL_FRAMES = BEDTIME_DURATION_SEC * BEDTIME_FPS; // 6750

export const BEDTIME_COLORS = {
  bgDeep: '#060712',
  bgCenter: '#0D132B',
  panelBg: 'rgba(13, 19, 43, 0.88)',
  panelBorder: 'rgba(232, 184, 96, 0.28)',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#94A3B8',
  gold: '#E5B85B',
  goldBright: '#FCD34D',
  orange: '#FB923C',
  bluePlanner: '#38BDF8',
  blueBright: '#7DD3FC',
  crimson: '#F43F5E',
  emerald: '#34D399',
  purple: '#A78BFA',
  slateDark: '#1E293B',
  paper: '#EDE4D3',
  paperInk: '#1E2433',
} as const;

export interface BedtimeChapter {
  id: number;
  title: string;
  tag: string;
  startSec: number;
  endSec: number;
}

export const BEDTIME_CHAPTERS: BedtimeChapter[] = [
  {
    id: 1,
    title: '凌晨一点半',
    tag: '01:38 AM · 越困越不睡',
    startSec: 0,
    endSec: 21.0,
  },
  {
    id: 2,
    title: '丢失的白天',
    tag: 'TODAY · 谁抢走了时间',
    startSec: 21.0,
    endSec: 54.0,
  },
  {
    id: 3,
    title: '脑内两小人',
    tag: '管家小蓝 VS 贪玩小橙',
    startSec: 54.0,
    endSec: 92.0,
  },
  {
    id: 4,
    title: '眼前放大镜',
    tag: '现在好爽 VS 明天才疼',
    startSec: 92.0,
    endSec: 128.0,
  },
  {
    id: 5,
    title: '越刷越累',
    tag: '真回血 VS 假休息死循环',
    startSec: 128.0,
    endSec: 164.0,
  },
  {
    id: 6,
    title: '三个笨办法',
    tag: '不用硬扛 · 三招破局',
    startSec: 164.0,
    endSec: 202.0,
  },
  {
    id: 7,
    title: '今晚早点睡',
    tag: '23:30 · 把夜晚还给自己',
    startSec: 202.0,
    endSec: 225.0,
  },
];

export interface BedtimeSubtitle {
  startSec: number;
  endSec: number;
  zh: string;
  en: string;
}

export const BEDTIME_SUBTITLES: BedtimeSubtitle[] = [
  // Act 1: Hook (0 - 15.2s; 15.2 - 21s Title Card silence)
  {
    startSec: 0.7,
    endSec: 4.1,
    zh: '凌晨一点半，眼皮早就开始打架了。',
    en: '1:30 a.m. Your eyelids are ready to drop.',
  },
  {
    startSec: 4.4,
    endSec: 8.1,
    zh: '明知道七点要早起，手却死活放不下手机。',
    en: 'You know 7 a.m. is coming, yet your thumb keeps scrolling.',
  },
  {
    startSec: 8.4,
    endSec: 11.9,
    zh: '哪怕上一条视频无聊得要命。',
    en: 'Even when the last three clips bored you.',
  },
  {
    startSec: 12.2,
    endSec: 15.0,
    zh: '你不是不困，你是在「报复今天」。',
    en: 'You are not wide awake. You are taking revenge on today.',
  },

  // Act 2: Stolen Day (21 - 54s)
  {
    startSec: 22.0,
    endSec: 26.2,
    zh: '看看你今天刚熬过去的那十几个小时。',
    en: 'Look closely at the sixteen hours you just got through.',
  },
  {
    startSec: 26.7,
    endSec: 31.3,
    zh: '挤地铁、干不完的活、回不完的消息。',
    en: 'Crowded commutes, endless tasks, pings that never stop.',
  },
  {
    startSec: 31.8,
    endSec: 36.8,
    zh: '一整天算下来，没一分钟真正听你使唤。',
    en: 'All day long, hardly a single minute truly belonged to you.',
  },
  {
    startSec: 37.5,
    endSec: 42.5,
    zh: '直到关上房门这一刻，世界才终于安静。',
    en: 'Only when the bedroom door clicks shut does the noise finally stop.',
  },
  {
    startSec: 43.2,
    endSec: 48.2,
    zh: '要是现在立刻闭眼，就等于「一秒快进到明天」。',
    en: 'Closing your eyes right now feels like fast-forwarding straight to tomorrow.',
  },
  {
    startSec: 48.8,
    endSec: 53.5,
    zh: '舍不得睡的不是手机，是「总算归你的这几个小时」。',
    en: 'It is not the phone you hold onto — it is the only free hours you have.',
  },

  // Act 3: Two little characters inside the brain (54 - 92s)
  {
    startSec: 55.0,
    endSec: 59.5,
    zh: '而且到半夜，你脑子里还有两个小人在打架。',
    en: 'Meanwhile, two little voices inside your head are fighting over the wheel.',
  },
  {
    startSec: 60.2,
    endSec: 64.8,
    zh: '左边叫「管事小蓝」，负责替你想明早起不起得来。',
    en: 'On the left is Careful Blue, guarding tomorrow morning.',
  },
  {
    startSec: 65.4,
    endSec: 70.0,
    zh: '右边叫「贪玩小橙」，只管你这一秒开不开心。',
    en: 'On the right is Playful Orange, chasing fun right this second.',
  },
  {
    startSec: 71.0,
    endSec: 76.0,
    zh: '大白天小蓝精力满格，一脚就能把贪玩小鬼按住。',
    en: 'At noon, Careful Blue is fully charged and easily holds the brakes.',
  },
  {
    startSec: 76.8,
    endSec: 82.0,
    zh: '可忍了一整天脾气、做了一堆决定，他早就累趴了。',
    en: 'After a full day of patience and choices, his battery drops to zero.',
  },
  {
    startSec: 82.8,
    endSec: 87.2,
    zh: '负责踩刹车的小人自己先睡着了，小橙直接抢走方向盘。',
    en: 'Your self-control fell asleep first — leaving the impulse kid in charge.',
  },
  {
    startSec: 87.8,
    endSec: 91.6,
    zh: '所以早上发誓今晚早睡，一到半夜全不算数。',
    en: 'No wonder every morning promise vanishes after midnight.',
  },

  // Act 4: Hyperbolic illusion without math jargon (92 - 128s)
  {
    startSec: 93.0,
    endSec: 97.6,
    zh: '等等，那明早起床多痛苦，你难道心里没数吗？',
    en: 'Wait — don’t you already know how miserable 7 a.m. will be?',
  },
  {
    startSec: 98.3,
    endSec: 103.3,
    zh: '有数，但大脑看东西自带一个「放大近视镜」。',
    en: 'You do. Yet the brain wears a trick magnifying glass over time.',
  },
  {
    startSec: 104.2,
    endSec: 109.5,
    zh: '下午站在远处看，明早精神饱满远比熬夜划算。',
    en: 'From afar in the afternoon, tomorrow’s energy looks huge and worth it.',
  },
  {
    startSec: 110.2,
    endSec: 115.6,
    zh: '可到夜里一点，伸手就有的快乐就在眼前「无限膨胀」。',
    en: 'At 1 a.m., a sweet hit right under your thumb blows up to giant size.',
  },
  {
    startSec: 116.4,
    endSec: 121.8,
    zh: '偏偏短视频每往上划一下，还像拆一个不知道啥的「盲盒」。',
    en: 'And every thumb swipe opens another mystery box.',
  },
  {
    startSec: 122.4,
    endSec: 127.4,
    zh: '哪怕九条没意思，你也总忍不住赌：万一下一条特好看呢？',
    en: 'Nine duds won’t stop you from betting the tenth clip hits gold.',
  },

  // Act 5: Fake rest & Sleep debt loop (128 - 164s)
  {
    startSec: 129.0,
    endSec: 134.2,
    zh: '更扎心的是：躺被窝里刷手机，根本「不算休息」。',
    en: 'Here is the cruel catch: scrolling in bed does not recharge you at all.',
  },
  {
    startSec: 135.0,
    endSec: 140.2,
    zh: '身体趴着没动，眼睛和脑子还在高强度连轴加班。',
    en: 'Your body lies still while your eyes and mind clock a frantic night shift.',
  },
  {
    startSec: 141.0,
    endSec: 146.2,
    zh: '只有真正关灯闭眼，大脑才会开水冲走一天的疲惫。',
    en: 'Only real dark sleep flushes out the fatigue of the day.',
  },
  {
    startSec: 147.2,
    endSec: 152.5,
    zh: '最坑的是，这事很快就会滚成一个「高利贷死循环」：',
    en: 'Worse yet, it locks you into an endless debt loop:',
  },
  {
    startSec: 153.2,
    endSec: 158.0,
    zh: '昨晚偷了两小时，今天昏昏沉沉、活干得更慢、更晚下班。',
    en: 'Steal two hours tonight, drag through tomorrow, finish work even later.',
  },
  {
    startSec: 158.6,
    endSec: 163.5,
    zh: '结果晚上更晚躺下，心想“今天太亏了”，接着继续熬。',
    en: 'You get home later, feel even more cheated, and stay up again.',
  },

  // Act 6: 3 Practical No-BS Fixes (164 - 202s)
  {
    startSec: 165.0,
    endSec: 169.8,
    zh: '既然半夜“管事小蓝”睡了，靠硬忍根本没用，得换笨办法：',
    en: 'Since willpower is asleep by midnight, try three clever workarounds:',
  },
  {
    startSec: 170.5,
    endSec: 176.2,
    zh: '第一招：白天先给自己「偷二十分钟」发呆晒太阳。',
    en: '1. Claim 20 idle minutes in daylight — don’t leave it all for midnight.',
  },
  {
    startSec: 177.2,
    endSec: 182.0,
    zh: '白天的账清了一半，半夜那股不甘心自然减半。',
    en: 'Give yourself a breather early, and midnight hunger drops in half.',
  },
  {
    startSec: 183.0,
    endSec: 188.6,
    zh: '第二招：把充电线插到「三米外」的桌子旁。',
    en: '2. Charge your phone three steps from bed. Let laziness guard your sleep.',
  },
  {
    startSec: 189.4,
    endSec: 194.2,
    zh: '小鬼想拿手机还得下床，十有八九翻个身就睡了。',
    en: 'When getting up feels like too much effort, impulse gives up fast.',
  },
  {
    startSec: 195.0,
    endSec: 201.2,
    zh: '第三招：关屏留盏暖灯听十分钟歌——同样归你，还真回血。',
    en: '3. Trade the bright screen for ten quiet minutes in warm light — real freedom that heals.',
  },

  // Act 7: Warm Goodnight + Credits (202 - 225s)
  {
    startSec: 202.2,
    endSec: 207.2,
    zh: '你舍不得睡，是因为太想握住一点完全属于自己的时间。',
    en: 'You fight sleep because you fiercely want hours that answer to nobody.',
  },
  {
    startSec: 207.8,
    endSec: 213.4,
    zh: '只是别把这么珍贵的自由，交到最疲惫的凌晨一点手里。',
    en: 'Just stop handing your dearest freedom to the tiredest version of you.',
  },
  {
    startSec: 214.0,
    endSec: 218.2,
    zh: '今晚把手机放远一点，好好睡一觉。',
    en: 'Put the phone across the room tonight, and sleep well.',
  },
];

export interface BedtimeAnnotation {
  startSec: number;
  endSec: number;
  text: string;
}

export const BEDTIME_ANNOTATIONS: BedtimeAnnotation[] = [
  {
    startSec: 1.0,
    endSec: 14.8,
    text: '身体电表 6% 却还在机械上划 —— 越困，大拇指越不听使唤',
  },
  {
    startSec: 22.0,
    endSec: 40.5,
    text: '生活时钟示意 · 白天 14 小时被外界填满，真正的休息缝隙 = 0',
  },
  {
    startSec: 41.0,
    endSec: 53.5,
    text: '22:30 关门时刻 · 心理补偿机制启动（心理学称“睡前拖延”）',
  },
  {
    startSec: 55.0,
    endSec: 70.5,
    text: '人脑简明双角色模型 · 「前额叶刹车」 vs 「即时快乐冲动」',
  },
  {
    startSec: 71.0,
    endSec: 91.6,
    text: '同版式对照 · 白天满电踩刹车 vs 深夜耗尽睡着被接管',
  },
  {
    startSec: 93.0,
    endSec: 115.5,
    text: '距离错觉实验 · 眼前的快乐会放大成巨无霸，明天的困倦会缩成芝麻',
  },
  {
    startSec: 116.0,
    endSec: 127.4,
    text: '随机未知奖励 · 人类大脑对“未知下一条”的期待远高于确定奖励',
  },
  {
    startSec: 129.0,
    endSec: 146.5,
    text: '大脑电量对照 · 闭眼深睡冲刷疲劳 vs 刷屏持续后台耗电',
  },
  {
    startSec: 147.0,
    endSec: 163.5,
    text: '睡眠高利贷闭环 · 昨晚偷 2 小时，白天效率减半，明晚更晚躺下',
  },
  {
    startSec: 165.0,
    endSec: 201.5,
    text: '反直觉实操方案 · 不靠忍耐，用环境与小开关直接绕开深夜死局',
  },
  {
    startSec: 202.2,
    endSec: 213.4,
    text: '23:30 充能示意 · 把夜晚的宁静重新交还给真正休息的自己',
  },
];
