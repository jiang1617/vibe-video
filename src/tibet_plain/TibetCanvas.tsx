import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawOverscannedBackdrop,
  TPImageMap,
} from './canvasHelpers';
import {
  TPBackdropMood,
  TP_CHAPTERS,
  TP_COLORS,
  TP_CUE_TIMES,
  TP_HEIGHT,
  TP_TITLE_CARD_WINDOW,
  TP_TRANSITION_PLAN,
  TP_WIDTH,
} from './constants';
import {
  drawParticleWeldOverlay,
  drawTransitionOverlays,
  evaluateSceneTransitionPose,
} from './motionEngine';
import {
  drawAct1WorldRoofCollapse,
  drawAct2MonsoonAndDesert,
  drawAct3WesterliesAndArctic,
} from './scenes/act1To3';
import {
  drawAct4AsianWaterTowerCollapse,
  drawAct5CorridorsAndGeopolitics,
  drawAct6AlpineShieldOutro,
} from './scenes/act4To6';

export interface TibetCanvasProps {
  sec: number;
}

const TP_ASSET_PATHS: { key: keyof TPImageMap; file: string }[] = [
  { key: 'tibetModis', file: 'tibet_assets/tibet_modis.jpg' },
  { key: 'himalayasIss', file: 'tibet_assets/himalayas_iss.jpg' },
  { key: 'chinaTopo', file: 'tibet_assets/china_topo.jpg' },
  { key: 'taklamakan', file: 'tibet_assets/taklamakan_nasa.jpg' },
  { key: 'yangtze', file: 'tibet_assets/yangtze_mouth.jpg' },
  { key: 'tibetLakes', file: 'tibet_assets/tibet_lakes.jpg' },
  { key: 'worldMap', file: 'earth_assets/world_map.jpg' },
];

function getBackdropMood(sec: number): TPBackdropMood {
  const [c1, c2, c3, c4, c5] = TP_CHAPTERS;
  if (sec < TP_TITLE_CARD_WINDOW.startSec) return 'deep_crust';
  if (sec < c1.endSec) return 'deep_crust';
  if (sec < TP_CUE_TIMES.c13_30n4.startSec) return 'monsoon_emerald';
  if (sec < c2.endSec) return 'desert_amber';
  if (sec < TP_CUE_TIMES.c18_india1.startSec) return 'monsoon_emerald';
  if (sec < c3.endSec) return 'arctic_ice';
  if (sec < c4.endSec) return 'water_tower';
  if (sec < c5.endSec) return 'geopolitics_steel';
  return 'alpine_dawn';
}

export const TibetCanvas: React.FC<TibetCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<TPImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender('Preloading NASA Tibetan Plateau satellite assets')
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

    const map: TPImageMap = {};
    Promise.all(
      TP_ASSET_PATHS.map(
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

    ctx.clearRect(0, 0, TP_WIDTH, TP_HEIGHT);

    const mood = getBackdropMood(sec);
    const inTitle =
      sec >= TP_TITLE_CARD_WINDOW.startSec - 0.3 &&
      sec <= TP_TITLE_CARD_WINDOW.endSec + 0.3;

    // 1. Overscanned stage backdrop (always prevents black edge leaks during Whip-Pan / Shake)
    const [c1, c2, c3, c4, c5, c6] = TP_CHAPTERS;

    // Evaluate all 6 scene motion poses using our v5.0 motion-matched boundary physics!
    const p1 = evaluateSceneTransitionPose(
      sec,
      c1.startSec,
      c1.endSec,
      'none',
      TP_TRANSITION_PLAN.act1Out,
      0.99,
      0.045
    );
    const p2 = evaluateSceneTransitionPose(
      sec,
      c2.startSec,
      c2.endSec,
      TP_TRANSITION_PLAN.act2In,
      TP_TRANSITION_PLAN.act2Out,
      1.0,
      0.045
    );
    const p3 = evaluateSceneTransitionPose(
      sec,
      c3.startSec,
      c3.endSec,
      TP_TRANSITION_PLAN.act3In,
      TP_TRANSITION_PLAN.act3Out,
      1.0,
      0.04
    );
    const p4 = evaluateSceneTransitionPose(
      sec,
      c4.startSec,
      c4.endSec,
      TP_TRANSITION_PLAN.act4In,
      TP_TRANSITION_PLAN.act4Out,
      1.0,
      0.045
    );
    const p5 = evaluateSceneTransitionPose(
      sec,
      c5.startSec,
      c5.endSec,
      TP_TRANSITION_PLAN.act5In,
      TP_TRANSITION_PLAN.act5Out,
      1.0,
      0.04
    );
    const p6 = evaluateSceneTransitionPose(
      sec,
      c6.startSec,
      c6.endSec,
      TP_TRANSITION_PLAN.act6In,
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
      inTitle ? images.himalayasIss : images.tibetModis,
      inTitle ? 0.22 : 0.065
    );

    if (sec <= c1.endSec + 0.65) {
      drawAct1WorldRoofCollapse(ctx, sec, p1, images);
    }
    if (sec >= c2.startSec - 0.65 && sec <= c2.endSec + 0.65) {
      drawAct2MonsoonAndDesert(ctx, sec, p2, images);
    }
    if (sec >= c3.startSec - 0.65 && sec <= c3.endSec + 0.65) {
      drawAct3WesterliesAndArctic(ctx, sec, p3, images);
    }
    if (sec >= c4.startSec - 0.65 && sec <= c4.endSec + 0.65) {
      drawAct4AsianWaterTowerCollapse(ctx, sec, p4, images);
    }
    if (sec >= c5.startSec - 0.65 && sec <= c5.endSec + 0.65) {
      drawAct5CorridorsAndGeopolitics(ctx, sec, p5, images);
    }
    if (sec >= c6.startSec - 0.65) {
      drawAct6AlpineShieldOutro(ctx, sec, p6, images);
    }

    // Cross-cut Particle-Weld bridge (Act 3 Arctic ice crystals rise -> coalesce into Act 4 Water Tower!)
    drawParticleWeldOverlay(
      ctx,
      sec,
      c3.endSec,
      8848,
      { cx: 580, cy: 435, w: 420, h: 280 },
      TP_COLORS.arcticBlue,
      TP_COLORS.monsoonCyan,
      46
    );

    // Directional speed-lines & asymmetric overexpose accent flashes on boundaries!
    drawTransitionOverlays(ctx, activePose, TP_COLORS.imperialAmber, sec);
  }, [loaded, images, sec]);

  return (
    <div
      style={{
        width: TP_WIDTH,
        height: TP_HEIGHT,
        backgroundColor: TP_COLORS.bgDeep,
        position: 'relative',
      }}
    >
      <canvas
        ref={canvasRef}
        width={TP_WIDTH}
        height={TP_HEIGHT}
        style={{ width: TP_WIDTH, height: TP_HEIGHT, display: 'block' }}
      />
    </div>
  );
};
