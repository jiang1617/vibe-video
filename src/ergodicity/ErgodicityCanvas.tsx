import React, { useEffect, useRef } from 'react';
import { drawBackdrop, smoothstep } from './canvasHelpers';
import { ERGO_HEIGHT, ERGO_WIDTH } from './constants';
import {
  drawAct1CoinHook,
  drawAct2TitleCard,
  drawAct3SoloAndArea,
  drawAct4BernoulliAndLog,
} from './scenes/earlyScenes';
import { drawAct5ParallelWorlds } from './scenes/midScenes';
import {
  drawAct6KellyLab,
  drawAct7RealityAndClosing,
} from './scenes/lateScenes';

interface ErgodicityCanvasProps {
  sec: number;
}

function actEnvelope(
  sec: number,
  start: number,
  end: number,
  fadeIn = 0.6,
  fadeOut = 0.6
): number {
  if (sec < start - fadeIn || sec > end + fadeOut) return 0;
  const aIn = start === 0 ? 1 : smoothstep(start - fadeIn * 0.4, start + fadeIn * 0.6, sec);
  const aOut = 1 - smoothstep(end - fadeOut * 0.5, end + fadeOut * 0.4, sec);
  return Math.max(0, Math.min(aIn, aOut));
}

export const ErgodicityCanvas: React.FC<ErgodicityCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, ERGO_WIDTH, ERGO_HEIGHT);
    drawBackdrop(ctx, sec);

    drawAct1CoinHook(ctx, sec, actEnvelope(sec, 0, 17.5, 0.5, 0.7));
    drawAct2TitleCard(ctx, sec, actEnvelope(sec, 17.5, 24.0, 0.7, 0.7));
    drawAct3SoloAndArea(ctx, sec, actEnvelope(sec, 24.0, 56.0, 0.7, 0.7));
    drawAct4BernoulliAndLog(ctx, sec, actEnvelope(sec, 56.0, 88.0, 0.7, 0.7));
    drawAct5ParallelWorlds(ctx, sec, actEnvelope(sec, 88.0, 136.0, 0.7, 0.7));
    drawAct6KellyLab(ctx, sec, actEnvelope(sec, 136.0, 180.0, 0.7, 0.7));
    drawAct7RealityAndClosing(ctx, sec, actEnvelope(sec, 180.0, 220.0, 0.7, 0.01));
  }, [sec]);

  return (
    <canvas
      ref={canvasRef}
      width={ERGO_WIDTH}
      height={ERGO_HEIGHT}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
      }}
    />
  );
};
