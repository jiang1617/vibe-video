export const ES_WIDTH = 1920;
export const ES_HEIGHT = 1080;
export const ES_FPS = 30;
export const ES_DURATION_SEC = 240;
export const ES_TOTAL_FRAMES = ES_DURATION_SEC * ES_FPS; // 7200 frames @ 30fps

/**
 * Semantic Color Vocabulary (v4.0: colors speak consistently across the entire film)
 */
export const ES_COLORS = {
  bgDeep: '#040712',
  bgSpace: '#0A1024',
  panelBg: 'rgba(8, 13, 30, 0.88)',
  panelBorder: 'rgba(125, 211, 252, 0.28)',
  oceanCyan: '#38BDF8',
  iceBlue: '#7DD3FC',
  sunGold: '#FCD34D',
  solarAmber: '#F59E0B',
  dangerRed: '#F43F5E',
  crimson: '#E11D48',
  safeGreen: '#34D399',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#94A3B8',
} as const;

export interface EarthChapter {
  id: number;
  title: string;
  eraTag: string;
  startSec: number;
  endSec: number;
}

export const ES_CHAPTERS: EarthChapter[] = [
  {
    id: 1,
    title: '急刹前夕',
    eraTag: 'T-00:00 · 1,670 km/h 隐形狂奔',
    startSec: 0,
    endSec: 22,
  },
  {
    id: 2,
    title: '第1秒抛射',
    eraTag: 'T+00:00:01 · 牛顿惯性收割',
    startSec: 22,
    endSec: 60,
  },
  {
    id: 3,
    title: '狂风与海啸',
    eraTag: 'T+00:01:00 · 音爆风暴扫平大陆',
    startSec: 60,
    endSec: 96,
  },
  {
    id: 4,
    title: '海洋大逃亡',
    eraTag: 'T+06:00:00 · 21公里隆起崩塌',
    startSec: 96,
    endSec: 138,
  },
  {
    id: 5,
    title: '冰火与失磁',
    eraTag: 'T+18:00:00 · 凝固的太阳与断磁',
    startSec: 138,
    endSec: 178,
  },
  {
    id: 6,
    title: '重启与奇迹',
    eraTag: 'T+24:00:00 · 第二次毁灭与回归',
    startSec: 178,
    endSec: 240,
  },
];

export interface EarthSubtitleCue {
  startSec: number;
  endSec: number;
  zh: string;
  en: string;
  highlight?: string;
}

