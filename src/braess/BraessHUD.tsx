import React from 'react';
import {
  BRAESS_ANNOTATIONS,
  BRAESS_CHAPTERS,
  BRAESS_COLORS,
  BRAESS_DURATION_SEC,
  BRAESS_SUBTITLES,
} from './constants';

interface BraessHUDProps {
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
            color: BRAESS_COLORS.goldBright,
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

function getLiveTrafficMeter(sec: number): {
  statusText: string;
  driverText: string;
  driverColor: string;
} {
  if (sec < 21.0) {
    return {
      statusText: '以前 65分 · 现 81分',
      driverText: '越修反而越堵',
      driverColor: BRAESS_COLORS.crimson,
    };
  }
  if (sec < 56.0) {
    return {
      statusText: '各走一半 · 65 分钟',
      driverText: '修桥前平稳通勤',
      driverColor: BRAESS_COLORS.emerald,
    };
  }
  if (sec < 85.0) {
    return {
      statusText: '算盘 41分 -> 暴涨',
      driverText: '1分钟新桥诱饵',
      driverColor: BRAESS_COLORS.goldBright,
    };
  }
  if (sec < 98.0) {
    return {
      statusText: '全员挤爆 · 81 分钟',
      driverText: '两窄桥双倍阻塞',
      driverColor: BRAESS_COLORS.crimson,
    };
  }
  if (sec < 132.0) {
    return {
      statusText: '退回老路 · 85 分钟',
      driverText: '单退必亏 · 死锁',
      driverColor: BRAESS_COLORS.crimson,
    };
  }
  if (sec < 160.0) {
    return {
      statusText: '1969·1990·2005',
      driverText: '城市带头拆路',
      driverColor: BRAESS_COLORS.goldBright,
    };
  }
  if (sec < 168.0) {
    return {
      statusText: '拆桥后 · 65 分钟',
      driverText: '白赚回 16 分钟',
      driverColor: BRAESS_COLORS.emerald,
    };
  }
  if (sec < 202.0) {
    return {
      statusText: '微信大群 · 抄近道',
      driverText: '日常同款陷阱',
      driverColor: BRAESS_COLORS.orange,
    };
  }
  return {
    statusText: '删掉诱饵 · 自动畅通',
    driverText: '少即是多定律',
    driverColor: BRAESS_COLORS.emerald,
  };
}

export const BraessHUD: React.FC<BraessHUDProps> = ({ sec }) => {
  const activeChapter =
    BRAESS_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    BRAESS_CHAPTERS[BRAESS_CHAPTERS.length - 1];

  const activeSub = BRAESS_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = BRAESS_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );

  const meter = getLiveTrafficMeter(sec);

  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.25);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.25);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 8;
  }

  const isCleanOverlay = (sec >= 15.0 && sec <= 21.0) || sec >= 215.0;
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
        {/* Top-Left: Constant Watermark + Episode Tag */}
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
              backgroundColor: 'rgba(13, 19, 43, 0.86)',
              border: '1px solid rgba(252, 211, 77, 0.42)',
              fontFamily: '"Noto Sans SC", "JetBrains Mono", sans-serif',
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.04em',
              color: BRAESS_COLORS.goldBright,
              opacity: hudChromeAlpha,
            }}
          >
            {activeChapter.tag}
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
          {BRAESS_CHAPTERS.map((chap) => {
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
                  width: 112,
                }}
              >
                <span
                  style={{
                    fontSize: 18,
                    fontWeight: isActive ? 700 : 600,
                    color: isActive
                      ? BRAESS_COLORS.textMain
                      : isPast
                        ? BRAESS_COLORS.gold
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
                        ? BRAESS_COLORS.cyanBright
                        : BRAESS_COLORS.gold,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Top-Right: Colloquial Live Commute Meter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '8px 18px',
            borderRadius: 10,
            backgroundColor: BRAESS_COLORS.panelBg,
            border: `1px solid ${BRAESS_COLORS.panelBorder}`,
            fontFamily: '"Noto Sans SC", "JetBrains Mono", sans-serif',
            opacity: hudChromeAlpha,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#94A3B8' }}>
              全城耗时
            </span>
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: BRAESS_COLORS.goldBright,
              }}
            >
              {meter.statusText}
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
              路况拆解
            </span>
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: meter.driverColor,
              }}
            >
              {meter.driverText}
            </span>
          </div>
        </div>
      </div>

      {/* ZONE 3: Mobile-Readable Annotation Pill */}
      {activeNote && !isCleanOverlay && (
        <div
          style={{
            position: 'absolute',
            top: 718,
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
              backgroundColor: 'rgba(11, 16, 36, 0.90)',
              border: '1px solid rgba(252, 211, 77, 0.30)',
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

      {/* ZONE 4: Dedicated Bilingual Subtitle Band */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 290,
          background:
            'linear-gradient(to top, rgba(6, 7, 18, 0.98) 0%, rgba(6, 7, 18, 0.80) 58%, rgba(6, 7, 18, 0) 100%)',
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
                color: BRAESS_COLORS.textMain,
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
        {`${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')} / ${Math.floor(BRAESS_DURATION_SEC / 60)}:${String(BRAESS_DURATION_SEC % 60).padStart(2, '0')}`}
      </div>
    </div>
  );
};
