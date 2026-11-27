import React, { useEffect, useRef } from 'react';
import { COLORS, NODES, VIDEO_HEIGHT, VIDEO_WIDTH } from '../constants';
import {
  EDGE_ENDPOINTS,
  EdgeId,
  NetworkMetrics,
  ParticleSnapshot,
  sampleShortcutPath,
} from '../simulation/braessModel';

interface NetworkCanvasProps {
  metrics: NetworkMetrics;
  particles: ParticleSnapshot[];
  dimFactor?: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, c));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, c));
  const bl = Math.round(lerp(a & 255, b & 255, c));
  return `rgb(${r}, ${g}, ${bl})`;
}

function heatToColor(heat: number): string {
  if (heat < 0.5) {
    return lerpColor(COLORS.cyan, COLORS.amber, heat * 2);
  }
  return lerpColor(COLORS.amber, COLORS.redHot, (heat - 0.5) * 2);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export const NetworkCanvas: React.FC<NetworkCanvasProps> = ({
  metrics,
  particles,
  dimFactor = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { sec } = metrics;
    ctx.save();
    ctx.clearRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

    // 1. Deep dark radial background
    const bgGrad = ctx.createRadialGradient(
      VIDEO_WIDTH * 0.5,
      VIDEO_HEIGHT * 0.48,
      80,
      VIDEO_WIDTH * 0.5,
      VIDEO_HEIGHT * 0.5,
      VIDEO_WIDTH * 0.68
    );
    bgGrad.addColorStop(0, COLORS.bgGradientInner);
    bgGrad.addColorStop(1, COLORS.bgVoid);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, VIDEO_WIDTH, VIDEO_HEIGHT);

    // 2. Subtle micro-dot coordinate grid
    const gridSpacing = 48;
    const cx = VIDEO_WIDTH * 0.5;
    const cy = VIDEO_HEIGHT * 0.48;
    for (let gx = gridSpacing; gx < VIDEO_WIDTH; gx += gridSpacing) {
      for (let gy = gridSpacing; gy < VIDEO_HEIGHT; gy += gridSpacing) {
        const dist = Math.hypot(gx - cx, gy - cy);
        const fade = Math.max(0, 1 - dist / 860);
        if (fade <= 0.02) continue;
        ctx.fillStyle = `rgba(148, 163, 184, ${(0.14 * fade).toFixed(3)})`;
        ctx.fillRect(gx - 1, gy - 1, 2, 2);
      }
    }

    // Apply overall Act 6 dimming to network layer
    ctx.globalAlpha = dimFactor;

    // 3. Network intro draw progress
    const leg1Draw = Math.min(1, Math.max(0, sec / 0.8));
    const leg2Draw = Math.min(1, Math.max(0, (sec - 0.5) / 0.8));

    const baseEdges: { id: EdgeId; draw: number }[] = [
      { id: 'SA', draw: leg1Draw },
      { id: 'SB', draw: leg1Draw },
      { id: 'AE', draw: leg2Draw },
      { id: 'BE', draw: leg2Draw },
    ];

    // Draw base 4 edges
    for (const { id, draw } of baseEdges) {
      if (draw <= 0) continue;
      const { from, to } = EDGE_ENDPOINTS[id];
      const p0 = NODES[from];
      const p1 = NODES[to];
      const ex = lerp(p0.x, p1.x, draw);
      const ey = lerp(p0.y, p1.y, draw);

      const flow = metrics.flows[id];
      const isVariable = id === 'SA' || id === 'BE';
      const heat = isVariable ? Math.max(0, (flow - 0.5) / 0.5) : 0;

      // Outer road bed
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(ex, ey);
      ctx.lineWidth = 24;
      ctx.strokeStyle = isVariable && heat > 0.1
        ? `rgba(239, 68, 68, ${(0.06 + heat * 0.12).toFixed(3)})`
        : 'rgba(148, 163, 184, 0.07)';
      ctx.stroke();

      // Core glowing spine
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(ex, ey);
      if (isVariable) {
        ctx.lineWidth = 3 + heat * 3.5;
        ctx.strokeStyle = heatToColor(heat);
        ctx.shadowColor = heatToColor(heat);
        ctx.shadowBlur = 10 + heat * 18;
        ctx.globalAlpha = dimFactor * (0.45 + heat * 0.45);
      } else {
        // Fixed highway dims when unused
        const activeAlpha = 0.18 + (flow / 0.5) * 0.42;
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = COLORS.cyan;
        ctx.shadowColor = COLORS.cyan;
        ctx.shadowBlur = 8 * (flow / 0.5);
        ctx.globalAlpha = dimFactor * activeAlpha;
        if (flow < 0.12) {
          ctx.setLineDash([8, 10]);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4. Draw Shortcut A -> B (Act 2..5)
    if (metrics.shortcutProgress > 0.01) {
      const pA = NODES.A;
      const pB = NODES.B;
      const endY = lerp(pA.y, pB.y, metrics.shortcutProgress);

      ctx.save();
      const fadeOutAlpha = 1 - metrics.shortcutSever * 0.85;
      ctx.globalAlpha = dimFactor * fadeOutAlpha;

      // Golden energy aura
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pA.x, endY);
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.12)';
      ctx.stroke();

      // Crisp inner beam
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pA.x, endY);
      ctx.lineWidth = 4;
      ctx.strokeStyle = COLORS.gold;
      ctx.shadowColor = COLORS.gold;
      ctx.shadowBlur = 18;
      ctx.stroke();

      // Animated directional chevrons moving downward along A -> B
      if (metrics.shortcutProgress > 0.6 && metrics.shortcutSever < 0.3) {
        const chevronPhase = (sec * 1.8) % 1;
        for (let k = 0; k < 4; k++) {
          const tPos = ((k / 4) + chevronPhase) % 1;
          const cyPos = lerp(pA.y + 52, pB.y - 52, tPos);
          ctx.beginPath();
          ctx.moveTo(pA.x - 8, cyPos - 7);
          ctx.lineTo(pA.x, cyPos + 3);
          ctx.lineTo(pA.x + 8, cyPos - 7);
          ctx.lineWidth = 2;
          ctx.strokeStyle = 'rgba(254, 243, 199, 0.75)';
          ctx.shadowBlur = 0;
          ctx.stroke();
        }
      }

      // Sever slash animation at 39.6s..41.2s
      if (metrics.shortcutSever > 0.02 && metrics.shortcutSever < 0.98) {
        const midY = (pA.y + pB.y) * 0.5;
        const slashW = 72 * Math.sin(metrics.shortcutSever * Math.PI);
        ctx.beginPath();
        ctx.moveTo(pA.x - slashW, midY - slashW * 0.45);
        ctx.lineTo(pA.x + slashW, midY + slashW * 0.45);
        ctx.lineWidth = 4;
        ctx.strokeStyle = COLORS.crimson;
        ctx.shadowColor = COLORS.crimson;
        ctx.shadowBlur = 20;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Render deterministic flowing particles with glowing trails
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.alpha <= 0.02) continue;

      const color = p.isGold ? COLORS.gold : heatToColor(p.heat);
      ctx.globalAlpha = dimFactor * p.alpha * 0.85;

      // Motion streak tail
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx, p.y - p.vy);
      ctx.lineTo(p.x, p.y);
      ctx.lineWidth = p.isGold ? 3.2 : 2.6;
      ctx.lineCap = 'round';
      ctx.strokeStyle = color;
      ctx.stroke();

      // Bright head dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.isGold ? 3.2 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = p.isGold ? '#FEF3C7' : '#F8FAFC';
      ctx.fill();
    }
    ctx.restore();

    // 6. Act 2 Scout Particle demonstration (S -> A -> B -> E in 40 min)
    if (metrics.scoutProgress >= 0 && metrics.scoutProgress <= 1) {
      const pos = sampleShortcutPath(metrics.scoutProgress);
      ctx.save();
      ctx.globalAlpha = dimFactor;

      // Draw partial golden wake along S->A->B->E
      ctx.beginPath();
      const steps = 40;
      for (let s = 0; s <= steps; s++) {
        const pt = sampleShortcutPath((s / steps) * metrics.scoutProgress);
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
      ctx.shadowColor = COLORS.gold;
      ctx.shadowBlur = 16;
      ctx.stroke();

      // Scout comet head
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#FEF3C7';
      ctx.shadowColor = COLORS.gold;
      ctx.shadowBlur = 24;
      ctx.fill();

      // Floating "40 MIN" tag following scout or pulsing on arrival
      const labelText = pos.segment === 'AB' ? '0 min SHORTCUT' : '40 min PATH';
      ctx.font = '600 14px "JetBrains Mono", Consolas, monospace';
      const tw = ctx.measureText(labelText).width;
      drawRoundedRect(ctx, pos.x - tw / 2 - 12, pos.y - 40, tw + 24, 26, 6);
      ctx.fillStyle = 'rgba(20, 14, 4, 0.9)';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = COLORS.gold;
      ctx.stroke();
      ctx.fillStyle = COLORS.gold;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur = 0;
      ctx.fillText(labelText, pos.x, pos.y - 27);
      ctx.restore();
    }

    // 7. Act 4 Rebel Route Analytical Overlay (S -> A -> E = 85 min > 80 min)
    if (metrics.rebelProbeAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = dimFactor * metrics.rebelProbeAlpha;

      // Dashed cyan probe along A -> E
      ctx.beginPath();
      ctx.moveTo(NODES.A.x, NODES.A.y);
      ctx.lineTo(NODES.E.x, NODES.E.y);
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -sec * 42;
      ctx.strokeStyle = COLORS.cyanBright;
      ctx.shadowColor = COLORS.cyan;
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.setLineDash([]);

      // Comparison badge positioned cleanly inside the upper-right quadrant (below A->E)
      const bx = (NODES.A.x + NODES.E.x) * 0.5 - 24;
      const by = (NODES.A.y + NODES.E.y) * 0.5 + 64;
      drawRoundedRect(ctx, bx - 126, by - 30, 252, 60, 10);
      ctx.fillStyle = 'rgba(8, 13, 24, 0.95)';
      ctx.shadowBlur = 0;
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '600 13px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = COLORS.slateLight;
      ctx.fillText('SOLO DEVIATION (S→A→E)', bx, by - 8);
      ctx.font = '700 16px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = COLORS.crimson;
      ctx.fillText('40 + 45 = 85 min  (> 80)', bx, by + 13);
      ctx.restore();
    }

    // 8. Edge Travel-Time Labels (positioned cleanly outside the diamond)
    if (sec > 0.8) {
      const labelAlpha = Math.min(1, (sec - 0.8) / 0.8);
      const drawEdgePill = (
        x: number,
        y: number,
        title: string,
        timeText: string,
        accentColor: string,
        dimmed = false
      ) => {
        ctx.save();
        ctx.globalAlpha = dimFactor * labelAlpha * (dimmed ? 0.35 : 1);
        drawRoundedRect(ctx, x - 74, y - 24, 148, 48, 8);
        ctx.fillStyle = 'rgba(8, 12, 22, 0.88)';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = dimmed ? 'rgba(148,163,184,0.2)' : accentColor;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '500 11px "JetBrains Mono", Consolas, monospace';
        ctx.fillStyle = COLORS.slateLight;
        ctx.fillText(title, x, y - 9);

        ctx.font = '700 16px "JetBrains Mono", Consolas, monospace';
        ctx.fillStyle = dimmed ? COLORS.slateMuted : accentColor;
        ctx.fillText(timeText, x, y + 10);
        ctx.restore();
      };

      const saHeat = Math.max(0, (metrics.flows.SA - 0.5) / 0.5);
      const beHeat = Math.max(0, (metrics.flows.BE - 0.5) / 0.5);

      drawEdgePill(
        (NODES.S.x + NODES.A.x) * 0.5 - 66,
        (NODES.S.y + NODES.A.y) * 0.5 - 48,
        'S → A  (FLOW-DEPENDENT)',
        `${Math.round(metrics.times.SA)} min`,
        heatToColor(saHeat)
      );
      drawEdgePill(
        (NODES.A.x + NODES.E.x) * 0.5 + 66,
        (NODES.A.y + NODES.E.y) * 0.5 - 48,
        'A → E  (FIXED)',
        '45 min',
        COLORS.cyan,
        metrics.flows.AE < 0.08
      );
      drawEdgePill(
        (NODES.S.x + NODES.B.x) * 0.5 - 66,
        (NODES.S.y + NODES.B.y) * 0.5 + 48,
        'S → B  (FIXED)',
        '45 min',
        COLORS.cyan,
        metrics.flows.SB < 0.08
      );
      drawEdgePill(
        (NODES.B.x + NODES.E.x) * 0.5 + 66,
        (NODES.B.y + NODES.E.y) * 0.5 + 48,
        'B → E  (FLOW-DEPENDENT)',
        `${Math.round(metrics.times.BE)} min`,
        heatToColor(beHeat)
      );

      if (metrics.shortcutProgress > 0.65 && metrics.shortcutSever < 0.6) {
        drawEdgePill(
          NODES.A.x - 102,
          (NODES.A.y + NODES.B.y) * 0.5,
          'A → B  (SHORTCUT)',
          '0 min',
          COLORS.gold
        );
      }
    }

    // 9. Draw Nodes S, A, B, E on top
    const nodeKeys: (keyof typeof NODES)[] = ['S', 'A', 'B', 'E'];
    for (const key of nodeKeys) {
      const node = NODES[key];
      const nodeFade = Math.min(1, sec / 0.6);
      ctx.save();
      ctx.globalAlpha = dimFactor * nodeFade;

      const isTerminal = key === 'S' || key === 'E';
      const ringColor =
        metrics.avgCommute > 74 && key === 'E'
          ? COLORS.crimson
          : metrics.shortcutProgress > 0.7 && (key === 'A' || key === 'B')
            ? COLORS.gold
            : COLORS.cyanBright;

      // Halo
      ctx.beginPath();
      ctx.arc(node.x, node.y, isTerminal ? 32 : 27, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(6, 8, 14, 0.95)';
      ctx.shadowColor = ringColor;
      ctx.shadowBlur = 18;
      ctx.fill();

      // Metallic rim
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = ringColor;
      ctx.stroke();

      // Node letter
      ctx.shadowBlur = 0;
      ctx.font = '700 22px "Inter", "Segoe UI", sans-serif';
      ctx.fillStyle = COLORS.textPrimary;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.label, node.x, node.y + 1);

      // Node sub-caption
      ctx.font = '600 11px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = COLORS.slateLight;
      const labelY = key === 'A' ? node.y - 42 : key === 'B' ? node.y + 42 : node.y + 48;
      ctx.fillText(node.sub, node.x, labelY);
      ctx.restore();
    }

    ctx.restore();
  }, [metrics, particles, dimFactor]);

  return (
    <canvas
      ref={canvasRef}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
      }}
    />
  );
};
