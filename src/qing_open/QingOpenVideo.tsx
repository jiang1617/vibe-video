import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { QO_COLORS, QO_DURATION_SEC } from './constants';
import { QingOpenCanvas } from './QingOpenCanvas';
import { QingOpenCover } from './QingOpenCover';
import { QingOpenHUD } from './QingOpenHUD';

export interface QingOpenVideoProps {
  enableAudio?: boolean;
}

export const QingOpenVideo: React.FC<QingOpenVideoProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // Frame 0 cover hold (0.00-0.28s) + smooth dissolve into Act 1 inside the 0.45s pre-speech window
  const coverHoldSec = 0.28;
  const coverFadeEndSec = 0.45;
  const coverOpacity =
    sec <= coverHoldSec
      ? 1
      : sec < coverFadeEndSec
        ? Math.max(0, 1 - (sec - coverHoldSec) / (coverFadeEndSec - coverHoldSec))
        : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: QO_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('qing_open_audio.wav')}
          volume={(f) => {
            const t = f / fps;
            const fadeIn = Math.min(1, t / 0.08);
            const fadeOut = Math.min(
              1,
              Math.max(0, (QO_DURATION_SEC - t) / 0.25)
            );
            return 0.98 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <QingOpenCanvas sec={sec} />
      <QingOpenHUD sec={sec} />
      <Sequence from={0} durationInFrames={15}>
        <AbsoluteFill style={{ opacity: coverOpacity, pointerEvents: 'none' }}>
          <QingOpenCover variant="16x9" />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
