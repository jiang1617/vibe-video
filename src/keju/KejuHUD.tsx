import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  KEJU_ACTS,
  KEJU_COLORS,
  KEJU_DURATION_SEC,
  KEJU_SUBTITLES,
} from './constants';

function renderHighlightedZh(text: string, highlight?: string): React.ReactNode {
  if (!highlight || !text.includes(highlight)) {
    return text;
  }
  const idx = text.indexOf(highlight);
  const before = text.slice(0, idx);
  const after = text.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span
        style={{
          color: KEJU_COLORS.imperialGold,
          textShadow: '0 0 22px rgba(252, 211, 77, 0.50)',
        }}
      >
        {highlight}
      </span>
      {after}
    </>
  );
}

export const KejuHUD: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const activeAct =
    KEJU_ACTS.find((a) => sec >= a.startSec && sec < a.endSec) ??
    KEJU_ACTS[KEJU_ACTS.length - 1];

  const activeSub = KEJU_SUBTITLES.find(
    (s) => sec >= s.start && sec <= s.end
  );

  // Hide center-bottom annotation pill during Title Card (17.8..26.0s) & Closing Credits (321.8..330s)
  const hideBottomNote =
    (sec >= 17.8 && sec <= 26.0) || sec >= 321.8;

  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  const totalMins = Math.floor(KEJU_DURATION_SEC / 60);
  const totalSecs = Math.floor(KEJU_DURATION_SEC % 60);
  const timeStr = `${mins}:${secs.toString().padStart(2, '0')} / ${totalMins}:${totalSecs
    .toString()
    .padStart(2, '0')}`;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* TOP BAR: Left Watermark & Era Pill | Center 8-Act Progress Bar | Right Metric Readout */}
      <div
        style={{
          position: 'absolute',
          top: 24,
          left: 42,
          right: 42,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Left: @VibePlay + Current Era Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              fontFamily: '"JetBrains Mono", "Consolas", monospace',
              fontSize: 21,
              fontWeight: 700,
              color: 'rgba(226, 232, 240, 0.72)',
              letterSpacing: 0.6,
            }}
          >
            @VibePlay
          </span>
          <div
            style={{
              padding: '7px 16px',
              borderRadius: 10,
              background: 'rgba(12, 18, 38, 0.88)',
              border: '1.5px solid rgba(252, 211, 77, 0.45)',
              color: KEJU_COLORS.imperialGold,
              fontFamily: '"Noto Sans SC", "PingFang SC", sans-serif',
              fontSize: 20,
              fontWeight: 800,
            }}
          >
            {activeAct.eraTag}
          </div>
        </div>

        {/* Center: 8-Chapter Progress Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {KEJU_ACTS.map((act) => {
            const isPast = sec >= act.endSec;
            const isCurrent = sec >= act.startSec && sec < act.endSec;
            const progress = isPast
              ? 1
              : isCurrent
                ? (sec - act.startSec) / (act.endSec - act.startSec)
                : 0;

            return (
              <div
                key={act.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: 90,
                }}
              >
                <span
                  style={{
                    fontFamily: '"Noto Sans SC", "PingFang SC", sans-serif',
                    fontSize: 16,
                    fontWeight: isCurrent ? 800 : 600,
                    color: isCurrent
                      ? '#FFFFFF'
                      : isPast
                        ? KEJU_COLORS.imperialGold
                        : 'rgba(148, 163, 184, 0.68)',
                    marginBottom: 5,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {act.shortTitle}
                </span>
                <div
                  style={{
                    width: '100%',
                    height: 5,
                    borderRadius: 3,
                    background: 'rgba(51, 65, 85, 0.75)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.round(progress * 100)}%`,
                      height: '100%',
                      background: isCurrent ? '#38BDF8' : KEJU_COLORS.imperialGold,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Persistent Historical Metric Instrument */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '8px 18px',
            borderRadius: 12,
            background: 'rgba(12, 18, 38, 0.90)',
            border: '1.5px solid rgba(252, 211, 77, 0.38)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: KEJU_COLORS.textMuted,
                fontFamily: '"Noto Sans SC", sans-serif',
              }}
            >
              {activeAct.metricTitle}
            </span>
            <span
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: KEJU_COLORS.imperialGold,
                fontFamily: '"Noto Sans SC", sans-serif',
              }}
            >
              {activeAct.metricValue}
            </span>
          </div>
        </div>
      </div>

      {/* Y ≈ 72% (736px): Scene Annotation / Source Verification Strip */}
      {!hideBottomNote && (
        <div
          style={{
            position: 'absolute',
            top: 716,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              padding: '9px 28px',
              borderRadius: 999,
              background: 'rgba(10, 15, 34, 0.90)',
              border: '1.5px solid rgba(252, 211, 77, 0.36)',
              color: '#F1F5F9',
              fontFamily: '"Noto Sans SC", "PingFang SC", sans-serif',
              fontSize: 23,
              fontWeight: 700,
              letterSpacing: 0.4,
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
            }}
          >
            {activeAct.bottomNote}
          </div>
        </div>
      )}

      {/* Y ≈ 83–94%: Large Single-Line Bilingual Subtitle Band (52px Chinese + 27px English) */}
      {activeSub && (
        <div
          style={{
            position: 'absolute',
            bottom: 44,
            left: 70,
            right: 70,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            opacity: interpolate(
              sec,
              [
                activeSub.start,
                activeSub.start + 0.18,
                activeSub.end - 0.18,
                activeSub.end,
              ],
              [0, 1, 1, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            ),
            transform: `translateY(${interpolate(
              sec,
              [activeSub.start, activeSub.start + 0.2],
              [8, 0],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            )}px)`,
          }}
        >
          <div
            style={{
              fontFamily: '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
              fontSize: 52,
              fontWeight: 900,
              color: '#FFFFFF',
              lineHeight: 1.22,
              letterSpacing: 1.2,
              whiteSpace: 'nowrap',
              textShadow:
                '0 4px 18px rgba(0, 0, 0, 0.92), 0 1px 4px rgba(0, 0, 0, 0.95)',
            }}
          >
            {renderHighlightedZh(activeSub.zh, activeSub.highlight)}
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: '"Georgia", "Times New Roman", serif',
              fontStyle: 'italic',
              fontSize: 27,
              fontWeight: 500,
              color: 'rgba(203, 213, 225, 0.92)',
              letterSpacing: 0.4,
              whiteSpace: 'nowrap',
              textShadow: '0 2px 10px rgba(0, 0, 0, 0.90)',
            }}
          >
            {activeSub.en}
          </div>
        </div>
      )}

      {/* Bottom-Right Timestamp */}
      <div
        style={{
          position: 'absolute',
          bottom: 18,
          right: 36,
          fontFamily: '"JetBrains Mono", "Consolas", monospace',
          fontSize: 18,
          fontWeight: 600,
          color: 'rgba(148, 163, 184, 0.72)',
        }}
      >
        {timeStr}
      </div>
    </AbsoluteFill>
  );
};
