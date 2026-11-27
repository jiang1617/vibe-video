/**
 * 《假如地球上所有的冰川一夜融化》极地深海色彩体系
 * 兼顾极冰净白高光、深海淹没蓝与电影暗场高对比字体可读性。
 */
export const GLACIER_PALETTE = {
  // 深空与极夜剧院底色
  bgVoid: '#050A12',
  bgDeep: '#091422',
  bgPanel: 'rgba(8, 17, 30, 0.78)',

  // 海陆与冰盖生态色阶
  oceanDeep: '#061729',
  oceanMid: '#0B2A48',
  submergeBlue: '#0EA5E9',
  submergeFlood: 'rgba(14, 165, 233, 0.74)',
  coastLineAlert: '#7DD3FC',

  landBase: '#1C2631',
  landHighland: '#2B3A48',
  landBorder: 'rgba(148, 184, 212, 0.28)',
  bedrockAntarctica: '#5C4D42',

  // 冰川与极地寒流色
  icePure: '#F0F9FF',
  iceCyan: '#7DD3FC',
  iceBright: '#38BDF8',
  freshWaterTeal: '#2DD4BF',

  // 洋流、热能与地质警报色
  amocWarm: '#F97316',
  amocCold: '#22D3EE',
  solarHeat: '#F97316',
  dangerRed: '#FB7185',
  goldWarn: '#FBBF24',
  emeraldSafe: '#34D399',

  // UI 与字幕字体颜色
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  ruleLine: 'rgba(203, 213, 225, 0.24)',
} as const;
