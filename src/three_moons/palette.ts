export const TM_WIDTH = 1920;
export const TM_HEIGHT = 1080;

/**
 * Semantic Color Vocabulary for "What If Earth Had Three Moons"
 * - lunarSilver: Moonlight & orbital tracks
 * - tideCyan: Panthalassa/global oceans & mega-tide surges
 * - coronaGold: Solar corona, milestones & 23.4° balance
 * - magmaOrange: Io-style tidal vulcanism & solid-earth heat
 * - rocheRed: Roche limit disruption, chaos & coastal tsunami alert
 * - starEmerald: Safe habitable Earth equilibrium
 */
export const TM_COLORS = {
  bgDeep: '#030612',
  bgSpace: '#081024',
  lunarSilver: '#E2E8F0',
  tideCyan: '#38BDF8',
  iceBlue: '#7DD3FC',
  coronaGold: '#FCD34D',
  amberWarm: '#F59E0B',
  magmaOrange: '#F97316',
  rocheRed: '#F43F5E',
  crimsonDark: '#9F1239',
  starEmerald: '#34D399',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#94A3B8',
} as const;

export type TMBackdropMood =
  | 'cosmic_navy'
  | 'tide_cyan'
  | 'eclipse_twilight'
  | 'magma_red'
  | 'chaos_crimson'
  | 'ring_aurora'
  | 'serene_gold';
