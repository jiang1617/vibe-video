import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';

import { SF_HEIGHT, SF_WIDTH } from './constants';
import { clamp01 } from './motionEngine';
import { SAHARA_PALETTE } from './palette';
import { SaharaForestCanvas } from './SaharaForestCanvas';
import { SaharaForestCover } from './SaharaForestCover';
import { SaharaForestHUD } from './SaharaForestHUD';

export interface SaharaForestVideoProps {
  enableAudio?: boolean;
}

/**
 * 《假如撒哈拉沙漠一夜变成森林》9:16 主合成
 * - 第 0–8 帧（0–0.28s）全屏展示 9:16 封面
 * - 第 8–14 帧（0.28–0.45s）平滑溶解入 Title Card 与 3D 跨大西洋剧场
 */
export const SaharaForestVideo: React.FC<SaharaForestVideoProps> = ({ enableAudio = true }) => {
  const frame = useCurrentFrame();
  const coverOpacity = frame < 8 ? 1 : frame < 15 ? clamp01(1 - (frame - 8) / 6) : 0;

  return (
    <div
      style={{
        width: SF_WIDTH,
        height: SF_HEIGHT,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: SAHARA_PALETTE.bgVoid,
      }}
    >
      {enableAudio ? <Audio src={staticFile('audio/sahara-forest-mix.wav')} /> : null}
      <SaharaForestCanvas />
      <SaharaForestHUD />
      {coverOpacity > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: coverOpacity, pointerEvents: 'none' }}>
          <SaharaForestCover variant="9x16" />
        </div>
      ) : null}
    </div>
  );
};
