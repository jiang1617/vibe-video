import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ES_COLORS, ES_DURATION_SEC } from './constants';
import { EarthStopCanvas } from './EarthStopCanvas';
import { EarthStopHUD } from './EarthStopHUD';

export interface EarthStopVideoProps {
  enableAudio?: boolean;
}

export const EarthStopVideo: React.FC<EarthStopVideoProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: ES_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('earth_stop_bgm.wav')}
          volume={(f) => {
            const t = f / fps;
            const fadeIn = Math.min(1, t / 0.14);
            const fadeOut = Math.min(
              1,
              Math.max(0, (ES_DURATION_SEC - t) / 0.35)
            );
            return 0.85 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <EarthStopCanvas sec={sec} />
      <EarthStopHUD sec={sec} />
    </AbsoluteFill>
  );
};
