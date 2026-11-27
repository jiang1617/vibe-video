import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawCosmicStage,
  SCImageMap,
  smoothstep,
} from './canvasHelpers';
import {
  SC_CHAPTERS,
  SC_CUE_TIMES,
  SC_DURATION_SEC,
  SC_HEIGHT,
  SC_WIDTH,
} from './constants';
import { SCBackdropMood } from './palette';
import {
  drawAct1CollisionAndTitle,
  drawAct2MegaMountainsAndRainShadow,
  drawAct3InfernoAndHabitableZone,
} from './scenes/act1To3';
import {
  drawAct4PanthalassaAndBio,
  drawAct5HumanCivilization,
  drawAct6PangaeaUltimaAndOutro,
} from './scenes/act4To6';

export interface SupercontinentCanvasProps {
  sec: number;
}

const SC_ASSET_PATHS: { key: keyof SCImageMap; file: string }[] = [
  { key: 'pangaea200', file: 'supercontinent_assets/pangaea_200ma.jpg' },
  { key: 'pangaeaUltima', file: 'supercontinent_assets/pangaea_ultima.png' },
  { key: 'driftContour', file: 'supercontinent_assets/continental_drift_200m.jpg' },
  { key: 'apolloEarth', file: 'earth_assets/apollo17_earth.jpg' },
  { key: 'worldMap', file: 'earth_assets/world_map.jpg' },
];

function actEnvelope(
  sec: number,
  startSec: number,
  endSec: number,
  fadeInSec = 0.7,
  fadeOutSec = 0.7
): number {
  const fin =
    startSec <= 0
      ? 1
      : smoothstep(startSec - fadeInSec * 0.5, startSec + fadeInSec * 0.5, sec);
  const fout =
    endSec >= SC_DURATION_SEC
      ? 1
      : 1 - smoothstep(endSec - fadeOutSec * 0.5, endSec + fadeOutSec * 0.5, sec);
  return Math.max(0, Math.min(1, fin * fout));
}

function getBackdropMood(sec: number): SCBackdropMood {
  const a1End = SC_CHAPTERS[0].endSec;
  const a2End = SC_CHAPTERS[1].endSec;
  const a3End = SC_CHAPTERS[2].endSec;
  const a4End = SC_CHAPTERS[3].endSec;
  const a5End = SC_CHAPTERS[4].endSec;

  if (sec < SC_CUE_TIMES.c03_hook3.startSec) return 'ocean_blue';
  if (sec < SC_CUE_TIMES.c04_pangaea1.startSec) return 'tectonic_amber';
  if (sec < a1End) return 'ocean_blue';
  if (sec < a2End) return 'tectonic_amber';
  if (sec < a3End) return 'inferno_red';
  if (sec < SC_CUE_TIMES.c25_bio1.startSec) return 'storm_teal';
  if (sec < a4End) return 'tectonic_amber';
  if (sec < a5End) return 'ocean_blue';
  if (sec >= SC_CUE_TIMES.c38_outro1.startSec - 0.5) return 'serene_gold';
  return 'ocean_blue';
}

export const SupercontinentCanvas: React.FC<SupercontinentCanvasProps> = ({
  sec,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<SCImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender('Preloading Supercontinent maps and paleogeographic plates')
  );

  useEffect(() => {
    let cancelled = false;
    const map: SCImageMap = {};

    const loadAll = async () => {
      await Promise.all(
        SC_ASSET_PATHS.map(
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
      );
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
        continueRender(handle);
      }
    };

    loadAll();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  useEffect(() => {
    if (!loaded) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, SC_WIDTH, SC_HEIGHT);
    const mood = getBackdropMood(sec);
    const contourAlpha =
      sec >= 10.4 && sec <= 17.2 ? 0.08 : sec >= 158 ? 0.03 : 0.04;
    drawCosmicStage(ctx, sec, mood, images.driftContour, contourAlpha);

    const [ch1, ch2, ch3, ch4, ch5, ch6] = SC_CHAPTERS;
    drawAct1CollisionAndTitle(ctx, sec, actEnvelope(sec, ch1.startSec, ch1.endSec), images);
    drawAct2MegaMountainsAndRainShadow(ctx, sec, actEnvelope(sec, ch2.startSec, ch2.endSec));
    drawAct3InfernoAndHabitableZone(ctx, sec, actEnvelope(sec, ch3.startSec, ch3.endSec));
    drawAct4PanthalassaAndBio(ctx, sec, actEnvelope(sec, ch4.startSec, ch4.endSec));
    drawAct5HumanCivilization(ctx, sec, actEnvelope(sec, ch5.startSec, ch5.endSec));
    drawAct6PangaeaUltimaAndOutro(ctx, sec, actEnvelope(sec, ch6.startSec, ch6.endSec), images);
  }, [loaded, images, sec]);

  return (
    <canvas
      ref={canvasRef}
      width={SC_WIDTH}
      height={SC_HEIGHT}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
