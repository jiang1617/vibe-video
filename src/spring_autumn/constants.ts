export const SA_WIDTH = 1920;
export const SA_HEIGHT = 1080;
export const SA_FPS = 30;
export const SA_DURATION_SEC = 300;
export const SA_TOTAL_FRAMES = SA_DURATION_SEC * SA_FPS; // 9000

export const SA_COLORS = {
  bgDeep: '#060812',
  bgCenter: '#10152B',
  panelBg: 'rgba(13, 18, 38, 0.88)',
  panelBorder: 'rgba(252, 211, 77, 0.30)',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#94A3B8',
  gold: '#E5B85B',
  goldBright: '#FCD34D',
  amber: '#F59E0B',
  orange: '#FB923C',
  cyan: '#38BDF8',
  cyanBright: '#7DD3FC',
  emerald: '#34D399',
  crimson: '#E11D48',
  redBright: '#FB7185',
  violet: '#A78BFA',
  jade: '#2DD4BF',
  bamboo: '#EDE4D3',
  bambooInk: '#1E2433',
  sealRed: '#B53A2F',
  riverYellow: '#FBBF24',
  riverYangtze: '#38BDF8',
} as const;

export interface SAChapter {
  id: number;
  title: string;
  eraTag: string;
  startSec: number;
  endSec: number;
}

export const SA_CHAPTERS: SAChapter[] = [
  {
    id: 1,
    title: '百年洗牌',
    eraTag: '前 770 — 前 221 · 549 年大变局',
    startSec: 0,
    endSec: 22.0,
  },
  {
    id: 2,
    title: '春秋讲礼',
    eraTag: '前 770 — 前 476 · 五霸轮流坐庄',
    startSec: 22.0,
    endSec: 64.0,
  },
  {
    id: 3,
    title: '撕破脸了',
    eraTag: '前 453 — 前 386 · 分晋代齐换天',
    startSec: 64.0,
    endSec: 106.0,
  },
  {
    id: 4,
    title: '变法逆袭',
    eraTag: '前 356 — 前 307 · 商鞅立木与骑射',
    startSec: 106.0,
    endSec: 156.0,
  },
  {
    id: 5,
    title: '合纵连横',
    eraTag: '外交大戏 · 六国抱团 vs 秦国拆伙',
    startSec: 156.0,
    endSec: 208.0,
  },
  {
    id: 6,
    title: '十年一统',
    eraTag: '前 260 长平 — 前 221 秦灭六国',
    startSec: 208.0,
    endSec: 252.0,
  },
  {
    id: 7,
    title: '百家争鸣',
    eraTag: '黄金大脑与五百年完整时间轴',
    startSec: 252.0,
    endSec: 300.0,
  },
];

export interface SASubtitle {
  startSec: number;
  endSec: number;
  zh: string;
  en: string;
}

