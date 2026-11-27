export const QO_WIDTH = 1920;
export const QO_HEIGHT = 1080;
export const QO_FPS = 30;

export type QOBackdropMood =
  | 'canton_night'
  | 'gold_gdp'
  | 'maritime_cyan'
  | 'iron_trap'
  | 'fork_prism'
  | 'pacific_dawn';

export const QO_COLORS = {
  bgDeep: '#050814',
  bgSlate: '#0B1328',
  imperialGold: '#F5B942',
  brightGold: '#FCD34D',
  porcelainCyan: '#38BDF8',
  jadeTeal: '#14B8A6',
  emeraldGreen: '#34D399',
  cinnabarRed: '#F43F5E',
  steamAmber: '#FB923C',
  silverWhite: '#E2E8F0',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#64748B',
};

export const QO_TRANSITION_PLAN = {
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
