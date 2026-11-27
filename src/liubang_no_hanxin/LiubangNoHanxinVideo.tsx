import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';

import { LB_HEIGHT, LB_WIDTH } from './constants';
import { clamp01 } from './motionEngine';
import { LiubangNoHanxinCanvas } from './LiubangNoHanxinCanvas';
import { LiubangNoHanxinCover } from './LiubangNoHanxinCover';
import { LiubangNoHanxinHUD } from './LiubangNoHanxinHUD';

export interface LiubangNoHanxinVideoProps {
  enableAudio?: boolean;
}

/**
 * 《假如刘邦没有遇到韩信》v10.0 历史推演 9:16 主合成
 * - 第 0–1 帧锁定 9:16 实测 DEM 海报封面，第 2–5 帧顺滑溶解切入正片
 * - 第 0.12s 直出开腔，后置 3.2s 粒子聚字片名卡《无信之汉》
 */
export const LiubangNoHanxinVideo: React.FC<LiubangNoHanxinVideoProps> = ({ enableAudio = true }) => {
  const frame = useCurrentFrame();
  const coverOpacity = frame < 2 ? 1 : frame < 6 ? clamp01(1 - (frame - 2) / 4) : 0;

  return (
    <div
      style={{
        width: LB_WIDTH,
        height: LB_HEIGHT,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#0B121D',
      }}
    >
      {enableAudio ? <Audio src={staticFile('audio/liubang-no-hanxin-mix.wav')} /> : null}
      <LiubangNoHanxinCanvas />
      <LiubangNoHanxinHUD />
      {coverOpacity > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: coverOpacity, pointerEvents: 'none' }}>
          <LiubangNoHanxinCover variant="9x16" />
        </div>
      ) : null}
    </div>
  );
};
