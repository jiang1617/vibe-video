import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

import { getActWindow, QL_HEIGHT, QL_WIDTH, QINLING_MEDIA_ASSETS } from './constants';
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
import { QINLING_PALETTE } from './palette';
import { renderAct1, renderAct2, type QinlingImageBank } from './scenes/act1To2';
import { renderAct3, renderAct4, renderAct5 } from './scenes/act3To5';
import { getQinlingStageAt } from './stageTheme';

/**
 * 《假如没有南北分界线的秦岭》v8.0 高频实景机制主画布
 * - 15 套独立实体物理/模拟装置（平均 ~7s 切换一套全新视觉世界，告别静态地图拖沓）
 * - 四式零黑缝双层转场：ink_wash_wipe / curtain_split / cloud_part_iris / whip_pan_seamless
 * - 与 QinlingVanishHUD 共用 getQinlingStageAt(sec) 保证极性 100% 同步
 */
export const QinlingVanishCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [assetsReadyCount, setAssetsReadyCount] = useState(0);
  const [renderHandle] = useState(() => delayRender('Loading Qinling v8 photographic assets'));
  const imagesRef = useRef<QinlingImageBank>({
    taibai: null,
    chengdu: null,
    hanjiang: null,
    panda: null,
    ibis: null,
  });

  useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(QINLING_MEDIA_ASSETS) as [keyof QinlingImageBank, string][];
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

    const inkHalf = 0.42;
    const curtainHalf = 0.36;
    const irisHalf = 0.38;
    const whipHalf = 0.32;

    ctx.clearRect(0, 0, QL_WIDTH, QL_HEIGHT);
    ctx.globalAlpha = 1;

    // 1. Act 1 -> Act 2：水墨云雾横卷切入深寒钢蓝寒潮剧场
    if (Math.abs(sec - cut12) <= inkHalf) {
      const t = clamp01((sec - (cut12 - inkHalf)) / (inkHalf * 2));
      const pad = Math.round(QL_WIDTH * 0.24);
      const frontX = QL_WIDTH + pad - easeInOutCubic(t) * (QL_WIDTH + pad * 2);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let i = 0; i <= 32; i += 1) {
        const y = (i / 32) * QL_HEIGHT;
        const x = frontX + (noise2D('ink_wipe', i * 0.26, sec * 1.9) - 0.5) * 95;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(0, QL_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct1(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(QL_WIDTH, 0);
      for (let i = 0; i <= 32; i += 1) {
        const y = (i / 32) * QL_HEIGHT;
        const x = frontX + (noise2D('ink_wipe', i * 0.26, sec * 1.9) - 0.5) * 95;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(QL_WIDTH, QL_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct2(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawInkWashWipe(ctx, sec, cut12, '#0E1C2F', '#D8E4EF', QL_WIDTH, QL_HEIGHT);
    } else if (Math.abs(sec - cut23) <= curtainHalf) {
      // 2. Act 2 -> Act 3：双向滑开幕揭示暖阳黄土云朵榨汁机
      const t = easeInOutCubic(clamp01((sec - (cut23 - curtainHalf)) / (curtainHalf * 2)));
      const split = t * (QL_WIDTH * 0.55);

      renderAct3(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, QL_WIDTH / 2 - split), QL_HEIGHT);
      ctx.clip();
      ctx.translate(-split * 0.65, 0);
      ctx.globalAlpha = 1 - t * 0.35;
      renderAct2(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.min(QL_WIDTH, QL_WIDTH / 2 + split), 0, Math.max(0, QL_WIDTH / 2 - split), QL_HEIGHT);
      ctx.clip();
      ctx.translate(split * 0.65, 0);
      ctx.globalAlpha = 1 - t * 0.35;
      renderAct2(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawCurtainSplitOverlay(ctx, sec, cut23, 'rgba(56, 189, 248, 0.55)', 'rgba(217, 119, 6, 0.55)', QL_WIDTH, QL_HEIGHT);
    } else if (Math.abs(sec - cut34) <= irisHalf) {
      // 3. Act 3 -> Act 4：拨云见日圆环扩屏切入宣纸博物手卷
      const t = easeInOutCubic(clamp01((sec - (cut34 - irisHalf)) / (irisHalf * 2)));
      const maxR = Math.hypot(QL_WIDTH, QL_HEIGHT);
      const cx = 515;
      const cy = 860;

      renderAct3(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, t * maxR, 0, Math.PI * 2);
      ctx.clip();
      renderAct4(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawCloudPartRing(ctx, sec, cut34, cx, cy, QINLING_PALETTE.goldHighlight, QL_WIDTH, QL_HEIGHT);
    } else if (Math.abs(sec - cut45) <= whipHalf) {
      // 4. Act 4 -> Act 5：独立裁切水平高速甩镜进入破晓青黛终幕
      const t = easeInOutCubic(clamp01((sec - (cut45 - whipHalf)) / (whipHalf * 2)));
      const shiftX = -t * QL_WIDTH;

      ctx.save();
      ctx.translate(shiftX, 0);
      ctx.beginPath();
      ctx.rect(0, 0, QL_WIDTH, QL_HEIGHT);
      ctx.clip();
      renderAct4(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.translate(shiftX + QL_WIDTH, 0);
      ctx.beginPath();
      ctx.rect(0, 0, QL_WIDTH, QL_HEIGHT);
      ctx.clip();
      renderAct5(ctx, QL_WIDTH, QL_HEIGHT, sec);
      ctx.restore();

      const impact = 1 - Math.abs(sec - cut45) / whipHalf;
      drawChromaticImpact(ctx, impact * 0.72, QL_WIDTH, QL_HEIGHT);
    } else if (sec < cut12) {
      renderAct1(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut23) {
      renderAct2(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut34) {
      renderAct3(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut45) {
      renderAct4(ctx, QL_WIDTH, QL_HEIGHT, sec, imagesRef.current);
    } else {
      renderAct5(ctx, QL_WIDTH, QL_HEIGHT, sec);
    }

    // 底部柔雾护眼字幕衬带（与 HUD 100% 同源极性）
    const { isLight } = getQinlingStageAt(sec);
    drawEditorialSubtitleVeil(ctx, QL_WIDTH, QL_HEIGHT, isLight);
  }, [sec, assetsReadyCount]);

  return (
    <canvas
      ref={canvasRef}
      width={QL_WIDTH}
      height={QL_HEIGHT}
      style={{
        width: QL_WIDTH,
        height: QL_HEIGHT,
        display: 'block',
      }}
    />
  );
};
