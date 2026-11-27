import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BraessCanvas } from './BraessCanvas';
import { BraessHUD } from './BraessHUD';
import { BRAESS_COLORS, BRAESS_DURATION_SEC } from './constants';

export interface BraessNewVideoProps {
  enableAudio?: boolean;
}

export const BraessNewVideo: React.FC<BraessNewVideoProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: BRAESS_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('braess_bgm.wav')}
          volume={(f) => {
            const t = f / fps;
            // braess_bgm.wav 已由 prepare_bgm.py 对齐 225s（含 ~158s 无缝续接与结尾 3.8s 余弦淡出）
            const fadeIn = Math.min(1, t / 0.12);
            const fadeOut = Math.min(
              1,
              Math.max(0, (BRAESS_DURATION_SEC - t) / 0.25)
            );
            return 0.82 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <BraessCanvas sec={sec} />
      <BraessHUD sec={sec} />
    </AbsoluteFill>
  );
};
