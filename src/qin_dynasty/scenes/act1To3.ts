import {
  applyCamera,
  clamp01,
  dampedWave,
  drawBronzeGear,
  drawBrushRevealText,
  drawCalloutPin,
  drawFloatingPill,
  drawImperialSealSlam,
  drawKineticBigNumber,
  drawMuseumRelicPlate,
  drawShockwaveRing,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  QNImageMap,
  smoothstep,
} from '../canvasHelpers';
import {
  QN_COLORS,
  QN_CUE_TIMES,
  QN_TITLE_CARD_WINDOW,
} from '../constants';

export function drawAct1ShaqiuBifurcation(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: QNImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tcStart = QN_TITLE_CARD_WINDOW.startSec;
  const tcEnd = QN_TITLE_CARD_WINDOW.endSec;
  const tHook2 = QN_CUE_TIMES.c02_hook2.startSec;
  const tHook3 = QN_CUE_TIMES.c03_hook3.startSec;
  const tFusu1 = QN_CUE_TIMES.c04_fusu1.startSec;
  const tFusu3 = QN_CUE_TIMES.c06_fusu3.startSec;

  const sealSlamAt = tHook3 + 1.45;
  const dtSlam = sec - sealSlamAt;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  // ===================== PHASE A: 210 BCE SHAQiu DUAL TIMELINE BIFURCATION =====================
  if (sec < tcStart + 0.35) {
    const fadeOut = 1 - smoothstep(tcStart - 0.35, tcStart + 0.3, sec);
    const camZ =
      sec < sealSlamAt
        ? lerp(0.98, 1.06, easeInOutCubic(sec / sealSlamAt))
        : lerp(1.06, 1.11, clamp01(dtSlam / 2.2));
    const shake = dtSlam > 0 ? dampedWave(dtSlam, 22, 4.4) * 14 : 0;

    ctx.save();
    ctx.globalAlpha *= fadeOut;

    applyCamera(
      ctx,
      { zoom: camZ, panX: 0, panY: 0, shakeX: shake * 0.4, shakeY: shake },
      () => {
        const yMid = 465;
        const forkX = 640;

        // Trunk line entering Shaqiu 210 BCE
        const trunkP = smoothstep(0.1, 1.8, sec);
        ctx.strokeStyle = QN_COLORS.imperialGold;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(180, yMid);
        ctx.lineTo(lerp(180, forkX, trunkP), yMid);
        ctx.stroke();

        // Shaqiu bifurcation node
        if (trunkP > 0.7) {
          ctx.fillStyle = QN_COLORS.imperialGold;
          ctx.shadowColor = QN_COLORS.imperialGold;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(forkX, yMid, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          ctx.font = '800 24px "Noto Sans SC", sans-serif';
          ctx.fillStyle = QN_COLORS.textMain;
          ctx.textAlign = 'center';
          ctx.fillText('前 210 年 · 沙丘行宫', forkX, yMid - 34);
        }

        // Upper Branch (Real History: Huhai & Zhao Gao -> Collapse in 15 yrs) — dims once seal slams Fusu branch!
        const forkP = smoothstep(1.8, 5.2, sec);
        if (forkP > 0.02) {
          const upperAlpha = dtSlam > 0 ? lerp(0.92, 0.28, clamp01(dtSlam / 0.8)) : 0.92;
          ctx.save();
          ctx.globalAlpha *= upperAlpha;
          const ux = lerp(forkX, 1240, forkP);
          const uy = lerp(yMid, 305, forkP);
          ctx.strokeStyle = QN_COLORS.sealCrimson;
          ctx.lineWidth = 4;
          ctx.setLineDash([10, 7]);
          ctx.beginPath();
          ctx.moveTo(forkX, yMid);
          ctx.quadraticCurveTo(forkX + 240, 305, ux, uy);
          ctx.stroke();
          ctx.setLineDash([]);

          if (forkP > 0.65) {
            ctx.font = '800 26px "Noto Sans SC", sans-serif';
            ctx.fillStyle = QN_COLORS.alertRed;
            ctx.textAlign = 'left';
            ctx.fillText('现实线 · 赵高篡诏立胡亥', 1020, 265);
            ctx.font = '600 22px "Noto Sans SC", sans-serif';
            ctx.fillStyle = QN_COLORS.textMuted;
            ctx.fillText('十五年二世而亡（前 207 年）', 1020, 302);
          }
          ctx.restore();
        }

        // Lower Alternate Golden Branch (Fusu + Meng Tian 300k Army!)
        const altP = smoothstep(tHook2 - 0.3, tHook3 + 1.2, sec);
        if (altP > 0.02) {
          const gx = lerp(forkX, 1340, easeOutCubic(altP));
          const gy = lerp(yMid, 585, easeOutCubic(altP));
          ctx.strokeStyle = QN_COLORS.imperialGold;
          ctx.shadowColor = QN_COLORS.bronzeGold;
          ctx.shadowBlur = 16;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.moveTo(forkX, yMid);
          ctx.quadraticCurveTo(forkX + 260, 585, gx, gy);
          ctx.stroke();
          ctx.shadowBlur = 0;

          if (altP > 0.55) {
            ctx.font = '900 28px "Noto Sans SC", sans-serif';
            ctx.fillStyle = QN_COLORS.imperialGold;
            ctx.textAlign = 'left';
            ctx.fillText('假想线 · 扶苏携蒙恬三十万大军即位', 865, 645);
          }
        }

        // Dramatic Imperial Seal Slam locking the alternate history track
        drawImperialSealSlam(
          ctx,
          1490,
          520,
          '扶苏',
          '受命',
          sec,
          sealSlamAt,
          -0.08,
          132
        );
      }
    );
    ctx.restore();
  }

  // ===================== PHASE B: OBSIDIAN & GILDED TITLE CARD =====================
  if (sec >= tcStart - 0.2 && sec <= tcEnd + 0.35) {
    const fin = smoothstep(tcStart - 0.15, tcStart + 0.65, sec);
    const fout = 1 - smoothstep(tcEnd - 0.55, tcEnd + 0.25, sec);
    ctx.save();
    ctx.globalAlpha *= fin * fout;

    const camZ = lerp(1.0, 1.05, clamp01((sec - tcStart) / (tcEnd - tcStart)));
    applyCamera(ctx, { zoom: camZ, panX: 0, panY: 0 }, () => {
      const halo = ctx.createRadialGradient(960, 470, 30, 960, 470, 430);
      halo.addColorStop(0, 'rgba(245, 158, 11, 0.18)');
      halo.addColorStop(0.55, 'rgba(225, 29, 72, 0.08)');
      halo.addColorStop(1, 'rgba(7, 6, 11, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, 1920, 1080);

      const pTag = smoothstep(tcStart + 0.25, tcStart + 0.9, sec);
      ctx.globalAlpha *= pTag;
      ctx.strokeStyle = 'rgba(252, 211, 77, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(520, 325);
      ctx.lineTo(745, 325);
      ctx.moveTo(1175, 325);
      ctx.lineTo(1400, 325);
      ctx.stroke();

      ctx.font = '800 26px "JetBrains Mono", "Noto Sans SC", sans-serif';
      ctx.fillStyle = QN_COLORS.imperialGold;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('VIBE 知识大赏 · 历史推演', 960, 325);

      const pTitle = clamp01((sec - (tcStart + 0.6)) / 1.45);
      drawBrushRevealText(ctx, '假如秦朝没有二世而亡', 960, 452, pTitle, {
        font: '900 98px "Noto Serif SC", "Songti SC", "PingFang SC", serif',
        fillStyle: '#FFFFFF',
        glowTipColor: QN_COLORS.imperialGold,
      });

      const pSub = smoothstep(tcStart + 1.8, tcStart + 2.75, sec);
      ctx.globalAlpha *= pSub;
      ctx.font = '700 32px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = QN_COLORS.bambooCream;
      ctx.fillText('沙丘改命下的百年大市场、丝路先声与「自我汉化」历史宿命', 960, 560);

      ctx.font = 'italic 600 26px "Georgia", serif';
      ctx.fillStyle = QN_COLORS.textSub;
      ctx.fillText('What If the Qin Dynasty Had Survived Past Its Second Emperor?', 960, 616);
    });
    ctx.restore();
  }

  // ===================== PHASE C: TERRACOTTA RELIC + FUSU / MENG TIAN PIVOT =====================
  if (sec >= tcEnd - 0.3) {
    const fin = smoothstep(tcEnd - 0.25, tcEnd + 0.45, sec);
    const localT = sec - tFusu1;
    ctx.save();
    ctx.globalAlpha *= fin;

    applyCamera(
      ctx,
      {
        zoom: lerp(0.98, 1.045, clamp01(localT / 10.5)),
        panX: lerp(25, -25, clamp01(localT / 10.5)),
        panY: 0,
      },
      () => {
        drawMuseumRelicPlate(ctx, {
          img: images.terracotta,
          cx: 680,
          cy: 438,
          maxW: 790,
          maxH: 460,
          caption: '秦始皇陵兵马俑军阵实拍 · 三十万北疆精锐底气 (Wikimedia CC)',
          progress: clamp01((sec - tcEnd) / 0.7),
          sec,
          spotlightPhase: clamp01((sec - tFusu1) / 9.0),
        });

        drawKineticBigNumber(
          ctx,
          1455,
          310,
          '一文一武',
          '帝国平稳接棒组合',
          '消除内耗 · 避免关东全面暴乱',
          QN_COLORS.imperialGold,
          smoothstep(tFusu1, tFusu1 + 0.8, sec),
          sec
        );

        drawCalloutPin(
          ctx,
          960,
          380,
          1225,
          495,
          '长公子 · 扶苏（仁厚修文）',
          '主张轻徭缓刑、吸纳儒生治理中原',
          QN_COLORS.jadeCyan,
          smoothstep(tFusu3 - 0.8, tFusu3 + 0.2, sec),
          'left'
        );

        drawCalloutPin(
          ctx,
          920,
          560,
          1225,
          615,
          '大将军 · 蒙恬（三十万边军）',
          '镇守上郡九原，牢牢锁住北方稳态',
          QN_COLORS.imperialGold,
          smoothstep(tFusu3, tFusu3 + 0.7, sec),
          'left'
        );
      }
    );
    ctx.restore();
  }

  ctx.restore();
}

export function drawAct2InfrastructureDividend(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: QNImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tI1 = QN_CUE_TIMES.c07_infra1.startSec;
  const tRoad = QN_CUE_TIMES.c09_road.startSec;
  const tM1 = QN_CUE_TIMES.c10_market1.startSec;
  const tM2 = QN_CUE_TIMES.c11_market2.startSec;
  const tM3 = QN_CUE_TIMES.c12_market3.startSec;

  const phaseTwo = smoothstep(tM2 - 0.55, tM2 + 0.35, sec);

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  applyCamera(
    ctx,
    {
      zoom: lerp(1.0, 1.055, clamp01((sec - tI1) / 22.0)),
      panX: lerp(35, -35, phaseTwo),
      panY: 0,
    },
    () => {
      // ===================== SUB-STAGE A: XIANYANG RADIAL HIGHWAYS + BRONZE CHARIOT =====================
      if (phaseTwo < 0.96) {
        ctx.save();
        ctx.globalAlpha *= 1 - phaseTwo;

        // Left Stage: Dynamic Radiating Qin Straight Road & Highway Pulse Network from Xianyang!
        const cx = 460;
        const cy = 465;

        drawShockwaveRing(ctx, cx, cy, ((sec * 0.45) % 2.2), 290, QN_COLORS.bronzeGold, 2.2);

        const arteries = [
          { name: '秦直道 → 九原 (700 km 军运高速)', ex: 515, ey: 205, col: QN_COLORS.sealCrimson },
          { name: '驰道 → 齐鲁临淄', ex: 840, ey: 390, col: QN_COLORS.imperialGold },
          { name: '五尺道 / 灵渠 → 岭南珠江', ex: 560, ey: 685, col: QN_COLORS.jadeCyan },
        ];

        const roadP = smoothstep(tRoad - 0.5, tM1 + 0.8, sec);
        for (let i = 0; i < arteries.length; i++) {
          const a = arteries[i];
          const px = lerp(cx, a.ex, easeOutCubic(roadP));
          const py = lerp(cy, a.ey, easeOutCubic(roadP));

          ctx.strokeStyle = a.col;
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(px, py);
          ctx.stroke();

          // Traveling express courier light dot
          const pulse = ((sec * 0.7 + i * 0.3) % 1) * roadP;
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = a.col;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(lerp(cx, a.ex, pulse), lerp(cy, a.ey, pulse), 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          if (roadP > 0.65) {
            ctx.font = '800 22px "Noto Sans SC", sans-serif';
            ctx.fillStyle = a.col;
            ctx.textAlign = 'center';
            ctx.fillText(a.name, a.ex, a.ey + (a.ey < cy ? -24 : 28));
          }
        }

        // Imperial Hub Xianyang (clear dark-obsidian gilded badge, timed neatly with Act 2 start)
        const hubAlpha = smoothstep(tI1 - 0.15, tI1 + 0.35, sec);
        ctx.save();
        ctx.globalAlpha *= hubAlpha;
        ctx.fillStyle = '#12101A';
        ctx.strokeStyle = QN_COLORS.imperialGold;
        ctx.lineWidth = 3.5;
        ctx.shadowColor = QN_COLORS.imperialGold;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(cx, cy, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.font = '900 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = QN_COLORS.imperialGold;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('咸阳', cx, cy + 1);
        ctx.restore();

        // Right Stage: Real Museum Qin Bronze Chariot with spotlight sweep
        drawMuseumRelicPlate(ctx, {
          img: images.chariot,
          cx: 1365,
          cy: 455,
          maxW: 690,
          maxH: 465,
          caption: '秦始皇陵二号铜车马 · 高等级青铜直道专乘实拍 (Wikimedia CC BY 3.0)',
          progress: smoothstep(tI1, tI1 + 0.8, sec),
          sec,
          spotlightPhase: clamp01((sec - tI1) / 10.0),
        });

        ctx.restore();
      }

      // ===================== SUB-STAGE B: UNIFIED WEIGHTS + BANLIANG COINS -> SINGLE MARKET =====================
      if (phaseTwo > 0.04) {
        ctx.save();
        ctx.globalAlpha *= phaseTwo;

        const loupeX = lerp(0.32, 0.68, clamp01((sec - tM2) / 6.0));
        drawMuseumRelicPlate(ctx, {
          img: images.weight,
          cx: 455,
          cy: 455,
          maxW: 540,
          maxH: 390,
          caption: '秦廿六年铜诏权 · 统一度量衡法器 (CC0)',
          progress: 1,
          sec,
          loupe: { xNorm: loupeX, yNorm: 0.48, r: 66, label: '廿六年统一度量诏文' },
        });

        drawMuseumRelicPlate(ctx, {
          img: images.banliang,
          cx: 1020,
          cy: 455,
          maxW: 480,
          maxH: 390,
          caption: '秦半两铜钱 · 统一帝国通货实拍 (CC BY-SA 4.0)',
          progress: 1,
          sec,
          spotlightPhase: clamp01((sec - tM2) / 5.5),
        });

        drawKineticBigNumber(
          ctx,
          1585,
          445,
          '统一大市场',
          '40 年和平红利全面兑现',
          '车同轨 × 书同文 × 同度同币',
          QN_COLORS.imperialGold,
          smoothstep(tM3 - 0.4, tM3 + 0.5, sec),
          sec
        );

        ctx.restore();
      }
    }
  );
  ctx.restore();
}

export function drawAct3BureaucracyAndValve(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: QNImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tS1 = QN_CUE_TIMES.c13_slips1.startSec;
  const tS3 = QN_CUE_TIMES.c15_slips3.startSec;
  const tV1 = QN_CUE_TIMES.c16_valve1.startSec;
  const tV2 = QN_CUE_TIMES.c17_valve2.startSec;
  const tV3 = QN_CUE_TIMES.c18_valve3.startSec;
  const tV4 = QN_CUE_TIMES.c19_valve4.startSec;

  const toMachine = smoothstep(tV1 - 0.55, tV1 + 0.35, sec);
  const swapLiye = smoothstep(tS3 - 0.4, tS3 + 0.3, sec);

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  applyCamera(
    ctx,
    {
      zoom: lerp(0.98, 1.06, clamp01((sec - tS1) / 26.0)),
      panX: lerp(-25, 25, toMachine),
      panY: 0,
    },
    () => {
      // ===================== SUB-STAGE A: SHUIHUDI & LIYE BAMBOO SLIPS =====================
      if (toMachine < 0.96) {
        ctx.save();
        ctx.globalAlpha *= 1 - toMachine;

        if (swapLiye < 0.96) {
          ctx.save();
          ctx.globalAlpha *= 1 - swapLiye;
          drawMuseumRelicPlate(ctx, {
            img: images.shuihudi,
            cx: 660,
            cy: 455,
            maxW: 790,
            maxH: 480,
            caption: '睡虎地秦简《秦律十八种》· 细化到农粮与工匠定额 (CC0)',
            progress: smoothstep(tS1, tS1 + 0.7, sec),
            sec,
            loupe: {
              xNorm: lerp(0.35, 0.65, clamp01((sec - tS1) / 7.5)),
              yNorm: 0.48,
              r: 72,
              label: '秦律田律 · 精密文书规范',
            },
          });
          ctx.restore();
        }

        if (swapLiye > 0.04) {
          ctx.save();
          ctx.globalAlpha *= swapLiye;
          drawMuseumRelicPlate(ctx, {
            img: images.liye,
            cx: 660,
            cy: 432,
            maxW: 540,
            maxH: 445,
            caption: '里耶秦简「洞庭郡迁陵县」· 县衙档案真迹 (CC BY 4.0)',
            progress: 1,
            sec,
            spotlightPhase: clamp01((sec - tS3) / 4.0),
          });
          ctx.restore();
        }

        drawKineticBigNumber(
          ctx,
          1445,
          365,
          swapLiye > 0.5 ? '30,000+ 枚' : '古代精密机',
          swapLiye > 0.5 ? '迁陵县衙真实文书' : '基层治理数字化雏形',
          '公文送达精算到当日具体时辰',
          QN_COLORS.jadeCyan,
          smoothstep(tS1, tS1 + 0.8, sec),
          sec
        );

        drawCalloutPin(
          ctx,
          960,
          440,
          1215,
          565,
          '效率远超同时代王朝',
          '缺失的不是控制力，而是容错与缓冲',
          QN_COLORS.imperialGold,
          smoothstep(tS3 - 0.3, tS3 + 0.6, sec),
          'left'
        );

        ctx.restore();
      }

      // ===================== SUB-STAGE B: 4-LEVEL BRONZE GEARS & RELIEF VALVE =====================
      if (toMachine > 0.04) {
        ctx.save();
        ctx.globalAlpha *= toMachine;

        const valveOpen = smoothstep(tV3 - 0.2, tV4 + 0.8, sec);
        const gearSpeed = lerp(1.5, 0.72, valveOpen); // slows from frantic overdriven speed to steady healthy pace!
        const overloadCol = valveOpen > 0.5 ? QN_COLORS.jadeCyan : QN_COLORS.alertRed;

        // Left-Center: Interlocking 4-Tier Bronze Bureaucracy Gears
        const gx = 540;
        const gy = 450;
        drawBronzeGear(ctx, gx - 115, gy - 95, 110, 14, sec * gearSpeed, '中央三公', QN_COLORS.imperialGold);
        drawBronzeGear(ctx, gx + 65, gy - 35, 86, 12, -sec * gearSpeed * 1.15, '三十六郡', QN_COLORS.bronzeGold);
        drawBronzeGear(ctx, gx - 65, gy + 100, 82, 11, -sec * gearSpeed * 1.25, '千余县衙', QN_COLORS.jadeCyan);
        drawBronzeGear(ctx, gx + 100, gy + 125, 68, 10, sec * gearSpeed * 1.45, '乡里', overloadCol);

        // Right: Live Social Pressure Relief Gauge (Red Overload -> Jade Calm Equilibrium!)
        const gaugeX = 1390;
        const gaugeY = 395;
        const gaugeR = 152;
        const pressure = lerp(0.94, 0.42, easeInOutCubic(valveOpen)); // 94% -> 42%

        // Semicircular Pressure Dial Arc (strictly above needle pivot gaugeY)
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 20;
        ctx.beginPath();
        ctx.arc(gaugeX, gaugeY, gaugeR, Math.PI, 0);
        ctx.stroke();

        // Active colored arc fill
        ctx.strokeStyle = overloadCol;
        ctx.shadowColor = overloadCol;
        ctx.shadowBlur = 16;
        ctx.lineWidth = 20;
        ctx.beginPath();
        ctx.arc(gaugeX, gaugeY, gaugeR, Math.PI, Math.PI + Math.PI * pressure);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Mechanical Needle swinging smoothly within upper semicircle
        const needleAngle = Math.PI + Math.PI * pressure;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(gaugeX, gaugeY);
        ctx.lineTo(gaugeX + Math.cos(needleAngle) * 124, gaugeY + Math.sin(needleAngle) * 124);
        ctx.stroke();
        ctx.fillStyle = QN_COLORS.imperialGold;
        ctx.beginPath();
        ctx.arc(gaugeX, gaugeY, 13, 0, Math.PI * 2);
        ctx.fill();

        const pctNum = Math.round(pressure * 100);
        ctx.font = '900 54px "JetBrains Mono", sans-serif';
        ctx.fillStyle = overloadCol;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${pctNum}% 民力负荷`, gaugeX, gaugeY + 62);

        ctx.font = '800 26px "Noto Sans SC", sans-serif';
        ctx.fillStyle = QN_COLORS.textMain;
        ctx.fillText(
          valveOpen > 0.45 ? '扶苏减压阀开启 · 停土木 / 缓秦律' : '始皇晚年高压过载 · 阿房骊山极耗民力',
          gaugeX,
          gaugeY + 122
        );

        if (valveOpen > 0.35) {
          drawFloatingPill(
            ctx,
            gaugeX,
            gaugeY + 184,
            '休养生息在秦朝体内提前兑现',
            '#0F172A',
            QN_COLORS.jadeCyan,
            '#FFFFFF',
            24
          );
        }

        // Relief steam puffs venting calmly when valve opens
        if (sec >= tV2) {
          for (let s = 0; s < 5; s++) {
            const sp = (sec * 0.8 + s * 0.2) % 1;
            const sx = lerp(gx + 150, gaugeX - 240, sp);
            const sy = gy + 20 - Math.sin(sp * Math.PI) * 55;
            ctx.fillStyle = `rgba(45, 212, 191, ${(0.55 * (1 - sp)).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, 8 + sp * 10, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.restore();
      }
    }
  );
  ctx.restore();
}
