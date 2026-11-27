import { DURATION_SECONDS, FPS, NODES, TOTAL_FRAMES } from '../constants';

export type EdgeId = 'SA' | 'AE' | 'SB' | 'BE' | 'AB';

export interface NetworkMetrics {
  sec: number;
  actIndex: number;
  shortcutProgress: number; // 0..1 draw state of A->B
  shortcutSever: number; // 0..1 cut animation during demolition
  defectionRatio: number; // 0..1 fraction choosing S->A->B->E
  flows: Record<EdgeId, number>; // 0..1 fraction of total traffic
  times: Record<EdgeId, number>; // travel time in minutes
  avgCommute: number; // overall average commute time (min)
  shortcutPathTime: number; // current time of S->A->B->E
  altRouteTime: number; // time if one driver deviates to S->A->E or S->B->E
  rebelProbeAlpha: number; // Act 4 rebel route comparison visibility
  scoutProgress: number; // -1 when inactive, 0..1 during Act 2 scout demonstration
}

export interface ParticleSnapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  edge: EdgeId;
  heat: number; // 0 = calm cyan, 0.5 = amber, 1 = congested crimson
  isGold: boolean;
  alpha: number;
}

export const EDGE_ENDPOINTS: Record<
  EdgeId,
  { from: keyof typeof NODES; to: keyof typeof NODES }
