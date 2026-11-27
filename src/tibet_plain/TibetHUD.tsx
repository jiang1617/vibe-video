import React from 'react';
import {
  TP_ANNOTATIONS,
  TP_CHAPTERS,
  TP_COLORS,
  TP_CUE_TIMES,
  TP_DURATION_SEC,
  TP_SUBTITLES,
  TP_TITLE_CARD_WINDOW,
} from './constants';

interface TibetHUDProps {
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
          color: TP_COLORS.imperialAmber,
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

function getTelemetryReadout(sec: number): {
  metric: string;
  stateLabel: string;
  color: string;
} {
  if (sec < TP_CUE_TIMES.c05_slab1.startSec) {
    const k = Math.max(0, Math.min(1, (sec - 3.0) / 5.5));
    const elev = Math.round(4500 - k * 4280);
    return {
      metric: `海拔 ${elev.toLocaleString()} m`,
      stateLabel: '青藏台地归零沙盘',
      color: k > 0.5 ? TP_COLORS.desertRed : TP_COLORS.plateauGold,
    };
  }
  if (sec < TP_CHAPTERS[0].endSec) {
    return {
      metric: '30°N 断面',
      stateLabel: '亚洲大气热力学总开关',
      color: TP_COLORS.monsoonCyan,
    };
  }
  if (sec < TP_CUE_TIMES.c13_30n4.startSec) {
    return {
      metric: '+12°C 热泵',
      stateLabel: '抽引西南与东南暖湿水汽',
      color: TP_COLORS.monsoonTeal,
    };
  }
  if (sec < TP_CHAPTERS[1].endSec) {
    return {
      metric: '江南 → 旱漠',
      stateLabel: '30°N 副热带高压全面锁死',
      color: TP_COLORS.desertOchre,
    };
  }
  if (sec < TP_CUE_TIMES.c18_india1.startSec) {
    return {
      metric: '西风东扩',
      stateLabel: '大西洋湿气深渗塔里木盆地',
      color: TP_COLORS.monsoonCyan,
    };
  }
  if (sec < TP_CHAPTERS[2].endSec) {
    return {
      metric: '恒河霜冻',
      stateLabel: '西伯利亚寒流失去 8,000m 屏障',
      color: TP_COLORS.arcticBlue,
    };
  }
  if (sec < TP_CHAPTERS[3].endSec) {
    return {
      metric: '20 亿人危局',
      stateLabel: '五大冰川水系断流萎缩',
      color: TP_COLORS.desertRed,
    };
  }
  if (sec < TP_CHAPTERS[4].endSec) {
    return {
      metric: '胡焕庸线重绘',
      stateLabel: '通途代价 × 农耕与天堑坍塌',
      color: TP_COLORS.imperialAmber,
    };
  }
  return {
    metric: '4,500m 盾牌',
    stateLabel: '以高原严寒护佑亿万湿润家园',
    color: TP_COLORS.emeraldGreen,
  };
}

export const TibetHUD: React.FC<TibetHUDProps> = ({ sec }) => {
  const activeChapter =
    TP_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    TP_CHAPTERS[TP_CHAPTERS.length - 1];

  const activeSub = TP_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = TP_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );
  const meter = getTelemetryReadout(sec);

  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.16);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.16);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 6;
  }

  const inTitleCard =
    sec >= TP_TITLE_CARD_WINDOW.startSec - 0.15 &&
    sec <= TP_TITLE_CARD_WINDOW.endSec + 0.15;
  const inEndFade = sec >= TP_CUE_TIMES.c34_outro.endSec + 0.35;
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
      {/* ZONE 1: Top Broadcast Telemetry Bar */}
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
              height: 18,
              width: 1,
              backgroundColor: 'rgba(148, 163, 184, 0.28)',
            }}
          />
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 9,
              padding: '5px 15px',
              borderRadius: 999,
              backgroundColor: 'rgba(4, 10, 22, 0.82)',
              border: '1px solid rgba(56, 189, 248, 0.38)',
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: meter.color,
              }}
            />
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                color: TP_COLORS.textMain,
                letterSpacing: '0.02em',
              }}
            >
              {activeChapter.label}
            </span>
          </div>
        </div>

        {/* Live Geophysical Instrument Readout */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '5px 16px',
            borderRadius: 999,
            backgroundColor: 'rgba(4, 10, 22, 0.84)',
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
              color: TP_COLORS.textSub,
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
          opacity: hudChromeAlpha * 0.9,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (sec / TP_DURATION_SEC) * 100)}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${TP_COLORS.monsoonTeal}, ${TP_COLORS.imperialAmber}, ${TP_COLORS.desertRed})`,
          }}
        />
      </div>

      {/* ZONE 3: y ≈ 70% Annotation Pill (suppressed cleanly before Outro citations!) */}
      {activeNote && !inTitleCard && sec < TP_CUE_TIMES.c34_outro.startSec - 0.5 && (
        <div
          style={{
            position: 'absolute',
            top: 748,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '5px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(4, 9, 20, 0.86)',
            border: '1px solid rgba(56, 189, 248, 0.42)',
            color: TP_COLORS.monsoonCyan,
            fontSize: 22,
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          {activeNote.text}
        </div>
      )}

      {/* ZONE 4: y ≈ 84%-93% Voice-Locked Single-Line Chinese + Bilingual Subtitle */}
      {activeSub && subAlpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 42,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: subAlpha,
            transform: `translateY(${subDriftY.toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(4, 8, 18, 0.88)',
              border: '1px solid rgba(56, 189, 248, 0.24)',
              borderRadius: 16,
              padding: '13px 34px 12px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.65)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              maxWidth: 1640,
            }}
          >
            <div
              style={{
                fontSize: 52,
                fontWeight: 800,
                lineHeight: 1.24,
                color: TP_COLORS.textMain,
                whiteSpace: 'nowrap',
                letterSpacing: '0.02em',
                textShadow: '0 2px 14px rgba(0, 0, 0, 0.85)',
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
                lineHeight: 1.3,
                color: TP_COLORS.textSub,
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
