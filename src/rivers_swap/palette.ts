export const RS_WIDTH = 1080;
export const RS_HEIGHT = 1920;
export const RS_FPS = 30;

export type RSBackdropMood =
  | 'dual_hydro'
  | 'monsoon_breach'
  | 'geomorph_amber'
  | 'winter_freeze'
  | 'engineering_teal';

export const RS_COLORS = {
  bgDeep: '#040A16',
  bgSlate: '#071529',
  yangtzeCyan: '#38BDF8',
  yangtzeDeep: '#0284C7',
  yellowGold: '#F59E0B',
  yellowAmber: '#FBBF24',
  alertCoral: '#FB7185',
  dangerRed: '#F43F5E',
  emeraldGreen: '#34D399',
  biolumTeal: '#2DD4BF',
  iceBlue: '#BAE6FD',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#64748B',
};

export const RS_TRANSITION_PLAN = {
  act1Out: 'wave_wipe' as const,
  act2In: 'wave_wipe' as const,
  act2Out: 'iris_portal' as const,
  act3In: 'iris_portal' as const,
  act3Out: 'whip_left' as const,
  act4In: 'whip_left' as const,
  act4Out: 'particle_weld' as const,
  act5In: 'pullback_cool' as const,
};
