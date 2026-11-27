import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

import { XIANGYU_COVER_SUBTITLE, XIANGYU_MEDIA_ASSETS, XIANGYU_SHOW_LABEL } from './constants';
import { drawJiangdongWargameMap } from './geoJiangdongMap';
import {
  drawClassicalPortraitMedallion,
  drawProjected3DCube,
  drawWaxSealStamp,
  getStageInkPalette,
} from './motionEngine';
import { XIANGYU_PALETTE } from './palette';
import { drawXiangyuTactileStage } from './stageTheme';

export interface XiangyuJiangdongCoverProps {
  variant?: '9x16' | '3x4';
}

/**
 * 《假如项羽在垓下成功突围，退回江东》v9.0 双比例历史海报封面
 */
export const XiangyuJiangdongCover: React.FC<XiangyuJiangdongCoverProps> = ({ variant = '9x16' }) => {
  const width = 1080;
  const height = variant === '3x4' ? 1440 : 1920;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imgReady, setImgReady] = useState(0);
  const [handle] = useState(() => delayRender('Loading Xiang Yu cover portrait'));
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
    img.src = staticFile(XIANGYU_MEDIA_ASSETS.xiangyuPortrait);
    return () => {
      mounted = false;
    };
  }, [handle]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawXiangyuTactileStage(ctx, width, height, 2.2, 'chu_parchment', { ridgePresence: 0.72 });

    const heroTop = variant === '3x4' ? 535 : 650;
    const portraitH = variant === '3x4' ? 600 : 750;
    const portraitW = variant === '3x4' ? 375 : 430;

    // 左侧：清代《晚笑堂竹庄画传》项羽传世画像宋锦装裱
    drawClassicalPortraitMedallion(ctx, portraitRef.current, {
      x: 68,
      y: heroTop,
      w: portraitW,
      h: portraitH,
      progress: 0.85,
      nameTitle: '项羽 · 西楚霸王',
      eraOrRole: '《晚笑堂竹庄画传》古本',
      accentColor: '#9A6312',
      isLight: true,
      focusYBias: 0.28,
    });

    // 右侧：限定在沙盘框内的乌江—江东会稽翻红兵棋 + 3D 赤金兵符
    drawJiangdongWargameMap(ctx, {
      cx: 762,
      cy: heroTop + portraitH * 0.68,
      scale: variant === '3x4' ? 1720 : 1920,
      centerLon: 118.8,
      centerLat: 31.65,
      sec: 2.2,
      isLightStage: true,
      mode: 'cover_overview',
      phaseProgress: 0.94,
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
      faceLabels: ['西楚', '霸王', '202BC', '乌江', '江东', '一战'],
      baseColor: [216, 190, 138],
      wireColor: '#9A6312',
      groundShadowY: heroTop + 220,
    });

    drawWaxSealStamp(ctx, {
      x: 492,
      y: heroTop + portraitH - 85,
      label: '渡江东',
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
          {XIANGYU_SHOW_LABEL}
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
            fontSize: variant === '3x4' ? 82 : 90,
            fontWeight: 900,
            lineHeight: 1.15,
            color: '#172330',
            textShadow: '0 6px 24px rgba(246, 242, 233, 0.96)',
          }}
        >
          假如项羽垓下突围
          <br />
          <span style={{ color: '#B91C1C' }}>当年真退回江东</span>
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
          西楚霸王真的能卷土重来吗？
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
          {XIANGYU_COVER_SUBTITLE}
        </div>
      </div>

      {/* 底部三连核心推演指标 */}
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
          <div style={{ fontSize: 42, fontWeight: 900, color: XIANGYU_PALETTE.chuCrimson }}>地方千里</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: ink.textSecondary }}>江东仍有众数十万</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: '#9A6312' }}>韩信暗流</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: ink.textSecondary }}>刘邦不敢轻易削藩</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: XIANGYU_PALETTE.jiangdongJade }}>十年拉锯</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: ink.textSecondary }}>偏安易而一统难</div>
        </div>
      </div>
    </div>
  );
};
