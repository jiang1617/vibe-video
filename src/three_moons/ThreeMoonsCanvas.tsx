import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawDeepSpaceBackdrop,
  lerp,
  smoothstep,
  TMImageMap,
} from './canvasHelpers';
import {
  TMBackdropMood,
  TM_CHAPTERS,
  TM_CUE_TIMES,
  TM_DURATION_SEC,
  TM_HEIGHT,
  TM_WIDTH,
} from './constants';
import {
  drawAct1ThreeMoonsHook,
  drawAct2CubicTidesAndSyzygy,
  drawAct3BrightNightsAndSolidTides,
} from './scenes/act1To3';
import {
  drawAct4ThreeBodyChaos,
  drawAct5RocheLimitAndRing,
  drawAct6MinimoonsAndOurMoon,
} from './scenes/act4To6';

export interface ThreeMoonsCanvasProps {
  sec: number;
}

const TM_ASSET_PATHS: { key: keyof TMImageMap; file: string }[] = [
  { key: 'worldMap', file: 'earth_assets/world_map.jpg' },
  { key: 'apolloEarth', file: 'earth_assets/apollo17_earth.jpg' },
  { key: 'moonFull', file: 'three_moons_assets/moon_full.jpg' },
  { key: 'moonTex2k', file: 'three_moons_assets/moon_map_2k.jpg' },
  { key: 'ioVolcanic', file: 'three_moons_assets/io_volcanic.jpg' },
  { key: 'europaIcy', file: 'three_moons_assets/europa_icy.jpg' },
  { key: 'solarEclipse', file: 'three_moons_assets/solar_eclipse.jpg' },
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
    endSec >= TM_DURATION_SEC
      ? 1
      : 1 - smoothstep(endSec - fadeOutSec * 0.5, endSec + fadeOutSec * 0.5, sec);
  return Math.max(0, Math.min(1, fin * fout));
}

function getBackdropMood(sec: number): TMBackdropMood {
  const [c1, c2, c3, c4, c5] = TM_CHAPTERS;
  if (sec < c1.endSec) return 'cosmic_navy';
  if (sec < c2.endSec) return 'tide_cyan';
  if (sec < TM_CUE_TIMES.c18_solid1.startSec) return 'eclipse_twilight';
  if (sec < c3.endSec) return 'magma_red';
  if (sec < c4.endSec) return 'chaos_crimson';
  if (sec < c5.endSec) return 'ring_aurora';
  if (sec >= TM_CUE_TIMES.c37_axis.startSec - 0.5) return 'serene_gold';
  return 'cosmic_navy';
}

export const ThreeMoonsCanvas: React.FC<ThreeMoonsCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<TMImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender('Preloading NASA Blue Marble, Moon, Io, Europa, and Eclipse photos')
  );

  useEffect(() => {
    let cancelled = false;
    const map: TMImageMap = {};

    const loadAll = async () => {
      await Promise.all(
        TM_ASSET_PATHS.map(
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

    ctx.clearRect(0, 0, TM_WIDTH, TM_HEIGHT);
    const mood = getBackdropMood(sec);

    // Wash out Milky Way stars visibly during bright-nights beat (c14..c16)
    const brightDim =
      smoothstep(TM_CUE_TIMES.c14_night1.startSec, TM_CUE_TIMES.c15_night2.startSec + 1.0, sec) *
      (1 - smoothstep(TM_CUE_TIMES.c17_eclipse.startSec - 0.3, TM_CUE_TIMES.c17_eclipse.startSec + 0.5, sec));
    const starDimFactor = lerp(1.0, 0.14, brightDim);

    drawDeepSpaceBackdrop(ctx, sec, mood, starDimFactor);

    const [ch1, ch2, ch3, ch4, ch5, ch6] = TM_CHAPTERS;
    drawAct1ThreeMoonsHook(ctx, sec, actEnvelope(sec, ch1.startSec, ch1.endSec), images);
    drawAct2CubicTidesAndSyzygy(ctx, sec, actEnvelope(sec, ch2.startSec, ch2.endSec), images);
    drawAct3BrightNightsAndSolidTides(ctx, sec, actEnvelope(sec, ch3.startSec, ch3.endSec), images);
    drawAct4ThreeBodyChaos(ctx, sec, actEnvelope(sec, ch4.startSec, ch4.endSec), images);
    drawAct5RocheLimitAndRing(ctx, sec, actEnvelope(sec, ch5.startSec, ch5.endSec), images);
    drawAct6MinimoonsAndOurMoon(ctx, sec, actEnvelope(sec, ch6.startSec, ch6.endSec), images);
  }, [loaded, images, sec]);

  return (
    <canvas
      ref={canvasRef}
      width={TM_WIDTH}
      height={TM_HEIGHT}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
