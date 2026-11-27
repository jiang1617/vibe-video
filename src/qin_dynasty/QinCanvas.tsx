import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawQinLacquerBackdrop,
  QNImageMap,
  smoothstep,
} from './canvasHelpers';
import {
  QNBackdropMood,
  QN_CHAPTERS,
  QN_CUE_TIMES,
  QN_DURATION_SEC,
  QN_HEIGHT,
  QN_TITLE_CARD_WINDOW,
  QN_WIDTH,
} from './constants';
import {
  drawAct1ShaqiuBifurcation,
  drawAct2InfrastructureDividend,
  drawAct3BureaucracyAndValve,
} from './scenes/act1To3';
import {
  drawAct4SilkRoadAndQinName,
  drawAct5SelfHanificationParadox,
  drawAct6QinNeverDiedOutro,
} from './scenes/act4To6';

export interface QinCanvasProps {
  sec: number;
}

const QN_ASSET_PATHS: { key: keyof QNImageMap; file: string }[] = [
  { key: 'terracotta', file: 'sa_assets/terracotta_army.jpg' },
  { key: 'chariot', file: 'qin_assets/qin_chariot.jpg' },
  { key: 'banliang', file: 'qin_assets/qin_banliang.jpg' },
  { key: 'weight', file: 'qin_assets/qin_weight.jpg' },
  { key: 'shuihudi', file: 'qin_assets/shuihudi_slips.jpg' },
  { key: 'liye', file: 'qin_assets/liye_slips.jpg' },
  { key: 'greatWall', file: 'qin_assets/great_wall.jpg' },
];

function actEnvelope(
  sec: number,
  startSec: number,
  endSec: number,
  fadeInSec = 0.45,
  fadeOutSec = 0.45
): number {
  const fin =
    startSec <= 0
      ? 1
      : smoothstep(startSec - fadeInSec * 0.5, startSec + fadeInSec * 0.5, sec);
  const fout =
    endSec >= QN_DURATION_SEC
      ? 1
      : 1 - smoothstep(endSec - fadeOutSec * 0.5, endSec + fadeOutSec * 0.5, sec);
  return Math.max(0, Math.min(1, fin * fout));
}

function getBackdropMood(sec: number): QNBackdropMood {
  const [c1, c2, c3, c4, c5] = QN_CHAPTERS;
  if (sec < QN_TITLE_CARD_WINDOW.startSec) return 'crimson_fork';
  if (sec < c1.endSec) return 'obsidian_gold';
  if (sec < c2.endSec) return 'market_amber';
  if (sec < c3.endSec) return 'jade_balance';
  if (sec < c4.endSec) return 'silk_horizon';
  if (sec < c5.endSec) return 'crimson_fork';
  return 'imperial_legacy';
}

export const QinCanvas: React.FC<QinCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<QNImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender('Preloading Qin Dynasty museum photography & artifacts')
  );

  useEffect(() => {
    let cancelled = false;
    const map: QNImageMap = {};

    const loadAll = async () => {
      await Promise.all(
        QN_ASSET_PATHS.map(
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

    ctx.clearRect(0, 0, QN_WIDTH, QN_HEIGHT);
    const mood = getBackdropMood(sec);
    const inTitle =
      sec >= QN_TITLE_CARD_WINDOW.startSec - 0.3 &&
      sec <= QN_TITLE_CARD_WINDOW.endSec + 0.3;
    const silAlpha = inTitle ? 0.10 : sec >= QN_CUE_TIMES.c38_outro1.startSec ? 0.04 : 0.03;

    drawQinLacquerBackdrop(ctx, sec, mood, images.terracotta, silAlpha);

    const [ch1, ch2, ch3, ch4, ch5, ch6] = QN_CHAPTERS;
    drawAct1ShaqiuBifurcation(ctx, sec, actEnvelope(sec, ch1.startSec, ch1.endSec), images);
    drawAct2InfrastructureDividend(ctx, sec, actEnvelope(sec, ch2.startSec, ch2.endSec), images);
    drawAct3BureaucracyAndValve(ctx, sec, actEnvelope(sec, ch3.startSec, ch3.endSec), images);
    drawAct4SilkRoadAndQinName(ctx, sec, actEnvelope(sec, ch4.startSec, ch4.endSec), images);
    drawAct5SelfHanificationParadox(ctx, sec, actEnvelope(sec, ch5.startSec, ch5.endSec));
    drawAct6QinNeverDiedOutro(ctx, sec, actEnvelope(sec, ch6.startSec, ch6.endSec), images);
  }, [loaded, images, sec]);

  return (
    <canvas
      ref={canvasRef}
      width={QN_WIDTH}
      height={QN_HEIGHT}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
