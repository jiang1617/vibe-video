import {
  clamp01,
  drawBrainBuddy,
  drawPanelCard,
  drawPillText,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
} from '../canvasHelpers';
import { BEDTIME_COLORS, BEDTIME_WIDTH } from '../constants';

export function drawAct3BrainFight(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const isArenaPhase = sec >= 70.5;

  if (!isArenaPhase) {
    // Phase 1 (54 - 70.5s): Meet the two little characters inside your head
    const introIn = easeOutCubic(clamp01((sec - 54.0) / 0.8));
    const introOut = 1 - smoothstep(69.6, 70.6, sec);
    ctx.save();
    ctx.globalAlpha = alpha * introIn * introOut;

    ctx.font = '800 40px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('到半夜，脑子里有两个小人在抢方向盘', BEDTIME_WIDTH * 0.5, 158);

    // Left Card: Careful Blue (Planner)
    const bluePop = easeOutCubic(clamp01((sec - 59.5) / 0.8));
    drawPanelCard(
      ctx,
      190,
      225,
      690,
      445,
      `rgba(56, 189, 248, ${(0.25 + 0.45 * bluePop).toFixed(2)})`
    );
    drawBrainBuddy(ctx, 370, 415, 1.45, sec, 'blue', 'strong');

    ctx.font = '900 42px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.blueBright;
    ctx.textAlign = 'left';
    ctx.fillText('管事小蓝', 500, 325);

    ctx.font = '600 29px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.fillText('· 负责操心明早起不来', 500, 395);
    ctx.fillText('· 管住手、踩住刹车', 500, 445);

    drawPillText(
      ctx,
      535,
      585,
      '白天的绝对老大',
      '#0F172A',
      BEDTIME_COLORS.blueBright,
      BEDTIME_COLORS.blueBright,
      26
    );

    // Center VS badge
    ctx.font = '900 48px "JetBrains Mono", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.goldBright;
    ctx.textAlign = 'center';
    ctx.fillText('VS', BEDTIME_WIDTH * 0.5, 445);

    // Right Card: Playful Orange (Impulse)
    const orangePop = easeOutCubic(clamp01((sec - 64.8) / 0.8));
    drawPanelCard(
      ctx,
      1040,
      225,
      690,
      445,
      `rgba(251, 146, 60, ${(0.25 + 0.5 * orangePop).toFixed(2)})`
    );
    drawBrainBuddy(ctx, 1220, 415, 1.45, sec, 'orange', 'party');

    ctx.font = '900 42px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.orange;
    ctx.textAlign = 'left';
    ctx.fillText('贪玩小橙', 1350, 325);

    ctx.font = '600 29px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.fillText('· 不管明天死活', 1350, 395);
    ctx.fillText('· 只管这一秒爽不爽！', 1350, 445);

    drawPillText(
      ctx,
      1385,
      585,
      '深夜的头号刺头',
      '#0F172A',
      BEDTIME_COLORS.orange,
      BEDTIME_COLORS.orange,
      26
    );

    ctx.restore();
  } else {
    // Phase 2 (70.5 - 92s): Same-format comparison: Noon vs 1 AM
    const a2 = easeOutCubic(clamp01((sec - 70.5) / 0.7));
    ctx.save();
    ctx.globalAlpha = alpha * a2;

    ctx.font = '800 38px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      sec < 82.0
        ? '同一对大脑搭档：为什么白天管得住，半夜就失灵？'
        : '真相：负责踩刹车的小蓝，半夜先「电量归零睡着了」',
      BEDTIME_WIDTH * 0.5,
      154
    );

    // LEFT ARENA: Noon 12:00 (Blue at 95%, holds back Orange effortlessly)
    drawPanelCard(ctx, 150, 210, 770, 470, 'rgba(56, 189, 248, 0.45)');
    drawPillText(
      ctx,
      535,
      252,
      '白天 12:00 · 小蓝满电压制',
      '#0F172A',
      BEDTIME_COLORS.blueBright,
      BEDTIME_COLORS.blueBright,
      26
    );

    // Energy bar for Blue (Noon)
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.beginPath();
    ctx.roundRect(220, 305, 240, 26, 13);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(223, 308, 224, 20, 10);
    ctx.fillStyle = BEDTIME_COLORS.emerald;
    ctx.fill();
    ctx.font = '800 24px "JetBrains Mono", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.emerald;
    ctx.textAlign = 'center';
    ctx.fillText('管事电量 95%', 340, 355);

    drawBrainBuddy(ctx, 340, 470, 1.28, sec, 'blue', 'strong');

    // Strong blue barrier wall holding back Orange
    ctx.beginPath();
    ctx.roundRect(495, 360, 18, 220, 9);
    ctx.fillStyle = BEDTIME_COLORS.blueBright;
    ctx.fill();

    drawBrainBuddy(ctx, 680, 480, 1.05, sec, 'orange', 'held_back');
    ctx.font = '700 26px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textSub;
    ctx.fillText('稳稳按住：继续干活', 535, 628);

    // RIGHT ARENA: 01:00 AM (Blue battery drains 60% -> 4%, passes out! Orange hijacks!)
    const drainT = clamp01((sec - 74.5) / 7.5);
    const blueBat = Math.round(lerp(58, 3, easeOutCubic(drainT)));
    const takeover = sec >= 82.0;

    drawPanelCard(
      ctx,
      1000,
      210,
      770,
      470,
      takeover ? 'rgba(251, 146, 60, 0.72)' : 'rgba(148, 163, 184, 0.38)'
    );

    drawPillText(
      ctx,
      1385,
      252,
      takeover ? '凌晨 01:00 · 贪玩小鬼抢走方向盘！' : '忍耐一整天后 · 小蓝电量狂掉',
      '#0F172A',
      takeover ? BEDTIME_COLORS.orange : BEDTIME_COLORS.goldBright,
      takeover ? BEDTIME_COLORS.orange : BEDTIME_COLORS.goldBright,
      26
    );

    // Energy bar for Blue (Night)
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.beginPath();
    ctx.roundRect(1070, 305, 240, 26, 13);
    ctx.fill();
    const fillW = Math.max(12, 234 * (blueBat / 100));
    ctx.beginPath();
    ctx.roundRect(1073, 308, fillW, 20, 10);
    ctx.fillStyle = blueBat > 20 ? BEDTIME_COLORS.gold : BEDTIME_COLORS.crimson;
    ctx.fill();

    ctx.font = '800 24px "JetBrains Mono", sans-serif';
    ctx.fillStyle = blueBat > 20 ? BEDTIME_COLORS.goldBright : BEDTIME_COLORS.crimson;
    ctx.textAlign = 'center';
    ctx.fillText(
      takeover ? '已累趴 3% (断电)' : `管事电量 ${blueBat}%`,
      1190,
      355
    );

    drawBrainBuddy(
      ctx,
      1190,
      takeover ? 495 : 475,
      1.2,
      sec,
      'blue',
      takeover ? 'exhausted' : 'strong'
    );

    // Barrier shatters/disappears after takeover, Orange leaps center-right pressing big button!
    if (!takeover) {
      ctx.beginPath();
      ctx.roundRect(1345, 375, 14, 195, 7);
      ctx.fillStyle = `rgba(125, 211, 252, ${(1 - drainT * 0.7).toFixed(2)})`;
      ctx.fill();
      drawBrainBuddy(ctx, 1545, 480, 1.12, sec, 'orange', 'held_back');
    } else {
      const jumpIn = easeOutCubic(clamp01((sec - 82.0) / 0.6));
      const ox = lerp(1545, 1455, jumpIn);
      drawBrainBuddy(ctx, ox, 455, 1.32, sec, 'orange', 'party');

      // Giant orange play button being slammed
      const pulse = 1 + 0.06 * Math.sin(sec * 8);
      ctx.save();
      ctx.translate(1655, 505);
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.roundRect(-90, -40, 180, 80, 40);
      ctx.fillStyle = BEDTIME_COLORS.orange;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.font = '800 28px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('▶ 再刷一条', 0, 1);
      ctx.restore();
    }

    ctx.font = '700 26px "Noto Sans SC", sans-serif';
    ctx.fillStyle = takeover ? BEDTIME_COLORS.goldBright : BEDTIME_COLORS.textSub;
    ctx.textAlign = 'center';
    ctx.fillText(
      takeover
        ? '白天发誓 11 点睡 → 半夜全不算数！'
        : '做选择、忍脾气都在偷走小蓝的电',
      1385,
      628
    );

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct4TimeMagnifier(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const isBlindBoxPhase = sec >= 115.5;

  if (!isBlindBoxPhase) {
    // Phase 1 (92 - 115.5s): No formulas — pure visual perspective illusion (Afternoon vs 1 AM)
    const out1 = 1 - smoothstep(114.8, 115.8, sec);
    ctx.save();
    ctx.globalAlpha = alpha * out1;

    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      sec < 103.5
        ? '大脑里藏着一只偏心眼的「近视放大镜」'
        : '距离差了几个小时，东西在脑子里的大小竟然翻了个个儿！',
      BEDTIME_WIDTH * 0.5,
      154
    );

    // Top row: Afternoon 16:00 view (Far away = Clear rational comparison!)
    const row1In = easeOutCubic(clamp01((sec - 93.5) / 0.8));
    ctx.save();
    ctx.globalAlpha = alpha * out1 * row1In;
    drawPanelCard(ctx, 180, 205, 1560, 205, 'rgba(56, 189, 248, 0.35)');

    drawPillText(
      ctx,
      365,
      308,
      '下午 16:00 回头看',
      '#0F172A',
      BEDTIME_COLORS.blueBright,
      BEDTIME_COLORS.blueBright,
      26
    );

    // Small candy (stay up 1h fun)
    ctx.beginPath();
    ctx.arc(760, 290, 28, 0, Math.PI * 2);
    ctx.fillStyle = BEDTIME_COLORS.orange;
    ctx.fill();
    ctx.font = '700 26px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.orange;
    ctx.textAlign = 'center';
    ctx.fillText('半夜多刷会手机', 760, 360);

    // Less-than sign
    ctx.font = '900 54px "JetBrains Mono", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textSub;
    ctx.fillText('<', 1020, 305);

    // Big gold coin (Tomorrow fresh energy!)
    ctx.beginPath();
    ctx.arc(1340, 288, 60, 0, Math.PI * 2);
    ctx.fillStyle = BEDTIME_COLORS.emerald;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();
    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#0F172A';
    ctx.fillText('精神', 1340, 288);

    ctx.font = '700 28px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.emerald;
    ctx.fillText('明早神清气爽（血赚）', 1340, 376);
    ctx.restore();

    // Bottom row: Midnight 01:00 view (Zoomed right up to the candy -> Giant Candy vs Tiny Sesame!)
    const zoomPhase = clamp01((sec - 103.5) / 5.5);
    const zoomEase = easeInOutCubic(zoomPhase);
    const candyR = lerp(32, 92, zoomEase);
    const futureR = lerp(56, 17, zoomEase);

    const row2In = easeOutCubic(clamp01((sec - 102.0) / 0.8));
    ctx.save();
    ctx.globalAlpha = alpha * out1 * row2In;
    drawPanelCard(
      ctx,
      180,
      440,
      1560,
      245,
      zoomPhase > 0.3
        ? 'rgba(251, 146, 60, 0.7)'
        : 'rgba(148, 163, 184, 0.3)'
    );

    drawPillText(
      ctx,
      365,
      562,
      '凌晨 01:00 贴脸看',
      '#0F172A',
      BEDTIME_COLORS.orange,
      BEDTIME_COLORS.orange,
      26
    );

    // Giant glowing "Instant Candy" blowing up right in front of your eyes!
    const gCandy = ctx.createRadialGradient(760, 540, 10, 760, 540, candyR * 1.4);
    gCandy.addColorStop(0, 'rgba(252, 211, 77, 0.45)');
    gCandy.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = gCandy;
    ctx.beginPath();
    ctx.arc(760, 540, candyR * 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(760, 540, candyR, 0, Math.PI * 2);
    ctx.fillStyle = BEDTIME_COLORS.orange;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = BEDTIME_COLORS.goldBright;
    ctx.stroke();

    ctx.font = '800 30px "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'center';
    ctx.fillText('现在就能爽', 760, 540);

    ctx.font = '700 26px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.goldBright;
    ctx.fillText('伸手就吃到 → 视觉暴涨 10 倍！', 760, 654);

    // Greater-than sign
    ctx.font = '900 54px "JetBrains Mono", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.orange;
    ctx.fillText('>', 1020, 555);

    // Shrinking Tomorrow Pain / Coin -> becomes a tiny sesame seed
    ctx.beginPath();
    ctx.arc(1340, 540, futureR, 0, Math.PI * 2);
    ctx.fillStyle =
      futureR < 30 ? BEDTIME_COLORS.textMuted : BEDTIME_COLORS.emerald;
    ctx.fill();

    ctx.font = '700 28px "Noto Sans SC", sans-serif';
    ctx.fillStyle =
      futureR < 30 ? BEDTIME_COLORS.textMuted : BEDTIME_COLORS.emerald;
    ctx.fillText(
      futureR < 30
        ? '明早痛苦隔了一夜 → 缩成小芝麻'
        : '明早七点的代价',
      1340,
      625
    );

    ctx.restore();
    ctx.restore();
  } else {
    // Phase 2 (115.5 - 128s): Mystery Blind-Box Finger Trap
    const boxIn = easeOutCubic(clamp01((sec - 115.5) / 0.7));
    ctx.save();
    ctx.globalAlpha = alpha * boxIn;

    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '再加上指尖每次上划，都像拆一个「未知盲盒」',
      BEDTIME_WIDTH * 0.5,
      154
    );

    // Four mystery cards lined up left-to-right; first 3 opened = "平平无奇", 4th = glowing "?" bouncing!
    const cards = [
      { title: '第 1 条', status: '一般般', color: '#64748B', openAt: 116.2 },
      { title: '第 2 条', status: '看过了', color: '#64748B', openAt: 118.0 },
      { title: '第 3 条', status: '好无聊', color: '#64748B', openAt: 119.8 },
      { title: '下一条？', status: '说不定特好看！', color: BEDTIME_COLORS.goldBright, openAt: 999 },
    ];

    const startX = 210;
    const gap = 46;
    const cw = 340;
    const ch = 365;

    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      const cx = startX + i * (cw + gap);
      const cy = 210;
      const isMystery = i === 3;
      const pulse = isMystery ? Math.sin(sec * 6.5) * 6 : 0;

      drawPanelCard(
        ctx,
        cx,
        cy + pulse,
        cw,
        ch,
        isMystery ? 'rgba(252, 211, 77, 0.85)' : 'rgba(148, 163, 184, 0.28)',
        isMystery ? 'rgba(30, 27, 75, 0.92)' : 'rgba(15, 23, 42, 0.78)'
      );

      ctx.font = '800 32px "Noto Sans SC", sans-serif';
      ctx.fillStyle = isMystery ? BEDTIME_COLORS.goldBright : BEDTIME_COLORS.textSub;
      ctx.textAlign = 'center';
      ctx.fillText(c.title, cx + cw * 0.5, cy + 56 + pulse);

      if (isMystery) {
        // Big glowing mystery "?" orb
        const qScale = 1 + 0.08 * Math.sin(sec * 7);
        ctx.save();
        ctx.translate(cx + cw * 0.5, cy + 200 + pulse);
        ctx.scale(qScale, qScale);
        ctx.beginPath();
        ctx.arc(0, 0, 74, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(252, 211, 77, 0.18)';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = BEDTIME_COLORS.goldBright;
        ctx.stroke();

        ctx.font = '900 84px "JetBrains Mono", sans-serif';
        ctx.fillStyle = BEDTIME_COLORS.goldBright;
        ctx.textBaseline = 'middle';
        ctx.fillText('?', 0, 4);
        ctx.restore();

        drawPillText(
          ctx,
          cx + cw * 0.5,
          cy + 328 + pulse,
          '赌一把再睡！',
          '#0F172A',
          BEDTIME_COLORS.orange,
          BEDTIME_COLORS.orange,
          26
        );
      } else {
        const opened = sec >= c.openAt;
        ctx.beginPath();
        ctx.arc(cx + cw * 0.5, cy + 200, 62, 0, Math.PI * 2);
        ctx.fillStyle = opened
          ? 'rgba(100, 116, 139, 0.22)'
          : 'rgba(251, 146, 60, 0.18)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = opened ? '#64748B' : BEDTIME_COLORS.gold;
        ctx.stroke();

        ctx.font = '800 32px "Noto Sans SC", sans-serif';
        ctx.fillStyle = opened ? '#94A3B8' : BEDTIME_COLORS.goldBright;
        ctx.textBaseline = 'middle';
        ctx.fillText(opened ? c.status : '?', cx + cw * 0.5, cy + 200);

        ctx.font = '600 25px "Noto Sans SC", sans-serif';
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(opened ? '划走 →' : '加载中', cx + cw * 0.5, cy + 325);
      }
    }

    drawPillText(
      ctx,
      BEDTIME_WIDTH * 0.5,
      648,
      '真正吊住你的不是看过的那几条，是「永远在路上的下一条」',
      BEDTIME_COLORS.goldBright,
      'rgba(15, 23, 42, 0.9)',
      'rgba(252, 211, 77, 0.45)',
      28
    );

    ctx.restore();
  }

  ctx.restore();
}
