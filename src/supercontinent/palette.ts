export const SC_WIDTH = 1920;
export const SC_HEIGHT = 1080;

/**
 * Semantic Color Vocabulary for Supercontinent Explainer
 * - oceanCyan: Panthalassa & moisture currents
 * - landEmerald: Vegetated / habitable coasts (8%-16%)
 * - magmaAmber: Tectonic plate suture energy & rail transit
 * - infernoRed: 40-50°C thermal inferno & border friction
 * - sunGold: Historical dates, scientific milestones & key numbers
 */
export const SC_COLORS = {
  bgDeep: '#040712',
  bgSpace: '#091126',
  oceanDeep: '#072247',
  oceanCyan: '#38BDF8',
  iceBlue: '#7DD3FC',
  landEmerald: '#34D399',
  sandOchre: '#D97706',
  magmaAmber: '#F59E0B',
  sunGold: '#FCD34D',
  infernoRed: '#F43F5E',
  crimsonDark: '#991B1B',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#94A3B8',
} as const;

export type SCBackdropMood =
  | 'ocean_blue'
  | 'tectonic_amber'
  | 'inferno_red'
  | 'storm_teal'
  | 'serene_gold';
