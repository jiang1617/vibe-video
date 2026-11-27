import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { drawVerticalBackdrop, RSImageMap } from './canvasHelpers';
import {
  RSBackdropMood,
  RS_CHAPTERS,
  RS_COLORS,
  RS_CUE_TIMES,
  RS_HEIGHT,
  RS_TITLE_CARD_WINDOW,
  RS_TRANSITION_PLAN,
  RS_WIDTH,
} from './constants';
import {
  clamp01,
  drawParticleWeldOverlay,
  drawSonarIrisOverlay,
  drawVerticalFilmFinish,
  drawVerticalTransitionOverlays,
  drawVerticalWaveWipe,
  easeInOutCubic,
  evaluateSceneTransitionPoseV6,
  lerp,
  noise2D,
} from './motionEngine';
import { drawAct1HydroSwap, drawAct2CollapseSouthNorth } from './scenes/act1To2';
import {
  drawAct3ClimateMold,
  drawAct4FullHydroSwap,
  drawAct5RealEngineering,
} from './scenes/act3To5';

export interface RiversSwapCanvasProps {
  sec: number;
}

const ASSET_MANIFEST: Array<{ key: keyof RSImageMap; file: string }> = [
  { key: 'yellowRiverDelta', file: 'rivers_swap_assets/yellow_river_delta.jpg' },
  { key: 'yangtzeShanghai', file: 'rivers_swap_assets/yangtze_shanghai.jpg' },
  { key: 'threeGorges', file: 'rivers_swap_assets/three_gorges.jpg' },
  { key: 'yellowSeaSediment', file: 'rivers_swap_assets/yellow_sea_sediment.jpg' },
  { key: 'xiaolangdi', file: 'rivers_swap_assets/xiaolangdi.jpg' },
  { key: 'demChinaDualBase', file: 'rivers_swap_dem/dem_china_dual_base.jpg' },
  { key: 'demYangtzeFloodBase', file: 'rivers_swap_dem/dem_yangtze_flood_base.jpg' },
  { key: 'demYangtzeFloodLowland', file: 'rivers_swap_dem/dem_yangtze_flood_lowland.png' },
  { key: 'demYangtzeFloodSaline', file: 'rivers_swap_dem/dem_yangtze_flood_saline.png' },
  { key: 'demNorthPlainBase', file: 'rivers_swap_dem/dem_north_plain_base.jpg' },
  { key: 'demNorthPlainFull', file: 'rivers_swap_dem/dem_north_plain_full.jpg' },
];

