export const RITUAL_WIDTH = 1920;
export const RITUAL_HEIGHT = 1080;
export const RITUAL_FPS = 30;
export const RITUAL_DURATION_SEC = 240;
export const RITUAL_TOTAL_FRAMES = RITUAL_DURATION_SEC * RITUAL_FPS; // 7200

export const RITUAL_COLORS = {
  bgDeep: '#050510',
  bgCenter: '#0D1229',
  panelBg: 'rgba(13, 18, 38, 0.86)',
  panelBorder: 'rgba(229, 184, 91, 0.25)',
  textMain: '#F1F5F9',
  textSub: '#A3B1C6',
  textMuted: '#64748B',
  gold: '#E5B85B',
  goldBright: '#FCD34D',
  cyan: '#38BDF8',
  cyanBright: '#7DD3FC',
  ochre: '#D95338',
  crimson: '#F43F5E',
  emerald: '#34D399',
  paper: '#EDE4D3',
  paperInk: '#1E2433',
  sealRed: '#B53A2F',
} as const;

export interface RitualChapter {
  id: number;
  title: string;
  enTitle: string;
  eraTag: string;
  startSec: number;
  endSec: number;
}

export const RITUAL_CHAPTERS: RitualChapter[] = [
  {
    id: 1,
    title: '隔海撞车',
    enTitle: 'Oceans Apart',
    eraTag: 'EARTH · Δ > 10,000 KM',
    startSec: 0,
    endSec: 22.0,
  },
  {
    id: 2,
    title: '同一颗太阳',
    enTitle: 'One Sky & Gravity',
    eraTag: '3200 – 250 BCE · SOLSTICE',
    startSec: 22.0,
    endSec: 56.0,
  },
  {
    id: 3,
    title: '失控的深海',
    enTitle: 'Uncertainty',
    eraTag: '95,000 BP · 1948 MALINOWSKI',
    startSec: 56.0,
    endSec: 90.0,
  },
  {
    id: 4,
    title: '过渡三幕剧',
    enTitle: 'Rites of Passage',
    eraTag: '1909 · ARNOLD VAN GENNEP',
    startSec: 90.0,
    endSec: 122.0,
  },
  {
    id: 5,
    title: '心跳同频',
    enTitle: 'Heart Synchrony',
    eraTag: '1912 DURKHEIM · 2011 PNAS',
    startSec: 122.0,
    endSec: 160.0,
  },
  {
    id: 6,
    title: '防伪密码',
    enTitle: 'Costly Signaling',
    eraTag: '2003 · SOSIS & 83 COMMUNES',
    startSec: 160.0,
    endSec: 204.0,
  },
  {
    id: 7,
    title: '篝火仍在',
    enTitle: 'Still on the Table',
    eraTag: 'NOW · HUMAN UNIVERSALS',
    startSec: 204.0,
    endSec: 240.0,
  },
];

export interface RitualSubtitle {
  startSec: number;
  endSec: number;
  zh: string;
  en: string;
}

