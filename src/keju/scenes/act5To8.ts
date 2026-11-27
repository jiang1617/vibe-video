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
 * ACT 5 (164 - 216s):
 * - Beat 5A (164 - 192s):
 *   164..171.4s: Wide Beijing Cells Photo + LIVE Racing Counter (0 -> 20,644 间) & Honeycomb Grid Reveal!
 *   171.4..178.4s: Docks photo left + Living Blueprint 1.3㎡ Architectural Cell draws caliper lines + wind-blown RAIN streaks!
 *   178.4..185.6s: Sun->Moon transformation + glowing candle flicker + Upper Desk Plank PHYSICALLY PIVOTS & DESCENDS to bed level!
 *   185.6..192s: Green rising Odor Plumes & pulsing 「臭号噩梦」 badge!
 * - Beat 5B (192 - 216s):
 *   1605 Ming Woodblock + 《聊斋》 Brush Scroll + REVOLVING 7-LIKENESS SPOTLIGHT WHEEL!
 *   Shows ONE large dynamic character state at a time synced every ~2.2s instead of a static 7-card dump!
 */
export function drawAct5ExamCellsAndPuSongling(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images: KejuImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const puSwitch = smoothstep(191.4, 192.6, sec);

  // Beat 5A (164 - 192s)
  if (1 - puSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - puSwitch);

    const dockCell = easeInOutCubic(smoothstep(170.6, 171.8, sec));
    const photoX = lerp(495, 140, dockCell);
    const cellAppear = smoothstep(171.2, 172.2, sec);
    const showInterior = sec >= 174.5;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      sec < 171.4
        ? '光鲜皇榜背后，是江南贡院两万多间蜂房式「号舍」炼狱！'
        : sec < 178.4
          ? '每间宽三尺深四尺（仅 1.3㎡），没门没窗连风雨都挡不住！'
          : sec < 185.6
            ? '白天两块木板当桌椅，晚上取下平拼成窄床虾米蜷睡！'
            : '在这里苦熬九天六夜，抽中紧邻粪桶的「臭号」直接崩溃！',
      KEJU_WIDTH * 0.5,
      148
    );

    // Racing Number Counter 0 -> 20,644 in first phase!
    const roomCount = Math.round(
      lerp(0, 20644, easeOutCubic(clamp01((sec - 164.5) / 5.2)))
    );

    drawMuseumPlate(
      ctx,
      showInterior ? images.nanjingCells : images.beijingCells,
      {
        x: photoX,
        y: 196,
        w: 790,
        h: 484,
        caption: showInterior
          ? '实拍：江南贡院号舍内景 · 砖壁上架设上下两道活络木板卡槽'
          : `晚清历史实拍 · 江南贡院鼎盛期规模：${roomCount.toLocaleString()} 间号舍！`,
        tag: showInterior ? '江南贡院号舍内景' : '晚清贡院历史实拍',
        zoom: showInterior ? 1.0 : 1.05 + clamp01((sec - 164) / 8) * 0.06,
        panX: lerp(-0.18, 0.14, clamp01((sec - 164) / 10)),
        panY: showInterior ? 0.65 : 0,
      }
    );

    // RIGHT STAGE (171.2s+): Living Architectural Cutaway of 1.3㎡ Cell
    if (cellAppear > 0.01) {
      const nightProg = easeInOutCubic(smoothstep(178.4, 180.6, sec));
      const stinkProg = smoothstep(185.4, 186.6, sec);

      ctx.save();
      ctx.globalAlpha = alpha * (1 - puSwitch) * cellAppear;

      drawPalaceCard(
        ctx,
        965,
        196,
        815,
        484,
        nightProg > 0.5 ? KEJU_COLORS.cyanBright : 'rgba(252, 211, 77, 0.58)',
        nightProg > 0.5 ? 'rgba(6, 10, 26, 0.96)' : 'rgba(12, 18, 38, 0.94)',
        20
      );

      // Animated Sun -> Moon Celestial Indicator
      const sunY = lerp(240, 290, nightProg);
      const moonY = lerp(290, 240, nightProg);
      if (nightProg < 0.65) {
        ctx.save();
        ctx.globalAlpha *= 1 - nightProg / 0.65;
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(1025, sunY, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (nightProg > 0.35) {
        ctx.save();
        ctx.globalAlpha *= (nightProg - 0.35) / 0.65;
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(1025, moonY, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(6, 10, 26, 1)';
        ctx.beginPath();
        ctx.arc(1033, moonY - 5, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      drawKejuBadge(
        ctx,
        1395,
        240,
        nightProg > 0.5
          ? '夜晚实景：抽下书桌板平拼成窄床 · 点烛蜷睡'
          : '白天实景：两块活动木板 = 上层书桌 ＋ 下层坐凳',
        '#0F172A',
        nightProg > 0.5 ? KEJU_COLORS.cyanBright : KEJU_COLORS.imperialGold,
        '#FFFFFF',
        22
      );

      // Architectural Cell Cutaway Cross-Section
      const cx = 1018;
      const cy = 286;
      const cw = 340;
      const ch = 318;

      // Tile Roof
      ctx.fillStyle = nightProg > 0.5 ? '#1E293B' : '#334155';
      ctx.strokeStyle = KEJU_COLORS.imperialGold;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy + 30);
      ctx.lineTo(cx + cw * 0.5, cy - 6);
      ctx.lineTo(cx + cw + 12, cy + 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Interior Room Shading + Warm Candlelight Glow at Night!
      ctx.fillStyle = nightProg > 0.5 ? '#0B132B' : '#1E293B';
      ctx.fillRect(cx, cy + 30, cw, ch - 30);
      if (nightProg > 0.25) {
        const flicker = 0.22 + 0.08 * Math.sin(sec * 18);
        const cg = ctx.createRadialGradient(
          cx + 120,
          cy + 205,
          6,
          cx + 120,
          cy + 205,
          155
        );
        cg.addColorStop(0, `rgba(251, 146, 60, ${flicker * nightProg})`);
        cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = cg;
        ctx.fillRect(cx, cy + 30, cw, ch - 30);
      }

      // Brick Walls (doorless right opening!)
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy + ch);
      ctx.lineTo(cx, cy + 30);
      ctx.lineTo(cx + cw, cy + 30);
      ctx.stroke();

      // Doorless Entrance Oilcloth Curtain fluttering gently in wind!
      const flutter = Math.sin(sec * 5.2) * 10;
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(cx + cw, cy + 30);
      ctx.quadraticCurveTo(cx + cw - 12 + flutter, cy + 165, cx + cw - 4 + flutter * 1.4, cy + ch);
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated Slanted Rain Streaks blowing into open front during Day Rain sequence!
      if (sec >= 174.0 && nightProg < 0.7) {
        const rRand = seededRandom(174);
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 1.8;
        for (let r = 0; r < 14; r++) {
          const rx = cx + cw - 90 + rRand() * 145;
          const ry = cy + 36 + ((rRand() * 250 + sec * 260) % 255);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 14, ry + 26);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Dimension Caliper Arrow across Cell Width!
      const calP = smoothstep(171.6, 173.2, sec);
      drawInkArrow(ctx, cx + 12, cy + 70, cx + lerp(12, cw - 12, calP), cy + 70, calP, KEJU_COLORS.imperialGold, 2.5);
      drawKejuBadge(
        ctx,
        cx + cw * 0.5,
        cy + 70,
        '宽 3 尺 × 深 4 尺 = 1.3㎡',
        '#FCD34D',
        '#1E1B18',
        '#FCD34D',
        19,
        14,
        5
      );

      // Animated Desk Plank -> Physically drops & shifts onto Lower Bed Bracket!
      const deskX = lerp(cx + 126, cx + 178, nightProg);
      const deskY = lerp(cy + 168, cy + 234, nightProg);
      const deskRot = Math.sin(nightProg * Math.PI) * -0.18;

      // Fixed Lower Plank
      ctx.fillStyle = '#B45309';
      ctx.strokeStyle = '#FCD34D';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx + 22, cy + 234, 142, 16, 4);
      ctx.fill();
      ctx.stroke();

      // Rotating/Sliding Upper Plank
      ctx.save();
      ctx.translate(deskX + 72, deskY + 8);
      ctx.rotate(deskRot);
      ctx.fillStyle = '#D97706';
      ctx.strokeStyle = '#FEF08A';
      ctx.beginPath();
      ctx.roundRect(-72, -8, 144, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Flickering Orange Candle at Night
      if (nightProg > 0.35) {
        const flk = Math.sin(sec * 24) * 2.5;
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.ellipse(cx + 76, cy + 216 + flk * 0.4, 5, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(cx + 76, cy + 218, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dynamic Label next to planks
      ctx.textAlign = 'center';
      ctx.font = '800 19px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FEF08A';
      ctx.fillText(
        nightProg > 0.5 ? '双板合拼成窄床（蜷腿睡）' : '上板书桌 · 下板坐凳',
        cx + cw * 0.5,
        cy + 136
      );

      // Odor Plume Animation on Stink Cue (185.6s+)
      if (stinkProg > 0.02) {
        ctx.save();
        ctx.globalAlpha *= stinkProg;
        for (let p = 0; p < 3; p++) {
          const wy = cy + 290 - ((sec * 55 + p * 45) % 130);
          const wx = cx + cw - 36 + Math.sin(sec * 4 + p * 2) * 14;
          ctx.fillStyle = 'rgba(163, 230, 53, 0.32)';
          ctx.beginPath();
          ctx.arc(wx, wy, 14 + p * 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // RIGHT FOCUS CARD COLUMN inside Right Box — Strictly 1 highlighted beat at a time!
      const specs = [
        {
          appear: 171.6,
          active: sec >= 171.6 && sec < 178.4,
          title: '① 无门无窗 · 风雨灌入',
          desc: '仅有布帘遮风，秋雨一飘直接湿透卷面',
          col: KEJU_COLORS.cyanBright,
        },
        {
          appear: 178.4,
          active: sec >= 178.4 && sec < 185.6,
          title: '② 活络木板昼桌夜床',
          desc: '一米三伸不开腿，只能虾米式蜷睡熬天亮',
          col: KEJU_COLORS.imperialGold,
        },
        {
          appear: 185.6,
          active: sec >= 185.6,
          title: '③ 九天六夜 + 「臭号噩梦」',
          desc: '抽中排尾粪桶旁，熏得头晕眼花也要死撑',
          col: KEJU_COLORS.vermilion,
        },
      ];

      for (let i = 0; i < specs.length; i++) {
        const sp = specs[i];
        const sAppear = smoothstep(sp.appear, sp.appear + 0.6, sec);
        if (sAppear <= 0.01) continue;
        const sy = 294 + i * 104;
        ctx.save();
        ctx.globalAlpha =
          alpha * (1 - puSwitch) * sAppear * (sp.active ? 1.0 : 0.42);
        drawPalaceCard(
          ctx,
          1376,
          sy,
          384,
          88,
          sp.active ? sp.col : 'rgba(148, 163, 184, 0.35)',
          'rgba(18, 24, 46, 0.94)',
          12
        );
        ctx.textAlign = 'left';
        ctx.font = '800 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = sp.col;
        ctx.fillText(sp.title, 1394, sy + 28);
        ctx.font = '600 18px "Noto Sans SC", sans-serif';
        ctx.fillStyle = KEJU_COLORS.textMain;
        ctx.fillText(sp.desc, 1394, sy + 62);
        ctx.restore();
      }

      drawKejuBadge(
        ctx,
        1372,
        636,
        '江南贡院巅峰占地 30 万㎡ · 20,644 间号舍堪比微型城池',
        '#FFFFFF',
        '#1E293B',
        KEJU_COLORS.imperialGold,
        20,
        18,
        7
      );

      ctx.restore();
    }

    ctx.restore();
  }

  // Beat 5B (192 - 216s): 1605 Woodblock + 《聊斋》 Brush Scroll + REVOLVING 7-LIKENESS SPOTLIGHT WHEEL!
  if (puSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * puSwitch;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      '蒲松龄《聊斋志异》：秀才赶考七副狼狈模样，最后却还是戒不掉！',
      KEJU_WIDTH * 0.5,
      148
    );

    // LEFT: 1605 Ming Woodblock + 《聊斋》 Scroll Quote
    drawMuseumPlate(ctx, images.cellWoodblock, {
      x: 140,
      y: 196,
      w: 700,
      h: 280,
      caption: '明万历三十三年（1605）版画：天字一号考生挑灯苦吟与伏案打盹',
      tag: '明代科举古版画',
      zoom: 1.02 + Math.sin((sec - 192) * 0.4) * 0.02,
    });

    drawScrollQuoteCard(
      ctx,
      140,
      492,
      700,
      188,
      '清 · 蒲松龄《聊斋志异·卷九·王子安》',
      '「初入时，白足提篮似丐；唱名时，官呵隶骂似囚。」',
      '考了一辈子到 71 岁才补岁贡生，句句皆是血泪写实！',
      '秀才入闱七似',
      { sec, appearAt: 192.2 }
    );

    // RIGHT (875..1780): REVOLVING 7-STATION SPOTLIGHT CAROUSEL!
    // Shows 7 short icons gently orbiting on a dial while ONLY ONE morphing HERO CARD illuminates center-stage!
    drawPalaceCard(
      ctx,
      875,
      196,
      905,
      484,
      'rgba(252, 211, 77, 0.55)',
      'rgba(10, 15, 34, 0.94)',
      20
    );

    const seven = [
      { n: '① 初入', like: '似乞丐', desc: '光脚拎破竹篮排队候检', col: KEJU_COLORS.cyanBright },
      { n: '② 唱名', like: '似囚犯', desc: '官差呵斥脱衣搜身受尽折辱', col: KEJU_COLORS.orangeBright },
      { n: '③ 进号', like: '似冷蜂', desc: '蜷在一米三窄洞瑟瑟发抖', col: KEJU_COLORS.imperialGold },
      { n: '④ 出场', like: '似病鸟', desc: '熬干九天精血神情恍惚失魂', col: KEJU_COLORS.jade },
      { n: '⑤ 望榜', like: '似絷猱', desc: '焦躁坐立难安像被绳拴猴', col: '#C084FC' },
      { n: '⑥ 落榜', like: '似毒蝇', desc: '万念俱灰全身僵直发呆', col: KEJU_COLORS.vermilion },
      {
        n: '⑦ 复考',
        like: '似破卵之鸠',
        desc: '哭着发誓烧书不考 → 没几天又乖乖衔木重修考巢！',
        col: KEJU_COLORS.imperialGold,
      },
    ];

    // Timeline slice for each of the 7 likenesses (199..216s -> smooth cycle!)
    const activeIdx =
      sec < 200.5
        ? 0
        : sec < 202.8
          ? 1
          : sec < 205.4
            ? 2
            : sec < 208.0
              ? 3
              : sec < 210.2
                ? 4
                : sec < 212.4
                  ? 5
                  : 6;

    const wheelCx = 1328;
    const wheelCy = 442;

    // Outer subtle dial ring
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(wheelCx, wheelCy, 366, 196, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 7 Orbiting Dial Badges around ellipse perimeter
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI * 0.5 + (i * Math.PI * 2) / 7;
      const nx = wheelCx + Math.cos(ang) * 366;
      const ny = wheelCy + Math.sin(ang) * 196;
      const isCur = i === activeIdx;
      const isPast = i < activeIdx;

      ctx.save();
      ctx.globalAlpha = alpha * puSwitch * (isCur ? 1.0 : isPast ? 0.58 : 0.3);
      drawKejuBadge(
        ctx,
        nx,
        ny,
        `${seven[i].n} · ${seven[i].like}`,
        isCur ? '#0F172A' : '#FFFFFF',
        isCur ? seven[i].col : '#1E293B',
        seven[i].col,
        isCur ? 21 : 17,
        14,
        6
      );
      ctx.restore();
    }

    // CENTER LARGE ANIMATED HERO STAGE showcasing the single active state!
    const cur = seven[activeIdx];
    const shakeX = activeIdx === 2 ? Math.sin(sec * 42) * 4 : 0; // Shivering cold bee!
    const swayAngle = activeIdx === 0 ? Math.sin(sec * 3) * 0.06 : 0;

    ctx.save();
    ctx.translate(wheelCx + shakeX, wheelCy);
    ctx.rotate(swayAngle);

    drawPalaceCard(
      ctx,
      -185,
      -82,
      370,
      164,
      cur.col,
      'rgba(18, 25, 48, 0.96)',
      20
    );

    ctx.textAlign = 'center';
    ctx.font = '900 40px "Noto Serif SC", serif';
    ctx.fillStyle = cur.col;
    ctx.fillText(`【 ${cur.like} 】`, 0, -22);

    ctx.font = '700 20px "Noto Sans SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    if (activeIdx === 6) {
      ctx.fillText('前一刻哭着发誓烧掉八股书', 0, 20);
      ctx.fillStyle = KEJU_COLORS.imperialGold;
      ctx.fillText('过两天又衔木重搭考窝（闭环）', 0, 52);
    } else {
      ctx.fillText(cur.desc, 0, 34);
    }
    ctx.restore();

    ctx.restore();
  }

  ctx.restore();
}

/**
 * ACT 6 (216 - 256s):
 * Clockwork 8-Part Cage Assembly (items click & lock sequentially!) -> Four Twin-Door Symmetrical Columns
 * swing open symmetrically with rising red ink -> Burning Flame Sparks on Gu Yanwu's critique ->
 * 1687 Animated World Divergence (Spinning European Science Orbit vs Caged Brush Spark)!
 */
export function drawAct6EightLeggedEssay(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const divergencePhase = sec >= 247.5;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillStyle = KEJU_COLORS.textMain;
  ctx.fillText(
    sec < 231.0
      ? '明清八股怎么写？前四步定调「代圣贤立言」，半个字不准越线！'
      : sec < 239.4
        ? '紧接着强塞四组「双扇排比对偶」— 连标点格局都要严丝合缝！'
        : sec < 247.7
          ? '思想家顾炎武痛心疾首：「八股之害，竟比秦始皇焚书更狠！」'
          : '17 世纪分水岭：西方科学井喷，东方精英却被锁进字句格子！',
    KEJU_WIDTH * 0.5,
    148
  );

  // LEFT STAGE (140..1015): Mechanical 8-Part Cage Assembly (Builds progressively from 216s -> 239s!)
  const cageDim = sec >= 239.4 ? 0.72 : 1.0;
  ctx.save();
  ctx.globalAlpha = alpha * cageDim;

  drawPalaceCard(
    ctx,
    140,
    196,
    875,
    484,
    sec >= 239.4 ? '#EA580C' : 'rgba(244, 63, 94, 0.58)',
    'rgba(10, 15, 34, 0.94)',
    20
  );
  drawKejuBadge(
    ctx,
    577,
    238,
    '明清八股文（制义）机械装配台 · 按格填空 500–700 字',
    '#FFFFFF',
    KEJU_COLORS.vermilion,
    '#FCD34D',
    22
  );

  // Row 1: Opening 4 Gears / Locks clicking into place cleanly!
  const introSteps = [
    { start: 217.0, name: '① 破题', sub: '限 2 句点题' },
    { start: 220.0, name: '② 承题', sub: '4–5 句展开' },
    { start: 223.5, name: '③ 起讲', sub: '代圣人口吻' },
    { start: 227.0, name: '④ 入题', sub: '导入四书句' },
  ];

  for (let i = 0; i < 4; i++) {
    const it = introSteps[i];
    const dt = sec - it.start;
    const ix = 168 + i * 208;
    if (dt < 0) {
      // Ghost slot blueprint before unlock
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(ix, 276, 194, 86);
      ctx.setLineDash([]);
      continue;
    }

    const pop = clamp01(dt / 0.45);
    const bounceY = lerp(-24, 0, easeOutBack(pop, 1.1));
    ctx.save();
    ctx.globalAlpha *= pop;
    drawPalaceCard(
      ctx,
      ix,
      276 + bounceY,
      194,
      86,
      KEJU_COLORS.cyanBright,
      'rgba(15, 23, 42, 0.94)',
      12
    );
    ctx.textAlign = 'center';
    ctx.font = '800 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.cyanBright;
    ctx.fillText(it.name, ix + 97, 306 + bounceY);
    ctx.font = '600 18px "Noto Sans SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(it.sub, ix + 97, 338 + bounceY);
    ctx.restore();
  }

  // Row 2: Four Twin Symmetrical Wings Opening Symmetrically on cue (231..238s)!
  const legs = [
    { start: 231.2, name: '⑤ 起股（起比）', desc: '首组排比', col: KEJU_COLORS.imperialGold },
    { start: 233.0, name: '⑥ 中股（中比）', desc: '核心议论', col: KEJU_COLORS.vermilion },
    { start: 234.8, name: '⑦ 后股（后比）', desc: '推演转折', col: KEJU_COLORS.jade },
    { start: 236.6, name: '⑧ 束股（束比）', desc: '遥相收束', col: '#C084FC' },
  ];

  for (let i = 0; i < 4; i++) {
    const leg = legs[i];
    const dt = sec - leg.start;
    const lx = 168 + i * 208;
    if (dt < 0) {
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.16)';
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(lx, 384, 194, 210);
      ctx.setLineDash([]);
      continue;
    }

    const wingOpen = easeOutCubic(clamp01(dt / 0.8));
    const inkFill = easeOutCubic(clamp01((dt - 0.35) / 0.9));

    drawPalaceCard(ctx, lx, 384, 194, 210, leg.col, 'rgba(18, 22, 42, 0.95)', 14);
    ctx.textAlign = 'center';
    ctx.font = '800 21px "Noto Sans SC", sans-serif';
    ctx.fillStyle = leg.col;
    ctx.fillText(leg.name, lx + 97, 414);

    // Symmetrical doors opening from center seam outward!
    const wingW = 72 * wingOpen;
    ctx.fillStyle = 'rgba(252, 211, 77, 0.14)';
    ctx.strokeStyle = leg.col;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(lx + 88 - wingW, 438, wingW, 102, 6);
    ctx.roundRect(lx + 106, 438, wingW, 102, 6);
    ctx.fill();
    ctx.stroke();

    // Progressive red brush fill lines inside both twin wings
    if (inkFill > 0.05) {
      ctx.fillStyle = leg.col;
      for (const offset of [lx + 42, lx + 64, lx + 126, lx + 148]) {
        ctx.fillRect(offset, 450, 5, 76 * inkFill);
      }
    }

    ctx.font = '600 18px "Noto Sans SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textSub;
    ctx.fillText(leg.desc, lx + 97, 566);
  }

  // Fiery Sparks Rising across the Rigid Word-Cage when Gu Yanwu critiques ("等于焚书！")
  if (sec >= 239.4 && sec < 248.0) {
    const fRand = seededRandom(1670);
    ctx.save();
    for (let f = 0; f < 26; f++) {
      const fx = 165 + fRand() * 820;
      const fy = 665 - ((sec * 120 + f * 35) % 450);
      ctx.fillStyle = f % 2 === 0 ? 'rgba(249, 115, 22, 0.52)' : 'rgba(251, 191, 36, 0.45)';
      ctx.beginPath();
      ctx.arc(fx + Math.sin(sec * 5 + f) * 10, fy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawKejuBadge(
    ctx,
    577,
    636,
    sec >= 238
      ? '铁律锁定：严禁个人见解，字句对仗错一处当场黜落！'
      : '拼合中：代孔孟圣贤立言 · 不谈实务科学',
    '#0F172A',
    KEJU_COLORS.imperialGold,
    '#FFFFFF',
    20,
    18,
    7
  );
  ctx.restore();

  // RIGHT STAGE (1050..1780): Gu Yanwu Quote arrives at 239.2s -> 1687 World Divergence launches at 247.5s!
  if (sec >= 239.0) {
    drawScrollQuoteCard(
      ctx,
      1050,
      196,
      730,
      248,
      '明末清初 · 顾炎武《日知录·卷十六》',
      '「八股之害，等于焚书！」',
      '而败坏人材，有甚于咸阳之郊所坑者但四百六十余人也！',
      '振聋发聩',
      { sec, appearAt: 239.2 }
    );
  }

  if (divergencePhase) {
    const divT = sec - 247.5;
    const divFade = smoothstep(0, 0.7, divT);
    ctx.save();
    ctx.globalAlpha = alpha * divFade;

    drawPalaceCard(
      ctx,
      1050,
      464,
      730,
      216,
      'rgba(56, 189, 248, 0.55)',
      'rgba(12, 18, 38, 0.95)',
      18
    );
    drawKejuBadge(
      ctx,
      1415,
      504,
      '同一片天空（1687）：两条分叉文明路',
      '#0F172A',
      KEJU_COLORS.cyanBright,
      '#FFFFFF',
      21
    );

    // Track 1 (Top): Spinning Orbiting Planet / Science Gear in Europe!
    const orbCx = 1132;
    const orbCy = 562;
    ctx.strokeStyle = KEJU_COLORS.jade;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(orbCx, orbCy, 34, 15, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    const pAng = divT * 3.8;
    ctx.fillStyle = KEJU_COLORS.jade;
    ctx.beginPath();
    ctx.arc(
      orbCx + Math.cos(pAng) * 34,
      orbCy + Math.sin(pAng) * 15,
      6,
      0,
      Math.PI * 2
    );
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = '800 21px "Noto Sans SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.jade;
    ctx.fillText('同期欧洲：牛顿出版《自然哲学的数学原理》· 科学大爆发', 1190, 562);

    // Track 2 (Bottom): Scholar Mind Spark bouncing trapped inside shrinking 48px Cage Box!
    const boxX = 1110;
    const boxY = 600;
    ctx.strokeStyle = KEJU_COLORS.vermilion;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(boxX, boxY, 46, 36);
    const bounceX = boxX + 23 + Math.sin(divT * 9.5) * 14;
    ctx.fillStyle = KEJU_COLORS.vermilion;
    ctx.beginPath();
    ctx.arc(bounceX, boxY + 18, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '800 21px "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#FDA4AF';
    ctx.fillText('同期明清：聪明大脑困在字句方格里凑八股标准答案', 1190, 618);

    ctx.restore();
  }

  ctx.restore();
}

/**
 * ACT 7 (256 - 294s):
 * - Beat 7A (256 - 276.6s): Sweeping Figure-8 Brass Loupe scanning Real Qing Cheating Vest +
 *   Live Character Counter (0 -> 40,000+) + Sequential Cheat Cards -> Sweeping CRIMSON SECURITY LASER BAR (270.6s)!
 * - Beat 7B (276.6 - 294s): Slow Pan on Xu Yang's Painting + Animated 3-Node Detective Investigation Chain ->
 *   Red Ink Verdict Slam "[斩一品柏葰!]" with Shockwave!
 */
export function drawAct7CheatingAndScandal(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images: KejuImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const scandalSwitch = smoothstep(276.0, 277.2, sec);

  // Beat 7A (256 - 276.6s)
  if (1 - scandalSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - scandalSwitch);

    const searchActive = sec >= 270.6;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      searchActive
        ? '朝廷铁血安检「上穷发际，下至膝踵」：脱衣开裆 + 切开馒头搜夹带！'
        : '清代麻布夹带坎肩：鼠须笔狂抄六十二篇八股，足足四万多字！',
      KEJU_WIDTH * 0.5,
      148
    );

    // LEFT STAGE (140..935): Authentic Qing Hemp Vest + Figure-8 Forensic Loupe Scan!
    drawMuseumPlate(ctx, images.cheatingGarment, {
      x: 140,
      y: 196,
      w: 795,
      h: 484,
      caption: '文物实拍：清代麻布夹带坎肩 · 贴身穿进考场防搜检',
      tag: '清代作弊夹带真迹',
      zoom: 1.05,
    });

    // Sweeping figure-8 Magnifier Loupe visibly gliding across micro-text!
    const sweepT = (sec - 256) * 0.72;
    const normX = 0.48 + Math.sin(sweepT) * 0.22;
    const normY = 0.46 + Math.sin(sweepT * 2) * 0.14;
    const wordCounter = Math.round(
      lerp(0, 42000, easeOutCubic(clamp01((sec - 263.2) / 5.0)))
    );

    drawMagnifierLoupe(ctx, images.cheatingGarment, {
      lensX: 140 + 795 * normX,
      lensY: 196 + 420 * normY,
      radius: 106,
      srcNormX: normX,
      srcNormY: normY,
      srcRadiusNorm: 0.085,
      label:
        sec >= 263.2
          ? `微缩狂抄：约 ${wordCounter.toLocaleString()} 字（一粒米盖 5 字）`
          : '显微镜实景 · 蝇头小楷密密麻麻',
      borderColor: searchActive ? KEJU_COLORS.vermilion : KEJU_COLORS.imperialGold,
    });

    // RIGHT STAGE (970..1780): Cheating Tricks Arrive Staggered -> Crimson Laser Search Sweep!
    drawPalaceCard(
      ctx,
      970,
      196,
      810,
      484,
      searchActive ? KEJU_COLORS.vermilion : 'rgba(252, 211, 77, 0.55)',
      'rgba(10, 15, 34, 0.94)',
      20
    );
    drawKejuBadge(
      ctx,
      1375,
      238,
      searchActive ? '贡院搜检雷达启动：所有夹带全部拦截！' : '古代考场魔高一尺 · 奇葩作弊花样',
      searchActive ? '#FFFFFF' : '#0F172A',
      searchActive ? KEJU_COLORS.vermilion : KEJU_COLORS.imperialGold,
      '#FFFFFF',
      22
    );

    const cards = [
      {
        t: 256.5,
        head: '① 鼠须笔微雕「夹带坎肩」',
        desc: '贴身布衣/袜底/空心蜡烛/馒头馅藏数万字小抄',
        col: KEJU_COLORS.imperialGold,
      },
      {
        t: 263.4,
        head: '② 「枪手替考」&「考官递关节」',
        desc: '诗人温庭筠曾替 8 人写卷；考官私定首句暗字作记号',
        col: KEJU_COLORS.cyanBright,
      },
      {
        t: 270.4,
        head: '③ 官兵铁血搜身：「上穷发际，下至膝踵」',
        desc: '解发髻、脱光长袍、现场切开包子糕点查验夹带',
        col: KEJU_COLORS.vermilion,
      },
      {
        t: 273.0,
        head: '④ 查获下场：百斤木枷示众 + 流放宁古塔',
        desc: '轻则考场门口枷号数月革除功名，重则按律斩首！',
        col: KEJU_COLORS.jade,
      },
    ];

    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      const cp = smoothstep(c.t, c.t + 0.65, sec);
      if (cp <= 0.01) continue;
      const cy = 278 + i * 96;
      const slideX = lerp(40, 0, easeOutCubic(cp));

      ctx.save();
      ctx.globalAlpha = alpha * (1 - scandalSwitch) * cp;
      drawPalaceCard(
        ctx,
        1002 + slideX,
        cy,
        746,
        82,
        c.col,
        'rgba(18, 24, 46, 0.92)',
        12
      );
      ctx.textAlign = 'left';
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = c.col;
      ctx.fillText(c.head, 1024 + slideX, cy + 28);
      ctx.font = '600 19px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textMain;
      ctx.fillText(c.desc, 1024 + slideX, cy + 58);

      // Caught Stamp on top 2 tricks when Search Laser sweeps past!
      if (i < 2 && sec >= 271.5 + i * 0.8) {
        drawSlamStamp(ctx, 1650, cy + 41, '✕ 搜检查获!', sec, 271.5 + i * 0.8, {
          color: KEJU_COLORS.vermilion,
          fontSize: 19,
          angle: -0.05,
        });
      }
      ctx.restore();
    }

    // Sweeping Crimson Laser Searchlight Bar at 270.6s..274.2s!
    if (sec >= 270.6 && sec <= 275.5) {
      const scanP = ((sec - 270.6) * 0.45) % 1;
      const barY = lerp(260, 660, scanP);
      const beamGrad = ctx.createLinearGradient(0, barY - 24, 0, barY + 24);
      beamGrad.addColorStop(0, 'rgba(225, 29, 72, 0)');
      beamGrad.addColorStop(0.5, 'rgba(225, 29, 72, 0.35)');
      beamGrad.addColorStop(1, 'rgba(225, 29, 72, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(140, barY - 24, 1640, 48);

      ctx.strokeStyle = '#FDA4AF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(140, barY);
      ctx.lineTo(1780, barY);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Beat 7B (276.6 - 294s): 1858 Wuwu Scandal Investigation Graph & Slamming Execution Verdict!
  if (scandalSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * scandalSwitch;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      sec >= 285.4
        ? '咸丰帝挥泪斩重臣：正一品大学士主考官柏葰菜市口问斩！'
        : '1858 年晚清第一大案「戊午科场案」：名伶戏子买通条子中举人！',
      KEJU_WIDTH * 0.5,
      148
    );

    // Slow sweeping camera pan on Xu Yang's 1759 Hall Painting
    drawMuseumPlate(ctx, images.xuYangHall, {
      x: 140,
      y: 196,
      w: 795,
      h: 484,
      caption: '清乾隆 · 徐扬《姑苏繁华图》贡院考场全景 · 戒备森严如军事重镇',
      tag: '清代贡院全景画卷',
      zoom: 1.1,
      panX: lerp(-0.35, 0.35, clamp01((sec - 276.6) / 16.0)),
    });

    // RIGHT STAGE (970..1780): Dynamic Investigation Board with Animated Connecting Causal Arrows
    drawPalaceCard(
      ctx,
      970,
      196,
      810,
      484,
      'rgba(225, 29, 72, 0.65)',
      'rgba(18, 12, 26, 0.95)',
      20
    );
    drawKejuBadge(
      ctx,
      1375,
      240,
      '咸丰八年（1858）顺天乡试 · 案情追查实录',
      '#FFFFFF',
      KEJU_COLORS.vermilion,
      '#FCD34D',
      23
    );

    const nodes = [
      {
        t: 276.8,
        y: 282,
        step: '线索 ① 导火索：京城戏子平龄竟高中举人！',
        detail: '按清律优伶不得考科举，且其试卷错字连篇竟被取中',
        col: KEJU_COLORS.orangeBright,
      },
      {
        t: 280.6,
        y: 394,
        step: '线索 ② 深挖内幕：罗鸿绎「递条子」行贿调卷！',
        detail: '同考官浦安收银贿，暗中把落第卷递入主考府邸抽换朱卷',
        col: KEJU_COLORS.cyanBright,
      },
      {
        t: 285.2,
        y: 506,
        step: '结局 ③ 咸丰雷霆震怒：正一品大学士柏葰斩首！',
        detail: '身为文华殿大学士、军机大臣，听信家人私换考卷定斩立决',
        col: KEJU_COLORS.vermilion,
      },
    ];

    for (let i = 0; i < nodes.length; i++) {
      const nd = nodes[i];
      const np = smoothstep(nd.t, nd.t + 0.65, sec);
      if (np <= 0.01) continue;

      if (i > 0) {
        drawInkArrow(
          ctx,
          1375,
          nodes[i - 1].y + 84,
          1375,
          nd.y,
          clamp01((sec - nd.t) / 0.45),
          nd.col,
          3.5,
          true
        );
      }

      ctx.save();
      ctx.globalAlpha = alpha * scandalSwitch * np;
      drawPalaceCard(
        ctx,
        1002,
        nd.y,
        746,
        82,
        nd.col,
        'rgba(12, 16, 34, 0.94)',
        14
      );
      ctx.textAlign = 'left';
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = nd.col;
      ctx.fillText(nd.step, 1024, nd.y + 28);
      ctx.font = '600 19px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textMain;
      ctx.fillText(nd.detail, 1024, nd.y + 58);
      ctx.restore();
    }

    // Dramatic Red Verdict Stamp Slam!
    drawSlamStamp(ctx, 1375, 632, '全案 5 斩 91 员革职 · 1300年涉案最高重臣!', sec, 287.2, {
      color: '#FFFFFF',
      fontSize: 21,
      angle: 0,
      bgFill: '#BE123C',
    });

    ctx.restore();
  }

  ctx.restore();
}

/**
 * ACT 8 (294 - 330s):
 * - 294..310s:
 *   - Top Timeline Bridge animates 1904 刘春霖 -> 1905.09.02 诏停科举 + Seal Slam「1300年科举 · 止」
 *   - Center HERO PHYSICS BALANCE SCALE (历史功过天平):
 *     302.2s Emerald weight drops Left (beam tilts left + damped oscillation!)
 *     305.5s Crimson weight drops Right (beam rocks smoothly into weighted historical equilibrium!)
 * - 310..322.5s: TRAVELLING GOLDEN BEACON along 605–1905 Horizon highlighting each coordinate in real time!
 * - 322.5..330s: Cascading Credits & Archive Tribute Card.
 */
export function drawAct8AbolitionAndLegacy(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const timelineBlend = smoothstep(309.5, 310.7, sec);
  const creditsBlend = smoothstep(322.0, 323.2, sec);

  // Beat 8A (294 - 310s): 1905 Edict & Physics Historical Balance Scale!
  if (1 - timelineBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - timelineBlend);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText(
      sec < 302.0
        ? '1904 末代状元刘春霖 → 次年 9 月清廷下诏立停千年科举！'
        : '盖棺定论双面遗产：既启迪西方文官考选，又因僵化错失科学革命！',
      KEJU_WIDTH * 0.5,
      148
    );

    // Top 1904 -> 1905 Milestone Banner (Dims lightly once Scale drops below at 302s)
    const bannerDim = sec >= 302.0 ? 0.58 : 1.0;
    ctx.save();
    ctx.globalAlpha = alpha * (1 - timelineBlend) * bannerDim;
    drawPalaceCard(
      ctx,
      140,
      196,
      1640,
      116,
      'rgba(252, 211, 77, 0.55)',
      'rgba(14, 20, 42, 0.94)',
      18
    );
    drawKejuBadge(ctx, 360, 236, '1904 甲辰 · 末代状元刘春霖', '#0F172A', KEJU_COLORS.imperialGold, '#FFF', 21);
    drawInkArrow(ctx, 560, 236, 755, 236, clamp01((sec - 294.8) / 1.2), KEJU_COLORS.vermilion, 4);
    drawKejuBadge(ctx, 960, 236, '1905.09.02 诏准立停科举', '#FFFFFF', KEJU_COLORS.vermilion, '#FCD34D', 22);
    drawInkArrow(ctx, 1170, 236, 1345, 236, clamp01((sec - 296.5) / 1.2), KEJU_COLORS.cyanBright, 4);
    drawKejuBadge(ctx, 1545, 236, '改办新式学堂启现代教育', '#0F172A', KEJU_COLORS.cyanBright, '#FFF', 21);

    ctx.textAlign = 'center';
    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.textMain;
    ctx.fillText('刘春霖自题「第一人中最后人」 — 1300 年科举机器正式画上历史句号', KEJU_WIDTH * 0.5, 286);
    ctx.restore();

    // CENTER STAGE PHYSICS BALANCE SCALE (y = 330..682)
    drawPalaceCard(
      ctx,
      140,
      332,
      1640,
      350,
      'rgba(252, 211, 77, 0.45)',
      'rgba(10, 15, 34, 0.94)',
      20
    );

    const scalePivotX = 960;
    const scalePivotY = 408;

    // Physics beam tilt angle!
    const tLeftDrop = sec - 301.8;
    const tRightDrop = sec - 305.2;
    let targetAngle = 0;
    let wobble = 0;
    if (tLeftDrop > 0 && tRightDrop <= 0) {
      targetAngle = -0.14; // tilts down left!
      wobble = dampedWave(tLeftDrop, 8.5, 2.8) * 0.12;
    } else if (tRightDrop > 0) {
      targetAngle = lerp(-0.14, 0.02, easeOutCubic(clamp01(tRightDrop / 0.65)));
      wobble = dampedWave(tRightDrop, 9.0, 2.6) * 0.14;
    }
    const beamAngle = targetAngle + wobble;

    // Golden Central Fulcrum Pedestal
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = KEJU_COLORS.imperialGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(scalePivotX - 38, 650);
    ctx.lineTo(scalePivotX + 38, 650);
    ctx.lineTo(scalePivotX + 10, scalePivotY);
    ctx.lineTo(scalePivotX - 10, scalePivotY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilting Golden Balance Beam
    const armLen = 405;
    const lx = scalePivotX - Math.cos(beamAngle) * armLen;
    const ly = scalePivotY - Math.sin(beamAngle) * armLen;
    const rx = scalePivotX + Math.cos(beamAngle) * armLen;
    const ry = scalePivotY + Math.sin(beamAngle) * armLen;

    ctx.strokeStyle = KEJU_COLORS.imperialGold;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(rx, ry);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(scalePivotX, scalePivotY, 10, 0, Math.PI * 2);
    ctx.fill();

    // Hanging Left Pan (Positive World Legacy) & Right Pan (Negative Rigidity)
    const drawPan = (
      px: number,
      py: number,
      col: string,
      title: string,
      sub: string,
      dropped: boolean
    ) => {
      // Visible Hanging Chains & Golden Brass Pan Tray ABOVE text card!
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - 155, py + 72);
      ctx.moveTo(px, py);
      ctx.lineTo(px + 155, py + 72);
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(px - 185, py + 70, 370, 12, 6);
      ctx.fill();

      if (dropped) {
        drawPalaceCard(ctx, px - 235, py + 92, 470, 86, col, 'rgba(14, 22, 42, 0.96)', 14);
        ctx.textAlign = 'center';
        ctx.font = '800 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = col;
        ctx.fillText(title, px, py + 122);
        ctx.font = '600 18px "Noto Sans SC", sans-serif';
        ctx.fillStyle = KEJU_COLORS.textMain;
        ctx.fillText(sub, px, py + 154);
      }
    };

    drawPan(
      lx,
      ly,
      KEJU_COLORS.jade,
      '功：打破血统 + 启发西方文官制',
      '1854 英国现代公考制度即受科举直接感召',
      tLeftDrop > 0
    );
    drawPan(
      rx,
      ry,
      KEJU_COLORS.vermilion,
      '过：八股驯化 + 窒息科学创新',
      '唯一考卷垄断回报，晚清错失科学转向时机',
      tRightDrop > 0
    );

    if (sec < 302.0) {
      drawSlamStamp(ctx, scalePivotX, 558, '即将上秤权衡千年功过…', sec, 299.0, {
        color: KEJU_COLORS.imperialGold,
        fontSize: 23,
        angle: 0,
      });
    }

    ctx.restore();
  }

  // Beat 8B (310 - 322.5s): TRAVELING GOLDEN BEACON SCANNING THE 605 - 1905 HORIZON!
  if (timelineBlend * (1 - creditsBlend) > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * timelineBlend * (1 - creditsBlend);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 40px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = KEJU_COLORS.imperialGold;
    ctx.fillText(
      '一镜收藏 · 中国科举 1300 年（605 — 1905）八大关键坐标',
      KEJU_WIDTH * 0.5,
      148
    );

    drawPalaceCard(
      ctx,
      130,
      196,
      1660,
      484,
      'rgba(252, 211, 77, 0.52)',
      'rgba(10, 15, 34, 0.94)',
      20
    );

    // Base horizon track
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.25)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(205, 440);
    ctx.lineTo(1715, 440);
    ctx.stroke();

    const nodes = [
      { year: '605 隋', l1: '隋炀帝设进士科', l2: '科举正式诞生', up: true, col: KEJU_COLORS.jade },
      { year: '690 唐', l1: '武则天创殿试', l2: '并设武举选将', up: false, col: KEJU_COLORS.cyanBright },
      { year: '992–1015 宋', l1: '锁院·糊名·誊录', l2: '墨卷重抄朱卷', up: true, col: KEJU_COLORS.imperialGold },
      { year: '1487 明', l1: '八股制义定型', l2: '四书五经代立言', up: false, col: KEJU_COLORS.orangeBright },
      { year: '1598 明', l1: '赵秉忠状元卷', l2: '唯一存世明状元卷', up: true, col: KEJU_COLORS.jade },
      { year: '1858 清', l1: '戊午科场大案', l2: '斩一品主考柏葰', up: false, col: KEJU_COLORS.vermilion },
      { year: '1904 清', l1: '末代状元刘春霖', l2: '第一人中最后人', up: true, col: KEJU_COLORS.cyanBright },
      { year: '1905 清', l1: '诏准立停科举', l2: '1300年制度谢幕', up: false, col: KEJU_COLORS.imperialGold },
    ];

    // Beacon travels across nodes sequentially 310.2 -> 318.2s, leaving FULL BRIGHT panorama from 318.2..322.5s!
    const sweepProg = clamp01((sec - 310.2) / 7.8);
    const sweepX = lerp(240, 1682, sweepProg);

    // Illuminated Golden Horizon Trail following beacon
    ctx.strokeStyle = KEJU_COLORS.imperialGold;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(205, 440);
    ctx.lineTo(sweepX, 440);
    ctx.stroke();

    // Glowing Comet Orb at Beacon Tip
    if (sweepProg < 0.99) {
      const orbG = ctx.createRadialGradient(sweepX, 440, 2, sweepX, 440, 32);
      orbG.addColorStop(0, '#FFFFFF');
      orbG.addColorStop(0.4, KEJU_COLORS.imperialGold);
      orbG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = orbG;
      ctx.beginPath();
      ctx.arc(sweepX, 440, 32, 0, Math.PI * 2);
      ctx.fill();
    }

    const sweepIdx = sweepProg * nodes.length;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const nx = 240 + i * 206;
      const reached = smoothstep(i - 0.35, i + 0.35, sweepIdx);
      const isHead = Math.abs(sweepIdx - i) < 0.7 && sweepProg < 0.98;
      const popScale = isHead ? 1.07 : reached > 0.8 ? 1.0 : 0.92;

      ctx.save();
      ctx.globalAlpha =
        alpha * timelineBlend * (1 - creditsBlend) * lerp(0.18, 1.0, reached);

      ctx.beginPath();
      ctx.arc(nx, 440, isHead ? 14 : 11, 0, Math.PI * 2);
      ctx.fillStyle = n.col;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();

      if (reached > 0.1) {
        drawShockwaveRing(ctx, nx, 440, (sweepIdx - i) * 0.7, 45, n.col, 0.7);
      }

      const stemEndY = n.up ? 384 : 496;
      ctx.strokeStyle = n.col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(nx, 440);
      ctx.lineTo(nx, stemEndY);
      ctx.stroke();

      const boxY = n.up ? 244 : 500;
      ctx.translate(nx, boxY + 67);
      ctx.scale(popScale, popScale);
      drawPalaceCard(
        ctx,
        -90,
        -67,
        180,
        134,
        n.col,
        'rgba(12, 18, 38, 0.95)',
        14
      );

      ctx.textAlign = 'center';
      ctx.font = '900 22px "JetBrains Mono", "Noto Sans SC", sans-serif';
      ctx.fillStyle = n.col;
      ctx.fillText(n.year, 0, -35);

      ctx.font = '700 20px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textMain;
      ctx.fillText(n.l1, 0, 7);
      ctx.fillStyle = KEJU_COLORS.textSub;
      ctx.fillText(n.l2, 0, 39);

      ctx.restore();
    }

    ctx.restore();
  }

  // Beat 8C (322.5 - 330s): Staggered Closing Bibliography & Credits Card
  if (creditsBlend > 0.01) {
    const cdt = sec - 322.5;
    ctx.save();
    ctx.globalAlpha = alpha * creditsBlend;

    drawPalaceCard(
      ctx,
      220,
      148,
      1480,
      564,
      KEJU_COLORS.imperialGold,
      'rgba(10, 15, 34, 0.96)',
      26
    );

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawBrushRevealText(
      ctx,
      '千 年 科 举  ·  历 史 镜 鉴',
      KEJU_WIDTH * 0.5,
      232,
      clamp01(cdt / 1.1),
      {
        font: '900 54px "Noto Serif SC", "Songti SC", serif',
        fillStyle: KEJU_COLORS.imperialGold,
        glowTipColor: 'rgba(252, 211, 77, 0.7)',
      }
    );

    ctx.font = 'italic 24px "Georgia", serif';
    ctx.fillStyle = KEJU_COLORS.textSub;
    ctx.fillText(
      '1,300 Years of the Chinese Imperial Examination (605 – 1905 CE)',
      KEJU_WIDTH * 0.5,
      284
    );

    ctx.strokeStyle = 'rgba(252, 211, 77, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(340, 320);
    ctx.lineTo(1580, 320);
    ctx.stroke();

    const credits = [
      ['核心古籍出处', '《隋书》 · 《晋书·刘毅传》 · 《唐摭言》 · 《聊斋志异·王子安》 · 《日知录》 · 《清史稿》'],
      ['馆藏文物图源', '明赵秉忠状元卷 · 宋《殿试策士图》 · 明仇英《观榜图》 · 清徐扬《姑苏繁华图》 · 清夹带坎肩'],
      ['关键制度脉络', '605 进士科 → 690 殿试武举 → 宋锁院糊名誊录 → 明清四级八股 → 1905 诏停科举'],
      ['背景音乐与制作', 'We Never（Vibe知识大赏永久主题曲） · @VibePlay 逐拍剧场动效生成'],
    ];

    for (let i = 0; i < credits.length; i++) {
      const rp = smoothstep(0.6 + i * 0.4, 1.1 + i * 0.4, cdt);
      if (rp <= 0.01) continue;
      const cy = 372 + i * 58 + lerp(16, 0, easeOutCubic(rp));
      ctx.save();
      ctx.globalAlpha *= rp;
      ctx.textAlign = 'right';
      ctx.font = '800 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.imperialGold;
      ctx.fillText(credits[i][0], 545, cy);

      ctx.textAlign = 'left';
      ctx.font = '600 23px "Noto Sans SC", sans-serif';
      ctx.fillStyle = KEJU_COLORS.textMain;
      ctx.fillText(`·  ${credits[i][1]}`, 570, cy);
      ctx.restore();
    }

    if (cdt >= 2.2) {
      drawSlamStamp(
        ctx,
        KEJU_WIDTH * 0.5,
        642,
        '感谢看完 · 点赞收藏这一份 1300 年中国科举档案!',
        sec,
        324.7,
        {
          color: '#0F172A',
          fontSize: 23,
          angle: 0,
          bgFill: KEJU_COLORS.imperialGold,
        }
      );
    }

    ctx.restore();
  }

  ctx.restore();
}
