import React from 'react';
import {
  ERGO_ANNOTATIONS,
  ERGO_CHAPTERS,
  ERGO_COLORS,
  ERGO_DURATION_SEC,
  ERGO_SUBTITLES,
} from './constants';

interface ErgodicityHUDProps {
  sec: number;
}

/**
 * Renders Chinese line with 「keyword」 segments highlighted in gold.
 */
function renderHighlightedZh(text: string): React.ReactNode {
  const parts = text.split(/(「[^」]+」)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('「') && part.endsWith('」')) {
      const inner = part.slice(1, -1);
      return (
        <span
          key={idx}
          style={{
            color: ERGO_COLORS.goldBright,
            fontWeight: 700,
            padding: '0 4px',
          }}
        >
          {inner}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function getRulerReadout(sec: number): {
  ensembleText: string;
  timeText: string;
  timeColor: string;
} {
  if (sec < 24) {
    return {
      ensembleText: '+5.0% / 轮',
      timeText: sec < 17.5 ? '?  待实测' : '-5.1% / 轮',
      timeColor: sec < 17.5 ? ERGO_COLORS.textMuted : ERGO_COLORS.crimson,
    };
  }
  if (sec < 88) {
    return {
      ensembleText: '+5.0% / 轮',
      timeText: '-5.1% / 轮',
      timeColor: ERGO_COLORS.crimson,
    };
  }
  if (sec < 136) {
    return {
      ensembleText: '59.4× (均值)',
      timeText: '0.01× (中位)',
      timeColor: ERGO_COLORS.crimson,
    };
  }
  if (sec < 180) {
    if (sec >= 166.5) {
      return {
        ensembleText: '2.68× (f=25%)',
        timeText: '1.64× (+0.62%/轮)',
        timeColor: ERGO_COLORS.emerald,
      };
    }
    if (sec >= 158) {
      return {
        ensembleText: '9.45× (f=50%)',
        timeText: '1.00× (0.00%/轮)',
        timeColor: ERGO_COLORS.cyanBright,
      };
    }
    return {
      ensembleText: '59.4× (f=100%)',
      timeText: '0.01× (-5.1%/轮)',
      timeColor: ERGO_COLORS.crimson,
    };
  }
  return {
    ensembleText: '群体平均 ≠ 个体',
    timeText: 'f* = 25% · 永不归零',
    timeColor: ERGO_COLORS.emerald,
  };
}

export const ErgodicityHUD: React.FC<ErgodicityHUDProps> = ({ sec }) => {
  const activeChapter =
    ERGO_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    ERGO_CHAPTERS[ERGO_CHAPTERS.length - 1];

  const activeSub = ERGO_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = ERGO_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );

  const ruler = getRulerReadout(sec);

  // Subtitle fade envelope
  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.28);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.28);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 8;
  }

  // Hide top ruler & progress rail cleanly during Act 2 Title Card & final citation card
  const hudChromeAlpha =
    sec >= 17.5 && sec <= 23.6
      ? 0.22
      : sec >= 206.0
        ? 0.25
        : 1;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily:
          '"Inter", "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif',
      }}
    >
      {/* ZONE 1: Top Header Band (y = 30..92) */}
      <div
        style={{
          position: 'absolute',
          top: 32,
          left: 56,
          right: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Top-Left: Constant Watermark + Era Tag */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span
            style={{
              fontFamily: '"JetBrains Mono", Consolas, monospace',
              fontSize: 14,
              fontWeight: 600,
              color: 'rgba(241, 245, 249, 0.45)',
              letterSpacing: '0.08em',
            }}
          >
            @VibePlay
          </span>
          <span
            style={{
              padding: '6px 14px',
              borderRadius: 6,
              backgroundColor: 'rgba(15, 23, 42, 0.72)',
              border: '1px solid rgba(229, 184, 91, 0.32)',
              fontFamily: '"JetBrains Mono", Consolas, monospace',
              fontSize: 13,
              fontWeight: 600,
              letterSpacing: '0.14em',
              color: ERGO_COLORS.gold,
              opacity: hudChromeAlpha,
            }}
          >
            {activeChapter.eraTag}
          </span>
        </div>

        {/* Top-Center: 7-Chapter Progress Rail */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            opacity: hudChromeAlpha,
          }}
        >
          {ERGO_CHAPTERS.map((chap) => {
            const isPast = sec >= chap.endSec;
            const isActive = sec >= chap.startSec && sec < chap.endSec;
            const span = chap.endSec - chap.startSec;
            const pct = isPast
              ? 100
              : isActive
                ? ((sec - chap.startSec) / span) * 100
                : 0;
            return (
              <div
                key={chap.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 5,
                  width: 82,
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: isActive ? 700 : 500,
                    color: isActive
                      ? ERGO_COLORS.textPrimary
                      : isPast
                        ? ERGO_COLORS.gold
                        : 'rgba(148, 163, 184, 0.45)',
                    letterSpacing: '0.08em',
                  }}
                >
                  {chap.nameZh}
                </span>
                <div
                  style={{
                    width: '100%',
                    height: 3,
                    borderRadius: 2,
                    backgroundColor: 'rgba(148, 163, 184, 0.16)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      backgroundColor: isActive
                        ? ERGO_COLORS.cyanBright
                        : ERGO_COLORS.gold,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Top-Right: Persistent Dual-Track "Ruler" Instrument */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            padding: '8px 18px',
            borderRadius: 10,
            backgroundColor: ERGO_COLORS.glassBg,
            border: `1px solid ${ERGO_COLORS.glassBorder}`,
            fontFamily: '"JetBrains Mono", Consolas, monospace',
            opacity: hudChromeAlpha,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 10, color: ERGO_COLORS.textMuted }}>
              集合平均 ENSEMBLE
            </span>
            <span
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: ERGO_COLORS.gold,
              }}
            >
              {ruler.ensembleText}
            </span>
          </div>
          <div
            style={{
              width: 1,
              height: 28,
              backgroundColor: 'rgba(148, 163, 184, 0.2)',
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontSize: 10, color: ERGO_COLORS.textMuted }}>
              时间轨迹 TIME PATH
            </span>
            <span
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: ruler.timeColor,
              }}
            >
              {ruler.timeText}
            </span>
          </div>
        </div>
      </div>

      {/* ZONE 3: Annotation Strip (y ≈ 756) */}
      {activeNote && (
        <div
          style={{
            position: 'absolute',
            top: 748,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              padding: '5px 18px',
              borderRadius: 999,
              backgroundColor: 'rgba(11, 16, 36, 0.72)',
              border: '1px solid rgba(148, 163, 184, 0.16)',
              fontFamily: '"JetBrains Mono", "PingFang SC", monospace',
              fontSize: 14,
              color: 'rgba(203, 213, 225, 0.85)',
              letterSpacing: '0.04em',
            }}
          >
            {activeNote.text}
          </div>
        </div>
      )}

      {/* ZONE 4: Dedicated Bilingual Subtitle Band (y ≈ 830..1045) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 225,
          background:
            'linear-gradient(to top, rgba(5, 6, 15, 0.96) 0%, rgba(5, 6, 15, 0.72) 56%, rgba(5, 6, 15, 0) 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: 46,
        }}
      >
        {activeSub && (
          <div
            style={{
              opacity: subAlpha,
              transform: `translateY(${subDriftY}px)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              textAlign: 'center',
              maxWidth: 1380,
              padding: '0 48px',
            }}
          >
            <div
              style={{
                fontFamily:
                  '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
                fontSize: 40,
                fontWeight: 700,
                letterSpacing: '0.05em',
                color: ERGO_COLORS.textPrimary,
                textShadow: '0 3px 20px rgba(0, 0, 0, 0.9)',
              }}
            >
              {renderHighlightedZh(activeSub.zh)}
            </div>
            <div
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontStyle: 'italic',
                fontSize: 21,
                fontWeight: 400,
                letterSpacing: '0.03em',
                color: ERGO_COLORS.textMuted,
              }}
            >
              {activeSub.en}
            </div>
          </div>
        )}
      </div>

      {/* Subtle bottom-right timecode */}
      <div
        style={{
          position: 'absolute',
          bottom: 18,
          right: 36,
          fontFamily: '"JetBrains Mono", Consolas, monospace',
          fontSize: 12,
          color: 'rgba(148, 163, 184, 0.35)',
        }}
      >
        {`${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')} / ${Math.floor(ERGO_DURATION_SEC / 60)}:${String(ERGO_DURATION_SEC % 60).padStart(2, '0')}`}
      </div>
    </div>
  );
};
