import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { D25_COLORS, D25_DURATION_SEC } from './constants';
import { Day25hCanvas } from './Day25hCanvas';
import { Day25hCover } from './Day25hCover';
import { Day25hHUD } from './Day25hHUD';

export interface Day25hVideoProps {
  enableAudio?: boolean;
}

export const Day25hVideo: React.FC<Day25hVideoProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // Frame 0 Cover Hold (0.00-0.28s) + Smooth Dissolve (0.28-0.45s) inside initial 0.45s silence
  const coverHoldSec = 0.28;
  const coverFadeEndSec = 0.45;
  const coverOpacity =
    sec <= coverHoldSec
      ? 1
      : sec < coverFadeEndSec
        ? Math.max(0, 1 - (sec - coverHoldSec) / (coverFadeEndSec - coverHoldSec))
        : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: D25_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('day25h_audio.wav')}
          volume={(f) => {
            const t = f / fps;
            const fadeIn = Math.min(1, t / 0.08);
            const fadeOut = Math.min(
              1,
              Math.max(0, (D25_DURATION_SEC - t) / 0.25)
            );
            return 0.98 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <Day25hCanvas sec={sec} />
      <Day25hHUD sec={sec} />
      <Sequence from={0} durationInFrames={15}>
        <AbsoluteFill style={{ opacity: coverOpacity, pointerEvents: 'none' }}>
          <Day25hCover variant="9x16" />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
