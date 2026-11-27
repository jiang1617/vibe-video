import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawKejuBackdrop,
  drawKejuBadge,
  drawMagnifierLoupe,
  drawMuseumPlate,
  drawPalaceCard,
  KejuImageMap,
} from './canvasHelpers';
import { KEJU_COLORS } from './constants';

export interface KejuCoverProps {
  variant?: '16x9' | '3x4';
}

export const KejuCover: React.FC<KejuCoverProps> = ({ variant = '16x9' }) => {
  const is16x9 = variant === '16x9';
  const width = is16x9 ? 1920 : 1080;
  const height = is16x9 ? 1080 : 1440;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [images, setImages] = useState<KejuImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender(`Loading Keju Cover (${variant}) assets`)
  );

  useEffect(() => {
    let cancelled = false;
    const map: KejuImageMap = {};
    const list: { key: keyof KejuImageMap; file: string }[] = [
      { key: 'zhuangyuanScroll', file: 'keju_assets/zhuangyuan_scroll_1598.jpg' },
      { key: 'cheatingGarment', file: 'keju_assets/cheating_garment.jpg' },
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
      drawKejuBackdrop(ctx, 18);

      // Top Brand Pill
      drawKejuBadge(
        ctx,
        width * 0.5,
        66,
        'VIBE 知识大赏 · 中国科举 1300 年全流程硬核科普',
        '#0F172A',
        KEJU_COLORS.imperialGold,
        '#FFFFFF',
        26,
        32,
        11
      );

      // Giant Hook Headlines
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
      ctx.shadowBlur = 24;
      ctx.font = '900 84px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('古代考状元到底有多狠？', width * 0.5, 166);

      ctx.font = '900 90px "Noto Serif SC", "Songti SC", serif';
      ctx.fillStyle = KEJU_COLORS.imperialGold;
      ctx.fillText('9天关1.3㎡号舍 · 千万里挑一！', width * 0.5, 274);
      ctx.restore();

      // Left Card: Ming Zhuangyuan Scroll ("第一甲第一名" 金榜巅峰)
      drawMuseumPlate(ctx, images.zhuangyuanScroll, {
        x: 110,
        y: 356,
        w: 820,
        h: 554,
        caption: '巅峰荣耀：1300 年数千万人挤独木桥，仅约 650 位文状元！',
        tag: '1598 明代状元卷真迹',
        zoom: 1.06,
        borderColor: KEJU_COLORS.imperialGold,
      });

      drawMagnifierLoupe(ctx, images.zhuangyuanScroll, {
        lensX: 735,
        lensY: 530,
        radius: 105,
        srcNormX: 0.81,
        srcNormY: 0.27,
        srcRadiusNorm: 0.13,
        label: '御批「第一甲第一名」',
        borderColor: KEJU_COLORS.imperialGold,
      });

      // Right Card: Qing Hemp Cheating Vest (40,000-word micro-calligraphy + 9-day cell torture)
      drawMuseumPlate(ctx, images.cheatingGarment, {
        x: 990,
        y: 356,
        w: 820,
        h: 554,
        caption: '考场博弈：鼠须笔狂抄 4 万字麻布夹带 vs 锁院糊名朱卷盲审！',
        tag: '清代作弊夹带坎肩真迹',
        zoom: 1.06,
        borderColor: KEJU_COLORS.vermilion,
      });

      drawMagnifierLoupe(ctx, images.cheatingGarment, {
        lensX: 1605,
        lensY: 530,
        radius: 105,
        srcNormX: 0.52,
        srcNormY: 0.48,
        srcRadiusNorm: 0.09,
        label: '一粒米盖 5 个蝇头小楷！',
        borderColor: KEJU_COLORS.vermilion,
      });

      // Bottom Full-Width Hook Strip
      drawKejuBadge(
        ctx,
        width * 0.5,
        988,
        '四级闯关天梯 × 1.3㎡ 号舍剖面 × 宋代糊名誊录 × 八股文解剖 × 戊午科场斩相',
        '#FFFFFF',
        '#0F172A',
        KEJU_COLORS.imperialGold,
        28,
        36,
        14
      );
    } else {
      // 3:4 Vertical Cover (1080 x 1440) for Douyin Profile Grid
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#050814');
      grad.addColorStop(0.5, '#0D142B');
      grad.addColorStop(1, '#070A18');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      drawKejuBadge(
        ctx,
        width * 0.5,
        88,
        'VIBE 知识大赏 · 1300年科举全档案',
        '#0F172A',
        KEJU_COLORS.imperialGold,
        '#FFFFFF',
        28,
        32,
        12
      );

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
      ctx.shadowBlur = 24;

      ctx.font = '900 92px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('古代考状元有多狠？', width * 0.5, 206);

      ctx.font = '900 96px "Noto Serif SC", "Songti SC", serif';
      ctx.fillStyle = KEJU_COLORS.imperialGold;
      ctx.fillText('9天关1.3㎡号舍！', width * 0.5, 326);
      ctx.restore();

      // Upper Visual Plate: 1598 Ming Zhuangyuan Scroll
      drawMuseumPlate(ctx, images.zhuangyuanScroll, {
        x: 70,
        y: 416,
        w: 940,
        h: 410,
        caption: '金榜巅峰：千万童生挤独木桥 → 1300 年仅约 650 位文状元',
        tag: '1598 明代状元卷真迹',
        zoom: 1.06,
        borderColor: KEJU_COLORS.imperialGold,
      });

      drawMagnifierLoupe(ctx, images.zhuangyuanScroll, {
        lensX: 840,
        lensY: 576,
        radius: 88,
        srcNormX: 0.81,
        srcNormY: 0.27,
        srcRadiusNorm: 0.13,
        label: '第一甲第一名',
        borderColor: KEJU_COLORS.imperialGold,
      });

      // Lower Visual Plate: Qing Hemp Cheating Vest
      drawMuseumPlate(ctx, images.cheatingGarment, {
        x: 70,
        y: 854,
        w: 940,
        h: 410,
        caption: '考场暗战：鼠须笔狂抄 4 万字夹带坎肩 vs 糊名红笔誊录朱卷',
        tag: '清代麻布夹带真迹',
        zoom: 1.06,
        borderColor: KEJU_COLORS.vermilion,
      });

      drawMagnifierLoupe(ctx, images.cheatingGarment, {
        lensX: 840,
        lensY: 1014,
        radius: 88,
        srcNormX: 0.52,
        srcNormY: 0.48,
        srcRadiusNorm: 0.09,
        label: '4万字蝇头小楷',
        borderColor: KEJU_COLORS.vermilion,
      });

      // Bottom Footer Pill
      drawKejuBadge(
        ctx,
        width * 0.5,
        1338,
        '四级闯关 × 号舍剖面 × 八股解剖 × 戊午斩相',
        '#FFFFFF',
        '#0F172A',
        KEJU_COLORS.imperialGold,
        32,
        36,
        14
      );
    }
  }, [loaded, images, is16x9, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
};
