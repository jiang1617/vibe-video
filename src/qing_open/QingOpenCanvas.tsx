import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { drawOverscannedBackdrop, QOImageMap } from './canvasHelpers';
import {
  QOBackdropMood,
  QO_CHAPTERS,
  QO_COLORS,
  QO_CUE_TIMES,
  QO_HEIGHT,
  QO_TITLE_CARD_WINDOW,
  QO_TRANSITION_PLAN,
  QO_WIDTH,
} from './constants';
import {
  drawParticleWeldOverlay,
  drawTransitionOverlays,
  evaluateSceneTransitionPose,
} from './motionEngine';
import {
  drawAct1CantonCrossroads,
  drawAct2EarlyOpenPorts,
  drawAct3EquilibriumTrap,
} from './scenes/act1To3';
import {
  drawAct4DualTrackFork,
  drawAct5PacificCentury,
  drawAct6ClosingWindow,
} from './scenes/act4To6';

export interface QingOpenCanvasProps {
  sec: number;
}

const QO_ASSET_PATHS: { key: keyof QOImageMap; file: string }[] = [
  { key: 'cantonFactories', file: 'qing_open_assets/canton_factories.jpg' },
  { key: 'macartney1793', file: 'qing_open_assets/macartney_1793.jpg' },
  { key: 'nemesisSteamship', file: 'qing_open_assets/nemesis_steamship.jpg' },
  { key: 'foochowArsenal', file: 'qing_open_assets/foochow_arsenal.jpg' },
  { key: 'shanghaiBund', file: 'qing_open_assets/shanghai_bund.jpg' },
  { key: 'qianlongArmour', file: 'qing_open_assets/qianlong_armour.jpg' },
  { key: 'chinaTopo', file: 'tibet_assets/china_topo.jpg' },
  { key: 'worldMap', file: 'earth_assets/world_map.jpg' },
];

function getBackdropMood(sec: number): QOBackdropMood {
  const [c1, c2, c3, c4, c5] = QO_CHAPTERS;
  if (sec < QO_TITLE_CARD_WINDOW.endSec) return 'canton_night';
  if (sec < c1.endSec) return 'gold_gdp';
  if (sec < c2.endSec) return 'maritime_cyan';
  if (sec < c3.endSec) return 'iron_trap';
  if (sec < c4.endSec) return 'fork_prism';
  if (sec < c5.endSec) return 'maritime_cyan';
  return 'pacific_dawn';
}

