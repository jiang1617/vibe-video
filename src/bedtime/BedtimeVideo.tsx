import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BedtimeCanvas } from './BedtimeCanvas';
import { BedtimeHUD } from './BedtimeHUD';
import { BEDTIME_COLORS, BEDTIME_DURATION_SEC } from './constants';

export interface BedtimeVideoProps {
  enableAudio?: boolean;
}

export const BedtimeVideo: React.FC<BedtimeVideoProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: BEDTIME_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('bedtime_bgm.wav')}
          volume={(f) => {
            const t = f / fps;
            // bedtime_bgm.wav 已由 prepare_bgm.py 对齐 225s（含 ~158s 无缝续接与结尾 3.8s 余弦淡出）
            const fadeIn = Math.min(1, t / 0.12);
            const fadeOut = Math.min(
              1,
              Math.max(0, (BEDTIME_DURATION_SEC - t) / 0.25)
            );
            return 0.82 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <BedtimeCanvas sec={sec} />
      <BedtimeHUD sec={sec} />
    </AbsoluteFill>
  );
};
