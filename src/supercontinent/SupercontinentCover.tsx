import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawCosmicStage,
  drawFloatingPill,
  drawMorphingContinentsGlobe,
  drawShockwaveRing,
  drawVelocityArrow,
  SCImageMap,
} from './canvasHelpers';
import { SC_COLORS } from './palette';

export interface SupercontinentCoverProps {
  variant?: '16x9' | '3x4';
}

export const SupercontinentCover: React.FC<SupercontinentCoverProps> = ({
  variant = '16x9',
}) => {
  const is16x9 = variant === '16x9';
  const width = is16x9 ? 1920 : 1080;
  const height = is16x9 ? 1080 : 1440;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [images, setImages] = useState<SCImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender(`Preloading Supercontinent Cover (${variant}) assets`)
  );

  useEffect(() => {
    let cancelled = false;
    const map: SCImageMap = {};
    const list: { key: keyof SCImageMap; file: string }[] = [
      { key: 'driftContour', file: 'supercontinent_assets/continental_drift_200m.jpg' },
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
        continueRender(handle);
      }
    });

    return () => {
      cancelled = true;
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
      drawCosmicStage(ctx, 18.0, 'tectonic_amber', images.driftContour, 0.08);
    } else {
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.58,
        80,
        width * 0.5,
        height * 0.5,
        height * 0.85
      );
      bg.addColorStop(0, '#1D1119');
      bg.addColorStop(0.55, '#090F22');
      bg.addColorStop(1, SC_COLORS.bgDeep);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
    }

    const gx = is16x9 ? 1370 : width * 0.5;
    const gy = is16x9 ? 530 : 845;
    const gr = is16x9 ? 285 : 270;

    // Crimson/Amber collision aura
    const aura = ctx.createRadialGradient(gx, gy, gr * 0.4, gx, gy, gr * 1.65);
    aura.addColorStop(0, 'rgba(244, 63, 94, 0.28)');
    aura.addColorStop(0.55, 'rgba(245, 158, 11, 0.14)');
    aura.addColorStop(1, 'rgba(4, 7, 18, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);

    drawShockwaveRing(ctx, gx, gy, 0.25, gr * 1.5, SC_COLORS.infernoRed, 0.85);
    drawShockwaveRing(ctx, gx, gy, 0.14, gr * 1.28, SC_COLORS.sunGold, 0.85);

    drawMorphingContinentsGlobe(ctx, {
      cx: gx,
      cy: gy,
      radius: gr,
      mergeProg: 0.94,
      sec: 12.0,
      showForceVectors: false,
      sutureGlow: 1.0,
      infernoHeat: 0.9,
      habitableShrink: 0.8,
      hideLabels: false,
    });

    // Collision force arrows outside globe perimeter pointing inward
    drawVelocityArrow(ctx, gx - gr * 1.32, gy - 65, gx - gr * 0.95, gy - 32, 1, SC_COLORS.sunGold, 5, false);
    drawVelocityArrow(ctx, gx + gr * 1.32, gy - 50, gx + gr * 0.95, gy - 20, 1, SC_COLORS.infernoRed, 5, false);

    drawFloatingPill(
      ctx,
      gx,
      gy + gr + (is16x9 ? 46 : 44),
      '内陆 50°C 炼狱 · 仅剩 8%~16% 宜居',
      '#FFFFFF',
      '#BE123C',
      SC_COLORS.sunGold,
      is16x9 ? 25 : 26
    );

    if (is16x9) {
      drawFloatingPill(
        ctx,
        490,
        150,
        'VIBE知识大赏 · 配音/音效/字幕硬核科普',
        '#0F172A',
        SC_COLORS.sunGold,
        '#FFFFFF',
        25
      );

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '900 94px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 24;
      ctx.fillText('如果大陆连成一块', 135, 330);

      ctx.font = '900 102px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = SC_COLORS.sunGold;
      ctx.fillText('世界会变成', 135, 478);
      const w1 = ctx.measureText('世界会变成').width;
      ctx.fillStyle = SC_COLORS.infernoRed;
      ctx.fillText('啥样?!', 146 + w1, 478);
      ctx.shadowBlur = 0;

      const pts = [
        '碰撞缝合 · 顶起超 10,000 米超级山脉',
        '热力锁死 · 仅剩 8%~16% 沿海勉强宜居',
        '百年剧变 · 高铁通纽约与八成海运崩塌',
      ];
      for (let i = 0; i < pts.length; i++) {
        ctx.font = '700 28px "Noto Sans SC", "PingFang SC", sans-serif';
        ctx.fillStyle = i === 1 ? SC_COLORS.infernoRed : i === 2 ? SC_COLORS.oceanCyan : SC_COLORS.textMain;
        ctx.fillText(pts[i], 140, 632 + i * 56);
      }

      drawFloatingPill(
        ctx,
        width * 0.5,
        960,
        'Nature Geoscience 2023 × 泛大洋超级飓风 × +2.5 亿年终极盘古',
        SC_COLORS.sunGold,
        'rgba(8, 13, 30, 0.94)',
        SC_COLORS.sunGold,
        24
      );
    } else {
      drawFloatingPill(
        ctx,
        width * 0.5,
        118,
        'VIBE知识大赏 · 有声硬核地理推演',
        '#0F172A',
        SC_COLORS.sunGold,
        '#FFFFFF',
        25
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 24;
      ctx.font = '900 94px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('如果大陆连成一块', width * 0.5, 272);

      ctx.font = '900 100px "Noto Sans SC", "PingFang SC", sans-serif';
      const p1 = '世界会变成 ';
      const p2 = '啥样?!';
      const w1 = ctx.measureText(p1).width;
      const w2 = ctx.measureText(p2).width;
      const sx = width * 0.5 - (w1 + w2) * 0.5;
      ctx.textAlign = 'left';
      ctx.fillStyle = SC_COLORS.sunGold;
      ctx.fillText(p1, sx, 412);
      ctx.fillStyle = SC_COLORS.infernoRed;
      ctx.fillText(p2, sx + w1, 412);
      ctx.shadowBlur = 0;

      drawFloatingPill(
        ctx,
        width * 0.5,
        1320,
        '万米超山 × 50°C炼狱 × 高铁通欧美与海运崩塌',
        SC_COLORS.sunGold,
        'rgba(8, 13, 30, 0.94)',
        SC_COLORS.sunGold,
        25
      );
    }
  }, [loaded, images, is16x9, width, height]);

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: SC_COLORS.bgDeep,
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
