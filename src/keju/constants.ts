export const KEJU_WIDTH = 1920;
export const KEJU_HEIGHT = 1080;
export const KEJU_FPS = 30;
export const KEJU_DURATION_SEC = 330;
export const KEJU_TOTAL_FRAMES = KEJU_DURATION_SEC * KEJU_FPS; // 9900 frames (5:30)

export const KEJU_COLORS = {
  bgDeep: '#060814',
  bgMid: '#0C1226',
  bgWarm: '#18111E',
  cardBg: 'rgba(12, 18, 38, 0.90)',
  paperLight: '#F6EEDB',
  paperMid: '#EADBC0',
  paperDark: '#D2BC96',
  imperialGold: '#FCD34D',
  goldDeep: '#D97706',
  goldMuted: '#B48A4E',
  vermilion: '#E11D48',
  cinnabar: '#BE123C',
  sealRed: '#B91C1C',
  jade: '#34D399',
  cyanBright: '#38BDF8',
  purpleBright: '#C084FC',
  orangeBright: '#FB923C',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#94A3B8',
  inkBlack: '#1E1B18',
};

export interface KejuAct {
  id: number;
  shortTitle: string;
  eraTag: string;
  startSec: number;
  endSec: number;
  metricTitle: string;
  metricValue: string;
  bottomNote: string;
}

export const KEJU_ACTS: KejuAct[] = [
  {
    id: 1,
    shortTitle: '千年独木桥',
    eraTag: '605 — 1905 · 1300年科举总览',
    startSec: 0,
    endSec: 26,
    metricTitle: '历史跨度',
    metricValue: '1300年 · 约650文状元',
    bottomNote: '馆藏真迹：明万历二十六年（1598）赵秉忠殿试状元卷 · 大陆唯一存世明代状元卷',
  },
  {
    id: 2,
    shortTitle: '寒门破壁',
    eraTag: '魏晋九品中正 → 隋唐开科取士',
    startSec: 26,
    endSec: 70,
    metricTitle: '制度革命',
    metricValue: '打破血统 · 凭卷取士',
    bottomNote: '典籍原声：《晋书·刘毅传》「上品无寒门」→《唐摭言》唐太宗「天下英雄入吾彀中矣」',
  },
  {
    id: 3,
    shortTitle: '防弊铁律',
    eraTag: '宋代科举改革 · 锁院与糊名誊录',
    startSec: 70,
    endSec: 110,
    metricTitle: '核心机制',
    metricValue: '锁院 · 糊名 · 墨卷誊朱卷',
    bottomNote: '防弊鼻祖：宋太宗至宋真宗确立锁院、弥封糊名、书手红笔誊录朱卷，切断认字迹走后门',
  },
  {
    id: 4,
    shortTitle: '四级天梯',
    eraTag: '童试 → 乡试 → 会试 → 殿试',
    startSec: 110,
    endSec: 164,
    metricTitle: '晋升阶梯',
    metricValue: '秀才 → 举人 → 贡士 → 进士',
    bottomNote: '四级通关：考中秀才免徭役见官不跪 · 考中举人即可授官 · 殿试钦定一甲三鼎甲（状元/榜眼/探花）',
  },
  {
    id: 5,
    shortTitle: '号舍炼狱',
    eraTag: '江南贡院 20644 间号舍 · 九天六夜',
    startSec: 164,
    endSec: 216,
    metricTitle: '号舍面积',
    metricValue: '宽3尺深4尺 ≈ 1.3㎡',
    bottomNote: '考场实况：南京江南贡院鼎盛期 20,644 间号舍 · 蒲松龄《聊斋志异·王子安》「秀才入闱七似」',
  },
  {
    id: 6,
    shortTitle: '八股枷锁',
    eraTag: '明清八股制义 · 代圣贤立言',
    startSec: 216,
    endSec: 256,
    metricTitle: '文体铁规',
    metricValue: '八段结构 · 四股双扇对偶',
    bottomNote: '思想枷锁：破题/承题/起讲/入题 + 起股/中股/后股/束股 · 顾炎武痛批「八股之害等于焚书」',
  },
  {
    id: 7,
    shortTitle: '作弊博弈',
    eraTag: '鼠须笔夹带坎肩 vs 戊午科场斩相',
    startSec: 256,
    endSec: 294,
    metricTitle: '科场极刑',
    metricValue: '1858 戊午案 · 斩一品柏葰',
    bottomNote: '博弈物证：清代麻布夹带坎肩微缩抄写 62 篇八股超 4 万字 · 咸丰八年主考官柏葰菜市口斩首',
  },
  {
    id: 8,
    shortTitle: '千年遗产',
    eraTag: '1905 诏停科举 · 双面历史遗产',
    startSec: 294,
    endSec: 330,
    metricTitle: '终局坐标',
    metricValue: '1904 刘春霖 · 1905 停科举',
    bottomNote: '千年回响：打破世袭启发近代西方文官制度 vs 晚清八股僵化错失近代科学革命',
  },
];

