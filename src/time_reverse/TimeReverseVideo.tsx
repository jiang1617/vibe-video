import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';

import { TR_HEIGHT, TR_WIDTH } from './constants';
import { clamp01 } from './motionEngine';
import { TimeReverseCanvas } from './TimeReverseCanvas';
import { TimeReverseCover } from './TimeReverseCover';
import { TimeReverseHUD } from './TimeReverseHUD';

export interface TimeReverseVideoProps {
  enableAudio?: boolean;
}

/**
 * 《假如时间真的可以倒流》v10.1 抖音全面屏安全区 9:16 主合成
 * - 第 0–1 帧锁定 9:16 防裁切海报封面，第 2–5 帧顺滑溶解切入正片
 * - 第 0.12s 直出开腔，后置 3.2s 粒子聚字片名卡《逆流之箭》
 */
export const TimeReverseVideo: React.FC<TimeReverseVideoProps> = ({ enableAudio = true }) => {
  const frame = useCurrentFrame();
  const coverOpacity = frame < 2 ? 1 : frame < 6 ? clamp01(1 - (frame - 2) / 4) : 0;

  return (
    <div
      style={{
        width: TR_WIDTH,
        height: TR_HEIGHT,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#090D16',
      }}
    >
      {enableAudio ? <Audio src={staticFile('audio/time-reverse-mix.wav')} /> : null}
      <TimeReverseCanvas />
      <TimeReverseHUD />
      {coverOpacity > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: coverOpacity, pointerEvents: 'none' }}>
          <TimeReverseCover variant="9x16" />
        </div>
      ) : null}
    </div>
  );
};
