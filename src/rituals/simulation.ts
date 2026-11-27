/**
 * Deterministic physics, oscillator, and evolutionary game-theory simulations
 * for "Universal Rituals" (《普世仪式》).
 * Zero Math.random() calls — every frame t is a pure deterministic function.
 */

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 1. Stone Pile Collapse Physics -> Natural ~34.5° Stepped Pyramid Formation
// ============================================================================
export interface StoneBlock {
  id: number;
  col: number;
  xNorm: number; // -1..+1 relative to base half-width
  yStack: number; // 0..maxHeight stacked layers
  dropOrder: number; // 0..1 normalized appearance time
  hueShift: number; // subtle stone shade variation
}

export const PYRAMID_BLOCKS: StoneBlock[] = (() => {
  const rng = mulberry32(3200);
  const numCols = 37; // center = 18
  const center = 18;
  const heights = new Array<number>(numCols).fill(0);
  const blocks: StoneBlock[] = [];
  const totalDrops = 240;

  for (let i = 0; i < totalDrops; i++) {
    // Drop near center with normal-like bias
    const jitter = (rng() + rng() + rng()) / 3 - 0.5;
    let col = Math.round(center + jitter * 12);
    col = Math.max(2, Math.min(numCols - 3, col));

    // Avalanche relaxation along natural ~35° angle of repose (1 step per column)
    let settled = false;
    let guard = 0;
    while (!settled && guard < 40) {
      guard++;
      const leftHigher = col > 1 ? heights[col] - heights[col - 1] : 0;
      const rightHigher = col < numCols - 2 ? heights[col] - heights[col + 1] : 0;
      if (leftHigher >= 1 && (leftHigher > rightHigher || (leftHigher === rightHigher && rng() < 0.5))) {
        col -= 1;
      } else if (rightHigher >= 1) {
        col += 1;
      } else {
        settled = true;
      }
    }

    const level = heights[col];
    heights[col] += 1;

    blocks.push({
      id: i,
      col,
      xNorm: (col - center) / (numCols * 0.45),
      yStack: level,
      dropOrder: i / totalDrops,
      hueShift: rng(),
    });
  }

  return blocks;
})();

// ============================================================================
// 2. Kuramoto 48-Node Heartbeat / Drum Synchrony Simulation
// ============================================================================
export interface KuramotoNodeMeta {
  id: number;
  baseX: number; // -1..+1
  baseY: number; // -1..+1
  ring: number; // 0 inner, 1 mid, 2 outer
  naturalOmega: number;
  isKin: boolean;
}

export interface KuramotoHistory {
  nodes: KuramotoNodeMeta[];
  steps: number;
  phases: number[][]; // [step][nodeId]
  orderR: number[]; // [step] in 0..1
}

export const KURAMOTO_SIM: KuramotoHistory = (() => {
  const rng = mulberry32(2011);
  const N = 48;
  const steps = 160;
  const dt = 0.08;

  const nodes: KuramotoNodeMeta[] = [];
  const initPhase: number[] = [];

  for (let i = 0; i < N; i++) {
    const ring = i < 12 ? 0 : i < 28 ? 1 : 2;
    const countInRing = ring === 0 ? 12 : ring === 1 ? 16 : 20;
    const idxInRing = ring === 0 ? i : ring === 1 ? i - 12 : i - 28;
    const r = ring === 0 ? 0.34 : ring === 1 ? 0.65 : 0.94;
    const angle = (idxInRing / countInRing) * Math.PI * 2 + ring * 0.25 + (rng() - 0.5) * 0.14;
    const radialJitter = r + (rng() - 0.5) * 0.06;

    nodes.push({
      id: i,
      baseX: Math.cos(angle) * radialJitter,
      baseY: Math.sin(angle) * radialJitter,
      ring,
      naturalOmega: 0.95 + (rng() - 0.5) * 0.48,
      isKin: rng() < 0.72,
    });
    initPhase.push(rng() * Math.PI * 2);
  }

  const phases: number[][] = [];
  const orderR: number[] = [];
  let current = [...initPhase];

  for (let s = 0; s <= steps; s++) {
    let cosSum = 0;
    let sinSum = 0;
    for (let i = 0; i < N; i++) {
      cosSum += Math.cos(current[i]);
      sinSum += Math.sin(current[i]);
    }
    const rVal = Math.hypot(cosSum / N, sinSum / N);
    orderR.push(rVal);
    phases.push([...current]);

    // Drum starts coupling tribe strongly after step 32 (calibrated K for ~0.92 biological coherence)
    const K = s < 32 ? 0.04 : Math.min(1.15, 0.04 + ((s - 32) / 52) * 1.11);
    const next = new Array<number>(N);
    for (let i = 0; i < N; i++) {
      let coupling = 0;
      for (let j = 0; j < N; j++) {
        coupling += Math.sin(current[j] - current[i]);
      }
      next[i] = current[i] + dt * (nodes[i].naturalOmega + (K / N) * coupling);
    }
    current = next;
  }

  return { nodes, steps, phases, orderR };
})();