export const ES_SUBTITLES: EarthSubtitleCue[] = [
  // Act 1: 0 - 14.8s Hook (then 14.8 - 22.0s silent title card)
  {
    startSec: 0.6,
    endSec: 4.4,
    zh: '此时此刻，你脚下的大地正拼命向东狂奔。',
    en: 'Right now, the ground beneath you is hurtling east at blinding speed.',
    highlight: '向东狂奔',
  },
  {
    startSec: 4.7,
    endSec: 8.8,
    zh: '赤道线速度高达每小时 1670 公里。',
    en: 'At the equator, Earth spins at 1,670 km/h — roughly five bullet trains.',
    highlight: '1670 公里',
  },
  {
    startSec: 9.1,
    endSec: 12.2,
    zh: '如果现在，有人强行踩下地球的急刹车。',
    en: 'What if some cosmic hand slammed the brakes on Earth’s spin right now?',
    highlight: '急刹车',
  },
  {
    startSec: 12.4,
    endSec: 14.8,
    zh: '仅仅停止一天，人类能撑到明天吗？',
    en: 'Frozen for just twenty-four hours — could humanity survive until tomorrow?',
    highlight: '停止一天',
  },

  // Act 2: 22 - 60s First Second Inertia
  {
    startSec: 22.4,
    endSec: 26.2,
    zh: '第 1 秒，物理法则开始执行死刑。',
    en: 'First second: Newton’s First Law delivers the verdict.',
    highlight: '第 1 秒',
  },
  {
    startSec: 26.5,
    endSec: 30.8,
    zh: '公交车急刹时，乘客会惯性往前飞出去。',
    en: 'When a bus slams its brakes, passengers keep flying forward by inertia.',
    highlight: '惯性往前飞',
  },
  {
    startSec: 31.1,
    endSec: 35.8,
    zh: '脚下基岩锁死了，但地面以上全在狂奔。',
    en: 'Bedrock locks instantly to zero, while everything above keeps moving.',
    highlight: '基岩锁死',
  },
  {
    startSec: 36.1,
    endSec: 41.2,
    zh: '高楼、汽车与人体，以每秒 465 米向东抛出。',
    en: 'Towers, cars, and people are hurled eastward at 465 meters per second.',
    highlight: '每秒 465 米',
  },
  {
    startSec: 41.6,
    endSec: 45.8,
    zh: '这相当于五倍高铁迎头相撞的粉碎瞬间。',
    en: 'Imagine every city slamming head-on at five times high-speed rail speed.',
    highlight: '五倍高铁',
  },
  {
    startSec: 46.2,
    endSec: 51.0,
    zh: '纬度越高速度越慢，北京仍有 1280 公里每小时。',
    en: 'Higher latitudes move slower, yet Beijing still flies at 1,280 km/h.',
    highlight: '1280 公里',
  },
  {
    startSec: 51.4,
    endSec: 56.2,
    zh: '全世界只有南北极点的人能勉强站稳。',
    en: 'Only people standing right on the geographic poles remain unthrown.',
    highlight: '南北极点',
  },
  {
    startSec: 56.5,
    endSec: 59.6,
    zh: '因为那里的自转线速度，原本就是零。',
    en: 'Because at the axis poles, rotational speed was already zero.',
    highlight: '原本就是零',
  },

  // Act 3: 60 - 96s First Minute Supersonic Wind & Tsunamis
  {
    startSec: 60.4,
    endSec: 64.8,
    zh: '第 1 分钟，天空比核弹爆炸更可怕。',
    en: 'Minute one: the sky itself turns deadlier than a nuclear blast.',
    highlight: '天空',
  },
  {
    startSec: 65.2,
    endSec: 70.0,
    zh: '大气层没有被钉死，它仍保持超音速掠过地表。',
    en: 'Unbolted to the crust, the entire atmosphere shears east past supersonic speed.',
    highlight: '超音速',
  },
  {
    startSec: 70.4,
    endSec: 75.2,
    zh: '1670 公里每小时的狂风，相当于最强台风五倍半。',
    en: 'Winds at 1,670 km/h pack over five times a Category-5 typhoon’s speed.',
    highlight: '最强台风五倍半',
  },
  {
    startSec: 75.6,
    endSec: 80.6,
    zh: '空气剧烈摩擦剥掉表土，同时把森林点成火海。',
    en: 'Friction scours away topsoil and ignites global wildfires.',
    highlight: '点成火海',
  },
  {
    startSec: 81.0,
    endSec: 86.2,
    zh: '紧接着，大洋里亿万吨海水同时失控东涌。',
    en: 'Moments later, entire oceans surge uncontrollably toward the east.',
    highlight: '失控东涌',
  },
  {
    startSec: 86.6,
    endSec: 91.8,
    zh: '数公里高的水墙拍碎海岸线，直接洗白整片大陆。',
    en: 'Multi-kilometer water walls flatten coastlines and sweep deep inland.',
    highlight: '数公里高的水墙',
  },
  {
    startSec: 92.2,
    endSec: 95.6,
    zh: '地表的文明痕迹，在几分钟内清空大半。',
    en: 'Within minutes, most surface traces of civilization are erased.',
    highlight: '清空大半',
  },

  // Act 4: 96 - 138s Polar Ocean Migration
  {
    startSec: 96.6,
    endSec: 101.6,
    zh: '逃到山顶躲过第一波海啸？真正的剧变刚上场。',
    en: 'Survived the initial tsunami on high peaks? The planet itself is reshaping.',
    highlight: '真正的剧变',
  },
  {
    startSec: 102.0,
    endSec: 107.4,
    zh: '地球其实不是正圆球，而是被自转甩扁的椭球。',
    en: 'Earth isn’t a true sphere — spin flattens it into an oblate spheroid.',
    highlight: '被自转甩扁',
  },
  {
    startSec: 107.8,
    endSec: 113.2,
    zh: '离心力把海水和地壳在赤道甩高了整整 21 公里。',
    en: 'Centrifugal force piles oceans and crust 21 km taller around the equator.',
    highlight: '21 公里',
  },
  {
    startSec: 113.6,
    endSec: 119.0,
    zh: '它相当于两座半珠穆朗玛峰堆在赤道腰间。',
    en: 'Think of two and a half Mount Everests bulging quietly around Earth’s waist.',
    highlight: '两座半珠穆朗玛峰',
  },
  {
    startSec: 119.4,
    endSec: 124.8,
    zh: '一旦自转归零，赤道再也拉不住这圈凸起的海水。',
    en: 'Once spin vanishes, gravity yanks that equatorial bulge back toward the poles.',
    highlight: '拉不住',
  },
  {
    startSec: 125.2,
    endSec: 130.8,
    zh: '全球海洋迅速朝南北两极奔涌，重构世界地图。',
    en: 'Oceans flood rapidly poleward, redrawing every continent on Earth.',
    highlight: '朝南北两极奔涌',
  },
  {
    startSec: 131.2,
    endSec: 137.4,
    zh: '北美欧洲沉入北极深海，赤道升起一条干涸超级大陆。',
    en: 'North America and Europe sink, while a dry megacontinent rings the equator.',
    highlight: '赤道超级大陆',
  },

  // Act 5: 138 - 178s Frozen Sun, Thermal Hell & Magnetic Collapse
  {
    startSec: 138.6,
    endSec: 144.0,
    zh: '来到第 12 小时，抬头看天空，太阳彻底卡住了。',
    en: 'Hour twelve: look up — the Sun sits frozen dead in the sky.',
    highlight: '太阳彻底卡住',
  },
  {
    startSec: 144.4,
    endSec: 149.8,
    zh: '白天半球连续炙烤，海洋蒸发与温室狂风齐发。',
    en: 'The day hemisphere bakes nonstop as ocean steam fuels violent thermal gales.',
    highlight: '连续炙烤',
  },
  {
    startSec: 150.2,
    endSec: 155.8,
    zh: '背阴半球坠入无尽极夜，气温直线摔破零下冰点。',
    en: 'The night side plunges into bitter dark, temperatures crashing deep below zero.',
    highlight: '无尽极夜',
  },
  {
    startSec: 156.2,
    endSec: 161.8,
    zh: '更致命的危机，正在地下三千公里深处发生。',
    en: 'An even deadlier collapse unfolds three thousand kilometers underground.',
    highlight: '地下三千公里',
  },
  {
    startSec: 162.2,
    endSec: 167.8,
    zh: '地球磁场靠自转搅动液态铁外核来发电护体。',
    en: 'Earth’s magnetic shield relies on rotation stirring its liquid iron core.',
    highlight: '搅动液态铁外核',
  },
  {
    startSec: 168.2,
    endSec: 173.4,
    zh: '外壳骤停与内核脱耦，地磁盾牌开始剧烈扭曲崩塌。',
    en: 'When the mantle halts, core decoupling destabilizes our magnetic shield.',
    highlight: '地磁盾牌',
  },
  {
    startSec: 173.8,
    endSec: 177.5,
    zh: '致命太阳风粒子，开始长驱直入刮削高层大气。',
    en: 'Unshielded solar particles begin stripping away Earth’s upper atmosphere.',
    highlight: '太阳风粒子',
  },

  // Act 6: 178 - 240s Restart Cataclysm, Gentle Spin-Down & Cosmic Miracle
  {
    startSec: 178.4,
    endSec: 181.2,
    zh: '终于熬到 24 小时结束，噩梦能散场了吗？',
    en: 'As hour twenty-four ticks to its close — is the nightmare finally over?',
    highlight: '24 小时',
  },
  {
    startSec: 182.2,
    endSec: 187.4,
    zh: '不，瞬间恢复自转，等于再踩一脚反向千公里急刹！',
    en: 'No. Restarting instantaneously triggers a second, reverse 1,670 km/h crash.',
    highlight: '反向千公里急刹',
  },
  {
    startSec: 187.8,
    endSec: 193.0,
    zh: '刚退向两极的海水被再次甩回赤道，板块碎裂喷发。',
    en: 'Polar oceans slam back toward the equator as tectonic plates fracture.',
    highlight: '甩回赤道',
  },
  {
    startSec: 193.4,
    endSec: 197.8,
    zh: '第一次没带走的生灵，第二次重启会彻底清零。',
    en: 'Whatever endured the sudden stop cannot survive the sudden restart.',
    highlight: '彻底清零',
  },
  {
    startSec: 198.6,
    endSec: 204.4,
    zh: '哪怕地球花几十年“温柔慢停”，人类依然不好过。',
    en: 'Even if Earth slowed gently over decades, survival would remain brutal.',
    highlight: '温柔慢停',
  },
  {
    startSec: 204.8,
    endSec: 210.6,
    zh: '一年仅一昼一夜：半年酷热，半年极寒暗夜。',
    en: 'One year becomes a single day: six months of scorching sun, six of freeze.',
    highlight: '半年酷热，半年极寒',
  },
  {
    startSec: 211.0,
    endSec: 216.8,
    zh: '人类只能迁徙到狭窄的晨昏线边缘，追着黄昏求生。',
    en: 'Survivors could only huddle along the twilight ring, chasing eternal dusk.',
    highlight: '晨昏线边缘',
  },
  {
    startSec: 218.2,
    endSec: 223.8,
    zh: '所幸宇宙从未按下过停止键，地球始终稳稳旋转。',
    en: 'Thankfully, no hand ever hits the brakes — Earth turns in silent poise.',
    highlight: '稳稳旋转',
  },
  {
    startSec: 224.2,
    endSec: 229.8,
    zh: '带着每秒 465 米狂飙的万物，安稳得就像从未移动。',
    en: 'Carrying every mountain and heartbeat at 465 m/s, steady as still water.',
    highlight: '从未移动',
  },
];

