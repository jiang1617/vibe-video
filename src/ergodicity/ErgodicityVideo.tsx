import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ERGO_COLORS, ERGO_DURATION_SEC } from './constants';
import { ErgodicityCanvas } from './ErgodicityCanvas';
import { ErgodicityHUD } from './ErgodicityHUD';

export type ErgodicityProps = {
  enableAudio?: boolean;
};

export const ErgodicityVideo: React.FC<ErgodicityProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: ERGO_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('ergodicity_bgm.wav')}
          volume={(f) => {
            const t = f / fps;
            const fadeIn = Math.min(1, t / 2.2);
            const fadeOut = Math.min(
              1,
              Math.max(0, (ERGO_DURATION_SEC - t) / 4.0)
            );
            return 0.62 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <ErgodicityCanvas sec={sec} />
      <ErgodicityHUD sec={sec} />
    </AbsoluteFill>
  );
};
