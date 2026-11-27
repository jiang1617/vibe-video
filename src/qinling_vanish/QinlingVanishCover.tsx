import React, { useEffect, useRef } from 'react';

import { QL_COVER_SUBTITLE, QL_SHOW_LABEL } from './constants';
import { drawChinaQinlingMap } from './geoChinaQinling';
import {
  drawProjected3DCube,
  drawWaxSealStamp,
  getStageInkPalette,
} from './motionEngine';
import { QINLING_PALETTE } from './palette';
import { drawQinlingTactileStage } from './stageTheme';

export interface QinlingVanishCoverProps {
  variant?: '9x16' | '3x4';
}

/**
 * v8.0 博物典藏质感双比例电影海报封面（典藏羊皮宣纸 + 镜头暗角聚光 + 3D 秦岭山砖 + 朱砂「保温锁」红章）
 */
export const QinlingVanishCover: React.FC<QinlingVanishCoverProps> = ({ variant = '9x16' }) => {
  const width = 1080;
  const height = variant === '3x4' ? 1440 : 1920;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawQinlingTactileStage(ctx, width, height, 2.0, 'museum_parchment', {
      ridgePresence: 1.0,
    });

    const mapCy = variant === '3x4' ? 880 : 1125;
    const mapScale = variant === '3x4' ? 1460 : 1760;

    drawChinaQinlingMap(ctx, {
      cx: 515,
      cy: mapCy,
      scale: mapScale,
      centerLon: 109.2,
      centerLat: 33.4,
      sec: 3.6,
      isLightStage: true,
      qinlingExist: 0.92,
      spineReveal: 1,
      huaiheReveal: 1,
      coldSurge: 0.9,
      monsoonWater: 0.95,
      diversionLine: 0.95,
      pinMode: 'none',
    });

    // 右侧点睛：3D 立体地质岩砖 + 朱砂印章「失守？」增强电影海报实体触感
    drawProjected3DCube(ctx, {
      cx: 855,
      cy: variant === '3x4' ? 745 : 885,
      size: 138,
      rotX: 0.42,
      rotY: -0.58,
      wireframeMix: 0.25,
      faceLabels: ['秦岭', '3771m', '0℃', '800', '1600', '界'],
      baseColor: [218, 200, 166],
      wireColor: '#9A6312',
      groundShadowY: variant === '3x4' ? 842 : 982,
    });

    drawWaxSealStamp(ctx, {
      x: 215,
      y: variant === '3x4' ? 765 : 915,
      label: '保温锁',
      dt: 0.6,
      size: 92,
      angleRad: -0.14,
      color: '#B91C1C',
    });
  }, [height, variant, width]);

  const topPad = variant === '3x4' ? 88 : 148;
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
            backgroundColor: 'rgba(154, 99, 18, 0.10)',
            color: '#9A6312',
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1.5,
          }}
        >
          中国地理物理推演 · 典藏画卷
        </span>
        <span style={{ color: ink.textSecondary, fontSize: 26, fontWeight: 700 }}>
          {QL_SHOW_LABEL}
        </span>
      </div>

      {/* 烫金墨色衬线爆款主标题 */}
      <div
        style={{
          position: 'absolute',
          top: topPad + 92,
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
            textShadow: '0 6px 24px rgba(246, 242, 233, 0.94)',
          }}
        >
          假如没有南北分界线
          <br />
          <span style={{ color: '#B91C1C' }}>秦岭一夜消失</span>
        </div>

        <div
          style={{
            marginTop: 20,
            fontSize: 38,
            fontWeight: 900,
            color: '#0F766E',
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          成都冬天会冻哭？京津水源会怎样？
        </div>

        <div
          style={{
            marginTop: 14,
            fontSize: 28,
            fontWeight: 700,
            color: '#2F445C',
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          {QL_COVER_SUBTITLE}
        </div>
      </div>

      {/* 底部醒目三连核心实测数据 */}
      <div
        style={{
          position: 'absolute',
          bottom: variant === '3x4' ? 66 : 138,
          left: 60,
          right: 60,
          display: 'flex',
          justifyContent: 'space-around',
          borderTop: `1.5px solid ${ink.ruleLine}`,
          paddingTop: 22,
          fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: QINLING_PALETTE.coldSurgeIce }}>&lt; 0℃ ↓</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: ink.textSecondary }}>四川盆地入冬冰封</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: QINLING_PALETTE.hanRiverBlue }}>374亿m³</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: ink.textSecondary }}>汉江水源头萎缩</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 42, fontWeight: 900, color: QINLING_PALETTE.cinnabarAlert }}>7 只朱鹮</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: ink.textSecondary }}>冰期避难所失守</div>
        </div>
      </div>
    </div>
  );
};
