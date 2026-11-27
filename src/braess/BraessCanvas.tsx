import React, { useEffect, useRef } from 'react';
import { drawBraessBackdrop, smoothstep } from './canvasHelpers';
import { BRAESS_HEIGHT, BRAESS_WIDTH } from './constants';
import {
  drawAct1HookAndTitle,
  drawAct2OldRoads,
  drawAct3ShortcutCollapse,
} from './scenes/act1To3';
import {
  drawAct4WhyNoRetreat,
  drawAct5RealWorldProof,
  drawAct6EverydayLife,
  drawAct7NightAndCredits,
} from './scenes/act4To7';

interface BraessCanvasProps {
  sec: number;
}

function actEnvelope(
  sec: number,
  start: number,
  end: number,
  fadeIn = 0.65,
  fadeOut = 0.65
): number {
  if (sec < start - fadeIn || sec > end + fadeOut) return 0;
  const aIn =
    start === 0
      ? 1
      : smoothstep(start - fadeIn * 0.4, start + fadeIn * 0.6, sec);
  const aOut = 1 - smoothstep(end - fadeOut * 0.5, end + fadeOut * 0.4, sec);
  return Math.max(0, Math.min(aIn, aOut));
}

export const BraessCanvas: React.FC<BraessCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, BRAESS_WIDTH, BRAESS_HEIGHT);
    drawBraessBackdrop(ctx, sec);

    drawAct1HookAndTitle(ctx, sec, actEnvelope(sec, 0, 21.0, 0.35, 0.7));
    drawAct2OldRoads(ctx, sec, actEnvelope(sec, 21.0, 56.0, 0.7, 0.7));
    drawAct3ShortcutCollapse(ctx, sec, actEnvelope(sec, 56.0, 98.0, 0.7, 0.7));
    drawAct4WhyNoRetreat(ctx, sec, actEnvelope(sec, 98.0, 132.0, 0.7, 0.7));
    drawAct5RealWorldProof(ctx, sec, actEnvelope(sec, 132.0, 168.0, 0.7, 0.7));
    drawAct6EverydayLife(ctx, sec, actEnvelope(sec, 168.0, 202.0, 0.7, 0.7));
    drawAct7NightAndCredits(ctx, sec, actEnvelope(sec, 202.0, 225.0, 0.7, 0.01));
  }, [sec]);

  return (
    <canvas
      ref={canvasRef}
      width={BRAESS_WIDTH}
      height={BRAESS_HEIGHT}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
      }}
    />
  );
};
