import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';

import { GM_HEIGHT, GM_WIDTH } from './constants';
import { GlacierMeltCanvas } from './GlacierMeltCanvas';
import { GlacierMeltCover } from './GlacierMeltCover';
import { GlacierMeltHUD } from './GlacierMeltHUD';
import { clamp01 } from './motionEngine';
import { GLACIER_PALETTE } from './palette';

export interface GlacierMeltVideoProps {
  enableAudio?: boolean;
}

/**
 * 《假如地球上所有的冰川一夜融化》9:16 主合成
 * - 第 0–8 帧定格 9:16 海报封面
 * - 第 8–14 帧平稳溶解进入正文 Title Card
 */
export const GlacierMeltVideo: React.FC<GlacierMeltVideoProps> = ({ enableAudio = true }) => {
  const frame = useCurrentFrame();
  const coverOpacity = frame < 8 ? 1 : frame < 15 ? clamp01(1 - (frame - 8) / 6) : 0;

  return (
    <div
      style={{
        width: GM_WIDTH,
        height: GM_HEIGHT,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: GLACIER_PALETTE.bgVoid,
      }}
    >
      {enableAudio ? <Audio src={staticFile('audio/glacier-melt-mix.wav')} /> : null}
      <GlacierMeltCanvas />
      <GlacierMeltHUD />
      {coverOpacity > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: coverOpacity, pointerEvents: 'none' }}>
          <GlacierMeltCover variant="9x16" />
        </div>
      ) : null}
    </div>
  );
};
