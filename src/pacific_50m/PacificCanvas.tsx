import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { drawOverscannedBackdrop, PFImageMap } from './canvasHelpers';
import {
  PFBackdropMood,
  PF_CHAPTERS,
  PF_COLORS,
  PF_CUE_TIMES,
  PF_HEIGHT,
  PF_TITLE_CARD_WINDOW,
  PF_TRANSITION_PLAN,
  PF_WIDTH,
} from './constants';
import {
  drawFilmFinishOverlay,
  drawLiquidWaveWipe,
  drawParticleWeldOverlay,
  drawSonarIrisOverlay,
  drawTransitionOverlays,
  evaluateSceneTransitionPoseV6,
  lerp,
  noise2D,
} from './motionEngine';
import {
  drawAct1OceanScale,
  drawAct2AtollsAndChinaDem,
  drawAct3JapanAndSoutheastAsia,
} from './scenes/act1To3';
import {
  drawAct4EastAndSouthRim,
  drawAct5SupplyChainShock,
  drawAct6RealityCountdown,
} from './scenes/act4To6';

export interface PacificCanvasProps {
  sec: number;
}

const PF_ASSET_PATHS: { key: keyof PFImageMap; file: string }[] = [
  { key: 'tuvaluAtoll', file: 'pacific_50m_assets/tuvalu_atoll.jpg' },
  { key: 'antarcticaIce', file: 'pacific_50m_assets/antarctica_ice.jpg' },
  { key: 'shanghaiIss', file: 'pacific_50m_assets/shanghai_iss.jpg' },
  { key: 'tokyoIss', file: 'pacific_50m_assets/tokyo_iss.jpg' },
  { key: 'mekongNasa', file: 'pacific_50m_assets/mekong_nasa.jpg' },
  { key: 'sfBayIss', file: 'pacific_50m_assets/sf_bay_iss.jpg' },
  { key: 'demChinaBase', file: 'pacific_50m_dem/dem_china_base.jpg' },
  { key: 'demChinaF10', file: 'pacific_50m_dem/dem_china_f10.png' },
  { key: 'demChinaF30', file: 'pacific_50m_dem/dem_china_f30.png' },
  { key: 'demChinaF50', file: 'pacific_50m_dem/dem_china_f50.png' },
  { key: 'demChina50m', file: 'pacific_50m_dem/dem_china_50m.jpg' },
  { key: 'demJapanBase', file: 'pacific_50m_dem/dem_japan_base.jpg' },
  { key: 'demJapan50m', file: 'pacific_50m_dem/dem_japan_50m.jpg' },
  { key: 'demSeaBase', file: 'pacific_50m_dem/dem_sea_base.jpg' },
  { key: 'demSeaF10', file: 'pacific_50m_dem/dem_sea_f10.png' },
  { key: 'demSeaF30', file: 'pacific_50m_dem/dem_sea_f30.png' },
  { key: 'demSeaF50', file: 'pacific_50m_dem/dem_sea_f50.png' },
  { key: 'demSea50m', file: 'pacific_50m_dem/dem_sea_50m.jpg' },
  { key: 'demCaliBase', file: 'pacific_50m_dem/dem_cali_base.jpg' },
  { key: 'demCaliF10', file: 'pacific_50m_dem/dem_cali_f10.png' },
  { key: 'demCaliF30', file: 'pacific_50m_dem/dem_cali_f30.png' },
  { key: 'demCaliF50', file: 'pacific_50m_dem/dem_cali_f50.png' },
  { key: 'demCali50m', file: 'pacific_50m_dem/dem_cali_50m.jpg' },
];

function getBackdropMood(sec: number): PFBackdropMood {
  const [c1, c2, c3, c4, c5] = PF_CHAPTERS;
  if (sec < PF_TITLE_CARD_WINDOW.endSec) return 'abyss_navy';
  if (sec < c1.endSec) return 'glacial_ice';
  if (sec < PF_CUE_TIMES.c11_cn1.startSec) return 'surge_alert';
  if (sec < c2.endSec) return 'coastal_cyan';
  if (sec < PF_CUE_TIMES.c20_sea1.startSec) return 'coastal_cyan';
  if (sec < c3.endSec) return 'surge_alert';
  if (sec < c4.endSec) return 'coastal_cyan';
  if (sec < c5.endSec) return 'chokepoint_amber';
  return 'horizon_teal';
}