export const RITUAL_SUBTITLES: RitualSubtitle[] = [
  // Act 1: 隔海撞车 (0 - 22s, 16-22s silent Title Card)
  {
    startSec: 0.8,
    endSec: 3.5,
    zh: '关灯点亮蜡烛，对着蛋糕许一个愿。',
    en: 'Dim the lights, ignite the wax, make a quiet wish.',
  },
  {
    startSec: 3.7,
    endSec: 6.6,
    zh: '这套小动作，其实已经演了「十万年」。',
    en: 'Humans have staged scripts like this for 100,000 years.',
  },
  {
    startSec: 6.8,
    endSec: 9.8,
    zh: '相隔万里的古文明，从未有过交集。',
    en: 'Ancient cultures oceans apart never once met.',
  },
  {
    startSec: 10.0,
    endSec: 13.0,
    zh: '却都在山脊立起「太阳石门」与金字塔。',
    en: 'Yet all aimed stone gates at the exact same solstice sun.',
  },
  {
    startSec: 13.2,
    endSec: 15.8,
    zh: '隔海相望的祖先，为何写了同一套剧本？',
    en: 'Why did isolated ancestors write the same ritual script?',
  },

  // Act 2: 同一颗太阳 (22 - 56s, 32.5 - 37.8s silent solstice beam sweep)
  {
    startSec: 22.4,
    endSec: 25.5,
    zh: '人类学家称作——「文化普世项」。',
    en: 'Donald Brown catalogued these as Human Universals.',
  },
  {
    startSec: 25.7,
    endSec: 29.0,
    zh: '山西陶寺十三缝、秘鲁昌基罗十三塔。',
    en: "From Shanxi's Taosi slits to Peru's Chankillo towers.",
  },
  {
    startSec: 29.2,
    endSec: 32.3,
    zh: '再到爱尔兰石冢，全卡在「冬夏至」。',
    en: "And Ireland's Newgrange—all lock onto the solstices.",
  },
  {
    startSec: 37.9,
    endSec: 41.2,
    zh: '第一层答案很简单：太阳只有「这一颗」。',
    en: 'First clue: every tribe watched the same 23.4° sky.',
  },
  {
    startSec: 41.4,
    endSec: 44.6,
    zh: '倾角二十三点四度，定死同一套历法。',
    en: 'One axial tilt imposed one universal seasonal clock.',
  },
  {
    startSec: 44.8,
    endSec: 48.0,
    zh: '而金字塔，也不是谁偷偷教给谁的。',
    en: "Pyramids weren't taught by lost sea voyagers either.",
  },
  {
    startSec: 48.2,
    endSec: 51.6,
    zh: '没有钢铁拱券时，碎石必沿「三十五度」滑落。',
    en: 'Without steel arches, piled rock settles near 35°.',
  },
  {
    startSec: 51.8,
    endSec: 55.2,
    zh: '物理重力，先于神明画好了神庙的轮廓。',
    en: 'Gravity itself drafted the silhouette of sacred peaks.',
  },

  // Act 3: 失控的深海 (56 - 90s, 69.0 - 73.6s silent wave contrast)
  {
    startSec: 56.4,
    endSec: 59.6,
    zh: '可仅仅看天吃饭，解释不了全套繁文缛节。',
    en: "Yet calendars alone can't explain spells and taboos.",
  },
  {
    startSec: 59.8,
    endSec: 63.0,
    zh: '土耳其「哥贝克力石阵」，早于农业两千年。',
    en: "Turkey's Göbekli Tepe predates farming by millennia.",
  },
  {
    startSec: 63.2,
    endSec: 66.2,
    zh: '人类的神庙，竟然比麦田来得更早。',
    en: 'Humans built grand temples before planting wheat.',
  },
  {
    startSec: 66.4,
    endSec: 69.0,
    zh: '一九四八年，马林诺夫斯基盯上一群渔民。',
    en: 'In 1948, Malinowski compared two fishing worlds.',
  },
  {
    startSec: 73.6,
    endSec: 77.0,
    zh: '平静泻湖捕鱼稳赚，船头竟「零仪式」。',
    en: 'In calm lagoons with steady catch, magic dropped to zero.',
  },
  {
    startSec: 77.2,
    endSec: 80.6,
    zh: '一旦出海猎鲨，船身瞬间涂满禁忌咒语。',
    en: 'In perilous deep seas, painted spells covered every hull.',
  },
  {
    startSec: 80.8,
    endSec: 84.4,
    zh: '科学止步、失控开始的地方，仪式就生长。',
    en: 'Where control ends and stakes spike, ritual takes root.',
  },
  {
    startSec: 84.6,
    endSec: 89.2,
    zh: '十万年前红赭石入葬，是对死亡的同一反抗。',
    en: 'Ochre graves 95,000 years ago met death the same way.',
  },

  // Act 4: 过渡三幕剧 (90 - 122s, 97.5 - 102.0s silent seal & gates opening)
  {
    startSec: 90.5,
    endSec: 94.0,
    zh: '一九〇九年，范·热内普拆开各族人生大典。',
    en: 'In 1909, Arnold van Gennep decoded life transitions.',
  },
  {
    startSec: 94.2,
    endSec: 97.4,
    zh: '成年礼、婚礼、葬礼，竟共用一张流程表。',
    en: 'Puberty, weddings, and funerals run one shared script.',
  },
  {
    startSec: 102.2,
    endSec: 105.6,
    zh: '第一步「分离」：剪断旧名与日常边界。',
    en: 'Stage 1, Separation: cutting ties with old daily life.',
  },
  {
    startSec: 105.8,
    endSec: 109.4,
    zh: '第二步「阈限」：脱光头衔，坠入悬空暗室。',
    en: 'Stage 2, Liminality: suspended betwixt and between.',
  },
  {
    startSec: 109.6,
    endSec: 113.0,
    zh: '所有人在考验中平等，彻底融成「我们」。',
    en: 'Ranks dissolve inside ordeal—strangers become kin.',
  },
  {
    startSec: 113.2,
    endSec: 116.8,
    zh: '第三步「聚合」：戴上新徽记，重返人群。',
    en: 'Stage 3, Incorporation: returning with a new identity.',
  },
  {
    startSec: 117.0,
    endSec: 121.0,
    zh: '从部落纹面到大学拨穗，底层状态机从未改。',
    en: 'From tribal scars to graduation tassels, the code holds.',
  },

  // Act 5: 心跳同频 (122 - 160s, 145.5 - 155.5s silent Kuramoto lock)
  {
    startSec: 122.4,
    endSec: 126.0,
    zh: '如果只是安慰与过关，仪式为何总要扎堆？',
    en: "If it's just personal comfort, why summon a whole crowd?",
  },
  {
    startSec: 126.2,
    endSec: 130.0,
    zh: '涂尔干指出：众人在鼓点中涌起「集体欢腾」。',
    en: 'Durkheim named this surge Collective Effervescence.',
  },
  {
    startSec: 130.2,
    endSec: 134.2,
    zh: '众人跪拜的图腾，本质上是「部落自己」。',
    en: 'The sacred totem, he saw, was society worshiping itself.',
  },
  {
    startSec: 134.4,
    endSec: 138.8,
    zh: '百年后《PNAS》在西班牙踏火场验证了它。',
    en: 'A century on, PNAS tracked hearts at a fire-walk.',
  },
  {
    startSec: 139.0,
    endSec: 142.8,
    zh: '踏火者踩过炭火，亲友心率居然「毫秒同步」。',
    en: "Walkers hit glowing coals; kin hearts mirrored every spike.",
  },
  {
    startSec: 143.0,
    endSec: 145.4,
    zh: '而一旁的陌生看客，心率波形毫无关联。',
    en: 'Yet unrelated spectators beside them showed zero coupling.',
  },
  {
    startSec: 155.6,
    endSec: 159.4,
    zh: '共同的节拍，把散沙神经暂时焊成「超级大脑」。',
    en: 'Shared beat briefly wires minds into one coupled organism.',
  },

  // Act 6: 防伪密码 (160 - 204s, 182.5 - 191.5s silent dual-battlefield sim)
  {
    startSec: 160.4,
    endSec: 164.0,
    zh: '可最难解释的是，为什么古人仪式偏要「受罪」？',
    en: 'Harder still: why design painful fasts and heavy vigils?',
  },
  {
    startSec: 164.2,
    endSec: 168.0,
    zh: '断食、刺青、熬夜祈祷，看起来纯粹在浪费能量。',
    en: 'Fasting, scars, and night vigils look like sheer waste.',
  },
  {
    startSec: 168.2,
    endSec: 172.2,
    zh: '二〇〇三年，索西斯统计了「八十三个」公社。',
    en: 'In 2003, Richard Sosis tracked 83 19th-century communes.',
  },
  {
    startSec: 172.4,
    endSec: 176.2,
    zh: '苛刻仪式越多的宗教公社，寿命竟然长四倍。',
    en: 'High-ritual religious communes lasted four times longer.',
  },
  {
    startSec: 176.4,
    endSec: 180.0,
    zh: '中位存活「二十五年」，世俗公社仅「五年」。',
    en: 'Median 25 years of survival versus only 5 in secular ones.',
  },
  {
    startSec: 180.2,
    endSec: 182.4,
    zh: '越无用的代价，越能防「搭便车者」造假。',
    en: 'Steep, useless-looking costs act as unfakeable filters.',
  },
  {
    startSec: 191.6,
    endSec: 195.4,
    zh: '无门槛群体很快被投机者掏空，信任归零。',
    en: 'Zero-cost groups collapse as free-riders drain trust.',
  },
  {
    startSec: 195.6,
    endSec: 199.4,
    zh: '只有肯付出真实代价的人，才配拿到合作凭证。',
    en: 'Only true cooperators bear an unfakeable entry cost.',
  },
  {
    startSec: 199.6,
    endSec: 203.2,
    zh: '昂贵仪式，是文字诞生前最硬核的「防伪密码」。',
    en: 'Costly ritual was our first unfakeable trust protocol.',
  },

  // Act 7: 篝火仍在 (204 - 240s, 224.5 - 240s silent grand citations & outro)
  {
    startSec: 204.4,
    endSec: 208.0,
    zh: '如今神庙塌了，可这套协议仍在我们体内。',
    en: 'Temples crumbled, yet the same protocol still runs in us.',
  },
  {
    startSec: 208.2,
    endSec: 211.8,
    zh: '球场里万人同声高呼，考前摸一下幸运笔。',
    en: 'Chanting together in arenas; packing a lucky exam pen.',
  },
  {
    startSec: 212.0,
    endSec: 215.8,
    zh: '告别时的一束菊花，独自吹灭的「生日蜡烛」。',
    en: 'White flowers at graves; blowing out birthday candles alone.',
  },
  {
    startSec: 216.0,
    endSec: 219.8,
    zh: '我们用节拍对抗孤独，用代价交换彼此的信任。',
    en: 'We tame chaos with rhythm, and prove trust with shared cost.',
  },
  {
    startSec: 220.0,
    endSec: 224.2,
    zh: '隔海万里的古人，其实都在解同一道「生存题」。',
    en: "Distant ancients didn't copy—they solved one human equation.",
  },
];

