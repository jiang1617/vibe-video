import React, { useEffect, useRef } from 'react';
import { AbsoluteFill } from 'remotion';
import {
  drawCapsuleBadge,
  drawDynastyRiverMap,
  drawLacquerCard,
} from './canvasHelpers';
import { SA_COLORS } from './constants';

export interface SpringAutumnCoverProps {
  variant?: '16x9' | '3x4';
}

export const SpringAutumnCover: React.FC<SpringAutumnCoverProps> = ({
  variant = '16x9',
}) => {
  const isVertical = variant === '3x4';
  const width = isVertical ? 1080 : 1920;
  const height = isVertical ? 1440 : 1080;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // Imperial midnight lacquer backdrop with emerald/amber vs crimson war glows
    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      80,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    bg.addColorStop(0, '#141B3A');
    bg.addColorStop(1, '#050711');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Subtle astronomical bronze star ring behind headline
    ctx.save();
    ctx.translate(width * 0.5, height * (isVertical ? 0.24 : 0.22));
    ctx.strokeStyle = 'rgba(229, 184, 91, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, isVertical ? 320 : 440, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, isVertical ? 410 : 540, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (!isVertical) {
      // ================= 16:9 HORIZONTAL HIGH-CTR COVER (1920x1080) =================
      const leftAura = ctx.createRadialGradient(485, 660, 20, 485, 660, 460);
      leftAura.addColorStop(0, 'rgba(52, 211, 153, 0.16)');
      leftAura.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = leftAura;
      ctx.fillRect(0, 220, 960, 860);

      const rightAura = ctx.createRadialGradient(1435, 660, 20, 1435, 660, 460);
      rightAura.addColorStop(0, 'rgba(225, 29, 72, 0.24)');
      rightAura.addColorStop(1, 'rgba(225, 29, 72, 0)');
      ctx.fillStyle = rightAura;
      ctx.fillRect(960, 220, 960, 860);

      drawCapsuleBadge(
        ctx,
        width * 0.5,
        88,
        'VIBE知识大赏  ·  5分钟一口气讲透 549 年乱世风云',
        '#0F172A',
        SA_COLORS.goldBright,
        '#FFFFFF',
        26
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
      ctx.shadowBlur = 24;

      ctx.font = '900 100px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('春 秋 到 底 多 讲 礼 ？', width * 0.5, 200);

      ctx.font = '900 108px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = SA_COLORS.goldBright;
      ctx.fillText('战 国 又 有 多', width * 0.5 - 140, 330);
      ctx.fillStyle = '#FF3B5C';
      ctx.fillText('狠 ?!', width * 0.5 + 310, 330);
      ctx.shadowBlur = 0;

      // Left Panel: Spring & Autumn (Five Hegemons / Ritual rules)
      drawLacquerCard(
        ctx,
        110,
        444,
        740,
        472,
        'rgba(52, 211, 153, 0.72)',
        'rgba(10, 18, 38, 0.92)',
        28
      );
      drawCapsuleBadge(
        ctx,
        480,
        496,
        '春秋（前770—前476）· 五霸抢老大',
        '#0F172A',
        SA_COLORS.emerald,
        '#FFFFFF',
        25
      );
      drawDynastyRiverMap(ctx, {
        x: 170,
        y: 536,
        w: 620,
        h: 274,
        sec: 42.0,
        era: 'five_hegemons',
        highlightState: '齐',
        compact: true,
      });
      drawCapsuleBadge(
        ctx,
        480,
        856,
        '先礼后兵 · 退避三舍 · 很少灭国',
        '#FFFFFF',
        'rgba(5, 150, 105, 0.95)',
        '#6EE7B7',
        28
      );

      // Center Dramatic Turning Point Badge
      drawCapsuleBadge(
        ctx,
        width * 0.5,
        668,
        '前403 三家分晋',
        '#0F172A',
        SA_COLORS.goldBright,
        '#FFFFFF',
        26
      );

      // Right Panel: Warring States (Seven Superpowers / Total Conquest)
      drawLacquerCard(
        ctx,
        1070,
        444,
        740,
        472,
        'rgba(225, 29, 72, 0.85)',
        'rgba(34, 10, 24, 0.92)',
        28
      );
      drawCapsuleBadge(
        ctx,
        1440,
        496,
        '战国（前475—前221）· 七雄大兼并',
        '#FFFFFF',
        SA_COLORS.crimson,
        '#FDA4AF',
        25
      );
      drawDynastyRiverMap(ctx, {
        x: 1130,
        y: 536,
        w: 620,
        h: 274,
        sec: 244.0,
        era: 'qin_sweep',
        unifyStep: 5,
        compact: true,
      });
      drawCapsuleBadge(
        ctx,
        1440,
        856,
        '合纵连横 · 长平绞杀 · 秦扫六合!',
        '#FFFFFF',
        'rgba(225, 29, 72, 0.98)',
        '#FDA4AF',
        28
      );

      // Bottom Rich Content Promise Strip
      drawCapsuleBadge(
        ctx,
        width * 0.5,
        998,
        '一镜讲清时间线 × 列国关系变化 × 《左传》《史记》《战国策》原声引用',
        SA_COLORS.goldBright,
        'rgba(11, 16, 36, 0.96)',
        'rgba(252, 211, 77, 0.65)',
        26
      );
    } else {
      // ================= 3:4 VERTICAL DOUYIN GRID COVER (1080x1440) =================
      const topAura = ctx.createRadialGradient(540, 290, 30, 540, 290, 560);
      topAura.addColorStop(0, 'rgba(252, 211, 77, 0.16)');
      topAura.addColorStop(1, 'rgba(252, 211, 77, 0)');
      ctx.fillStyle = topAura;
      ctx.fillRect(0, 0, width, 660);

      const botAura = ctx.createRadialGradient(540, 1060, 30, 540, 1060, 520);
      botAura.addColorStop(0, 'rgba(225, 29, 72, 0.25)');
      botAura.addColorStop(1, 'rgba(225, 29, 72, 0)');
      ctx.fillStyle = botAura;
      ctx.fillRect(0, 620, width, 820);

      drawCapsuleBadge(
        ctx,
        width * 0.5,
        118,
        'VIBE知识大赏  ·  一口气看透春秋战国',
        '#0F172A',
        SA_COLORS.goldBright,
        '#FFFFFF',
        27
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.94)';
      ctx.shadowBlur = 24;

      ctx.font = '900 94px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('春秋到底多讲礼？', width * 0.5, 238);

      ctx.font = '900 98px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = SA_COLORS.goldBright;
      ctx.fillText('战国又有多', width * 0.5 - 122, 362);
      ctx.fillStyle = '#FF3B5C';
      ctx.fillText('狠 ?!', width * 0.5 + 278, 362);
      ctx.shadowBlur = 0;

      // Top Comparison Card: Spring & Autumn Five Hegemons
      drawLacquerCard(
        ctx,
        92,
        460,
        896,
        345,
        'rgba(52, 211, 153, 0.72)',
        'rgba(10, 18, 38, 0.92)',
        26
      );
      drawDynastyRiverMap(ctx, {
        x: 120,
        y: 492,
        w: 440,
        h: 280,
        sec: 42.0,
        era: 'five_hegemons',
        highlightState: '齐',
        compact: true,
      });
      ctx.textAlign = 'center';
      ctx.font = '700 26px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.emerald;
      ctx.fillText('春秋 · 前770—前476', 776, 548);
      ctx.font = '900 54px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('五霸争礼', 776, 628);
      drawCapsuleBadge(
        ctx,
        776,
        718,
        '退避三舍 · 很少灭国',
        '#0F172A',
        SA_COLORS.emerald,
        '#FFFFFF',
        24
      );

      // Center dramatic break badge
      drawCapsuleBadge(
        ctx,
        width * 0.5,
        850,
        '▼   前 403 三家分晋 · 彻底撕破脸！   ▼',
        '#0F172A',
        SA_COLORS.goldBright,
        '#FFFFFF',
        26
      );

      // Bottom Comparison Card: Warring States Conquest
      drawLacquerCard(
        ctx,
        92,
        896,
        896,
        365,
        'rgba(225, 29, 72, 0.88)',
        'rgba(34, 10, 24, 0.94)',
        26
      );
      drawDynastyRiverMap(ctx, {
        x: 120,
        y: 938,
        w: 440,
        h: 285,
        sec: 244.0,
        era: 'qin_sweep',
        unifyStep: 5,
        compact: true,
      });
      ctx.textAlign = 'center';
      ctx.font = '700 26px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FDA4AF';
      ctx.fillText('战国 · 前475—前221', 776, 994);
      ctx.font = '900 54px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FF4D6D';
      ctx.fillText('七雄血拼', 776, 1076);
      drawCapsuleBadge(
        ctx,
        776,
        1168,
        '变法连横 · 秦扫六合!',
        '#FFFFFF',
        'rgba(225, 29, 72, 0.98)',
        '#FDA4AF',
        24
      );

      // Bottom Social Proof Bar
      drawCapsuleBadge(
        ctx,
        width * 0.5,
        1348,
        '549年时间线 × 列国变化 × 《史记》《左传》原句',
        SA_COLORS.goldBright,
        'rgba(11, 16, 36, 0.96)',
        'rgba(252, 211, 77, 0.72)',
        26
      );
    }
  }, [isVertical, width, height]);

  return (
    <AbsoluteFill style={{ backgroundColor: SA_COLORS.bgDeep }}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
        }}
      />
    </AbsoluteFill>
  );
};
