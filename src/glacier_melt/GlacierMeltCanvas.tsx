import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

import { drawGlacierBackdrop } from './canvasHelpers';
import { getActWindow, GLACIER_MEDIA_ASSETS, GM_HEIGHT, GM_WIDTH } from './constants';
import {
  clamp01,
  drawChromaticImpact,
  drawFilmFinishOverlay,
  drawLiquidWaveWipe,
  drawShockwaveRippleWipe,
  drawWarpSpeedTransition,
  easeInOutCubic,
  lerp,
  noise2D,
  smoothstep,
} from './motionEngine';
import { GLACIER_PALETTE } from './palette';
import { renderAct1, renderAct2, type GlacierImageBank } from './scenes/act1To2';
import { renderAct3, renderAct4, renderAct5 } from './scenes/act3To5';

/**
 * 《假如地球上所有的冰川一夜融化》全画幅剧场主画布
 * - delayRender / continueRender 锁定 5 张实拍与冰架图像加载完成
 * - 4 组幕间转场全部双层无缝合成，绝不产生黑帧或叠字碰撞
 */
export const GlacierMeltCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [assetsReadyCount, setAssetsReadyCount] = useState(0);
  const [renderHandle] = useState(() => delayRender('Loading Glacier Melt photographic assets'));
  const imagesRef = useRef<GlacierImageBank>({
    antarctica: null,
    greenland: null,
    himalaya: null,
    coastalCity: null,
    calving: null,
  });

  useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(GLACIER_MEDIA_ASSETS) as [keyof GlacierImageBank, string][];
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

    const wipeDur = 1.05;
    const whipHalf = 0.36;
    const shockHalf = 0.45;
    const warpHalf = 0.48;

    ctx.clearRect(0, 0, GM_WIDTH, GM_HEIGHT);
    ctx.globalAlpha = 1;

    // 1. Act 1 -> Act 2：液体波浪海侵扫屏（wave_wipe）
    if (Math.abs(sec - cut12) <= wipeDur * 0.55) {
      const t = clamp01((sec - (cut12 - wipeDur * 0.5)) / wipeDur);
      const pad = Math.round(GM_WIDTH * 0.24);
      const frontX = GM_WIDTH + pad - t * (GM_WIDTH + pad * 2);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let i = 0; i <= 36; i += 1) {
        const y = (i / 36) * GM_HEIGHT;
        const x = frontX + (noise2D('wave_3', i * 0.22, sec * 2.2) - 0.5) * 90;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(0, GM_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct1(ctx, GM_WIDTH, GM_HEIGHT, sec);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(GM_WIDTH, 0);
      for (let i = 0; i <= 36; i += 1) {
        const y = (i / 36) * GM_HEIGHT;
        const x = frontX + (noise2D('wave_3', i * 0.22, sec * 2.2) - 0.5) * 90;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(GM_WIDTH, GM_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct2(ctx, GM_WIDTH, GM_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawLiquidWaveWipe(
        ctx,
        sec,
        cut12,
        'left',
        '#072B47',
        GLACIER_PALETTE.submergeBlue,
        '#E0F2FE',
        GM_WIDTH,
        GM_HEIGHT,
      );
    } else if (Math.abs(sec - cut23) <= whipHalf) {
      // 2. Act 2 -> Act 3：无缝水平甩镜（whip_left）
      const t = easeInOutCubic(clamp01((sec - (cut23 - whipHalf)) / (whipHalf * 2)));
      const shiftX = -t * GM_WIDTH;

      ctx.save();
      ctx.translate(shiftX, 0);
      renderAct2(ctx, GM_WIDTH, GM_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.translate(shiftX + GM_WIDTH, 0);
      renderAct3(ctx, GM_WIDTH, GM_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      const impact = 1 - Math.abs(sec - cut23) / whipHalf;
      drawChromaticImpact(ctx, impact * 0.9, GM_WIDTH, GM_HEIGHT);
    } else if (Math.abs(sec - cut34) <= shockHalf) {
      // 3. Act 3 -> Act 4：圆环震荡扩屏揭示南极真实地质（shock_ripple）
      const t = easeInOutCubic(clamp01((sec - (cut34 - shockHalf)) / (shockHalf * 2)));
      const maxR = Math.hypot(GM_WIDTH, GM_HEIGHT);
      const cx = 505;
      const cy = 960;

      renderAct3(ctx, GM_WIDTH, GM_HEIGHT, sec, imagesRef.current);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, t * maxR, 0, Math.PI * 2);
      ctx.clip();
      renderAct4(ctx, GM_WIDTH, GM_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawShockwaveRippleWipe(ctx, sec, cut34, cx, cy, GLACIER_PALETTE.iceCyan, GM_WIDTH, GM_HEIGHT);
    } else if (Math.abs(sec - cut45) <= warpHalf) {
      // 4. Act 4 -> Act 5：星际光速跃迁接力至现实失冰警报（warp_zoom，错峰交叉防叠字）
      const t = clamp01((sec - (cut45 - warpHalf)) / (warpHalf * 2));
      drawGlacierBackdrop(ctx, GM_WIDTH, GM_HEIGHT, sec, 0.55);

      const alphaOld = 1 - smoothstep(0.08, 0.48, t);
      if (alphaOld > 0.01) {
        const scaleOld = lerp(1.0, 1.24, t);
        ctx.save();
        ctx.globalAlpha = alphaOld;
        ctx.translate(GM_WIDTH / 2, GM_HEIGHT / 2);
        ctx.scale(scaleOld, scaleOld);
        ctx.translate(-GM_WIDTH / 2, -GM_HEIGHT / 2);
        renderAct4(ctx, GM_WIDTH, GM_HEIGHT, sec, imagesRef.current);
        ctx.restore();
      }

      const alphaNew = smoothstep(0.52, 0.92, t);
      if (alphaNew > 0.01) {
        const scaleNew = lerp(0.88, 1.0, easeInOutCubic(t));
        ctx.save();
        ctx.globalAlpha = alphaNew;
        ctx.translate(GM_WIDTH / 2, GM_HEIGHT / 2);
        ctx.scale(scaleNew, scaleNew);
        ctx.translate(-GM_WIDTH / 2, -GM_HEIGHT / 2);
        renderAct5(ctx, GM_WIDTH, GM_HEIGHT, sec, imagesRef.current);
        ctx.restore();
      }

      drawWarpSpeedTransition(ctx, sec, cut45, 505, 820, GLACIER_PALETTE.iceCyan, GM_WIDTH, GM_HEIGHT);
    } else if (sec < cut12) {
      renderAct1(ctx, GM_WIDTH, GM_HEIGHT, sec);
    } else if (sec < cut23) {
      renderAct2(ctx, GM_WIDTH, GM_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut34) {
      renderAct3(ctx, GM_WIDTH, GM_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut45) {
      renderAct4(ctx, GM_WIDTH, GM_HEIGHT, sec, imagesRef.current);
    } else {
      renderAct5(ctx, GM_WIDTH, GM_HEIGHT, sec, imagesRef.current);
    }

    drawFilmFinishOverlay(ctx, sec, GM_WIDTH, GM_HEIGHT);
  }, [sec, assetsReadyCount]);

  return (
    <canvas
      ref={canvasRef}
      width={GM_WIDTH}
      height={GM_HEIGHT}
      style={{
        width: GM_WIDTH,
        height: GM_HEIGHT,
        display: 'block',
      }}
    />
  );
};