export const QingOpenCanvas: React.FC<QingOpenCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<QOImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender('Preloading Qing Open World historical assets')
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

    const map: QOImageMap = {};
    Promise.all(
      QO_ASSET_PATHS.map(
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

    ctx.clearRect(0, 0, QO_WIDTH, QO_HEIGHT);

    const mood = getBackdropMood(sec);
    const inTitle =
      sec >= QO_TITLE_CARD_WINDOW.startSec - 0.3 &&
      sec <= QO_TITLE_CARD_WINDOW.endSec + 0.3;

    const [c1, c2, c3, c4, c5, c6] = QO_CHAPTERS;

    // Tighten alpha handoff slightly for push/weld/flip cuts so heavy image cards don't double-expose across scenes,
    // while letting directional whip_left keep its rapid slide-across handoff!
    const sharpenNonWhipCut = (
      pose: ReturnType<typeof evaluateSceneTransitionPose>,
      startSec: number,
      endSec: number,
      inIsWhip: boolean,
      outIsWhip: boolean
    ) => {
      let alpha = pose.alpha;
      if (!inIsWhip && startSec > 0.1 && sec < startSec + 0.12) {
        const dt = sec - startSec;
        alpha = Math.min(alpha, Math.max(0, Math.min(1, (dt + 0.04) / 0.16)));
      }
      if (!outIsWhip && endSec < 900 && sec > endSec - 0.12) {
        const dt = endSec - sec;
        alpha = Math.min(alpha, Math.max(0, Math.min(1, (dt + 0.02) / 0.14)));
      }
      return { ...pose, alpha };
    };

    const p1 = sharpenNonWhipCut(
      evaluateSceneTransitionPose(
        sec,
        c1.startSec,
        c1.endSec,
        'none',
        QO_TRANSITION_PLAN.act1Out,
        0.99,
        0.045
      ),
      c1.startSec,
      c1.endSec,
      false,
      false
    );
    const p2 = sharpenNonWhipCut(
      evaluateSceneTransitionPose(
        sec,
        c2.startSec,
        c2.endSec,
        QO_TRANSITION_PLAN.act2In,
        QO_TRANSITION_PLAN.act2Out,
        1.0,
        0.045
      ),
      c2.startSec,
      c2.endSec,
      false,
      true
    );
    const p3 = sharpenNonWhipCut(
      evaluateSceneTransitionPose(
        sec,
        c3.startSec,
        c3.endSec,
        QO_TRANSITION_PLAN.act3In,
        QO_TRANSITION_PLAN.act3Out,
        1.0,
        0.04
      ),
      c3.startSec,
      c3.endSec,
      true,
      false
    );
    const p4 = sharpenNonWhipCut(
      evaluateSceneTransitionPose(
        sec,
        c4.startSec,
        c4.endSec,
        QO_TRANSITION_PLAN.act4In,
        QO_TRANSITION_PLAN.act4Out,
        1.0,
        0.045
      ),
      c4.startSec,
      c4.endSec,
      false,
      false
    );
    const p5 = sharpenNonWhipCut(
      evaluateSceneTransitionPose(
        sec,
        c5.startSec,
        c5.endSec,
        QO_TRANSITION_PLAN.act5In,
        QO_TRANSITION_PLAN.act5Out,
        1.0,
        0.04
      ),
      c5.startSec,
      c5.endSec,
      false,
      false
    );
    const p6 = sharpenNonWhipCut(
      evaluateSceneTransitionPose(
        sec,
        c6.startSec,
        c6.endSec,
        QO_TRANSITION_PLAN.act6In,
        'none',
        1.0,
        0.03
      ),
      c6.startSec,
      999,
      false,
      true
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
      inTitle ? undefined : images.cantonFactories,
      inTitle ? 0 : sec >= QO_CUE_TIMES.c15_trap1.startSec ? 0.04 : 0.065
    );

    if (sec <= c1.endSec + 0.65) {
      drawAct1CantonCrossroads(ctx, sec, p1, images, c1.endSec);
    }
    if (sec >= c2.startSec - 0.65 && sec <= c2.endSec + 0.65) {
      drawAct2EarlyOpenPorts(ctx, sec, p2, images, c2.startSec, c2.endSec);
    }
    if (sec >= c3.startSec - 0.65 && sec <= c3.endSec + 0.65) {
      drawAct3EquilibriumTrap(ctx, sec, p3, images, c3.startSec, c3.endSec);
    }
    if (sec >= c4.startSec - 0.65 && sec <= c4.endSec + 0.65) {
      drawAct4DualTrackFork(ctx, sec, p4, c4.startSec, c4.endSec);
    }
    if (sec >= c5.startSec - 0.65 && sec <= c5.endSec + 0.65) {
      drawAct5PacificCentury(ctx, sec, p5, images, c5.startSec, c5.endSec);
    }
    if (sec >= c6.startSec - 0.65) {
      drawAct6ClosingWindow(ctx, sec, p6, images, c6.startSec);
    }

    // Seeded particle-weld bridge (Act 3 locked iron gears spark -> coalesce into Act 4 1793 fork!)
    drawParticleWeldOverlay(
      ctx,
      sec,
      c3.endSec,
      1793,
      { cx: 650, cy: 445, w: 580, h: 320 },
      QO_COLORS.cinnabarRed,
      QO_COLORS.jadeTeal,
      46
    );

    drawTransitionOverlays(ctx, activePose, QO_COLORS.brightGold, sec);
  }, [loaded, images, sec]);

  return (
    <div
      style={{
        width: QO_WIDTH,
        height: QO_HEIGHT,
        backgroundColor: QO_COLORS.bgDeep,
        position: 'relative',
      }}
    >
      <canvas
        ref={canvasRef}
        width={QO_WIDTH}
        height={QO_HEIGHT}
        style={{ width: QO_WIDTH, height: QO_HEIGHT, display: 'block' }}
      />
    </div>
  );
};