// Strict mobile-single-line rule: each zh <= 22 chars!
export const SA_SUBTITLES: SASubtitle[] = [
  // Act 1: 0 - 15.2s Hook (15.2 - 22.0s Title Card)
  {
    startSec: 0.7,
    endSec: 4.1,
    zh: '中国历史上最疯狂的「五百年大洗牌」，来了！',
    en: 'China’s wildest 549-year transformation began with an empire cracking apart.',
  },
  {
    startSec: 4.5,
    endSec: 8.1,
    zh: '开局地图上有「一百多个」大大小小的诸侯国。',
    en: 'It opened with over a hundred feudal states scattered across the river plains.',
  },
  {
    startSec: 8.5,
    endSec: 12.1,
    zh: '前期打仗还算「讲武德」，后期直接几十年死拼。',
    en: 'Early wars followed chivalry rules; later wars turned into total annihilation.',
  },
  {
    startSec: 12.4,
    endSec: 15.1,
    zh: '最后竟只剩一家统一，却定型全套中国基因。',
    en: 'One kingdom unified the map — while birthing China’s foundational thinkers.',
  },

  // Act 2: 22 - 64s Spring & Autumn
  {
    startSec: 22.6,
    endSec: 26.8,
    zh: '先分清名字：孔子按春夏秋冬编书，才叫「春秋」。',
    en: 'Why “Spring & Autumn”? Named after Confucius’s seasonal chronicle of Lu.',
  },
  {
    startSec: 27.2,
    endSec: 31.6,
    zh: '公元前七七零年「平王东迁」，周天子彻底虚了。',
    en: 'In 770 BCE, King Ping moved east — turning the Zhou king into a figurehead.',
  },
  {
    startSec: 32.0,
    endSec: 36.2,
    zh: '周天子像「名誉董事长」，退居二线专负责盖章。',
    en: 'Think of the Zhou king as an honorary chairman who only stamps medals.',
  },
  {
    startSec: 36.6,
    endSec: 41.2,
    zh: '下面抢当大哥的，正是鼎鼎大名「春秋五霸」。',
    en: 'Rival states fought to be top boss — known as the Five Hegemons.',
  },
  {
    startSec: 41.6,
    endSec: 46.2,
    zh: '齐桓公打「尊王攘夷」旗号，前六五一年葵丘会盟。',
    en: 'Duke Huan of Qi rallied allies in 651 BCE under “Honor the King”.',
  },
  {
    startSec: 46.6,
    endSec: 51.2,
    zh: '前六三二城濮之战，晋文公真退「九十里」反杀。',
    en: 'At Chengpu in 632 BCE, Duke Wen of Jin famously retreated 90 li before striking.',
  },
  {
    startSec: 51.6,
    endSec: 56.2,
    zh: '楚庄王问「九鼎多重」，越王勾践「卧薪尝胆」。',
    en: 'King Zhuang of Chu weighed the royal tripods; Goujian endured years for revenge.',
  },
  {
    startSec: 56.6,
    endSec: 63.4,
    zh: '《左传》里那会儿还算「讲礼」，很少灭人家国。',
    en: 'As the Zuo Zhuan notes, wars stayed ritualized — rivals rarely erased states.',
  },

  // Act 3: 64 - 106s The Great Break & Deep Driver
  {
    startSec: 64.6,
    endSec: 69.2,
    zh: '三个打工仔联手拆了老晋，「三家分晋」天变了！',
    en: 'Everything cracked when three noble clans carved up Jin in 453 BCE.',
  },
  {
    startSec: 69.6,
    endSec: 74.6,
    zh: '前四零三周天子盖章，正式承认「韩赵魏」分家！',
    en: 'In 403 BCE, the Zhou king formally recognized Han, Zhao, and Wei as states.',
  },
  {
    startSec: 75.0,
    endSec: 80.2,
    zh: '《资治通鉴》第一页，司马光直接从这年开写！',
    en: 'Historian Sima Guang began his entire Zizhi Tongjian chronicle at that exact year.',
  },
  {
    startSec: 80.6,
    endSec: 85.6,
    zh: '加上「田氏代齐」，「战国七雄」正式集齐上线！',
    en: 'Combined with the Tian takeover of Qi, the Seven Warring States locked in.',
  },
  {
    startSec: 86.2,
    endSec: 91.2,
    zh: '可为什么打仗突然从几千人飙到「几十万人」死磕？',
    en: 'Why did armies suddenly explode from thousands to hundreds of thousands?',
  },
  {
    startSec: 91.6,
    endSec: 97.4,
    zh: '因为「铁犁和牛耕」普及开，粮食暴涨才养得起大军！',
    en: 'Iron plows and oxen opened rich farmland — feeding massive standing armies.',
  },
  {
    startSec: 97.8,
    endSec: 105.4,
    zh: '加上打赢就分地升官，昔日「贵族游戏」变「全民血拼」！',
    en: 'Merit-based land rewards turned elite chariot duels into all-out survival wars.',
  },

  // Act 4: 106 - 156s Warring States Reforms & Qin Rise
  {
    startSec: 106.8,
    endSec: 112.0,
    zh: '「齐楚燕韩赵魏秦」七雄排开，谁先改制谁先赢！',
    en: 'Seven powers lined up — whoever modernized first surged ahead.',
  },
  {
    startSec: 112.4,
    endSec: 118.2,
    zh: '魏国最先变法称霸，却被孙膑「围魏救赵」打残。',
    en: 'Wei led early, until strategist Sun Bin crippled them at Guiling and Maling.',
  },
  {
    startSec: 118.6,
    endSec: 124.2,
    zh: '当时西北边疆的「秦国」穷得叮当响，各国看不起他。',
    en: 'Meanwhile on the western frontier, poor Qin was mocked by the eastern courts.',
  },
  {
    startSec: 124.6,
    endSec: 130.6,
    zh: '前三五六年商鞅入秦，南门「立木赏五十金」立信！',
    en: 'Then in 356 BCE, Shang Yang offered fifty gold coins to move a wooden pole.',
  },
  {
    startSec: 131.0,
    endSec: 136.8,
    zh: '《史记》写他真给钱！「说到做到」瞬间激活全秦！',
    en: 'The Shiji records he paid immediately — proving state law meant every word.',
  },
  {
    startSec: 137.2,
    endSec: 143.2,
    zh: '按「斩首军功」分田封爵，秦民打仗跟玩命一样！',
    en: 'Qin scrapped noble birthrights: battle merit alone unlocked rank, land, and tax breaks.',
  },
  {
    startSec: 143.8,
    endSec: 149.8,
    zh: '赵国也没闲着，前三零七年狠改「胡服骑射」！',
    en: 'Up north in 307 BCE, King Wuling adopted nomadic trousers for agile cavalry.',
  },
  {
    startSec: 150.2,
    endSec: 155.4,
    zh: '其余诸侯各自偷懒内耗，彻底错失最后追赶机会！',
    en: 'The remaining eastern courts stalled — missing their final chance to catch up.',
  },

  // Act 5: 156 - 208s Diplomacy Drama
  {
    startSec: 156.8,
    endSec: 162.4,
    zh: '秦国太硬了，战国最强外交开演：「合纵连横」！',
    en: 'As Qin grew unstoppable, history’s sharpest diplomacy war erupted.',
  },
  {
    startSec: 162.8,
    endSec: 168.8,
    zh: '一派「合纵」：东边六国南北拉手群殴秦国！',
    en: 'Vertical Alliance linked the six eastern states north-to-south against Qin.',
  },
  {
    startSec: 169.4,
    endSec: 175.6,
    zh: '《战国策》记苏秦激怒韩王：「宁为鸡口，无为牛后！」',
    en: 'Strategist Su Qin goaded Han: “Better be a chicken’s beak than an ox’s tail!”',
  },
  {
    startSec: 176.0,
    endSec: 182.2,
    zh: '秦国「连横」：张仪专程上门挑拨「各个击破」！',
    en: 'Qin countered with Horizontal Alliance — Zhang Yi split rivals with bribes and fear.',
  },
  {
    startSec: 182.6,
    endSec: 189.2,
    zh: '像「六小店合抗巨头」，巨头一打折全互相拆台！',
    en: 'Like six small shops vs one giant — one targeted discount broke their pact.',
  },
  {
    startSec: 189.6,
    endSec: 196.2,
    zh: '秦打韩，齐国偷乐；秦打魏，楚国趁火打劫！',
    en: 'When Qin struck Han, Qi cheered; when Wei bled, Chu seized border towns.',
  },
  {
    startSec: 196.6,
    endSec: 207.2,
    zh: '「远交近攻」滚雪球，秦越吃越大，六国完了！',
    en: 'Befriending far rivals to crush neighbors let Qin snowball past every defense.',
  },

  // Act 6: 208 - 252s Changping & Unification
  {
    startSec: 208.6,
    endSec: 214.6,
    zh: '前三世纪中叶，只剩北方的赵国还能和秦国叫板！',
    en: 'By the mid-3rd century BCE, only northern Zhao could still stand against Qin.',
  },
  {
    startSec: 215.0,
    endSec: 221.2,
    zh: '前二六零长平之战，赵国阵前竟换下老将廉颇！',
    en: 'At Changping in 260 BCE, Zhao replaced veteran Lian Po with book-smart Zhao Kuo.',
  },
  {
    startSec: 221.6,
    endSec: 227.8,
    zh: '白起假败诱赵括追击，反手断粮，合围全歼赵军！',
    en: 'Qin general Bai Qi feigned retreat, severed supply lines, and crushed Zhao’s core army.',
  },
  {
    startSec: 228.4,
    endSec: 234.4,
    zh: '长平把六国脊梁打断，从此再没人能单挑秦国！',
    en: 'Changping broke the last spine of resistance; nobody could stop Qin alone.',
  },
  {
    startSec: 235.0,
    endSec: 241.6,
    zh: '嬴政十年横扫：前二三零灭韩，连吞「赵魏楚燕」！',
    en: 'King Ying Zheng swept east in ten years: Han, Zhao, Wei, Chu, Yan fell one by one.',
  },
  {
    startSec: 242.0,
    endSec: 251.2,
    zh: '前二二一年齐国投降，五百年混战终局，天下一统！',
    en: 'When Qi surrendered in 221 BCE, five centuries of war ended in one unified empire.',
  },

  // Act 7: 252 - 300s Hundred Schools + Timeline + Closing
  {
    startSec: 252.6,
    endSec: 259.0,
    zh: '可最神奇的是：兵荒马乱五百年，竟出「思想巅峰」！',
    en: 'Yet the strangest miracle: five centuries of chaos birthed China’s golden minds.',
  },
  {
    startSec: 259.4,
    endSec: 266.2,
    zh: '儒讲仁、道自然、墨反战、法赏罚、孙子论兵！',
    en: 'Confucianism, Daoism, Mohism, Legalism, and Sunzi’s Art of War all bloomed together.',
  },
  {
    startSec: 266.6,
    endSec: 273.6,
    zh: '诸侯抢人才抢疯了，才捧出百无禁忌「百家争鸣」！',
    en: 'Because rulers desperately competed for talent, a hundred schools spoke freely.',
  },
  {
    startSec: 274.2,
    endSec: 281.0,
    zh: '前七七零到前二二一：分晋变法，六国归秦！',
    en: '770 to 221 BCE: from crumbling rituals and fierce reforms to total unification.',
  },
  {
    startSec: 281.4,
    endSec: 287.8,
    zh: '乱世用血肉换一统，更用思想定型中华两千年！',
    en: 'War forged one unified state — while ideas forged a civilization lasting two millennia.',
  },
];

