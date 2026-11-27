import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { RS_COLORS, RS_DURATION_SEC } from './constants';
import { RiversSwapCanvas } from './RiversSwapCanvas';
import { RiversSwapCover } from './RiversSwapCover';
import { RiversSwapHUD } from './RiversSwapHUD';

export interface RiversSwapVideoProps {
  enableAudio?: boolean;
}

export const RiversSwapVideo: React.FC<RiversSwapVideoProps> = ({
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
    <AbsoluteFill style={{ backgroundColor: RS_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('rivers_swap_audio.wav')}
          volume={(f) => {
            const t = f / fps;
            const fadeIn = Math.min(1, t / 0.08);
            const fadeOut = Math.min(
              1,
              Math.max(0, (RS_DURATION_SEC - t) / 0.25)
            );
            return 0.98 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <RiversSwapCanvas sec={sec} />
      <RiversSwapHUD sec={sec} />
      <Sequence from={0} durationInFrames={15}>
        <AbsoluteFill style={{ opacity: coverOpacity, pointerEvents: 'none' }}>
          <RiversSwapCover variant="9x16" />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
