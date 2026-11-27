import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawArchiveFrame,
  drawGlowingPill,
  drawOverscannedBackdrop,
  drawVerticalStrikeStamp,
  QOImageMap,
} from './canvasHelpers';
import { QO_COLORS } from './palette';

export interface QingOpenCoverProps {
  variant?: '16x9' | '3x4';
}

export const QingOpenCover: React.FC<QingOpenCoverProps> = ({
  variant = '16x9',
}) => {
  const is16x9 = variant === '16x9';
  const width = is16x9 ? 1920 : 1080;
  const height = is16x9 ? 1080 : 1440;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [images, setImages] = useState<QOImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender(`Preloading Qing Open Cover (${variant}) assets`)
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

    const map: QOImageMap = {};
    const list: { key: keyof QOImageMap; file: string }[] = [
      { key: 'cantonFactories', file: 'qing_open_assets/canton_factories.jpg' },
      { key: 'macartney1793', file: 'qing_open_assets/macartney_1793.jpg' },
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
      drawOverscannedBackdrop(ctx, 6.0, 'gold_gdp', images.macartney1793, 0.13);
    } else {
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.56,
        50,
        width * 0.5,
        height * 0.5,
        height * 0.85
      );
      bg.addColorStop(0, '#23180B');
      bg.addColorStop(0.55, '#091022');
      bg.addColorStop(1, QO_COLORS.bgDeep);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
    }

    const px = is16x9 ? 1365 : width * 0.5;
    const py = is16x9 ? 490 : 845;

    const aura = ctx.createRadialGradient(px, py, 60, px, py, 440);
    aura.addColorStop(0, 'rgba(245, 185, 66, 0.30)');
    aura.addColorStop(0.55, 'rgba(244, 63, 94, 0.16)');
    aura.addColorStop(1, 'rgba(5, 8, 20, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);

    drawArchiveFrame(ctx, {
      img: images.cantonFactories,
      cx: px,
      cy: py,
      maxW: is16x9 ? 730 : 810,
      maxH: is16x9 ? 450 : 460,
      caption: '广州十三行历史油画（Public Domain）· 五口提前四十年开放模拟',
      elapsedSec: 2.0,
      sec: 6.0,
      spotlightPhase: 0.45,
      borderAccent: 'rgba(245, 185, 66, 0.78)',
    });

    drawVerticalStrikeStamp(
      ctx,
      px + (is16x9 ? 310 : 335),
      py - 165,
      '海禁',
      '解除',
      2.5,
      0.5,
      -0.11,
      116,
      QO_COLORS.cinnabarRed
    );

    drawGlowingPill(
      ctx,
      px,
      py + 288,
      '假如 1793 年顺势通商 · 大清真的能躲过 1840 挨打吗?!',
      '#FFFFFF',
      '#9F1239',
      QO_COLORS.brightGold,
      23,
      2.0
    );

    if (is16x9) {
      drawGlowingPill(
        ctx,
        475,
        150,
        'VIBE知识大赏 · 历史反事实推演',
        '#0F172A',
        QO_COLORS.brightGold,
        '#FFFFFF',
        25,
        2.0
      );

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '900 88px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 24;
      ctx.fillText('假如清朝后期', 130, 325);

      ctx.font = '900 92px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      ctx.fillStyle = QO_COLORS.brightGold;
      ctx.fillText('没有闭关锁国', 130, 470);
      const w1 = ctx.measureText('没有闭关锁国').width;
      ctx.fillStyle = QO_COLORS.cinnabarRed;
      ctx.fillText('?!', 142 + w1, 470);
      ctx.shadowBlur = 0;

      const pts = [
        '1820 占全球 GDP 32.9% · 世界最大顺差帝国却零工业',
        '1793 提前买机床造蒸汽舰 · 1840 复仇女神号降维还会发生吗',
        '高水平均衡陷阱揭秘 · 为什么开国门也不一定能改命?!',
      ];
      for (let i = 0; i < pts.length; i++) {
        ctx.font = '700 26px "Noto Sans SC", sans-serif';
        ctx.fillStyle =
          i === 1
            ? QO_COLORS.porcelainCyan
            : i === 2
              ? QO_COLORS.cinnabarRed
              : QO_COLORS.brightGold;
        ctx.fillText(pts[i], 134, 624 + i * 56);
      }

      drawGlowingPill(
        ctx,
        width * 0.5,
        960,
        '十三行油画 × 32.9% GDP × 铁甲舰对比 × 高水平均衡陷阱 × 制度双轨分叉',
        QO_COLORS.brightGold,
        'rgba(5, 8, 20, 0.94)',
        QO_COLORS.brightGold,
        24,
        2.0
      );
    } else {
      drawGlowingPill(
        ctx,
        width * 0.5,
        118,
        'VIBE知识大赏 · 历史反事实推演',
        '#0F172A',
        QO_COLORS.brightGold,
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
      ctx.fillText('假如清朝后期', width * 0.5, 272);

      ctx.font = '900 94px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      const p1 = '没有闭关锁国';
      const p2 = '?!';
      const w1 = ctx.measureText(p1).width;
      const w2 = ctx.measureText(p2).width;
      const sx = width * 0.5 - (w1 + w2) * 0.5;
      ctx.textAlign = 'left';
      ctx.fillStyle = QO_COLORS.brightGold;
      ctx.fillText(p1, sx, 412);
      ctx.fillStyle = QO_COLORS.cinnabarRed;
      ctx.fillText(p2, sx + w1 + 4, 412);
      ctx.shadowBlur = 0;

      drawGlowingPill(
        ctx,
        width * 0.5,
        1318,
        '提前四十年开埠 × 高水平均衡陷阱 × 器物还是制度',
        QO_COLORS.brightGold,
        'rgba(5, 8, 20, 0.94)',
        QO_COLORS.brightGold,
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
        backgroundColor: QO_COLORS.bgDeep,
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
