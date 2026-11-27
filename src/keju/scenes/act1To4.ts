import {
  clamp01,
  dampedWave,
  drawBrushRevealText,
  drawInkArrow,
  drawKejuBadge,
  drawMagnifierLoupe,
  drawMuseumPlate,
  drawPalaceCard,
  drawScrollQuoteCard,
  drawShockwaveRing,
  drawSlamStamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  KejuImageMap,
  lerp,
  seededRandom,
  smoothstep,
} from '../canvasHelpers';
import { KEJU_COLORS, KEJU_WIDTH } from '../constants';

/**
 * ACT 1 (0 - 26s):
 * - 0..12.0s: Centered Kinetic Funnel! Drops tiers ① -> ② -> ③ -> ④ progressively with live counting & bouncing particles.
 * - 12.0..18.0s: Funnel glides cleanly left as 1598 Ming Zhuangyuan Scroll sweeps in right + Magnifier Loupe swoops onto "第一甲第一名".
 * - 18.0..26.0s: Horizontal Imperial Silk Title Scroll unrolls with shimmering Serif title & staggered pills.
 */
export function drawAct1FunnelAndTitle(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images: KejuImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const titleBlend = smoothstep(17.7, 18.5, sec);

  // Beat 1A (0 - 18.2s)
  if (1 - titleBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - titleBlend);

    // Phase slide-over: 0..11.8s funnel is centered at x=960; 11.8..13.0s funnel docks cleanly left to x=535!
    const dockProg = easeInOutCubic(smoothstep(11.8, 13.0, sec));
    const funnelCenterX = lerp(960, 535, dockProg);
    const scrollAppear = smoothstep(12.2, 13.3, sec);

    // Top Headline transitions calmly with narration
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      sec < 6.2
        ? '公元 605 — 1905：一场持续一千三百年的超级选拔！'
        : sec < 12.2
          ? '数千万读书人挤上独木桥，最终仅约 650 人摘下文状元！'
          : '跨越千年亲眼一见：明万历二十六年（1598）赵秉忠状元卷真迹！',
      KEJU_WIDTH * 0.5,
      148
    );

    // Funnel Card (centered wide initially, then smoothly docks to left stage)
    const cardW = lerp(940, 790, dockProg);
    const cardX = funnelCenterX - cardW * 0.5;
    drawPalaceCard(
      ctx,
      cardX,
      196,
      cardW,
      484,
      'rgba(252, 211, 77, 0.52)',
      'rgba(10, 15, 34, 0.92)',
      20
    );

    // Dynamic rolling counters at top of funnel!
    const jinshiCount = Math.round(
      lerp(0, 100000, easeOutCubic(smoothstep(6.2, 8.6, sec)))
    );
    const zhuangCount = Math.round(
      lerp(0, 650, easeOutCubic(smoothstep(8.2, 10.6, sec)))
    );

    drawKejuBadge(
      ctx,
      funnelCenterX,
      240,
      sec < 6.2
        ? '1300 年科举沙漏（数千万人入场 → 百里挑一）'
        : `进士约 ${jinshiCount.toLocaleString()} 人  ·  文状元仅约 ${zhuangCount} 人！`,
      '#0F172A',
      KEJU_COLORS.imperialGold,
      '#FFFFFF',
      23
    );

    // Four Progressive Funnel Tiers dropping strictly ON CUE!
    const tiers = [
      {
        start: 0.3,
        y: 286,
        w: lerp(780, 690, dockProg),
        title: '① 全国应试童生 · 数千万人挤同一座桥',
        sub: '从八岁孩童到八十白发，九成一生止步于此',
        col: '#38BDF8',
        bg: 'rgba(56, 189, 248, 0.16)',
      },
      {
        start: 3.4,
        y: 378,
        w: lerp(640, 580, dockProg),
        title: '② 秀才与举人 · 地方层层筛选',
        sub: '千人竞争数十秀才，再百里挑一中举人',
        col: '#34D399',
        bg: 'rgba(52, 211, 153, 0.16)',
      },
      {
        start: 6.3,
        y: 470,
        w: lerp(510, 480, dockProg),
        title: `③ 进士 · 1300 年合计约 ${jinshiCount.toLocaleString()} 人`,
        sub: '踏进紫禁城殿试，「天子门生」荣归故里',
        col: '#FBBF24',
        bg: 'rgba(251, 191, 36, 0.18)',
      },
      {
        start: 8.6,
        y: 562,
        w: lerp(400, 380, dockProg),
        title: `④ 文状元 · 仅约 ${zhuangCount} 位！（0.002%）`,
        sub: '平均两年才出一位，真正万里挑一！',
        col: '#F43F5E',
        bg: 'rgba(244, 63, 94, 0.25)',
      },
    ];

    // Animated falling particle stream filtering down through unlocked tiers
    const rand = seededRandom(159801);
    for (let p = 0; p < 52; p++) {
      const speed = 0.32 + rand() * 0.28;
      const phase = (sec * speed + rand()) % 1;
      const py = lerp(278, 636, phase);
      const wide = lerp(340, 46, easeInOutCubic(phase));
      const xOffset = (rand() - 0.5) * 2 * wide;
      // 90% particles visibly deflect outward mid-funnel as sparks!
      const isWinner = p % 12 === 0;
      const deflect = !isWinner && phase > 0.38 ? (xOffset >= 0 ? 1 : -1) * (phase - 0.38) * 190 : 0;
      const px = funnelCenterX + xOffset + deflect;
      const pAlpha =
        !isWinner && phase > 0.65
          ? clamp01(1 - (phase - 0.65) * 3)
          : 0.72;

      ctx.save();
      ctx.globalAlpha = alpha * (1 - titleBlend) * pAlpha * (1 - dockProg * 0.25);
      ctx.fillStyle = isWinner
        ? '#FCD34D'
        : phase > 0.5
          ? '#FDA4AF'
          : '#38BDF8';
      ctx.beginPath();
      ctx.arc(px, py, isWinner ? 4.4 : 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = 0; i < tiers.length; i++) {
      const t = tiers[i];
      const dt = sec - t.start;
      if (dt < 0) continue;
      const pop = easeOutBack(clamp01(dt / 0.55), 1.15);
      const slideY = lerp(22, 0, easeOutCubic(clamp01(dt / 0.45)));
      const tw = t.w * clamp01(pop);
      // Softly dim non-active early tiers once later focus moves to the 1598 scroll
      const focusFade = lerp(1.0, i === 3 ? 0.92 : 0.62, dockProg);

      ctx.save();
      ctx.globalAlpha = alpha * (1 - titleBlend) * clamp01(dt / 0.35) * focusFade;
      ctx.fillStyle = t.bg;
      ctx.strokeStyle = t.col;
      ctx.lineWidth = i === 3 ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(funnelCenterX - tw / 2, t.y + slideY, tw, 72, 14);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = '800 23px "Noto Sans SC", sans-serif';
      ctx.fillStyle = t.col;
      ctx.fillText(t.title, funnelCenterX, t.y + 25 + slideY);

      ctx.font = '600 19px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textMain;
      ctx.fillText(t.sub, funnelCenterX, t.y + 53 + slideY);
      ctx.restore();

      if (i === 3) {
        drawShockwaveRing(ctx, funnelCenterX, t.y + 36, dt - 0.1, 140, '#F43F5E', 0.7);
      }
    }

    // RIGHT STAGE (Appears cleanly at 12.2s as the 1598 Scroll sweeps in!)
    if (scrollAppear > 0.01) {
      const sxOffset = lerp(120, 0, easeOutCubic(scrollAppear));
      ctx.save();
      ctx.globalAlpha = alpha * (1 - titleBlend) * scrollAppear;

      const kenZoom = 1.02 + clamp01((sec - 12.2) / 5.5) * 0.08;
      drawMuseumPlate(ctx, images.zhuangyuanScroll, {
        x: 965 + sxOffset,
        y: 196,
        w: 815,
        h: 484,
        caption: '真迹：明万历二十六年（1598）赵秉忠殿试状元卷 · 全卷 2460 字无一涂改',
        tag: '国家一级文物真迹',
        zoom: kenZoom,
        panX: 0.1,
        panY: -0.05,
      });

      // Swooping Brass Magnifier Loupe lands on "第一甲第一名" with spring overshoot!
      const loupeDt = sec - 13.0;
      if (loupeDt > 0) {
        const fly = easeOutBack(clamp01(loupeDt / 0.75), 1.1);
        const curLX = lerp(1880, 1585, fly);
        const curLY = lerp(180, 365, fly);
        drawShockwaveRing(ctx, 1585, 365, loupeDt - 0.65, 135, KEJU_COLORS.imperialGold, 0.75);
        drawMagnifierLoupe(ctx, images.zhuangyuanScroll, {
          lensX: curLX + Math.sin(sec * 1.4) * 5,
          lensY: curLY + Math.cos(sec * 1.2) * 4,
          radius: 102 * clamp01(loupeDt / 0.35),
          srcNormX: 0.81,
          srcNormY: 0.27,
          srcRadiusNorm: 0.13,
          label: '万历御笔：「第一甲第一名」',
          borderColor: KEJU_COLORS.imperialGold,
        });
      }

      ctx.restore();
    }

    ctx.restore();
  }

  // Beat 1B (18.0 - 26.0s): Unrolling Imperial Silk Roll Title Card with Shimmer Brush Text
  if (titleBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * titleBlend;
    const localT = sec - 18.0;
    const unroll = easeOutCubic(clamp01(localT / 0.9));
    const curW = lerp(160, 1480, unroll);

    ctx.translate(KEJU_WIDTH * 0.5, 465);

    drawPalaceCard(
      ctx,
      -curW * 0.5,
      -260,
      curW,
      510,
      KEJU_COLORS.imperialGold,
      'rgba(12, 16, 34, 0.95)',
      26
    );

    if (unroll > 0.55) {
      const textFade = smoothstep(0.45, 0.9, localT);
      ctx.save();
      ctx.globalAlpha *= textFade;

      ctx.strokeStyle = 'rgba(252, 211, 77, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-520 * textFade, -172);
      ctx.lineTo(-270, -172);
      ctx.moveTo(270, -172);
      ctx.lineTo(520 * textFade, -172);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 25px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.imperialGold;
      ctx.fillText('VIBE 知 识 大 赏 · 制 度 史 诗', 0, -172);

      // Brush-write main serif title
      const titleProg = clamp01((localT - 0.45) / 1.4);
      ctx.shadowColor = 'rgba(252, 211, 77, 0.38)';
      ctx.shadowBlur = 30;
      drawBrushRevealText(
        ctx,
        '《 千 年 独 木 桥 ： 中 国 科 举 》',
        0,
        -58,
        titleProg,
        {
          font: '900 68px "Noto Serif SC", "Songti SC", serif',
          fillStyle: KEJU_COLORS.imperialGold,
          glowTipColor: 'rgba(252, 211, 77, 0.75)',
        }
      );
      ctx.shadowBlur = 0;

      const subProg = smoothstep(1.3, 2.2, localT);
      ctx.globalAlpha = alpha * titleBlend * subProg;
      ctx.font = '700 31px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textMain;
      ctx.fillText(
        '寒门破壁 × 锁院糊名誊录 × 四级天梯 × 号舍炼狱 × 八股与作弊博弈',
        0,
        36
      );

      ctx.font = 'italic 24px "Georgia", serif';
      ctx.fillStyle = KEJU_COLORS.textSub;
      ctx.fillText(
        'The Chinese Imperial Examination System  ·  605 CE – 1905 CE (1,300 Years)',
        0,
        94
      );

      // Three staggered badges
      const pills = [
        { x: -410, t: 1.9, text: '8 幅馆藏古画与文物真迹', col: KEJU_COLORS.jade },
        { x: 0, t: 2.3, text: '1.3㎡ 号舍剖面 + 机制动画剧场', col: KEJU_COLORS.imperialGold },
        { x: 410, t: 2.7, text: '《晋书》《唐摭言》《聊斋》原声', col: KEJU_COLORS.cyanBright },
      ];
      for (const p of pills) {
        const pt = clamp01((localT - p.t) / 0.45);
        if (pt <= 0) continue;
        ctx.save();
        ctx.globalAlpha = alpha * titleBlend * pt;
        ctx.translate(0, lerp(16, 0, easeOutCubic(pt)));
        drawKejuBadge(ctx, p.x, 176, p.text, '#0F172A', p.col, '#FFFFFF', 21, 22, 10);
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}

/**
 * ACT 2 (26 - 70s):
 * - 26..48s: Aristocrat VIP Lane -> Commoner Orbs LITERALLY SLAM & BOUNCE against rising Red Brick Wall
 *            -> 《晋书》 scroll writes -> 605 Golden Hammer SHATTERS Brick Wall into spinning shards!
 * - 48..70s: Tang Duanmen double doors swing wide open -> scholar orbs orbit into tightening bow-range arcs ->
 *            《唐摭言》 quote + Meng Jiao flower blossom storm!
 */
export function drawAct2OriginsAndTang(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const tangSwitch = smoothstep(47.6, 48.8, sec);

  // Beat 2A (26 - 48s)
  if (1 - tangSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - tangSwitch);

    const hammerTime = 45.6;
    const hitTime = 46.2;
    const shattered = sec >= hitTime;

    // 1. Focus logic: 26..39s left class drama is spotlight; 39.4..45.5s 《晋书》 scroll takes focus; 45.6..48s shatter!
    const leftDock = easeInOutCubic(smoothstep(38.8, 39.8, sec));
    const trackX = lerp(490, 140, leftDock);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      shattered
        ? '公元 605 年隋炀帝始设进士科：一锤砸碎三百年血统铁墙！'
        : sec >= 32.7
          ? '魏晋「九品中正制」：寒门书生再有才，也撞不穿这堵血统墙！'
          : '科举诞生前怎么当官？答案就三个字：靠投胎！',
      KEJU_WIDTH * 0.5,
      148
    );

    // LEFT / HERO TRACK STAGE
    drawPalaceCard(
      ctx,
      trackX,
      196,
      810,
      484,
      shattered ? 'rgba(52, 211, 153, 0.65)' : 'rgba(225, 29, 72, 0.55)',
      'rgba(10, 15, 34, 0.93)',
      20
    );

    drawKejuBadge(
      ctx,
      trackX + 405,
      242,
      shattered
        ? '587 废九品中正 → 605 设进士科 · 凭真才实学破壁！'
        : '魏晋南北朝 · 上层投胎直通 vs 底层铁壁阻断',
      '#FFFFFF',
      shattered ? '#059669' : KEJU_COLORS.vermilion,
      '#FCD34D',
      23
    );

    // UPPER VIP TRACK (26.2s+)
    const upperAppear = smoothstep(26.2, 27.0, sec);
    const upperDim = shattered ? 0.5 : sec >= 32.8 && sec < 45.0 ? 0.45 : 1.0;
    ctx.save();
    ctx.globalAlpha = alpha * (1 - tangSwitch) * upperAppear * upperDim;
    drawPalaceCard(
      ctx,
      trackX + 38,
      286,
      734,
      146,
      'rgba(252, 211, 77, 0.55)',
      'rgba(30, 24, 18, 0.88)',
      16
    );
    ctx.textAlign = 'left';
    ctx.font = '800 24px "Noto Sans SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.imperialGold;
    ctx.fillText('上层 VIP 通道：王谢世家大族子弟', trackX + 66, 322);
    ctx.font = '600 21px "Noto Sans SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText('族中叔伯就是评审官 → 成年直接评「上品」', trackX + 66, 360);

    // Flowing gilded VIP orbs cruising smoothly left -> right
    ctx.strokeStyle = KEJU_COLORS.imperialGold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(trackX + 66, 404);
    ctx.lineTo(trackX + 620, 404);
    ctx.stroke();

    for (let k = 0; k < 3; k++) {
      const phase = ((sec - 26) * 0.35 + k * 0.33) % 1;
      const vx = lerp(trackX + 76, trackX + 590, phase);
      ctx.fillStyle = KEJU_COLORS.imperialGold;
      ctx.beginPath();
      ctx.arc(vx, 404, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    drawKejuBadge(
      ctx,
      trackX + 668,
      404,
      '直通尚书高官',
      '#0F172A',
      KEJU_COLORS.imperialGold,
      '#FFF',
      19,
      14,
      6
    );
    ctx.restore();

    // LOWER COMMONER TRACK (32.7s+ -> hits Brick Wall -> Shattered at 46.2s!)
    const lowerAppear = smoothstep(32.5, 33.4, sec);
    if (lowerAppear > 0.01) {
      ctx.save();
      ctx.globalAlpha = alpha * (1 - tangSwitch) * lowerAppear;
      drawPalaceCard(
        ctx,
        trackX + 38,
        456,
        734,
        196,
        shattered ? KEJU_COLORS.jade : 'rgba(244, 63, 94, 0.58)',
        'rgba(16, 22, 42, 0.94)',
        16
      );

      ctx.textAlign = 'left';
      ctx.font = '800 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = shattered ? KEJU_COLORS.jade : '#FDA4AF';
      ctx.fillText(
        shattered
          ? '605 年破壁革命：允许寒门自由报名考进士！'
          : '寒门才子赛道：满腹经纶却被血统死死锁住！',
        trackX + 66,
        494
      );

      const wallX = trackX + 495;
      const laneY = 588;

      if (!shattered) {
        // Rising Red Brick Wall
        const wallH = lerp(0, 114, easeOutCubic(smoothstep(33.2, 34.2, sec)));
        const wallShake =
          sec > hammerTime && sec < hitTime ? Math.sin(sec * 85) * 6 : 0;

        // Track before wall
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(trackX + 68, laneY);
        ctx.lineTo(wallX - 18, laneY);
        ctx.stroke();

        // Cyan scholar orbs SLAMMING against wall & bouncing back!
        for (let b = 0; b < 4; b++) {
          const cyc = ((sec - 33) * 0.62 + b * 0.25) % 1;
          // 0..0.55 rush forward, 0.55..1 bounce backward!
          const bx =
            cyc < 0.55
              ? lerp(trackX + 76, wallX - 24, easeInOutCubic(cyc / 0.55))
              : lerp(wallX - 24, trackX + 180, easeOutCubic((cyc - 0.55) / 0.45));
          const bAlpha = cyc < 0.8 ? 1 : 1 - (cyc - 0.8) / 0.2;
          ctx.save();
          ctx.globalAlpha *= bAlpha;
          ctx.fillStyle = cyc < 0.55 ? KEJU_COLORS.cyanBright : '#F43F5E';
          ctx.beginPath();
          ctx.arc(bx, laneY + Math.sin(b * 1.9) * 14, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Solid Brick Wall with Lock
        ctx.fillStyle = '#9F1239';
        ctx.strokeStyle = '#FDA4AF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(wallX - 16 + wallShake, laneY - wallH * 0.55, 32, wallH, 6);
        ctx.fill();
        ctx.stroke();

        // Brick courses lines
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1.5;
        for (let wy = laneY - wallH * 0.45; wy < laneY + wallH * 0.4; wy += 24) {
          ctx.beginPath();
          ctx.moveTo(wallX - 14 + wallShake, wy);
          ctx.lineTo(wallX + 14 + wallShake, wy);
          ctx.stroke();
        }

        drawKejuBadge(
          ctx,
          trackX + 640,
          laneY,
          '锁死下品 · 永远淘汰',
          '#FFFFFF',
          '#881337',
          '#FDA4AF',
          19,
          14,
          6
        );

        // Descending Golden Hammer Seal (45.2 .. 46.2s)
        if (sec >= hammerTime - 0.3) {
          const dropT = clamp01((sec - (hammerTime - 0.3)) / 0.9);
          const hy = lerp(310, laneY - 36, easeInOutCubic(dropT));
          drawKejuBadge(
            ctx,
            wallX,
            hy,
            '605 进士科铁锤',
            '#0F172A',
            KEJU_COLORS.imperialGold,
            '#FFFFFF',
            20,
            18,
            8
          );
        }
      } else {
        // SHATTER EXPLOSION + JADE FLOOD!
        const dt = sec - hitTime;
        drawShockwaveRing(ctx, wallX, laneY, dt, 240, KEJU_COLORS.imperialGold, 0.8);

        // 16 spinning flying brick shards!
        if (dt < 2.2) {
          const sRand = seededRandom(605);
          for (let sh = 0; sh < 16; sh++) {
            const ang = (sRand() - 0.5) * Math.PI * 1.4;
            const spd = 120 + sRand() * 260;
            const sx = wallX + Math.cos(ang) * spd * dt;
            const sy = laneY + Math.sin(ang) * spd * dt + 140 * dt * dt;
            ctx.save();
            ctx.globalAlpha *= clamp01(1 - dt / 1.8);
            ctx.translate(sx, sy);
            ctx.rotate(dt * (4 + sRand() * 8));
            ctx.fillStyle = sh % 2 === 0 ? '#E11D48' : '#9F1239';
            ctx.fillRect(-10, -7, 20, 14);
            ctx.restore();
          }
        }

        // Open Luminous Jade Highway streaming right!
        ctx.strokeStyle = KEJU_COLORS.jade;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(trackX + 68, laneY);
        ctx.lineTo(trackX + 736, laneY);
        ctx.stroke();

        for (let f = 0; f < 8; f++) {
          const fp = (dt * 0.95 + f * 0.125) % 1;
          const fx = lerp(trackX + 74, trackX + 720, fp);
          ctx.fillStyle = f % 2 === 0 ? KEJU_COLORS.jade : KEJU_COLORS.imperialGold;
          ctx.beginPath();
          ctx.arc(fx, laneY + Math.sin(f + dt * 5) * 10, 8, 0, Math.PI * 2);
          ctx.fill();
        }

        drawKejuBadge(
          ctx,
          trackX + 540,
          532,
          '凭考卷取士 · 天下寒门奔涌入仕！',
          '#0F172A',
          KEJU_COLORS.jade,
          '#FFFFFF',
          21,
          20,
          8
        );
      }

      ctx.restore();
    }

    // RIGHT STAGE: 《晋书》 Scroll Unrolls at 39.2s + 3 Historical Steps Staggered!
    if (sec >= 39.0) {
      drawScrollQuoteCard(
        ctx,
        985,
        196,
        795,
        244,
        '西晋 · 刘毅《晋书·刘毅传》',
        '「上品无寒门，下品无势族。」',
        '高官里没一个穷人家孩子，底层里没一个豪门子弟！',
        '门阀铁幕',
        { sec, appearAt: 39.2 }
      );

      const boxFade = smoothstep(41.2, 42.2, sec);
      if (boxFade > 0.01) {
        ctx.save();
        ctx.globalAlpha = alpha * (1 - tangSwitch) * boxFade;
        drawPalaceCard(
          ctx,
          985,
          462,
          795,
          218,
          'rgba(56, 189, 248, 0.45)',
          'rgba(12, 18, 38, 0.92)',
          18
        );
        const steps = [
          { t: 41.5, tag: '汉代察举制', desc: '本意「举孝廉」，后期沦为世族私相推荐', col: KEJU_COLORS.textSub },
          { t: 42.8, tag: '魏晋九品中正', desc: '按家世定品级，彻底锁死寒门晋升通道', col: KEJU_COLORS.orangeBright },
          { t: 45.6, tag: '隋朝开创科举', desc: '587 废九品 → 605 隋炀帝设进士科取士', col: KEJU_COLORS.jade },
        ];
        for (let i = 0; i < steps.length; i++) {
          const sp = smoothstep(steps[i].t, steps[i].t + 0.6, sec);
          if (sp <= 0) continue;
          const sy = 502 + i * 58;
          ctx.save();
          ctx.globalAlpha *= sp;
          drawKejuBadge(ctx, 1105, sy, steps[i].tag, '#0F172A', steps[i].col, '#FFF', 20, 16, 6);
          ctx.textAlign = 'left';
          ctx.font = '600 21px "Noto Sans SC", sans-serif';
          ctx.fillStyle = KEJU_COLORS.textMain;
          ctx.fillText(steps[i].desc, 1215, sy + 1);
          ctx.restore();
        }
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // Beat 2B (48 - 70s): Tang Duanmen Gate Opens -> Scholar Orbs Caught in Bow-Range -> Taizong & Meng Jiao
  if (tangSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * tangSwitch;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      sec >= 65.0
        ? '46 岁孟郊金榜题名：半生寒窗苦熬，一朝看尽长安花！'
        : '唐太宗端门大笑：天下最聪明的野心家，全进了我大唐口袋！',
      KEJU_WIDTH * 0.5,
      148
    );

    // Gate initially centered during 48..59s, docks smoothly left at 59..60s as Quotes appear!
    const dockTang = easeInOutCubic(smoothstep(58.8, 59.8, sec));
    const cardX = lerp(555, 140, dockTang);

    drawPalaceCard(
      ctx,
      cardX,
      196,
      810,
      484,
      'rgba(252, 211, 77, 0.55)',
      'rgba(12, 16, 34, 0.94)',
      20
    );

    const gx = cardX + 405;
    // Duanmen Gate Roof
    ctx.fillStyle = '#7F1D1D';
    ctx.strokeStyle = KEJU_COLORS.imperialGold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(gx - 290, 268, 580, 92, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#B45309';
    ctx.beginPath();
    ctx.moveTo(gx - 340, 272);
    ctx.quadraticCurveTo(gx - 240, 224, gx, 222);
    ctx.quadraticCurveTo(gx + 240, 224, gx + 340, 272);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawKejuBadge(
      ctx,
      gx,
      258,
      '长安端门 · 唐太宗检阅新科进士鱼贯而出',
      '#FCD34D',
      '#1E1B18',
      '#FCD34D',
      21,
      20,
      7
    );

    // Opening Palace Gate Doors! (Slide sideways cleanly from 49.0..50.6s)
    const doorOpen = easeInOutCubic(smoothstep(48.8, 50.6, sec));
    ctx.save();
    ctx.beginPath();
    ctx.arc(gx, 360, 56, Math.PI, 0, false);
    ctx.clip();
    ctx.fillStyle = '#090D1C';
    ctx.fillRect(gx - 60, 300, 120, 62);
    // Double doors parting left & right
    const leafOffset = doorOpen * 48;
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(gx - 56 - leafOffset, 304, 56, 56);
    ctx.fillRect(gx + leafOffset, 304, 56, 56);
    ctx.restore();

    ctx.strokeStyle = KEJU_COLORS.imperialGold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(gx, 360, 56, Math.PI, 0, false);
    ctx.stroke();

    // Expanding Bow-Range Ellipses pulsing gently
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const r = 68 + rIdx * 50;
      const pulseR = r * (1 + 0.02 * Math.sin(sec * 2.2 - rIdx));
      ctx.strokeStyle = `rgba(252, 211, 77, ${0.18 + (2 - rIdx) * 0.1})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.ellipse(gx, 488, pulseR * 1.45, pulseR * 0.58, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Scholar Badges emerge one-by-one from doorway onto orbital bow-rings!
    const scholarLabels = ['寒门才子', '江南书生', '山东豪杰', '关中策士', '白衣诗客', '边塞英才'];
    for (let i = 0; i < scholarLabels.length; i++) {
      const emergeT = clamp01((sec - (50.2 + i * 1.25)) / 0.85);
      if (emergeT <= 0.01) continue;
      const ang = (i / scholarLabels.length) * Math.PI * 2 + (sec - 50) * 0.35;
      const tx = gx + Math.cos(ang) * 205;
      const ty = 488 + Math.sin(ang) * 76;
      const curX = lerp(gx, tx, easeOutCubic(emergeT));
      const curY = lerp(356, ty, easeOutCubic(emergeT));
      ctx.save();
      ctx.globalAlpha *= emergeT;
      drawKejuBadge(
        ctx,
        curX,
        curY,
        scholarLabels[i],
        '#0F172A',
        i % 2 === 0 ? KEJU_COLORS.jade : KEJU_COLORS.cyanBright,
        '#FFFFFF',
        20,
        16,
        6
      );
      ctx.restore();
    }

    drawKejuBadge(
      ctx,
      gx,
      488,
      '帝王彀中（向心吸引力）',
      '#FFFFFF',
      KEJU_COLORS.vermilion,
      '#FCD34D',
      22,
      20,
      8
    );

    const wuPill = smoothstep(55.0, 56.2, sec);
    if (wuPill > 0.01) {
      ctx.save();
      ctx.globalAlpha *= wuPill;
      drawKejuBadge(
        ctx,
        gx,
        634,
        '690 武则天升级：首创「殿试」+ 开设「武举」',
        '#0F172A',
        KEJU_COLORS.imperialGold,
        '#FFFFFF',
        21,
        20,
        8
      );
      ctx.restore();
    }

    // RIGHT STAGE Quotes appear ON CUE!
    if (sec >= 59.5) {
      drawScrollQuoteCard(
        ctx,
        985,
        196,
        795,
        232,
        '五代 · 王定保《唐摭言》',
        '「天下英雄入吾彀中矣！」',
        '把全天下聪明人都吸引来考功名，谁还有空造反？',
        '帝王心术',
        { sec, appearAt: 59.6 }
      );
    }

    if (sec >= 65.0) {
      const mProg = smoothstep(65.0, 65.8, sec);
      ctx.save();
      ctx.globalAlpha = alpha * tangSwitch * mProg;
      drawPalaceCard(
        ctx,
        985,
        448,
        795,
        232,
        'rgba(244, 63, 94, 0.65)',
        'rgba(24, 14, 28, 0.94)',
        18
      );

      // Lively Chang'an Peach Blossoms swirling across card!
      const pRand = seededRandom(796);
      for (let p = 0; p < 28; p++) {
        const px = 1005 + ((pRand() * 755 + (sec - 65) * 45 * (0.4 + pRand())) % 755);
        const py = 460 + ((pRand() * 210 + (sec - 65) * 65 * (0.5 + pRand())) % 210);
        ctx.fillStyle = p % 2 === 0 ? 'rgba(251, 113, 133, 0.52)' : 'rgba(253, 164, 175, 0.42)';
        ctx.beginPath();
        ctx.ellipse(px, py, 7, 3.8, sec * 2 + p, 0, Math.PI * 2);
        ctx.fill();
      }

      drawKejuBadge(
        ctx,
        1382,
        492,
        '唐 · 孟郊《登科后》（46 岁第三次参考终中进士）',
        '#FFFFFF',
        '#BE123C',
        '#FDA4AF',
        21,
        20,
        7
      );

      drawBrushRevealText(
        ctx,
        '「春风得意马蹄疾，一日看尽长安花！」',
        1382,
        562,
        clamp01((sec - 65.4) / 2.2),
        {
          font: '900 31px "Noto Serif SC", "Songti SC", serif',
          fillStyle: KEJU_COLORS.imperialGold,
          glowTipColor: 'rgba(252, 211, 77, 0.75)',
        }
      );

      if (sec >= 67.4) {
        ctx.save();
        ctx.globalAlpha *= smoothstep(67.4, 68.0, sec);
        ctx.textAlign = 'center';
        ctx.font = '600 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = KEJU_COLORS.textMain;
        ctx.fillText('前半生穷困潦倒一朝翻身 — 科举彻底成读书人信仰', 1382, 628);
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}

/**
 * ACT 3 (70 - 110s):
 * - Beat 3A (70 - 90s): Tang "Xingjuan" packets vs Song 10x Racing Bar + 《劝学诗》 Brush Reveal
 * - Beat 3B (90 - 110s): TRUE ANIMATED ANTI-CHEAT CONVEYOR THEATER!
 *   Replacing 4 dense static boxes with ONE giant live interactive exam-scroll stage passing through 4 gates:
 *   ① 锁院铁门落锁挡条子 -> ② 糊名封条折下+红戳封死姓名 -> ③ 誊录院朱笔实时抄写朱卷 -> ④ 内帘盲审「取中」!
 */
export function drawAct3SongAntiCheat(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const pipeBlend = smoothstep(89.5, 90.5, sec);

  // Beat 3A (70 - 90s)
  if (1 - pipeBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - pipeBlend);

    const dockSong = easeInOutCubic(smoothstep(83.2, 84.2, sec));
    const cardX = lerp(558, 140, dockSong);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      sec < 77.0
        ? '唐代考前流行找权贵「行卷刷脸」，寒门依旧很难挤进核心圈'
        : '宋朝狠扩录取名额十倍！真正实现「朝为田舍郎，暮登天子堂」',
      KEJU_WIDTH * 0.5,
      148
    );

    drawPalaceCard(
      ctx,
      cardX,
      196,
      805,
      484,
      'rgba(56, 189, 248, 0.5)',
      'rgba(10, 16, 36, 0.93)',
      20
    );
    drawKejuBadge(
      ctx,
      cardX + 402,
      242,
      '唐 vs 宋：从「小圈子行卷」到「平民十倍扩招」',
      '#0F172A',
      KEJU_COLORS.cyanBright,
      '#FFFFFF',
      23
    );

    // Top Box: Animated "行卷" Envelopes sneaking from Candidate -> VIP Mansion
    const tangDim = sec >= 77.2 ? 0.55 : 1.0;
    ctx.save();
    ctx.globalAlpha = alpha * (1 - pipeBlend) * tangDim;
    drawPalaceCard(
      ctx,
      cardX + 36,
      286,
      732,
      166,
      'rgba(251, 146, 60, 0.5)',
      'rgba(28, 18, 24, 0.90)',
      14
    );
    ctx.textAlign = 'left';
    ctx.font = '800 24px "Noto Sans SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.orangeBright;
    ctx.fillText('唐代漏洞：不糊名 + 考前流行找大官「行卷」', cardX + 64, 322);

    // Candidate node -> Curved arrow -> VIP Official node
    drawKejuBadge(ctx, cardX + 150, 396, '考生送诗集', '#0F172A', '#FB923C', '#FFF', 19, 14, 6);
    drawKejuBadge(ctx, cardX + 610, 396, '权贵私下记名', '#FFFFFF', '#9F1239', '#FDA4AF', 19, 14, 6);

    ctx.strokeStyle = 'rgba(251, 146, 60, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(cardX + 235, 396);
    ctx.lineTo(cardX + 515, 396);
    ctx.stroke();
    ctx.setLineDash([]);

    // Travelling glowing envelope packet along dashed line!
    for (let e = 0; e < 2; e++) {
      const ep = ((sec - 70) * 0.55 + e * 0.5) % 1;
      const ex = lerp(cardX + 245, cardX + 505, ep);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(ex - 14, 386, 28, 20);
      ctx.strokeStyle = '#EA580C';
      ctx.lineWidth = 2;
      ctx.strokeRect(ex - 14, 386, 28, 20);
    }
    ctx.restore();

    // Bottom Box: Song 10x Racing Bar & Animated Number Count!
    const songStart = 76.8;
    const songAppear = smoothstep(songStart, songStart + 0.8, sec);
    if (songAppear > 0.01) {
      const raceProg = easeOutCubic(clamp01((sec - 77.4) / 3.2));
      const songQuota = Math.round(lerp(30, 400, raceProg));
      ctx.save();
      ctx.globalAlpha = alpha * (1 - pipeBlend) * songAppear;
      drawPalaceCard(
        ctx,
        cardX + 36,
        468,
        732,
        186,
        'rgba(52, 211, 153, 0.65)',
        'rgba(10, 26, 32, 0.93)',
        14
      );
      ctx.textAlign = 'left';
      ctx.font = '800 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.jade;
      ctx.fillText('宋代大变革：取士不问家世 · 录取猛扩 10 倍！', cardX + 64, 504);

      ctx.font = '700 21px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textSub;
      ctx.fillText('唐代每科进士：~30 人', cardX + 64, 554);
      ctx.fillStyle = '#FB923C';
      ctx.beginPath();
      ctx.roundRect(cardX + 340, 540, 46, 24, 12);
      ctx.fill();

      ctx.fillStyle = KEJU_COLORS.imperialGold;
      ctx.fillText(`宋代每科进士：${songQuota}+ 人`, cardX + 64, 608);
      ctx.fillStyle = KEJU_COLORS.jade;
      ctx.beginPath();
      ctx.roundRect(cardX + 340, 594, lerp(46, 396, raceProg), 28, 14);
      ctx.fill();

      if (raceProg > 0.85) {
        drawKejuBadge(ctx, cardX + 668, 554, '×10 倍暴涨!', '#0F172A', '#34D399', '#FFF', 19, 14, 6);
      }
      ctx.restore();
    }

    // Right Scroll & Impact Card arrive ON CUE (83.8s)
    if (sec >= 83.6) {
      drawScrollQuoteCard(
        ctx,
        980,
        196,
        800,
        244,
        '宋代 · 科举励志名句《劝学诗》',
        '「朝为田舍郎，暮登天子堂。」',
        '将相本无种，男儿当自强 — 农家子弟凭真本事翻身！',
        '平民黄金时代',
        { sec, appearAt: 83.8 }
      );

      const merFade = smoothstep(86.2, 87.2, sec);
      if (merFade > 0.01) {
        ctx.save();
        ctx.globalAlpha = alpha * (1 - pipeBlend) * merFade;
        drawPalaceCard(
          ctx,
          980,
          462,
          800,
          218,
          'rgba(252, 211, 77, 0.48)',
          'rgba(12, 18, 38, 0.92)',
          18
        );
        ctx.textAlign = 'center';
        ctx.font = '800 26px "Noto Sans SC", sans-serif';
        ctx.fillStyle = KEJU_COLORS.imperialGold;
        ctx.fillText('两宋 300 年合计录取进士逾 10 万人（含特奏名）', 1380, 514);
        ctx.font = '600 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = KEJU_COLORS.textMain;
        ctx.fillText('范仲淹、欧阳修皆寒门出身，日后执掌北宋朝堂', 1380, 568);
        drawKejuBadge(
          ctx,
          1380,
          628,
          '殿试皆成「天子门生」，彻底斩断结党营私关系网',
          '#0F172A',
          KEJU_COLORS.imperialGold,
          '#FFFFFF',
          21,
          22,
          8
        );
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // Beat 3B (90 - 110s): ONE GIANT INTERACTIVE ANTI-CHEAT CONVEYOR THEATER!
  // Zero 4-column static PPT boxes! Shows the actual paper passing through the 4 live mechanisms one by one!
  if (pipeBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * pipeBlend;

    // Determine active station (0..3) strictly synced with KEJU_SUBTITLES
    const stageIdx = sec < 96.4 ? 0 : sec < 103.0 ? 1 : sec < 107.2 ? 2 : 3;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      [
        '宋代防弊第一关【锁院制】：主考官接旨即刻关进贡院，断绝透题！',
        '宋代防弊第二关【弥封糊名】：密封条糊死姓名籍贯，只留编码！',
        '宋代防弊第三关【红笔誊录】：雇书手重抄朱卷，彻底废掉认字迹！',
        '宋代防弊第四关【内帘盲审】：黑字原卷锁库房，考官全程只批红字朱卷！',
      ][stageIdx],
      KEJU_WIDTH * 0.5,
      148
    );

    // Top Interactive 4-Station Conveyor Progress Bar
    const stepLabels = [
      '① 992 锁院隔绝',
      '② 糊名封死姓名',
      '③ 红笔重抄朱卷',
      '④ 内帘全程盲审',
    ];
    const stepCols = [
      KEJU_COLORS.cyanBright,
      KEJU_COLORS.imperialGold,
      KEJU_COLORS.vermilion,
      KEJU_COLORS.jade,
    ];

    // Glowing rail connecting top step nodes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(320, 224);
    ctx.lineTo(1600, 224);
    ctx.stroke();

    const stepX = [340, 753, 1166, 1580];
    ctx.strokeStyle = stepCols[stageIdx];
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(340, 224);
    ctx.lineTo(stepX[stageIdx], 224);
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const isCur = i === stageIdx;
      const isPast = i < stageIdx;
      ctx.save();
      ctx.globalAlpha = alpha * pipeBlend * (isCur ? 1 : isPast ? 0.72 : 0.36);
      drawKejuBadge(
        ctx,
        stepX[i],
        224,
        stepLabels[i],
        isCur ? '#0F172A' : '#FFFFFF',
        isCur ? stepCols[i] : isPast ? '#1E293B' : '#0F172A',
        stepCols[i],
        isCur ? 23 : 20,
        22,
        10
      );
      ctx.restore();
    }

    // MAIN HERO THEATER STAGE (180..1740, y=276..676)
    drawPalaceCard(
      ctx,
      180,
      276,
      1560,
      400,
      stepCols[stageIdx],
      'rgba(10, 15, 34, 0.94)',
      22
    );

    if (stageIdx === 0) {
      // STAGE 0 (90 - 96.4s): LOCK-UP HALL (锁院制) — Doors slam together + Lock snaps + Bribes bounce off!
      const lt = sec - 90.0;
      const closeProg = easeInOutCubic(smoothstep(1.2, 3.0, lt));
      const lockDt = lt - 3.0;

      const hallCx = 960;
      const hallCy = 468;

      // Inside Examiner Desk behind doors
      drawPalaceCard(ctx, hallCx - 230, 336, 460, 240, '#FCD34D', 'rgba(30, 24, 18, 0.9)', 14);
      ctx.textAlign = 'center';
      ctx.font = '800 26px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.imperialGold;
      ctx.fillText('贡院主考官内堂', hallCx, 420);
      ctx.font = '600 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textMain;
      ctx.fillText('放榜之前 · 严禁踏出半步', hallCx, 468);

      // Left & Right Heavy Crimson Bronze Doors slamming inward!
      const leafW = lerp(40, 240, closeProg);
      ctx.fillStyle = '#881337';
      ctx.strokeStyle = KEJU_COLORS.imperialGold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(hallCx - 240, 332, leafW, 250, 8);
      ctx.roundRect(hallCx + 240 - leafW, 332, leafW, 250, 8);
      ctx.fill();
      ctx.stroke();

      // Golden Door Studs
      if (closeProg > 0.3) {
        ctx.fillStyle = KEJU_COLORS.imperialGold;
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const studY = 368 + r * 62;
            ctx.beginPath();
            ctx.arc(hallCx - 200 + c * 52 * closeProg, studY, 7, 0, Math.PI * 2);
            ctx.arc(hallCx + 200 - c * 52 * closeProg, studY, 7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Giant Snap Padlock + Sealing Strip
      if (lockDt > 0) {
        drawSlamStamp(ctx, hallCx, 456, '御赐封条 · 锁院隔离!', sec, 93.0, {
          color: KEJU_COLORS.imperialGold,
          fontSize: 28,
          angle: 0,
          bgFill: '#0F172A',
        });

        // Bribe Envelopes flying from left & right and BOUNCING OFF!
        const bounceP = (lockDt * 0.8) % 1;
        const leftBx =
          bounceP < 0.5
            ? lerp(300, hallCx - 265, bounceP * 2)
            : lerp(hallCx - 265, 280, easeOutCubic((bounceP - 0.5) * 2));
        const rightBx =
          bounceP < 0.5
            ? lerp(1620, hallCx + 265, bounceP * 2)
            : lerp(hallCx + 265, 1640, easeOutCubic((bounceP - 0.5) * 2));

        drawKejuBadge(ctx, leftBx, 420, '✕ 权贵条子被挡回', '#FFFFFF', '#991B1B', '#FDA4AF', 20, 16, 7);
        drawKejuBadge(ctx, rightBx, 500, '✕ 考生暗通无门', '#FFFFFF', '#991B1B', '#FDA4AF', 20, 16, 7);
      }

      ctx.textAlign = 'center';
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.cyanBright;
      ctx.fillText('主考官一接旨直接锁入贡院，由官兵把守大门直至放榜 — 彻底断绝考前透题！', 960, 636);
    } else if (stageIdx === 1) {
      // STAGE 1 (96.4 - 103.0s): SEALING NAME (糊名 / 弥封) — Giant Scroll + Animated Folding Flap + Crimson Stamp!
      const lt = sec - 96.4;
      const flapProg = easeInOutCubic(smoothstep(1.2, 3.0, lt));

      // Giant Xuan-Paper Exam Scroll center stage
      const sx = 450;
      const sy = 312;
      const sw = 1020;
      const sh = 290;

      ctx.fillStyle = '#F5EBD6';
      ctx.strokeStyle = '#C59B57';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 12);
      ctx.fill();
      ctx.stroke();

      // Right side: Candidate's Essay Columns ("正文策论")
      ctx.strokeStyle = 'rgba(185, 28, 28, 0.2)';
      ctx.lineWidth = 1.5;
      for (let gx = sx + 380; gx < sx + sw - 30; gx += 46) {
        ctx.beginPath();
        ctx.moveTo(gx, sy + 20);
        ctx.lineTo(gx, sy + sh - 20);
        ctx.stroke();
      }
      ctx.textAlign = 'center';
      ctx.font = '800 28px "Noto Serif SC", serif';
      ctx.fillStyle = '#44403C';
      ctx.fillText('【考生正面答卷 · 策论文章正文】', sx + 700, sy + 96);
      ctx.font = '700 22px "Noto Serif SC", serif';
      ctx.fillStyle = '#78716C';
      ctx.fillText('「盖闻治天下者，必先正其本而厚其源……」', sx + 700, sy + 160);

      // Left Zone: CANDIDATE IDENTITY BLOCK ("姓名：沈某 | 籍贯：苏州府 | 父祖三代")
      ctx.fillStyle = 'rgba(225, 29, 72, 0.08)';
      ctx.fillRect(sx + 28, sy + 24, 310, sh - 48);
      ctx.textAlign = 'left';
      ctx.font = '900 28px "Noto Serif SC", serif';
      ctx.fillStyle = '#1C1917';
      ctx.fillText('姓名：沈某某', sx + 54, sy + 90);
      ctx.font = '700 23px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#57534E';
      ctx.fillText('籍贯：江南苏州府', sx + 54, sy + 146);
      ctx.fillText('三代：父祖籍贯履历', sx + 54, sy + 198);

      // ANIMATED FOLDING SEAL STRIP descending to completely cover Candidate Identity!
      const coverH = lerp(12, sh - 36, flapProg);
      ctx.fillStyle = '#E7D4B0';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(sx + 22, sy + 18, 322, coverH, 8);
      ctx.fill();
      ctx.stroke();

      if (flapProg > 0.72) {
        ctx.textAlign = 'center';
        ctx.font = '900 24px "Noto Sans SC", sans-serif';
        ctx.fillStyle = '#78350F';
        ctx.fillText('已弥封糊死 · 考官不可见', sx + 183, sy + 115);
        ctx.font = '800 22px "JetBrains Mono", monospace';
        ctx.fillStyle = '#B91C1C';
        ctx.fillText('编号：天字 428 号', sx + 183, sy + 215);
      }

      // Red Sealing Stamp slamming right onto the fold!
      drawSlamStamp(ctx, sx + 183, sy + 165, '弥封官关防印', sec, 99.3, {
        color: '#B91C1C',
        fontSize: 22,
        angle: -0.08,
      });

      ctx.textAlign = 'center';
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.imperialGold;
      ctx.fillText('交卷先送弥封所：姓名籍贯折封盖印，仅留红字编号 — 考官再想照顾熟人也找不到姓名！', 960, 636);
    } else if (stageIdx === 2) {
      // STAGE 2 (103.0 - 107.2s): COPYIST TRANSCRIBING BLACK PAPER -> VERMILION INK (墨卷誊写朱卷)!
      const lt = sec - 103.0;
      const copyProg = easeInOutCubic(clamp01(lt / 2.8));

      // Left Scroll: Candidate's Original Black Ink Paper (墨卷)
      drawPalaceCard(ctx, 260, 314, 590, 286, '#94A3B8', '#F4EAD5', 14);
      ctx.textAlign = 'center';
      ctx.font = '900 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#1E1B18';
      ctx.fillText('考生黑字原卷【墨卷】', 555, 348);

      // Vertical Black Ink Characters (simulated crisp columns)
      for (let col = 0; col < 6; col++) {
        const cx = 750 - col * 76;
        ctx.fillStyle = '#1C1917';
        ctx.fillRect(cx - 5, 380, 10, 180);
        // Unique recognizable calligraphy quirk mark on col 2
        if (col === 2) {
          ctx.strokeStyle = '#DC2626';
          ctx.lineWidth = 2;
          ctx.strokeRect(cx - 16, 420, 32, 32);
        }
      }
      drawKejuBadge(ctx, 555, 570, '原字迹可能留有特殊暗号 → 不准给考官看!', '#FFFFFF', '#334155', '#94A3B8', 19, 16, 6);

      // Animated Bridge Arrow
      drawInkArrow(ctx, 868, 456, 1032, 456, clamp01(lt / 0.8), KEJU_COLORS.vermilion, 5);
      drawKejuBadge(ctx, 950, 412, '书手朱笔重抄', '#FFFFFF', KEJU_COLORS.vermilion, '#FCD34D', 19, 14, 6);

      // Right Scroll: Fresh Copyist Red Ink Paper (朱卷) actively being written column by column!
      drawPalaceCard(ctx, 1050, 314, 610, 286, KEJU_COLORS.vermilion, '#FBF3E4', 14);
      ctx.textAlign = 'center';
      ctx.font = '900 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#B91C1C';
      ctx.fillText('誊录院红笔抄本【朱卷】', 1355, 348);

      const totalCols = 6;
      const activeFloat = copyProg * totalCols;
      for (let col = 0; col < totalCols; col++) {
        const cx = 1560 - col * 76;
        const colFill = clamp01(activeFloat - col);
        if (colFill <= 0) continue;
        const colH = 180 * colFill;
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(cx - 5, 380, 10, colH);

        // Animated Vermilion Brush Nib tracking current column tip!
        if (colFill > 0.05 && colFill < 0.98) {
          ctx.fillStyle = '#FCD34D';
          ctx.beginPath();
          ctx.arc(cx, 380 + colH, 10, 0, Math.PI * 2);
          ctx.fill();
          // Tilted brush handle
          ctx.strokeStyle = '#78350F';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(cx, 380 + colH);
          ctx.lineTo(cx + 32, 340 + colH);
          ctx.stroke();
        }
      }

      drawSlamStamp(ctx, 1355, 566, '笔迹彻底洗白!', sec, 105.6, {
        color: '#B91C1C',
        fontSize: 21,
      });

      ctx.textAlign = 'center';
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FDA4AF';
      ctx.fillText('真宗年起全面实行「誊录」：数百书手统一用红笔抄写 — 考官认字迹暗箱操作彻底归零！', 960, 636);
    } else {
      // STAGE 3 (107.2 - 110s): INNER VAULT SEQUESTERS BLACK PAPER; EXAMINER LANTERN BLIND-GRADES RED PAPER!
      const lt = sec - 107.2;
      const moveP = easeOutCubic(clamp01(lt / 1.1));

      // Left: Black Original drops into Locked Vault Chest
      const bxY = lerp(330, 420, moveP);
      drawPalaceCard(ctx, 270, bxY, 460, 180, '#64748B', 'rgba(30, 41, 59, 0.92)', 16);
      ctx.textAlign = 'center';
      ctx.font = '800 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textSub;
      ctx.fillText('墨卷（黑字原卷）入库封存', 500, bxY + 62);
      drawKejuBadge(ctx, 500, bxY + 124, '放榜核对前 · 绝不出库', '#FFFFFF', '#334155', '#94A3B8', 20, 16, 6);

      // Arrow into Inner Examiner Hall
      drawInkArrow(ctx, 760, 460, 960, 460, clamp01(lt / 0.8), KEJU_COLORS.jade, 5);

      // Right: Red 朱卷 receives blind passing check from Examiner under Golden Lantern!
      drawPalaceCard(ctx, 980, 326, 640, 250, KEJU_COLORS.jade, '#FBF3E4', 16);
      ctx.textAlign = 'center';
      ctx.font = '900 26px "Noto Serif SC", serif';
      ctx.fillStyle = '#B91C1C';
      ctx.fillText('内帘主考官只见【红字朱卷】盲评', 1300, 384);
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#57534E';
      ctx.fillText('编号：天字 428 号（文理俱优！）', 1300, 444);

      drawSlamStamp(ctx, 1300, 514, '◎ 内帘钦定取中!', sec, 108.1, {
        color: '#059669',
        fontSize: 25,
        angle: -0.04,
      });

      ctx.textAlign = 'center';
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.jade;
      ctx.fillText('定好名次再拆弥封对号入座 — 欧阳修当主考官时都认不出得意门生！', 960, 636);
    }

    ctx.restore();
  }

  ctx.restore();
}

/**
 * ACT 4 (110 - 164s):
 * - Beat 4A (110 - 138s): Progressive 4-Tier Pagoda Climb! A glowing Scholar Lantern hops step by step:
 *   ONLY the current step shines brightly & spawns physical badges (免徭役/见官不跪; 范进 Fireworks!); future steps stay misty!
 * - Beat 4B (138 - 164s): Museum Paintings Sequential Spotlight (Song Palace Exam -> Qiu Ying Pass List) + Rotating 3-Ring 三元!
 */
export function drawAct4FourTierLadder(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images: KejuImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const palaceSwitch = smoothstep(137.4, 138.6, sec);

  // Beat 4A (110 - 138s): Ascending Pagoda Staircase (Dynamic Step-by-Step Unlock)
  if (1 - palaceSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - palaceSwitch);

    const curStep = sec < 117.0 ? 0 : sec < 130.7 ? 1 : sec < 134.5 ? 2 : 3;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      [
        '第一关【童试】：没考中哪怕八十岁，依然叫「老童生」！',
        '一旦考中【秀才】：免徭役 + 见知县不跪，瞬间跻身乡绅！',
        '第二关【乡试】考中叫举人：范进五十四岁中举竟高兴疯！',
        '冲刺第三关【会试】入京，直指紫禁城最高殿试！',
      ][curStep],
      KEJU_WIDTH * 0.5,
      148
    );

    const rungs = [
      {
        unlockAt: 110.2,
        x: 150,
        y: 540,
        w: 440,
        h: 120,
        level: '① 童试 → 秀才',
        tag: '考中即「生员」',
        col: KEJU_COLORS.cyanBright,
      },
      {
        unlockAt: 117.2,
        x: 490,
        y: 425,
        w: 440,
        h: 110,
        level: '② 乡试 → 举人',
        tag: '秋闱 · 头名解元',
        col: KEJU_COLORS.jade,
      },
      {
        unlockAt: 130.7,
        x: 840,
        y: 312,
        w: 440,
        h: 108,
        level: '③ 会试 → 贡士',
        tag: '春闱 · 头名会元',
        col: KEJU_COLORS.orangeBright,
      },
      {
        unlockAt: 134.6,
        x: 1190,
        y: 202,
        w: 460,
        h: 108,
        level: '④ 殿试 → 进士',
        tag: '皇帝钦点 · 三鼎甲',
        col: KEJU_COLORS.imperialGold,
      },
    ];

    // Draw climbing stair rails & unlocked rungs cleanly
    for (let i = 0; i < rungs.length; i++) {
      const r = rungs[i];
      const unlocked = sec >= r.unlockAt;
      const isCur = i === curStep;
      const appear = unlocked ? easeOutCubic(clamp01((sec - r.unlockAt) / 0.6)) : 0.22;

      if (i > 0 && unlocked) {
        const prev = rungs[i - 1];
        drawInkArrow(
          ctx,
          prev.x + prev.w * 0.72,
          prev.y,
          r.x + r.w * 0.28,
          r.y + r.h,
          clamp01((sec - r.unlockAt) / 0.5),
          r.col,
          4,
          true
        );
      }

      ctx.save();
      ctx.globalAlpha =
        alpha * (1 - palaceSwitch) * (isCur ? 1.0 : unlocked ? 0.56 : 0.22) * (unlocked ? 1 : 0.75);
      const scalePop = isCur ? lerp(0.95, 1.03, appear) : 1.0;
      ctx.translate(r.x + r.w * 0.5, r.y + r.h * 0.5);
      ctx.scale(scalePop, scalePop);
      drawPalaceCard(
        ctx,
        -r.w * 0.5,
        -r.h * 0.5,
        r.w,
        r.h,
        isCur ? r.col : 'rgba(148, 163, 184, 0.35)',
        isCur ? 'rgba(18, 26, 52, 0.96)' : 'rgba(10, 15, 32, 0.85)',
        16
      );

      drawKejuBadge(
        ctx,
        0,
        -22,
        r.level,
        '#0F172A',
        unlocked ? r.col : '#475569',
        '#FFFFFF',
        22,
        20,
        7
      );
      ctx.textAlign = 'center';
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = unlocked ? KEJU_COLORS.textMain : KEJU_COLORS.textMuted;
      ctx.fillText(unlocked ? r.tag : '尚未解锁', 0, 26);
      ctx.restore();
    }

    // Dynamic Focused Callout Spotlight Box on Bottom-Right / Current Beat!
    drawPalaceCard(
      ctx,
      1080,
      462,
      680,
      204,
      rungs[curStep].col,
      'rgba(14, 20, 42, 0.95)',
      20
    );

    if (curStep === 0) {
      // Live Age Counter showing 80-year-old "Child Candidate"
      const age = Math.round(lerp(18, 80, clamp01((sec - 110.5) / 5.0)));
      drawKejuBadge(
        ctx,
        1420,
        506,
        `现实魔幻写实：只要没过院试，${age} 岁白胡子依旧叫「童生」！`,
        '#0F172A',
        KEJU_COLORS.cyanBright,
        '#FFFFFF',
        21
      );
      ctx.textAlign = 'center';
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textMain;
      ctx.fillText('先考县试 → 再考府试 → 最后过省学政主考「院试」', 1420, 566);
      ctx.fillStyle = KEJU_COLORS.textSub;
      ctx.fillText('录榜第一名才有资格骄傲称呼：「本案首」', 1420, 616);
    } else if (curStep === 1) {
      // Flying Privilege Shields!
      const p1 = easeOutBack(clamp01((sec - 123.8) / 0.55));
      const p2 = easeOutBack(clamp01((sec - 125.0) / 0.55));
      drawKejuBadge(ctx, 1420, 502, '考中「秀才」瞬间改写全家人命运！', '#0F172A', KEJU_COLORS.jade, '#FFF', 22);

      if (p1 > 0.05) {
        ctx.save();
        ctx.translate(1255, 588);
        ctx.scale(clamp01(p1), clamp01(p1));
        drawKejuBadge(ctx, 0, 0, '特权①：免全户赋税徭役', '#FFFFFF', '#065F46', KEJU_COLORS.jade, 21, 18, 10);
        ctx.restore();
      }
      if (p2 > 0.05) {
        ctx.save();
        ctx.translate(1585, 588);
        ctx.scale(clamp01(p2), clamp01(p2));
        drawKejuBadge(ctx, 0, 0, '特权②：见知县老爷不跪', '#FFFFFF', '#065F46', KEJU_COLORS.jade, 21, 18, 10);
        ctx.restore();
      }
    } else if (curStep === 2) {
      drawShockwaveRing(ctx, 1420, 560, sec - 130.9, 180, KEJU_COLORS.imperialGold, 0.8);
      drawKejuBadge(ctx, 1420, 506, '三年一次秋闱中「举人」= 正式当官资格!', '#0F172A', KEJU_COLORS.imperialGold, '#FFF', 22);
      ctx.textAlign = 'center';
      ctx.font = '800 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FEF08A';
      ctx.fillText('《儒林外史》范进 54 岁中举高兴到昏厥抽风！', 1420, 572);
      ctx.font = '600 21px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textMain;
      ctx.fillText('以前见知县不跪只是读书人，中了举人自己就能当知县！', 1420, 622);
    } else {
      drawKejuBadge(ctx, 1420, 506, '来年春季「进京赶考」→ 终极紫禁城殿试！', '#0F172A', KEJU_COLORS.imperialGold, '#FFF', 22);
      ctx.textAlign = 'center';
      ctx.font = '700 23px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textMain;
      ctx.fillText('各省举人汇聚京城会试，过关即成天子脚下「贡士」', 1420, 572);
      ctx.fillStyle = KEJU_COLORS.imperialGold;
      ctx.fillText('下一步：踏入太和殿，由皇帝亲自排名定甲！', 1420, 622);
    }

    ctx.restore();
  }

  // Beat 4B (138 - 164s): Paintings Hero Spotlight Switch + Tri-Rank Medallions + Rotating 3-Ring Triple Crown!
  if (palaceSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * palaceSwitch;

    const showThreeCrown = sec >= 153.5;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      showThreeCrown
        ? '解元 ＋ 会元 ＋ 状元 = 千古神迹「连中三元」（1300 年仅约 17 人！）'
        : '紫禁城殿试放榜：皇帝钦定「状元 · 榜眼 · 探花」立入翰林！',
      KEJU_WIDTH * 0.5,
      148
    );

    // LEFT STAGE (140..960): Sequential Spotlight Pan across the 2 Classical Paintings!
    const paintFocus = sec < 146.5 ? 0 : 1;
    const z1 = paintFocus === 0 ? 1.06 + 0.06 * clamp01((sec - 138) / 8) : 1.02;
    const z2 = paintFocus === 1 ? 1.06 + 0.06 * clamp01((sec - 146.5) / 8) : 1.02;

    ctx.save();
    ctx.globalAlpha = alpha * palaceSwitch * (paintFocus === 0 ? 1.0 : 0.45);
    drawMuseumPlate(ctx, images.songPalace, {
      x: 140,
      y: 196,
      w: 400,
      h: 484,
      caption: '宋代《殿试策士图》· 御前挥毫',
      tag: '古画真迹 ①',
      zoom: z1,
      panX: 0.14,
    });
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = alpha * palaceSwitch * (paintFocus === 1 ? 1.0 : 0.45);
    drawMuseumPlate(ctx, images.qiuYingPassList, {
      x: 560,
      y: 196,
      w: 400,
      h: 484,
      caption: '明仇英《观榜图》· 万众沸腾',
      tag: '古画真迹 ②',
      zoom: z2,
      panX: lerp(-0.15, 0.15, clamp01((sec - 146.5) / 8)),
    });
    ctx.restore();

    // RIGHT STAGE (990..1780): Upper Tri-Rank Gold Pyramid -> Lower Rotating 3-Ring Triple Crown!
    const upperDim = showThreeCrown ? 0.36 : 1.0;
    ctx.save();
    ctx.globalAlpha = alpha * palaceSwitch * upperDim;
    drawPalaceCard(
      ctx,
      990,
      196,
      790,
      296,
      'rgba(252, 211, 77, 0.55)',
      'rgba(12, 18, 38, 0.94)',
      18
    );
    drawKejuBadge(
      ctx,
      1385,
      238,
      '殿试皇榜「三甲」只排名次 · 不再刷人',
      '#0F172A',
      KEJU_COLORS.imperialGold,
      '#FFFFFF',
      22
    );

    const medals = [
      { t: 139.2, rank: '一甲（3 人）', badge: '第1 状元 · 第2 榜眼 · 第3 探花（立入翰林院）', col: KEJU_COLORS.imperialGold },
      { t: 141.4, rank: '二甲（数十人）', badge: '赐「进士出身」· 头名传胪（多留京部院历练）', col: KEJU_COLORS.jade },
      { t: 143.2, rank: '三甲（百余人）', badge: '赐「同进士出身」· 外放知县（如曾国藩）', col: KEJU_COLORS.cyanBright },
    ];
    for (let i = 0; i < medals.length; i++) {
      const m = medals[i];
      const mp = clamp01((sec - m.t) / 0.65);
      if (mp <= 0) continue;
      const my = 294 + i * 74;
      ctx.save();
      ctx.globalAlpha *= mp;
      drawKejuBadge(ctx, 1110, my, m.rank, '#0F172A', m.col, '#FFF', 19, 14, 6);
      ctx.textAlign = 'left';
      ctx.font = '700 20px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textMain;
      ctx.fillText(m.badge, 1220, my + 1);
      ctx.restore();
    }
    ctx.restore();

    // LOWER RIGHT (153.5s+): Spinning 3-Ring Emblem ("连中三元")!
    if (showThreeCrown) {
      const tcT = sec - 153.5;
      const pop = easeOutCubic(clamp01(tcT / 0.6));
      ctx.save();
      ctx.globalAlpha = alpha * palaceSwitch * pop;
      drawPalaceCard(
        ctx,
        990,
        512,
        790,
        168,
        KEJU_COLORS.vermilion,
        'rgba(30, 14, 28, 0.96)',
        18
      );

      // Rotating 3 Interlocked Medallions orbiting slightly then locking!
      const lock = easeOutCubic(clamp01(tcT / 1.8));
      const nodes = [
        { cx: lerp(1080, 1140, lock), text: '乡试 · 解元', col: KEJU_COLORS.jade },
        { cx: 1385, text: '会试 · 会元', col: KEJU_COLORS.orangeBright },
        { cx: lerp(1690, 1630, lock), text: '殿试 · 状元', col: KEJU_COLORS.imperialGold },
      ];
      drawInkArrow(ctx, 1180, 560, 1590, 560, clamp01(tcT / 1.2), KEJU_COLORS.imperialGold, 4);
      for (const nd of nodes) {
        drawKejuBadge(ctx, nd.cx, 560, nd.text, '#0F172A', nd.col, '#FFFFFF', 22, 18, 8);
      }

      drawSlamStamp(ctx, 1385, 632, '连中三元 · 1300 年仅约 17 人!', sec, 155.4, {
        color: KEJU_COLORS.imperialGold,
        fontSize: 24,
        angle: 0,
        bgFill: '#9F1239',
      });
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}
