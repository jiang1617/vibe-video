export const PF_WIDTH = 1920;
export const PF_HEIGHT = 1080;
export const PF_FPS = 30;

export type PFBackdropMood =
  | 'abyss_navy'
  | 'glacial_ice'
  | 'coastal_cyan'
  | 'surge_alert'
  | 'chokepoint_amber'
  | 'horizon_teal';

export const PF_COLORS = {
  bgDeep: '#030916',
  bgSlate: '#071529',
  oceanCyan: '#38BDF8',
  biolumTeal: '#2DD4BF',
  surgeBlue: '#0EA5E9',
  emeraldGreen: '#34D399',
  amberGold: '#FCD34D',
  warmAmber: '#F59E0B',
  alertCoral: '#FB7185',
  dangerRed: '#F43F5E',
  iceWhite: '#E0F2FE',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#64748B',
};

export const PF_TRANSITION_PLAN = {
  act1Out: 'wave_wipe' as const,
  act2In: 'wave_wipe' as const,
  act2Out: 'iris_portal' as const,
  act3In: 'iris_portal' as const,
  act3Out: 'whip_left' as const,
  act4In: 'whip_left' as const,
  act4Out: 'particle_weld' as const,
  act5In: 'particle_weld' as const,
  act5Out: 'overexpose_flip' as const,
  act6In: 'pullback_cool' as const,
};
