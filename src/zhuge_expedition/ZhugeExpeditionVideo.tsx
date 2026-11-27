import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';

import { ZG_HEIGHT, ZG_WIDTH } from './constants';
import { clamp01 } from './motionEngine';
import { ZhugeExpeditionCanvas } from './ZhugeExpeditionCanvas';
import { ZhugeExpeditionCover } from './ZhugeExpeditionCover';
import { ZhugeExpeditionHUD } from './ZhugeExpeditionHUD';

export interface ZhugeExpeditionVideoProps {
  enableAudio?: boolean;
}

/**
 * 《假如诸葛亮北伐成功》v9.0 历史推演 9:16 主合成
 * - 第 0–1 帧（0.06s）定格 9:16 海报封面供系统读取首帧，第 2–5 帧瞬间切入高燃剧场
 * - 第 0.12s 直出开腔，后置 3.2s 粒子聚字片名卡《北伐若成》
 */
export const ZhugeExpeditionVideo: React.FC<ZhugeExpeditionVideoProps> = ({ enableAudio = true }) => {
  const frame = useCurrentFrame();
  const coverOpacity = frame < 2 ? 1 : frame < 6 ? clamp01(1 - (frame - 2) / 4) : 0;

  return (
    <div
      style={{
        width: ZG_WIDTH,
        height: ZG_HEIGHT,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#120C0A',
      }}
    >
      {enableAudio ? <Audio src={staticFile('audio/zhuge-expedition-mix.wav')} /> : null}
      <ZhugeExpeditionCanvas />
      <ZhugeExpeditionHUD />
      {coverOpacity > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: coverOpacity, pointerEvents: 'none' }}>
          <ZhugeExpeditionCover variant="9x16" />
        </div>
      ) : null}
    </div>
  );
};