export const RiversSwapCanvas: React.FC<RiversSwapCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [images, setImages] = useState<RSImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender('Preloading Rivers Swap 9:16 assets and Terrarium DEM layers')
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

    const map: RSImageMap = {};
    Promise.all(
      ASSET_MANIFEST.map(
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
          // ignore font check fallback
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

    ctx.clearRect(0, 0, RS_WIDTH, RS_HEIGHT);

    const c1 = RS_CHAPTERS[0];
    const c2 = RS_CHAPTERS[1];
    const c3 = RS_CHAPTERS[2];
    const c4 = RS_CHAPTERS[3];
    const c5 = RS_CHAPTERS[4];

    const p1 = evaluateSceneTransitionPoseV6(
      sec,
      c1.startSec,
      c1.endSec,
      'none',
      RS_TRANSITION_PLAN.act1Out,
      1.0,
      0.03
    );
    const p2 = evaluateSceneTransitionPoseV6(
      sec,
      c2.startSec,
      c2.endSec,
      RS_TRANSITION_PLAN.act2In,
      RS_TRANSITION_PLAN.act2Out,
      1.0,
      0.03
    );
    const p3 = evaluateSceneTransitionPoseV6(
      sec,
      c3.startSec,
      c3.endSec,
      RS_TRANSITION_PLAN.act3In,
      RS_TRANSITION_PLAN.act3Out,
      1.0,
      0.03
    );
    const p4 = evaluateSceneTransitionPoseV6(
      sec,
      c4.startSec,
      c4.endSec,
      RS_TRANSITION_PLAN.act4In,
      RS_TRANSITION_PLAN.act4Out,
      1.0,
      0.03
    );
    const p5 = evaluateSceneTransitionPoseV6(
      sec,
      c5.startSec,
      c5.endSec + 2.0,
      RS_TRANSITION_PLAN.act5In,
      'none',
      1.0,
      0.025
    );

    const activePose = {
      ...p1,
      flashAlpha: Math.max(
        p1.flashAlpha,
        p2.flashAlpha,
        p3.flashAlpha,
        p4.flashAlpha,
        p5.flashAlpha
      ),
      streakIntensity: Math.max(
        p1.streakIntensity,
        p2.streakIntensity,
        p3.streakIntensity,
        p4.streakIntensity,
        p5.streakIntensity
      ),
    };

    const inTitle =
      sec >= RS_TITLE_CARD_WINDOW.startSec - 0.15 &&
      sec <= RS_TITLE_CARD_WINDOW.endSec + 0.15;

    let mood: RSBackdropMood = 'dual_hydro';
    if (sec >= c2.startSec && sec < c3.startSec) {
      mood = 'monsoon_breach';
    } else if (sec >= c3.startSec && sec < c4.startSec) {
      mood = 'geomorph_amber';
    } else if (sec >= RS_CUE_TIMES.c31_x4.startSec && sec < c5.startSec) {
      mood = 'winter_freeze';
    } else if (sec >= c5.startSec) {
      mood = 'engineering_teal';
    }

    drawVerticalBackdrop(
      ctx,
      sec,
      mood,
      inTitle ? undefined : images.threeGorges,
      inTitle ? 0 : 0.045
    );

    // Exact wave-crest contour clip for 1080x1920 wave_wipe across Act 1 -> Act 2
    const waveCut = c1.endSec;
    const inWaveWipe = sec >= waveCut - 0.48 && sec <= waveCut + 0.52;
    const pad = Math.round(RS_WIDTH * 0.24);
    const waveSplitX = lerp(
      RS_WIDTH + pad,
      -pad,
      clamp01((sec - waveCut + 0.46) / 0.94)
    );
    const waveCrestPts: Array<{ x: number; y: number }> = [];
    if (inWaveWipe) {
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        const y = (i / steps) * RS_HEIGHT;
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
        ctx.lineTo(0, RS_HEIGHT);
        ctx.closePath();
        ctx.clip();
      }
      drawAct1HydroSwap(ctx, sec, p1, images, c1.endSec);
      ctx.restore();
    }

    if (sec >= c2.startSec - 0.55 && sec <= c2.endSec + 0.55) {
      ctx.save();
      if (inWaveWipe && waveCrestPts.length > 0) {
        ctx.beginPath();
        ctx.moveTo(waveCrestPts[0].x, 0);
        ctx.lineTo(RS_WIDTH, 0);
        ctx.lineTo(RS_WIDTH, RS_HEIGHT);
        for (let i = waveCrestPts.length - 1; i >= 0; i--) {
          ctx.lineTo(waveCrestPts[i].x, waveCrestPts[i].y);
        }
        ctx.closePath();
        ctx.clip();
      }
      drawAct2CollapseSouthNorth(ctx, sec, p2, images, c2.startSec, c2.endSec);
      ctx.restore();
    }

    const whipCut = c3.endSec;
    const inWhipWipe = sec >= whipCut - 0.24 && sec <= whipCut + 0.24;
    const whipP = easeInOutCubic(clamp01((sec - whipCut + 0.22) / 0.44));
    const whipBoundaryX = lerp(RS_WIDTH + 30, -30, whipP);

    if (sec >= c3.startSec - 0.55 && sec <= c3.endSec + 0.55) {
      ctx.save();
      if (inWhipWipe) {
        ctx.beginPath();
        ctx.rect(0, 0, Math.max(0, whipBoundaryX), RS_HEIGHT);
        ctx.clip();
      }
      drawAct3ClimateMold(ctx, sec, p3, images, c3.startSec, c3.endSec);
      ctx.restore();
    }

    if (sec >= c4.startSec - 0.55 && sec <= c4.endSec + 0.55) {
      ctx.save();
      if (inWhipWipe) {
        ctx.beginPath();
        ctx.rect(Math.max(0, whipBoundaryX), 0, RS_WIDTH - Math.max(0, whipBoundaryX), RS_HEIGHT);
        ctx.clip();
      }
      drawAct4FullHydroSwap(ctx, sec, p4, images, c4.startSec, c4.endSec);
      ctx.restore();
    }

    if (inWhipWipe && whipBoundaryX > 0 && whipBoundaryX < RS_WIDTH) {
      ctx.save();
      const grad = ctx.createLinearGradient(whipBoundaryX - 45, 0, whipBoundaryX + 45, 0);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      grad.addColorStop(0.5, 'rgba(224, 242, 254, 0.55)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(whipBoundaryX - 45, 0, 90, RS_HEIGHT);
      ctx.restore();
    }

    if (sec >= c5.startSec - 0.55) {
      drawAct5RealEngineering(ctx, sec, p5, images, c5.startSec);
    }

    drawVerticalWaveWipe(
      ctx,
      sec,
      c1.endSec,
      'left',
      '#031932',
      '#0284C7',
      '#E0F2FE'
    );

    drawSonarIrisOverlay(ctx, sec, c2.endSec, 528, 780, RS_COLORS.yellowAmber);

    drawParticleWeldOverlay(
      ctx,
      sec,
      c4.endSec,
      9160,
      { cx: 528, cy: 780, w: 720, h: 620 },
      RS_COLORS.alertCoral,
      RS_COLORS.biolumTeal,
      46
    );

    drawVerticalTransitionOverlays(ctx, activePose, RS_COLORS.yangtzeCyan, sec);
    drawVerticalFilmFinish(ctx, sec);
  }, [loaded, images, sec]);

  return (
    <div
      style={{
        width: RS_WIDTH,
        height: RS_HEIGHT,
        backgroundColor: RS_COLORS.bgDeep,
        position: 'relative',
      }}
    >
      <canvas
        ref={canvasRef}
        width={RS_WIDTH}
        height={RS_HEIGHT}
        style={{ width: RS_WIDTH, height: RS_HEIGHT, display: 'block' }}
      />
    </div>
  );
};
