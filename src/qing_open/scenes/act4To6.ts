import {
  applyPoseCamera,
  clamp01,
  drawTransitionOverlays,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  mulberry32,
  SceneCameraPose,
  smoothstep,
  SPRING_POP,
  SPRING_UI,
  springCurve,
} from '../motionEngine';
import {
  drawArchiveFrame,
  drawGlowingPill,
  drawShockwavePulse,
  drawSpringCalloutPin,
  drawVerticalStrikeStamp,
  QOImageMap,
} from '../canvasHelpers';
import { QO_COLORS, QO_CUE_TIMES } from '../constants';

const SHIPPING_BEADS = (() => {
  const rng = mulberry32(189502);
  return Array.from({ length: 75 }, (_, i) => ({
    lane: i % 3,
    phase: rng(),
    speed: 0.28 + rng() * 0.22,
    size: 2.5 + rng() * 2.5,
  }));
})();

/**
 * ACT 4: 1820-1890 Double-Track Bifurcation (Hardware Alone vs Deep Institutional Reform)
 */
export function drawAct4DualTrackFork(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.35 || sec > actEndSec + 0.35) return;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    const dtScene = Math.max(0, sec - actStartSec);
    const originX = 285;
    const originY = 460;

    // Header badge
    drawGlowingPill(
      ctx,
      960,
      168,
      '1820–1890 十九世纪双轨历史分叉推演',
      QO_COLORS.brightGold,
      'rgba(6, 10, 22, 0.92)',
      QO_COLORS.imperialGold,
      24,
      dtScene + 0.35
    );

    // Track A curve points (Upper Dashed Crimson Track: Hardware without Reform -> Slow Decline)
    const drawCurveTrack = (
      pts: { x: number; y: number }[],
      progress: number,
      col: string,
      dashed: boolean,
      alpha: number
    ) => {
      if (progress <= 0.01) return;
      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.strokeStyle = col;
      ctx.lineWidth = dashed ? 4 : 5.5;
      ctx.lineCap = 'round';
      if (dashed) ctx.setLineDash([12, 10]);
      ctx.shadowColor = col;
      ctx.shadowBlur = dashed ? 8 : 16;

      ctx.beginPath();
      const totalSeg = pts.length - 1;
      const maxVal = progress * totalSeg;
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < totalSeg; i++) {
        if (maxVal <= i) break;
        const localP = clamp01(maxVal - i);
        const p0 = pts[i];
        const p1 = pts[i + 1];
        ctx.lineTo(lerp(p0.x, p1.x, localP), lerp(p0.y, p1.y, localP));
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    };

    const trackAPts = [
      { x: originX, y: originY },
      { x: 560, y: 270 },
      { x: 960, y: 245 },
      { x: 1380, y: 295 },
      { x: 1640, y: 345 },
    ];
    const trackBPts = [
      { x: originX, y: originY },
      { x: 560, y: 635 },
      { x: 920, y: 615 },
      { x: 1290, y: 575 },
      { x: 1640, y: 520 },
    ];

    const dtA = sec - QO_CUE_TIMES.c22_fork2.startSec;
    const pA = clamp01((dtA + 0.3) / 2.6);
    const dtB = sec - QO_CUE_TIMES.c23_fork3.startSec;
    const pB = clamp01((dtB + 0.25) / 3.8);

    // Track A dims gracefully once Track B takes focus at c23+
    const aDim = sec > QO_CUE_TIMES.c23_fork3.startSec + 0.6 ? 0.42 : 1.0;

    drawCurveTrack(trackAPts, pA, QO_COLORS.cinnabarRed, true, aDim);
    drawCurveTrack(trackBPts, pB, QO_COLORS.jadeTeal, false, 1.0);

    // 1868 Japan Meiji Restoration vertical timeline marker
    const meijiDt = sec - QO_CUE_TIMES.c25_fork5.startSec;
    if (meijiDt > 0) {
      const mAlpha = clamp01(meijiDt / 0.35);
      ctx.save();
      ctx.globalAlpha *= mAlpha;
      const mx = 1480;
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(mx, 205);
      ctx.lineTo(mx, 745);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = QO_COLORS.brightGold;
      ctx.textAlign = 'center';
      ctx.fillText('1868 明治维新基准线', mx, 768);
      ctx.restore();
    }

    // Origin anchor node
    const spOrig = springCurve(dtScene + 0.2, SPRING_POP.k, SPRING_POP.d);
    ctx.save();
    ctx.fillStyle = QO_COLORS.brightGold;
    ctx.shadowColor = QO_COLORS.imperialGold;
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(originX, originY, 16 * Math.max(0.5, spOrig), 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.textAlign = 'center';
    ctx.font = '800 24px "Noto Sans SC", sans-serif';
    ctx.fillStyle = QO_COLORS.brightGold;
    ctx.fillText('1793', originX, originY - 34);
    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = QO_COLORS.textSub;
    ctx.fillText('海门敞开分叉点', originX, originY + 38);
    ctx.restore();

    // Track A Milestones (y strictly <= 375)
    if (dtA > 0) {
      ctx.save();
      ctx.globalAlpha *= aDim;
      const nodesA = [
        { x: 640, y: 263, title: '轨道 A：只买船炮不改制', sub: '短期海防增强 · 皇权财政僵化', delay: 0.1 },
        { x: 1180, y: 270, title: '滑向「大号奥斯曼」困境', sub: '内耗拖垮现代化转型窗口', delay: 1.1 },
      ];
      nodesA.forEach((n) => {
        const dt = dtA - n.delay;
        if (dt <= 0) return;
        const sp = springCurve(dt, SPRING_POP.k, SPRING_POP.d);
        ctx.fillStyle = QO_COLORS.cinnabarRed;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 10 * Math.max(0.4, sp), 0, Math.PI * 2);
        ctx.fill();

        ctx.textAlign = 'center';
        ctx.font = '800 24px "Noto Sans SC", sans-serif';
        ctx.fillStyle = '#FDA4AF';
        ctx.fillText(n.title, n.x, n.y - 36);
        ctx.font = '600 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = QO_COLORS.textSub;
        ctx.fillText(n.sub, n.x, n.y + 34);
      });
      if (dtA > 1.3) {
        drawVerticalStrikeStamp(
          ctx,
          1645,
          310,
          '器物',
          '困局',
          sec,
          QO_CUE_TIMES.c22_fork2.startSec + 1.3,
          -0.08,
          98,
          QO_COLORS.cinnabarRed
        );
      }
      ctx.restore();
    }

    // Track B Milestones (y strictly between 485..735)
    const nodesB = [
      {
        dt: sec - QO_CUE_TIMES.c23_fork3.startSec,
        x: 560,
        y: 635,
        title: '轨道 B：自由港倒逼改革',
        sub: '贸易规模迫使产权立信',
        col: QO_COLORS.emeraldGreen,
      },
      {
        dt: sec - QO_CUE_TIMES.c24_fork4.startSec,
        x: 920,
        y: 615,
        title: '自主关税 + 实学书院',
        sub: '现代工程师阶层提前成型',
        col: QO_COLORS.porcelainCyan,
      },
      {
        dt: sec - (QO_CUE_TIMES.c24_fork4.startSec + 1.3),
        x: 1290,
        y: 575,
        title: '股份银行 + 渐进立宪',
        sub: '现代财税释放本土民资',
        col: QO_COLORS.brightGold,
      },
      {
        dt: sec - QO_CUE_TIMES.c25_fork5.startSec,
        x: 1640,
        y: 520,
        title: '早明治 30 年起飞',
        sub: '摆脱近代百年挨打困局',
        col: QO_COLORS.emeraldGreen,
      },
    ];

    nodesB.forEach((n) => {
      if (n.dt <= 0) return;
      const sp = springCurve(n.dt, SPRING_POP.k, SPRING_POP.d);
      if (n.dt < 0.7) {
        drawShockwavePulse(ctx, n.x, n.y, n.dt, 58, n.col, 0.7);
      }
      ctx.fillStyle = n.col;
      ctx.shadowColor = n.col;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 11 * Math.max(0.4, sp), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.textAlign = 'center';
      ctx.font = '800 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = n.col;
      ctx.fillText(n.title, n.x, n.y + 40);
      ctx.font = '600 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = QO_COLORS.textMain;
      ctx.fillText(n.sub, n.x, n.y + 74);
    });
  });

  drawTransitionOverlays(ctx, pose, QO_COLORS.jadeTeal, sec);
}

