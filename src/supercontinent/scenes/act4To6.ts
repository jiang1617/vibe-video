import {
  applyCamera,
  clamp01,
  dampedWave,
  drawBrushRevealText,
  drawCalloutPin,
  drawFloatingPill,
  drawKineticBigNumber,
  drawMorphingContinentsGlobe,
  drawShockwaveRing,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  SCImageMap,
  smoothstep,
} from '../canvasHelpers';
import {
  SC_COLORS,
  SC_CUE_TIMES,
  SC_DURATION_SEC,
  SC_HEIGHT,
  SC_WIDTH,
} from '../constants';

function drawHypercaneSpiral(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  maxR: number,
  sec: number,
  intensity: number
): void {
  const p = clamp01(intensity);
  if (p <= 0.02) return;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-sec * 3.4);

  // Outer rotating storm glow
  const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, maxR);
  glow.addColorStop(0, `rgba(254, 240, 138, ${(0.55 * p).toFixed(2)})`);
  glow.addColorStop(0.35, `rgba(56, 189, 248, ${(0.42 * p).toFixed(2)})`);
  glow.addColorStop(0.8, `rgba(14, 165, 233, ${(0.18 * p).toFixed(2)})`);
  glow.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, maxR, 0, Math.PI * 2);
  ctx.fill();

  // Four logarithmic spiral cloud arms
  for (let arm = 0; arm < 4; arm++) {
    const baseAngle = (arm * Math.PI) / 2;
    ctx.strokeStyle =
      arm % 2 === 0
        ? `rgba(224, 242, 254, ${(0.85 * p).toFixed(2)})`
        : `rgba(56, 189, 248, ${(0.72 * p).toFixed(2)})`;
    ctx.lineWidth = lerp(2.5, 5.5, p);
    ctx.beginPath();
    for (let s = 0; s <= 26; s++) {
      const f = s / 26;
      const a = baseAngle + f * Math.PI * 2.1;
      const r = lerp(10, maxR * 0.92, f);
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Calm dark cyclone eye center
  ctx.fillStyle = '#041229';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FCD34D';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore();
}

export function drawAct4PanthalassaAndBio(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number
): void {
  if (envAlpha <= 0.01) return;

  const tO1 = SC_CUE_TIMES.c22_ocean1.startSec;
  const tO2 = SC_CUE_TIMES.c23_ocean2.startSec;
  const tO3 = SC_CUE_TIMES.c24_ocean3.startSec;
  const tB1 = SC_CUE_TIMES.c25_bio1.startSec;
  const tB2 = SC_CUE_TIMES.c26_bio2.startSec;
  const tB3 = SC_CUE_TIMES.c27_bio3.startSec;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  // ===================== PHASE A: PANTHALASSA MEGA-HURRICANES =====================
  if (sec < tB1 + 0.35) {
    const fadeOut = 1 - smoothstep(tB1 - 0.3, tB1 + 0.35, sec);
    const windBuild = smoothstep(tO1, tO3 + 1.2, sec);
    const landfallSec = tO3 + 1.15;
    const dtHit = sec - landfallSec;
    const stormShake = dtHit > 0 ? dampedWave(dtHit, 18, 3.8) * 10 : 0;

    ctx.save();
    ctx.globalAlpha *= fadeOut;

    applyCamera(
      ctx,
      {
        zoom: lerp(0.98, 1.07, windBuild),
        panX: lerp(35, -35, windBuild),
        panY: 0,
        shakeX: stormShake,
        shakeY: stormShake * 0.6,
      },
      () => {
        const gx = 735;
        const gy = 480;
        const gr = 285;

        drawMorphingContinentsGlobe(ctx, {
          cx: gx,
          cy: gy,
          radius: gr,
          mergeProg: 1.0,
          sec,
          viewAngleOcean: true,
        });

        // Hypercane marches leftward across 20,000km unobstructed fetch toward Supercontinent eastern rim
        const trackProg = easeInOutCubic(smoothstep(tO1 + 0.5, tO3 + 1.8, sec));
        const stormX = lerp(gx + 165, gx - 215, trackProg);
        const stormY = gy - Math.sin(trackProg * Math.PI) * 52;
        const stormR = lerp(45, 118, windBuild);

        // Fetch runway track line
        ctx.strokeStyle = 'rgba(252, 211, 77, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(gx + 170, gy);
        ctx.lineTo(gx - 220, gy);
        ctx.stroke();
        ctx.setLineDash([]);

        drawHypercaneSpiral(ctx, stormX, stormY, stormR, sec, 0.45 + 0.55 * windBuild);
        drawShockwaveRing(ctx, gx - 215, gy, dtHit, 195, SC_COLORS.oceanCyan, 0.95);

        const mph = Math.round(lerp(150, 345, windBuild));
        drawKineticBigNumber(
          ctx,
          1455,
          380,
          `${mph} km/h`,
          '超 5 级超级飓风',
          '两万公里无遮挡暖洋持续供能',
          windBuild > 0.65 ? SC_COLORS.infernoRed : SC_COLORS.oceanCyan,
          smoothstep(tO2 - 0.3, tO2 + 0.6, sec),
          sec
        );

        drawCalloutPin(
          ctx,
          gx + 120,
          gy + 95,
          1215,
          600,
          '地球 70% 单一泛大洋',
          '无大陆或岛弧摩擦削弱台风动能',
          SC_COLORS.iceBlue,
          smoothstep(tO1 + 0.5, tO1 + 1.4, sec),
          'left'
        );
      }
    );
    ctx.restore();
  }

  // ===================== PHASE B: ISLAND ISOLATION SHATTER & HOMOGENIZATION =====================
  if (sec >= tB1 - 0.35) {
    const fin = smoothstep(tB1 - 0.3, tB1 + 0.45, sec);
    const collapseProg = smoothstep(tB2 - 0.1, tB3 + 1.0, sec);

    ctx.save();
    ctx.globalAlpha *= fin;

    applyCamera(
      ctx,
      {
        zoom: lerp(1.0, 1.05, collapseProg),
        panX: 0,
        panY: 0,
      },
      () => {
        const cx = 960;
        const cy = 465;

        // Central Apex Continent Arena
        const coreR = 148;
        const coreG = ctx.createRadialGradient(cx, cy, 12, cx, cy, coreR * 1.4);
        coreG.addColorStop(0, 'rgba(244, 63, 94, 0.45)');
        coreG.addColorStop(0.7, 'rgba(217, 119, 6, 0.28)');
        coreG.addColorStop(1, 'rgba(4, 7, 18, 0)');
        ctx.fillStyle = coreG;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR * 1.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1E293B';
        ctx.strokeStyle = SC_COLORS.infernoRed;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 32px "Noto Sans SC", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('统一超级大陆', cx, cy - 18);
        ctx.font = '700 23px "Noto Sans SC", sans-serif';
        ctx.fillStyle = SC_COLORS.infernoRed;
        ctx.fillText('大型顶级掠食者主场', cx, cy + 22);

        // Two Sanctuary Islands (Left: Australia Marsupials, Right: Madagascar Lemurs)
        const islands = [
          {
            line1: '澳洲板块',
            line2: '有袋类 · 袋鼠',
            subBefore: '大洋隔离演化避难所',
            subAfter: '隔离消失 · 竞争边缘化',
            startX: 350,
            endX: cx - 310,
            y: cy - 10,
            color: SC_COLORS.landEmerald,
          },
          {
            line1: '马达加斯加',
            line2: '原猴类 · 狐猴',
            subBefore: '孤岛独有演化分支',
            subAfter: '直面外敌 · 生物同质化',
            startX: 1570,
            endX: cx + 310,
            y: cy - 10,
            color: SC_COLORS.oceanCyan,
          },
        ];

        for (const isl of islands) {
          const ix = lerp(isl.startX, isl.endX, easeInOutCubic(collapseProg));
          const shieldR = lerp(136, 102, collapseProg);

          // Protective Ocean Isolation Halo (shatters as collapseProg -> 1)
          const shieldAlpha = Math.max(0.18, 1 - collapseProg * 0.82);
          ctx.save();
          ctx.globalAlpha *= shieldAlpha;
          ctx.strokeStyle = SC_COLORS.oceanCyan;
          ctx.lineWidth = 3;
          ctx.setLineDash(collapseProg > 0.35 ? [12, 14] : []);
          ctx.beginPath();
          ctx.arc(ix, isl.y, shieldR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Island body
          ctx.fillStyle = collapseProg > 0.55 ? 'rgba(153, 27, 27, 0.70)' : '#113C36';
          ctx.strokeStyle = collapseProg > 0.55 ? SC_COLORS.infernoRed : isl.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(ix, isl.y, 88, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = '900 25px "Noto Sans SC", sans-serif';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(isl.line1, ix, isl.y - 16);
          ctx.font = '700 22px "Noto Sans SC", sans-serif';
          ctx.fillStyle = SC_COLORS.sunGold;
          ctx.fillText(isl.line2, ix, isl.y + 18);

          // Label floats cleanly below island circle
          drawFloatingPill(
            ctx,
            ix,
            isl.y + 140,
            collapseProg < 0.48 ? isl.subBefore : isl.subAfter,
            '#FFFFFF',
            collapseProg < 0.48 ? 'rgba(15, 23, 42, 0.90)' : 'rgba(153, 27, 27, 0.92)',
            collapseProg < 0.48 ? isl.color : SC_COLORS.infernoRed,
            22
          );

          // Predator invasion red arrows snapping outward from central continent after merge
          if (collapseProg > 0.45) {
            const pInv = clamp01((collapseProg - 0.45) / 0.45);
            const sign = ix < cx ? -1 : 1;
            ctx.strokeStyle = SC_COLORS.infernoRed;
            ctx.lineWidth = 4.5;
            ctx.beginPath();
            ctx.moveTo(cx + sign * coreR, cy);
            ctx.lineTo(lerp(cx + sign * coreR, ix - sign * 92, pInv), isl.y);
            ctx.stroke();
          }
        }

        // Bottom KPI Metric (safely above subtitle band at y = 710)
        if (collapseProg > 0.35) {
          const lossPct = Math.round(lerp(100, 38, collapseProg));
          drawBrushRevealText(
            ctx,
            `浅海大陆架与孤岛锐减  →  全球独有演化分支降至 ${lossPct}%`,
            960,
            205,
            clamp01((collapseProg - 0.35) / 0.5),
            {
              font: '800 32px "Noto Sans SC", sans-serif',
              fillStyle: SC_COLORS.sunGold,
              glowTipColor: SC_COLORS.infernoRed,
            }
          );
        }
      }
    );
    ctx.restore();
  }

  ctx.restore();
}

export function drawAct5HumanCivilization(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number
): void {
  if (envAlpha <= 0.01) return;

  const tH1 = SC_CUE_TIMES.c28_human1.startSec;
  const tRail = SC_CUE_TIMES.c29_rail.startSec;
  const tSea1 = SC_CUE_TIMES.c30_sea1.startSec;
  const tSea2 = SC_CUE_TIMES.c31_sea2.startSec;
  const tSea3 = SC_CUE_TIMES.c32_sea3.startSec;
  const tBorder = SC_CUE_TIMES.c33_border.startSec;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  const shiftToTrade = smoothstep(tSea1 - 0.4, tSea1 + 0.6, sec);
  const borderProg = smoothstep(tBorder - 0.3, tBorder + 1.0, sec);

  applyCamera(
    ctx,
    {
      zoom: lerp(1.0, 1.06, clamp01((sec - tH1) / 22.0)),
      panX: lerp(-40, 45, shiftToTrade),
      panY: 0,
    },
    () => {
      const gx = 740;
      const gy = 480;
      const gr = 285;

      drawMorphingContinentsGlobe(ctx, {
        cx: gx,
        cy: gy,
        radius: gr,
        mergeProg: 1.0,
        sec,
        sutureGlow: 0.25,
        infernoHeat: 0.45,
        habitableShrink: borderProg * 0.85,
        hideLabels: true,
      });

      // Key global cities on merged supercontinent (spread label offsets prevent touching)
      const hubs = [
        { name: '北京', x: gx + 0.21 * gr, y: gy - 0.14 * gr, ldx: 32, ldy: -16 },
        { name: '巴黎', x: gx + 0.02 * gr, y: gy - 0.19 * gr, ldx: 2, ldy: -28 },
        { name: '纽约', x: gx - 0.15 * gr, y: gy - 0.15 * gr, ldx: -36, ldy: -20 },
        { name: '里约', x: gx - 0.11 * gr, y: gy + 0.17 * gr, ldx: -30, ldy: 26 },
      ];

      // High-Speed Trans-Continental Laser Rail Network (brightest during c28..c29, dims softly after)
      const railVis =
        smoothstep(tH1, tRail + 0.4, sec) *
        (1 - 0.65 * smoothstep(tSea1 + 1.0, tSea2 + 1.0, sec));

      if (railVis > 0.02) {
        ctx.save();
        ctx.globalAlpha *= railVis;
        ctx.strokeStyle = SC_COLORS.sunGold;
        ctx.shadowColor = SC_COLORS.magmaAmber;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 4;

        const links: Array<[number, number]> = [
          [0, 1],
          [1, 2],
          [2, 3],
        ];
        for (const [i, j] of links) {
          const a = hubs[i];
          const b = hubs[j];
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          // Bullet train luminous pulse gliding between hubs
          const pulse = (sec * 0.75 + i * 0.3) % 1;
          const px = lerp(a.x, b.x, pulse);
          const py = lerp(a.y, b.y, pulse);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(px, py, 6, 0, Math.PI * 2);
          ctx.fill();
        }

        for (const h of hubs) {
          ctx.fillStyle = SC_COLORS.sunGold;
          ctx.beginPath();
          ctx.arc(h.x, h.y, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '800 22px "Noto Sans SC", sans-serif';
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.fillText(h.name, h.x + h.ldx, h.y + h.ldy);
        }

        if (sec < tSea2) {
          drawKineticBigNumber(
            ctx,
            1455,
            405,
            '350 km/h',
            '泛大陆高铁网直通',
            '无需跨洋 · 陆路直连亚欧美非',
            SC_COLORS.sunGold,
            smoothstep(tRail - 0.2, tRail + 0.5, sec),
            sec
          );
        }
        ctx.restore();
      }

      // Collapse of >80% Maritime Trade & Geopolitical Squeeze (c30..c33)
      if (sec >= tSea1 - 0.2) {
        const seaP = smoothstep(tSea1 - 0.2, tSea1 + 0.7, sec);
        const crashP = smoothstep(tSea2, tSea3 + 0.9, sec);

        // Shattered ocean shipping ring markers outside coast
        ctx.save();
        ctx.globalAlpha *= seaP;
        ctx.strokeStyle = crashP > 0.3 ? SC_COLORS.infernoRed : SC_COLORS.oceanCyan;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 12]);
        ctx.beginPath();
        ctx.arc(gx, gy, gr * 0.62, 0.3, Math.PI * 1.45);
        ctx.stroke();
        ctx.setLineDash([]);

        if (crashP > 0.15) {
          // Cross-out X over blocked shipping route
          const cx = gx - 210;
          const cy = gy + 95;
          ctx.strokeStyle = SC_COLORS.infernoRed;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(cx - 18, cy - 18);
          ctx.lineTo(cx + 18, cy + 18);
          ctx.moveTo(cx + 18, cy - 18);
          ctx.lineTo(cx - 18, cy + 18);
          ctx.stroke();
        }

        drawKineticBigNumber(
          ctx,
          1465,
          365,
          crashP < 0.45 ? '80%+' : '海运崩塌',
          crashP < 0.45 ? '当代全球贸易海运依赖' : '内陆物流成本飙升数倍',
          '大西洋与太平洋海上航线消失',
          crashP < 0.45 ? SC_COLORS.oceanCyan : SC_COLORS.infernoRed,
          seaP,
          sec
        );

        // Crowded Coastal Ports & Border Friction Nodes along outer green band
        if (borderProg > 0.05) {
          ctx.save();
          ctx.globalAlpha *= borderProg;
          for (let k = 0; k < 14; k++) {
            const a = (k / 14) * Math.PI * 2 + 0.2;
            const px = gx + Math.cos(a) * gr * 0.42;
            const py = gy + Math.sin(a) * gr * 0.42;
            const flash = 0.55 + 0.45 * Math.sin(sec * 7 + k);
            ctx.fillStyle = `rgba(244, 63, 94, ${flash.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(px, py, 6.5, 0, Math.PI * 2);
            ctx.fill();
          }

          drawCalloutPin(
            ctx,
            gx + gr * 0.42,
            gy + 45,
            1245,
            595,
            '狭窄沿海咽喉争夺',
            '陆路接壤国剧增 · 宜居港口寸土寸金',
            SC_COLORS.infernoRed,
            borderProg,
            'left'
          );
          ctx.restore();
        }
        ctx.restore();
      }
    }
  );
  ctx.restore();
}

export function drawAct6PangaeaUltimaAndOutro(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: SCImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tTwist1 = SC_CUE_TIMES.c34_twist1.startSec;
  const tDrift = SC_CUE_TIMES.c35_drift.startSec;
  const tUltima1 = SC_CUE_TIMES.c36_ultima1.startSec;
  const tUltima2 = SC_CUE_TIMES.c37_ultima2.startSec;
  const tOutro1 = SC_CUE_TIMES.c38_outro1.startSec;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  const isOutro = sec >= tOutro1 - 0.5;
  const outroMix = smoothstep(tOutro1 - 0.5, tOutro1 + 0.9, sec);

  // ===================== PHASE A: REAL FUTURE +250 Ma PANGAEA ULTIMA =====================
  if (sec < tOutro1 + 0.5) {
    const fadeOut = 1 - outroMix;
    ctx.save();
    ctx.globalAlpha *= fadeOut;

    const futureProg = easeInOutCubic(smoothstep(tDrift + 0.3, tUltima2 + 1.2, sec));
    const yearsMa = Math.round(lerp(0, 250, futureProg));
    const plateReveal = smoothstep(tUltima1 + 1.2, tUltima2 + 0.8, sec);

    applyCamera(
      ctx,
      {
        zoom: lerp(1.06, 1.0, smoothstep(tTwist1, tUltima2, sec)),
        panX: 0,
        panY: 0,
      },
      () => {
        const gx = 720;
        const gy = 480;
        const gr = 278;

        // Starts separated (today's Earth), smoothly drifts closed toward future Pangaea Ultima
        if (plateReveal < 0.96) {
          ctx.save();
          ctx.globalAlpha *= 1 - plateReveal;
          drawMorphingContinentsGlobe(ctx, {
            cx: gx,
            cy: gy,
            radius: gr,
            mergeProg: futureProg,
            sec,
            showForceVectors: sec >= tDrift && futureProg < 0.85,
            sutureGlow: Math.max(0, futureProg - 0.65) * 2.5,
          });
          ctx.restore();
        }

        // Cross-dissolves seamlessly into transparent Wikimedia CC0 Pangaea Ultima silhouette inside deep ocean globe!
        if (plateReveal > 0.04) {
          ctx.save();
          ctx.globalAlpha *= plateReveal;

          const halo = ctx.createRadialGradient(gx, gy, 20, gx, gy, gr * 1.25);
          halo.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
          halo.addColorStop(0.65, 'rgba(14, 165, 233, 0.10)');
          halo.addColorStop(1, 'rgba(4, 7, 18, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(gx, gy, gr * 1.25, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.beginPath();
          ctx.arc(gx, gy, gr, 0, Math.PI * 2);
          ctx.clip();

          const oceanBg = ctx.createRadialGradient(
            gx - gr * 0.25,
            gy - gr * 0.25,
            20,
            gx,
            gy,
            gr * 1.05
          );
          oceanBg.addColorStop(0, '#0C4A6E');
          oceanBg.addColorStop(0.6, '#072A4D');
          oceanBg.addColorStop(1, '#031126');
          ctx.fillStyle = oceanBg;
          ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);

          if (
            images.pangaeaUltima &&
            images.pangaeaUltima.complete &&
            images.pangaeaUltima.naturalWidth > 0
          ) {
            const pw = 450;
            const ph =
              (pw * images.pangaeaUltima.naturalHeight) /
              images.pangaeaUltima.naturalWidth;
            ctx.drawImage(
              images.pangaeaUltima,
              gx - pw * 0.5,
              gy - ph * 0.5,
              pw,
              ph
            );
          }
          ctx.restore();

          ctx.strokeStyle = SC_COLORS.sunGold;
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(gx, gy, gr, 0, Math.PI * 2);
          ctx.stroke();

          ctx.font = '700 22px "Noto Sans SC", sans-serif';
          ctx.fillStyle = SC_COLORS.textSub;
          ctx.textAlign = 'center';
          ctx.fillText(
            '终极盘古 Pangaea Ultima 轮廓示意图 (Wikimedia CC0)',
            gx,
            gy - gr - 26
          );
          ctx.restore();
        }

        // Real-Time Geological Epoch Clock (+0 Ma -> +250 Ma)
        drawKineticBigNumber(
          ctx,
          1455,
          365,
          `+${yearsMa} Ma`,
          yearsMa === 0 ? '2–10 cm/年 悄然漂移' : '大西洋闭合 · 终极盘古成形',
          yearsMa === 0 ? '速度恰好等于人类指甲生长' : '约五亿年一次的超大陆循环',
          SC_COLORS.sunGold,
          smoothstep(tTwist1, tTwist1 + 0.8, sec),
          sec
        );

        drawCalloutPin(
          ctx,
          gx + 10,
          gy - 40,
          1215,
          565,
          '地壳板块从未真正静止',
          '大西洋扩张转萎缩，欧亚与美洲终将再拥抱',
          SC_COLORS.oceanCyan,
          smoothstep(tDrift, tDrift + 0.9, sec),
          'left'
        );
      }
    );
    ctx.restore();
  }

  // ===================== PHASE B: SERENE BLUE MARBLE OUTRO & CITATIONS =====================
  if (isOutro) {
    ctx.save();
    ctx.globalAlpha *= outroMix;

    const tailT = clamp01((sec - tOutro1) / Math.max(2.0, SC_DURATION_SEC - tOutro1));
    applyCamera(
      ctx,
      {
        zoom: lerp(1.06, 0.96, easeOutCubic(tailT)),
        panX: 0,
        panY: 0,
      },
      () => {
        const cx = 960;
        const cy = 365;
        const er = 175;

        // Luminous Blue Marble Earth centered warmly above echo quote
        const aura = ctx.createRadialGradient(cx, cy, er * 0.7, cx, cy, er * 1.65);
        aura.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
        aura.addColorStop(0.55, 'rgba(252, 211, 77, 0.14)');
        aura.addColorStop(1, 'rgba(4, 7, 18, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(cx, cy, er * 1.65, 0, Math.PI * 2);
        ctx.fill();

        if (
          images.apolloEarth &&
          images.apolloEarth.complete &&
          images.apolloEarth.naturalWidth > 0
        ) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, er, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(
            images.apolloEarth,
            cx - er * 1.12,
            cy - er * 1.12,
            er * 2.24,
            er * 2.24
          );
          ctx.restore();
        }
        ctx.strokeStyle = SC_COLORS.oceanCyan;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, er, 0, Math.PI * 2);
        ctx.stroke();

        // Echo Phrase echoing title
        drawBrushRevealText(
          ctx,
          '分裂的海洋，把地球温成了家园',
          960,
          605,
          smoothstep(tOutro1 + 0.3, tOutro1 + 1.8, sec),
          {
            font: '900 54px "Noto Serif SC", "Songti SC", "PingFang SC", serif',
            fillStyle: SC_COLORS.sunGold,
            glowTipColor: '#FFFFFF',
          }
        );

        // Crisp Academic Sources & Attribution Plate (>= 22px, safely above bottom margin)
        const refAlpha = smoothstep(tOutro1 + 2.2, tOutro1 + 3.8, sec);
        ctx.save();
        ctx.globalAlpha *= refAlpha;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.font = '700 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = SC_COLORS.textSub;
        ctx.fillText(
          '科学文献: Farnsworth et al., Nature Geoscience (2023) · C. R. Scotese Paleomap · UNCTAD 海运报告',
          960,
          695
        );

        ctx.font = '600 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = SC_COLORS.textMuted;
        ctx.fillText(
          '图像署名: NASA Apollo 17 (Public Domain) · Pangaea_200Ma (CC BY-SA 4.0) · PangeaUltima (CC0)',
          960,
          735
        );

        ctx.fillStyle = 'rgba(252, 211, 77, 0.78)';
        ctx.fillText(
          '板块拼接与热力模型均为科普推演示意图，仅供地质原理直观呈现',
          960,
          775
        );
        ctx.restore();
      }
    );

    ctx.restore();
  }

  ctx.restore();
}