export interface SAAnnotation {
  startSec: number;
  endSec: number;
  text: string;
}

export const SA_ANNOTATIONS: SAAnnotation[] = [
  {
    startSec: 0.8,
    endSec: 15.1,
    text: '东周全景图（前 770—前 221）· 版图如何从百余小国一步步拼成大一统帝国',
  },
  {
    startSec: 22.6,
    endSec: 63.5,
    text: '经典史料：《左传·成公十三年》「国之大事，在祀与戎」· 春秋五霸抢牌面很少灭国',
  },
  {
    startSec: 64.6,
    endSec: 105.5,
    text: '转折铁证：《资治通鉴》前 403 开篇三家分晋 + 铁犁牛耕军功爵引爆全面兼并',
  },
  {
    startSec: 106.8,
    endSec: 155.5,
    text: '核心事件：《史记·商君列传》前 356 南门徙木立五十金 · 赏罚彻底兑现',
  },
  {
    startSec: 156.8,
    endSec: 207.2,
    text: '外交名场面：《战国策》「宁为鸡口，无为牛后」· 六国私心拆散合纵铁链',
  },
  {
    startSec: 208.6,
    endSec: 251.2,
    text: '秦扫六合口诀（前 230—前 221）：韩 · 赵 · 魏 · 楚 · 燕 · 齐（共历十年）',
  },
  {
    startSec: 252.6,
    endSec: 287.8,
    text: '乱世黄金遗产 · 儒 / 道 / 墨 / 法 / 兵《孙子兵法》全在这 549 年定型',
  },
];
