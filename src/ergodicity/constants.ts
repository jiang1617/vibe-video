export const ERGO_WIDTH = 1920;
export const ERGO_HEIGHT = 1080;
export const ERGO_FPS = 30;
export const ERGO_DURATION_SEC = 220;
export const ERGO_TOTAL_FRAMES = ERGO_FPS * ERGO_DURATION_SEC;

/**
 * Color Vocabulary (strict semantic mapping across the entire film):
 * - Gold: Arithmetic / Ensemble illusion, Title highlights, Kelly Peak
 * - Cyan: Individual timeline, Rational log-scale, Surviving paths
 * - Crimson: Loss (-40%), Ruin, Absorbing barriers
 * - Ivory + Seal Red: Authentic historical literature cards
 */
export const ERGO_COLORS = {
  bgDeep: '#05060F',
  bgCenter: '#0B1026',
  gold: '#E5B85B',
  goldBright: '#FDE68A',
  cyan: '#38BDF8',
  cyanBright: '#7DD3FC',
  emerald: '#34D399',
  crimson: '#F43F5E',
  crimsonSoft: 'rgba(244, 63, 94, 0.25)',
  paper: '#EDE4D3',
  paperInk: '#1E2433',
  sealRed: '#B53A2F',
  textPrimary: '#F1F5F9',
  textMuted: '#8A94AC',
  glassBg: 'rgba(8, 12, 26, 0.78)',
  glassBorder: 'rgba(148, 163, 184, 0.16)',
} as const;

export interface ErgoChapter {
  id: string;
  index: string;
  nameZh: string;
  eraTag: string;
  startSec: number;
  endSec: number;
}

export const ERGO_CHAPTERS: ErgoChapter[] = [
  {
    id: 'hook',
    index: '01',
    nameZh: '硬币赌局',
    eraTag: 'EXPERIMENT 01 // COIN GAME',
    startSec: 0,
    endSec: 17.5,
  },
  {
    id: 'title',
    index: '02',
    nameZh: '时间裂痕',
    eraTag: 'VIBE KNOWLEDGE FILM',
    startSec: 17.5,
    endSec: 24.0,
  },
  {
    id: 'solo',
    index: '03',
    nameZh: '单人破产',
    eraTag: 'SOLO RUN // 40 FLIPS',
    startSec: 24.0,
    endSec: 56.0,
  },
  {
    id: 'bernoulli',
    index: '04',
    nameZh: '圣彼得堡',
    eraTag: '1738 // ST. PETERSBURG',
    startSec: 56.0,
    endSec: 88.0,
  },
  {
    id: 'crowd',
    index: '05',
    nameZh: '平行宇宙',
    eraTag: 'SIMULATION // 100 TIMELINES',
    startSec: 88.0,
    endSec: 136.0,
  },
  {
    id: 'kelly',
    index: '06',
    nameZh: '凯利判据',
    eraTag: '1956 // BELL LABORATORIES',
    startSec: 136.0,
    endSec: 180.0,
  },
  {
    id: 'reality',
    index: '07',
    nameZh: '留在牌桌',
    eraTag: '2019 // NATURE PHYSICS',
    startSec: 180.0,
    endSec: 220.0,
  },
];

export interface ErgoSubtitle {
  id: string;
  startSec: number;
  endSec: number;
  zh: string;
  en: string;
}

