import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { D25ImageMap, drawDay25Backdrop } from './canvasHelpers';
import {
  D25BackdropMood,
  D25_CHAPTERS,
  D25_COLORS,
  D25_HEIGHT,
  D25_TITLE_CARD_WINDOW,
  D25_TRANSITION_PLAN,
  D25_WIDTH,
} from './constants';
import {
  clamp01,
  drawVerticalFilmFinish,
  drawVerticalShockRipple,
  drawVerticalTransitionOverlays,
  drawVerticalWarpZoom,
  drawVerticalWaveWipe,
  easeInOutCubic,
  evaluateSceneTransitionPoseV6,
  lerp,
  noise2D,
} from './motionEngine';
import { drawAct1OvernightBrake, drawAct2CentrifugalOceans } from './scenes/act1To2';
import {
  drawAct3TechCalendarCrash,
  drawAct4CircadianReversal,
  drawAct5LunarTidalFuture,
} from './scenes/act3To5';

export interface Day25hCanvasProps {
  sec: number;
}

const ASSET_MANIFEST: Array<{ key: keyof D25ImageMap; file: string }> = [
  { key: 'apollo17Earth', file: 'day25h_assets/apollo17_earth.jpg' },
  { key: 'moonFull', file: 'day25h_assets/moon_full.jpg' },
  { key: 'issEarthLimb', file: 'day25h_assets/iss_earth_limb.jpg' },
  { key: 'goesSatellite', file: 'day25h_assets/goes_satellite.jpg' },
  { key: 'nistAtomicClock', file: 'day25h_assets/nist_atomic_clock.jpg' },
];

