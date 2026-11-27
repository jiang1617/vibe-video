import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { RITUAL_COLORS, RITUAL_DURATION_SEC } from './constants';
import { RitualsCanvas } from './RitualsCanvas';
import { RitualsHUD } from './RitualsHUD';

export type RitualsVideoProps = {
  enableAudio?: boolean;
};

export const RitualsVideo: React.FC<RitualsVideoProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: RITUAL_COLORS.bgDeep }}>
      {enableAudio && (
        <Audio
          src={staticFile('rituals_bgm.wav')}
          volume={(f) => {
            const t = f / fps;
            // rituals_bgm.wav 已由 prepare_bgm.py 严格对齐 240s（含无缝循环续接与结尾 3.8s 余弦淡出）；
            // 此处仅保留极短防爆音起音与兜底保护，完整呈现开场电钢前奏的温暖氛围
            const fadeIn = Math.min(1, t / 0.12);
            const fadeOut = Math.min(
              1,
              Math.max(0, (RITUAL_DURATION_SEC - t) / 0.25)
            );
            return 0.82 * Math.min(fadeIn, fadeOut);
          }}
        />
      )}
      <RitualsCanvas sec={sec} />
      <RitualsHUD sec={sec} />
    </AbsoluteFill>
  );
};
