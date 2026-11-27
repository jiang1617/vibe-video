import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';

import { QL_HEIGHT, QL_WIDTH } from './constants';
import { clamp01 } from './motionEngine';
import { QinlingVanishCanvas } from './QinlingVanishCanvas';
import { QinlingVanishCover } from './QinlingVanishCover';
import { QinlingVanishHUD } from './QinlingVanishHUD';

export interface QinlingVanishVideoProps {
  enableAudio?: boolean;
}

/**
 * 《假如没有南北分界线的秦岭》v8.0 爆款紧凑版 9:16 主合成
 * - 第 0–1 帧（0.06s）极短定格 9:16 封面供系统首帧缩略图读取，第 2–5 帧瞬间切入正片动作
 * - 第 0.12s 人声直接开腔抛钩子（零静音等待，彻底杜绝滑走）
 * - 片名卡后置至前两句黄金钩子讲完后（仅 3.2s 粒子聚字爆发）
 */
export const QinlingVanishVideo: React.FC<QinlingVanishVideoProps> = ({ enableAudio = true }) => {
  const frame = useCurrentFrame();
  const coverOpacity = frame < 2 ? 1 : frame < 6 ? clamp01(1 - (frame - 2) / 4) : 0;

  return (
    <div
      style={{
        width: QL_WIDTH,
        height: QL_HEIGHT,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#0D1724',
      }}
    >
      {enableAudio ? <Audio src={staticFile('audio/qinling-vanish-mix.wav')} /> : null}
      <QinlingVanishCanvas />
      <QinlingVanishHUD />
      {coverOpacity > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: coverOpacity, pointerEvents: 'none' }}>
          <QinlingVanishCover variant="9x16" />
        </div>
      ) : null}
    </div>
  );
};
