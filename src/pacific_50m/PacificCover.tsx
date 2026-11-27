import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawArchiveFrame,
  drawGlowingPill,
  drawOverscannedBackdrop,
  drawVerticalStrikeStamp,
  PFImageMap,
} from './canvasHelpers';
import { PF_COLORS } from './palette';

export interface PacificCoverProps {
  variant?: '16x9' | '3x4';
}

export const PacificCover: React.FC<PacificCoverProps> = ({
  variant = '16x9',
}) => {
  const is16x9 = variant === '16x9';
  const width = is16x9 ? 1920 : 1080;
  const height = is16x9 ? 1080 : 1440;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [images, setImages] = useState<PFImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender(`Preloading Pacific 50m Cover (${variant}) assets`)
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

    const map: PFImageMap = {};
    const list: { key: keyof PFImageMap; file: string }[] = [
      { key: 'demChina50m', file: 'pacific_50m_dem/dem_china_50m.jpg' },
      { key: 'shanghaiIss', file: 'pacific_50m_assets/shanghai_iss.jpg' },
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
      drawOverscannedBackdrop(ctx, 6.0, 'coastal_cyan', images.shanghaiIss, 0.14);
    } else {
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.56,
        50,
        width * 0.5,
        height * 0.5,
        height * 0.85
      );
      bg.addColorStop(0, '#092338');
      bg.addColorStop(0.55, '#041224');
      bg.addColorStop(1, PF_COLORS.bgDeep);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
    }

    const px = is16x9 ? 1375 : width * 0.5;
    const py = is16x9 ? 475 : 835;

    const aura = ctx.createRadialGradient(px, py, 60, px, py, 440);
    aura.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
    aura.addColorStop(0.55, 'rgba(244, 63, 94, 0.16)');
    aura.addColorStop(1, 'rgba(3, 9, 22, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);

    drawArchiveFrame(ctx, {
      img: images.demChina50m,
      cx: px,
      cy: py,
      maxW: is16x9 ? 640 : 690,
      maxH: is16x9 ? 500 : 510,
      caption: '实测 AWS Terrarium DEM · 中国东部与太平洋沿岸 +50m 淹没轮廓',
      elapsedSec: 2.0,
      sec: 6.0,
      spotlightPhase: 0.45,
      borderAccent: 'rgba(56, 189, 248, 0.82)',
    });

    drawVerticalStrikeStamp(
      ctx,
      px + (is16x9 ? 235 : 245),
      py - 185,
      '50米',
      '淹没',
      2.5,
      0.5,
      -0.11,
      116,
      PF_COLORS.dangerRed
    );

    drawGlowingPill(
      ctx,
      px,
      py + 312,
      '江苏大部沉海 · 泰山孤岛 · 湄公河与东京湾告急!',
      '#FFFFFF',
      '#9F1239',
      PF_COLORS.oceanCyan,
      23,
      2.0
    );

    if (is16x9) {
      drawGlowingPill(
        ctx,
        475,
        150,
        'VIBE知识大赏 · 实测 DEM 水文推演',
        '#0F172A',
        PF_COLORS.oceanCyan,
        '#FFFFFF',
        25,
        2.0
      );

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '900 84px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 24;
      ctx.fillText('假如太平洋海平面', 120, 325);

      ctx.font = '900 94px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      ctx.fillStyle = PF_COLORS.oceanCyan;
      ctx.fillText('上升 50 米', 120, 472);
      const w1 = ctx.measureText('上升 50 米').width;
      ctx.fillStyle = PF_COLORS.dangerRed;
      ctx.fillText('会怎样?!', 132 + w1, 472);
      ctx.shadowBlur = 0;

      const pts = [
        '东亚危机 · 上海 4m / 江苏 24m / 东京关东与广州湾入海',
        '东南亚与西岸 · 湄公河 0.8m 粮仓归零 · 加州灌出南北内海',
        '全球门户断链 · 70% 核心港口淹没引发数亿人口迁徙',
      ];
      for (let i = 0; i < pts.length; i++) {
        ctx.font = '700 26px "Noto Sans SC", sans-serif';
        ctx.fillStyle =
          i === 1
            ? PF_COLORS.amberGold
            : i === 2
              ? PF_COLORS.alertCoral
              : PF_COLORS.oceanCyan;
        ctx.fillText(pts[i], 124, 626 + i * 56);
      }

      drawGlowingPill(
        ctx,
        width * 0.5,
        960,
        '实测 Terrarium DEM × d3-geo 真3D地球 × 图瓦卢 × 东亚 × 日本 × 东南亚 × 加州',
        PF_COLORS.oceanCyan,
        'rgba(3, 9, 22, 0.94)',
        PF_COLORS.oceanCyan,
        23,
        2.0
      );
    } else {
      drawGlowingPill(
        ctx,
        width * 0.5,
        118,
        'VIBE知识大赏 · 实测 DEM 水文推演',
        '#0F172A',
        PF_COLORS.oceanCyan,
        '#FFFFFF',
        25,
        2.0
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 24;
      ctx.font = '900 90px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('假如太平洋海平面', width * 0.5, 268);

      ctx.font = '900 94px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      const p1 = '上升 50 米';
      const p2 = '会怎样?!';
      const w1 = ctx.measureText(p1).width;
      const w2 = ctx.measureText(p2).width;
      const sx = width * 0.5 - (w1 + w2) * 0.5;
      ctx.textAlign = 'left';
      ctx.fillStyle = PF_COLORS.oceanCyan;
      ctx.fillText(p1, sx, 405);
      ctx.fillStyle = PF_COLORS.dangerRed;
      ctx.fillText(p2, sx + w1 + 8, 405);
      ctx.shadowBlur = 0;

      drawGlowingPill(
        ctx,
        width * 0.5,
        1320,
        '实测高程淹没 × 岛国消失 × 东亚日本 × 湄公河加州',
        PF_COLORS.oceanCyan,
        'rgba(3, 9, 22, 0.94)',
        PF_COLORS.oceanCyan,
        24,
        2.0
      );
    }
  }, [loaded, images, is16x9, width, height]);

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: PF_COLORS.bgDeep,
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
