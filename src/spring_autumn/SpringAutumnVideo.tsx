import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SA_COLORS, SA_DURATION_SEC } from './constants';
import { SpringAutumnCanvas } from './SpringAutumnCanvas';
import { SpringAutumnHUD } from './SpringAutumnHUD';

export interface SpringAutumnVideoProps {
  enableAudio?: boolean;
}

export const SpringAutumnVideo: React.FC<SpringAutumnVideoProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: SA_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('spring_autumn_bgm.wav')}
          volume={(f) => {
            const t = f / fps;
            // spring_autumn_bgm.wav 已由 prepare_bgm.py 对齐 300s（含 ~158s 无缝续接与尾声余韵淡出）
            const fadeIn = Math.min(1, t / 0.12);
            const fadeOut = Math.min(
              1,
              Math.max(0, (SA_DURATION_SEC - t) / 0.25)
            );
            return 0.82 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <SpringAutumnCanvas sec={sec} />
      <SpringAutumnHUD sec={sec} />
    </AbsoluteFill>
  );
};
