import React from 'react';
import {
  SA_ANNOTATIONS,
  SA_CHAPTERS,
  SA_COLORS,
  SA_DURATION_SEC,
  SA_SUBTITLES,
} from './constants';

interface SpringAutumnHUDProps {
  sec: number;
}

function renderHighlightedZh(text: string): React.ReactNode {
  const parts = text.split(/(「[^」]+」)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('「') && part.endsWith('」')) {
      return (
        <span
          key={idx}
          style={{
            color: SA_COLORS.goldBright,
            fontWeight: 700,
            padding: '0 4px',
          }}
        >
          {part.slice(1, -1)}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function getLiveEraMeter(sec: number): {
  eraTime: string;
  eraStatus: string;
  statusColor: string;
} {
  if (sec < 22) {
    return {
      eraTime: '前 770 — 前 221',
      eraStatus: '140国 → 1帝国',
      statusColor: SA_COLORS.goldBright,
    };
  }
  if (sec < 64) {
    return {
      eraTime: '前 770 — 前 476',
      eraStatus: '五霸轮流坐庄',
      statusColor: SA_COLORS.emerald,
    };
  }
  if (sec < 106) {
    return {
      eraTime: '前 453 — 前 386',
      eraStatus: '分晋代齐 · 铁犁',
      statusColor: SA_COLORS.orange,
    };
  }
  if (sec < 156) {
    return {
      eraTime: '前 356 — 前 307',
      eraStatus: '商鞅立木 · 胡服',
      statusColor: SA_COLORS.goldBright,
    };
  }
  if (sec < 208) {
    return {
      eraTime: '七雄外交混战',
      eraStatus: sec < 176 ? '合纵六国抗秦' : '连横逐个拆散',
      statusColor: sec < 176 ? SA_COLORS.goldBright : SA_COLORS.redBright,
    };
  }
  if (sec < 252) {
    return {
      eraTime: sec < 235 ? '前 260 年长平' : '前 230 — 前 221',
      eraStatus: sec < 235 ? '赵括败 · 白起封神' : '韩赵魏楚燕齐',
      statusColor: SA_COLORS.redBright,
    };
  }
  return {
    eraTime: '五百年精神遗产',
    eraStatus: '百家争鸣 · 一统',
    statusColor: SA_COLORS.emerald,
  };
}

export const SpringAutumnHUD: React.FC<SpringAutumnHUDProps> = ({ sec }) => {
  const activeChapter =
    SA_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    SA_CHAPTERS[SA_CHAPTERS.length - 1];

  const activeSub = SA_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = SA_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );

  const meter = getLiveEraMeter(sec);

  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.25);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.25);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 8;
  }

  const isCleanOverlay = (sec >= 15.1 && sec <= 22.0) || sec >= 288.0;
  const hudChromeAlpha = isCleanOverlay ? 0.2 : 1;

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
              backgroundColor: 'rgba(13, 18, 38, 0.86)',
              border: '1px solid rgba(252, 211, 77, 0.42)',
              fontFamily: '"Noto Sans SC", "JetBrains Mono", sans-serif',
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.04em',
              color: SA_COLORS.goldBright,
              opacity: hudChromeAlpha,
            }}
          >
            {activeChapter.eraTag}
          </span>
        </div>

        {/* 7-Chapter Timeline Rail */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            opacity: hudChromeAlpha,
          }}
        >
          {SA_CHAPTERS.map((chap) => {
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
                  width: 108,
                }}
              >
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: isActive ? 700 : 600,
                    color: isActive
                      ? SA_COLORS.textMain
                      : isPast
                        ? SA_COLORS.gold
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
                        ? SA_COLORS.cyanBright
                        : SA_COLORS.gold,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Top-Right Historical Coordinate Meter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '8px 18px',
            borderRadius: 10,
            backgroundColor: SA_COLORS.panelBg,
            border: `1px solid ${SA_COLORS.panelBorder}`,
            fontFamily: '"Noto Sans SC", "JetBrains Mono", sans-serif',
            opacity: hudChromeAlpha,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#94A3B8' }}>
              时间坐标
            </span>
            <span
              style={{
                fontSize: 19,
                fontWeight: 700,
                color: SA_COLORS.goldBright,
              }}
            >
              {meter.eraTime}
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
              核心局势
            </span>
            <span
              style={{
                fontSize: 19,
                fontWeight: 700,
                color: meter.statusColor,
              }}
            >
              {meter.eraStatus}
            </span>
          </div>
        </div>
      </div>

      {/* ZONE 3: Mobile-Readable Source Annotation Pill */}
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
              backgroundColor: 'rgba(11, 16, 36, 0.92)',
              border: '1px solid rgba(252, 211, 77, 0.34)',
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
            'linear-gradient(to top, rgba(6, 8, 18, 0.98) 0%, rgba(6, 8, 18, 0.80) 58%, rgba(6, 8, 18, 0) 100%)',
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
                color: SA_COLORS.textMain,
                textShadow: '0 4px 24px rgba(0, 0, 0, 0.95)',
              }}
            >
              {renderHighlightedZh(activeSub.zh)}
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

      {/* Timecode */}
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
        {`${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')} / ${Math.floor(SA_DURATION_SEC / 60)}:${String(SA_DURATION_SEC % 60).padStart(2, '0')}`}
      </div>
    </div>
  );
};
