import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { GUOMAN_COLORS, clamp01 } from './constants';
import { AnimeEffectsCanvas } from './components/AnimeEffectsCanvas';
import { MangaTypography } from './components/MangaTypography';
import { ShotRenderer } from './components/ShotRenderer';
import { GUOMAN_DURATION_SEC } from './timeline';

export interface GuomanDemoVideoProps {
  enableAudio?: boolean;
}

export const GuomanDemoVideo: React.FC<GuomanDemoVideoProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // 开片 0.16s 极速闪黑揭幕，末尾 0.48s 优雅渐暗入墨黑
  const fadeInBlack = sec < 0.16 ? 1 - clamp01(sec / 0.16) : 0;
  const fadeOutBlack =
    sec > GUOMAN_DURATION_SEC - 0.48
      ? clamp01((sec - (GUOMAN_DURATION_SEC - 0.48)) / 0.48)
      : 0;
  const veilOpacity = Math.max(fadeInBlack, fadeOutBlack);

  return (
    <AbsoluteFill style={{ backgroundColor: GUOMAN_COLORS.bgInk }}>
      {enableAudio && (
        <Audio
          src={staticFile('guoman_demo/guoman_demo_audio.wav')}
          volume={(f) => {
            const t = f / fps;
            const fi = Math.min(1, t / 0.05);
            const fo = Math.min(1, Math.max(0, (GUOMAN_DURATION_SEC - t) / 0.18));
            return 0.98 * Math.min(fi, fo);
          }}
        />
      )}

      <ShotRenderer sec={sec} />
      <AnimeEffectsCanvas sec={sec} />
      <MangaTypography sec={sec} />

      {veilOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#050508',
            opacity: veilOpacity,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
