export const QN_WIDTH = 1920;
export const QN_HEIGHT = 1080;

/**
 * Semantic Color Vocabulary: Obsidian & Gilded Bronze Qin Empire Palette
 * - lacquerBlack: Deep obsidian water-virtue ground
 * - bronzeGold: Imperial decrees, unified standards, highways & Qin identity
 * - sealCrimson: Vermilion imperial seal, Corvee overpressure & alternate failure branch
 * - jadeCyan: Relief valve stabilization, northern peace & civil prosperity
 * - bambooCream: Classical bamboo-slip primary citations
 */
export const QN_COLORS = {
  bgDeep: '#07060B',
  bgLacquer: '#12101A',
  bronzeGold: '#F59E0B',
  imperialGold: '#FCD34D',
  mutedBronze: '#B45309',
  sealCrimson: '#E11D48',
  alertRed: '#F43F5E',
  jadeCyan: '#2DD4BF',
  skyTeal: '#38BDF8',
  bambooCream: '#FEF3C7',
  textMain: '#F8FAFC',
  textSub: '#CBD5E1',
  textMuted: '#94A3B8',
} as const;

export type QNBackdropMood =
  | 'obsidian_gold'
  | 'crimson_fork'
  | 'market_amber'
  | 'jade_balance'
  | 'silk_horizon'
  | 'imperial_legacy';
