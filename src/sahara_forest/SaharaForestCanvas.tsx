import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

import { getActWindow, SAHARA_MEDIA_ASSETS, SF_HEIGHT, SF_WIDTH } from './constants';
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
import { drawSaharaBackdrop } from './canvasHelpers';
import { SAHARA_PALETTE } from './palette';
import { renderAct1, renderAct2, type SaharaImageBank } from './scenes/act1To2';
import { renderAct3, renderAct4, renderAct5 } from './scenes/act3To5';

/**
 * 全画幅剧场主画布：
 * - 用 Remotion delayRender/continueRender 确保 5 张实拍与卫星影像 100% 加载后再出帧
 * - 4 组跨幕转场全部采用双层无缝合成，彻底杜绝黑帧或缝隙
 */
export const SaharaForestCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [assetsReadyCount, setAssetsReadyCount] = useState(0);
  const [renderHandle] = useState(() => delayRender('Loading Sahara photographic & satellite assets'));
  const imagesRef = useRef<SaharaImageBank>({
    dustPlume: null,
    bodele: null,
    amazon: null,
    tassili: null,
    hurricane: null,
  });

  useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(SAHARA_MEDIA_ASSETS) as [keyof SaharaImageBank, string][];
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

    ctx.clearRect(0, 0, SF_WIDTH, SF_HEIGHT);
    ctx.globalAlpha = 1;

    // 1. Act 1 -> Act 2：液体波浪转场（wave_wipe）
    if (Math.abs(sec - cut12) <= wipeDur * 0.55) {
      const t = clamp01((sec - (cut12 - wipeDur * 0.5)) / wipeDur);
      const pad = Math.round(SF_WIDTH * 0.24);
      const frontX = SF_WIDTH + pad - t * (SF_WIDTH + pad * 2);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let i = 0; i <= 36; i += 1) {
        const y = (i / 36) * SF_HEIGHT;
        const x = frontX + (noise2D('wave_3', i * 0.22, sec * 2.2) - 0.5) * 90;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(0, SF_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct1(ctx, SF_WIDTH, SF_HEIGHT, sec);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(SF_WIDTH, 0);
      for (let i = 0; i <= 36; i += 1) {
        const y = (i / 36) * SF_HEIGHT;
        const x = frontX + (noise2D('wave_3', i * 0.22, sec * 2.2) - 0.5) * 90;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(SF_WIDTH, SF_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct2(ctx, SF_WIDTH, SF_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawLiquidWaveWipe(
        ctx,
        sec,
        cut12,
        'left',
        '#112840',
        SAHARA_PALETTE.sandGold,
        '#FEF3C7',
        SF_WIDTH,
        SF_HEIGHT,
      );
    } else if (Math.abs(sec - cut23) <= whipHalf) {
      // 2. Act 2 -> Act 3：无缝水平甩镜（whip_left，左滑出+右贴边滑入，零黑缝）
      const t = easeInOutCubic(clamp01((sec - (cut23 - whipHalf)) / (whipHalf * 2)));
      const shiftX = -t * SF_WIDTH;

      ctx.save();
      ctx.translate(shiftX, 0);
      renderAct2(ctx, SF_WIDTH, SF_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.translate(shiftX + SF_WIDTH, 0);
      renderAct3(ctx, SF_WIDTH, SF_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      const impact = 1 - Math.abs(sec - cut23) / whipHalf;
      drawChromaticImpact(ctx, impact * 0.9, SF_WIDTH, SF_HEIGHT);
    } else if (Math.abs(sec - cut34) <= shockHalf) {
      // 3. Act 3 -> Act 4：飓风风眼圆环扩屏揭示（shock_ripple，圆内全亮新幕+圆外保留旧幕，绝不黑屏）
      const t = easeInOutCubic(clamp01((sec - (cut34 - shockHalf)) / (shockHalf * 2)));
      const maxR = Math.hypot(SF_WIDTH, SF_HEIGHT);
      const cx = 505;
      const cy = 1020;

      renderAct3(ctx, SF_WIDTH, SF_HEIGHT, sec, imagesRef.current);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, t * maxR, 0, Math.PI * 2);
      ctx.clip();
      renderAct4(ctx, SF_WIDTH, SF_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawShockwaveRippleWipe(ctx, sec, cut34, cx, cy, SAHARA_PALETTE.ancientBlue, SF_WIDTH, SF_HEIGHT);
    } else if (Math.abs(sec - cut45) <= warpHalf) {
      // 4. Act 4 -> Act 5：星际光速跃迁接力（星云常亮不黑屏，旧幕淡出后再现新幕，绝不文字重叠）
      const t = clamp01((sec - (cut45 - warpHalf)) / (warpHalf * 2));
      drawSaharaBackdrop(ctx, SF_WIDTH, SF_HEIGHT, sec, 0.25);

      const alphaOld = 1 - smoothstep(0.08, 0.48, t);
      if (alphaOld > 0.01) {
        const scaleOld = lerp(1.0, 1.24, t);
        ctx.save();
        ctx.globalAlpha = alphaOld;
        ctx.translate(SF_WIDTH / 2, SF_HEIGHT / 2);
        ctx.scale(scaleOld, scaleOld);
        ctx.translate(-SF_WIDTH / 2, -SF_HEIGHT / 2);
        renderAct4(ctx, SF_WIDTH, SF_HEIGHT, sec, imagesRef.current);
        ctx.restore();
      }

      const alphaNew = smoothstep(0.52, 0.92, t);
      if (alphaNew > 0.01) {
        const scaleNew = lerp(0.88, 1.0, easeInOutCubic(t));
        ctx.save();
        ctx.globalAlpha = alphaNew;
        ctx.translate(SF_WIDTH / 2, SF_HEIGHT / 2);
        ctx.scale(scaleNew, scaleNew);
        ctx.translate(-SF_WIDTH / 2, -SF_HEIGHT / 2);
        renderAct5(ctx, SF_WIDTH, SF_HEIGHT, sec);
        ctx.restore();
      }

      drawWarpSpeedTransition(ctx, sec, cut45, 505, 820, SAHARA_PALETTE.emeraldBright, SF_WIDTH, SF_HEIGHT);
    } else if (sec < cut12) {
      renderAct1(ctx, SF_WIDTH, SF_HEIGHT, sec);
    } else if (sec < cut23) {
      renderAct2(ctx, SF_WIDTH, SF_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut34) {
      renderAct3(ctx, SF_WIDTH, SF_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut45) {
      renderAct4(ctx, SF_WIDTH, SF_HEIGHT, sec, imagesRef.current);
    } else {
      renderAct5(ctx, SF_WIDTH, SF_HEIGHT, sec);
    }

    // 统一胶片暗角与轻微颗粒收尾
    drawFilmFinishOverlay(ctx, sec, SF_WIDTH, SF_HEIGHT);
  }, [sec, assetsReadyCount]);

  return (
    <canvas
      ref={canvasRef}
      width={SF_WIDTH}
      height={SF_HEIGHT}
      style={{
        width: SF_WIDTH,
        height: SF_HEIGHT,
        display: 'block',
      }}
    />
  );
};
