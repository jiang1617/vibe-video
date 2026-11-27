import React, { useEffect, useRef } from 'react';

import { drawGlacierBackdrop } from './canvasHelpers';
import { GM_COVER_SUBTITLE, GM_SHOW_LABEL } from './constants';
import { drawEarthGlacier } from './geoGlacier';
import { drawAnamorphicFlare } from './motionEngine';
import { GLACIER_PALETTE } from './palette';

export interface GlacierMeltCoverProps {
  variant?: '9x16' | '3x4';
}

/**
 * 抖音双比例海报封面（9:16 1080×1920 与 3:4 1080×1440）
 * 同样内嵌进视频第 0–14 帧，与 embed_cover.py 双重锁死开屏秒出封面。
 */
export const GlacierMeltCover: React.FC<GlacierMeltCoverProps> = ({ variant = '9x16' }) => {
  const width = 1080;
  const height = variant === '3x4' ? 1440 : 1920;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawGlacierBackdrop(ctx, width, height, 2.2, 0.78);

    const earthCy = variant === '3x4' ? 915 : 1140;
    const earthRadius = variant === '3x4' ? 375 : 435;

    // 左半西欧与格陵兰冷水断流、右半东亚66米海侵特写地球
    drawEarthGlacier(ctx, {
      cx: 520,
      cy: earthCy,
      radius: earthRadius,
      centerLon: 85,
      centerLat: 26,
      sec: 4.2,
      iceMelt: 0.65,
      floodLevel: 1,
      caspianLink: 1,
      amocAlpha: 0,
      pinAlpha: 0,
    });

    drawAnamorphicFlare(ctx, 520, earthCy - earthRadius * 0.4, 0.8, '#E0F2FE', GLACIER_PALETTE.iceCyan, 840);
  }, [height, variant, width]);

  const topPad = variant === '3x4' ? 95 : 155;

  return (
    <div
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: GLACIER_PALETTE.bgVoid,
        fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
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
        }}
      >
        <span
          style={{
            padding: '7px 20px',
            borderRadius: 999,
            border: `2px solid ${GLACIER_PALETTE.iceCyan}`,
            backgroundColor: 'rgba(56, 189, 248, 0.16)',
            color: GLACIER_PALETTE.iceCyan,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1.5,
          }}
        >
          地球科学推演 · 科普系列
        </span>
        <span style={{ color: GLACIER_PALETTE.textSecondary, fontSize: 26, fontWeight: 700 }}>
          {GM_SHOW_LABEL}
        </span>
      </div>

      {/* 超高对比爆款主标题 */}
      <div
        style={{
          position: 'absolute',
          top: topPad + 95,
          left: 52,
          right: 52,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: variant === '3x4' ? 82 : 88,
            fontWeight: 900,
            lineHeight: 1.15,
            color: GLACIER_PALETTE.textPrimary,
            textShadow: '0 8px 32px rgba(0, 0, 0, 0.96)',
          }}
        >
          假如地球所有冰川
          <br />
          <span style={{ color: GLACIER_PALETTE.iceCyan }}>一夜全部融化</span>
        </div>

        <div
          style={{
            marginTop: 24,
            fontSize: 38,
            fontWeight: 800,
            color: GLACIER_PALETTE.goldWarn,
            textShadow: '0 4px 18px rgba(0, 0, 0, 0.95)',
          }}
        >
          海平面暴涨 66 米，人类还剩什么？
        </div>

        <div
          style={{
            marginTop: 14,
            fontSize: 28,
            fontWeight: 600,
            color: GLACIER_PALETTE.textSecondary,
            textShadow: '0 3px 12px rgba(0, 0, 0, 0.95)',
          }}
        >
          {GM_COVER_SUBTITLE}
        </div>
      </div>

      {/* 底部醒目三连核心锚点 */}
      <div
        style={{
          position: 'absolute',
          bottom: variant === '3x4' ? 68 : 140,
          left: 60,
          right: 60,
          display: 'flex',
          justifyContent: 'space-around',
          borderTop: `1.5px solid ${GLACIER_PALETTE.ruleLine}`,
          paddingTop: 22,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: GLACIER_PALETTE.iceCyan }}>66 米</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: GLACIER_PALETTE.textSecondary }}>22层楼海水墙</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: GLACIER_PALETTE.goldWarn }}>68.7%</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: GLACIER_PALETTE.textSecondary }}>宝贵淡水倒进海</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: GLACIER_PALETTE.dangerRed }}>4000亿吨</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: GLACIER_PALETTE.textSecondary }}>当前每年在融化</div>
        </div>
      </div>
    </div>
  );
};
