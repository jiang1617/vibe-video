import {
  applyCamera,
  clamp01,
  dampedWave,
  drawBambooSlipQuote,
  drawBronzeBalanceScale,
  drawBrushRevealText,
  drawCalloutPin,
  drawFloatingPill,
  drawImperialSealSlam,
  drawKineticBigNumber,
  drawMuseumRelicPlate,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  QNImageMap,
  smoothstep,
} from '../canvasHelpers';
import {
  QN_COLORS,
  QN_CUE_TIMES,
  QN_DURATION_SEC,
} from '../constants';

export function drawAct4SilkRoadAndQinName(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: QNImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tN1 = QN_CUE_TIMES.c20_north1.startSec;
  const tSilk = QN_CUE_TIMES.c23_silk.startSec;
  const tName1 = QN_CUE_TIMES.c24_name1.startSec;
  const tName2 = QN_CUE_TIMES.c25_name2.startSec;
  const tName3 = QN_CUE_TIMES.c26_name3.startSec;

  const toNameStage = smoothstep(tName1 - 0.45, tName1 + 0.35, sec);
  const sealAt = tName3 + 0.65;
  const dtSeal = sec - sealAt;
  const shake = dtSeal > 0 ? dampedWave(dtSeal, 22, 4.2) * 10 : 0;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  applyCamera(
    ctx,
    {
      zoom: lerp(0.99, 1.06, clamp01((sec - tN1) / 25.0)),
      panX: lerp(-25, 20, toNameStage),
      panY: 0,
      shakeX: shake * 0.4,
      shakeY: shake,
    },
    () => {
      // ===================== PHASE A: GREAT WALL + 100-YEAR EARLIER SILK ROAD =====================
      if (toNameStage < 0.96) {
        ctx.save();
        ctx.globalAlpha *= 1 - toNameStage;

        drawMuseumRelicPlate(ctx, {
          img: images.greatWall,
          cx: 635,
          cy: 470,
          maxW: 780,
          maxH: 485,
          caption: '中国北方长城雄关实景 · 河套阴山北疆铁壁 (Wikimedia CC BY-SA 3.0)',
          progress: smoothstep(tN1, tN1 + 0.75, sec),
          sec,
          spotlightPhase: clamp01((sec - tN1) / 10.0),
        });

        // Pulsing beacon fires along Great Wall ridge + Silk Road westward arc above right stage
        const silkP = smoothstep(tSilk - 0.5, tSilk + 1.5, sec);
        drawKineticBigNumber(
          ctx,
          1445,
          310,
          silkP > 0.3 ? '提前 ~100 年' : '30 万铁骑',
          silkP > 0.3 ? '陆上丝绸之路提前贯通' : '蒙恬北军牢牢锁住阴山河套',
          silkP > 0.3 ? '对比史实：张骞出使西域在公元前 138 年' : '匈奴冒顿单于失去崛起真空窗口',
          silkP > 0.3 ? QN_COLORS.imperialGold : QN_COLORS.sealCrimson,
          smoothstep(tN1 + 0.2, tN1 + 0.9, sec),
          sec
        );

        // Glowing caravan Silk Road progress arc
        if (silkP > 0.02) {
          ctx.save();
          ctx.globalAlpha *= silkP;
          const x0 = 1660;
          const x1 = 1185;
          const y0 = 565;
          const ctrlX = 1430;
          const ctrlY = 480;
          const tipT = easeOutCubic(silkP);
          ctx.strokeStyle = QN_COLORS.imperialGold;
          ctx.lineWidth = 4.5;
          ctx.setLineDash([10, 7]);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(ctrlX, ctrlY, lerp(x0, x1, tipT), y0);
          ctx.stroke();
          ctx.setLineDash([]);

          // Travelling caravan glow orb + endpoint markers
          const tOrb = (sec * 0.45) % 1;
          const mt = 1 - tOrb;
          const orbX = mt * mt * x0 + 2 * mt * tOrb * ctrlX + tOrb * tOrb * x1;
          const orbY = mt * mt * y0 + 2 * mt * tOrb * ctrlY + tOrb * tOrb * y0;
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = QN_COLORS.imperialGold;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(orbX, orbY, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;

          ctx.fillStyle = QN_COLORS.jadeCyan;
          ctx.beginPath();
          ctx.arc(x1, y0, 7, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '800 22px "Noto Sans SC", sans-serif';
          ctx.fillStyle = QN_COLORS.textMain;
          ctx.textAlign = 'center';
          ctx.fillText('咸阳', x0, y0 + 30);
          ctx.fillStyle = QN_COLORS.jadeCyan;
          ctx.fillText('西域 · 中亚商道', x1, y0 + 30);
          ctx.restore();
        }

        ctx.restore();
      }

      // ===================== PHASE B: "HAN PEOPLE" -> "QIN PEOPLE" BUTTERFLY EFFECT =====================
      if (toNameStage > 0.04) {
        ctx.save();
        ctx.globalAlpha *= toNameStage;

        const swapProg = smoothstep(tName2 - 0.1, tName3 + 0.4, sec);

        // Fading real-world "Han People / Han Language"
        ctx.save();
        ctx.globalAlpha *= lerp(0.92, 0.24, swapProg);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '900 72px "Noto Serif SC", "Songti SC", serif';
        ctx.fillStyle = QN_COLORS.textMuted;
        ctx.fillText('汉人 · 汉语 · 汉字', 960, 295);
        if (swapProg > 0.35) {
          ctx.strokeStyle = QN_COLORS.sealCrimson;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(640, 295);
          ctx.lineTo(lerp(640, 1280, clamp01((swapProg - 0.35) / 0.5)), 295);
          ctx.stroke();
        }
        ctx.restore();

        // Emerging radiant "Qin People / Qin Language / Qin Script"
        drawBrushRevealText(
          ctx,
          '秦人 · 秦语 · 秦字',
          960,
          470,
          smoothstep(tName2 + 0.3, tName3 + 1.0, sec),
          {
            font: '900 108px "Noto Serif SC", "Songti SC", "PingFang SC", serif',
            fillStyle: QN_COLORS.imperialGold,
            glowTipColor: '#FFFFFF',
          }
        );

        drawFloatingPill(
          ctx,
          960,
          605,
          '王朝鼎盛三百年，今日十四亿后代共同徽号或将改写',
          QN_COLORS.bambooCream,
          'rgba(18, 16, 26, 0.90)',
          'rgba(252, 211, 77, 0.55)',
          24
        );

        drawImperialSealSlam(
          ctx,
          1445,
          445,
          '大秦',
          '民徽',
          sec,
          sealAt,
          -0.08,
          126
        );

        ctx.restore();
      }
    }
  );
  ctx.restore();
}

export function drawAct5SelfHanificationParadox(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number
): void {
  if (envAlpha <= 0.01) return;

  const tP1 = QN_CUE_TIMES.c27_paradox1.startSec;
  const tP2 = QN_CUE_TIMES.c28_paradox2.startSec;
  const tGuoqin = QN_CUE_TIMES.c29_guoqin.startSec;
  const tS1 = QN_CUE_TIMES.c30_scale1.startSec;
  const tS3 = QN_CUE_TIMES.c32_scale3.startSec;
  const tS4 = QN_CUE_TIMES.c33_scale4.startSec;

  const phaseScale = smoothstep(tS1 - 0.5, tS1 + 0.35, sec);

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  applyCamera(
    ctx,
    {
      zoom: lerp(1.0, 1.05, clamp01((sec - tP1) / 26.0)),
      panX: lerp(20, -20, phaseScale),
      panY: 0,
    },
    () => {
      // ===================== SUB-STAGE A: GUO QIN LUN BAMBOO SCROLL =====================
      if (phaseScale < 0.96) {
        ctx.save();
        ctx.globalAlpha *= 1 - phaseScale;

        drawBambooSlipQuote(
          ctx,
          960,
          355,
          1040,
          290,
          '「仁义不施而攻守之势异也」',
          '打天下的狂暴机器，绝不等于坐天下的长久方案',
          '—— 西汉 · 贾谊《过秦论》',
          smoothstep(tGuoqin - 0.6, tGuoqin + 1.2, sec)
        );

        drawBrushRevealText(
          ctx,
          '秦若不亡，三四代后也必将「自我汉化」',
          960,
          600,
          smoothstep(tP2 - 0.2, tP2 + 1.2, sec),
          {
            font: '900 48px "Noto Sans SC", sans-serif',
            fillStyle: QN_COLORS.imperialGold,
            glowTipColor: QN_COLORS.sealCrimson,
          }
        );
        ctx.restore();
      }

      // ===================== SUB-STAGE B: BRONZE BALANCE SCALE (LEGALIST -> CONFUCIAN-LEGALIST) =====================
      if (phaseScale > 0.04) {
        ctx.save();
        ctx.globalAlpha *= phaseScale;

        const eqProg = easeInOutCubic(smoothstep(tS3 - 0.4, tS4 + 0.6, sec));
        // Tilts heavily toward Left Wartime Legalist Engine (-0.36 rad), then damps smoothly to level equilibrium!
        const wobble = Math.sin(sec * 3.8) * 0.025 * (1 - eqProg * 0.7);
        const tilt = lerp(-0.36, 0.0, eqProg) + wobble;

        drawBronzeBalanceScale(
          ctx,
          540,
          470,
          tilt,
          '纯法家耕战高压',
          '外儒教化 · 休养生息',
          eqProg > 0.55 ? QN_COLORS.textSub : QN_COLORS.sealCrimson,
          eqProg > 0.55 ? QN_COLORS.jadeCyan : QN_COLORS.imperialGold
        );

        drawKineticBigNumber(
          ctx,
          1395,
          345,
          eqProg > 0.55 ? '大秦 ≈ 大汉' : '打天下 vs 坐天下',
          eqProg > 0.55 ? '外儒内法是历史必然稳态' : '军功无处立，苛法必反噬',
          '体制规律往往比王朝姓氏更顽强',
          eqProg > 0.55 ? QN_COLORS.jadeCyan : QN_COLORS.sealCrimson,
          smoothstep(tS1, tS1 + 0.8, sec),
          sec
        );

        drawCalloutPin(
          ctx,
          885,
          505,
          1155,
          565,
          '财政与民力倒逼转向',
          '即使姓嬴，传至三世四世也必效法“文景之治”',
          QN_COLORS.imperialGold,
          smoothstep(tS3 - 0.2, tS4 + 0.4, sec),
          'left'
        );

        ctx.restore();
      }
    }
  );
  ctx.restore();
}

export function drawAct6QinNeverDiedOutro(
  ctx: CanvasRenderingContext2D,
  sec: number,
  envAlpha: number,
  images: QNImageMap
): void {
  if (envAlpha <= 0.01) return;

  const tTw = QN_CUE_TIMES.c34_twist1.startSec;
  const tHQ = QN_CUE_TIMES.c35_hanqin.startSec;
  const tPil = QN_CUE_TIMES.c36_pillars.startSec;
  const tCh = QN_CUE_TIMES.c37_china.startSec;
  const tOut1 = QN_CUE_TIMES.c38_outro1.startSec;

  const isOutro = sec >= tOut1 - 0.45;
  const outroMix = smoothstep(tOut1 - 0.45, tOut1 + 0.75, sec);
  const sealAt = tHQ + 0.55;
  const dtSeal = sec - sealAt;
  const shake = dtSeal > 0 && dtSeal < 1.2 ? dampedWave(dtSeal, 22, 4.4) * 10 : 0;

  ctx.save();
  ctx.globalAlpha *= envAlpha;

  // ===================== PHASE A: "HAN INHERITED QIN" + 5 PILLARS + CHINA =====================
  if (sec < tOut1 + 0.5) {
    ctx.save();
    ctx.globalAlpha *= 1 - outroMix;

    applyCamera(
      ctx,
      {
        zoom: lerp(0.99, 1.05, clamp01((sec - tTw) / 18.0)),
        panX: 0,
        panY: 0,
        shakeX: shake * 0.4,
        shakeY: shake,
      },
      () => {
        // Golden Institutional DNA Chain across Chinese History: Qin -> Han -> Tang -> Song -> Ming -> Qing
        const dynasties = ['秦', '汉', '唐', '宋', '明', '清'];
        const chainP = smoothstep(tTw, tHQ + 0.4, sec);
        const startX = 270;
        const stepX = 232;
        const cyTop = 270;

        ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(startX, cyTop);
        ctx.lineTo(lerp(startX, startX + stepX * 5, chainP), cyTop);
        ctx.stroke();

        for (let i = 0; i < dynasties.length; i++) {
          const itemP = clamp01(chainP * 6 - i * 0.75);
          if (itemP <= 0.02) continue;
          const dx = startX + i * stepX;
          ctx.save();
          ctx.globalAlpha *= itemP;
          ctx.fillStyle = i === 0 ? QN_COLORS.sealCrimson : '#1E1A2A';
          ctx.strokeStyle = QN_COLORS.imperialGold;
          ctx.lineWidth = i <= 1 ? 3.5 : 2.2;
          ctx.beginPath();
          ctx.arc(dx, cyTop, i === 0 ? 44 : 36, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = `900 ${i === 0 ? 34 : 28}px "Noto Serif SC", serif`;
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(dynasties[i], dx, cyTop);
          ctx.restore();
        }

        // Five Enduring Institutional Pillars (progressive reveal during c36_pillars)
        const pillars = ['郡县制', '三公九卿', '书同文', '统一度量', '严密律令'];
        for (let k = 0; k < pillars.length; k++) {
          const pp = smoothstep(tPil + k * 0.28, tPil + k * 0.28 + 0.45, sec);
          if (pp <= 0.02) continue;
          drawFloatingPill(
            ctx,
            340 + k * 310,
            450,
            pillars[k],
            QN_COLORS.bambooCream,
            'rgba(24, 20, 32, 0.90)',
            QN_COLORS.bronzeGold,
            24
          );
        }

        // "China" etymology arc lighting up at c37_china
        if (sec >= tCh - 0.3) {
          drawBrushRevealText(
            ctx,
            '丝路音译回响：秦 (Qin)  →  Cin  →  CHINA',
            960,
            600,
            smoothstep(tCh - 0.2, tCh + 1.1, sec),
            {
              font: '900 46px "JetBrains Mono", "Noto Sans SC", sans-serif',
              fillStyle: QN_COLORS.imperialGold,
              glowTipColor: '#FFFFFF',
            }
          );
        }

        // Connector from dynasty chain to Heavy Imperial Seal "汉承秦制" (zero overlap with 清 circle!)
        if (sec >= sealAt) {
          const linkA = smoothstep(sealAt, sealAt + 0.4, sec);
          ctx.save();
          ctx.globalAlpha *= linkA * 0.7;
          ctx.strokeStyle = QN_COLORS.sealCrimson;
          ctx.lineWidth = 2.5;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(startX + stepX * 5 + 42, cyTop);
          ctx.lineTo(1590, cyTop);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        // Heavy Imperial Seal "汉承秦制" placed symmetrically to the right of 清
        drawImperialSealSlam(
          ctx,
          1655,
          270,
          '汉承',
          '秦制',
          sec,
          sealAt,
          -0.08,
          114
        );
      }
    );
    ctx.restore();
  }

  // ===================== PHASE B: SERENE OBSIDIAN OUTRO & CITATIONS =====================
  if (isOutro) {
    ctx.save();
    ctx.globalAlpha *= outroMix;
    const tailP = clamp01((sec - tOut1) / Math.max(2.0, QN_DURATION_SEC - tOut1));

    applyCamera(
      ctx,
      {
        zoom: lerp(1.05, 0.97, easeOutCubic(tailP)),
        panX: 0,
        panY: 0,
      },
      () => {
        // Terracotta Museum Framed Centerpiece glowing subtly above echo headline
        drawMuseumRelicPlate(ctx, {
          img: images.terracotta,
          cx: 960,
          cy: 305,
          maxW: 540,
          maxH: 295,
          caption: '秦始皇陵兵马俑 · 大一统文明的不朽基因',
          progress: 1,
          sec,
          spotlightPhase: clamp01((sec - tOut1) / 5.0),
        });

        drawBrushRevealText(
          ctx,
          '十五载短命大秦，写下两千年统一基因',
          960,
          560,
          smoothstep(tOut1 - 0.1, tOut1 + 1.5, sec),
          {
            font: '900 52px "Noto Serif SC", "Songti SC", "PingFang SC", serif',
            fillStyle: QN_COLORS.imperialGold,
            glowTipColor: '#FFFFFF',
          }
        );

        const refAlpha = smoothstep(tOut1 + 1.8, tOut1 + 3.4, sec);
        ctx.save();
        ctx.globalAlpha *= refAlpha;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.font = '700 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = QN_COLORS.textSub;
        ctx.fillText(
          '史料与考古: 司马迁《史记·秦始皇本纪/李斯列传》· 贾谊《过秦论》· 睡虎地与里耶秦简',
          960,
          658
        );

        ctx.font = '600 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = QN_COLORS.textMuted;
        ctx.fillText(
          '博物馆图源: Wikimedia Commons (铜车马 CC BY 3.0 · 秦半两 & 长城 CC BY-SA · 里耶秦简 CC BY 4.0 · 铜诏权 & 睡虎地 CC0)',
          960,
          700
        );

        ctx.fillStyle = 'rgba(252, 211, 77, 0.78)';
        ctx.fillText(
          '历史假设演绎基于制度经济学与秦汉史推演规律，非唯一可能历史路线',
          960,
          742
        );
        ctx.restore();
      }
    );

    ctx.restore();
  }

  ctx.restore();
}
