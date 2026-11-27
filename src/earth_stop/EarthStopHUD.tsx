import React from 'react';
import {
  ES_ANNOTATIONS,
  ES_CHAPTERS,
  ES_COLORS,
  ES_DURATION_SEC,
  ES_SUBTITLES,
} from './constants';

interface EarthStopHUDProps {
  sec: number;
}

function renderHighlightedZh(text: string, highlight?: string): React.ReactNode {
  if (!highlight) return text;
  const idx = text.indexOf(highlight);
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const after = text.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span
        style={{
          color: ES_COLORS.sunGold,
          fontWeight: 800,
          padding: '0 3px',
        }}
      >
        {highlight}
      </span>
      {after}
    </>
  );
}

function getTelemetryMeter(sec: number): {
  spinSpeed: string;
  stateLabel: string;
  stateColor: string;
} {
  if (sec < 12.5) {
    return {
      spinSpeed: '1,670 km/h',
      stateLabel: '高速正常自转',
      stateColor: ES_COLORS.oceanCyan,
    };
  }
  if (sec < 22.0) {
    return {
      spinSpeed: '0 km/h（急刹）',
      stateLabel: '地壳瞬间锁死',
      stateColor: ES_COLORS.dangerRed,
    };
  }
  if (sec < 60.0) {
    return {
      spinSpeed: '0 km/h（地面）',
      stateLabel: '地表 465 m/s 东飞',
      stateColor: ES_COLORS.dangerRed,
    };
  }
  if (sec < 96.0) {
    return {
      spinSpeed: 'T + 00:01:00',
      stateLabel: '超音速风墙 + 海啸',
      stateColor: ES_COLORS.dangerRed,
    };
  }
  if (sec < 138.0) {
    return {
      spinSpeed: 'T + 06:00:00',
      stateLabel: '两极成海 · 赤道隆陆',
      stateColor: ES_COLORS.oceanCyan,
    };
  }
  if (sec < 178.0) {
    return {
      spinSpeed: 'T + 18:00:00',
      stateLabel: sec >= 162 ? '地磁盾崩塌中' : '极昼极夜冰火天',
      stateColor: ES_COLORS.solarAmber,
    };
  }
  if (sec < 198.0) {
    return {
      spinSpeed: sec >= 181.5 ? '24:00:00 重启' : '23:59:59 倒数',
      stateLabel: sec >= 181.5 ? '反向急刹二次崩盘' : '黎明幻觉前夕',
      stateColor: ES_COLORS.dangerRed,
    };
  }
  if (sec < 218.0) {
    return {
      spinSpeed: '缓慢停转假设',
      stateLabel: '半年昼 / 半年夜',
      stateColor: ES_COLORS.iceBlue,
    };
  }
  return {
    spinSpeed: '1,670 km/h',
    stateLabel: '安稳旋转至今',
    stateColor: ES_COLORS.safeGreen,
  };
}

