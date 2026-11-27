import React, { useEffect, useRef } from 'react';
import { drawBedtimeBackdrop, smoothstep } from './canvasHelpers';
import { BEDTIME_HEIGHT, BEDTIME_WIDTH } from './constants';
import { drawAct1HookAndTitle, drawAct2StolenDay } from './scenes/act1To2';
import { drawAct3BrainFight, drawAct4TimeMagnifier } from './scenes/act3To4';
import {
  drawAct5FakeRestAndLoop,
  drawAct6ThreeFixes,
  drawAct7GoodnightAndCredits,
} from './scenes/act5To7';

interface BedtimeCanvasProps {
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

export const BedtimeCanvas: React.FC<BedtimeCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, BEDTIME_WIDTH, BEDTIME_HEIGHT);
    drawBedtimeBackdrop(ctx, sec);

    drawAct1HookAndTitle(ctx, sec, actEnvelope(sec, 0, 21.0, 0.35, 0.7));
    drawAct2StolenDay(ctx, sec, actEnvelope(sec, 21.0, 54.0, 0.7, 0.7));
    drawAct3BrainFight(ctx, sec, actEnvelope(sec, 54.0, 92.0, 0.7, 0.7));
    drawAct4TimeMagnifier(ctx, sec, actEnvelope(sec, 92.0, 128.0, 0.7, 0.7));
    drawAct5FakeRestAndLoop(
      ctx,
      sec,
      actEnvelope(sec, 128.0, 164.0, 0.7, 0.7)
    );
    drawAct6ThreeFixes(ctx, sec, actEnvelope(sec, 164.0, 202.0, 0.7, 0.7));
    drawAct7GoodnightAndCredits(
      ctx,
      sec,
      actEnvelope(sec, 202.0, 225.0, 0.7, 0.01)
    );
  }, [sec]);

  return (
    <canvas
      ref={canvasRef}
      width={BEDTIME_WIDTH}
      height={BEDTIME_HEIGHT}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
      }}
    />
  );
};
