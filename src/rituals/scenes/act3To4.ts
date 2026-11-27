import {
  drawArchivalPaperCard,
  drawPanelFrame,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
} from '../canvasHelpers';
import { RITUAL_COLORS } from '../constants';

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

// ============================================================================
// ACT 3: 失控的深海 (56 - 90s)
//   56.0 - 66.2s: Göbekli Tepe T-Pillar Circle (c. 9600 BCE) precedes Wheat Farming
//   66.4 - 84.5s: 1948 Malinowski Trobriand Twin-Panel (Calm Lagoon vs Stormy Sea) + Curve
//   84.5 - 90.0s: 95,000 BP Qafzeh Cave Red Ochre Symbolic Burial
// ============================================================================
export function drawAct3UncertaintyAndOchre(
  ctx: CanvasRenderingContext2D,
  sec: number,
  env: number
): void {
  if (env <= 0.01) return;

  // Phase 3A (56.0 - 66.4s): Göbekli Tepe Pre-Agriculture Megalith Ring
  const pGob = smoothstep(55.7, 56.6, sec) * (1 - smoothstep(65.9, 66.7, sec));
  if (pGob > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pGob;

    // Left: Overhead Stone Sanctuary Ring with 12 T-Pillars
    drawPanelFrame(ctx, 110, 150, 840, 550, 'rgba(229, 184, 91, 0.36)');
    ctx.textAlign = 'left';
    ctx.font = '700 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('土耳其 · 哥贝克力石阵俯视图 (c. 9600 BCE 示意)', 148, 195);

    const gCx = 530;
    const gCy = 445;
    const ringProgress = easeOutCubic(smoothstep(56.8, 61.5, sec));

    // Enclosure ring wall
    ctx.beginPath();
    ctx.arc(gCx, gCy, 195, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ringProgress);
    ctx.strokeStyle = 'rgba(229, 184, 91, 0.42)';
    ctx.lineWidth = 14;
    ctx.stroke();

    // 10 perimeter T-pillars + 2 giant center T-pillars (10-50 tons)
    for (let i = 0; i < 10; i++) {
      const threshold = i / 10;
      if (ringProgress < threshold) continue;
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const px = gCx + Math.cos(a) * 195;
      const py = gCy + Math.sin(a) * 195;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = RITUAL_COLORS.gold;
      ctx.lineWidth = 1.6;
      ctx.fillRect(-14, -7, 28, 14);
      ctx.strokeRect(-14, -7, 28, 14);
      ctx.restore();
    }

    // Center twin T-pillars
    const centerIn = easeOutCubic(smoothstep(59.0, 61.5, sec));
    if (centerIn > 0.01) {
      for (const dx of [-36, 36]) {
        ctx.fillStyle = 'rgba(229, 184, 91, 0.28)';
        ctx.strokeStyle = RITUAL_COLORS.goldBright;
        ctx.lineWidth = 2.4;
        ctx.fillRect(gCx + dx - 16, gCy - 34, 32, 68);
        ctx.strokeRect(gCx + dx - 16, gCy - 34, 32, 68);
      }
      ctx.textAlign = 'center';
      ctx.font = '700 22px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = RITUAL_COLORS.textMain;
      ctx.fillText('10–50 TON T-PILLARS', gCx, gCy + 70);
    }

    // Right: Chronology Inversion Card (Temple came BEFORE Wheat!)
    drawPanelFrame(ctx, 990, 150, 820, 550, 'rgba(244, 63, 94, 0.36)');
    ctx.textAlign = 'left';
    ctx.font = '700 28px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.crimson;
    ctx.fillText('考古颠覆 · 谁先出现？', 1030, 195);

    // Timeline axis
    const barProgress = easeOutCubic(smoothstep(59.8, 63.8, sec));
    const items = [
      {
        y: 292,
        year: 'c. 9600 BCE',
        label: '哥贝克力大型仪式石环',
        sub: '狩猎采集人群组织数百人扛动数十吨巨石',
        color: RITUAL_COLORS.goldBright,
        w: 680,
      },
      {
        y: 444,
        year: 'c. 8500–8000 BCE',
        label: '新月沃地定居农业与麦田',
        sub: '曾以为先定居吃饱后建神庙 —— 事实恰好相反',
        color: RITUAL_COLORS.cyan,
        w: 520,
      },
    ];

    items.forEach((it, idx) => {
      const lp = clamp01(barProgress * 1.4 - idx * 0.35);
      if (lp <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = env * pGob * lp;
      ctx.fillStyle = it.color;
      ctx.font = '700 33px "JetBrains Mono", Consolas, monospace';
      ctx.fillText(it.year, 1035, it.y);
      ctx.font = '700 29px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = RITUAL_COLORS.textMain;
      ctx.fillText(it.label, 1035, it.y + 42);
      ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(it.sub, 1035, it.y + 78);

      // Horizontal chronological span bar
      ctx.fillStyle = it.color;
      ctx.globalAlpha = env * pGob * lp * 0.25;
      ctx.fillRect(1035, it.y + 98, it.w * lp, 11);
      ctx.restore();
    });

    const invertBadge = smoothstep(63.2, 64.5, sec);
    if (invertBadge > 0.01) {
      ctx.textAlign = 'center';
      ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = RITUAL_COLORS.goldBright;
      ctx.fillText('→ 是先有集体仪式凝聚人群，才催生出农业文明', 1400, 640);
    }

    ctx.restore();
  }

  // Phase 3B (66.4 - 84.6s): Malinowski 1948 Twin Fishing Experiment + Anxiety Curve
  const pMal = smoothstep(66.1, 67.0, sec) * (1 - smoothstep(84.1, 85.0, sec));
  if (pMal > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pMal;

    // Two identical comparison panels side-by-side in top half, or full twin panels until 80s then curve slides in
    const curveShift = smoothstep(79.5, 81.2, sec);
    const panelH = lerp(520, 325, curveShift);

    // Left Panel: Calm Lagoon (0 Magic)
    drawPanelFrame(ctx, 110, 145, 825, panelH, 'rgba(56, 189, 248, 0.4)');
    ctx.textAlign = 'left';
    ctx.font = '700 26px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.cyanBright;
    ctx.fillText('对照 ① · 平静内海泻湖 (LAGOON)', 145, 188);

    // Smooth cosine waves
    const waveY1 = 145 + panelH * 0.56;
    ctx.beginPath();
    for (let x = 145; x <= 900; x += 8) {
      const y = waveY1 + Math.sin(x * 0.025 + sec * 2.1) * 5;
      if (x === 145) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = RITUAL_COLORS.cyan;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Steady canoe riding flat wave
    const boatY1 = waveY1 - 6 + Math.sin(sec * 2.1 + 12) * 3;
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.moveTo(465, boatY1);
    ctx.lineTo(575, boatY1);
    ctx.lineTo(552, boatY1 + 20);
    ctx.lineTo(488, boatY1 + 20);
    ctx.closePath();
    ctx.fill();

    // Stat stamp on Lagoon
    ctx.textAlign = 'center';
    ctx.font = '700 28px "JetBrains Mono", "PingFang SC", monospace';
    ctx.fillStyle = RITUAL_COLORS.emerald;
    ctx.fillText('确定性 HIGH · 巫术咒语数量 = 0', 522, 145 + panelH - 34);

    // Right Panel: Perilous Deep Sea (Full Spells & Taboos)
    drawPanelFrame(ctx, 985, 145, 825, panelH, 'rgba(244, 63, 94, 0.45)');
    ctx.textAlign = 'left';
    ctx.font = '700 26px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.crimson;
    ctx.fillText('对照 ② · 危险外海捕鲨 (OPEN SEA)', 1020, 188);

    // Stormy multi-harmonic wave
    const waveY2 = 145 + panelH * 0.56;
    ctx.beginPath();
    for (let x = 1020; x <= 1775; x += 6) {
      const y =
        waveY2 +
        Math.sin(x * 0.045 - sec * 5.2) * 18 +
        Math.cos(x * 0.09 + sec * 7.8) * 11;
      if (x === 1020) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = RITUAL_COLORS.crimson;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Rocking painted canoe (red ochre + white + black wards appear at 73.6s+)
    const rockAng = Math.sin(sec * 5.4) * 0.2;
    const boatY2 = waveY2 + Math.sin(1390 * 0.045 - sec * 5.2) * 16 - 4;
    ctx.save();
    ctx.translate(1395, boatY2);
    ctx.rotate(rockAng);
    ctx.beginPath();
    ctx.moveTo(-62, 0);
    ctx.lineTo(62, 0);
    ctx.lineTo(40, 22);
    ctx.lineTo(-40, 22);
    ctx.closePath();
    ctx.fillStyle = '#334155';
    ctx.fill();
    // Painted ritual stripes lighting up
    const spellIn = smoothstep(72.5, 76.5, sec);
    if (spellIn > 0.01) {
      ctx.strokeStyle = RITUAL_COLORS.ochre;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -14, 18 * spellIn, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(252, 211, 77, ${0.75 * spellIn})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.font = '700 28px "JetBrains Mono", "PingFang SC", monospace';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('未知风险 HIGH · 全套禁忌与涂彩咒语', 1397, 145 + panelH - 34);

    // Bottom Coordinate Box appearing cleanly when Malinowski summarizes (80.0 - 84.5s)
    if (curveShift > 0.01) {
      ctx.save();
      ctx.globalAlpha = env * pMal * curveShift;
      drawPanelFrame(ctx, 110, 495, 1700, 210, 'rgba(229, 184, 91, 0.35)');

      ctx.textAlign = 'left';
      ctx.font = '700 26px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = RITUAL_COLORS.goldBright;
      ctx.fillText('马林诺夫斯基焦虑律 · MALINOWSKI (1948)', 152, 536);

      // Curve inside right half of bottom band
      const axX = 780;
      const axY = 656;
      const axW = 940;
      const axH = 112;
      ctx.beginPath();
      ctx.moveTo(axX, axY);
      ctx.lineTo(axX + axW, axY);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      for (let k = 0; k <= 60; k++) {
        const u = k / 60;
        const rx = axX + u * axW;
        const ry = axY - Math.pow(u, 2.2) * axH;
        if (k === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.strokeStyle = RITUAL_COLORS.goldBright;
      ctx.lineWidth = 3.8;
      ctx.stroke();

      ctx.font = '700 21px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = RITUAL_COLORS.cyanBright;
      ctx.fillText('内海确定区 (0 仪式)', axX + 10, axY + 28);
      ctx.fillStyle = RITUAL_COLORS.crimson;
      ctx.textAlign = 'right';
      ctx.fillText('外海未知区 (仪式爆发) →', axX + axW, axY + 28);

      ctx.textAlign = 'left';
      ctx.font = '600 24px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = RITUAL_COLORS.textMain;
      ctx.fillText('「科学能控制的边界之外，', 152, 592);
      ctx.fillText(' 仪式填补了对未知运气的恐惧。」', 152, 630);
      ctx.restore();
    }

    ctx.restore();
  }

  // Phase 3C (84.4 - 90.0s): Qafzeh Cave Red Ochre Symbolic Burial (95,000 BP)
  const pOchre = smoothstep(84.2, 85.0, sec) * (1 - smoothstep(89.3, 90.1, sec));
  if (pOchre > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pOchre;

    // Left: Stone Ring + Red Ochre Hand/Pigment Core (completely separate from right text!)
    const ringX = 435;
    const ringY = 415;

    const aura = ctx.createRadialGradient(ringX, ringY, 18, ringX, ringY, 240);
    aura.addColorStop(0, 'rgba(217, 83, 56, 0.45)');
    aura.addColorStop(0.55, 'rgba(181, 58, 47, 0.14)');
    aura.addColorStop(1, 'rgba(5, 5, 16, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(ringX, ringY, 240, 0, Math.PI * 2);
    ctx.fill();

    const expand = easeOutCubic(smoothstep(84.6, 86.4, sec));
    ctx.beginPath();
    ctx.arc(ringX, ringY, 160 * expand, 0, Math.PI * 2);
    ctx.strokeStyle = RITUAL_COLORS.ochre;
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Inner stone ring & stylized ochre palm core
    ctx.beginPath();
    ctx.arc(ringX, ringY, 48 * expand, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(217, 83, 56, 0.25)';
    ctx.fill();
    ctx.strokeStyle = RITUAL_COLORS.goldBright;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + sec * 0.15;
      const r = (118 + Math.sin(i * 3.1) * 14) * expand;
      ctx.beginPath();
      ctx.arc(ringX + Math.cos(a) * r, ringY + Math.sin(a) * r, 5, 0, Math.PI * 2);
      ctx.fillStyle = RITUAL_COLORS.ochre;
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.font = '700 23px "JetBrains Mono", "PingFang SC", monospace';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('OCHRE PIGMENT · 红赭石', ringX, ringY + 206);

    // Right: Crisp Archaeological Evidence Card
    drawPanelFrame(ctx, 710, 215, 1100, 410, 'rgba(217, 83, 56, 0.45)');
    ctx.textAlign = 'left';
    ctx.font = '700 30px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = RITUAL_COLORS.goldBright;
    ctx.fillText('QAFZEH CAVE · ~95,000 YEARS AGO', 762, 286);

    ctx.font = '700 38px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.textMain;
    ctx.fillText('红赭石葬礼 · 血液与生命延续的第一枚象征', 762, 360);

    ctx.font = '600 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText('以色列卡夫泽洞穴：早于农业与文字的人类最早集体葬仪实证', 762, 434);

    ctx.font = '700 23px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = RITUAL_COLORS.ochre;
    ctx.fillText('→ 远古智人跨洞穴采集研磨红色氧化铁，将生死边界仪式化', 762, 506);

    ctx.restore();
  }
}

// ============================================================================
// ACT 4: 过渡三幕剧 (90 - 122s)
//   90.0 - 102.2s: 1909 Arnold van Gennep Archival Card + Stamp「过渡三阶」
//   102.2 - 122.0s: 3-Gate State Machine running Puberty / Wedding / Graduation in lockstep
// ============================================================================
export function drawAct4RitesOfPassage(
  ctx: CanvasRenderingContext2D,
  sec: number,
  env: number
): void {
  if (env <= 0.01) return;

  // Phase 4A: Antique Card on Left -> slides out by 102.5s as 3-Gate State Machine takes full stage
  const cardOut = 1 - smoothstep(101.2, 102.6, sec);
  const paperEnter = smoothstep(90.4, 91.6, sec);
  const stampHit = smoothstep(97.5, 98.9, sec);

  if (cardOut > 0.01 && paperEnter > 0.01) {
    drawArchivalPaperCard(ctx, {
      cx: 485,
      cy: 430,
      width: 710,
      height: 530,
      enterProgress: paperEnter,
      stampProgress: stampHit,
      header: '1909 · PARIS · ÉTHNOLOGIE',
      titleLatinOrEn: 'Les rites de passage',
      authorLine: 'Arnold van Gennep (1873–1957)',
      quoteLines: [
        '跨越五大洲的生育、成年、婚配与葬礼，',
        '无论服饰器物相差多远，底层只有三幕：',
        '① 分离（Séparation）  ② 阈限（Marge）',
        '③ 聚合（Agrégation）—— 身份重塑状态机。',
      ],
      sealText: '过渡三阶',
      footnote: 'Ref: A. van Gennep, Émile Nourry, Paris (1909)',
      alpha: env * cardOut,
    });
  }

  // Right preview (91.5 - 102s) morphs seamlessly into Full-Screen 3-Gate Chamber (102 - 122s)
  const gateExpand = easeInOutCubic(smoothstep(101.2, 103.0, sec));
  const stageLeft = lerp(885, 110, gateExpand);
  const stageW = lerp(925, 1700, gateExpand);
  const stageTop = 148;
  const stageH = 555;

  const pGates = smoothstep(91.2, 92.6, sec);
  if (pGates > 0.01) {
    ctx.save();
    ctx.globalAlpha = env * pGates;

    drawPanelFrame(ctx, stageLeft, stageTop, stageW, stageH, 'rgba(229, 184, 91, 0.32)');

    // Three Stage Columns inside stage
    const colW = stageW / 3;
    const stages = [
      {
        idx: 1,
        shortTitle: '① 分离',
        title: '① 分离 · SEPARATION',
        desc: '切断旧头衔与日常关系',
        color: RITUAL_COLORS.cyan,
        activeStart: 102.2,
      },
      {
        idx: 2,
        shortTitle: '② 阈限',
        title: '② 阈限 · LIMINALITY',
        desc: '脱去等级 · 「交融态」(Turner 1969)',
        color: RITUAL_COLORS.goldBright,
        activeStart: 105.8,
      },
      {
        idx: 3,
        shortTitle: '③ 聚合',
        title: '③ 聚合 · INCORPORATION',
        desc: '佩新徽记 · 重返社群体系',
        color: RITUAL_COLORS.emerald,
        activeStart: 113.2,
      },
    ];

    stages.forEach((st, idx) => {
      const cx = stageLeft + colW * (idx + 0.5);
      const isLit = sec >= st.activeStart;
      const boxAlpha = isLit ? 0.22 : 0.06;

      // Architectural portal silhouette
      const portalW = colW * 0.88;
      ctx.beginPath();
      ctx.roundRect(cx - portalW / 2, stageTop + 30, portalW, stageH - 60, 12);
      ctx.fillStyle =
        idx === 0
          ? `rgba(56, 189, 248, ${boxAlpha})`
          : idx === 1
            ? `rgba(229, 184, 91, ${boxAlpha})`
            : `rgba(52, 211, 153, ${boxAlpha})`;
      ctx.fill();
      ctx.strokeStyle = st.color;
      ctx.lineWidth = isLit ? 2.4 : 1.2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '700 27px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillStyle = isLit ? st.color : '#CBD5E1';
      ctx.fillText(gateExpand > 0.45 ? st.title : st.shortTitle, cx, stageTop + 72);

      if (gateExpand <= 0.45) {
        ctx.font = '700 18px "JetBrains Mono", Consolas, monospace';
        ctx.fillStyle = '#CBD5E1';
        ctx.fillText(st.title.split('· ')[1], cx, stageTop + 110);
      } else {
        ctx.font = '600 21px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = '#CBD5E1';
        ctx.fillText(st.desc, cx, stageTop + 108);
      }
    });

    // Three synchronized parallel life-event tracks traversing the 3 gates!
    if (gateExpand > 0.25) {
      const tracks = [
        {
          y: 345,
          label: '古代部落成年礼',
          steps: ['离家隔离', '荒野绝食试炼', '纹面成为成人'],
        },
        {
          y: 470,
          label: '各地婚礼仪式',
          steps: ['辞别原生家庭', '跨门槛 / 红盖头悬置', '结发成为新家族'],
        },
        {
          y: 595,
          label: '现代毕业大典',
          steps: ['脱下日常身份', '穿同款黑袍排队等名', '院长拨穗获得新身份'],
        },
      ];

      // Progress across track:
      // 102.2->105.6 enters Gate 1
      // 105.8->113.0 pauses/dwells in Gate 2
      // 113.2->118.5 exits into Gate 3
      const orbNorm =
        sec < 102.0
          ? 0.05
          : sec < 105.8
            ? lerp(0.08, 0.25, easeOutCubic((sec - 102.0) / 3.8))
            : sec < 113.0
              ? lerp(0.25, 0.54, easeInOutCubic((sec - 105.8) / 7.2))
              : sec < 118.2
                ? lerp(0.54, 0.86, easeOutCubic((sec - 113.0) / 5.2))
                : 0.86;

      tracks.forEach((tr) => {
        ctx.save();
        ctx.globalAlpha = env * gateExpand;

        const railLeft = stageLeft + 84;
        const railRight = stageLeft + stageW - 84;
        const orbX = lerp(railLeft, railRight, orbNorm);

        // Track guideline
        ctx.beginPath();
        ctx.moveTo(railLeft, tr.y);
        ctx.lineTo(railRight, tr.y);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Track row header
        ctx.textAlign = 'left';
        ctx.font = '700 24px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = RITUAL_COLORS.textMain;
        ctx.fillText(tr.label, railLeft, tr.y - 26);

        // Node labels in each of the 3 gates
        tr.steps.forEach((txt, sIdx) => {
          const sx = stageLeft + colW * (sIdx + 0.5);
          ctx.textAlign = 'center';
          ctx.font = '600 22px "PingFang SC", "Microsoft YaHei", sans-serif';
          ctx.fillStyle = '#CBD5E1';
          ctx.fillText(txt, sx, tr.y + 34);
        });

        // Glowing traveler orb transforming color & crown ring as it reaches Gate 3!
        const inLiminal = sec >= 105.8 && sec < 113.0;
        const reborn = sec >= 113.2;
        const orbColor = reborn
          ? RITUAL_COLORS.emerald
          : inLiminal
            ? RITUAL_COLORS.goldBright
            : RITUAL_COLORS.cyan;

        ctx.beginPath();
        ctx.arc(orbX, tr.y, 13, 0, Math.PI * 2);
        ctx.fillStyle = orbColor;
        ctx.shadowColor = orbColor;
        ctx.shadowBlur = 18;
        ctx.fill();
        ctx.shadowBlur = 0;

        if (reborn) {
          ctx.beginPath();
          ctx.arc(orbX, tr.y, 21, 0, Math.PI * 2);
          ctx.strokeStyle = RITUAL_COLORS.goldBright;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.restore();
      });
    }

    ctx.restore();
  }
}
