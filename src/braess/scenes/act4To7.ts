import { BRAESS_COLORS, BRAESS_WIDTH } from '../constants';
import {
  clamp01,
  drawCityRoadNetwork,
  drawPanelCard,
  drawPillText,
  drawTinyCar,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  smoothstep,
} from '../canvasHelpers';

export function drawAct4WhyNoRetreat(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const showTrapSummary = sec >= 117.0;
  const showWang = sec >= 103.5;

  ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.textMain;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    showTrapSummary
      ? '每个人都选最划算的路 —— 合力把全城锁死在 81 分钟'
      : '明明大家一起改回老路只要 65 分钟，为什么谁都不敢退？',
    BRAESS_WIDTH * 0.5,
    154
  );

  // Left: Live city map with Xiao Wang testing the old road
  drawPanelCard(ctx, 150, 210, 1080, 470, 'rgba(244, 63, 94, 0.55)');
  drawCityRoadNetwork(ctx, {
    cx: 690,
    cy: 435,
    w: 760,
    h: 290,
    sec,
    northBridgeMin: 40,
    southBridgeMin: 40,
    wideRoadMin: 45,
    shortcutMin: 1,
    showShortcut: true,
    shortcutBuildPct: 1,
    shortcutMode: 'gold',
    trafficPattern: showWang ? 'wang_detour' : 'all_shortcut',
    jamRatio: 1,
    highlightWang: showWang,
    hideLabels: false,
  });

  // Right: Commuter arithmetic dilemma card
  drawPanelCard(ctx, 1270, 210, 500, 470, 'rgba(252, 211, 77, 0.45)');
  drawPillText(
    ctx,
    1520,
    260,
    '单人算账 · 退路还是跟着挤？',
    '#0F172A',
    BRAESS_COLORS.goldBright,
    '#FFFFFF',
    25
  );

  // Option A card: Follow the crowd on the shortcut (81m)
  drawPanelCard(
    ctx,
    1305,
    305,
    430,
    126,
    'rgba(251, 146, 60, 0.65)',
    'rgba(24, 33, 62, 0.92)',
    16
  );
  ctx.textAlign = 'left';
  ctx.font = '700 25px "Noto Sans SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.textMain;
  ctx.fillText('① 跟着大家挤超级近道', 1326, 342);
  ctx.font = '600 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.textSub;
  ctx.fillText('北窄 40 + 新 1 + 南窄 40', 1326, 384);
  drawPillText(
    ctx,
    1666,
    368,
    '81 分',
    '#FFFFFF',
    'rgba(234, 88, 12, 0.9)',
    BRAESS_COLORS.orange,
    25
  );

  // Option B card: Xiao Wang tries to quit alone (85m)
  const wangPulse = showWang ? 0.5 + 0.5 * Math.sin(sec * 5) : 0;
  drawPanelCard(
    ctx,
    1305,
    450,
    430,
    126,
    showWang
      ? `rgba(244, 63, 94, ${(0.72 + 0.28 * wangPulse).toFixed(2)})`
      : 'rgba(148, 163, 184, 0.35)',
    'rgba(45, 13, 28, 0.88)',
    16
  );
  ctx.textAlign = 'left';
  ctx.font = '700 25px "Noto Sans SC", sans-serif';
  ctx.fillStyle = '#FECDD3';
  ctx.fillText('② 小王独自改回走老路', 1326, 487);
  ctx.font = '600 22px "Noto Sans SC", sans-serif';
  ctx.fillStyle = BRAESS_COLORS.textSub;
  ctx.fillText('北窄 40 + 大宽路稳 45', 1326, 529);
  drawPillText(
    ctx,
    1666,
    513,
    '85 分!',
    '#FFFFFF',
    'rgba(225, 29, 72, 0.95)',
    '#FDA4AF',
    25
  );

  // Bottom Verdict inside right card
  drawPillText(
    ctx,
    1520,
    626,
    showTrapSummary ? '没人愿先吃这 4 分钟暗亏 → 死锁!' : '自己退反而多亏 4 分钟!',
    '#FFFFFF',
    'rgba(190, 18, 60, 0.88)',
    BRAESS_COLORS.redGlow,
    24
  );

  ctx.restore();
}