// ============================================================================
// 3. 100-Agent Free-Rider vs Costly-Signaling Commune Simulation
// ============================================================================
export interface CommuneRoundState {
  round: number;
  agents: boolean[]; // true = Cooperator, false = Free-Rider (100 cells)
  coopPct: number;
}

export interface CommuneComparison {
  totalRounds: number;
  noRitual: CommuneRoundState[];
  costlyRitual: CommuneRoundState[];
}

function runColony(costlyGate: boolean, seed: number): CommuneRoundState[] {
  const rng = mulberry32(seed);
  const N = 100;
  const totalRounds = 24;

  // Deterministic initial 80 cooperators + 20 defectors shuffled
  const initAgents = new Array<boolean>(N).fill(true);
  for (let i = 0; i < 20; i++) initAgents[i] = false;
  for (let i = N - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = initAgents[i];
    initAgents[i] = initAgents[j];
    initAgents[j] = tmp;
  }

  let agents = [...initAgents];
  const history: CommuneRoundState[] = [];

  for (let r = 0; r <= totalRounds; r++) {
    const numCoop = agents.filter(Boolean).length;
    history.push({
      round: r,
      agents: [...agents],
      coopPct: Math.round((numCoop / N) * 100),
    });

    const pCoop = numCoop / N;
    // Public goods payoff vs gated costly-signaling club payoff
    let coopPayoff: number;
    let defectPayoff: number;

    if (!costlyGate) {
      // Everyone shares benefits equally; cooperators pay effort c = 1.0
      const poolShare = 2.1 * pCoop;
      coopPayoff = poolShare - 1.0;
      defectPayoff = poolShare;
    } else {
      // Costly ritual fee c_ritual = 0.42 filters out uncommitted defectors.
      // Verified club cooperators collaborate within trusted subgroup (synergy 2.55)
      // while non-participants fall back to solitary foraging (0.28).
      coopPayoff = 0.25 + 2.15 * Math.pow(pCoop, 0.35) - 0.42;
      defectPayoff = 0.28;
    }

    const next = [...agents];
    for (let i = 0; i < N; i++) {
      // Imitate a sampled peer with logit sensitivity + small mutation floor
      const isC = agents[i];
      const selfPay = isC ? coopPayoff : defectPayoff;
      const peerIdx = Math.floor(rng() * N);
      const peerC = agents[peerIdx];
      const peerPay = peerC ? coopPayoff : defectPayoff;

      if (peerC !== isC) {
        const probCopy = 1 / (1 + Math.exp(-(peerPay - selfPay) * 1.15));
        if (rng() < probCopy * 0.48) {
          next[i] = peerC;
        }
      }
      // Small exogenous perturbation representing real human turnover/temptation
      if (rng() < 0.075) {
        next[i] = costlyGate ? rng() < 0.72 : rng() < 0.14;
      }
    }
    agents = next;
  }

  return history;
}

export const COMMUNE_SIM: CommuneComparison = {
  totalRounds: 24,
  noRitual: runColony(false, 20031),
  costlyRitual: runColony(true, 20032),
};
