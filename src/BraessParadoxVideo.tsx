import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EndCard } from './components/EndCard';
import { NetworkCanvas } from './components/NetworkCanvas';
import { SubtitleOverlay } from './components/SubtitleOverlay';
import { TelemetryHUD } from './components/TelemetryHUD';
import { COLORS, DURATION_SECONDS, TOTAL_FRAMES } from './constants';
import {
  buildParticleTimeline,
  getNetworkMetricsAtTime,
} from './simulation/braessModel';

export type BraessParadoxProps = {
  enableAudio?: boolean;
};

export const BraessParadoxVideo: React.FC<BraessParadoxProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // Precompute deterministic particle trajectories once per render thread
  const timeline = useMemo(() => buildParticleTimeline(), []);
  const clampedFrame = Math.max(0, Math.min(TOTAL_FRAMES, frame));
  const particles = timeline[clampedFrame];
  const metrics = getNetworkMetricsAtTime(sec);

  // Act 6 dims the background simulation cleanly for the final contemplation card
  const dimFactor =
    sec >= 49.0 ? Math.max(0.24, 1 - ((sec - 49.0) / 1.4) * 0.76) : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bgVoid }}>
      {enableAudio && (
        <Audio
          src={staticFile('ambient.wav')}
          volume={(f) => {
            const t = f / fps;
            const fadeIn = Math.min(1, t / 2.5);
            const fadeOut = Math.min(1, Math.max(0, (DURATION_SECONDS - t) / 3.0));
            return 0.55 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <NetworkCanvas
        metrics={metrics}
        particles={particles}
        dimFactor={dimFactor}
      />
      <TelemetryHUD metrics={metrics} dimFactor={dimFactor} />
      <SubtitleOverlay sec={sec} />
      <EndCard sec={sec} />
    </AbsoluteFill>
  );
};
