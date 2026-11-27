import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TM_COLORS, TM_DURATION_SEC } from './constants';
import { ThreeMoonsCanvas } from './ThreeMoonsCanvas';
import { ThreeMoonsHUD } from './ThreeMoonsHUD';

export interface ThreeMoonsVideoProps {
  enableAudio?: boolean;
}

export const ThreeMoonsVideo: React.FC<ThreeMoonsVideoProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: TM_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('three_moons_audio.wav')}
          volume={(f) => {
            const t = f / fps;
            const fadeIn = Math.min(1, t / 0.08);
            const fadeOut = Math.min(
              1,
              Math.max(0, (TM_DURATION_SEC - t) / 0.25)
            );
            return 0.98 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <ThreeMoonsCanvas sec={sec} />
      <ThreeMoonsHUD sec={sec} />
    </AbsoluteFill>
  );
};