export const ERGO_SUBTITLES: ErgoSubtitle[] = [
  // Act 1: 0..17.5
  { id: 'e01', startSec: 0.6, endSec: 3.8, zh: '给你一万块，玩一个「抛硬币」游戏。', en: 'Here is ¥10,000 for a simple coin flip.' },
  { id: 'e02', startSec: 4.1, endSec: 7.4, zh: '正面，总资产暴涨 50%；反面，缩水 40%。', en: 'Heads: +50% wealth. Tails: -40% wealth.' },
  { id: 'e03', startSec: 7.7, endSec: 11.2, zh: '算术期望很诱人：每次平均「净赚 5%」。', en: 'Arithmetic expectation looks sweet: +5% per flip.' },
  { id: 'e04', startSec: 11.5, endSec: 14.8, zh: '连玩一百轮，你的结局会是什么？', en: 'Play 100 rounds. Where do you end up?' },

  // Act 3: 24..56
  { id: 'e05', startSec: 24.5, endSec: 28.0, zh: '我们找来一位玩家，老老实实「全仓连抛」。', en: 'Let one player go all-in, flip after flip.' },
  { id: 'e06', startSec: 28.3, endSec: 31.8, zh: '前几步运气不错，本金很快冲上两万。', en: 'Early luck strikes. Balance climbs past ¥20,000.' },
  { id: 'e07', startSec: 37.6, endSec: 41.2, zh: '可第 30 轮还没到，本金已经腰斩再腰斩。', en: 'Yet before round 30, the balance collapses.' },
  { id: 'e08', startSec: 41.5, endSec: 45.0, zh: '秘密藏在「一正一反」的乘法里。', en: 'The trap hides inside one head and one tail.' },
  { id: 'e09', startSec: 45.3, endSec: 48.8, zh: '1.5 乘以 0.6，结果是「0.9」。', en: '1.5 multiplied by 0.6 equals 0.90.' },
  { id: 'e10', startSec: 49.1, endSec: 52.4, zh: '哪怕输赢对半，每两轮依然净亏一成。', en: 'Even with 50/50 luck, every two flips lose 10%.' },
  { id: 'e11', startSec: 52.7, endSec: 55.6, zh: '算术平均骗了你，资金是「相乘」而不是相加。', en: 'Averages lie when wealth compounds multiplicatively.' },

  // Act 4: 56..88
  { id: 'e12', startSec: 56.4, endSec: 60.2, zh: '早在 1738 年，丹尼尔·伯努利就撞见过这个幽灵。', en: 'Back in 1738, Daniel Bernoulli faced this ghost.' },
  { id: 'e13', startSec: 60.5, endSec: 64.4, zh: '圣彼得堡的赌局号称期望「无穷大」，却没人敢买单。', en: 'The St. Petersburg game offered infinite expectation, yet no takers.' },
  { id: 'e14', startSec: 64.7, endSec: 68.5, zh: '伯努利写下名篇：金钱的效用，服从「对数规律」。', en: 'Bernoulli wrote: wealth utility follows a log curve.' },
  { id: 'e15', startSec: 68.8, endSec: 72.6, zh: '翻倍的狂喜，永远抵不上腰斩的痛感。', en: 'The thrill of +50% never cancels the pain of -40%.' },
  { id: 'e16', startSec: 72.9, endSec: 76.8, zh: '对数刻度把乘除拉回加减，胜负终于可以对比。', en: 'A log scale turns multiplication back into addition.' },
  { id: 'e17', startSec: 77.1, endSec: 81.2, zh: '这枚硬币的真实时间期望，不是 +5%，而是「-5.1%」。', en: "This coin's true time-growth isn't +5% — it is -5.1%." },
  { id: 'e18', startSec: 81.5, endSec: 85.4, zh: '但经济学家却犯了一个长达三百年的误会。', en: 'Yet economics ignored time for three centuries.' },

  // Act 5: 88..136
  { id: 'e19', startSec: 88.4, endSec: 92.2, zh: '让我们把镜头拉远，同时模拟「100 位玩家」。', en: 'Now zoom out: simulate 100 players at once.' },
  { id: 'e20', startSec: 92.5, endSec: 96.4, zh: '金色线，是所有人在同一时刻的「集合平均」。', en: 'The gold line tracks their ensemble average.' },
  { id: 'e21', startSec: 96.7, endSec: 100.6, zh: '80 轮过后，样本均值一路飙到「59 倍」。', en: 'After 80 flips, the gold sample mean reaches 59×.' },
  { id: 'e22', startSec: 110.2, endSec: 114.2, zh: '可是看下方：94 条真实人生已经「跌破本金」。', en: 'Look below: 94 individual timelines lie in loss.' },
  { id: 'e23', startSec: 114.5, endSec: 118.4, zh: '耀眼的金色均值，全靠最后 2 位幸运儿撑起。', en: 'That dazzling mean rests on just 2 lucky outliers.' },
  { id: 'e24', startSec: 118.7, endSec: 122.6, zh: '物理学把这叫做「遍历性破缺」。', en: 'Physics calls this Ergodicity Breaking.' },
  { id: 'e25', startSec: 122.9, endSec: 126.8, zh: '群体横向的平均，绝不等于你纵向的一生。', en: 'An ensemble average across worlds is not your path in time.' },
  { id: 'e26', startSec: 127.1, endSec: 131.2, zh: '为什么你无法靠“多玩几局”来追平均值？', en: "Why can't you just replay to catch the average?" },
  { id: 'e27', startSec: 131.5, endSec: 135.4, zh: '因为你只有一条时间线，不能把自己拆成百份。', en: 'Because you live one timeline — you cannot average yourself.' },

  // Act 6: 136..180
  { id: 'e28', startSec: 136.4, endSec: 140.2, zh: '既然游戏其实有利可图，怎么玩才能「活下来赢」？', en: 'If the odds favor you, how do you survive to win?' },
  { id: 'e29', startSec: 140.5, endSec: 144.4, zh: '1956 年，贝尔实验室的约翰·凯利给出了答案。', en: 'In 1956, John Kelly at Bell Labs cracked the puzzle.' },
  { id: 'e30', startSec: 144.7, endSec: 148.4, zh: '秘诀只有一个词：永远不要「全仓梭哈」。', en: 'The secret is simple: never bet your whole stack.' },
  { id: 'e31', startSec: 148.7, endSec: 152.5, zh: '每次只拿出本金的一部分 f 押注，会怎样？', en: 'What happens if you wager only a fraction f each flip?' },
  { id: 'e32', startSec: 161.6, endSec: 165.4, zh: '在 50% 仓位处，游戏恰好不亏不赚。', en: 'At 50% stake, long-term growth breaks even.' },
  { id: 'e33', startSec: 165.7, endSec: 169.5, zh: '而在「25%」处，复合增长率达到巅峰。', en: 'At 25%, compound growth hits its peak.' },
  { id: 'e34', startSec: 169.8, endSec: 173.6, zh: '用 25% 仓位连跑 80 轮，大多数人「稳步翻倍」。', en: 'At 25% stake over 80 rounds, 74% finish ahead.' },
  { id: 'e35', startSec: 173.9, endSec: 177.2, zh: '可一旦贪心超过 50%，曲线会再次跌穿零轴。', en: 'Bet past 50%, and greed drags growth negative again.' },
  { id: 'e36', startSec: 177.4, endSec: 179.9, zh: '少押一点，反而跑得更快，这就是「几何复利」。', en: 'Bet less to grow faster — geometric compounding.' },

  // Act 7: 180..220
  { id: 'e37', startSec: 180.4, endSec: 184.2, zh: '2019 年，物理学家奥勒·彼得斯在《自然·物理》重提此事。', en: 'In 2019, Ole Peters revisited this in Nature Physics.' },
  { id: 'e38', startSec: 184.5, endSec: 188.4, zh: '现实里的破产、崩盘与伤病，都是「吸收态壁垒」。', en: 'In life, ruin, default, and burnout are absorbing barriers.' },
  { id: 'e39', startSec: 188.7, endSec: 192.6, zh: '1% 的爆仓率对市场只是噪音，对你就是 100%。', en: 'A 1% ruin rate is market noise — yet 100% fatal for you.' },
  { id: 'e40', startSec: 192.9, endSec: 196.8, zh: '所以「安全边际」不是胆怯，而是生存的数学。', en: 'A margin of safety is not cowardice; it is survival math.' },
  { id: 'e41', startSec: 197.1, endSec: 201.0, zh: '回到开头那枚硬币——这一次，只推上「两千五」。', en: 'Back to that coin. This time, wager just ¥2,500.' },
  { id: 'e42', startSec: 201.3, endSec: 205.2, zh: '真正的赢家不追暴富，只确保自己「留在牌桌上」。', en: 'True winners do not chase ruinous bets; they stay in the game.' },
];

