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

export function drawAct1HookAndTitle(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Phase A: 0 - 15.2s Late Night Bedroom Hook
  const hookAlpha = alpha * (1 - smoothstep(14.5, 15.6, sec));
  if (hookAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = hookAlpha;

    // Top-center digital clock pill
    ctx.font = '800 54px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('01 : 38 AM', BEDTIME_WIDTH * 0.5, 152);

    drawPillText(
      ctx,
      BEDTIME_WIDTH * 0.5,
      206,
      '明早 07:00 闹钟倒计时：仅剩 5 小时',
      BEDTIME_COLORS.goldBright,
      'rgba(229, 184, 91, 0.14)',
      'rgba(229, 184, 91, 0.42)',
      26
    );

    // Left panel: Draining physical battery meter
    drawPanelCard(ctx, 180, 260, 360, 415, 'rgba(244, 63, 94, 0.35)');
    const batPct = lerp(9, 5, clamp01(sec / 14));
    drawBatteryMeter(
      ctx,
      275,
      305,
      170,
      280,
      batPct,
      '身体剩余电量',
      BEDTIME_COLORS.crimson,
      sec,
      false
    );

    // Center hero stage: Sleepy viewer + glowing scrolling phone
    drawPanelCard(ctx, 590, 260, 740, 415, 'rgba(125, 211, 252, 0.3)');
    const isStartled = sec >= 6.4 && sec <= 7.8;
    drawSleepyViewer(
      ctx,
      835,
      432,
      1.08,
      sec,
      isStartled ? 'startled' : 'scrolling'
    );

    // Phone held to the right of the character
    drawPhoneFeedScreen(ctx, 1020, 300, 195, 340, sec, true, '01:38');

    // Animated thumb swipe gesture + popping dopamine sparks
    const swipeCycle = sec % 1.45;
    const swipeUp = swipeCycle > 1.05 ? easeInOutCubic((swipeCycle - 1.05) / 0.35) : 0;
    const thumbY = lerp(575, 455, swipeUp);
    ctx.save();
    ctx.beginPath();
    ctx.arc(1120, thumbY, 20, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(252, 211, 77, 0.85)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    // Upward swipe trail arrow
    if (swipeCycle > 0.95) {
      ctx.beginPath();
      ctx.moveTo(1120, 575);
      ctx.lineTo(1120, thumbY - 22);
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.75)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();

    // Status pill inside center card
    drawPillText(
      ctx,
      835,
      625,
      isStartled ? '坏了，明天还要早起！' : '大拇指：再看最后一条',
      isStartled ? BEDTIME_COLORS.crimson : BEDTIME_COLORS.orange,
      isStartled ? 'rgba(244, 63, 94, 0.16)' : 'rgba(251, 146, 60, 0.16)',
      isStartled ? 'rgba(244, 63, 94, 0.5)' : 'rgba(251, 146, 60, 0.5)',
      26
    );

    // Right card: Alarm warning flash -> overruled by "Just one more"
    drawPanelCard(
      ctx,
      1380,
      260,
      360,
      415,
      isStartled ? 'rgba(244, 63, 94, 0.7)' : 'rgba(251, 146, 60, 0.35)'
    );
    const alarmRing = isStartled ? Math.sin(sec * 36) * 8 : 0;
    ctx.save();
    ctx.translate(1560 + alarmRing, 395);
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.fillStyle = isStartled
      ? 'rgba(244, 63, 94, 0.22)'
      : 'rgba(251, 146, 60, 0.12)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = isStartled
      ? BEDTIME_COLORS.crimson
      : BEDTIME_COLORS.gold;
    ctx.stroke();

    ctx.font = '800 34px "JetBrains Mono", monospace';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('07:00', 0, 2);
    ctx.restore();

    ctx.font = '700 30px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.fillText(
      sec < 8.4 ? '早起闹钟警告' : '理智：该睡了吧？',
      1560,
      515
    );

    drawPillText(
      ctx,
      1560,
      588,
      sec < 8.4 ? '仅剩 5 小时睡眠' : '手：先划完这条再说',
      sec < 8.4 ? BEDTIME_COLORS.crimson : BEDTIME_COLORS.goldBright,
      'rgba(15, 23, 42, 0.85)',
      sec < 8.4 ? 'rgba(244, 63, 94, 0.5)' : 'rgba(252, 211, 77, 0.45)',
      25
    );

    ctx.restore();
  }

  // Phase B: 15.2 - 21.0s Title Card
  const titleIn = smoothstep(14.9, 16.0, sec);
  const titleOut = 1 - smoothstep(20.1, 21.1, sec);
  const titleAlpha = alpha * titleIn * titleOut;
  if (titleAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = titleAlpha;

    // Subtle glowing gold halo behind title
    const halo = ctx.createRadialGradient(
      BEDTIME_WIDTH * 0.5,
      430,
      20,
      BEDTIME_WIDTH * 0.5,
      430,
      520
    );
    halo.addColorStop(0, 'rgba(229, 184, 91, 0.16)');
    halo.addColorStop(1, 'rgba(6, 7, 18, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 120, BEDTIME_WIDTH, 680);

    // Kicker label
    ctx.font = '700 28px "JetBrains Mono", "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.gold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('V I B E  知  识  大  赏', BEDTIME_WIDTH * 0.5, 290);

    // Subtle divider lines beside kicker
    ctx.strokeStyle = 'rgba(229, 184, 91, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(640, 290);
    ctx.lineTo(770, 290);
    ctx.moveTo(1150, 290);
    ctx.lineTo(1280, 290);
    ctx.stroke();

    // Main serif title
    const floatY = (1 - easeOutCubic(titleIn)) * 18;
    ctx.font = '900 78px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
    ctx.fillStyle = BEDTIME_COLORS.goldBright;
    ctx.shadowColor = 'rgba(252, 211, 77, 0.28)';
    ctx.shadowBlur = 24;
    ctx.fillText('《为什么越困，越舍不得睡？》', BEDTIME_WIDTH * 0.5, 405 + floatY);
    ctx.shadowBlur = 0;

    // White colloquial subtitle
    ctx.font = '700 38px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMain;
    ctx.fillText(
      '半夜一两点，到底是谁在按住你的手？',
      BEDTIME_WIDTH * 0.5,
      505 + floatY
    );

    // English italic subtitle
    ctx.font = 'italic 28px Georgia, "Times New Roman", serif';
    ctx.fillStyle = BEDTIME_COLORS.textSub;
    ctx.fillText(
      'Revenge Bedtime Procrastination · Why We Scroll Until 2 A.M.',
      BEDTIME_WIDTH * 0.5,
      565 + floatY
    );

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct2StolenDay(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Section header
  ctx.font = '800 40px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillStyle = BEDTIME_COLORS.textMain;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    sec < 37.5
      ? '先算一笔账：今天这 16 个小时，到底归谁？'
      : '22:30 房门一关，深夜才终于「只属于你」',
    BEDTIME_WIDTH * 0.5,
    158
  );

  // Full 24h Day Bar: 07:00 -> 01:30 (18.5 hours span)
  const barX = 160;
  const barY = 235;
  const barW = 1600;
  const barH = 114;

  // Outer empty track
  drawPanelCard(
    ctx,
    barX,
    barY,
    barW,
    barH,
    'rgba(148, 163, 184, 0.35)',
    'rgba(15, 23, 42, 0.9)',
    18
  );

  // 5 stolen blocks filling 07:00 to 22:30 (15.5h / 18.5h = 83.8% of bar width!)
  const blocks = [
    { label: '挤地铁', hours: 1.5, dropSec: 23.0, color: '#64748B' },
    { label: '干活/上课', hours: 3.5, dropSec: 25.0, color: '#475569' },
    { label: '加班/盯屏', hours: 6.0, dropSec: 27.5, color: '#BE123C' },
    { label: '堵车/做饭', hours: 2.0, dropSec: 30.0, color: '#9F1239' },
    { label: '回消息/琐事', hours: 2.5, dropSec: 32.5, color: '#E11D48' },
  ];

  const totalHoursSpan = 18.5; // 07:00 to 01:30
  let curX = barX + 6;
  const innerH = barH - 12;
  const innerY = barY + 6;

  let stolenCountedHours = 0;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const bw = (b.hours / totalHoursSpan) * (barW - 12) - 4;
    const appear = easeOutCubic(clamp01((sec - b.dropSec) / 0.8));

    if (appear > 0.01) {
      stolenCountedHours += b.hours * appear;
      const dropOffset = (1 - appear) * -55;
      ctx.save();
      ctx.globalAlpha = alpha * appear;
      ctx.beginPath();
      ctx.roundRect(curX, innerY + dropOffset, bw, innerH, 12);
      ctx.fillStyle = b.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.stroke();

      // Label inside block
      ctx.font = '700 26px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.label, curX + bw * 0.5, innerY + innerH * 0.5 + dropOffset);
      ctx.restore();
    }
    curX += bw + 4;
  }

  // Rightmost 22:30 -> 01:30 chamber (3.0 hours = remaining ~255px)
  const nightX = curX + 4;
  const nightW = barX + barW - 6 - nightX;
  const doorProgress = easeOutCubic(clamp01((sec - 37.5) / 1.4));

  if (doorProgress > 0.01) {
    ctx.save();
    // Warm golden glow inside midnight freedom block
    const gGlow = ctx.createRadialGradient(
      nightX + nightW * 0.5,
      innerY + innerH * 0.5,
      10,
      nightX + nightW * 0.5,
      innerY + innerH * 0.5,
      nightW * 0.9
    );
    gGlow.addColorStop(0, 'rgba(252, 211, 77, 0.95)');
    gGlow.addColorStop(1, 'rgba(251, 146, 60, 0.72)');

    ctx.beginPath();
    ctx.roundRect(nightX, innerY, nightW, innerH, 12);
    ctx.fillStyle = gGlow;
    ctx.globalAlpha = alpha * doorProgress;
    ctx.fill();

    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★ 只归我', nightX + nightW * 0.5, innerY + innerH * 0.5);
    ctx.restore();
  }

  // Shutting bedroom door divider at 22:30 seam
  if (sec >= 36.8) {
    const slam = easeOutCubic(clamp01((sec - 36.8) / 0.7));
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(nightX - 9, barY - 12, 12, (barH + 22) * slam, 6);
    ctx.fillStyle = BEDTIME_COLORS.goldBright;
    ctx.fill();
    ctx.font = '700 24px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.goldBright;
    ctx.textAlign = 'center';
    ctx.fillText('关门 · 隔绝外界', nightX - 4, barY - 28);
    ctx.restore();
  }

  // Time ticks along bottom of bar
  const ticks = [
    { label: '07:00 起床', frac: 0 },
    { label: '12:00 午饭', frac: 5 / 18.5 },
    { label: '18:30 下班', frac: 11.5 / 18.5 },
    { label: '22:30 到点', frac: 15.5 / 18.5 },
    { label: '01:30 熬夜', frac: 1.0 },
  ];
  ctx.font = '600 24px "JetBrains Mono", "Noto Sans SC", sans-serif';
  ctx.fillStyle = BEDTIME_COLORS.textSub;
  ctx.textBaseline = 'top';
  for (const tk of ticks) {
    const tx = barX + tk.frac * barW;
    ctx.textAlign =
      tk.frac === 0 ? 'left' : tk.frac === 1 ? 'right' : 'center';
    ctx.fillText(tk.label, tx, barY + barH + 16);
  }

  // Lower Comparison Twin Cards (y = 435..675)
  const cardAlpha = easeOutCubic(clamp01((sec - 23.0) / 1.0));
  ctx.save();
  ctx.globalAlpha = alpha * cardAlpha;

  // Left card: Time owned by everyone else
  drawPanelCard(ctx, 210, 435, 690, 235, 'rgba(244, 63, 94, 0.45)');
  ctx.font = '700 30px "Noto Sans SC", sans-serif';
  ctx.fillStyle = BEDTIME_COLORS.textSub;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('老板、生活、杂事占走的时间', 555, 488);

  ctx.font = '900 72px "JetBrains Mono", sans-serif';
  ctx.fillStyle = BEDTIME_COLORS.crimson;
  ctx.fillText(`${stolenCountedHours.toFixed(1)} 小时`, 555, 565);

  ctx.font = '600 26px "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#FDA4AF';
  ctx.fillText('连回消息都在替别人打工', 555, 630);

  // Right card: Time truly belonging to YOU
  const reclaimed = sec >= 37.5;
  drawPanelCard(
    ctx,
    1020,
    435,
    690,
    235,
    reclaimed ? 'rgba(252, 211, 77, 0.72)' : 'rgba(148, 163, 184, 0.35)'
  );
  ctx.font = '700 30px "Noto Sans SC", sans-serif';
  ctx.fillStyle = BEDTIME_COLORS.textSub;
  ctx.fillText('真正没人管你、只属于你的时间', 1365, 488);

  if (!reclaimed) {
    ctx.font = '900 72px "JetBrains Mono", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMuted;
    ctx.fillText('0 分钟', 1365, 565);
    ctx.font = '600 26px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.textMuted;
    ctx.fillText('所以总觉得今天还没真正过完', 1365, 630);
  } else {
    const mins = Math.round(lerp(15, 180, clamp01((sec - 37.5) / 6.0)));
    ctx.font = '900 66px "Noto Sans SC", "JetBrains Mono", sans-serif';
    ctx.fillStyle = BEDTIME_COLORS.goldBright;
    ctx.fillText(`半夜 ${mins} 分钟`, 1365, 565);

    const fastFwd = sec >= 43.2;
    drawPillText(
      ctx,
      1365,
      630,
      fastFwd ? '现在闭眼 = 一秒快进到明天 >>' : '只有这会儿，地球归你管',
      '#0F172A',
      BEDTIME_COLORS.goldBright,
      BEDTIME_COLORS.goldBright,
      25
    );
  }

  ctx.restore();
  ctx.restore();
}