/**
 * ACT 5: Global Pacific Shipping Routes + Real 1890s Shanghai Bund Wharves
 */
export function drawAct5PacificCentury(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: QOImageMap,
  actStartSec: number,
  actEndSec: number
): void {
  if (sec < actStartSec - 0.35 || sec > actEndSec + 0.35) return;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    const dtScene = Math.max(0, sec - actStartSec);

    // Left World Map Maritime Network Card
    const mx = 560;
    const my = 435;
    const mw = 860;
    const mh = 515;
    const x0 = mx - mw * 0.5;
    const y0 = my - mh * 0.5;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x0, y0, mw, mh, 18);
    ctx.clip();

    ctx.fillStyle = '#041226';
    ctx.fillRect(x0, y0, mw, mh);

    if (imgs.worldMap && imgs.worldMap.complete) {
      ctx.save();
      ctx.globalAlpha *= 0.65;
      // Equirectangular map shifted slightly so East Asia + Pacific sit harmoniously
      const sc = Math.max(mw / imgs.worldMap.naturalWidth, mh / imgs.worldMap.naturalHeight);
      const dw = imgs.worldMap.naturalWidth * sc;
      const dh = imgs.worldMap.naturalHeight * sc;
      ctx.drawImage(imgs.worldMap, mx - dw * 0.5 - 30, my - dh * 0.5, dw, dh);
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(5, 11, 24, 0.34)';
    ctx.fillRect(x0, y0, mw, mh);

    // Hub calibrated directly onto East China Coast (Shanghai / Yangtze Estuary on equirectangular worldMap)
    const hub = { x: 872, y: 354 };
    const routes = [
      { target: { x: 988, y: 348 }, label: '太平洋航线', col: QO_COLORS.brightGold },
      { target: { x: 526, y: 306 }, label: '欧亚大西洋航线', col: QO_COLORS.porcelainCyan },
      { target: { x: 852, y: 540 }, label: '南洋澳新航网', col: QO_COLORS.emeraldGreen },
    ];

    routes.forEach((r, idx) => {
      const midX = (hub.x + r.target.x) * 0.5 + (idx === 2 ? -24 : 0);
      const midY = (hub.y + r.target.y) * 0.5 + (idx === 0 ? -36 : idx === 1 ? -65 : 10);
      ctx.strokeStyle = r.col;
      ctx.lineWidth = 2.6;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(hub.x, hub.y);
      ctx.quadraticCurveTo(midX, midY, r.target.x, r.target.y);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    for (const b of SHIPPING_BEADS) {
      const r = routes[b.lane];
      const t = (sec * b.speed + b.phase) % 1;
      const midX = (hub.x + r.target.x) * 0.5 + (b.lane === 2 ? -24 : 0);
      const midY =
        (hub.y + r.target.y) * 0.5 + (b.lane === 0 ? -36 : b.lane === 1 ? -65 : 10);
      const u = 1 - t;
      const bx = u * u * hub.x + 2 * u * t * midX + t * t * r.target.x;
      const by = u * u * hub.y + 2 * u * t * midY + t * t * r.target.y;

      ctx.save();
      ctx.globalAlpha *= Math.sin(t * Math.PI);
      ctx.fillStyle = r.col;
      ctx.beginPath();
      ctx.arc(bx, by, b.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Glowing East Asian Shipping Hub Pulse
    const pulse = 1 + 0.16 * Math.sin(sec * 3.2);
    ctx.fillStyle = QO_COLORS.brightGold;
    ctx.shadowColor = QO_COLORS.imperialGold;
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(hub.x, hub.y, 11 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();

    ctx.strokeStyle = 'rgba(245, 185, 66, 0.58)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x0, y0, mw, mh, 18);
    ctx.stroke();

    // Three Crisp Callout Outcome Pins synced cleanly across c27, c28, c29 (zero collision!)
    const dt27 = sec - QO_CUE_TIMES.c27_world2.startSec;
    if (dt27 > 0) {
      drawGlowingPill(
        ctx,
        340,
        748,
        '避开十亿两白银赔款失血',
        QO_COLORS.emeraldGreen,
        'rgba(5, 10, 22, 0.94)',
        QO_COLORS.emeraldGreen,
        23,
        dt27
      );
    }

    const dt29 = sec - QO_CUE_TIMES.c29_world4.startSec;
    if (dt29 > 0) {
      drawGlowingPill(
        ctx,
        755,
        748,
        '铁路连通腹地 · 太平洋多极崛起',
        QO_COLORS.porcelainCyan,
        'rgba(5, 10, 22, 0.94)',
        QO_COLORS.porcelainCyan,
        23,
        dt29
      );
    }

    // Right Side: Real Historical 1890s Shanghai Bund Wharves (CC0)
    const bundDt = sec - QO_CUE_TIMES.c28_world3.startSec;
    drawArchiveFrame(ctx, {
      img: imgs.shanghaiBund,
      cx: 1445,
      cy: 430,
      maxW: 690,
      maxH: 485,
      caption: '上海外滩蒸汽轮船码头实拍（CC0）· 世界级金融航运枢纽',
      elapsedSec: Math.max(0.25, bundDt + 1.8),
      sec,
      spotlightPhase: 0.35 + clamp01(dtScene / 18) * 0.4,
      borderAccent: 'rgba(56, 189, 248, 0.72)',
      loupe:
        bundDt > 0
          ? {
              xNorm: 0.42,
              yNorm: 0.44,
              r: 68,
              label: '远洋汽船货栈',
              mag: 1.75,
            }
          : undefined,
    });

    const dt30 = sec - QO_CUE_TIMES.c30_world5.startSec;
    if (dt30 > 0) {
      drawGlowingPill(
        ctx,
        1445,
        748,
        '主动主导而非枪炮强加的现代化',
        QO_COLORS.brightGold,
        'rgba(6, 10, 22, 0.94)',
        QO_COLORS.brightGold,
        23,
        dt30
      );
    }
  });

  drawTransitionOverlays(ctx, pose, QO_COLORS.brightGold, sec);
}

/**
 * ACT 6: Pullback-Cool Finale ("Isolation Locks the Nervous System of a Civilization")
 */
export function drawAct6ClosingWindow(
  ctx: CanvasRenderingContext2D,
  sec: number,
  pose: SceneCameraPose,
  imgs: QOImageMap,
  actStartSec: number
): void {
  if (sec < actStartSec - 0.35) return;

  applyPoseCamera(ctx, pose, 0, 0, 0, 0, () => {
    const dt = Math.max(0, sec - actStartSec);

    // Central Astrolabe Door Ring gently parting open over translucent historical vistas
    const cx = 960;
    const cy = 365;
    const r = 195;

    const halo = ctx.createRadialGradient(cx, cy, r * 0.65, cx, cy, r * 1.55);
    halo.addColorStop(0, 'rgba(245, 185, 66, 0.24)');
    halo.addColorStop(0.55, 'rgba(56, 189, 248, 0.10)');
    halo.addColorStop(1, 'rgba(5, 8, 20, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.55, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#060D1E';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    if (imgs.cantonFactories && imgs.cantonFactories.complete) {
      const z = 1.0 + clamp01(dt / 20) * 0.08;
      const sc = Math.max(
        (r * 2.1 * z) / imgs.cantonFactories.naturalWidth,
        (r * 2.1 * z) / imgs.cantonFactories.naturalHeight
      );
      const dw = imgs.cantonFactories.naturalWidth * sc;
      const dh = imgs.cantonFactories.naturalHeight * sc;
      ctx.save();
      ctx.globalAlpha *= 0.85;
      ctx.drawImage(imgs.cantonFactories, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
      ctx.restore();
    }

    // Gently parting dark wooden shutter doors inside the circular porthole
    const openFrac = smoothstep(0.4, 5.2, dt);
    const doorW = r * (1 - openFrac * 0.82);
    if (doorW > 6) {
      ctx.fillStyle = 'rgba(10, 15, 30, 0.86)';
      ctx.fillRect(cx - r, cy - r, doorW, r * 2);
      ctx.fillRect(cx + r - doorW, cy - r, doorW, r * 2);
      ctx.strokeStyle = QO_COLORS.imperialGold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - r + doorW, cy - r);
      ctx.lineTo(cx - r + doorW, cy + r);
      ctx.moveTo(cx + r - doorW, cy - r);
      ctx.lineTo(cx + r - doorW, cy + r);
      ctx.stroke();
    }
    ctx.restore();

    // Rotating crisp compass ring around porthole
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 185, 66, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.arc(cx, cy, r + 18, sec * 0.14, sec * 0.14 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Three Golden Pillars Lighting Sequentially Below Porthole (y = 635)
    const pillars = [
      {
        dt: sec - QO_CUE_TIMES.c32_end2.startSec,
        x: 560,
        title: '睁眼看世界',
        sub: '打破天朝自满与信息茧房',
        col: QO_COLORS.porcelainCyan,
      },
      {
        dt: sec - (QO_CUE_TIMES.c32_end2.startSec + 1.4),
        x: 960,
        title: '产权与创新',
        sub: '让民商盈余流入真实工业',
        col: QO_COLORS.brightGold,
      },
      {
        dt: sec - QO_CUE_TIMES.c33_end3.startSec,
        x: 1360,
        title: '制度自省力',
        sub: '保持文明自我纠错神经灵敏',
        col: QO_COLORS.emeraldGreen,
      },
    ];

    pillars.forEach((p) => {
      if (p.dt <= 0) return;
      const sp = springCurve(p.dt, SPRING_UI.k, SPRING_UI.d);
      const a = clamp01(p.dt / 0.25);
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.translate(p.x, 645 + (1 - sp) * 20);
      ctx.scale(lerp(0.92, 1.0, sp), lerp(0.92, 1.0, sp));

      ctx.fillStyle = 'rgba(7, 12, 24, 0.90)';
      ctx.strokeStyle = p.col;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-165, -44, 330, 88, 16);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 26px "Noto Sans SC", sans-serif';
      ctx.fillStyle = p.col;
      ctx.fillText(p.title, 0, -14);
      ctx.font = '600 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = QO_COLORS.textSub;
      ctx.fillText(p.sub, 0, 20);
      ctx.restore();
    });

    // Scholarly References & Image Attribution Block (clears subtitle zone safely; gently drops centered after c34 ends at 140.4s)
    const endDt = sec - QO_CUE_TIMES.c34_outro.startSec;
    if (endDt > 0) {
      const refAlpha = smoothstep(
        QO_CUE_TIMES.c34_outro.startSec + 0.5,
        QO_CUE_TIMES.c34_outro.startSec + 1.5,
        sec
      );
      const refY =
        sec <= QO_CUE_TIMES.c34_outro.endSec
          ? 746
          : lerp(746, 800, smoothstep(QO_CUE_TIMES.c34_outro.endSec, QO_CUE_TIMES.c34_outro.endSec + 0.8, sec));

      ctx.save();
      ctx.globalAlpha *= refAlpha;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = QO_COLORS.silverWhite;
      ctx.fillText(
        '学术参考：Angus Maddison (2001) · Mark Elvin《中国历史的模式》· Kenneth Pomeranz《大分流》· 清史档案',
        960,
        refY
      );
      ctx.font = '600 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = QO_COLORS.textMuted;
      ctx.fillText(
        '图源：Wikimedia Commons Public Domain / CC0（广州十三行 / 1793 马戛尔尼草图 / HMS Nemesis / 福州船政 / 上海外滩）· 历史推演示意',
        960,
        refY + 36
      );
      ctx.restore();
    }
  });

  drawTransitionOverlays(ctx, pose, QO_COLORS.brightGold, sec);
}
