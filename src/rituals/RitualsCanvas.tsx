import React, { useEffect, useRef } from 'react';
import { drawRitualBackdrop, smoothstep } from './canvasHelpers';
import { RITUAL_HEIGHT, RITUAL_WIDTH } from './constants';
import {
  drawAct1HookAndTitle,
  drawAct2SunAndGravity,
} from './scenes/act1To2';
import {
  drawAct3UncertaintyAndOchre,
  drawAct4RitesOfPassage,
} from './scenes/act3To4';
import {
  drawAct5HeartSynchrony,
  drawAct6CostlySignaling,
  drawAct7ModernReunionAndCredits,
} from './scenes/act5To7';

interface RitualsCanvasProps {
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

export const RitualsCanvas: React.FC<RitualsCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, RITUAL_WIDTH, RITUAL_HEIGHT);
    drawRitualBackdrop(ctx, sec);

    drawAct1HookAndTitle(ctx, sec, actEnvelope(sec, 0, 22.0, 0.4, 0.7));
    drawAct2SunAndGravity(ctx, sec, actEnvelope(sec, 22.0, 56.0, 0.7, 0.7));
    drawAct3UncertaintyAndOchre(ctx, sec, actEnvelope(sec, 56.0, 90.0, 0.7, 0.7));
    drawAct4RitesOfPassage(ctx, sec, actEnvelope(sec, 90.0, 122.0, 0.7, 0.7));
    drawAct5HeartSynchrony(ctx, sec, actEnvelope(sec, 122.0, 160.0, 0.7, 0.7));
    drawAct6CostlySignaling(ctx, sec, actEnvelope(sec, 160.0, 204.0, 0.7, 0.7));
    drawAct7ModernReunionAndCredits(
      ctx,
      sec,
      actEnvelope(sec, 204.0, 240.0, 0.7, 0.01)
    );
  }, [sec]);

  return (
    <canvas
      ref={canvasRef}
      width={RITUAL_WIDTH}
      height={RITUAL_HEIGHT}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
      }}
    />
  );
};