export const PacificCanvas: React.FC<PacificCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<PFImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender('Preloading Pacific 50m NASA & Terrarium DEM assets')
  );

  useEffect(() => {
    let cancelled = false;
    let resolvedHandle = false;
    const finish = () => {
      if (!resolvedHandle) {
        resolvedHandle = true;
        continueRender(handle);
      }
    };

    const map: PFImageMap = {};
    Promise.all(
      PF_ASSET_PATHS.map(
        ({ key, file }) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              map[key] = img;
              resolve();
            };
            img.onerror = () => resolve();
            img.src = staticFile(file);
          })
      )
    ).then(async () => {
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore
        }
      }
      if (!cancelled) {
        setImages(map);
        setLoaded(true);
      }
      finish();
    });

    return () => {
      cancelled = true;
      finish();
    };
  }, [handle]);

  useEffect(() => {
    if (!loaded) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, PF_WIDTH, PF_HEIGHT);

    const mood = getBackdropMood(sec);
    const inTitle =
      sec >= PF_TITLE_CARD_WINDOW.startSec - 0.3 &&
      sec <= PF_TITLE_CARD_WINDOW.endSec + 0.3;

    const [c1, c2, c3, c4, c5, c6] = PF_CHAPTERS;

    const p1 = evaluateSceneTransitionPoseV6(
      sec,
      c1.startSec,
      c1.endSec,
      'none',
      PF_TRANSITION_PLAN.act1Out,
      0.99,
      0.045
    );
    const p2 = evaluateSceneTransitionPoseV6(
      sec,
      c2.startSec,
      c2.endSec,
      PF_TRANSITION_PLAN.act2In,
      PF_TRANSITION_PLAN.act2Out,
      1.0,
      0.045
    );
    const p3 = evaluateSceneTransitionPoseV6(
      sec,
      c3.startSec,
      c3.endSec,
      PF_TRANSITION_PLAN.act3In,
      PF_TRANSITION_PLAN.act3Out,
      1.0,
      0.04
    );
    const p4 = evaluateSceneTransitionPoseV6(
      sec,
      c4.startSec,
      c4.endSec,
      PF_TRANSITION_PLAN.act4In,
      PF_TRANSITION_PLAN.act4Out,
      1.0,
      0.045
    );
    const p5 = evaluateSceneTransitionPoseV6(
      sec,
      c5.startSec,
      c5.endSec,
      PF_TRANSITION_PLAN.act5In,
      PF_TRANSITION_PLAN.act5Out,
      1.0,
      0.04
    );
    const p6 = evaluateSceneTransitionPoseV6(
      sec,
      c6.startSec,
      c6.endSec,
      PF_TRANSITION_PLAN.act6In,
      'none',
      1.0,
      0.03
    );

    const activePose = {
      ...(sec < c1.endSec
        ? p1
        : sec < c2.endSec
          ? p2
          : sec < c3.endSec
            ? p3
            : sec < c4.endSec
              ? p4
              : sec < c5.endSec
                ? p5
                : p6),
      flashAlpha: Math.max(
        p1.flashAlpha,
        p2.flashAlpha,
        p3.flashAlpha,
        p4.flashAlpha,
        p5.flashAlpha,
        p6.flashAlpha
      ),
      streakIntensity: Math.max(
        p1.streakIntensity,
        p2.streakIntensity,
        p3.streakIntensity,
        p4.streakIntensity,
        p5.streakIntensity,
        p6.streakIntensity
      ),
    };

    drawOverscannedBackdrop(
      ctx,
      sec,
      mood,
      inTitle ? undefined : images.tuvaluAtoll,
      inTitle ? 0 : 0.04
    );

    const waveCut = c1.endSec;
    const inWaveWipe = sec >= waveCut - 0.48 && sec <= waveCut + 0.52;
    const waveSplitX = lerp(
      PF_WIDTH + 460,
      -460,
      Math.max(0, Math.min(1, (sec - waveCut + 0.46) / 0.94))
    );
    const waveCrestPts: Array<{ x: number; y: number }> = [];
    if (inWaveWipe) {
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        const y = (i / steps) * PF_HEIGHT;
        const n = noise2D('wave_3', i * 0.22, sec * 2.2);
        waveCrestPts.push({ x: waveSplitX - n * 56, y });
      }
    }

    if (sec <= c1.endSec + 0.55) {
      ctx.save();
      if (inWaveWipe && waveCrestPts.length > 0) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (const pt of waveCrestPts) {
          ctx.lineTo(pt.x, pt.y);
        }
        ctx.lineTo(0, PF_HEIGHT);
        ctx.closePath();
        ctx.clip();
      }
      drawAct1OceanScale(ctx, sec, p1, images, c1.endSec);
      ctx.restore();
    }
    if (sec >= c2.startSec - 0.55 && sec <= c2.endSec + 0.55) {
      ctx.save();
      if (inWaveWipe && waveCrestPts.length > 0) {
        ctx.beginPath();
        ctx.moveTo(waveCrestPts[0].x, 0);
        ctx.lineTo(PF_WIDTH, 0);
        ctx.lineTo(PF_WIDTH, PF_HEIGHT);
        for (let i = waveCrestPts.length - 1; i >= 0; i--) {
          ctx.lineTo(waveCrestPts[i].x, waveCrestPts[i].y);
        }
        ctx.closePath();
        ctx.clip();
      }
      drawAct2AtollsAndChinaDem(ctx, sec, p2, images, c2.startSec, c2.endSec);
      ctx.restore();
    }
    if (sec >= c3.startSec - 0.55 && sec <= c3.endSec + 0.55) {
      drawAct3JapanAndSoutheastAsia(ctx, sec, p3, images, c3.startSec, c3.endSec);
    }
    if (sec >= c4.startSec - 0.55 && sec <= c4.endSec + 0.55) {
      drawAct4EastAndSouthRim(ctx, sec, p4, images, c4.startSec, c4.endSec);
    }
    if (sec >= c5.startSec - 0.55 && sec <= c5.endSec + 0.55) {
      drawAct5SupplyChainShock(ctx, sec, p5, c5.startSec, c5.endSec);
    }
    if (sec >= c6.startSec - 0.55) {
      drawAct6RealityCountdown(ctx, sec, p6, c6.startSec);
    }

    // v6.0 Open-Source Noise Liquid Wave-Wipe across Act 1 -> Act 2 cut
    drawLiquidWaveWipe(ctx, sec, c1.endSec, 'left', '#031932', '#0284C7', '#E0F2FE');

    // v6.0 Bathymetric Sonar Iris across Act 2 -> Act 3 cut
    drawSonarIrisOverlay(ctx, sec, c2.endSec, 560, 446, PF_COLORS.oceanCyan);

    // Cross-cut Particle-Weld bridge across Act 4 -> Act 5 cut (Southern Ocean -> Whole Pacific Basin)
    drawParticleWeldOverlay(
      ctx,
      sec,
      c4.endSec,
      5050,
      { cx: 590, cy: 445, w: 500, h: 360 },
      PF_COLORS.biolumTeal,
      PF_COLORS.alertCoral,
      48
    );

    drawTransitionOverlays(ctx, activePose, PF_COLORS.oceanCyan, sec);
    drawFilmFinishOverlay(ctx, sec);
  }, [loaded, images, sec]);

  return (
    <div
      style={{
        width: PF_WIDTH,
        height: PF_HEIGHT,
        backgroundColor: PF_COLORS.bgDeep,
        position: 'relative',
      }}
    >
      <canvas
        ref={canvasRef}
        width={PF_WIDTH}
        height={PF_HEIGHT}
        style={{ width: PF_WIDTH, height: PF_HEIGHT, display: 'block' }}
      />
    </div>
  );
};
