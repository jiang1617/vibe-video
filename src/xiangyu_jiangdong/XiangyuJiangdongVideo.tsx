import React from 'react';
import { Audio, staticFile, useCurrentFrame } from 'remotion';

import { XY_HEIGHT, XY_WIDTH } from './constants';
import { clamp01 } from './motionEngine';
import { XiangyuJiangdongCanvas } from './XiangyuJiangdongCanvas';
import { XiangyuJiangdongCover } from './XiangyuJiangdongCover';
import { XiangyuJiangdongHUD } from './XiangyuJiangdongHUD';

export interface XiangyuJiangdongVideoProps {
  enableAudio?: boolean;
}

/**
 * 《假如项羽在垓下成功突围，退回江东》v9.0 历史推演 9:16 主合成
 * - 第 0–1 帧（0.06s）定格 9:16 海报封面供系统读取首帧，第 2–5 帧瞬间切入正片动作
 * - 第 0.12s 直出开腔，后置 3.2s 粒子聚字片名卡《重渡江东》
 */
export const XiangyuJiangdongVideo: React.FC<XiangyuJiangdongVideoProps> = ({ enableAudio = true }) => {
  const frame = useCurrentFrame();
  const coverOpacity = frame < 2 ? 1 : frame < 6 ? clamp01(1 - (frame - 2) / 4) : 0;

  return (
    <div
      style={{
        width: XY_WIDTH,
        height: XY_HEIGHT,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#120C0A',
      }}
    >
      {enableAudio ? <Audio src={staticFile('audio/xiangyu-jiangdong-mix.wav')} /> : null}
      <XiangyuJiangdongCanvas />
      <XiangyuJiangdongHUD />
      {coverOpacity > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: coverOpacity, pointerEvents: 'none' }}>
          <XiangyuJiangdongCover variant="9x16" />
        </div>
      ) : null}
    </div>
  );
};
