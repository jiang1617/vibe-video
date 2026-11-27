import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  BackdropTint,
  drawCosmicBackdrop,
  ESImageMap,
  smoothstep,
} from './canvasHelpers';
import { ES_DURATION_SEC, ES_HEIGHT, ES_WIDTH } from './constants';
import {
  drawAct1HookAndTitle,
  drawAct2InertiaEjection,
  drawAct3WindAndTsunami,
} from './scenes/act1To3';
import {
  drawAct4OceanMigration,
  drawAct5ThermalAndMagnetic,
  drawAct6RestartAndMiracle,
} from './scenes/act4To6';

export interface EarthStopCanvasProps {
  sec: number;
}

const ES_ASSET_PATHS: { key: keyof ESImageMap; file: string }[] = [
  { key: 'worldMap', file: 'earth_assets/world_map.jpg' },
  { key: 'apolloEarth', file: 'earth_assets/apollo17_earth.jpg' },
];

function actEnvelope(
  sec: number,
  startSec: number,
  endSec: number,
  fadeInSec = 0.75,
  fadeOutSec = 0.75
): number {
  const fin =
    startSec <= 0
      ? 1
      : smoothstep(startSec - fadeInSec * 0.5, startSec + fadeInSec * 0.5, sec);
  const fout =
    endSec >= ES_DURATION_SEC
      ? 1
      : 1 - smoothstep(endSec - fadeOutSec * 0.5, endSec + fadeOutSec * 0.5, sec);
  return Math.max(0, Math.min(1, fin * fout));
}

function getBackdropTint(sec: number): BackdropTint {
  if (sec >= 12.5 && sec < 15.0) return 'alert_red';
  if (sec >= 22.0 && sec < 45.5) return 'alert_red';
  if (sec >= 60.0 && sec < 96.0) return 'alert_red';
  if (sec >= 138.0 && sec < 178.0) return 'thermal_split';
  if (sec >= 181.5 && sec < 198.0) return 'alert_red';
  if (sec >= 218.0) return 'serene_gold';
  return 'calm_blue';
}

export const EarthStopCanvas: React.FC<EarthStopCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<ESImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender('Preloading NASA Blue Marble Earth maps')
  );

  useEffect(() => {
    let cancelled = false;
    const map: ESImageMap = {};

    const loadAll = async () => {
      await Promise.all(
        ES_ASSET_PATHS.map(
          ({ key, file }) =>
            new Promise<void>((resolve) => {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.onload = () => {
                map[key] = img;
                resolve();
              };
              img.onerror = () => {
                resolve();
              };
              img.src = staticFile(file);
            })
        )
      );
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore font wait failure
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

    ctx.clearRect(0, 0, ES_WIDTH, ES_HEIGHT);
    drawCosmicBackdrop(ctx, sec, getBackdropTint(sec));

    drawAct1HookAndTitle(ctx, sec, actEnvelope(sec, 0, 22.0, 0.3, 0.8), images);
    drawAct2InertiaEjection(ctx, sec, actEnvelope(sec, 22.0, 60.0, 0.8, 0.8), images);
    drawAct3WindAndTsunami(ctx, sec, actEnvelope(sec, 60.0, 96.0, 0.8, 0.8), images);
    drawAct4OceanMigration(ctx, sec, actEnvelope(sec, 96.0, 138.0, 0.8, 0.8), images);
    drawAct5ThermalAndMagnetic(ctx, sec, actEnvelope(sec, 138.0, 178.0, 0.8, 0.8), images);
    drawAct6RestartAndMiracle(ctx, sec, actEnvelope(sec, 178.0, 240.0, 0.8, 0.01), images);
  }, [sec, loaded, images]);

  return (
    <canvas
      ref={canvasRef}
      width={ES_WIDTH}
      height={ES_HEIGHT}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
