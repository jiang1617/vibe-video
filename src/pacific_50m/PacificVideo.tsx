import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PF_COLORS, PF_DURATION_SEC } from './constants';
import { PacificCanvas } from './PacificCanvas';
import { PacificCover } from './PacificCover';
import { PacificHUD } from './PacificHUD';

export interface PacificVideoProps {
  enableAudio?: boolean;
}

export const PacificVideo: React.FC<PacificVideoProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // Frame 0 Cover Hold (0.00-0.28s) + Smooth Dissolve (0.28-0.45s) inside initial silence window
  const coverHoldSec = 0.28;
  const coverFadeEndSec = 0.45;
  const coverOpacity =
    sec <= coverHoldSec
      ? 1
      : sec < coverFadeEndSec
        ? Math.max(0, 1 - (sec - coverHoldSec) / (coverFadeEndSec - coverHoldSec))
        : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: PF_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('pacific_50m_audio.wav')}
          volume={(f) => {
            const t = f / fps;
            const fadeIn = Math.min(1, t / 0.08);
            const fadeOut = Math.min(
              1,
              Math.max(0, (PF_DURATION_SEC - t) / 0.25)
            );
            return 0.98 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <PacificCanvas sec={sec} />
      <PacificHUD sec={sec} />
      <Sequence from={0} durationInFrames={15}>
        <AbsoluteFill style={{ opacity: coverOpacity, pointerEvents: 'none' }}>
          <PacificCover variant="16x9" />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
