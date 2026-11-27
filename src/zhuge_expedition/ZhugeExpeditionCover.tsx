import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

import { ZHUGE_COVER_SUBTITLE, ZHUGE_MEDIA_ASSETS, ZHUGE_SHOW_LABEL } from './constants';
import { drawGuanzhongWargameMap } from './geoGuanzhongMap';
import {
  drawClassicalPortraitMedallion,
  drawProjected3DCube,
  drawWaxSealStamp,
  getStageInkPalette,
} from './motionEngine';
import { ZHUGE_PALETTE } from './palette';
import { drawZhugeTactileStage } from './stageTheme';

export interface ZhugeExpeditionCoverProps {
  variant?: '9x16' | '3x4';
}

/**
 * 《假如诸葛亮北伐成功》v9.0 双比例历史海报封面（宋锦宣纸 + 南薰殿诸葛亮像 + 关中兵棋沙盘 + 大汉 3D 帅印）
 */
export const ZhugeExpeditionCover: React.FC<ZhugeExpeditionCoverProps> = ({ variant = '9x16' }) => {
  const width = 1080;
  const height = variant === '3x4' ? 1440 : 1920;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imgReady, setImgReady] = useState(0);
  const [handle] = useState(() => delayRender('Loading Zhuge cover portrait'));
  const portraitRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    let mounted = true;
    const img = new Image();
    img.onload = () => {
      portraitRef.current = img;
      if (mounted) setImgReady((v) => v + 1);
      continueRender(handle);
    };
    img.onerror = () => {
      portraitRef.current = null;
      if (mounted) setImgReady((v) => v + 1);
      continueRender(handle);
    };
    img.src = staticFile(ZHUGE_MEDIA_ASSETS.zhugePortrait);
    return () => {
      mounted = false;
    };
  }, [handle]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawZhugeTactileStage(ctx, width, height, 2.2, 'song_brocade', { ridgePresence: 0.72 });

    const heroTop = variant === '3x4' ? 535 : 650;
    const portraitH = variant === '3x4' ? 600 : 750;
    const portraitW = variant === '3x4' ? 375 : 430;

    // 左侧：南薰殿本《诸葛亮像》宋锦装裱
    drawClassicalPortraitMedallion(ctx, portraitRef.current, {
      x: 68,
      y: heroTop,
      w: portraitW,
      h: portraitH,
      progress: 0.85,
      nameTitle: '诸葛亮 · 蜀汉丞相',
      eraOrRole: '南薰殿古本《诸葛亮像》',
      accentColor: '#9A6312',
      isLight: true,
      focusYBias: 0.16,
    });

    // 右侧：限制在雅致沙盘框内的秦陇—关中—长安翻棋沙盘 + 顶部大汉赤金 3D 帅印
    drawGuanzhongWargameMap(ctx, {
      cx: 762,
      cy: heroTop + portraitH * 0.68,
      scale: variant === '3x4' ? 1850 : 2120,
      centerLon: 108.2,
      centerLat: 34.35,
      sec: 2.2,
      isLightStage: true,
      mode: 'empire_overview',
      phaseProgress: 0.92,
      clipBox: {
        x: 525,
        y: heroTop + 260,
        w: 488,
        h: portraitH - 260,
        radius: 16,
        drawFrame: true,
      },
    });

    drawProjected3DCube(ctx, {
      cx: 775,
      cy: heroTop + 125,
      size: 132,
      rotX: 0.38,
      rotY: -0.52,
      wireframeMix: 0.22,
      faceLabels: ['大汉', '丞相', '228', '长安', '北伐', '兴复'],
      baseColor: [216, 190, 138],
      wireColor: '#9A6312',
      groundShadowY: heroTop + 220,
    });

    drawWaxSealStamp(ctx, {
      x: 492,
      y: heroTop + portraitH - 85,
      label: '克长安',
      dt: 0.8,
      size: 94,
      angleRad: -0.14,
      color: '#B91C1C',
    });
  }, [height, imgReady, variant, width]);

  const topPad = variant === '3x4' ? 84 : 144;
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
          {ZHUGE_SHOW_LABEL}
        </span>
      </div>

      {/* 主标题区 */}
      <div
        style={{
          position: 'absolute',
          top: topPad + 90,
          left: 52,
          right: 52,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: variant === '3x4' ? 84 : 92,
            fontWeight: 900,
            lineHeight: 1.15,
            color: '#172330',
            textShadow: '0 6px 24px rgba(246, 242, 233, 0.96)',
          }}
        >
          假如诸葛亮
          <br />
          <span style={{ color: '#B91C1C' }}>当年北伐成功</span>
        </div>

        <div
          style={{
            marginTop: 18,
            fontSize: 38,
            fontWeight: 900,
            color: '#0F766E',
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          打下长安，真能阻止五胡乱华吗？
        </div>

        <div
          style={{
            marginTop: 12,
            fontSize: 28,
            fontWeight: 700,
            color: '#2F445C',
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          {ZHUGE_COVER_SUBTITLE}
        </div>
      </div>

      {/* 底部三连推演实据 */}
      <div
        style={{
          position: 'absolute',
          bottom: variant === '3x4' ? 62 : 138,
          left: 56,
          right: 56,
          display: 'flex',
          justifyContent: 'space-around',
          borderTop: `1.5px solid ${ink.ruleLine}`,
          paddingTop: 22,
          fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: ZHUGE_PALETTE.hanCrimson }}>94万 vs 443万</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: ink.textSecondary }}>一州抗九州豪赌</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: '#9A6312' }}>三郡响震</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: ink.textSecondary }}>建兴六年关中易主</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: ZHUGE_PALETTE.wuEmerald }}>300 年改写</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: ink.textSecondary }}>能否消弭永嘉惨剧</div>
        </div>
      </div>
    </div>
  );
};
