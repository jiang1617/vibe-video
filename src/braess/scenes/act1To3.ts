import {
  clamp01,
  drawCityRoadNetwork,
  drawPanelCard,
  drawPillText,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
} from '../canvasHelpers';
import { BRAESS_COLORS, BRAESS_WIDTH } from '../constants';

export function drawAct1HookAndTitle(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Phase A (0 - 15.2s): Two side-by-side navigation maps ("Old 2 roads = 65m" vs "Added 1 shortcut = 81m!")
  const hookOut = 1 - smoothstep(14.5, 15.6, sec);
  if (hookOut > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * hookOut;

    ctx.font = '800 40px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '早高峰导航奇观：多修一条免费高架，怎么反倒更堵？',
      BRAESS_WIDTH * 0.5,
      154
    );

    // Left Card: Before Shortcut (65m smooth green)
    drawPanelCard(ctx, 160, 215, 760, 465, 'rgba(52, 211, 153, 0.45)');
    drawPillText(
      ctx,
      540,
      258,
      '以前：只有南北两条老路',
      '#0F172A',
      BRAESS_COLORS.emerald,
      BRAESS_COLORS.emerald,
      26
    );
    drawCityRoadNetwork(ctx, {
      cx: 540,
      cy: 430,
      w: 500,
      h: 210,
      sec,
      northBridgeMin: 20,
      southBridgeMin: 20,
      wideRoadMin: 45,
      shortcutMin: 1,
      showShortcut: false,
      shortcutBuildPct: 0,
      shortcutMode: 'none',
      trafficPattern: 'split',
      jamRatio: 0,
      hideLabels: true,
    });
    drawPillText(
      ctx,
      540,
      625,
      '导航预估：65 分钟准时到达',
      '#0F172A',
      BRAESS_COLORS.emerald,
      '#FFFFFF',
      27
    );

    // Right Card: After Shortcut (81m jammed crimson!)
    drawPanelCard(ctx, 1000, 215, 760, 465, 'rgba(244, 63, 94, 0.58)');
    drawPillText(
      ctx,
      1380,
      258,
      '修完：中间多加一条大高架',
      '#FFFFFF',
      BRAESS_COLORS.crimson,
      BRAESS_COLORS.crimson,
      26
    );
    const jamRise = clamp01((sec - 2.0) / 5.5);
    drawCityRoadNetwork(ctx, {
      cx: 1380,
      cy: 430,
      w: 500,
      h: 210,
      sec,
      northBridgeMin: Math.round(lerp(20, 40, jamRise)),
      southBridgeMin: Math.round(lerp(20, 40, jamRise)),
      wideRoadMin: 45,
      shortcutMin: 1,
      showShortcut: true,
      shortcutBuildPct: 1,
      shortcutMode: 'gold',
      trafficPattern: 'all_shortcut',
      jamRatio: jamRise,
      hideLabels: true,
    });
    const navMin = Math.round(lerp(65, 81, jamRise));
    drawPillText(
      ctx,
      1380,
      625,
      `全城爆红：${navMin} 分钟（反而慢 ${navMin - 65} 分！）`,
      '#FFFFFF',
      BRAESS_COLORS.crimson,
      '#FDA4AF',
      27
    );

    ctx.restore();
  }

  // Phase B (15.2 - 21.0s): Signature Vibe Title Card
  const tIn = smoothstep(14.9, 16.0, sec);
  const tOut = 1 - smoothstep(20.1, 21.1, sec);
  const titleAlpha = alpha * tIn * tOut;
  if (titleAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = titleAlpha;

    const halo = ctx.createRadialGradient(
      BRAESS_WIDTH * 0.5,
      430,
      20,
      BRAESS_WIDTH * 0.5,
      430,
      540
    );
    halo.addColorStop(0, 'rgba(229, 184, 91, 0.16)');
    halo.addColorStop(1, 'rgba(5, 7, 18, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 120, BRAESS_WIDTH, 680);

    ctx.font = '700 28px "JetBrains Mono", "Noto Sans SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.gold;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('V I B E  知  识  大  赏', BRAESS_WIDTH * 0.5, 290);

    ctx.strokeStyle = 'rgba(229, 184, 91, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(640, 290);
    ctx.lineTo(770, 290);
    ctx.moveTo(1150, 290);
    ctx.lineTo(1280, 290);
    ctx.stroke();

    const floatY = (1 - easeOutCubic(tIn)) * 18;
    ctx.font = '900 74px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
    ctx.fillStyle = BRAESS_COLORS.goldBright;
    ctx.shadowColor = 'rgba(252, 211, 77, 0.28)';
    ctx.shadowBlur = 24;
    ctx.fillText('《多修一条路，为什么反而更堵了？》', BRAESS_WIDTH * 0.5, 405 + floatY);
    ctx.shadowBlur = 0;

    ctx.font = '700 36px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.textMain;
    ctx.fillText(
      '修路越修越慢，全世界居然真的干过拆桥治堵',
      BRAESS_WIDTH * 0.5,
      505 + floatY
    );

    ctx.font = 'italic 28px Georgia, "Times New Roman", serif';
    ctx.fillStyle = BRAESS_COLORS.textSub;
    ctx.fillText(
      "Braess's Paradox · When Adding a Road Makes Everyone Late",
      BRAESS_WIDTH * 0.5,
      565 + floatY
    );

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct2OldRoads(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.textMain;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    sec < 38.5
      ? '先认识一下：城市老路只有「大宽路」和「老窄桥」'
      : '以前两路各走两千辆车：所有人稳稳 65 分钟到',
    BRAESS_WIDTH * 0.5,
    154
  );

  // Left hero: City diamond map running split equilibrium cleanly
  drawPanelCard(ctx, 150, 210, 1080, 470, 'rgba(52, 211, 153, 0.35)');
  drawCityRoadNetwork(ctx, {
    cx: 690,
    cy: 430,
    w: 760,
    h: 290,
    sec,
    northBridgeMin: 20,
    southBridgeMin: 20,
    wideRoadMin: 45,
    shortcutMin: 1,
    showShortcut: false,
    shortcutBuildPct: 0,
    shortcutMode: 'none',
    trafficPattern: 'split',
    jamRatio: 0,
    hideLabels: false,
  });

  // Right card: Two plain rules + Commute Timer
  drawPanelCard(ctx, 1270, 210, 500, 470, 'rgba(125, 211, 252, 0.32)');

  drawPillText(
    ctx,
    1520,
    260,
    '老城两条路的脾气',
    '#0F172A',
    BRAESS_COLORS.cyanBright,
    BRAESS_COLORS.cyanBright,
    26
  );

  // Rule 1
  drawPanelCard(
    ctx,
    1305,
    305,
    430,
    102,
    'rgba(52, 211, 153, 0.45)',
    'rgba(16, 185, 129, 0.10)',
    16
  );
  ctx.font = '800 26px "Noto Sans SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.emerald;
  ctx.textAlign = 'left';
  ctx.fillText('1. 大宽路：稳稳 45 分钟', 1330, 342);
  ctx.font = '600 23px "Noto Sans SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.textSub;
  ctx.fillText('车道贼宽，车再多也不会塞', 1330, 380);

  // Rule 2
  const r2Highlight = sec >= 44.5;
  drawPanelCard(
    ctx,
    1305,
    425,
    430,
    102,
    r2Highlight ? 'rgba(252, 211, 77, 0.72)' : 'rgba(148, 163, 184, 0.32)',
    r2Highlight ? 'rgba(252, 211, 77, 0.10)' : 'rgba(15, 23, 42, 0.5)',
    16
  );
  ctx.font = '800 26px "Noto Sans SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.goldBright;
  ctx.fillText('2. 老窄桥：人一多就堵', 1330, 462);
  ctx.font = '600 23px "Noto Sans SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.textSub;
  ctx.fillText('2000辆=20分  |  4000辆=40分', 1330, 500);

  // Total clock box
  ctx.font = '700 24px "Noto Sans SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.textMuted;
  ctx.textAlign = 'center';
  ctx.fillText('当前每人通勤耗时（20 + 45）', 1520, 562);

  ctx.font = '900 54px "JetBrains Mono", "Noto Sans SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.emerald;
  ctx.fillText('65 分钟', 1520, 622);

  ctx.restore();
}

export function drawAct3ShortcutCollapse(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const buildPct = easeInOutCubic(clamp01((sec - 57.5) / 3.0));
  const collapsePct = easeInOutCubic(clamp01((sec - 81.5) / 11.5));

  const nBridge = lerp(20, 40, collapsePct);
  const sBridge = lerp(20, 40, collapsePct);
  const totalViaShortcut = Math.round(nBridge + 1 + sBridge);

  ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.textMain;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    sec < 70.0
      ? '市长剪彩！中间新增一座「只要 1 分钟」的超级跨线桥'
      : sec < 85.0
        ? '第一波聪明人一算账：20 + 1 + 20 = 才 41 分钟，冲啊！'
        : '全城 4000 辆车抢走近道 → 两座窄桥同时塞翻倍，全员 81 分钟！',
    BRAESS_WIDTH * 0.5,
    154
  );

  drawPanelCard(
    ctx,
    150,
    210,
    1080,
    470,
    collapsePct > 0.5 ? 'rgba(244, 63, 94, 0.58)' : 'rgba(252, 211, 77, 0.55)'
  );
  drawCityRoadNetwork(ctx, {
    cx: 690,
    cy: 430,
    w: 760,
    h: 290,
    sec,
    northBridgeMin: nBridge,
    southBridgeMin: sBridge,
    wideRoadMin: 45,
    shortcutMin: 1,
    showShortcut: true,
    shortcutBuildPct: buildPct,
    shortcutMode: 'gold',
    trafficPattern: sec >= 69.0 ? 'all_shortcut' : 'split',
    jamRatio: collapsePct,
    hideLabels: false,
  });

  // Right Live Calculation & Verdict Panel
  drawPanelCard(
    ctx,
    1270,
    210,
    500,
    470,
    collapsePct > 0.5 ? 'rgba(244, 63, 94, 0.65)' : 'rgba(252, 211, 77, 0.48)'
  );

  drawPillText(
    ctx,
    1520,
    260,
    collapsePct > 0.5 ? '结果：所有人被塞死了！' : '司机的聪明小算盘',
    collapsePct > 0.5 ? '#FFFFFF' : '#0F172A',
    collapsePct > 0.5 ? BRAESS_COLORS.crimson : BRAESS_COLORS.goldBright,
    collapsePct > 0.5 ? '#FDA4AF' : '#FFFFFF',
    26
  );

  // Dynamic segment arithmetic breakdown in huge clear rows
  ctx.textAlign = 'left';
  const rows = [
    { name: '① 先过北窄桥', val: `${Math.round(nBridge)} 分`, col: collapsePct > 0.4 ? BRAESS_COLORS.crimson : BRAESS_COLORS.emerald },
    { name: '② 跨上超级新桥', val: '1 分', col: BRAESS_COLORS.goldBright },
    { name: '③ 再过南窄桥', val: `${Math.round(sBridge)} 分`, col: collapsePct > 0.4 ? BRAESS_COLORS.crimson : BRAESS_COLORS.emerald },
  ];
  for (let i = 0; i < rows.length; i++) {
    const ry = 314 + i * 46;
    ctx.font = '700 26px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.textMain;
    ctx.textAlign = 'left';
    ctx.fillText(rows[i].name, 1315, ry);

    ctx.font = '800 30px "JetBrains Mono", "Noto Sans SC", sans-serif';
    ctx.fillStyle = rows[i].col;
    ctx.textAlign = 'right';
    ctx.fillText(rows[i].val, 1725, ry);
  }

  // Divider line
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1310, 444);
  ctx.lineTo(1730, 444);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = '700 24px "Noto Sans SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.textSub;
  ctx.fillText(
    collapsePct < 0.2 ? '第一批走只要：' : '全城挤进来变成：',
    1520,
    478
  );

  ctx.font = '900 56px "JetBrains Mono", "Noto Sans SC", sans-serif';
  ctx.fillStyle =
    collapsePct > 0.5 ? BRAESS_COLORS.crimson : BRAESS_COLORS.goldBright;
  ctx.fillText(`${totalViaShortcut} 分钟`, 1520, 538);

  if (collapsePct > 0.5) {
    drawPillText(
      ctx,
      1520,
      624,
      `比不修新桥前慢了 ${totalViaShortcut - 65} 分钟！`,
      '#FFFFFF',
      BRAESS_COLORS.crimson,
      '#FDA4AF',
      24
    );
  }

  ctx.restore();
}
