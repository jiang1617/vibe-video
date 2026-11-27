import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawFloatingPill,
  drawImperialSealSlam,
  drawMuseumRelicPlate,
  drawQinLacquerBackdrop,
  QNImageMap,
} from './canvasHelpers';
import { QN_COLORS } from './palette';

export interface QinCoverProps {
  variant?: '16x9' | '3x4';
}

export const QinCover: React.FC<QinCoverProps> = ({ variant = '16x9' }) => {
  const is16x9 = variant === '16x9';
  const width = is16x9 ? 1920 : 1080;
  const height = is16x9 ? 1080 : 1440;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [images, setImages] = useState<QNImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender(`Preloading Qin Cover (${variant}) assets`)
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

    const map: QNImageMap = {};
    const list: { key: keyof QNImageMap; file: string }[] = [
      { key: 'terracotta', file: 'sa_assets/terracotta_army.jpg' },
      { key: 'chariot', file: 'qin_assets/qin_chariot.jpg' },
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
      drawQinLacquerBackdrop(
        ctx,
        8.0,
        'imperial_legacy',
        images.terracotta,
        0.14
      );
    } else {
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.6,
        50,
        width * 0.5,
        height * 0.5,
        height * 0.85
      );
      bg.addColorStop(0, '#201812');
      bg.addColorStop(0.55, '#0D0B12');
      bg.addColorStop(1, QN_COLORS.bgDeep);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
    }

    const px = is16x9 ? 1365 : width * 0.5;
    const py = is16x9 ? 505 : 855;

    // Warm obsidian-gold museum spotlight halo behind Bronze Chariot relic
    const aura = ctx.createRadialGradient(px, py, 60, px, py, 440);
    aura.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
    aura.addColorStop(0.55, 'rgba(225, 29, 72, 0.14)');
    aura.addColorStop(1, 'rgba(7, 6, 11, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);

    drawMuseumRelicPlate(ctx, {
      img: images.chariot,
      cx: px,
      cy: py,
      maxW: is16x9 ? 700 : 760,
      maxH: is16x9 ? 470 : 480,
      caption: '秦始皇陵二号铜车马 · 大秦巅峰工艺实拍',
      progress: 1,
      sec: 6.0,
      spotlightPhase: 0.45,
      borderAccent: 'rgba(252, 211, 77, 0.72)',
    });

    // Vermilion Imperial Seal anchored cleanly near upper-right corner of relic frame
    drawImperialSealSlam(
      ctx,
      px + (is16x9 ? 285 : 300),
      py - 195,
      '大秦',
      '延祚',
      2.5,
      0.5,
      -0.11,
      118
    );

    drawFloatingPill(
      ctx,
      px,
      py + 315,
      '如果扶苏即位 · 中国至今可能自称「秦人」?!',
      '#FFFFFF',
      '#9F1239',
      QN_COLORS.imperialGold,
      25
    );

    if (is16x9) {
      drawFloatingPill(
        ctx,
        490,
        150,
        'VIBE知识大赏 · 考古实证历史沙盘',
        '#0F172A',
        QN_COLORS.imperialGold,
        '#FFFFFF',
        25
      );

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '900 90px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 24;
      ctx.fillText('假如秦朝没有', 135, 325);

      ctx.font = '900 98px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      ctx.fillStyle = QN_COLORS.imperialGold;
      ctx.fillText('二世而亡', 135, 472);
      const w1 = ctx.measureText('二世而亡').width;
      ctx.fillStyle = QN_COLORS.sealCrimson;
      ctx.fillText('会怎样?!', 148 + w1, 472);
      ctx.shadowBlur = 0;

      const pts = [
        '丝路提前 · 蒙恬守阴山提前百年通西域',
        '简牍密码 · 睡虎地与里耶揭示帝国机器',
        '反直觉论 · 秦不亡也会「自我汉化」',
      ];
      for (let i = 0; i < pts.length; i++) {
        ctx.font = '700 28px "Noto Sans SC", sans-serif';
        ctx.fillStyle =
          i === 1
            ? QN_COLORS.jadeCyan
            : i === 2
              ? QN_COLORS.sealCrimson
              : QN_COLORS.imperialGold;
        ctx.fillText(pts[i], 140, 628 + i * 56);
      }

      drawFloatingPill(
        ctx,
        width * 0.5,
        960,
        '秦陵铜车马 × 睡虎地秦律 × 里耶档案 × 过秦论竹简 × China词源真相',
        QN_COLORS.imperialGold,
        'rgba(7, 6, 11, 0.94)',
        QN_COLORS.imperialGold,
        24
      );
    } else {
      drawFloatingPill(
        ctx,
        width * 0.5,
        118,
        'VIBE知识大赏 · 考古实证历史推演',
        '#0F172A',
        QN_COLORS.imperialGold,
        '#FFFFFF',
        25
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.88)';
      ctx.shadowBlur = 24;
      ctx.font = '900 92px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('假如秦朝没有', width * 0.5, 268);

      ctx.font = '900 94px "Noto Serif SC", "Songti SC", "PingFang SC", serif';
      const p1 = '二世而亡 ';
      const p2 = '会怎样?!';
      const w1 = ctx.measureText(p1).width;
      const w2 = ctx.measureText(p2).width;
      const sx = width * 0.5 - (w1 + w2) * 0.5;
      ctx.textAlign = 'left';
      ctx.fillStyle = QN_COLORS.imperialGold;
      ctx.fillText(p1, sx, 405);
      ctx.fillStyle = QN_COLORS.sealCrimson;
      ctx.fillText(p2, sx + w1, 405);
      ctx.shadowBlur = 0;

      drawFloatingPill(
        ctx,
        width * 0.5,
        1320,
        '扶苏即位 × 丝路提前百年 × 自我汉化宿命',
        QN_COLORS.imperialGold,
        'rgba(7, 6, 11, 0.94)',
        QN_COLORS.imperialGold,
        25
      );
    }
  }, [loaded, images, is16x9, width, height]);

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: QN_COLORS.bgDeep,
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
