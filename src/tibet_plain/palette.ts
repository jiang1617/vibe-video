export const TP_WIDTH = 1920;
export const TP_HEIGHT = 1080;
export const TP_FPS = 30;

export type TPBackdropMood =
  | 'deep_crust'
  | 'monsoon_emerald'
  | 'desert_amber'
  | 'arctic_ice'
  | 'water_tower'
  | 'geopolitics_steel'
  | 'alpine_dawn';

export const TP_COLORS = {
  bgDeep: '#040711',
  bgSlate: '#081022',
  plateauGold: '#F59E0B',
  imperialAmber: '#FCD34D',
  monsoonTeal: '#2DD4BF',
  monsoonCyan: '#38BDF8',
  desertOchre: '#FB923C',
  desertRed: '#F43F5E',
  arcticBlue: '#93C5FD',
  glacierIce: '#BAE6FD',
  emeraldGreen: '#34D399',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#64748B',
};

export const TP_TRANSITION_PLAN = {
  act1Out: 'push_through' as const,
  act2In: 'push_through' as const,
  act2Out: 'whip_left' as const,
  act3In: 'whip_left' as const,
  act3Out: 'particle_weld' as const,
  act4In: 'particle_weld' as const,
  act4Out: 'overexpose_flip' as const,
  act5In: 'overexpose_flip' as const,
  act5Out: 'pullback_cool' as const,
  act6In: 'pullback_cool' as const,
};