export interface RitualAnnotation {
  startSec: number;
  endSec: number;
  text: string;
}

export const RITUAL_ANNOTATIONS: RitualAnnotation[] = [
  {
    startSec: 0.8,
    endSec: 6.6,
    text: '人类文化普世特征（Brown 1991）：所有已知人类社会均具备成套仪式行为',
  },
  {
    startSec: 6.8,
    endSec: 15.8,
    text: '三大独立太阳观象遗迹 · 跨越亚欧美洲 · 无跨洋航运交流证据',
  },
  {
    startSec: 22.4,
    endSec: 44.6,
    text: '示意图 · 地球自转轴倾角 23.4° 决定南北回归线与冬夏至日出方位极限',
  },
  {
    startSec: 44.8,
    endSec: 55.2,
    text: '物理颗粒堆叠模拟（240 块石块）：天然休止角 ≈ 34.5° 收敛出阶梯锥形',
  },
  {
    startSec: 56.4,
    endSec: 66.2,
    text: '土耳其哥贝克力石阵（c. 9600–8200 BCE）：比定居农业更早的巨石环阵（图为示意）',
  },
  {
    startSec: 66.4,
    endSec: 84.4,
    text: 'Malinowski (1948)：可预测泻湖 = 0 咒语；高危深海捕鲨 = 全套仪式与禁忌',
  },
  {
    startSec: 84.6,
    endSec: 89.2,
    text: '以色列卡夫泽洞穴（约 9–10 万年前）：已知最古老红赭石象征性葬礼之一',
  },
  {
    startSec: 90.5,
    endSec: 121.0,
    text: 'Arnold van Gennep (1909) 过渡礼仪三段论 · Victor Turner (1969) 阈限与交融态',
  },
  {
    startSec: 122.4,
    endSec: 145.4,
    text: 'Konvalinka et al. (2011 PNAS)：西班牙圣佩德罗·曼里克 38 人现场心率 CRQA 实测',
  },
  {
    startSec: 145.5,
    endSec: 159.4,
    text: 'Kuramoto 48 节点耦合振子模型（模拟）：鼓点耦合将群体同步度 R 从 0.17 推升至 0.99',
  },
  {
    startSec: 160.4,
    endSec: 182.4,
    text: 'Sosis & Bressler (2003)：19 世纪美国 83 个公社（30 宗教 vs 53 世俗），R² = 0.38',
  },
  {
    startSec: 182.5,
    endSec: 203.2,
    text: '示意图 · 100 智能体公共品博弈（Seed #2003 · 24 代）：无仪式崩盘至 3%，高代价稳守 97%',
  },
  {
    startSec: 204.4,
    endSec: 224.2,
    text: '十万年篝火协议的现代回声：可预测控制感 · 状态切换 · 心跳共振 · 信任筛选',
  },
];

export const ARCHIVAL_CITATIONS = [
  {
    tag: 'ARCHAEOLOGY · 95,000 BP – 250 BCE',
    title: 'Qafzeh Cave Ochre Burials · Göbekli Tepe · Newgrange · Taosi · Chankillo (Science 2007)',
    detail: 'I. Ghezzi & C. Ruggles, Science 315 (2007); K. Schmidt (1995–2014); He Nu (Taosi Observatory)',
  },
  {
    tag: 'ETHNOLOGY · 1909 / 1912 / 1948 / 1991',
    title: 'Les rites de passage · Les Formes élémentaires · Magic, Science and Religion · Human Universals',
    detail: 'A. van Gennep (1909); É. Durkheim (1912); B. Malinowski (1948); D. E. Brown (1991)',
  },
  {
    tag: 'EVOLUTIONARY SCIENCE · 2003 / 2011',
    title: 'Cooperation & Commune Longevity (Cross-Cultural Res. 2003) · Synchronized Arousal (PNAS 2011)',
    detail: 'R. Sosis & E. Bressler (2003, N=83); I. Konvalinka et al., PNAS 108(20), 8514–8519 (2011)',
  },
] as const;
