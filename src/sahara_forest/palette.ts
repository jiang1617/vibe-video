/**
 * 《假如撒哈拉沙漠一夜变成森林》全局色彩系统
 * 严格保持深邃电影感暗夜底色与高对比高亮字色，确保手机端一眼清晰。
 */
export const SAHARA_PALETTE = {
  // 深空与暗夜剧院底色
  bgVoid: '#060A10',
  bgDeep: '#0B131E',
  bgPanel: 'rgba(10, 18, 28, 0.78)',

  // 海陆与自然生态色阶
  oceanDeep: '#081726',
  oceanMid: '#0F2740',
  oceanShelf: '#163B59',
  landBase: '#1C2630',
  landBorder: 'rgba(148, 174, 198, 0.28)',

  // 撒哈拉黄沙与森林生机
  sandGold: '#F4B956',
  sandWarm: '#D98A3C',
  sandPale: '#FCE5B4',
  emeraldBright: '#34D399',
  emeraldDeep: '#059669',
  jungleLush: '#22C55E',
  jungleStarve: '#B4833E',

  // 科研关键信号色（磷肥金粉 / 热能赤红 / 雨带天蓝 / 警戒红）
  phosphorusGold: '#FBBF24',
  solarHeat: '#F97316',
  dangerRed: '#FB7185',
  rainCyan: '#38BDF8',
  rainBright: '#7DD3FC',
  ancientBlue: '#2DD4BF',

  // 文字与高频 UI 留白
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  ruleLine: 'rgba(226, 232, 240, 0.24)',
} as const;
