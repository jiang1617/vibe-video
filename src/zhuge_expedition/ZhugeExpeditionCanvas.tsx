import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

import {
  getActWindow,
  ZG_HEIGHT,
  ZG_WIDTH,
  ZHUGE_MEDIA_ASSETS,
  type ZhugeImageBank,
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
import { ZHUGE_PALETTE } from './palette';
import { renderAct1, renderAct2 } from './scenes/act1To2';
import { renderAct3, renderAct4, renderAct5 } from './scenes/act3To5';
import { getZhugeStageAt } from './stageTheme';

/**
 * 《假如诸葛亮北伐成功》v9.0 全手绘+古画+兵棋主画布
 * - 16 套独立历史叙事装置 + 竹简原典动态卷轴 + d3-geo 秦陇关中沙盘 + 双轨平行历史轴
 * - 四式零黑缝双层转场：ink_wash_wipe / curtain_split / cloud_part_iris / whip_pan_seamless
 * - 严格与 ZhugeExpeditionHUD 共用 getZhugeStageAt(sec) 单一事实源
 */
export const ZhugeExpeditionCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [assetsReadyCount, setAssetsReadyCount] = useState(0);
  const [renderHandle] = useState(() => delayRender('Loading Zhuge v9 historical assets'));
  const imagesRef = useRef<ZhugeImageBank>({
    zhugePortrait: null,
    simaYiPortrait: null,
    chushibiaoStele: null,
    mingWoodblock: null,
    wuhouShrine: null,
    qinlingPass: null,
  });

  useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(ZHUGE_MEDIA_ASSETS) as [keyof ZhugeImageBank, string][];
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

    ctx.clearRect(0, 0, ZG_WIDTH, ZG_HEIGHT);
    ctx.globalAlpha = 1;

    // 1. Act 1 -> Act 2：水墨烽火横卷切入建兴六年出祁山沙盘
    if (Math.abs(sec - cut12) <= inkHalf) {
      const t = clamp01((sec - (cut12 - inkHalf)) / (inkHalf * 2));
      const pad = Math.round(ZG_WIDTH * 0.24);
      const frontX = ZG_WIDTH + pad - easeInOutCubic(t) * (ZG_WIDTH + pad * 2);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let i = 0; i <= 32; i += 1) {
        const y = (i / 32) * ZG_HEIGHT;
        const x = frontX + (noise2D('zg_ink', i * 0.26, sec * 1.9) - 0.5) * 95;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(0, ZG_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct1(ctx, ZG_WIDTH, ZG_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ZG_WIDTH, 0);
      for (let i = 0; i <= 32; i += 1) {
        const y = (i / 32) * ZG_HEIGHT;
        const x = frontX + (noise2D('zg_ink', i * 0.26, sec * 1.9) - 0.5) * 95;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(ZG_WIDTH, ZG_HEIGHT);
      ctx.closePath();
      ctx.clip();
      renderAct2(ctx, ZG_WIDTH, ZG_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawInkWashWipe(ctx, sec, cut12, '#1A1310', '#E6C378', ZG_WIDTH, ZG_HEIGHT);
    } else if (Math.abs(sec - cut23) <= curtainHalf) {
      // 2. Act 2 -> Act 3：双向兵帐拉开揭示诸葛亮 VS 司马懿裂屏对峙
      const t = easeInOutCubic(clamp01((sec - (cut23 - curtainHalf)) / (curtainHalf * 2)));
      const split = t * (ZG_WIDTH * 0.55);

      renderAct3(ctx, ZG_WIDTH, ZG_HEIGHT, sec, imagesRef.current);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, Math.max(0, ZG_WIDTH / 2 - split), ZG_HEIGHT);
      ctx.clip();
      ctx.translate(-split * 0.65, 0);
      ctx.globalAlpha = 1 - t * 0.35;
      renderAct2(ctx, ZG_WIDTH, ZG_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(Math.min(ZG_WIDTH, ZG_WIDTH / 2 + split), 0, Math.max(0, ZG_WIDTH / 2 - split), ZG_HEIGHT);
      ctx.clip();
      ctx.translate(split * 0.65, 0);
      ctx.globalAlpha = 1 - t * 0.35;
      renderAct2(ctx, ZG_WIDTH, ZG_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      drawCurtainSplitOverlay(ctx, sec, cut23, 'rgba(217, 119, 6, 0.55)', 'rgba(96, 165, 250, 0.55)', ZG_WIDTH, ZG_HEIGHT);
    } else if (Math.abs(sec - cut34) <= irisHalf) {
      // 3. Act 3 -> Act 4：拨云见日扩屏切入 228–316 平行历史分叉时间轴
      const t = easeInOutCubic(clamp01((sec - (cut34 - irisHalf)) / (irisHalf * 2)));
      const maxR = Math.hypot(ZG_WIDTH, ZG_HEIGHT);
      const cx = 515;
      const cy = 830;

      renderAct3(ctx, ZG_WIDTH, ZG_HEIGHT, sec, imagesRef.current);

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, t * maxR, 0, Math.PI * 2);
      ctx.clip();
      renderAct4(ctx, ZG_WIDTH, ZG_HEIGHT, sec);
      ctx.restore();

      drawCloudPartRing(ctx, sec, cut34, cx, cy, ZHUGE_PALETTE.hanGold, ZG_WIDTH, ZG_HEIGHT);
    } else if (Math.abs(sec - cut45) <= whipHalf) {
      // 4. Act 4 -> Act 5：独立裁切水平高速甩镜切入武侯祠破晓青黛终幕
      const t = easeInOutCubic(clamp01((sec - (cut45 - whipHalf)) / (whipHalf * 2)));
      const shiftX = -t * ZG_WIDTH;

      ctx.save();
      ctx.translate(shiftX, 0);
      ctx.beginPath();
      ctx.rect(0, 0, ZG_WIDTH, ZG_HEIGHT);
      ctx.clip();
      renderAct4(ctx, ZG_WIDTH, ZG_HEIGHT, sec);
      ctx.restore();

      ctx.save();
      ctx.translate(shiftX + ZG_WIDTH, 0);
      ctx.beginPath();
      ctx.rect(0, 0, ZG_WIDTH, ZG_HEIGHT);
      ctx.clip();
      renderAct5(ctx, ZG_WIDTH, ZG_HEIGHT, sec, imagesRef.current);
      ctx.restore();

      const impact = 1 - Math.abs(sec - cut45) / whipHalf;
      drawChromaticImpact(ctx, impact * 0.7, ZG_WIDTH, ZG_HEIGHT);
    } else if (sec < cut12) {
      renderAct1(ctx, ZG_WIDTH, ZG_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut23) {
      renderAct2(ctx, ZG_WIDTH, ZG_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut34) {
      renderAct3(ctx, ZG_WIDTH, ZG_HEIGHT, sec, imagesRef.current);
    } else if (sec < cut45) {
      renderAct4(ctx, ZG_WIDTH, ZG_HEIGHT, sec);
    } else {
      renderAct5(ctx, ZG_WIDTH, ZG_HEIGHT, sec, imagesRef.current);
    }

    const stage = getZhugeStageAt(sec);
    drawEditorialSubtitleVeil(ctx, ZG_WIDTH, ZG_HEIGHT, stage.isLight);
  }, [assetsReadyCount, sec]);

  return (
    <canvas
      ref={canvasRef}
      width={ZG_WIDTH}
      height={ZG_HEIGHT}
      style={{
        position: 'absolute',
        inset: 0,
        width: ZG_WIDTH,
        height: ZG_HEIGHT,
        display: 'block',
      }}
    />
  );
};
