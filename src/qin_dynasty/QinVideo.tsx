import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { QN_COLORS, QN_DURATION_SEC } from './constants';
import { QinCanvas } from './QinCanvas';
import { QinCover } from './QinCover';
import { QinHUD } from './QinHUD';

export interface QinVideoProps {
  enableAudio?: boolean;
}

export const QinVideo: React.FC<QinVideoProps> = ({ enableAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // Opening Frame 0 cover hold (0.00-0.28s) + smooth dissolve into Act 1 inside the 0.45s pre-speech window
  const coverHoldSec = 0.28;
  const coverFadeEndSec = 0.45;
  const coverOpacity =
    sec <= coverHoldSec
      ? 1
      : sec < coverFadeEndSec
        ? Math.max(0, 1 - (sec - coverHoldSec) / (coverFadeEndSec - coverHoldSec))
        : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: QN_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('qin_audio.wav')}
          volume={(f) => {
            const t = f / fps;
            const fadeIn = Math.min(1, t / 0.08);
            const fadeOut = Math.min(
              1,
              Math.max(0, (QN_DURATION_SEC - t) / 0.25)
            );
            return 0.98 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <QinCanvas sec={sec} />
      <QinHUD sec={sec} />
      <Sequence from={0} durationInFrames={15}>
        <AbsoluteFill style={{ opacity: coverOpacity, pointerEvents: 'none' }}>
          <QinCover variant="16x9" />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
