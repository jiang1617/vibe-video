import {
  drawArchivalPaperCard,
  drawGlowingCandle,
  drawPanelFrame,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
} from '../canvasHelpers';
import { ARCHIVAL_CITATIONS, RITUAL_COLORS } from '../constants';
import { COMMUNE_SIM, KURAMOTO_SIM } from '../simulation';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

// ============================================================================
// ACT 5: 心跳同频 (122 - 160s)
//   122.0 - 134.4s: 1912 Durkheim Parchment +「集体欢腾」Stamp
//   134.4 - 145.5s: 2011 PNAS San Pedro Manrique Fire-Walking Heartbeat Traces
//   145.5 - 160.0s: 48-Node Kuramoto Tribe Synchrony ODE Simulation (R: 0.17 -> 0.99)
// ============================================================================
export function drawAct5HeartSynchrony(
  ctx: CanvasRenderingContext2D,
  sec: number,
  env: number
): void {
  if (env <= 0.01) return;

  // Phase 5A (122.0 - 134.5s): 1912 Durkheim + Effervescence Totem Ring
  const pDurk = smoothstep(121.7, 122.6, sec) * (1 - smoothstep(134.0, 134.8, sec));
  if (pDurk > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pDurk;

    const enterP = smoothstep(122.2, 123.4, sec);
    const stampP = smoothstep(127.0, 128.4, sec);

    drawArchivalPaperCard(ctx, {
      cx: 485,
      cy: 430,
      width: 710,
      height: 530,
      enterProgress: enterP,
      stampProgress: stampP,
      header: '1912 · PARIS · SOCIOLOGIE',
      titleLatinOrEn: 'Les Formes élémentaires de la vie religieuse',
      authorLine: 'Émile Durkheim (1858–1917)',
      quoteLines: [
        '当部落聚集围绕篝火齐声歌唱、起舞时，',
        '个体的自我边界会融化进一股超越性能量——',
        '这便是「集体欢腾」（Effervescence）。',
        '众人跪拜的图腾，本质上正是部落社群本身。',
      ],
      sealText: '集体欢腾',
      footnote: 'Ref: É. Durkheim, Félix Alcan, Paris (1912)',
      alpha: env * pDurk,
    });

    // Right Companion Panel: Dissolving Ego Boundaries into Glowing Totem
    drawPanelFrame(ctx, 880, 165, 920, 530, 'rgba(56, 189, 248, 0.35)');
    const rCx = 1335;
    const rCy = 435;
    const mergeT = smoothstep(126.2, 132.5, sec);

    // Center totem radiance grows with mergeT
    const totemR = lerp(24, 95, easeInOutCubic(mergeT));
    const glow = ctx.createRadialGradient(rCx, rCy, 8, rCx, rCy, totemR * 2.2);
    glow.addColorStop(0, `rgba(252, 211, 77, ${0.4 + 0.45 * mergeT})`);
    glow.addColorStop(1, 'rgba(229, 184, 91, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(rCx, rCy, totemR * 2.2, 0, Math.PI * 2);
    ctx.fill();

    // 14 tribe member circles forming unified halo around center totem
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + sec * 0.35;
      const dist = lerp(175, 118, easeInOutCubic(mergeT));
      const nx = rCx + Math.cos(a) * dist;
      const ny = rCy + Math.sin(a) * dist;

      // Filament inward once merge starts
      if (mergeT > 0.25) {
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(rCx, rCy);
        ctx.strokeStyle = `rgba(56, 189, 248, ${(mergeT - 0.25) * 0.65})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(nx, ny, 9, 0, Math.PI * 2);
      ctx.fillStyle = RITUAL_COLORS.cyanBright;
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.font = '700 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('「神圣」= 个体投射到群体的放大能量', rCx, 646);

    ctx.restore();
  }

  // Phase 5B (134.4 - 145.6s): Konvalinka et al. (2011 PNAS) Heart-Rate Traces
  const pPnas = smoothstep(134.1, 134.9, sec) * (1 - smoothstep(145.0, 145.8, sec));
  if (pPnas > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pPnas;

    drawPanelFrame(ctx, 110, 148, 1700, 556, 'rgba(56, 189, 248, 0.36)');
    ctx.textAlign = 'left';
    ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.textMain;
    ctx.fillText('实证追踪 · 2011《PNAS》西班牙 San Pedro Manrique 踏火现场 (N = 38 · 示意)', 148, 195);

    const traceReveal = clamp01((sec - 135.2) / 9.2);
    const txLeft = 490;
    const txW = 1255;

    // Burning charcoal zone band in middle-right (t_norm 0.35..0.68)
    const coalStart = txLeft + txW * 0.34;
    const coalW = txW * 0.32;
    ctx.fillStyle = 'rgba(217, 83, 56, 0.14)';
    ctx.fillRect(coalStart, 232, coalW, 434);
    ctx.textAlign = 'center';
    ctx.font = '700 21px "JetBrains Mono", "PingFang SC", monospace';
    ctx.fillStyle = RITUAL_COLORS.ochre;
    ctx.fillText('🔥 650°C 橡木炭火区 (FIRE-WALK)', coalStart + coalW / 2, 258);

    // Helper generating arousal curve (schematic reconstruction matching Konvalinka CRQA signature)
    const drawHeartTrace = (
      baseY: number,
      label: string,
      sub: string,
      color: string,
      mode: 'walker' | 'kin' | 'stranger'
    ) => {
      ctx.textAlign = 'left';
      ctx.font = '700 25px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = color;
      ctx.fillText(label, 148, baseY - 12);
      ctx.font = '600 19px "JetBrains Mono", "PingFang SC", monospace';
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(sub, 148, baseY + 20);

      ctx.beginPath();
      const maxSteps = Math.max(2, Math.floor(traceReveal * 120));
      for (let i = 0; i <= maxSteps; i++) {
        const u = i / 120;
        const x = txLeft + u * txW;
        let arousal = 0;
        if (mode === 'walker' || mode === 'kin') {
          const lag = mode === 'kin' ? u - 0.015 : u;
          const bump = Math.exp(-Math.pow((lag - 0.50) / 0.14, 2)) * 52;
          const preBump = Math.exp(-Math.pow((lag - 0.24) / 0.08, 2)) * 18;
          const hrPulse = Math.sin(u * 48) * 6;
          arousal = (mode === 'kin' ? 0.88 : 1.0) * (bump + preBump) + hrPulse;
        } else {
          // Flat uncoupled baseline noise
          arousal = Math.sin(u * 29 + 1.4) * 5 + Math.cos(u * 43) * 4;
        }
        const y = baseY + 26 - arousal;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = mode === 'stranger' ? 2.2 : 3.6;
      ctx.stroke();

      // Baseline hairline
      ctx.beginPath();
      ctx.moveTo(txLeft, baseY + 26);
      ctx.lineTo(txLeft + txW, baseY + 26);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    drawHeartTrace(335, '① 踏火者 (n = 12)', '赤足走过炭火 · 交感爆发', RITUAL_COLORS.ochre, 'walker');
    drawHeartTrace(475, '② 亲友观众 (n = 9)', '未踩火同步飙升 · CRQA 显著', RITUAL_COLORS.cyanBright, 'kin');
    drawHeartTrace(615, '③ 陌生看客 (n = 17)', '同在现场 · 心率零耦合', '#94A3B8', 'stranger');

    ctx.restore();
  }

  // Phase 5C (145.5 - 160.0s): 48-Node Live Kuramoto Synchrony Circle (incl 10s pure simulation!)
  const pKura = smoothstep(145.2, 146.0, sec) * (1 - smoothstep(159.4, 160.2, sec));
  if (pKura > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pKura;

    // Map sec 145.5..158.8 across simulation steps 0..160
    const simNorm = clamp01((sec - 145.5) / 12.8);
    const stepIdx = Math.min(
      KURAMOTO_SIM.steps,
      Math.floor(simNorm * KURAMOTO_SIM.steps)
    );
    const curPhases = KURAMOTO_SIM.phases[stepIdx];
    const curR = KURAMOTO_SIM.orderR[stepIdx];

    // Left Zone: Tribal Circle Around Central Drum Pulse
    drawPanelFrame(ctx, 110, 148, 960, 556, 'rgba(56, 189, 248, 0.35)');
    const cX = 590;
    const cY = 436;
    const circleScale = 220;

    // 77 BPM drum pulse wavefront radiating outward once drum couples (step >= 32)
    if (stepIdx >= 32) {
      const beatHz = 77 / 60;
      const wavePhase = ((sec - 147.8) * beatHz) % 1;
      const waveR = wavePhase * circleScale * 1.05;
      ctx.beginPath();
      ctx.arc(cX, cY, waveR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(229, 184, 91, ${(1 - wavePhase) * 0.55})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Center ritual campfire core
    const coreGlow = ctx.createRadialGradient(cX, cY, 4, cX, cY, 72);
    coreGlow.addColorStop(0, 'rgba(252, 211, 77, 0.85)');
    coreGlow.addColorStop(0.5, 'rgba(217, 83, 56, 0.35)');
    coreGlow.addColorStop(1, 'rgba(5, 5, 16, 0)');
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(cX, cY, 72, 0, Math.PI * 2);
    ctx.fill();

    // Resonance connecting lines between coherent nodes
    const nodes = KURAMOTO_SIM.nodes;
    if (curR > 0.28) {
      const linkAlpha = clamp01((curR - 0.25) / 0.7) * 0.38;
      ctx.strokeStyle = `rgba(56, 189, 248, ${linkAlpha.toFixed(3)})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const j = (i + 1) % nodes.length;
        const j2 = (i + 7) % nodes.length;
        ctx.beginPath();
        ctx.moveTo(cX + nodes[i].baseX * circleScale, cY + nodes[i].baseY * circleScale);
        ctx.lineTo(cX + nodes[j].baseX * circleScale, cY + nodes[j].baseY * circleScale);
        ctx.moveTo(cX + nodes[i].baseX * circleScale, cY + nodes[i].baseY * circleScale);
        ctx.lineTo(cX + nodes[j2].baseX * circleScale, cY + nodes[j2].baseY * circleScale);
        ctx.stroke();
      }
    }

    // Draw all 48 tribal pulse nodes
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const nx = cX + n.baseX * circleScale;
      const ny = cY + n.baseY * circleScale;
      const pulse = 0.5 + 0.5 * Math.sin(curPhases[i]);
      const radius = lerp(5.5, 12.5, Math.pow(pulse, 2));
      const color = curR > 0.65 ? RITUAL_COLORS.cyanBright : RITUAL_COLORS.gold;

      if (pulse > 0.72) {
        ctx.beginPath();
        ctx.arc(nx, ny, radius + 7, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${(pulse - 0.65) * 0.45})`;
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(nx, ny, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }

    ctx.textAlign = 'left';
    ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.textMain;
    ctx.fillText('48 节点鼓点共振部落（Kuramoto ODE 实时解算）', 148, 194);

    // Right Zone: Phase Synchronization Curve R(t) + Vector Dial
    drawPanelFrame(ctx, 1110, 148, 700, 556, 'rgba(229, 184, 91, 0.35)');
    ctx.textAlign = 'left';
    ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('群体同步指数 · COHERENCE R(t)', 1150, 194);

    // Large live readout counter
    ctx.font = '700 68px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = curR > 0.7 ? RITUAL_COLORS.emerald : RITUAL_COLORS.goldBright;
    ctx.fillText(`R = ${curR.toFixed(2)}`, 1150, 276);

    ctx.font = '600 23px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(
      stepIdx < 32 ? '鼓声未起 · 个体节拍各自为政' : '77 BPM 共同节拍注入 · 相位锁相收敛',
      1150,
      324
    );

    // Real Order-Parameter Plot R(step)
    const pX = 1155;
    const pY = 632;
    const pW = 605;
    const pH = 224;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(pX, pY - pH, pW, pH);

    // R curve drawn up to current stepIdx
    ctx.beginPath();
    for (let s = 0; s <= stepIdx; s++) {
      const gx = pX + (s / KURAMOTO_SIM.steps) * pW;
      const gy = pY - KURAMOTO_SIM.orderR[s] * pH;
      if (s === 0) ctx.moveTo(gx, gy);
      else ctx.lineTo(gx, gy);
    }
    ctx.strokeStyle = RITUAL_COLORS.cyanBright;
    ctx.lineWidth = 3.8;
    ctx.stroke();

    // Glowing dot head on R curve
    const headX = pX + (stepIdx / KURAMOTO_SIM.steps) * pW;
    const headY = pY - curR * pH;
    ctx.beginPath();
    ctx.arc(headX, headY, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = RITUAL_COLORS.cyanBright;
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.font = '700 20px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText('DISORDERED (0.17)', pX, pY + 28);
    ctx.textAlign = 'right';
    ctx.fillStyle = RITUAL_COLORS.emerald;
    ctx.fillText('PHASE-LOCKED (0.99)', pX + pW, pY + 28);

    ctx.restore();
  }
}

// ============================================================================
// ACT 6: 防伪密码 (160 - 204s)
//   160.0 - 182.5s: 2003 Sosis & Bressler Paper + 83 Communes Survival Bar Chart
//   182.5 - 204.0s: 100-Agent Public Goods Dual Arena (No Ritual 3% vs Costly 97%)
// ============================================================================
export function drawAct6CostlySignaling(
  ctx: CanvasRenderingContext2D,
  sec: number,
  env: number
): void {
  if (env <= 0.01) return;

  // Phase 6A (160.0 - 182.6s): Sosis & Bressler 2003 Study + Stamp「昂贵信号」
  const pStudy = smoothstep(159.7, 160.6, sec) * (1 - smoothstep(182.0, 182.8, sec));
  if (pStudy > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pStudy;

    drawArchivalPaperCard(ctx, {
      cx: 485,
      cy: 430,
      width: 710,
      height: 530,
      enterProgress: smoothstep(160.3, 161.6, sec),
      stampProgress: smoothstep(171.2, 172.6, sec),
      header: '2003 · CROSS-CULTURAL RESEARCH',
      titleLatinOrEn: 'Cooperation and Commune Longevity',
      authorLine: 'Richard Sosis & Eric R. Bressler',
      quoteLines: [
        '统计 19 世纪美国 83 个乌托邦公社生存史：',
        '● 30 个宗教公社（戒律、断食、复杂仪式）',
        '● 53 个世俗公社（理性公约、几乎无仪式）',
        '结论：仪式越严苛，公社存活越久（R²=0.38）。',
      ],
      sealText: '昂贵信号',
      footnote: 'Cross-Cultural Research 37(2), 211–239 (2003)',
      alpha: env * pStudy,
    });

    // Right Data Card: Empirical 25 Years vs 5 Years Bar Comparison
    drawPanelFrame(ctx, 880, 165, 920, 530, 'rgba(52, 211, 153, 0.38)');
    ctx.textAlign = 'left';
    ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('实证寿命对比 · 83 个公社中位存活年限 (19 世纪美国)', 920, 214);

    const barP = easeOutCubic(smoothstep(171.5, 177.2, sec));
    const bars = [
      {
        y: 300,
        label: '高代价宗教公社 (N = 30)',
        years: 25,
        maxW: 585,
        color: RITUAL_COLORS.emerald,
        note: '饮食禁忌 · 祷告守夜 · 共有财产约束',
      },
      {
        y: 458,
        label: '低代价世俗公社 (N = 53)',
        years: 5,
        maxW: 585 * (5 / 25),
        color: RITUAL_COLORS.crimson,
        note: '仅靠书面契约 · 搭便车者易渗入掏空',
      },
    ];

    bars.forEach((b) => {
      ctx.textAlign = 'left';
      ctx.font = '700 26px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = RITUAL_COLORS.textMain;
      ctx.fillText(b.label, 920, b.y);

      const curW = Math.max(10, b.maxW * barP);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.roundRect(920, b.y + 38, curW, 46, 6);
      ctx.fill();

      ctx.font = '700 34px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = b.color;
      ctx.fillText(`${Math.round(b.years * barP)} YEARS`, 938 + curW, b.y + 72);

      ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(b.note, 920, b.y + 114);
    });

    const ratioFade = smoothstep(175.8, 178.0, sec);
    if (ratioFade > 0.01) {
      ctx.textAlign = 'left';
      ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = `rgba(252, 211, 77, ${ratioFade})`;
      ctx.fillText('中位寿命差距 ≈ 5 倍（宗教公社整体寿命约 4 倍长）', 920, 648);
    }

    ctx.restore();
  }

  // Phase 6B (182.5 - 204.0s): Dual 100-Agent Battlefield (incl 9s silent evolution 182.5-191.5s)
  const pArena = smoothstep(182.2, 183.0, sec) * (1 - smoothstep(203.3, 204.1, sec));
  if (pArena > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pArena;

    const simNorm = clamp01((sec - 182.8) / 9.2);
    const roundIdx = Math.min(
      COMMUNE_SIM.totalRounds,
      Math.floor(simNorm * COMMUNE_SIM.totalRounds)
    );
    const leftState = COMMUNE_SIM.noRitual[roundIdx];
    const rightState = COMMUNE_SIM.costlyRitual[roundIdx];

    const drawColonyCard = (
      x: number,
      title: string,
      subtitle: string,
      agents: boolean[],
      history: { coopPct: number }[],
      accentColor: string,
      costlyRing: boolean
    ) => {
      drawPanelFrame(
        ctx,
        x,
        148,
        790,
        556,
        costlyRing ? 'rgba(52, 211, 153, 0.42)' : 'rgba(244, 63, 94, 0.42)'
      );

      ctx.textAlign = 'left';
      ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = accentColor;
      ctx.fillText(title, x + 36, 192);
      ctx.font = '600 20px "JetBrains Mono", "PingFang SC", monospace';
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(subtitle, x + 36, 228);

      // 10x10 Agent Grid
      const gridLeft = x + 65;
      const gridTop = 264;
      const cell = 31;

      if (costlyRing) {
        // Golden Costly Verification Halo framing trusted group
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(gridLeft - 14, gridTop - 14, cell * 10 + 18, cell * 10 + 18, 12);
        ctx.setLineDash([10, 6]);
        ctx.lineDashOffset = -sec * 24;
        ctx.strokeStyle = RITUAL_COLORS.goldBright;
        ctx.lineWidth = 2.4;
        ctx.stroke();
        ctx.restore();
      }

      for (let idx = 0; idx < 100; idx++) {
        const row = Math.floor(idx / 10);
        const col = idx % 10;
        const cx = gridLeft + col * cell + 10;
        const cy = gridTop + row * cell + 10;
        const isCoop = agents[idx];
        ctx.beginPath();
        ctx.arc(cx, cy, isCoop ? 9.5 : 8, 0, Math.PI * 2);
        ctx.fillStyle = isCoop ? RITUAL_COLORS.cyanBright : RITUAL_COLORS.crimson;
        ctx.fill();
      }

      // Live Cooperation Trend Plot on Right half of Card
      const chartX = x + 435;
      const chartY = 524;
      const chartW = 310;
      const chartH = 216;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(chartX, chartY - chartH, chartW, chartH);

      ctx.beginPath();
      for (let r = 0; r <= roundIdx; r++) {
        const px = chartX + (r / COMMUNE_SIM.totalRounds) * chartW;
        const py = chartY - (history[r].coopPct / 100) * chartH;
        if (r === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Big live % counter
      const curPct = history[roundIdx].coopPct;
      ctx.textAlign = 'center';
      ctx.font = '700 64px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = accentColor;
      ctx.fillText(`${curPct}%`, chartX + chartW / 2, 616);

      ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(`合作者比例 · GEN ${roundIdx}/24`, chartX + chartW / 2, 660);
    };

    drawColonyCard(
      110,
      '实验组 A · 零代价开放公社',
      'RITUAL COST = 0 · 搭便车者免费共享',
      leftState.agents,
      COMMUNE_SIM.noRitual,
      RITUAL_COLORS.crimson,
      false
    );

    drawColonyCard(
      1020,
      '实验组 B · 昂贵仪式筛网公社',
      'COSTLY SIGNAL · 唯有真实付出获凭证',
      rightState.agents,
      COMMUNE_SIM.costlyRitual,
      RITUAL_COLORS.emerald,
      true
    );

    // Center "VS" Pill
    ctx.textAlign = 'center';
    ctx.font = '700 34px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('VS', 960, 425);

    ctx.restore();
  }
}

// ============================================================================
// ACT 7: 篝火仍在 (204 - 240s)
//   204.0 - 224.5s: Modern Ritual Constellation tied back to 100,000-yr Ancestral Hearth
//   224.5 - 240.0s: Archival Scholarly Citations + Simulation Disclaimer + End Seal
// ============================================================================
export function drawAct7ModernReunionAndCredits(
  ctx: CanvasRenderingContext2D,
  sec: number,
  env: number
): void {
  if (env <= 0.01) return;

  // Phase 7A (204.0 - 224.8s): 4 Everyday Modern Vignettes orbiting central Ancestral Candle
  const pModern = smoothstep(203.7, 204.6, sec) * (1 - smoothstep(224.0, 225.0, sec));
  if (pModern > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pModern;

    // Central Reunited Candle / Hearth Ember
    drawGlowingCandle(ctx, 960, 442, 1.85, sec, 1, RITUAL_COLORS.goldBright);

    ctx.textAlign = 'center';
    ctx.font = '700 24px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = RITUAL_COLORS.ochre;
    ctx.fillText('100,000-YEAR PROTOCOL · ACTIVE', 960, 574);

    const cards = [
      {
        x: 365,
        y: 265,
        delay: 205.5,
        title: '万人体育场呐喊',
        mechanism: '→ 涂尔干「集体欢腾」与心跳同步',
        color: RITUAL_COLORS.cyanBright,
      },
      {
        x: 365,
        y: 555,
        delay: 208.0,
        title: '考前笔袋幸运符',
        mechanism: '→ 马林诺夫斯基「应对未知控制感」',
        color: RITUAL_COLORS.goldBright,
      },
      {
        x: 1555,
        y: 265,
        delay: 210.5,
        title: '告别素衣与白菊',
        mechanism: '→ 范·热内普「分离-阈限-聚合」状态机',
        color: RITUAL_COLORS.emerald,
      },
      {
        x: 1555,
        y: 555,
        delay: 213.0,
        title: '独自点亮生日蜡烛',
        mechanism: '→ 在时间坐标中重启自我秩序',
        color: RITUAL_COLORS.ochre,
      },
    ];

    cards.forEach((c) => {
      const cp = easeOutCubic(smoothstep(c.delay, c.delay + 1.1, sec));
      if (cp <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = env * pModern * cp;

      // Golden thread connecting outer modern card cleanly to central halo perimeter (radius 95)
      const dx = c.x - 960;
      const dy = c.y - 420;
      const dist = Math.hypot(dx, dy);
      const startX = 960 + (dx / dist) * 95;
      const startY = 420 + (dy / dist) * 95;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(c.x, c.y);
      ctx.strokeStyle = 'rgba(229, 184, 91, 0.36)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      drawPanelFrame(ctx, c.x - 270, c.y - 74, 540, 148, c.color);
      ctx.textAlign = 'center';
      ctx.font = '700 31px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = RITUAL_COLORS.textMain;
      ctx.fillText(c.title, c.x, c.y - 14);

      ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = c.color;
      ctx.fillText(c.mechanism, c.x, c.y + 32);

      ctx.restore();
    });

    ctx.restore();
  }

  // Phase 7B (224.5 - 240.0s): Verified Academic Citation Wall & Honest Disclaimer
  const pCredits = smoothstep(224.2, 225.4, sec);
  if (pCredits > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pCredits;

    ctx.textAlign = 'center';
    ctx.font = '900 48px "Noto Serif SC", "Songti SC", Georgia, serif';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('《普世仪式》· 文献与实证依据', 960, 146);

    ARCHIVAL_CITATIONS.forEach((cit, idx) => {
      const cy = 188 + idx * 144;
      const cIn = easeOutCubic(smoothstep(225.0 + idx * 0.6, 226.4 + idx * 0.6, sec));
      if (cIn <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = env * pCredits * cIn;

      drawPanelFrame(ctx, 120, cy, 1680, 128, 'rgba(229, 184, 91, 0.38)', 'rgba(13, 18, 38, 0.92)');
      ctx.textAlign = 'left';
      ctx.font = '700 20px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = RITUAL_COLORS.goldBright;
      ctx.fillText(cit.tag, 158, cy + 30);

      ctx.font = 'italic 700 25px Georgia, "Times New Roman", serif';
      ctx.fillStyle = RITUAL_COLORS.textMain;
      ctx.fillText(cit.title, 158, cy + 66);

      ctx.font = '600 20px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(cit.detail, 158, cy + 102);
      ctx.restore();
    });

    // Honest Simulation Disclaimer + Signature Closing Stamp
    const discIn = smoothstep(227.5, 229.2, sec);
    if (discIn > 0.01) {
      ctx.save();
      ctx.globalAlpha = env * pCredits * discIn;

      ctx.textAlign = 'center';
      ctx.font = '600 23px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(
        '注：石料坍塌堆叠、48 节点 Kuramoto 振子锁相及百人博弈图为基于理论机制的代码示意模拟。',
        960,
        662
      );

      ctx.font = '700 32px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = RITUAL_COLORS.goldBright;
      ctx.fillText('「在混乱的宇宙里，仪式是我们为自己点亮的同一团篝火。」', 960, 732);

      ctx.font = '700 21px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = 'rgba(241, 245, 249, 0.65)';
      ctx.fillText('@VibePlay · VIBE 知识大赏 · REMOTION + CANVAS 2D', 960, 800);

      ctx.restore();
    }

    ctx.restore();
  }
}
