import {
  clamp01,
  drawBatteryMeter,
  drawPanelCard,
  drawPhoneFeedScreen,
  drawPillText,
  drawSleepyViewer,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
} from '../canvasHelpers';
import { BEDTIME_COLORS, BEDTIME_WIDTH } from '../constants';

export function drawAct5FakeRestAndLoop(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const isLoopPhase = sec >= 146.5;

  if (!isLoopPhase) {
    // Phase 1 (128 - 146.5s): True Sleep Cleaning vs Fake Rest Draining
    const out1 = 1 - smoothstep(145.6, 146.6, sec);
    ctx.save();
    ctx.globalAlpha = alpha * out1;

    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '最吃亏的真相：躺平刷手机，其实根本不算休息',
      BEDTIME_WIDTH * 0.5,
      154
    );

    const tSim = clamp01((sec - 129.5) / 14.0);

    // LEFT: True Sleep (Recharging 14% -> 88%)
    drawPanelCard(ctx, 180, 215, 730, 465, 'rgba(52, 211, 153, 0.45)');
    drawPillText(
      ctx,
      545,
      258,
      '关灯闭眼 · 真睡觉 2 小时',
      '#0F172A',
      BEDTIME_COLORS.emerald,
      BEDTIME_COLORS.emerald,
      26
    );

    const chargePct = lerp(14, 88, easeInOutCubic(tSim));
    drawBatteryMeter(
      ctx,
      260,
      325,
      180,
      275,
      chargePct,
      '大脑电量回血',
      BEDTIME_COLORS.emerald,
      sec,
      true
    );

    // Gentle cleansing blue droplets rinsing the mind orb on right half of card
    ctx.save();
    ctx.beginPath();
    ctx.arc(685, 435, 82, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = BEDTIME_COLORS.blueBright;
    ctx.stroke();

    for (let d = 0; d < 5; d++) {
      const dropPhase = (sec * 0.8 + d * 0.2) % 1;
      const dx = 635 + d * 24;
      const dy = lerp(355, 515, dropPhase);
      ctx.beginPath();
      ctx.arc(dx, dy, 6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(125, 211, 252, ${(1 - dropPhase * 0.4).toFixed(2)})`;
      ctx.fill();
    }
    ctx.font = '700 28px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.emerald;
    ctx.textAlign = 'center';
    ctx.fillText('冲走疲劳垃圾', 685, 560);
    ctx.font = '600 24px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textSub;
    ctx.fillText('明天一早直接满电复活', 685, 608);
    ctx.restore();

    // RIGHT: Fake Rest Scrolling (Draining 14% -> 3% while zapped by screen sparks!)
    drawPanelCard(ctx, 1010, 215, 730, 465, 'rgba(244, 63, 94, 0.48)');
    drawPillText(
      ctx,
      1375,
      258,
      '躺被窝刷屏 · 假休息 2 小时',
      '#FFFFFF',
      BEDTIME_COLORS.crimson,
      BEDTIME_COLORS.crimson,
      26
    );

    const drainPct = lerp(14, 3, easeOutCubic(tSim));
    drawBatteryMeter(
      ctx,
      1090,
      325,
      180,
      275,
      drainPct,
      '电量还在掉',
      BEDTIME_COLORS.crimson,
      sec,
      false
    );

    // Overloaded red buzzing mind orb getting bombarded by screen bolts
    const buzz = Math.sin(sec * 24) * 3;
    ctx.save();
    ctx.beginPath();
    ctx.arc(1515 + buzz, 435, 82, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = BEDTIME_COLORS.crimson;
    ctx.stroke();

    // Screen stimulus sparks hitting it
    for (let s = 0; s < 4; s++) {
      const ang = sec * 4.2 + (s * Math.PI) / 2;
      const sx = 1515 + Math.cos(ang) * 65;
      const sy = 435 + Math.sin(ang) * 65;
      ctx.beginPath();
      ctx.arc(sx, sy, 7, 0, Math.PI * 2);
      ctx.fillStyle = s % 2 === 0 ? BEDTIME_COLORS.orange : BEDTIME_COLORS.crimson;
      ctx.fill();
    }

    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.crimson;
    ctx.textAlign = 'center';
    ctx.fillText('大脑还在上夜班', 1515, 560);
    ctx.font = '600 24px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textSub;
    ctx.fillText('越刷越木，根本没回半点血', 1515, 608);
    ctx.restore();

    ctx.restore();
  } else {
    // Phase 2 (146.5 - 164s): Debt Spiral Loop
    const loopIn = easeOutCubic(clamp01((sec - 146.5) / 0.7));
    ctx.save();
    ctx.globalAlpha = alpha * loopIn;

    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('一不小心，就会掉进「睡眠高利贷」死循环', BEDTIME_WIDTH * 0.5, 154);

    const cx = BEDTIME_WIDTH * 0.5;
    const cy = 435;
    const rx = 470;
    const ry = 175;

    // Outer dashed orbital ellipse connecting 4 vicious cycle nodes
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.setLineDash([12, 12]);
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving fiery dot spinning clockwise along the loop!
    const orbitAngle = -Math.PI * 0.5 + (sec - 146.5) * 1.15;
    const orbX = cx + Math.cos(orbitAngle) * rx;
    const orbY = cy + Math.sin(orbitAngle) * ry;
    ctx.beginPath();
    ctx.arc(orbX, orbY, 13, 0, Math.PI * 2);
    ctx.fillStyle = BEDTIME_COLORS.goldBright;
    ctx.shadowColor = BEDTIME_COLORS.orange;
    ctx.shadowBlur = 18;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.restore();

    // Center debt warning core
    drawPanelCard(
      ctx,
      cx - 205,
      cy - 68,
      410,
      136,
      'rgba(244, 63, 94, 0.55)',
      'rgba(15, 23, 42, 0.94)',
      24
    );
    ctx.font = '800 32px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.crimson;
    ctx.textAlign = 'center';
    ctx.fillText('昨晚借 2 小时', cx, cy - 18);
    ctx.font = '700 28px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.goldBright;
    ctx.fillText('今天连本带利还一整天', cx, cy + 28);

    // 4 Loop step cards placed cleanly around ellipse with generous text padding
    const steps = [
      {
        nx: cx,
        ny: cy - ry - 26,
        w: 430,
        h: 84,
        title: '① 今晚偷偷熬到凌晨两点',
        col: BEDTIME_COLORS.goldBright,
        revealAt: 147.2,
      },
      {
        nx: cx + rx + 58,
        ny: cy,
        w: 440,
        h: 92,
        title: '② 今早犯困 · 干活效率减半',
        col: BEDTIME_COLORS.orange,
        revealAt: 151.0,
      },
      {
        nx: cx,
        ny: cy + ry + 26,
        w: 440,
        h: 84,
        title: '③ 白天拖延 · 更晚才搞完琐事',
        col: BEDTIME_COLORS.crimson,
        revealAt: 154.0,
      },
      {
        nx: cx - rx - 58,
        ny: cy,
        w: 455,
        h: 92,
        title: '④ 躺下觉得更亏 · 今晚接着熬！',
        col: '#FB7185',
        revealAt: 157.0,
      },
    ];

    for (const st of steps) {
      const sAppear = easeOutCubic(clamp01((sec - st.revealAt) / 0.7));
      if (sAppear <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = alpha * loopIn * sAppear;
      drawPanelCard(
        ctx,
        st.nx - st.w * 0.5,
        st.ny - st.h * 0.5,
        st.w,
        st.h,
        st.col,
        'rgba(10, 15, 34, 0.96)',
        18
      );
      ctx.font = '700 27px "Noto Sans SC", sans-serif';
      ctx.fillStyle = BEDTIME_COLORS.textMain;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.title, st.nx, st.ny);
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct6ThreeFixes(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.font = '800 40px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillStyle = BEDTIME_COLORS.textMain;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('硬扛自律没用，试试这三个管用的「笨办法」', BEDTIME_WIDTH * 0.5, 154);

  const cards = [
    {
      idx: 1,
      x: 165,
      title: '① 白天先偷 20 分钟',
      sub: '发呆晒太阳，不看工作消息',
      badge: '晚上不甘心减少一半',
      revealAt: 169.5,
      focusStart: 169.5,
      focusEnd: 182.0,
      color: BEDTIME_COLORS.goldBright,
    },
    {
      idx: 2,
      x: 695,
      title: '② 充电线插三米外',
      sub: '让「懒得下床」帮自己关机',
      badge: '小鬼懒得掀被子直接睡',
      revealAt: 182.5,
      focusStart: 182.5,
      focusEnd: 194.2,
      color: BEDTIME_COLORS.blueBright,
    },
    {
      idx: 3,
      x: 1225,
      title: '③ 关屏留一盏暖灯',
      sub: '放空听歌，十分钟也算自由',
      badge: '照样归你 · 还真在回血',
      revealAt: 194.5,
      focusStart: 194.5,
      focusEnd: 202.0,
      color: BEDTIME_COLORS.emerald,
    },
  ];

  const cardW = 500;
  const cardH = 465;
  const cardY = 215;

  for (const c of cards) {
    const appear = easeOutCubic(clamp01((sec - c.revealAt) / 0.7));
    if (appear <= 0.01) continue;

    const isFocused = sec >= c.focusStart && sec <= c.focusEnd;
    const focusBoost = isFocused ? -10 : 0;

    ctx.save();
    ctx.globalAlpha = alpha * appear * (isFocused || sec > 199 ? 1 : 0.78);
    drawPanelCard(
      ctx,
      c.x,
      cardY + focusBoost,
      cardW,
      cardH,
      isFocused ? c.color : 'rgba(148, 163, 184, 0.35)',
      isFocused ? 'rgba(16, 24, 52, 0.94)' : 'rgba(12, 18, 40, 0.82)',
      24
    );

    // Card header pill
    drawPillText(
      ctx,
      c.x + cardW * 0.5,
      cardY + 52 + focusBoost,
      c.title,
      '#0F172A',
      c.color,
      c.color,
      28
    );

    // Mini bespoke illustration inside middle of each card!
    const midX = c.x + cardW * 0.5;
    const midY = cardY + 235 + focusBoost;

    if (c.idx === 1) {
      // Visual 1: Heavy gray blocks slide slightly open to create golden breathing room
      const gapProgress = easeInOutCubic(clamp01((sec - 171.2) / 2.2));
      const split = lerp(6, 56, gapProgress);

      ctx.beginPath();
      ctx.roundRect(midX - 180, midY - 46, 170 - split * 0.5, 92, 12);
      ctx.fillStyle = '#475569';
      ctx.fill();

      ctx.beginPath();
      ctx.roundRect(midX + split * 0.5 + 10, midY - 46, 170 - split * 0.5, 92, 12);
      ctx.fillStyle = '#475569';
      ctx.fill();

      // Golden freedom wedge inside gap
      if (gapProgress > 0.15) {
        ctx.beginPath();
        ctx.roundRect(midX - split + 10, midY - 56, split * 2 - 20, 112, 14);
        ctx.fillStyle = BEDTIME_COLORS.goldBright;
        ctx.fill();
        ctx.font = '800 24px "JetBrains Mono", "Noto Sans SC", sans-serif';
        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('20m', midX, midY);
      }
    } else if (c.idx === 2) {
      // Visual 2: Sleepy bed (custom crisp vector pillow + blanket) far from desk charger
      ctx.beginPath();
      ctx.roundRect(midX - 185, midY - 22, 124, 68, 16);
      ctx.fillStyle = '#334155';
      ctx.fill();
      // Little white pillow on left of bed
      ctx.beginPath();
      ctx.roundRect(midX - 175, midY - 12, 34, 24, 8);
      ctx.fillStyle = '#CBD5E1';
      ctx.fill();
      ctx.font = '700 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = BEDTIME_COLORS.textMain;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('被窝里', midX - 108, midY + 18);

      // Far phone across 3m dashed span
      ctx.beginPath();
      ctx.setLineDash([8, 8]);
      ctx.moveTo(midX - 55, midY + 12);
      ctx.lineTo(midX + 95, midY + 12);
      ctx.strokeStyle = BEDTIME_COLORS.blueBright;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '800 24px "JetBrains Mono", sans-serif';
      ctx.fillStyle = BEDTIME_COLORS.blueBright;
      ctx.fillText('3 米远', midX + 20, midY - 14);

      drawPhoneFeedScreen(ctx, midX + 105, midY - 54, 72, 118, sec, false, '');
    } else {
      // Visual 3: Warm bedside lamp glow replacing harsh screen
      const warmHalo = ctx.createRadialGradient(
        midX,
        midY - 8,
        10,
        midX,
        midY - 8,
        105
      );
      warmHalo.addColorStop(0, 'rgba(252, 211, 77, 0.55)');
      warmHalo.addColorStop(0.6, 'rgba(52, 211, 153, 0.16)');
      warmHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = warmHalo;
      ctx.beginPath();
      ctx.arc(midX, midY - 8, 105, 0, Math.PI * 2);
      ctx.fill();

      // Minimal lamp shade
      ctx.beginPath();
      ctx.moveTo(midX - 42, midY + 10);
      ctx.lineTo(midX + 42, midY + 10);
      ctx.lineTo(midX + 26, midY - 46);
      ctx.lineTo(midX - 26, midY - 46);
      ctx.closePath();
      ctx.fillStyle = BEDTIME_COLORS.goldBright;
      ctx.fill();
      ctx.fillRect(midX - 5, midY + 10, 10, 42);
      ctx.fillRect(midX - 26, midY + 48, 52, 8);

      // Peaceful note floating
      const bob = Math.sin(sec * 3) * 6;
      ctx.font = '800 32px sans-serif';
      ctx.fillStyle = BEDTIME_COLORS.emerald;
      ctx.fillText('♪', midX + 66, midY - 26 + bob);
    }

    // Bottom subcaption & payoff badge
    ctx.font = '600 26px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.fillText(c.sub, midX, cardY + 358 + focusBoost);

    ctx.font = '700 25px "Noto Sans SC", sans-serif';
    ctx.fillStyle = c.color;
    ctx.fillText(c.badge, midX, cardY + 412 + focusBoost);

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct7GoodnightAndCredits(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const isCredits = sec >= 214.0;
  const sceneAlpha = 1 - smoothstep(213.2, 214.5, sec);

  if (sceneAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * sceneAlpha;

    // Gentle quiet clock 23:30
    ctx.font = '800 54px "JetBrains Mono", monospace';
    ctx.fillStyle = BEDTIME_COLORS.emerald;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('23 : 30 PM · 安心关灯', BEDTIME_WIDTH * 0.5, 158);

    // Center tranquil scene: Sleeping character + peaceful healing battery + phone sleeping across the room!
    drawPanelCard(ctx, 210, 225, 1500, 445, 'rgba(52, 211, 153, 0.42)');

    // Far right: phone peacefully off
    drawPhoneFeedScreen(ctx, 1455, 315, 130, 220, sec, false, '');
    ctx.font = '700 25px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMuted;
    ctx.textAlign = 'center';
    ctx.fillText('手机在三米外安静充电', 1520, 575);

    // Center: Character sleeping soundly
    drawSleepyViewer(ctx, 885, 455, 1.35, sec, 'sleeping');
    ctx.font = '700 30px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.emerald;
    ctx.fillText('这一刻真正归你，也在真的回血', 885, 610);

    // Left: Battery smoothly climbing cleanly toward 86%
    const finalBat = lerp(42, 88, clamp01((sec - 202) / 11));
    drawBatteryMeter(
      ctx,
      340,
      305,
      165,
      265,
      finalBat,
      '睡眠修复中',
      BEDTIME_COLORS.emerald,
      sec,
      true
    );

    ctx.restore();
  }

  // Final Credits / Sources Card (214 - 225s)
  const credIn = smoothstep(213.6, 214.8, sec);
  if (isCredits || credIn > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * credIn;

    drawPanelCard(
      ctx,
      260,
      195,
      1400,
      515,
      'rgba(229, 184, 91, 0.45)',
      'rgba(10, 14, 32, 0.92)',
      28
    );

    ctx.font = '900 48px "Noto Serif SC", "Songti SC", serif';
    ctx.fillStyle = BEDTIME_COLORS.goldBright;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('把最宝贵的自由，留给清醒时的自己', BEDTIME_WIDTH * 0.5, 285);

    ctx.strokeStyle = 'rgba(229, 184, 91, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(520, 345);
    ctx.lineTo(1400, 345);
    ctx.stroke();

    ctx.font = '600 27px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.fillText(
      '科普依据：睡眠双过程调节模型 · 时间贴现效应 · 睡前拖延研究',
      BEDTIME_WIDTH * 0.5,
      410
    );

    ctx.font = 'italic 25px Georgia, "Times New Roman", serif';
    ctx.fillStyle = BEDTIME_COLORS.textSub;
    ctx.fillText(
      'Floor M. Kroese et al., "Bedtime procrastination", Frontiers in Psychology (2014)',
      BEDTIME_WIDTH * 0.5,
      462
    );

    ctx.font = '600 25px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMuted;
    ctx.fillText(
      '免责声明：本片为日常生活心理现象科普动画；若长期严重失眠，请及时就医',
      BEDTIME_WIDTH * 0.5,
      535
    );

    drawPillText(
      ctx,
      BEDTIME_WIDTH * 0.5,
      625,
      '@VibePlay 出品 · 祝你今晚睡个好觉',
      '#0F172A',
      BEDTIME_COLORS.goldBright,
      BEDTIME_COLORS.goldBright,
      28
    );

    ctx.restore();
  }

  ctx.restore();
}