export function drawAct5RealWorldProof(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const riverTransition = smoothstep(157.5, 160.2, sec);
  const cardsAlpha = 1 - riverTransition;

  // Phase A: Three Real-World Cities Parchment Archive Cards (132 .. 159s)
  if (cardsAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * cardsAlpha;

    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '不是理论瞎编 —— 这些国际大都市真的带头「拆路治堵」',
      BRAESS_WIDTH * 0.5,
      154
    );

    const cases = [
      {
        start: 133.2,
        year: '1969 · 德国',
        city: '斯图加特封闭新街',
        line1: '市区多修一条中心新路，结果全城大塞车',
        line2: '市政干脆「下令封死新街」，拥堵神奇散开',
        seal: '封新反顺',
        iconType: 'stuttgart' as const,
      },
      {
        start: 144.8,
        year: '1990 · 纽约',
        city: '地球日封锁第 42 街',
        line1: '市民等着看全城瘫痪笑话，主干道彻底禁行',
        line2: '结果当天周边路网分流均匀，整体车速反而快了',
        seal: '封街提速',
        iconType: 'nyc' as const,
      },
      {
        start: 151.8,
        year: '2003–2005 · 首尔',
        city: '拆高架改建清溪川',
        line1: '直接拆除市中心六车道水泥高架，还原小河公园',
        line2: '全城非但没崩盘，还多出一条凉爽蓝河散步带',
        seal: '拆桥见效',
        iconType: 'seoul' as const,
      },
    ];

    for (let i = 0; i < cases.length; i++) {
      const c = cases[i];
      const enter = easeOutCubic(clamp01((sec - c.start) / 2.2));
      const slideY = lerp(34, 0, enter);
      const cardAlpha = smoothstep(c.start, c.start + 1.1, sec);
      const x = 160 + i * 545;
      const y = 216 + slideY;
      const w = 510;
      const h = 456;

      ctx.save();
      ctx.globalAlpha = alpha * cardsAlpha * Math.max(0.18, cardAlpha);

      // Warm parchment dossier card + crisp dark outer shadow
      drawPanelCard(ctx, x, y, w, h, BRAESS_COLORS.gold, BRAESS_COLORS.paper, 22);

      // Inner framed hairline border
      ctx.strokeStyle = 'rgba(30, 36, 51, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 16, y + 16, w - 32, h - 32);

      // Top Year Pill
      drawPillText(
        ctx,
        x + w * 0.5,
        y + 52,
        c.year,
        '#FFFFFF',
        BRAESS_COLORS.paperInk,
        BRAESS_COLORS.gold,
        24
      );

      // Vector Historical Illustration Window
      const vx = x + 40;
      const vy = y + 92;
      const vw = w - 80;
      const vh = 138;
      drawPanelCard(
        ctx,
        vx,
        vy,
        vw,
        vh,
        'rgba(30, 36, 51, 0.3)',
        '#0F172A',
        14
      );

      if (c.iconType === 'stuttgart') {
        // Two green parallel avenues + crossed-out red middle connector
        ctx.strokeStyle = BRAESS_COLORS.emerald;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(vx + 50, vy + 36);
        ctx.lineTo(vx + vw - 50, vy + 36);
        ctx.moveTo(vx + 50, vy + vh - 36);
        ctx.lineTo(vx + vw - 50, vy + vh - 36);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(244, 63, 94, 0.8)';
        ctx.setLineDash([8, 6]);
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(vx + vw * 0.5, vy + 36);
        ctx.lineTo(vx + vw * 0.5, vy + vh - 36);
        ctx.stroke();
        ctx.setLineDash([]);

        // Red X stamp in center
        ctx.strokeStyle = BRAESS_COLORS.crimson;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(vx + vw * 0.5 - 18, vy + vh * 0.5 - 18);
        ctx.lineTo(vx + vw * 0.5 + 18, vy + vh * 0.5 + 18);
        ctx.moveTo(vx + vw * 0.5 + 18, vy + vh * 0.5 - 18);
        ctx.lineTo(vx + vw * 0.5 - 18, vy + vh * 0.5 + 18);
        ctx.stroke();
      } else if (c.iconType === 'nyc') {
        // Manhattan grid with 42nd St blocked horizontally
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
        ctx.lineWidth = 3;
        for (let gx = vx + 55; gx <= vx + vw - 55; gx += 64) {
          ctx.beginPath();
          ctx.moveTo(gx, vy + 20);
          ctx.lineTo(gx, vy + vh - 20);
          ctx.stroke();
        }
        ctx.strokeStyle = BRAESS_COLORS.emerald;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(vx + 36, vy + 34);
        ctx.lineTo(vx + vw - 36, vy + 34);
        ctx.moveTo(vx + 36, vy + vh - 34);
        ctx.lineTo(vx + vw - 36, vy + vh - 34);
        ctx.stroke();

        drawPillText(
          ctx,
          vx + vw * 0.5,
          vy + vh * 0.5,
          '42 街禁止通车',
          '#FFFFFF',
          BRAESS_COLORS.crimson,
          '#FDA4AF',
          22
        );
      } else {
        // Seoul Cheonggyecheon blue flowing river between two tree-lined roads
        const riverGrad = ctx.createLinearGradient(
          vx + 40,
          vy + vh * 0.5,
          vx + vw - 40,
          vy + vh * 0.5
        );
        riverGrad.addColorStop(0, BRAESS_COLORS.cyan);
        riverGrad.addColorStop(1, BRAESS_COLORS.emerald);
        ctx.strokeStyle = riverGrad;
        ctx.lineWidth = 22;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(vx + 40, vy + vh * 0.5);
        ctx.quadraticCurveTo(
          vx + vw * 0.5,
          vy + vh * 0.5 + Math.sin(sec * 2.5) * 10,
          vx + vw - 40,
          vy + vh * 0.5
        );
        ctx.stroke();

        // Moving cars smoothly on outer avenues above and below river
        drawTinyCar(
          ctx,
          vx + 60 + ((sec * 85) % (vw - 120)),
          vy + 26,
          0,
          BRAESS_COLORS.goldBright,
          sec,
          false
        );
        drawTinyCar(
          ctx,
          vx + 60 + ((sec * 85 + 140) % (vw - 120)),
          vy + vh - 26,
          0,
          BRAESS_COLORS.cyanBright,
          sec,
          false
        );
      }

      // Bold Title & two clear readable lines in dark ink
      ctx.textAlign = 'center';
      ctx.fillStyle = BRAESS_COLORS.paperInk;
      ctx.font = '900 32px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillText(c.city, x + w * 0.5, y + 268);

      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#334155';
      ctx.fillText(c.line1, x + w * 0.5, y + 318);
      ctx.fillStyle = '#0F172A';
      ctx.fillText(c.line2, x + w * 0.5, y + 354);

      // Traditional crimson Chinese seal stamp at bottom center
      ctx.save();
      ctx.translate(x + w * 0.5, y + 414);
      ctx.rotate(-0.04);
      ctx.strokeStyle = BRAESS_COLORS.sealRed;
      ctx.lineWidth = 3;
      ctx.strokeRect(-72, -20, 144, 40);
      ctx.fillStyle = 'rgba(181, 58, 47, 0.1)';
      ctx.fillRect(-72, -20, 144, 40);
      ctx.fillStyle = BRAESS_COLORS.sealRed;
      ctx.font = '900 22px "Noto Sans SC", serif';
      ctx.fillText(c.seal, 0, 1);
      ctx.restore();

      ctx.restore();
    }

    ctx.restore();
  }

  // Phase B: Live Map Transformation — Demolish Bridge -> Green River Park (157.5 .. 168s)
  if (riverTransition > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * riverTransition;

    const rebal = easeInOutCubic(clamp01((sec - 160.2) / 4.8));
    const nBridge = lerp(40, 20, rebal);
    const sBridge = lerp(40, 20, rebal);
    const liveTotal = Math.round(lerp(81, 65, rebal));

    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '高架一拆、捷径一关 —— 车流自动均匀分流，奇迹当场出现！',
      BRAESS_WIDTH * 0.5,
      154
    );

    drawPanelCard(ctx, 150, 210, 1080, 470, 'rgba(52, 211, 153, 0.55)');
    drawCityRoadNetwork(ctx, {
      cx: 690,
      cy: 435,
      w: 760,
      h: 290,
      sec,
      northBridgeMin: nBridge,
      southBridgeMin: sBridge,
      wideRoadMin: 45,
      shortcutMin: 1,
      showShortcut: true,
      shortcutBuildPct: 1,
      shortcutMode: 'river',
      trafficPattern: 'rebalanced',
      jamRatio: 1 - rebal,
      hideLabels: false,
    });

    // Right Counter Panel
    drawPanelCard(ctx, 1270, 210, 500, 470, 'rgba(52, 211, 153, 0.65)');
    drawPillText(
      ctx,
      1520,
      260,
      '减法奇迹 · 全城重新畅通',
      '#0F172A',
      BRAESS_COLORS.emerald,
      '#FFFFFF',
      25
    );

    ctx.textAlign = 'center';
    ctx.font = '700 24px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.textMuted;
    ctx.fillText('以前有超级捷径 · 全城死堵', 1520, 314);

    ctx.font = '800 36px "JetBrains Mono", "Noto Sans SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.crimson;
    ctx.fillText('81 分钟', 1520, 358);
    ctx.strokeStyle = BRAESS_COLORS.crimson;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1438, 360);
    ctx.lineTo(1602, 360);
    ctx.stroke();

    ctx.font = '800 25px "Noto Sans SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.cyanBright;
    ctx.fillText('▼  拆掉中间诱饵新桥后  ▼', 1520, 412);

    ctx.font = '900 76px "JetBrains Mono", "Noto Sans SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.emerald;
    ctx.fillText(`${liveTotal} 分钟`, 1520, 502);

    drawPillText(
      ctx,
      1520,
      618,
      '上下分一半 · 白赚回 16 分钟',
      '#0F172A',
      BRAESS_COLORS.emerald,
      '#FFFFFF',
      24
    );

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct6EverydayLife(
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
    '其实不光开车 —— 上班过日子，我们天天踩进同一套陷阱',
    BRAESS_WIDTH * 0.5,
    154
  );

  const cards = [
    {
      num: '① 职场群聊',
      title: '新拉“跨部门大群”',
      focusStart: 173.5,
      focusEnd: 181.8,
      accent: BRAESS_COLORS.crimson,
      bottomText: '图省事拉大群 → 99+ 刷屏看不清',
      kind: 'chat' as const,
    },
    {
      num: '② 景区商场',
      title: '临时加“捷径小门”',
      focusStart: 181.8,
      focusEnd: 189.2,
      accent: BRAESS_COLORS.orange,
      bottomText: '少走五十米 → 全部堵死成沙丁鱼',
      kind: 'hall' as const,
    },
    {
      num: '③ 人生赛道',
      title: '零门槛“热门捷径”',
      focusStart: 189.2,
      focusEnd: 202.5,
      accent: BRAESS_COLORS.emerald,
      bottomText: '好冲的口子最先拥挤 · 宽路才最稳',
      kind: 'track' as const,
    },
  ];

  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    const x = 160 + i * 545;
    const y = 216;
    const w = 510;
    const h = 456;

    const isFocused = sec >= c.focusStart && sec <= c.focusEnd;
    const isSeen = sec >= c.focusStart;
    const cardAlpha = isFocused ? 1.0 : isSeen ? 0.62 : 0.35;

    ctx.save();
    ctx.globalAlpha = alpha * cardAlpha;

    drawPanelCard(
      ctx,
      x,
      y,
      w,
      h,
      isFocused ? c.accent : 'rgba(148, 163, 184, 0.3)',
      isFocused ? 'rgba(15, 23, 46, 0.94)' : 'rgba(11, 16, 36, 0.78)',
      22
    );

    drawPillText(
      ctx,
      x + w * 0.5,
      y + 52,
      c.num,
      '#0F172A',
      isFocused ? c.accent : '#94A3B8',
      '#FFFFFF',
      24
    );

    ctx.textAlign = 'center';
    ctx.font = '800 32px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.textMain;
    ctx.fillText(c.title, x + w * 0.5, y + 114);

    // Custom vector illustration box inside each everyday-trap card
    const vx = x + 42;
    const vy = y + 150;
    const vw = w - 84;
    const vh = 200;
    drawPanelCard(
      ctx,
      vx,
      vy,
      vw,
      vh,
      'rgba(125, 211, 252, 0.22)',
      'rgba(6, 10, 24, 0.9)',
      16
    );

    if (c.kind === 'chat') {
      // Top chat bubbles flooding with red 99+ counter (neatly separated from 99+ badge)
      for (let m = 0; m < 4; m++) {
        const scrollOff = ((sec * 24 + m * 24) % 80);
        const my = vy + 18 + scrollOff * 0.95;
        if (my >= vy + 16 && my <= vy + 94) {
          drawPanelCard(
            ctx,
            vx + 20 + (m % 2) * 16,
            my,
            vw - 156,
            22,
            'rgba(244, 63, 94, 0.5)',
            'rgba(190, 18, 60, 0.35)',
            8
          );
        }
      }
      drawPillText(
        ctx,
        vx + vw - 58,
        vy + 56,
        '99+',
        '#FFFFFF',
        BRAESS_COLORS.crimson,
        '#FDA4AF',
        24
      );
      // Quiet direct 1-on-1 message bar below
      drawPanelCard(
        ctx,
        vx + 24,
        vy + 140,
        vw - 48,
        38,
        BRAESS_COLORS.emerald,
        'rgba(16, 185, 129, 0.22)',
        10
      );
      ctx.font = '700 20px "Noto Sans SC", sans-serif';
      ctx.fillStyle = BRAESS_COLORS.emerald;
      ctx.fillText('直接点对点找负责人 · 1 分钟定案', vx + vw * 0.5, vy + 159);
    } else if (c.kind === 'hall') {
      // Wide clean exits on top/bottom vs jammed center pinch door
      ctx.font = '700 20px "Noto Sans SC", sans-serif';
      ctx.fillStyle = BRAESS_COLORS.emerald;
      ctx.fillText('两旁大道 · 敞亮畅通', vx + vw * 0.5, vy + 24);

      ctx.strokeStyle = BRAESS_COLORS.emerald;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(vx + 36, vy + 48);
      ctx.lineTo(vx + vw - 36, vy + 48);
      ctx.moveTo(vx + 36, vy + 172);
      ctx.lineTo(vx + vw - 36, vy + 172);
      ctx.stroke();

      // Pinch narrow corridor crammed with jammed red person dots
      ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
      ctx.fillRect(vx + 36, vy + 78, vw - 72, 36);
      for (let d = 0; d < 12; d++) {
        const dx = vx + 58 + d * 28 + Math.sin(sec * 12 + d) * 1.2;
        const dy = vy + 96 + ((d % 2) * 10 - 5);
        ctx.beginPath();
        ctx.arc(dx, dy, 6, 0, Math.PI * 2);
        ctx.fillStyle = d % 2 === 0 ? BRAESS_COLORS.crimson : BRAESS_COLORS.orange;
        ctx.fill();
      }
      ctx.fillStyle = '#FECDD3';
      ctx.fillText('捷径小门 · 挤成沙丁鱼', vx + vw * 0.5, vy + 138);
    } else {
      // Narrow hot hype track vs calm wide emerald boulevard
      ctx.strokeStyle = BRAESS_COLORS.crimson;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(vx + 36, vy + 58);
      ctx.lineTo(vx + vw - 36, vy + 58);
      ctx.stroke();
      for (let k = 0; k < 7; k++) {
        drawTinyCar(
          ctx,
          vx + 68 + k * 46,
          vy + 58,
          0,
          BRAESS_COLORS.redGlow,
          sec,
          true
        );
      }
      ctx.font = '700 20px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FDA4AF';
      ctx.fillText('热风口 · 人人冲 · 原地趴窝', vx + vw * 0.5, vy + 26);

      ctx.strokeStyle = BRAESS_COLORS.emerald;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(vx + 36, vy + 148);
      ctx.lineTo(vx + vw - 36, vy + 148);
      ctx.stroke();
      for (let k = 0; k < 2; k++) {
        const fx = vx + 50 + ((sec * 140 + k * 170) % (vw - 100));
        drawTinyCar(
          ctx,
          fx,
          vy + 148,
          0,
          BRAESS_COLORS.goldBright,
          sec,
          false
        );
      }
      ctx.fillStyle = BRAESS_COLORS.emerald;
      ctx.fillText('稳稳大宽路 · 丝滑直达终点', vx + vw * 0.5, vy + 114);
    }

    // Card Bottom Takeaway
    ctx.font = '800 23px "Noto Sans SC", sans-serif';
    ctx.fillStyle = isFocused ? BRAESS_COLORS.goldBright : BRAESS_COLORS.textMain;
    ctx.fillText(c.bottomText, x + w * 0.5, y + 408);

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct7NightAndCredits(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const credBlend = smoothstep(215.0, 217.2, sec);
  const peaceAlpha = 1 - credBlend;

  // Sub-beat A: Calm River City Night (202 .. 216s)
  if (peaceAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * peaceAlpha;

    ctx.font = '800 40px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = BRAESS_COLORS.goldBright;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '多修一条路，有时不是多一个选择 —— 而是一个诱饵',
      BRAESS_WIDTH * 0.5,
      158
    );

    drawPanelCard(ctx, 280, 212, 1360, 464, 'rgba(56, 189, 248, 0.42)');
    drawCityRoadNetwork(ctx, {
      cx: 960,
      cy: 444,
      w: 880,
      h: 310,
      sec,
      northBridgeMin: 20,
      southBridgeMin: 20,
      wideRoadMin: 45,
      shortcutMin: 1,
      showShortcut: true,
      shortcutBuildPct: 1,
      shortcutMode: 'river',
      trafficPattern: 'rebalanced',
      jamRatio: 0,
      hideLabels: false,
    });

    ctx.restore();
  }

  // Sub-beat B: Clean Editorial Closing Credits (215 .. 225s)
  if (credBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * credBlend;

    drawPanelCard(
      ctx,
      260,
      155,
      1400,
      540,
      'rgba(252, 211, 77, 0.48)',
      'rgba(10, 15, 34, 0.92)',
      28
    );

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '900 54px "Noto Serif SC", "Songti SC", serif';
    ctx.fillStyle = BRAESS_COLORS.textMain;
    ctx.fillText('少 即 是 多  ·  布 莱 斯 悖 论', BRAESS_WIDTH * 0.5, 246);

    ctx.font = 'italic 24px "Georgia", serif';
    ctx.fillStyle = BRAESS_COLORS.gold;
    ctx.fillText(
      'Braess’s Paradox · Less Infrastructure, Faster Commute',
      BRAESS_WIDTH * 0.5,
      298
    );

    // Subtle divider line
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(480, 342);
    ctx.lineTo(1440, 342);
    ctx.stroke();

    const rows = [
      { label: '理论来源', value: '1968 年德国应用数学家 Dietrich Braess' },
      { label: '真实城市', value: '1969 德国斯图加特封街 · 1990 纽约 42 街 · 2005 首尔清溪川' },
      { label: '本片配乐', value: 'We Never（Vibe知识大赏永久片尾曲）' },
      { label: '出品制作', value: '@VibePlay · 科普不晦涩，日常看清底层规律' },
    ];

    for (let i = 0; i < rows.length; i++) {
      const ry = 398 + i * 56;
      ctx.font = '700 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = BRAESS_COLORS.goldBright;
      ctx.textAlign = 'right';
      ctx.fillText(rows[i].label, 620, ry);

      ctx.font = '600 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = BRAESS_COLORS.textMain;
      ctx.textAlign = 'left';
      ctx.fillText(`·   ${rows[i].value}`, 650, ry);
    }

    drawPillText(
      ctx,
      BRAESS_WIDTH * 0.5,
      642,
      '感谢看完 · 下回再遇众人扎堆的捷径，不妨看看旁边的大宽路',
      '#0F172A',
      BRAESS_COLORS.emerald,
      '#FFFFFF',
      24
    );

    ctx.restore();
  }

  ctx.restore();
}
