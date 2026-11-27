import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

import { LB_MEDIA_ASSETS, LIUBANG_COVER_SUBTITLE, LIUBANG_SHOW_LABEL } from './constants';
import { drawChuhanDemMap } from './geoChuhanMap';
import {
  drawClassicalPortraitMedallion,
  drawProjected3DCube,
  drawWaxSealStamp,
  getStageInkPalette,
} from './motionEngine';
import { LIUBANG_PALETTE } from './palette';
import { drawLiubangTactileStage } from './stageTheme';

export interface LiubangNoHanxinCoverProps {
  variant?: '9x16' | '3x4';
}

/**
 * 《假如刘邦没有遇到韩信》v10.0 双比例历史海报封面
 * - 将古舆青绿实测 DEM 山川地形沙盘与双雄古画直接搬上海报，一眼展现史诗质感
 */
export const LiubangNoHanxinCover: React.FC<LiubangNoHanxinCoverProps> = ({ variant = '9x16' }) => {
  const width = 1080;
  const height = variant === '3x4' ? 1440 : 1920;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [readyCount, setReadyCount] = useState(0);
  const [handle] = useState(() => delayRender('Loading Liubang cover portraits & DEM'));

  const assetsRef = useRef<{
    liubang: HTMLImageElement | null;
    hanxin: HTMLImageElement | null;
    demParchment: HTMLImageElement | null;
  }>({
    liubang: null,
    hanxin: null,
    demParchment: null,
  });

  useEffect(() => {
    let mounted = true;
    const targets: [keyof typeof assetsRef.current, string][] = [
      ['liubang', LB_MEDIA_ASSETS.liubangPortrait],
      ['hanxin', LB_MEDIA_ASSETS.hanxinPortrait],
      ['demParchment', LB_MEDIA_ASSETS.demChuhanParchment],
    ];
    Promise.all(
      targets.map(
        ([k, src]) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = () => {
              assetsRef.current[k] = img;
              resolve();
            };
            img.onerror = () => {
              assetsRef.current[k] = null;
              resolve();
            };
            img.src = staticFile(src);
          }),
      ),
    ).then(() => {
      if (mounted) setReadyCount((v) => v + 1);
      continueRender(handle);
    });
    return () => {
      mounted = false;
    };
  }, [handle]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawLiubangTactileStage(ctx, width, height, 2.2, 'guoyu_parchment', { ridgePresence: 0.72 });

    const heroTop = variant === '3x4' ? 530 : 655;
    const heroH = variant === '3x4' ? 580 : 735;

    // 左侧双雄古画：后置韩信缩影 + 前置南薰殿刘邦主像
    drawClassicalPortraitMedallion(ctx, assetsRef.current.hanxin, {
      x: 205,
      y: heroTop + (variant === '3x4' ? 140 : 185),
      w: 270,
      h: heroH - (variant === '3x4' ? 140 : 185),
      progress: 0.82,
      nameTitle: '韩信 · 国士无双',
      eraOrRole: '明人像轴',
      accentColor: '#9A6312',
      isLight: true,
      focusYBias: 0.14,
    });

    drawClassicalPortraitMedallion(ctx, assetsRef.current.liubang, {
      x: 58,
      y: heroTop,
      w: variant === '3x4' ? 295 : 318,
      h: heroH - (variant === '3x4' ? 95 : 115),
      progress: 0.88,
      nameTitle: '刘邦 · 汉高祖',
      eraOrRole: '南薰殿古本',
      accentColor: '#B91C1C',
      isLight: true,
      focusYBias: 0.14,
    });

    // 右上 3D 青铜兵符立体方块
    drawProjected3DCube(ctx, {
      cx: 765,
      cy: heroTop + 105,
      size: 122,
      rotX: 0.36,
      rotY: -0.52,
      wireframeMix: 0.22,
      faceLabels: ['大汉', '206BC', '拜将', '鸿沟', '国士', '独领'],
      baseColor: [216, 190, 138],
      wireColor: '#9A6312',
      groundShadowY: heroTop + 195,
    });

    // 右下实测 DEM 古舆青绿楚汉对峙沙盘
    drawChuhanDemMap(
      ctx,
      {
        demChuhanParchment: assetsRef.current.demParchment,
        demChuhanNight: null,
        demGuanzhongParchment: null,
        demGuanzhongNight: null,
      },
      {
        box: {
          x: 505,
          y: heroTop + 215,
          w: 516,
          h: heroH - 215,
        },
        sec: 2.4,
        isLightStage: true,
        mode: 'cover_overview',
        phaseProgress: 0.96,
        zoom: 1.03,
        titleBadge: '实测地形 · 楚河汉界',
      },
    );

    drawWaxSealStamp(ctx, {
      x: 444,
      y: heroTop + heroH * 0.44,
      label: '无信？',
      dt: 0.8,
      size: 92,
      angleRad: -0.14,
      color: '#B91C1C',
    });
  }, [height, readyCount, variant, width]);

  const topPad = variant === '3x4' ? 80 : 142;
  const ink = getStageInkPalette(true);

  return (
    <div
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#F3EFE6',
        fontFamily: '"Noto Serif SC", "Songti SC", "Noto Sans SC", serif',
      }}
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ position: 'absolute', inset: 0, width, height, display: 'block' }}
      />

      {/* 顶部栏 */}
      <div
        style={{
          position: 'absolute',
          top: topPad,
          left: 56,
          right: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
        }}
      >
        <span
          style={{
            padding: '7px 20px',
            borderRadius: 999,
            border: '2px solid #9A6312',
            backgroundColor: 'rgba(154, 99, 18, 0.12)',
            color: '#9A6312',
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1.5,
          }}
        >
          平行历史推演 · 正史实证
        </span>
        <span style={{ color: ink.textSecondary, fontSize: 26, fontWeight: 700 }}>
          {LIUBANG_SHOW_LABEL}
        </span>
      </div>

      {/* 主标题区 */}
      <div
        style={{
          position: 'absolute',
          top: topPad + 88,
          left: 52,
          right: 52,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: variant === '3x4' ? 78 : 84,
            fontWeight: 900,
            lineHeight: 1.15,
            color: '#172330',
            textShadow: '0 6px 24px rgba(246, 242, 233, 0.96)',
          }}
        >
          假如刘邦没遇到韩信
          <br />
          <span style={{ color: '#B91C1C' }}>大汉四百年还存在吗</span>
        </div>

        <div
          style={{
            marginTop: 18,
            fontSize: 36,
            fontWeight: 900,
            color: '#0F766E',
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          拿得下关中，却写不出全天下！
        </div>

        <div
          style={{
            marginTop: 10,
            fontSize: 26,
            fontWeight: 700,
            color: '#2F445C',
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          {LIUBANG_COVER_SUBTITLE}
        </div>
      </div>

      {/* 底部三连推演悬念牌 */}
      <div
        style={{
          position: 'absolute',
          bottom: variant === '3x4' ? 54 : 134,
          left: 54,
          right: 54,
          display: 'flex',
          justifyContent: 'space-around',
          borderTop: `1.5px solid ${ink.ruleLine}`,
          paddingTop: 22,
          fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: LIUBANG_PALETTE.hanDeepRed }}>出关无碍</div>
          <div style={{ fontSize: 25, fontWeight: 700, color: ink.textSecondary }}>曹参周勃可定三秦</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: '#9A6312' }}>北线归零</div>
          <div style={{ fontSize: 25, fontWeight: 700, color: ink.textSecondary }}>龙且二十万兵仍在</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: LIUBANG_PALETTE.qiEmerald }}>鸿沟永固</div>
          <div style={{ fontSize: 25, fontWeight: 700, color: ink.textSecondary }}>大一统推迟半世纪</div>
        </div>
      </div>
    </div>
  );
};
