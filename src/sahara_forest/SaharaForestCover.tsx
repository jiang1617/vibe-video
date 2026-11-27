import React, { useEffect, useRef } from 'react';

import { SF_COVER_SUBTITLE, SF_SHOW_LABEL } from './constants';
import { drawSaharaBackdrop } from './canvasHelpers';
import { drawEarthSahara } from './geoSahara';
import { drawAnamorphicFlare } from './motionEngine';
import { SAHARA_PALETTE } from './palette';

export interface SaharaForestCoverProps {
  variant?: '9x16' | '3x4';
}

/**
 * 抖音双比例高清海报封面（9:16 1080×1920 与 3:4 1080×1440）
 * 同样内嵌在成片第 0–14 帧，配合 embed_cover.py 确保本地及平台端秒开首帧即爆款封面。
 */
export const SaharaForestCover: React.FC<SaharaForestCoverProps> = ({ variant = '9x16' }) => {
  const width = 1080;
  const height = variant === '3x4' ? 1440 : 1920;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawSaharaBackdrop(ctx, width, height, 2.4, 0.58);

    const earthCy = variant === '3x4' ? 915 : 1140;
    const earthRadius = variant === '3x4' ? 375 : 435;

    // 左黄沙飞金粉、右绿林生危机的跨大西洋震撼地球特写
    drawEarthSahara(ctx, {
      cx: 520,
      cy: earthCy,
      radius: earthRadius,
      centerLon: -14,
      centerLat: 15,
      sec: 4.5,
      saharaGreen: 0.72,
      dustFlow: 0.88,
      amazonStarve: 0.45,
      heatGlow: 0.55,
      rainBeltShift: 0.5,
      rainBeltAlpha: 0.6,
      hurricaneStrength: 0.65,
      pinAlpha: 0,
    });

    drawAnamorphicFlare(ctx, 520, earthCy - earthRadius * 0.4, 0.78, '#FEF3C7', SAHARA_PALETTE.emeraldBright, 840);
  }, [height, variant, width]);

  const topPad = variant === '3x4' ? 95 : 155;

  return (
    <div
      style={{
        width,
        height,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: SAHARA_PALETTE.bgVoid,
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
            border: `2px solid ${SAHARA_PALETTE.sandGold}`,
            backgroundColor: 'rgba(244, 185, 86, 0.16)',
            color: SAHARA_PALETTE.sandGold,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1.5,
          }}
        >
          地球科学推演 · 科普系列
        </span>
        <span style={{ color: SAHARA_PALETTE.textSecondary, fontSize: 26, fontWeight: 700 }}>
          {SF_SHOW_LABEL}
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
            fontSize: variant === '3x4' ? 84 : 92,
            fontWeight: 900,
            lineHeight: 1.14,
            color: SAHARA_PALETTE.textPrimary,
            textShadow: '0 8px 32px rgba(0, 0, 0, 0.96)',
          }}
        >
          假如撒哈拉沙漠
          <br />
          <span style={{ color: SAHARA_PALETTE.emeraldBright }}>一夜变成森林</span>
        </div>

        <div
          style={{
            marginTop: 24,
            fontSize: 38,
            fontWeight: 800,
            color: SAHARA_PALETTE.phosphorusGold,
            textShadow: '0 4px 18px rgba(0, 0, 0, 0.95)',
          }}
        >
          是人类福音，还是全球连锁灾难？
        </div>

        <div
          style={{
            marginTop: 14,
            fontSize: 28,
            fontWeight: 600,
            color: SAHARA_PALETTE.textSecondary,
            textShadow: '0 3px 12px rgba(0, 0, 0, 0.95)',
          }}
        >
          {SF_COVER_SUBTITLE}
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
          borderTop: `1.5px solid ${SAHARA_PALETTE.ruleLine}`,
          paddingTop: 22,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: SAHARA_PALETTE.phosphorusGold }}>2.2万吨</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: SAHARA_PALETTE.textSecondary }}>跨洋磷肥断供</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: SAHARA_PALETTE.solarHeat }}>38%→12%</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: SAHARA_PALETTE.textSecondary }}>吸热暴雨抢水</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: SAHARA_PALETTE.emeraldBright }}>8000 km</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: SAHARA_PALETTE.textSecondary }}>非洲绿色长城</div>
        </div>
      </div>
    </div>
  );
};
