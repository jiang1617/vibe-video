import React from 'react';
import {
  TM_ANNOTATIONS,
  TM_CHAPTERS,
  TM_COLORS,
  TM_CUE_TIMES,
  TM_DURATION_SEC,
  TM_SUBTITLES,
  TM_TITLE_CARD_WINDOW,
} from './constants';

interface ThreeMoonsHUDProps {
  sec: number;
}

function renderHighlightedZh(
  text: string,
  highlight?: string
): React.ReactNode {
  if (!highlight) return text;
  const idx = text.indexOf(highlight);
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span
        style={{
          color: TM_COLORS.coronaGold,
          fontWeight: 900,
          padding: '0 3px',
        }}
      >
        {highlight}
      </span>
      {text.slice(idx + highlight.length)}
    </>
  );
}

function getAstrophysicsMeter(sec: number): {
  metric: string;
  stateLabel: string;
  color: string;
} {
  if (sec < TM_CUE_TIMES.c04_hill1.startSec) {
    return {
      metric: '3 颗近地大月',
      stateLabel: '重力失衡倒计时',
      color: TM_COLORS.coronaGold,
    };
  }
  if (sec < TM_CHAPTERS[0].endSec) {
    return {
      metric: '希尔球 150 万 km',
      stateLabel: '窄道并排重卡效应',
      color: TM_COLORS.tideCyan,
    };
  }
  if (sec < TM_CUE_TIMES.c10_syzygy1.startSec) {
    return {
      metric: 'F ∝ 1 / d³',
      stateLabel: '距离减半 · 潮汐八倍',
      color: TM_COLORS.tideCyan,
    };
  }
  if (sec < TM_CHAPTERS[1].endSec) {
    return {
      metric: '潮差 ×10 暴走',
      stateLabel: '三星连珠淹没沿海都市',
      color: TM_COLORS.rocheRed,
    };
  }
  if (sec < TM_CUE_TIMES.c18_solid1.startSec) {
    return {
      metric: '夜空照度 ×8',
      stateLabel: sec >= TM_CUE_TIMES.c17_eclipse.startSec ? '高频日全食黑影掠过' : '银河隐身 · 生物钟瘫痪',
      color: TM_COLORS.lunarSilver,
    };
  }
  if (sec < TM_CHAPTERS[2].endSec) {
    return {
      metric: '1:2:4 固体潮',
      stateLabel: '地幔熔融 · 火山强震频发',
      color: TM_COLORS.magmaOrange,
    };
  }
  if (sec < TM_CHAPTERS[3].endSec) {
    return {
      metric: '三体引力混沌',
      stateLabel: '甩飞 / 对撞 / 螺旋坠毁',
      color: TM_COLORS.rocheRed,
    };
  }
  if (sec < TM_CUE_TIMES.c31_ring1.startSec) {
    return {
      metric: '洛希极限 1.8 万 km',
      stateLabel: '潮汐剪力碾碎月球',
      color: TM_COLORS.rocheRed,
    };
  }
  if (sec < TM_CHAPTERS[4].endSec) {
    return {
      metric: '行星环阴影冬寒',
      stateLabel: '阳光截留 · 近地卫星全灭',
      color: TM_COLORS.iceBlue,
    };
  }
  if (sec < TM_CUE_TIMES.c37_axis.startSec) {
    return {
      metric: '11~100 m 迷你月',
      stateLabel: '2024 PT5 & 震荡天星',
      color: TM_COLORS.coronaGold,
    };
  }
  return {
    metric: '倾角 23.4° 锁定',
    stateLabel: '唯一大月 · 稳住四季海岸',
    color: TM_COLORS.starEmerald,
  };
}

