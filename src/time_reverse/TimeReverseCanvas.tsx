import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

import {
  getActWindow,
  TR_HEIGHT,
  TR_MEDIA_ASSETS,
  TR_WIDTH,
  type TimeReverseImageBank,
} from './constants';
import {
  clamp01,
  DOUYIN_SAFE_ZONE,
  drawChromaticImpact,
  drawCloudPartRing,
  drawCurtainSplitOverlay,
  drawEditorialSubtitleVeil,
  drawInkWashWipe,
  easeInOutCubic,
  noise2D,
} from './motionEngine';
import { renderAct1, renderAct2 } from './scenes/act1To2';
import { renderAct3, renderAct4, renderAct5 } from './scenes/act3To5';
import { getTimeReverseStageAt } from './stageTheme';

/**
 * 《假如时间真的可以倒流》v10.1 抖音全面屏安全区物理推演主画布
 * - 一次性 delayRender 加载 6 张科学史/天文高清图 + 四式零黑缝双层转场
 */
export const TimeReverseCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [assetsReadyCount, setAssetsReadyCount] = useState(0);
  const [renderHandle] = useState(() => delayRender('Loading Time Reverse v10.1 science assets'));
  const imagesRef = useRef<TimeReverseImageBank>({
    atomicClock: null,
    boltzmannTomb: null,
    watchMovement: null,
    sdoSun: null,
    hubbleDeepField: null,
    boltzmannPortrait: null,
  });

  useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(TR_MEDIA_ASSETS) as [keyof TimeReverseImageBank, string][];
    Promise.all(
      entries.map(
        ([key, srcPath]) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => {
              imagesRef.current[key] = img;
              resolve();
            };
            img.onerror = () => {
              imagesRef.current[key] = null;
              resolve();
            };
            img.src = staticFile(srcPath);
          }),
      ),
    ).then(() => {
      if (!cancelled) {
        setAssetsReadyCount((c) => c + 1);
      }
      continueRender(renderHandle);
    });

    return () => {
      cancelled = true;
    };
  }, [renderHandle]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const a1 = getActWindow(1);
    const a2 = getActWindow(2);
    const a3 = getActWindow(3);
    const a4 = getActWindow(4);

    const cut12 = a1.endSec;
    const cut23 = a2.endSec;
    const cut34 = a3.endSec;
    const cut45 = a4.endSec;

    const inkHalf = 0.4;
    const curtainHalf = 0.36;
    const irisHalf = 0.38;
    const whipHalf = 0.32;

    ctx.clearRect(0, 0, TR_WIDTH, TR_HEIGHT);
    ctx.globalAlpha = 1;

    if (Math.abs(sec - cut12) <= inkHalf) {
      const t = clamp01((sec - (cut12 - inkHalf)) / (inkHalf * 2));
      const pad = Math.round(TR_WIDTH * 0.24);
      const frontX = TR_WIDTH + pad - easeInOutCubic(t) * (TR_WIDTH + pad * 2);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let i = 0; i <= 32; i += 1) {
        const y = (i / 32) * TR_HEIGHT;
        const x = frontX + (noise2D('tr_ink', i * 0.26, sec * 1.9) - 0.5) * 95;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(0, TR_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct1(ctx, TR_WIDTH, TR_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(TR_WIDTH, 0);
      for (let i = 0; i <= 32; i += 1) {
        const y = (i / 32) * TR_HEIGHT;
        const x = frontX + (noise2D('tr_ink', i * 0.26, sec * 1.9) - 0.5) * 95;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(TR_WIDTH, TR_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct2(ctx, TR_WIDTH, TR_HEIGHT, sec);
      ctx.restore();

      drawInkWashWipe(ctx, sec, cut12, '#0F172A', '#38BDF8', TR_WIDTH, TR_HEIGHT);
    } else if (Math.abs(sec - cut23) <= curtainHalf) {
      const t = easeInOutCubic(clamp01((sec - (cut23 - curtainHalf)) / (curtainHalf * 2)));
      const split = t * (TR_WIDTH * 0.55);

      renderAct3(ctx, TR_WIDTH, TR_HEIGHT, sec, imagesRef.current);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, TR_WIDTH / 2 - split), TR_HEIGHT);
      ctx.clip();
      ctx.translate(-split * 0.65, 0);
      ctx.globalAlpha = 1 - t * 0.35;
      renderAct2(ctx, TR_WIDTH, TR_HEIGHT, sec);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.min(TR_WIDTH, TR_WIDTH / 2 + split), 0, Math.max(0, TR_WIDTH / 2 - split), TR_HEIGHT);
      ctx.clip();
      ctx.translate(split * 0.65, 0);
      ctx.globalAlpha = 1 - t * 0.35;
      renderAct2(ctx, TR_WIDTH, TR_HEIGHT, sec);
      ctx.restore();

      drawCurtainSplitOverlay(
        ctx,
        sec,
        cut23,
        'rgba(245, 158, 11, 0.55)',
        'rgba(56, 189, 248, 0.55)',
        TR_WIDTH,
        TR_HEIGHT,
      );
    } else if (Math.abs(sec - cut34) <= irisHalf) {
      const t = easeInOutCubic(clamp01((sec - (cut34 - irisHalf)) / (irisHalf * 2)));
      const maxR = Math.hypot(TR_WIDTH, TR_HEIGHT);
      const cx = DOUYIN_SAFE_ZONE.cx;
      const cy = 800;

      renderAct3(ctx, TR_WIDTH, TR_HEIGHT, sec, imagesRef.current);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, t * maxR, 0, Math.PI * 2);
      ctx.clip();
      renderAct4(ctx, TR_WIDTH, TR_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawCloudPartRing(ctx, sec, cut34, cx, cy, '#38BDF8', TR_WIDTH, TR_HEIGHT);
    } else if (Math.abs(sec - cut45) <= whipHalf) {
      const t = easeInOutCubic(clamp01((sec - (cut45 - whipHalf)) / (whipHalf * 2)));
      const shiftX = -t * TR_WIDTH;

      ctx.save();
      ctx.translate(shiftX, 0);
      ctx.beginPath();
      ctx.rect(0, 0, TR_WIDTH, TR_HEIGHT);
      ctx.clip();
      renderAct4(ctx, TR_WIDTH, TR_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.translate(shiftX + TR_WIDTH, 0);
      ctx.beginPath();
      ctx.rect(0, 0, TR_WIDTH, TR_HEIGHT);
      ctx.clip();
      renderAct5(ctx, TR_WIDTH, TR_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      const impact = 1 - Math.abs(sec - cut45) / whipHalf;
      drawChromaticImpact(ctx, impact * 0.7, TR_WIDTH, TR_HEIGHT);
    } else if (sec < cut12) {
      renderAct1(ctx, TR_WIDTH, TR_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut23) {
      renderAct2(ctx, TR_WIDTH, TR_HEIGHT, sec);
    } else if (sec < cut34) {
      renderAct3(ctx, TR_WIDTH, TR_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut45) {
      renderAct4(ctx, TR_WIDTH, TR_HEIGHT, sec, imagesRef.current);
    } else {
      renderAct5(ctx, TR_WIDTH, TR_HEIGHT, sec, imagesRef.current);
    }

    const stage = getTimeReverseStageAt(sec);
    drawEditorialSubtitleVeil(ctx, TR_WIDTH, TR_HEIGHT, stage.isLight, 0.72);
  }, [assetsReadyCount, sec]);

  return (
    <canvas
      ref={canvasRef}
      width={TR_WIDTH}
      height={TR_HEIGHT}
      style={{
        position: 'absolute',
        inset: 0,
        width: TR_WIDTH,
        height: TR_HEIGHT,
        display: 'block',
      }}
    />
  );
};
