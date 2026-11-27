import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

import {
  getActWindow,
  LB_HEIGHT,
  LB_MEDIA_ASSETS,
  LB_WIDTH,
  type LiubangImageBank,
} from './constants';
import {
  clamp01,
  drawChromaticImpact,
  drawCloudPartRing,
  drawCurtainSplitOverlay,
  drawEditorialSubtitleVeil,
  drawInkWashWipe,
  easeInOutCubic,
  noise2D,
} from './motionEngine';
import { LIUBANG_PALETTE } from './palette';
import { renderAct1, renderAct2 } from './scenes/act1To2';
import { renderAct3, renderAct4, renderAct5 } from './scenes/act3To5';
import { getLiubangStageAt } from './stageTheme';

/**
 * 《假如刘邦没有遇到韩信》v10.0 精工古舆地形 × 具象兵棋推演主画布
 * - 一次性预加载 12 张素材（8 古画文物 + 4 实测 DEM 地形底图），四式双层零黑缝无缝转场
 */
export const LiubangNoHanxinCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [assetsReadyCount, setAssetsReadyCount] = useState(0);
  const [renderHandle] = useState(() => delayRender('Loading Liubang v10 portraits & DEM assets'));
  const imagesRef = useRef<LiubangImageBank>({
    liubangPortrait: null,
    hanxinPortrait: null,
    xiangyuPortrait: null,
    hanBattleRelief: null,
    qinlingPass: null,
    xiaoheMeiping: null,
    xiaohePortrait: null,
    zhangliangPortrait: null,
    demChuhanParchment: null,
    demChuhanNight: null,
    demGuanzhongParchment: null,
    demGuanzhongNight: null,
  });

  useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(LB_MEDIA_ASSETS) as [keyof LiubangImageBank, string][];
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

    ctx.clearRect(0, 0, LB_WIDTH, LB_HEIGHT);
    ctx.globalAlpha = 1;

    // 1. Act 1 -> Act 2：水墨古卷横卷过渡切入陈仓故道古舆沙盘
    if (Math.abs(sec - cut12) <= inkHalf) {
      const t = clamp01((sec - (cut12 - inkHalf)) / (inkHalf * 2));
      const pad = Math.round(LB_WIDTH * 0.24);
      const frontX = LB_WIDTH + pad - easeInOutCubic(t) * (LB_WIDTH + pad * 2);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let i = 0; i <= 32; i += 1) {
        const y = (i / 32) * LB_HEIGHT;
        const x = frontX + (noise2D('lb_ink', i * 0.26, sec * 1.9) - 0.5) * 95;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(0, LB_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct1(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(LB_WIDTH, 0);
      for (let i = 0; i <= 32; i += 1) {
        const y = (i / 32) * LB_HEIGHT;
        const x = frontX + (noise2D('lb_ink', i * 0.26, sec * 1.9) - 0.5) * 95;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(LB_WIDTH, LB_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct2(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawInkWashWipe(ctx, sec, cut12, '#1A1310', '#E6C378', LB_WIDTH, LB_HEIGHT);
    } else if (Math.abs(sec - cut23) <= curtainHalf) {
      // 2. Act 2 -> Act 3：双向兵帐拉开揭示北方四省大归零古舆全盘
      const t = easeInOutCubic(clamp01((sec - (cut23 - curtainHalf)) / (curtainHalf * 2)));
      const split = t * (LB_WIDTH * 0.55);

      renderAct3(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, LB_WIDTH / 2 - split), LB_HEIGHT);
      ctx.clip();
      ctx.translate(-split * 0.65, 0);
      ctx.globalAlpha = 1 - t * 0.35;
      renderAct2(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.min(LB_WIDTH, LB_WIDTH / 2 + split), 0, Math.max(0, LB_WIDTH / 2 - split), LB_HEIGHT);
      ctx.clip();
      ctx.translate(split * 0.65, 0);
      ctx.globalAlpha = 1 - t * 0.35;
      renderAct2(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawCurtainSplitOverlay(
        ctx,
        sec,
        cut23,
        'rgba(185, 28, 28, 0.55)',
        'rgba(96, 165, 250, 0.55)',
        LB_WIDTH,
        LB_HEIGHT,
      );
    } else if (Math.abs(sec - cut34) <= irisHalf) {
      // 3. Act 3 -> Act 4：拨云聚焦扩环进入前 203 年鸿沟永固沙盘
      const t = easeInOutCubic(clamp01((sec - (cut34 - irisHalf)) / (irisHalf * 2)));
      const maxR = Math.hypot(LB_WIDTH, LB_HEIGHT);
      const cx = 515;
      const cy = 830;

      renderAct3(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, t * maxR, 0, Math.PI * 2);
      ctx.clip();
      renderAct4(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawCloudPartRing(ctx, sec, cut34, cx, cy, LIUBANG_PALETTE.hanGold, LB_WIDTH, LB_HEIGHT);
    } else if (Math.abs(sec - cut45) <= whipHalf) {
      // 4. Act 4 -> Act 5：独立裁切横甩切入项羽 VS 刘邦裂屏对比
      const t = easeInOutCubic(clamp01((sec - (cut45 - whipHalf)) / (whipHalf * 2)));
      const shiftX = -t * LB_WIDTH;

      ctx.save();
      ctx.translate(shiftX, 0);
      ctx.beginPath();
      ctx.rect(0, 0, LB_WIDTH, LB_HEIGHT);
      ctx.clip();
      renderAct4(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.translate(shiftX + LB_WIDTH, 0);
      ctx.beginPath();
      ctx.rect(0, 0, LB_WIDTH, LB_HEIGHT);
      ctx.clip();
      renderAct5(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      const impact = 1 - Math.abs(sec - cut45) / whipHalf;
      drawChromaticImpact(ctx, impact * 0.7, LB_WIDTH, LB_HEIGHT);
    } else if (sec < cut12) {
      renderAct1(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut23) {
      renderAct2(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut34) {
      renderAct3(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut45) {
      renderAct4(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
    } else {
      renderAct5(ctx, LB_WIDTH, LB_HEIGHT, sec, imagesRef.current);
    }

    const stage = getLiubangStageAt(sec);
    drawEditorialSubtitleVeil(ctx, LB_WIDTH, LB_HEIGHT, stage.isLight);
  }, [assetsReadyCount, sec]);

  return (
    <canvas
      ref={canvasRef}
      width={LB_WIDTH}
      height={LB_HEIGHT}
      style={{
        position: 'absolute',
        inset: 0,
        width: LB_WIDTH,
        height: LB_HEIGHT,
        display: 'block',
      }}
    />
  );
};
