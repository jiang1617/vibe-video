import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { KejuCanvas } from './KejuCanvas';
import { KejuHUD } from './KejuHUD';

export interface KejuVideoProps {
  enableAudio?: boolean;
}

export const KejuVideo: React.FC<KejuVideoProps> = ({ enableAudio = true }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const fadeInFrames = Math.round(0.15 * fps);
  const fadeOutFrames = Math.round(1.5 * fps);

  const volume = interpolate(
    frame,
    [0, fadeInFrames, durationInFrames - fadeOutFrames, durationInFrames],
    [0, 0.82, 0.82, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#050814' }}>
      <KejuCanvas />
      <KejuHUD />
      {enableAudio && (
        <Audio src={staticFile('keju_bgm.wav')} volume={volume} />
      )}
    </AbsoluteFill>
  );
};