export const EarthStopHUD: React.FC<EarthStopHUDProps> = ({ sec }) => {
  const activeChapter =
    ES_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    ES_CHAPTERS[ES_CHAPTERS.length - 1];

  const activeSub = ES_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = ES_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );
  const meter = getTelemetryMeter(sec);

  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.25);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.25);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 8;
  }

  const isCleanOverlay = (sec >= 14.8 && sec <= 22.0) || sec >= 230.0;
  const hudChromeAlpha = isCleanOverlay ? 0.22 : 1;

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
      {/* ZONE 1: Top Header Band */}
      <div
        style={{
          position: 'absolute',
          top: 24,
          left: 44,
          right: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              fontFamily: '"JetBrains Mono", Consolas, monospace',
              fontSize: 19,
              fontWeight: 600,
              color: 'rgba(241, 245, 249, 0.58)',
              letterSpacing: '0.06em',
            }}
          >
            @VibePlay
          </span>
          <span
            style={{
              padding: '7px 14px',
              borderRadius: 6,
              backgroundColor: 'rgba(8, 13, 30, 0.86)',
              border: '1px solid rgba(125, 211, 252, 0.36)',
              fontFamily: '"Noto Sans SC", "JetBrains Mono", sans-serif',
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.04em',
              color: ES_COLORS.sunGold,
              opacity: hudChromeAlpha,
            }}
          >
            {activeChapter.eraTag}
          </span>
        </div>

        {/* 6-Chapter Timeline Rail */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            opacity: hudChromeAlpha,
          }}
        >
          {ES_CHAPTERS.map((chap) => {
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
                  gap: 6,
                  width: 118,
                }}
              >
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: isActive ? 700 : 600,
                    color: isActive
                      ? ES_COLORS.textMain
                      : isPast
                        ? ES_COLORS.sunGold
                        : 'rgba(203, 213, 225, 0.65)',
                    letterSpacing: '0.03em',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {chap.title}
                </span>
                <div
                  style={{
                    width: '100%',
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: 'rgba(148, 163, 184, 0.22)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      backgroundColor: isActive
                        ? ES_COLORS.oceanCyan
                        : ES_COLORS.sunGold,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Top-Right Planetary Telemetry Meter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '8px 18px',
            borderRadius: 10,
            backgroundColor: ES_COLORS.panelBg,
            border: `1px solid ${ES_COLORS.panelBorder}`,
            fontFamily: '"Noto Sans SC", "JetBrains Mono", sans-serif',
            opacity: hudChromeAlpha,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#94A3B8' }}>
              地表状态 / 时刻
            </span>
            <span
              style={{
                fontSize: 19,
                fontWeight: 700,
                color: ES_COLORS.sunGold,
              }}
            >
              {meter.spinSpeed}
            </span>
          </div>
          <div
            style={{
              width: 1,
              height: 36,
              backgroundColor: 'rgba(148, 163, 184, 0.24)',
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#94A3B8' }}>
              物理警报
            </span>
            <span
              style={{
                fontSize: 19,
                fontWeight: 700,
                color: meter.stateColor,
              }}
            >
              {meter.stateLabel}
            </span>
          </div>
        </div>
      </div>

      {/* ZONE 3: Mobile-Readable Physical Source Annotation Pill */}
      {activeNote && !isCleanOverlay && (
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
              padding: '8px 26px',
              borderRadius: 999,
              backgroundColor: 'rgba(8, 13, 30, 0.90)',
              border: '1px solid rgba(125, 211, 252, 0.34)',
              fontFamily: '"Noto Sans SC", "PingFang SC", sans-serif',
              fontSize: 23,
              fontWeight: 600,
              color: '#E2E8F0',
              letterSpacing: '0.03em',
            }}
          >
            {activeNote.text}
          </div>
        </div>
      )}

      {/* ZONE 4: Dedicated Mobile-Clear Bilingual Subtitles */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 290,
          background:
            'linear-gradient(to top, rgba(4, 7, 18, 0.98) 0%, rgba(4, 7, 18, 0.80) 58%, rgba(4, 7, 18, 0) 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: 62,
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
              maxWidth: 1680,
              padding: '0 40px',
            }}
          >
            <div
              style={{
                fontFamily:
                  '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
                fontSize: 52,
                fontWeight: 700,
                letterSpacing: '0.04em',
                color: ES_COLORS.textMain,
                textShadow: '0 4px 24px rgba(0, 0, 0, 0.95)',
              }}
            >
              {renderHighlightedZh(activeSub.zh, activeSub.highlight)}
            </div>
            <div
              style={{
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontStyle: 'italic',
                fontSize: 27,
                fontWeight: 400,
                letterSpacing: '0.02em',
                color: '#CBD5E1',
                textShadow: '0 2px 14px rgba(0, 0, 0, 0.9)',
              }}
            >
              {activeSub.en}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Right Subtle Timecode */}
      <div
        style={{
          position: 'absolute',
          bottom: 22,
          right: 40,
          fontFamily: '"JetBrains Mono", Consolas, monospace',
          fontSize: 17,
          fontWeight: 600,
          color: 'rgba(203, 213, 225, 0.55)',
        }}
      >
        {`${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')} / ${Math.floor(ES_DURATION_SEC / 60)}:${String(ES_DURATION_SEC % 60).padStart(2, '0')}`}
      </div>
    </div>
  );
};
