import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawGlowingPill,
  drawOverscannedBackdrop,
  drawSatelliteShowcaseFrame,
  drawVerticalStrikeStamp,
  TPImageMap,
} from './canvasHelpers';
import { TP_COLORS } from './palette';

export interface TibetCoverProps {
  variant?: '16x9' | '3x4';
}

export const TibetCover: React.FC<TibetCoverProps> = ({ variant = '16x9' }) => {
  const is16x9 = variant === '16x9';
  const width = is16x9 ? 1920 : 1080;
  const height = is16x9 ? 1080 : 1440;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [images, setImages] = useState<TPImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender(`Preloading Tibet Cover (${variant}) assets`)
  );

  useEffect(() => {
    let cancelled = false;
    let resolvedHandle = false;
    const finish = () => {
      if (!resolvedHandle) {
        resolvedHandle = true;
        continueRender(handle);
      }
    };

    const map: TPImageMap = {};
    const list: { key: keyof TPImageMap; file: string }[] = [
      { key: 'himalayasIss', file: 'tibet_assets/himalayas_iss.jpg' },
      { key: 'tibetModis', file: 'tibet_assets/tibet_modis.jpg' },
    ];

    Promise.all(
      list.map(
        ({ key, file }) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              map[key] = img;
              resolve();
            };
            img.onerror = () => resolve();
            img.src = staticFile(file);
          })
      )
    ).then(async () => {
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore
        }
      }
      if (!cancelled) {
        setImages(map);
        setLoaded(true);
      }
      finish();
    });

    return () => {
      cancelled = true;
      finish();
    };
  }, [handle]);

  useEffect(() => {
    if (!loaded) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    if (is16x9) {
      drawOverscannedBackdrop(ctx, 8.0, 'desert_amber', images.tibetModis, 0.14);
    } else {
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.58,
        50,
        width * 0.5,
        height * 0.5,
        height * 0.85
      );
      bg.addColorStop(0, '#22140E');
      bg.addColorStop(0.55, '#09101F');
      bg.addColorStop(1, TP_COLORS.bgDeep);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
    }

    const px = is16x9 ? 1365 : width * 0.5;
    const py = is16x9 ? 500 : 855;

    // Dramatic warm amber/crimson thermal pump halo behind Himalayas photo
    const aura = ctx.createRadialGradient(px, py, 60, px, py, 440);
    aura.addColorStop(0, 'rgba(251, 146, 60, 0.30)');
    aura.addColorStop(0.55, 'rgba(244, 63, 94, 0.16)');
    aura.addColorStop(1, 'rgba(4, 7, 17, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);

    drawSatelliteShowcaseFrame(ctx, {
      img: images.himalayasIss,
      cx: px,
      cy: py,
      maxW: is16x9 ? 700 : 760,
      maxH: is16x9 ? 470 : 480,
      caption: 'NASA 空间站俯拍喜马拉雅雪墙 · 4,500 米归零模拟',
      elapsedSec: 2.0,
      sec: 6.0,
      spotlightPhase: 0.46,
      borderAccent: 'rgba(251, 146, 60, 0.72)',
    });

    drawVerticalStrikeStamp(
      ctx,
      px + (is16x9 ? 285 : 300),
      py - 190,
      '水塔',
      '熄火',
      2.5,
      0.5,
      -0.11,
      118
    );

    drawGlowingPill(
      ctx,
      px,
      py + 315,
      '如果没了 4500 米高原 · 烟雨江南直接变撒哈拉?!',
      '#FFFFFF',
      '#9F1239',
      TP_COLORS.imperialAmber,
      24,
      2.0
    );

    if (is16x9) {
      drawGlowingPill(
        ctx,
        490,
        150,
        'VIBE知识大赏 · 地球物理沙盘推演',
        '#0F172A',
        TP_COLORS.imperialAmber,
        '#FFFFFF',
        25,
        2.0
      );

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '900 90px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 24;
      ctx.fillText('假如青藏高原', 135, 325);

      ctx.font = '900 96px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      ctx.fillStyle = TP_COLORS.imperialAmber;
      ctx.fillText('变成平原', 135, 472);
      const w1 = ctx.measureText('变成平原').width;
      ctx.fillStyle = TP_COLORS.desertRed;
      ctx.fillText('会怎样?!', 148 + w1, 472);
      ctx.shadowBlur = 0;

      const pts = [
        '江南旱漠化 · 北纬 30 度副高锁死长江水乡',
        '印度遭寒潮 · 失去八千米屏障直面西伯利亚风',
        '二十亿危局 · 亚洲水塔冰川与大河同时归零',
      ];
      for (let i = 0; i < pts.length; i++) {
        ctx.font = '700 28px "Noto Sans SC", sans-serif';
        ctx.fillStyle =
          i === 1
            ? TP_COLORS.arcticBlue
            : i === 2
              ? TP_COLORS.desertRed
              : TP_COLORS.imperialAmber;
        ctx.fillText(pts[i], 140, 628 + i * 56);
      }

      drawGlowingPill(
        ctx,
        width * 0.5,
        960,
        'NASA卫片 × 北纬30度对比 × 东亚热泵 × 寒潮直扑印度 × 亚洲水塔',
        TP_COLORS.imperialAmber,
        'rgba(4, 7, 17, 0.94)',
        TP_COLORS.imperialAmber,
        24,
        2.0
      );
    } else {
      drawGlowingPill(
        ctx,
        width * 0.5,
        118,
        'VIBE知识大赏 · 地球物理沙盘推演',
        '#0F172A',
        TP_COLORS.imperialAmber,
        '#FFFFFF',
        25,
        2.0
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 24;
      ctx.font = '900 92px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('假如青藏高原', width * 0.5, 268);

      ctx.font = '900 94px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      const p1 = '变成平原 ';
      const p2 = '会怎样?!';
      const w1 = ctx.measureText(p1).width;
      const w2 = ctx.measureText(p2).width;
      const sx = width * 0.5 - (w1 + w2) * 0.5;
      ctx.textAlign = 'left';
      ctx.fillStyle = TP_COLORS.imperialAmber;
      ctx.fillText(p1, sx, 405);
      ctx.fillStyle = TP_COLORS.desertRed;
      ctx.fillText(p2, sx + w1, 405);
      ctx.shadowBlur = 0;

      drawGlowingPill(
        ctx,
        width * 0.5,
        1320,
        '江南变沙漠 × 印度遭寒潮 × 亚洲水塔熄火',
        TP_COLORS.imperialAmber,
        'rgba(4, 7, 17, 0.94)',
        TP_COLORS.imperialAmber,
        25,
        2.0
      );
    }
  }, [loaded, images, is16x9, width, height]);

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: TP_COLORS.bgDeep,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width, height, display: 'block' }}
      />
    </div>
  );
};