export interface ErgoAnnotation {
  startSec: number;
  endSec: number;
  text: string;
}

export const ERGO_ANNOTATIONS: ErgoAnnotation[] = [
  { startSec: 2.0, endSec: 16.5, text: '算术期望公式：( +50% - 40% ) / 2 = +5.0% 每轮' },
  { startSec: 25.0, endSec: 41.0, text: '示意图 · 确定性模拟单条时间线（Seed #842，20 正 / 20 反）' },
  { startSec: 41.5, endSec: 55.6, text: '几何缩水验证：1.5 × 0.6 = 0.90（每正反一轮净亏 10%）' },
  { startSec: 57.0, endSec: 68.0, text: '文献标题直译：圣彼得堡皇家科学院院刊（Vol. V, 1738）· 图为复原示意' },
  { startSec: 69.0, endSec: 85.5, text: '对数增长率：0.5 × ln(1.5) + 0.5 × ln(0.6) = -0.0527（约 -5.13%/轮）' },
  { startSec: 89.0, endSec: 120.0, text: '蒙特卡洛模拟示意（N = 100 独立轨迹，R = 80 轮，Seed #387）' },
  { startSec: 121.0, endSec: 135.4, text: '遍历性成立仅当：空间集合平均 ≡ 单体时间平均' },
  { startSec: 137.0, endSec: 148.0, text: '文献再现：Bell System Technical Journal (July 1956) · 图为复原示意' },
  { startSec: 149.0, endSec: 179.8, text: '凯利最优解：f* = argmax [ 0.5 ln(1+0.5f) + 0.5 ln(1-0.4f) ] = 25%' },
  { startSec: 180.5, endSec: 196.8, text: 'Nature Physics 15, 1216–1221 (2019) · 一旦触及零轴即永久出局' },
  { startSec: 197.2, endSec: 205.5, text: '25% 凯利仓位（¥2,500 入场）+ 75% 不可动用安全护城河（¥7,500）' },
];
