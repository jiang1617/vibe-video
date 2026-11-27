import React from 'react';
import {
  RITUAL_ANNOTATIONS,
  RITUAL_CHAPTERS,
  RITUAL_COLORS,
  RITUAL_DURATION_SEC,
  RITUAL_SUBTITLES,
} from './constants';
import { COMMUNE_SIM, KURAMOTO_SIM } from './simulation';

interface RitualsHUDProps {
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
            color: RITUAL_COLORS.goldBright,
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

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function getPersistentRuler(sec: number): {
  axisText: string;
  coherenceText: string;
  coherenceColor: string;
} {
  if (sec < 22) {
    return {
      axisText: '隔海 > 10,000 km',
      coherenceText: sec < 16 ? '独立同步度: 高' : '跨文明普世收敛',
      coherenceColor: RITUAL_COLORS.goldBright,
    };
  }
  if (sec < 56) {
    return {
      axisText: sec < 44.7 ? '黄赤交角 23.4°' : '休止坍塌 ≈ 34.5°',
      coherenceText: sec < 44.7 ? '天文周期锁定' : '重力几何锁定',
      coherenceColor: RITUAL_COLORS.cyanBright,
    };
  }
  if (sec < 90) {
    return {
      axisText: sec < 84.4 ? '内海 0 vs 外海 100%' : '95,000 BP 红赭石',
      coherenceText: sec < 66.4 ? '先神庙 · 后农业' : '焦虑触发仪式',
      coherenceColor: RITUAL_COLORS.ochre,
    };
  }
  if (sec < 122) {
    return {
      axisText: '1909 范·热内普',
      coherenceText:
        sec < 105.8
          ? '阶段 ① 分离'
          : sec < 113.2
            ? '阶段 ② 阈限交融'
            : '阶段 ③ 聚合重生',
      coherenceColor:
        sec < 105.8
          ? RITUAL_COLORS.cyanBright
          : sec < 113.2
            ? RITUAL_COLORS.goldBright
            : RITUAL_COLORS.emerald,
    };
  }
  if (sec < 160) {
    if (sec >= 145.5) {
      const simNorm = clamp01((sec - 145.5) / 12.8);
      const stepIdx = Math.min(
        KURAMOTO_SIM.steps,
        Math.floor(simNorm * KURAMOTO_SIM.steps)
      );
      const rVal = KURAMOTO_SIM.orderR[stepIdx];
      return {
        axisText: '48 节点鼓点振子',
        coherenceText: `同步 R = ${rVal.toFixed(2)}`,
        coherenceColor: rVal > 0.7 ? RITUAL_COLORS.emerald : RITUAL_COLORS.goldBright,
      };
    }
    return {
      axisText: '2011 PNAS (N=38)',
      coherenceText: '亲友心率毫秒同步',
      coherenceColor: RITUAL_COLORS.cyanBright,
    };
  }
  if (sec < 204) {
    if (sec >= 182.5) {
      const simNorm = clamp01((sec - 182.8) / 9.2);
      const roundIdx = Math.min(
        COMMUNE_SIM.totalRounds,
        Math.floor(simNorm * COMMUNE_SIM.totalRounds)
      );
      const aPct = COMMUNE_SIM.noRitual[roundIdx].coopPct;
      const bPct = COMMUNE_SIM.costlyRitual[roundIdx].coopPct;
      return {
        axisText: `24 代演化 · Gen ${roundIdx}`,
        coherenceText: `${aPct}% vs ${bPct}% 合作率`,
        coherenceColor: RITUAL_COLORS.emerald,
      };
    }
    return {
      axisText: '83 公社 (25 vs 5 yr)',
      coherenceText: '昂贵信号防搭便车',
      coherenceColor: RITUAL_COLORS.goldBright,
    };
  }
  return {
    axisText: '100,000 年社会协议',
    coherenceText: '节拍共振 · 代价验真',
    coherenceColor: RITUAL_COLORS.emerald,
  };
}

export const RitualsHUD: React.FC<RitualsHUDProps> = ({ sec }) => {
  const activeChapter =
    RITUAL_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    RITUAL_CHAPTERS[RITUAL_CHAPTERS.length - 1];

  const activeSub = RITUAL_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = RITUAL_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );

  const ruler = getPersistentRuler(sec);

  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.28);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.28);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 8;
  }

  const hudChromeAlpha =
    sec >= 15.8 && sec <= 22.0
      ? 0.22
      : sec >= 224.5
        ? 0.28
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
        {/* Top-Left: Constant Watermark + Era Tag */}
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
              backgroundColor: 'rgba(13, 18, 38, 0.84)',
              border: '1px solid rgba(229, 184, 91, 0.42)',
              fontFamily: '"JetBrains Mono", Consolas, monospace',
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.08em',
              color: RITUAL_COLORS.goldBright,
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
          {RITUAL_CHAPTERS.map((chap) => {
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
                      ? RITUAL_COLORS.textMain
                      : isPast
                        ? RITUAL_COLORS.gold
                        : 'rgba(203, 213, 225, 0.65)',
                    letterSpacing: '0.04em',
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
                        ? RITUAL_COLORS.cyanBright
                        : RITUAL_COLORS.gold,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Top-Right: Persistent Cross-Cultural Coherence Instrument */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '8px 18px',
            borderRadius: 10,
            backgroundColor: RITUAL_COLORS.panelBg,
            border: `1px solid ${RITUAL_COLORS.panelBorder}`,
            fontFamily: '"JetBrains Mono", Consolas, monospace',
            opacity: hudChromeAlpha,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: '#94A3B8' }}>
              物理与实证 ANCHOR
            </span>
            <span
              style={{
                fontSize: 21,
                fontWeight: 700,
                color: RITUAL_COLORS.goldBright,
              }}
            >
              {ruler.axisText}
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
              同步机制 COHERENCE
            </span>
            <span
              style={{
                fontSize: 21,
                fontWeight: 700,
                color: ruler.coherenceColor,
              }}
            >
              {ruler.coherenceText}
            </span>
          </div>
        </div>
      </div>

      {/* ZONE 3: Annotation Strip */}
      {activeNote && (
        <div
          style={{
            position: 'absolute',
            top: 720,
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
              backgroundColor: 'rgba(11, 16, 36, 0.88)',
              border: '1px solid rgba(229, 184, 91, 0.28)',
              fontFamily: '"JetBrains Mono", "PingFang SC", monospace',
              fontSize: 22,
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
            'linear-gradient(to top, rgba(5, 5, 16, 0.98) 0%, rgba(5, 5, 16, 0.80) 58%, rgba(5, 5, 16, 0) 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: 66,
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
                color: RITUAL_COLORS.textMain,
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
        {`${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')} / ${Math.floor(RITUAL_DURATION_SEC / 60)}:${String(RITUAL_DURATION_SEC % 60).padStart(2, '0')}`}
      </div>
    </div>
  );
};