export const ThreeMoonsHUD: React.FC<ThreeMoonsHUDProps> = ({ sec }) => {
  const activeChapter =
    TM_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    TM_CHAPTERS[TM_CHAPTERS.length - 1];

  const activeSub = TM_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = TM_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );
  const meter = getAstrophysicsMeter(sec);

  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.16);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.16);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 6;
  }

  const inTitleCard =
    sec >= TM_TITLE_CARD_WINDOW.startSec - 0.15 &&
    sec <= TM_TITLE_CARD_WINDOW.endSec + 0.15;
  const inEndFade = sec >= TM_CUE_TIMES.c39_outro2.endSec + 0.35;
  const hudChromeAlpha = inTitleCard || inEndFade ? 0.22 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily:
          '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif',
      }}
    >
      {/* ZONE 1: Top Header Strip */}
      <div
        style={{
          position: 'absolute',
          top: 24,
          left: 44,
          right: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: hudChromeAlpha,
          transition: 'opacity 0.2s linear',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              fontFamily: '"JetBrains Mono", Consolas, monospace',
              fontSize: 19,
              fontWeight: 700,
              color: 'rgba(241, 245, 249, 0.65)',
              letterSpacing: '0.06em',
            }}
          >
            @Vibe知识大赏
          </span>
          <div
            style={{
              height: 16,
              width: 1,
              backgroundColor: 'rgba(148, 163, 184, 0.35)',
            }}
          />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '5px 15px',
              borderRadius: 999,
              backgroundColor: 'rgba(6, 11, 26, 0.80)',
              border: '1px solid rgba(56, 189, 248, 0.30)',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: meter.color,
                boxShadow: `0 0 8px ${meter.color}`,
              }}
            />
            <span
              style={{
                fontSize: 21,
                fontWeight: 700,
                color: TM_COLORS.textMain,
              }}
            >
              {activeChapter.label}
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '5px 16px',
            borderRadius: 999,
            backgroundColor: 'rgba(6, 11, 26, 0.82)',
            border: `1px solid ${meter.color}55`,
          }}
        >
          <span
            style={{
              fontFamily: '"JetBrains Mono", "Noto Sans SC", monospace',
              fontSize: 22,
              fontWeight: 800,
              color: meter.color,
            }}
          >
            {meter.metric}
          </span>
          <div
            style={{
              height: 16,
              width: 1,
              backgroundColor: 'rgba(148, 163, 184, 0.32)',
            }}
          />
          <span
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: TM_COLORS.textSub,
            }}
          >
            {meter.stateLabel}
          </span>
        </div>
      </div>

      {/* Chapter Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 74,
          left: 44,
          right: 44,
          height: 3,
          backgroundColor: 'rgba(148, 163, 184, 0.14)',
          borderRadius: 2,
          overflow: 'hidden',
          opacity: hudChromeAlpha * 0.88,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (sec / TM_DURATION_SEC) * 100)}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${TM_COLORS.tideCyan}, ${TM_COLORS.coronaGold}, ${TM_COLORS.rocheRed})`,
          }}
        />
      </div>

      {/* ZONE 3: y ≈ 72% Annotation Strip (cleared cleanly before ending citation screen!) */}
      {activeNote && !inTitleCard && sec < TM_CUE_TIMES.c37_axis.startSec - 0.5 && (
        <div
          style={{
            position: 'absolute',
            top: 752,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '5px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(3, 6, 18, 0.80)',
            border: '1px solid rgba(252, 211, 77, 0.38)',
            color: TM_COLORS.coronaGold,
            fontSize: 22,
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          {activeNote.text}
        </div>
      )}

      {/* ZONE 4: y ≈ 84%-93% Voice-Locked Single-Line Chinese + English Subtitle */}
      {activeSub && subAlpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 80,
            right: 80,
            bottom: 42,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: subAlpha,
            transform: `translateY(${subDriftY}px)`,
          }}
        >
          <div
            style={{
              padding: '10px 30px 12px',
              borderRadius: 14,
              backgroundColor: 'rgba(3, 6, 18, 0.82)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.65)',
              border: '1px solid rgba(255, 255, 255, 0.10)',
              textAlign: 'center',
              maxWidth: 1760,
            }}
          >
            <div
              style={{
                fontSize: 52,
                fontWeight: 900,
                lineHeight: 1.24,
                color: '#FFFFFF',
                whiteSpace: 'nowrap',
                letterSpacing: '0.02em',
                textShadow: '0 2px 12px rgba(0, 0, 0, 0.92)',
              }}
            >
              {renderHighlightedZh(activeSub.zh, activeSub.highlight)}
            </div>
            <div
              style={{
                marginTop: 5,
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontStyle: 'italic',
                fontSize: 25,
                fontWeight: 500,
                lineHeight: 1.25,
                color: 'rgba(203, 213, 225, 0.90)',
                letterSpacing: '0.01em',
                whiteSpace: 'nowrap',
              }}
            >
              {activeSub.en}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
