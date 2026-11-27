import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawHistoryBackdrop,
  SAImageMap,
  smoothstep,
} from './canvasHelpers';
import { SA_HEIGHT, SA_WIDTH } from './constants';
import {
  drawAct1HookAndTitle,
  drawAct2SpringAutumn,
  drawAct3GreatSplit,
} from './scenes/act1To3';
import {
  drawAct4Reforms,
  drawAct5Diplomacy,
  drawAct6ChangpingAndQin,
  drawAct7SchoolsAndClosing,
} from './scenes/act4To7';

export interface SpringAutumnCanvasProps {
  sec: number;
}

const SA_ASSET_PATHS: { key: keyof SAImageMap; file: string }[] = [
  { key: 'daKeDing', file: 'sa_assets/da_ke_ding.jpg' },
  { key: 'bianzhong', file: 'sa_assets/bianzhong.jpg' },
  { key: 'goujianSword', file: 'sa_assets/goujian_sword.jpg' },
  { key: 'terracottaArmy', file: 'sa_assets/terracotta_army.jpg' },
  { key: 'artOfWarSlips', file: 'sa_assets/art_of_war_slips.jpg' },
  { key: 'warringSlips', file: 'sa_assets/warring_slips.jpg' },
];

function actEnvelope(
  sec: number,
  startSec: number,
  endSec: number,
  fadeInSec = 0.65,
  fadeOutSec = 0.65
): number {
  const fin =
    startSec <= 0
      ? 1
      : smoothstep(startSec - fadeInSec * 0.5, startSec + fadeInSec * 0.5, sec);
  const fout =
    endSec >= 300
      ? 1
      : 1 - smoothstep(endSec - fadeOutSec * 0.5, endSec + fadeOutSec * 0.5, sec);
  return Math.max(0, Math.min(1, fin * fout));
}

export const SpringAutumnCanvas: React.FC<SpringAutumnCanvasProps> = ({
  sec,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<SAImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender('Preloading Spring & Autumn museum relic photographs')
  );

  useEffect(() => {
    let cancelled = false;
    const map: SAImageMap = {};

    const loadAll = async () => {
      await Promise.all(
        SA_ASSET_PATHS.map(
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

    ctx.clearRect(0, 0, SA_WIDTH, SA_HEIGHT);
    drawHistoryBackdrop(ctx, sec);

    drawAct1HookAndTitle(ctx, sec, actEnvelope(sec, 0, 22.0, 0.35, 0.7), images);
    drawAct2SpringAutumn(ctx, sec, actEnvelope(sec, 22.0, 64.0, 0.7, 0.7), images);
    drawAct3GreatSplit(ctx, sec, actEnvelope(sec, 64.0, 106.0, 0.7, 0.7), images);
    drawAct4Reforms(ctx, sec, actEnvelope(sec, 106.0, 156.0, 0.7, 0.7), images);
    drawAct5Diplomacy(ctx, sec, actEnvelope(sec, 156.0, 208.0, 0.7, 0.7), images);
    drawAct6ChangpingAndQin(ctx, sec, actEnvelope(sec, 208.0, 252.0, 0.7, 0.7), images);
    drawAct7SchoolsAndClosing(ctx, sec, actEnvelope(sec, 252.0, 300.0, 0.7, 0.01), images);
  }, [sec, loaded, images]);

  return (
    <canvas
      ref={canvasRef}
      width={SA_WIDTH}
      height={SA_HEIGHT}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