> = {
  SA: { from: 'S', to: 'A' },
  AE: { from: 'A', to: 'E' },
  SB: { from: 'S', to: 'B' },
  BE: { from: 'B', to: 'E' },
  AB: { from: 'A', to: 'B' },
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

/**
 * Computes exact deterministic network metrics at any timestamp (seconds).
 */
export function getNetworkMetricsAtTime(sec: number): NetworkMetrics {
  let actIndex = 0;
  if (sec >= 49) actIndex = 5;
  else if (sec >= 39) actIndex = 4;
  else if (sec >= 31) actIndex = 3;
  else if (sec >= 17) actIndex = 2;
  else if (sec >= 8) actIndex = 1;

  // Shortcut A->B draws in during 8.4s..10.4s and severs at 39.6s..41.2s
  let shortcutProgress = 0;
  let shortcutSever = 0;
  if (sec >= 8.4 && sec < 39.6) {
    shortcutProgress = easeOutCubic((sec - 8.4) / 1.8);
  } else if (sec >= 39.6 && sec <= 42.2) {
    shortcutSever = easeInOutCubic((sec - 39.6) / 1.4);
    shortcutProgress = Math.max(0, 1 - easeInOutCubic((sec - 40.2) / 1.6));
  }

  // Defection ratio: 0 -> 1 over 17.2s..29.6s, then 1 -> 0 over 40.4s..46.8s
  let defectionRatio = 0;
  if (sec >= 17.2 && sec < 40.4) {
    defectionRatio = easeInOutCubic((sec - 17.2) / 12.4);
  } else if (sec >= 40.4) {
    defectionRatio = 1 - easeInOutCubic((sec - 40.4) / 6.2);
  }

  const fTop = 0.5 * (1 - defectionRatio);
  const fBot = 0.5 * (1 - defectionRatio);
  const fShort = defectionRatio;

  const flows: Record<EdgeId, number> = {
    SA: fTop + fShort, // 0.5 -> 1.0
    BE: fBot + fShort, // 0.5 -> 1.0
    AE: fTop, // 0.5 -> 0.0
    SB: fBot, // 0.5 -> 0.0
    AB: fShort, // 0.0 -> 1.0
  };

  const times: Record<EdgeId, number> = {
    SA: 40 * flows.SA, // 20 -> 40 min
    BE: 40 * flows.BE, // 20 -> 40 min
    AE: 45,
    SB: 45,
    AB: 0,
  };

  const topTime = times.SA + times.AE;
  const botTime = times.SB + times.BE;
  const shortcutPathTime = times.SA + times.AB + times.BE;

  const avgCommute =
    fTop * topTime + fBot * botTime + fShort * shortcutPathTime;

  const altRouteTime = times.SA + times.AE;

  // Act 4 rebel probe visibility (32.0s..38.5s)
  let rebelProbeAlpha = 0;
  if (sec >= 32.0 && sec <= 38.5) {
    const fadeIn = clamp01((sec - 32.0) / 0.8);
    const fadeOut = clamp01((38.5 - sec) / 0.8);
    rebelProbeAlpha = Math.min(fadeIn, fadeOut);
  }

  // Act 2 scout particle demonstration (12.2s..16.5s)
  let scoutProgress = -1;
  if (sec >= 12.2 && sec <= 16.5) {
    scoutProgress = clamp01((sec - 12.2) / 3.6);
  }

  return {
    sec,
    actIndex,
    shortcutProgress,
    shortcutSever,
    defectionRatio,
    flows,
    times,
    avgCommute,
    shortcutPathTime,
    altRouteTime,
    rebelProbeAlpha,
    scoutProgress,
  };
}

/**
 * Mulberry32 deterministic PRNG so Remotion parallel frame workers get identical trajectories.
 */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface SimParticle {
  edge: EdgeId;
  u: number; // progress along current edge 0..1
  laneOffset: number; // perpendicular offset in px
  speedJitter: number; // 0.92..1.08
  threshold: number; // 0..1 deterministic defection threshold
  baseHalf: 'top' | 'bot';
  wantShortcut: boolean;
}

const PARTICLE_COUNT = 144;

function getEdgeVector(edge: EdgeId) {
  const { from, to } = EDGE_ENDPOINTS[edge];
  const p0 = NODES[from];
  const p1 = NODES[to];
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const len = Math.hypot(dx, dy);
  return {
    x0: p0.x,
    y0: p0.y,
    dx,
    dy,
    len,
    nx: -dy / len,
    ny: dx / len,
  };
}

const EDGE_VECTORS: Record<EdgeId, ReturnType<typeof getEdgeVector>> = {
  SA: getEdgeVector('SA'),
  AE: getEdgeVector('AE'),
  SB: getEdgeVector('SB'),
  BE: getEdgeVector('BE'),
  AB: getEdgeVector('AB'),
};

/**
 * Precomputes all particle states across every frame of the video deterministically.
 */
export function buildParticleTimeline(): ParticleSnapshot[][] {
  const rng = createRng(20261113);
  const particles: SimParticle[] = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const baseHalf: 'top' | 'bot' = i % 2 === 0 ? 'top' : 'bot';
    const firstLeg: EdgeId = baseHalf === 'top' ? (i % 4 === 0 ? 'SA' : 'AE') : (i % 4 === 1 ? 'SB' : 'BE');
    particles.push({
      edge: firstLeg,
      u: rng(),
      laneOffset: (rng() - 0.5) * 18,
      speedJitter: 0.92 + rng() * 0.16,
      threshold: (i + 0.5) / PARTICLE_COUNT,
      baseHalf,
      wantShortcut: false,
    });
  }

  const timeline: ParticleSnapshot[][] = new Array(TOTAL_FRAMES + 1);
  const dt = 1 / FPS;

  for (let f = 0; f <= TOTAL_FRAMES; f++) {
    const sec = Math.min(DURATION_SECONDS, f / FPS);
    const metrics = getNetworkMetricsAtTime(sec);

    // Travel speed in edge-progress units per second:
    // Fixed 45 min highway -> ~0.34 edge/sec (~2.9s traversal)
    // SA / BE at 20 min -> ~0.58 edge/sec; at 40 min -> ~0.27 edge/sec (visibly jammed!)
    // AB at 0 min -> ~1.65 edge/sec (rapid shortcut)
    const speedPerSec: Record<EdgeId, number> = {
      SA: (11.6 / Math.max(12, metrics.times.SA)) * 1.0,
      BE: (11.6 / Math.max(12, metrics.times.BE)) * 1.0,
      AE: 0.31,
      SB: 0.31,
      AB: 1.55,
    };

    const frameSnapshots: ParticleSnapshot[] = new Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const p = particles[i];
      p.wantShortcut = metrics.shortcutProgress > 0.75 && p.threshold < metrics.defectionRatio;

      const stepU = speedPerSec[p.edge] * p.speedJitter * dt;
      p.u += stepU;

      // Transition between edges cleanly
      while (p.u >= 1) {
        p.u -= 1;
        if (p.edge === 'SA') {
          p.edge = p.wantShortcut ? 'AB' : 'AE';
        } else if (p.edge === 'AB') {
          p.edge = 'BE';
        } else if (p.edge === 'SB') {
          p.edge = 'BE';
        } else {
          // Arrived at E -> respawn at S
          if (p.wantShortcut) {
            p.edge = 'SA';
          } else {
            p.edge = p.baseHalf === 'top' ? 'SA' : 'SB';
          }
        }
      }

      // If shortcut just closed while particle is mid-AB, gracefully finish or re-route to BE
      const vec = EDGE_VECTORS[p.edge];
      const posX = vec.x0 + vec.dx * p.u + vec.nx * p.laneOffset;
      const posY = vec.y0 + vec.dy * p.u + vec.ny * p.laneOffset;

      const trailLen = speedPerSec[p.edge] * 0.055;
      const vx = (vec.dx / vec.len) * vec.len * trailLen;
      const vy = (vec.dy / vec.len) * vec.len * trailLen;

      // Heat level based on edge flow congestion (0.5 = calm, 1.0 = red congestion)
      let heat = 0;
      if (p.edge === 'SA' || p.edge === 'BE') {
        heat = clamp01((metrics.flows[p.edge] - 0.5) / 0.5);
      }

      // Fade in smoothly at very beginning (0..1.6s)
      const introAlpha = clamp01(sec / 1.4);
      // Slight fade at node endpoints S and E so transitions look seamless
      let endpointFade = 1;
      if ((p.edge === 'SA' || p.edge === 'SB') && p.u < 0.06) {
        endpointFade = p.u / 0.06;
      } else if ((p.edge === 'AE' || p.edge === 'BE') && p.u > 0.94) {
        endpointFade = (1 - p.u) / 0.06;
      }

      frameSnapshots[i] = {
        x: posX,
        y: posY,
        vx,
        vy,
        edge: p.edge,
        heat,
        isGold: p.edge === 'AB',
        alpha: introAlpha * endpointFade,
      };
    }

    timeline[f] = frameSnapshots;
  }

  return timeline;
}

/**
 * Helper to compute position along the S -> A -> B -> E polyline for t in [0, 1].
 */
export function sampleShortcutPath(t: number): { x: number; y: number; segment: 'SA' | 'AB' | 'BE' } {
  const clamped = clamp01(t);
  if (clamped < 0.38) {
    const u = clamped / 0.38;
    return {
      x: NODES.S.x + (NODES.A.x - NODES.S.x) * u,
      y: NODES.S.y + (NODES.A.y - NODES.S.y) * u,
      segment: 'SA',
    };
  }
  if (clamped < 0.62) {
    const u = (clamped - 0.38) / 0.24;
    return {
      x: NODES.A.x + (NODES.B.x - NODES.A.x) * u,
      y: NODES.A.y + (NODES.B.y - NODES.A.y) * u,
      segment: 'AB',
    };
  }
  const u = (clamped - 0.62) / 0.38;
  return {
    x: NODES.B.x + (NODES.E.x - NODES.B.x) * u,
    y: NODES.B.y + (NODES.E.y - NODES.B.y) * u,
    segment: 'BE',
  };
}
