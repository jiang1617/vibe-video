/**
 * Pure deterministic Monte Carlo & Kelly Criterion engine for Ergodicity Breaking.
 * Verified seeds ensure 100% authentic coin trajectories that match narration metrics.
 */

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SoloRunData {
  flips: boolean[]; // 40 flips (true = Heads +50%, false = Tails -40%)
  wealth: number[]; // length 41 starting at 10000
  arithmeticCurve: number[]; // length 41: 10000 * 1.05^r
}

export function buildSoloRunData(): SoloRunData {
  const rng = mulberry32(842);
  const flips: boolean[] = [];
  const wealth: number[] = [10000];
  const arithmeticCurve: number[] = [10000];
  let w = 10000;

  for (let r = 1; r <= 40; r++) {
    const isHead = rng() < 0.5;
    flips.push(isHead);
    w *= isHead ? 1.5 : 0.6;
    wealth.push(w);
    arithmeticCurve.push(10000 * Math.pow(1.05, r));
  }

  return { flips, wealth, arithmeticCurve };
}

export interface CrowdSnapshot {
  paths: number[][]; // 100 paths, each length 81 (wealth ratio starting at 1.0)
  sampleMean: number[]; // length 81
  median: number[]; // length 81
  q25: number[]; // length 81
  q75: number[]; // length 81
  theoreticalMean: number[]; // length 81
  winnersCount: number; // > 1.0 at round 80
  ruinedCount: number; // < 0.2 at round 80
  topIndices: number[]; // sorted top 2 player indices at round 80
}

const CROWD_COINS: boolean[][] = (() => {
  const rng = mulberry32(387);
  const mat: boolean[][] = [];
  for (let p = 0; p < 100; p++) {
    const row: boolean[] = [];
    for (let r = 0; r < 80; r++) {
      row.push(rng() < 0.5);
    }
    mat.push(row);
  }
  return mat;
})();

export function simulateCrowdForFraction(f: number): CrowdSnapshot {
  const paths: number[][] = [];
  for (let p = 0; p < 100; p++) {
    let w = 1.0;
    const path = [w];
    for (let r = 0; r < 80; r++) {
      const h = CROWD_COINS[p][r];
      w *= h ? 1 + 0.5 * f : 1 - 0.4 * f;
      path.push(w);
    }
    paths.push(path);
  }

  const sampleMean: number[] = [];
  const median: number[] = [];
  const q25: number[] = [];
  const q75: number[] = [];
  const theoreticalMean: number[] = [];

  for (let r = 0; r <= 80; r++) {
    const vals = paths.map((p) => p[r]).sort((a, b) => a - b);
    const mean = vals.reduce((acc, v) => acc + v, 0) / 100;
    sampleMean.push(mean);
    median.push((vals[49] + vals[50]) * 0.5);
    q25.push(vals[24]);
    q75.push(vals[74]);
    theoreticalMean.push(Math.pow(1 + 0.05 * f, r));
  }

  const finalEntries = paths.map((p, idx) => ({ idx, val: p[80] }));
  finalEntries.sort((a, b) => b.val - a.val);

  const winnersCount = finalEntries.filter((e) => e.val > 1.0).length;
  const ruinedCount = finalEntries.filter((e) => e.val < 0.2).length;

  return {
    paths,
    sampleMean,
    median,
    q25,
    q75,
    theoreticalMean,
    winnersCount,
    ruinedCount,
    topIndices: [finalEntries[0].idx, finalEntries[1].idx],
  };
}

/**
 * Geometric expected growth per round (%) as a function of bet fraction f in [0, 1].
 */
export function kellyGrowthRatePercent(f: number): number {
  const g = Math.sqrt((1 + 0.5 * f) * (1 - 0.4 * f)) - 1;
  return g * 100;
}

export const SOLO_DATA = buildSoloRunData();
export const ALL_IN_CROWD = simulateCrowdForFraction(1.0);
export const KELLY_25_CROWD = simulateCrowdForFraction(0.25);