export const Day25hCanvas: React.FC<Day25hCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [images, setImages] = useState<D25ImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender('Preloading Day25h v6.5 assets and 3D Earth')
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

    const map: D25ImageMap = {};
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

    ctx.clearRect(0, 0, D25_WIDTH, D25_HEIGHT);

    const c1 = D25_CHAPTERS[0];
    const c2 = D25_CHAPTERS[1];
    const c3 = D25_CHAPTERS[2];
    const c4 = D25_CHAPTERS[3];
    const c5 = D25_CHAPTERS[4];

    const p1 = evaluateSceneTransitionPoseV6(
      sec,
      c1.startSec,
      c1.endSec,
      'none',
      D25_TRANSITION_PLAN.act1Out,
      1.0,
      0.03
    );
    const p2 = evaluateSceneTransitionPoseV6(
      sec,
      c2.startSec,
      c2.endSec,
      D25_TRANSITION_PLAN.act2In,
      D25_TRANSITION_PLAN.act2Out,
      1.0,
      0.03
    );
    const p3 = evaluateSceneTransitionPoseV6(
      sec,
      c3.startSec,
      c3.endSec,
      D25_TRANSITION_PLAN.act3In,
      D25_TRANSITION_PLAN.act3Out,
      1.0,
      0.03
    );
    const p4 = evaluateSceneTransitionPoseV6(
      sec,
      c4.startSec,
      c4.endSec,
      D25_TRANSITION_PLAN.act4In,
      D25_TRANSITION_PLAN.act4Out,
      1.0,
      0.03
    );
    const p5 = evaluateSceneTransitionPoseV6(
      sec,
      c5.startSec,
      c5.endSec + 2.0,
      D25_TRANSITION_PLAN.act5In,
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
      sec >= D25_TITLE_CARD_WINDOW.startSec - 0.15 &&
      sec <= D25_TITLE_CARD_WINDOW.endSec + 0.15;

    let mood: D25BackdropMood = 'chrono_brake';
    if (sec >= c2.startSec && sec < c3.startSec) {
      mood = 'ocean_shift';
    } else if (sec >= c3.startSec && sec < c4.startSec) {
      mood = 'orbit_crash';
    } else if (sec >= c4.startSec && sec < c5.startSec) {
      mood = 'circadian_red';
    } else if (sec >= c5.startSec) {
      mood = 'lunar_future';
    }

    drawDay25Backdrop(
      ctx,
      sec,
      mood,
      inTitle ? undefined : images.issEarthLimb,
      inTitle ? 0 : 0.04
    );

    // Exact wave_3 contour clip for wave_wipe across Act 1 -> Act 2
    const waveCut = c1.endSec;
    const inWaveWipe = sec >= waveCut - 0.48 && sec <= waveCut + 0.52;
    const pad = Math.round(D25_WIDTH * 0.24);
    const waveSplitX = lerp(
      D25_WIDTH + pad,
      -pad,
      clamp01((sec - waveCut + 0.46) / 0.94)
    );
    const waveCrestPts: Array<{ x: number; y: number }> = [];
    if (inWaveWipe) {
      const steps = 36;
      for (let i = 0; i <= steps; i++) {
        const y = (i / steps) * D25_HEIGHT;
        const n = noise2D('wave_3', i * 0.22, sec * 2.2);
        waveCrestPts.push({ x: waveSplitX - n * 56, y });
      }
    }

    if (sec <= c1.endSec + 0.55) {
      ctx.save();
      if (inWaveWipe && waveCrestPts.length > 0) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        for (const pt of waveCrestPts) ctx.lineTo(pt.x, pt.y);
        ctx.lineTo(0, D25_HEIGHT);
        ctx.closePath();
        ctx.clip();
      }
      drawAct1OvernightBrake(ctx, sec, p1, images, c1.endSec);
      ctx.restore();
    }

    // Synchronized whip_left clip seam across Act 2 -> Act 3
    const whipCut = c2.endSec;
    const inWhipWipe = sec >= whipCut - 0.24 && sec <= whipCut + 0.24;
    const whipP = easeInOutCubic(clamp01((sec - whipCut + 0.22) / 0.44));
    const whipBoundaryX = lerp(D25_WIDTH + 30, -30, whipP);

    if (sec >= c2.startSec - 0.55 && sec <= c2.endSec + 0.55) {
      ctx.save();
      if (inWaveWipe && waveCrestPts.length > 0) {
        ctx.beginPath();
        ctx.moveTo(waveCrestPts[0].x, 0);
        ctx.lineTo(D25_WIDTH, 0);
        ctx.lineTo(D25_WIDTH, D25_HEIGHT);
        for (let i = waveCrestPts.length - 1; i >= 0; i--) {
          ctx.lineTo(waveCrestPts[i].x, waveCrestPts[i].y);
        }
        ctx.closePath();
        ctx.clip();
      } else if (inWhipWipe) {
        ctx.beginPath();
        ctx.rect(0, 0, Math.max(0, whipBoundaryX), D25_HEIGHT);
        ctx.clip();
      }
      drawAct2CentrifugalOceans(ctx, sec, p2, images, c2.startSec, c2.endSec);
      ctx.restore();
    }

    if (sec >= c3.startSec - 0.55 && sec <= c3.endSec + 0.55) {
      ctx.save();
      if (inWhipWipe) {
        ctx.beginPath();
        ctx.rect(Math.max(0, whipBoundaryX), 0, D25_WIDTH - Math.max(0, whipBoundaryX), D25_HEIGHT);
        ctx.clip();
      }
      drawAct3TechCalendarCrash(ctx, sec, p3, images, c3.startSec, c3.endSec);
      ctx.restore();
    }

    if (inWhipWipe && whipBoundaryX > 0 && whipBoundaryX < D25_WIDTH) {
      ctx.save();
      const grad = ctx.createLinearGradient(whipBoundaryX - 45, 0, whipBoundaryX + 45, 0);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      grad.addColorStop(0.5, 'rgba(224, 242, 254, 0.58)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(whipBoundaryX - 45, 0, 90, D25_HEIGHT);
      ctx.restore();
    }

    if (sec >= c4.startSec - 0.55 && sec <= c4.endSec + 0.55) {
      drawAct4CircadianReversal(ctx, sec, p4, images, c4.startSec, c4.endSec);
    }

    if (sec >= c5.startSec - 0.55) {
      drawAct5LunarTidalFuture(ctx, sec, p5, images, c5.startSec);
    }

    // Bridge v6.5 cinematic transition overlays!
    drawVerticalWaveWipe(
      ctx,
      sec,
      c1.endSec,
      'left',
      '#031932',
      '#0284C7',
      '#E0F2FE'
    );

    drawVerticalShockRipple(ctx, sec, c3.endSec, 524, 780, D25_COLORS.alertCoral);

    drawVerticalWarpZoom(ctx, sec, c4.endSec, 524, 780, D25_COLORS.chronoCyan);

    drawVerticalTransitionOverlays(ctx, activePose, D25_COLORS.chronoCyan, sec);
    drawVerticalFilmFinish(ctx, sec);
  }, [loaded, images, sec]);

  return (
    <div
      style={{
        width: D25_WIDTH,
        height: D25_HEIGHT,
        backgroundColor: D25_COLORS.bgDeep,
        position: 'relative',
      }}
    >
      <canvas
        ref={canvasRef}
        width={D25_WIDTH}
        height={D25_HEIGHT}
        style={{ width: D25_WIDTH, height: D25_HEIGHT, display: 'block' }}
      />
    </div>
  );
};