export interface EarthAnnotation {
  startSec: number;
  endSec: number;
  text: string;
}

export const ES_ANNOTATIONS: EarthAnnotation[] = [
  {
    startSec: 0,
    endSec: 14.8,
    text: '物理推演示意图：赤道线速度 v = 40,075 km ÷ 23.934 h ≈ 1,674 km/h（约 465 m/s）',
  },
  {
    startSec: 22,
    endSec: 60,
    text: '物理依据：牛顿第一定律（v(φ) = 1,670 × cos φ），人类与大气未与地壳刚性绑定',
  },
  {
    startSec: 60,
    endSec: 96,
    text: '参考尺度：340 m/s 为海平面声速；1,670 km/h ≈ 1.36 马赫（相当于 5.5 倍超强台风）',
  },
  {
    startSec: 96,
    endSec: 138,
    text: '地理重构示意（参考 Esri 零自转地球模型）：赤道半径比极半径多约 21.4 km，海水向两极汇流',
  },
  {
    startSec: 138,
    endSec: 178,
    text: '天体物理推演：地核发电机效应依赖科里奥利力与自转剪切；停止自转后偶极磁场急剧衰减',
  },
  {
    startSec: 178,
    endSec: 198,
    text: '重启物理机制：地壳从 0 瞬时加速回 1,670 km/h，等效一次反向超音速撞击与海水回甩',
  },
  {
    startSec: 198,
    endSec: 230,
    text: '对照组说明：公转 365.25 天不变，完全停转后太阳日 = 1 地球年（6 个月白昼 / 6 个月黑夜）',
  },
];