export interface KejuSub {
  start: number;
  end: number;
  zh: string;
  en: string;
  highlight?: string;
}

// Every single Chinese subtitle is strictly <= 22 characters for 52px single-line mobile clarity
export const KEJU_SUBTITLES: KejuSub[] = [
  // Act 1: 0 - 26s
  {
    start: 0.4,
    end: 6.0,
    zh: '一千三百年间，数千万读书人挤上同一座桥。',
    en: 'For 1,300 years,tens of millions of scholars crowded onto one narrow bridge.',
    highlight: '一千三百年',
  },
  {
    start: 6.2,
    end: 12.0,
    zh: '最终考中进士者约十万，文状元仅六百五十余人！',
    en: 'Only ~100,000 became Jinshi, and barely 650 ever won Top Scholar!',
    highlight: '六百五十余人',
  },
  {
    start: 12.2,
    end: 17.8,
    zh: '看这份明代状元卷真迹：朱笔御批「第一甲第一名」。',
    en: 'Behold this real 1598 Top Scholar scroll: "First Class, First Place" in imperial red.',
    highlight: '第一甲第一名',
  },
  // 18.0 - 25.8s Title Card (no bottom subtitle to let the Imperial Golden Roll shine)

  // Act 2: 26 - 70s
  {
    start: 26.2,
    end: 32.5,
    zh: '科举诞生前，中国当官靠的是什么？靠投胎！',
    en: 'Before the imperial exams, how did you become an official? By birthright!',
    highlight: '靠投胎',
  },
  {
    start: 32.7,
    end: 39.2,
    zh: '魏晋行「九品中正制」，世家大族把持所有官位。',
    en: 'Under the Nine-Rank System, aristocratic clans monopolized every high office.',
    highlight: '九品中正制',
  },
  {
    start: 39.4,
    end: 45.8,
    zh: '《晋书》痛斥：「上品无寒门，下品无势族！」',
    en: 'The Book of Jin lamented: "No poor scholar in high ranks; no noble in low ranks!"',
    highlight: '上品无寒门',
  },
  {
    start: 46.0,
    end: 52.2,
    zh: '公元605年隋炀帝设进士科，彻底砸碎血统铁门！',
    en: 'In 605 CE, Emperor Yang of Sui established the Jinshi degree, shattering bloodline walls!',
    highlight: '设进士科',
  },
  {
    start: 52.4,
    end: 59.8,
    zh: '唐太宗见新科进士鱼贯而出，狂喜道出千古阳谋：',
    en: 'Watching new graduates file out, Emperor Taizong of Tang whispered with glee:',
    highlight: '千古阳谋',
  },
  {
    start: 60.0,
    end: 65.0,
    zh: '「天下英雄入吾彀中矣！」聪明人全来替朝廷打工。',
    en: '"All the heroes of the empire have fallen into my trap!"',
    highlight: '入吾彀中矣',
  },
  {
    start: 65.2,
    end: 69.8,
    zh: '孟郊四十六岁终登第：「一日看尽长安花！」',
    en: 'Passing at age 46, Meng Jiao cheered: "In one day I see all the flowers of Chang’an!"',
    highlight: '一日看尽长安花',
  },

  // Act 3: 70 - 110s
  {
    start: 70.2,
    end: 76.8,
    zh: '但唐代还没糊名，考生考前流行向权贵「行卷」。',
    en: 'Yet Tang exams lacked anonymity — candidates sent poems to VIPs beforehand.',
    highlight: '行卷',
  },
  {
    start: 77.0,
    end: 83.6,
    zh: '到了宋朝，赵匡胤与后继者把录取名额猛扩十倍！',
    en: 'In the Song dynasty, emperors expanded exam quotas tenfold!',
    highlight: '猛扩十倍',
  },
  {
    start: 83.8,
    end: 89.8,
    zh: '真正实现「朝为田舍郎，暮登天子堂」的平民逆袭。',
    en: '"A farm boy at dawn, ascending the Emperor’s hall by dusk."',
    highlight: '朝为田舍郎',
  },
  {
    start: 90.0,
    end: 96.4,
    zh: '为防考官认字迹徇私，宋朝发明三大硬核防弊术：',
    en: 'To stop examiners recognizing handwriting, Song invented three ironclad rules:',
    highlight: '三大硬核防弊术',
  },
  {
    start: 96.6,
    end: 103.0,
    zh: '第一锁院隔离考官，第二「糊名」封死姓名籍贯。',
    en: 'First, lock up examiners; second, seal every candidate’s name and hometown.',
    highlight: '锁院',
  },
  {
    start: 103.2,
    end: 109.8,
    zh: '第三「誊录」：书手用红笔重抄成朱卷，考官盲审！',
    en: 'Third, copyists re-transcribed black papers into red ink so examiners graded blind!',
    highlight: '誊录',
  },

  // Act 4: 110 - 164s
  {
    start: 110.2,
    end: 116.8,
    zh: '明清科举定型为严酷的「四级晋升天梯」：',
    en: 'By Ming and Qing, the system crystallized into a grueling 4-tier ladder:',
    highlight: '四级晋升天梯',
  },
  {
    start: 117.0,
    end: 123.6,
    zh: '第一关「童试」：没考中哪怕八十岁也叫老童生！',
    en: 'Tier 1 "Child Exam": fail it, and even at age 80 you are still a "Child Candidate"!',
    highlight: '老童生',
  },
  {
    start: 123.8,
    end: 130.5,
    zh: '一旦考中「秀才」，立刻享免徭役、见官不跪特权。',
    en: 'Pass as Xiucai, and you gain tax exemption and never kneel before county magistrates.',
    highlight: '见官不跪',
  },
  {
    start: 130.7,
    end: 137.8,
    zh: '第二关省城「乡试」考中叫举人，范进为此高兴疯！',
    en: 'Tier 2 Provincial Exam makes you a Juren — eligible for office, driving Fan Jin mad with joy!',
    highlight: '范进为此高兴疯',
  },
  {
    start: 138.0,
    end: 145.0,
    zh: '第三关京城「会试」中贡士，第四关紫禁城「殿试」！',
    en: 'Tier 3 Metropolitan Exam in Beijing, then Tier 4 Palace Exam before the Emperor!',
    highlight: '紫禁城「殿试」',
  },
  {
    start: 145.2,
    end: 153.5,
    zh: '皇帝钦定一甲三鼎甲：状元、榜眼、探花立入翰林。',
    en: 'The Emperor names the Top Trio: Zhuangyuan, Bangyan, Tanhua — straight into Hanlin Academy.',
    highlight: '状元、榜眼、探花',
  },
  {
    start: 153.7,
    end: 163.6,
    zh: '乡试解元、会试会元加殿试状元，叫「连中三元」！',
    en: 'Sweeping 1st in all three exams is the legendary "Triple Crown" — only ~17 achieved it!',
    highlight: '连中三元',
  },

  // Act 5: 164 - 216s
  {
    start: 164.2,
    end: 171.2,
    zh: '风光的皇榜背后，是江南贡院两万间「号舍」炼狱！',
    en: 'Behind the glory lay 20,644 examination cells in Nanjing’s Jiangnan Examination Hall!',
    highlight: '两万间「号舍」',
  },
  {
    start: 171.4,
    end: 178.4,
    zh: '每间宽三尺深四尺，仅一米三见方，连扇门都没有。',
    en: 'Each cell measured just 3 by 4 chi — barely 1.3 square meters, without even a door.',
    highlight: '一米三见方',
  },
  {
    start: 178.6,
    end: 185.4,
    zh: '白天两块木板一高一低当桌椅，晚上拼拢蜷腿睡觉。',
    en: 'By day, two planks served as desk and bench; by night, slid together as a cramped bed.',
    highlight: '两块木板',
  },
  {
    start: 185.6,
    end: 191.8,
    zh: '考生在这熬完九天六夜，最怕分到臭气熏天的粪号！',
    en: 'Candidates endured 9 days and 6 nights here — dreading cells next to the latrine!',
    highlight: '九天六夜',
  },
  {
    start: 192.0,
    end: 199.5,
    zh: '蒲松龄考了一辈子秀才，在《聊斋》写下入闱七似：',
    en: 'Trapped in exams for life, Pu Songling satirized the "Seven Likenesses of a Candidate":',
    highlight: '入闱七似',
  },
  {
    start: 199.7,
    end: 207.8,
    zh: '进场提篮似乞丐，点名挨骂似囚犯，缩进号舍似冷蜂。',
    en: 'Entering like a beggar, roll-called like a prisoner, shivering in the cell like a cold bee.',
    highlight: '似乞丐',
  },
  {
    start: 208.0,
    end: 215.6,
    zh: '落榜如毒蝇发誓不考，没过几天又像斑鸠衔木重来！',
    en: 'Struck dumb on failing, swearing never again — yet soon rebuilding his nest to retry!',
    highlight: '衔木重来',
  },

  // Act 6: 216 - 256s
  {
    start: 216.2,
    end: 223.4,
    zh: '在号舍苦熬九天，到底写什么？明清死磕「八股文」！',
    en: 'What did they write for nine days? The rigid Ming-Qing Eight-Legged Essay!',
    highlight: '八股文',
  },
  {
    start: 223.6,
    end: 231.0,
    zh: '题目只准出自四书五经，必须模仿圣人口气「代立言」。',
    en: 'Topics came strictly from the Four Books, speaking solely in the voice of Confucius.',
    highlight: '代立言',
  },
  {
    start: 231.2,
    end: 239.2,
    zh: '破题、承题、起讲后，必须填满四组双扇排比对偶！',
    en: 'After opening, one had to construct four twin pairs of strictly parallel columns!',
    highlight: '四组双扇排比',
  },
  {
    start: 239.4,
    end: 247.5,
    zh: '顾炎武痛批：「八股之害等于焚书，败坏人材更甚！」',
    en: 'Gu Yanwu roared: "The Eight-Legged Essay is worse than burning books and burying scholars!"',
    highlight: '八股之害等于焚书',
  },
  {
    start: 247.7,
    end: 255.6,
    zh: '当西方掀起科学革命，帝国精英却被锁死在字句格子里。',
    en: 'As the West launched the Scientific Revolution, China’s brightest minds were locked in word grids.',
    highlight: '锁死在字句格子里',
  },

  // Act 7: 256 - 294s
  {
    start: 256.2,
    end: 263.4,
    zh: '因为一考定终身，古代考生的作弊手段堪称叹为观止！',
    en: 'With lifetime fate on the line, ancient cheating techniques reached astonishing extremes!',
    highlight: '作弊手段',
  },
  {
    start: 263.6,
    end: 270.4,
    zh: '看这件清代麻布夹带坎肩：鼠须笔狂抄六十二篇八股！',
    en: 'Look at this Qing hemp vest: 62 essays — over 40,000 micro-characters written with rat-whisker brushes!',
    highlight: '麻布夹带坎肩',
  },
  {
    start: 270.6,
    end: 276.4,
    zh: '朝廷搜检则「上穷发际，下至膝踵」，脱衣切馒头！',
    en: 'Guards searched from hair-buns to shoe-soles, stripping robes and slicing steamed buns!',
    highlight: '上穷发际',
  },
  {
    start: 276.6,
    end: 285.2,
    zh: '1858年戊午科场案爆发，戏子买通条子竟中举人！',
    en: 'In the 1858 Examination Scandal, bribes let an opera actor pass the provincial exam!',
    highlight: '戊午科场案',
  },
  {
    start: 285.4,
    end: 293.6,
    zh: '咸丰帝挥泪斩首一品大学士主考官柏葰，震动朝野！',
    en: 'Emperor Xianfeng beheaded First-Rank Grand Secretary Baijun — shocking the entire empire!',
    highlight: '斩首一品大学士',
  },

  // Act 8: 294 - 330s
  {
    start: 294.2,
    end: 301.8,
    zh: '1904年刘春霖成末代状元；次年清廷正式诏停科举。',
    en: 'In 1904 Liu Chunlin became the last Zhuangyuan; in 1905 the court abolished the exams.',
    highlight: '正式诏停科举',
  },
  {
    start: 302.0,
    end: 309.8,
    zh: '它曾打破世袭并启发西方文官制，却也因僵化而落幕。',
    en: 'It broke feudal birthright and inspired modern civil service, yet fell to its own rigidity.',
    highlight: '启发西方文官制',
  },
  {
    start: 310.0,
    end: 321.5,
    zh: '回望一千三百年科举坐标：公平与创新的平衡永不过时。',
    en: 'Across 1,300 years of history, balancing fair selection with true innovation never grows old.',
    highlight: '一千三百年科举坐标',
  },
];
