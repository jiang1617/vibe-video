import React from 'react';
import { COLORS, SUBTITLES } from '../constants';

interface SubtitleOverlayProps {
  sec: number;
}

export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({ sec }) => {
  const cue = SUBTITLES.find((s) => sec >= s.startSec && sec <= s.endSec);
  if (!cue) return null;

  const fadeDuration = 0.35;
  const enterAlpha = Math.min(1, (sec - cue.startSec) / fadeDuration);
  const exitAlpha = Math.min(1, (cue.endSec - sec) / fadeDuration);
  const alpha = Math.max(0, Math.min(enterAlpha, exitAlpha));
  const translateY = (1 - enterAlpha) * 10;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        height: 185,
        background:
          'linear-gradient(to top, rgba(6, 8, 14, 0.94) 0%, rgba(6, 8, 14, 0.65) 55%, rgba(6, 8, 14, 0) 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingBottom: 42,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          opacity: alpha,
          transform: `translateY(${translateY}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          textAlign: 'center',
          maxWidth: 1200,
          padding: '0 40px',
        }}
      >
        <div
          style={{
            fontFamily:
              '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", "Inter", sans-serif',
            fontSize: 34,
            fontWeight: 500,
            letterSpacing: '0.06em',
            color: COLORS.textPrimary,
            textShadow: '0 2px 18px rgba(0, 0, 0, 0.85)',
          }}
        >
          {cue.zh}
        </div>
        <div
          style={{
            fontFamily: '"Inter", "Segoe UI", sans-serif',
            fontSize: 18,
            fontWeight: 400,
            letterSpacing: '0.04em',
            color: COLORS.slateLight,
          }}
        >
          {cue.en}
        </div>
      </div>
    </div>
  );
};
