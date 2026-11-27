import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { SC_COLORS, SC_DURATION_SEC } from './constants';
import { SupercontinentCanvas } from './SupercontinentCanvas';
import { SupercontinentHUD } from './SupercontinentHUD';

export interface SupercontinentVideoProps {
  enableAudio?: boolean;
}

export const SupercontinentVideo: React.FC<SupercontinentVideoProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: SC_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('supercontinent_audio.wav')}
          volume={(f) => {
            const t = f / fps;
            const fadeIn = Math.min(1, t / 0.08);
            const fadeOut = Math.min(
              1,
              Math.max(0, (SC_DURATION_SEC - t) / 0.25)
            );
            return 0.98 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <SupercontinentCanvas sec={sec} />
      <SupercontinentHUD sec={sec} />
    </AbsoluteFill>
  );
};
