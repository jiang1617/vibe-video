import React, { useEffect, useRef } from 'react';
import { AbsoluteFill } from 'remotion';
import {
  drawCityRoadNetwork,
  drawPanelCard,
  drawPillText,
} from './canvasHelpers';
import { BRAESS_COLORS } from './constants';

export interface BraessCoverProps {
  variant?: '16x9' | '3x4';
}

export const BraessCover: React.FC<BraessCoverProps> = ({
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

    // Rich midnight cosmic cover backdrop with subtle red/emerald atmospheric glows
    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.45,
      60,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.78
    );
    bg.addColorStop(0, '#131D3E');
    bg.addColorStop(1, '#040610');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Faint urban street grid across entire cover canvas
    ctx.save();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.06)';
    ctx.lineWidth = 1.5;
    for (let gx = 80; gx < width; gx += 110) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = 80; gy < height; gy += 110) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }
    ctx.restore();

    if (!isVertical) {
      // ================= 16:9 HORIZONTAL HIGH-CTR COVER (1920x1080) =================
      // Left atmospheric emerald aura, right crimson alert aura
      const leftGlow = ctx.createRadialGradient(480, 620, 20, 480, 620, 460);
      leftGlow.addColorStop(0, 'rgba(52, 211, 153, 0.16)');
      leftGlow.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = leftGlow;
      ctx.fillRect(0, 200, 960, 880);

      const rightGlow = ctx.createRadialGradient(1440, 620, 20, 1440, 620, 480);
      rightGlow.addColorStop(0, 'rgba(244, 63, 94, 0.24)');
      rightGlow.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = rightGlow;
      ctx.fillRect(960, 200, 960, 880);

      // Top Eyebrow Pill
      drawPillText(
        ctx,
        width * 0.5,
        92,
        'VIBE知识大赏  ·  最反直觉的通勤奇观',
        '#0F172A',
        BRAESS_COLORS.goldBright,
        '#FFFFFF',
        28
      );

      // Giant Dual-Line Headline (ultra high legibility on small thumbnails)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
      ctx.shadowBlur = 24;

      ctx.font = '900 104px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('多 修 一 条 路', width * 0.5, 204);

      // Second headline: bright amber + glowing crimson emphasis
      ctx.font = '900 110px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = BRAESS_COLORS.goldBright;
      ctx.fillText('全城反而', width * 0.5 - 235, 336);
      ctx.fillStyle = '#FF3B5C';
      ctx.fillText('堵 死 ?!', width * 0.5 + 225, 336);
      ctx.shadowBlur = 0;

      // Left Comparison Card: Before shortcut (65 min, emerald smooth)
      drawPanelCard(
        ctx,
        110,
        446,
        750,
        470,
        'rgba(52, 211, 153, 0.72)',
        'rgba(10, 18, 38, 0.92)',
        28
      );
      drawPillText(
        ctx,
        485,
        498,
        '修桥前 · 只有两条老路',
        '#0F172A',
        BRAESS_COLORS.emerald,
        '#FFFFFF',
        26
      );
      drawCityRoadNetwork(ctx, {
        cx: 485,
        cy: 675,
        w: 560,
        h: 220,
        sec: 12.4,
        northBridgeMin: 15,
        southBridgeMin: 15,
        wideRoadMin: 45,
        shortcutMin: 1,
        showShortcut: false,
        shortcutBuildPct: 0,
        shortcutMode: 'none',
        trafficPattern: 'split',
        jamRatio: 0,
        hideLabels: true,
      });
      drawPillText(
        ctx,
        485,
        856,
        '稳稳畅通 · 65 分钟',
        '#FFFFFF',
        'rgba(5, 150, 105, 0.95)',
        '#6EE7B7',
        34
      );

      // Center Bridge-Addition Badge
      drawPillText(
        ctx,
        width * 0.5,
        670,
        '+1 条新桥',
        '#0F172A',
        BRAESS_COLORS.goldBright,
        '#FFFFFF',
        28
      );

      // Right Comparison Card: After adding 1-min shortcut (81 min, crimson gridlock)
      drawPanelCard(
        ctx,
        1060,
        446,
        750,
        470,
        'rgba(244, 63, 94, 0.85)',
        'rgba(32, 10, 22, 0.92)',
        28
      );
      drawPillText(
        ctx,
        1435,
        498,
        '多修 1 条近道后 · 全员涌入',
        '#FFFFFF',
        BRAESS_COLORS.crimson,
        '#FDA4AF',
        26
      );
      drawCityRoadNetwork(ctx, {
        cx: 1435,
        cy: 675,
        w: 560,
        h: 220,
        sec: 86.4,
        northBridgeMin: 40,
        southBridgeMin: 40,
        wideRoadMin: 45,
        shortcutMin: 1,
        showShortcut: true,
        shortcutBuildPct: 1,
        shortcutMode: 'gold',
        trafficPattern: 'all_shortcut',
        jamRatio: 1,
        hideLabels: true,
      });
      drawPillText(
        ctx,
        1435,
        856,
        '全城爆堵 · 81 分钟!',
        '#FFFFFF',
        'rgba(225, 29, 72, 0.98)',
        '#FDA4AF',
        34
      );

      // Bottom Social Proof Bar
      drawPillText(
        ctx,
        width * 0.5,
        998,
        '1990 纽约真实发生  ·  直接封街拆桥，车速反而变快了',
        BRAESS_COLORS.goldBright,
        'rgba(11, 16, 36, 0.96)',
        'rgba(252, 211, 77, 0.65)',
        28
      );
    } else {
      // ================= 3:4 VERTICAL DOUYIN GRID COVER (1080x1440) =================
      const topGlow = ctx.createRadialGradient(540, 280, 30, 540, 280, 560);
      topGlow.addColorStop(0, 'rgba(252, 211, 77, 0.16)');
      topGlow.addColorStop(1, 'rgba(252, 211, 77, 0)');
      ctx.fillStyle = topGlow;
      ctx.fillRect(0, 0, width, 640);

      const botGlow = ctx.createRadialGradient(540, 1020, 30, 540, 1020, 520);
      botGlow.addColorStop(0, 'rgba(244, 63, 94, 0.24)');
      botGlow.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = botGlow;
      ctx.fillRect(0, 640, width, 800);

      // Top Eyebrow Pill inside 84px safe inset
      drawPillText(
        ctx,
        width * 0.5,
        118,
        'VIBE知识大赏  ·  通勤反直觉奇观',
        '#0F172A',
        BRAESS_COLORS.goldBright,
        '#FFFFFF',
        28
      );

      // Huge Stacked Headline (>= 94px, unmistakable on mobile profile grid!)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
      ctx.shadowBlur = 24;

      ctx.font = '900 98px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('多 修 一 条 路', width * 0.5, 240);

      ctx.font = '900 100px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = BRAESS_COLORS.goldBright;
      ctx.fillText('全城反而', width * 0.5 - 208, 368);
      ctx.fillStyle = '#FF3B5C';
      ctx.fillText('堵死?!', width * 0.5 + 216, 368);
      ctx.shadowBlur = 0;

      // Top Map Card: Before shortcut (65 min, emerald smooth)
      drawPanelCard(
        ctx,
        92,
        466,
        896,
        345,
        'rgba(52, 211, 153, 0.72)',
        'rgba(10, 18, 38, 0.92)',
        26
      );
      drawCityRoadNetwork(ctx, {
        cx: 344,
        cy: 638,
        w: 396,
        h: 190,
        sec: 12.4,
        northBridgeMin: 15,
        southBridgeMin: 15,
        wideRoadMin: 45,
        shortcutMin: 1,
        showShortcut: false,
        shortcutBuildPct: 0,
        shortcutMode: 'none',
        trafficPattern: 'split',
        jamRatio: 0,
        hideLabels: true,
      });
      ctx.textAlign = 'center';
      ctx.font = '700 28px "Noto Sans SC", sans-serif';
      ctx.fillStyle = BRAESS_COLORS.emerald;
      ctx.fillText('修桥前 · 只有老路', 786, 560);
      ctx.font = '900 72px "JetBrains Mono", "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('65 分', 786, 646);
      drawPillText(
        ctx,
        786,
        734,
        '丝滑不堵车',
        '#0F172A',
        BRAESS_COLORS.emerald,
        '#FFFFFF',
        26
      );

      // Middle Connector Pill
      drawPillText(
        ctx,
        width * 0.5,
        856,
        '▼   多修 1 条只要 1 分钟的免费捷径后   ▼',
        '#0F172A',
        BRAESS_COLORS.goldBright,
        '#FFFFFF',
        26
      );

      // Bottom Map Card: After shortcut (81 min, crimson gridlock)
      drawPanelCard(
        ctx,
        92,
        902,
        896,
        365,
        'rgba(244, 63, 94, 0.88)',
        'rgba(32, 10, 22, 0.94)',
        26
      );
      drawCityRoadNetwork(ctx, {
        cx: 344,
        cy: 1084,
        w: 396,
        h: 195,
        sec: 86.4,
        northBridgeMin: 40,
        southBridgeMin: 40,
        wideRoadMin: 45,
        shortcutMin: 1,
        showShortcut: true,
        shortcutBuildPct: 1,
        shortcutMode: 'gold',
        trafficPattern: 'all_shortcut',
        jamRatio: 1,
        hideLabels: true,
      });
      ctx.textAlign = 'center';
      ctx.font = '700 28px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FDA4AF';
      ctx.fillText('修桥后 · 全城涌入', 786, 1004);
      ctx.font = '900 72px "JetBrains Mono", "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FF4D6D';
      ctx.fillText('81 分!', 786, 1092);
      drawPillText(
        ctx,
        786,
        1182,
        '反而多堵 16 分钟',
        '#FFFFFF',
        'rgba(225, 29, 72, 0.98)',
        '#FDA4AF',
        26
      );

      // Bottom Viral Hook Strip (inside 1440px safe zone)
      drawPillText(
        ctx,
        width * 0.5,
        1348,
        '1990 纽约真事 · 拆桥封街后车速反而变快!',
        BRAESS_COLORS.goldBright,
        'rgba(11, 16, 36, 0.96)',
        'rgba(252, 211, 77, 0.72)',
        28
      );
    }
  }, [isVertical, width, height]);

  return (
    <AbsoluteFill style={{ backgroundColor: BRAESS_COLORS.bgDeep }}>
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
