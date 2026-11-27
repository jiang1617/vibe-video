import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

import { TR_COVER_SUBTITLE, TR_MEDIA_ASSETS, TR_SHOW_LABEL } from './constants';
import {
  DOUYIN_SAFE_ZONE,
  drawClassicalPortraitMedallion,
  drawEditorialPhotoPlate,
  drawWaxSealStamp,
  getStageInkPalette,
} from './motionEngine';
import { TIME_REVERSE_PALETTE } from './palette';
import { drawTimeReverseStage } from './stageTheme';
import { drawPrecisionBrassPocketWatch } from './timeTheaters';

export interface TimeReverseCoverProps {
  variant?: '9x16' | '3x4';
}

/**
 * 《假如时间真的可以倒流》v10.1 抖音全面屏防裁切双比例海报封面
 * - 全部有效文本与双主视觉盒严格居中收拢于 x ∈ [114, 966]（宽 852px），左右留白 114px 彻底防裁剪
 */
export const TimeReverseCover: React.FC<TimeReverseCoverProps> = ({ variant = '9x16' }) => {
  const width = 1080;
  const height = variant === '3x4' ? 1440 : 1920;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [readyCount, setReadyCount] = useState(0);
  const [handle] = useState(() => delayRender('Loading Time Reverse cover assets'));

  const assetsRef = useRef<{
    tomb: HTMLImageElement | null;
    watch: HTMLImageElement | null;
  }>({ tomb: null, watch: null });

  useEffect(() => {
    let mounted = true;
    const targets: [keyof typeof assetsRef.current, string][] = [
      ['tomb', TR_MEDIA_ASSETS.boltzmannTomb],
      ['watch', TR_MEDIA_ASSETS.watchMovement],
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

    drawTimeReverseStage(ctx, width, height, 2.2, 'ivory_lab', { ridgePresence: 0.55 });

    const cl = DOUYIN_SAFE_ZONE.coverLeft; // 114
    const cr = DOUYIN_SAFE_ZONE.coverRight; // 966
    const heroTop = variant === '3x4' ? 500 : 625;
    const heroH = variant === '3x4' ? 585 : 705;

    // 左侧：维也纳玻尔兹曼墓碑 + 镂空怀表机芯错落双装裱
    drawClassicalPortraitMedallion(ctx, assetsRef.current.tomb, {
      x: cl,
      y: heroTop,
      w: 345,
      h: heroH - 70,
      progress: 0.88,
      nameTitle: 'S = k ln W · 维也纳墓碑',
      eraOrRole: '',
      accentColor: '#9A6312',
      isLight: true,
      focusYBias: 0.14,
    });

    // 右上：精密矢量倒转黄铜机械怀表
    drawPrecisionBrassPocketWatch(ctx, {
      cx: cr - 220,
      cy: heroTop + 165,
      r: 132,
      sec: 2.4,
      reverseSpin: true,
      speedMult: 1.5,
      isLight: true,
    });

    // 右下：机械擒纵齿轮微距实拍
    drawEditorialPhotoPlate(ctx, assetsRef.current.watch, {
      x: cr - 445,
      y: heroTop + (variant === '3x4' ? 320 : 355),
      w: 445,
      h: heroH - (variant === '3x4' ? 320 : 355),
      progress: 0.9,
      creditText: '时间逆转的物理代价',
      captionText: '全盲 · 静音 · 同步失忆',
      isLight: true,
      borderColor: '#0369A1',
    });

    drawWaxSealStamp(ctx, {
      x: cl + 390,
      y: heroTop + heroH * 0.44,
      label: '全盲',
      dt: 0.8,
      size: 92,
      angleRad: -0.14,
      color: '#B91C1C',
    });
  }, [height, readyCount, variant, width]);

  const topPad = variant === '3x4' ? 88 : 162;
  const ink = getStageInkPalette(true);
  const padX = DOUYIN_SAFE_ZONE.coverLeft; // 114px 左右全面屏安全距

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

      {/* 顶部栏（严格居中 x ∈ [114, 966]） */}
      <div
        style={{
          position: 'absolute',
          top: topPad,
          left: padX,
          right: padX,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
        }}
      >
        <span
          style={{
            padding: '6px 18px',
            borderRadius: 999,
            border: '2px solid #9A6312',
            backgroundColor: 'rgba(154, 99, 18, 0.12)',
            color: '#9A6312',
            fontSize: 25,
            fontWeight: 900,
            letterSpacing: 1.0,
          }}
        >
          物理推演 · 严谨科普
        </span>
        <span style={{ color: ink.textSecondary, fontSize: 22, fontWeight: 700 }}>
          {TR_SHOW_LABEL}
        </span>
      </div>

      {/* 主标题区（紧凑收拢 852px 宽，防全面屏裁字） */}
      <div
        style={{
          position: 'absolute',
          top: topPad + 78,
          left: padX,
          right: padX,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: variant === '3x4' ? 72 : 76,
            fontWeight: 900,
            lineHeight: 1.16,
            color: '#172330',
            textShadow: '0 6px 24px rgba(246, 242, 233, 0.96)',
          }}
        >
          假如时间真能倒流
          <br />
          <span style={{ color: '#B91C1C' }}>你根本察觉不到！</span>
        </div>

        <div
          style={{
            marginTop: 14,
            fontSize: 32,
            fontWeight: 900,
            color: '#0F766E',
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          最先发生的不是重返童年，而是全盲与抹除记忆
        </div>

        <div
          style={{
            marginTop: 8,
            fontSize: 23,
            fontWeight: 700,
            color: '#2F445C',
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          {TR_COVER_SUBTITLE}
        </div>
      </div>

      {/* 底部三连悬念卡（对称收拢 852px 宽，避开底栏） */}
      <div
        style={{
          position: 'absolute',
          bottom: variant === '3x4' ? 62 : 210,
          left: padX,
          right: padX,
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: `1.5px solid ${ink.ruleLine}`,
          paddingTop: 20,
          fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
        }}
      >
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: TIME_REVERSE_PALETTE.deepCrimson }}>瞬间全盲</div>
          <div style={{ fontSize: 23, fontWeight: 700, color: ink.textSecondary }}>光子从眼倒射回太阳</div>
        </div>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: '#9A6312' }}>同步失忆</div>
          <div style={{ fontSize: 23, fontWeight: 700, color: ink.textSecondary }}>大脑记忆依赖熵增</div>
        </div>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: '#0369A1' }}>85%微倒流</div>
          <div style={{ fontSize: 23, fontWeight: 700, color: ink.textSecondary }}>双量子需双倍排热</div>
        </div>
      </div>
    </div>
  );
};
