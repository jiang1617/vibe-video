import React from 'react';
import {
  PF_ANNOTATIONS,
  PF_CHAPTERS,
  PF_COLORS,
  PF_CUE_TIMES,
  PF_DURATION_SEC,
  PF_SUBTITLES,
  PF_TITLE_CARD_WINDOW,
} from './constants';

interface PacificHUDProps {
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
          color: PF_COLORS.oceanCyan,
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

function getOceanTelemetry(sec: number): {
  metric: string;
  stateLabel: string;
  color: string;
} {
  if (sec < PF_CUE_TIMES.c05_ice1.startSec) {
    const p = Math.max(0, Math.min(1, (sec - 1.5) / 7.0));
    const m = (p * 50.0).toFixed(1);
    return {
      metric: `+${m} m`,
      stateLabel: '等效 16 层滨海高楼淹没水尺',
      color: p > 0.6 ? PF_COLORS.alertCoral : PF_COLORS.oceanCyan,
    };
  }
  if (sec < PF_CHAPTERS[0].endSec) {
    return {
      metric: '极限 +65 m',
      stateLabel: '南极 58m + 格陵兰 7.4m 极地冰盖潜能',
      color: PF_COLORS.iceWhite,
    };
  }
  if (sec < PF_CUE_TIMES.c11_cn1.startSec) {
    return {
      metric: '岛国 4.6 m',
      stateLabel: '图瓦卢 / 基里巴斯 / 马绍尔首批消失',
      color: PF_COLORS.alertCoral,
    };
  }
  if (sec < PF_CHAPTERS[1].endSec) {
    return {
      metric: '东部 22.8%',
      stateLabel: '上海 · 江苏 · 华北 · 珠三角真实 DEM 淹没',
      color: PF_COLORS.oceanCyan,
    };
  }
  if (sec < PF_CUE_TIMES.c20_sea1.startSec) {
    return {
      metric: '列岛 14.6%',
      stateLabel: '关东 · 大阪 · 名古屋三大都市圈沉没',
      color: PF_COLORS.oceanCyan,
    };
  }
  if (sec < PF_CHAPTERS[2].endSec) {
    return {
      metric: '米仓 0.8 m',
      stateLabel: '湄公河 · 曼谷 · 雅加达三角洲大淹没',
      color: PF_COLORS.dangerRed,
    };
  }
  if (sec < PF_CUE_TIMES.c29_sa1.startSec) {
    return {
      metric: '加州内海',
      stateLabel: '金门海峡冲入萨克拉门托中央谷地',
      color: PF_COLORS.amberGold,
    };
  }
  if (sec < PF_CHAPTERS[3].endSec) {
    return {
      metric: '澳 85% 沿海',
      stateLabel: '安第斯山墙阻挡 vs 澳洲滨海脆弱带',
      color: PF_COLORS.alertCoral,
    };
  }
  if (sec < PF_CHAPTERS[4].endSec) {
    return {
      metric: '70% 门户失守',
      stateLabel: '港口航运 · 半导体带 · 跨洋海底光缆',
      color: PF_COLORS.dangerRed,
    };
  }
  return {
    metric: '现实 +0.5~1 m',
    stateLabel: '风暴潮叠加已在敲门 · 守卫海岸线',
    color: PF_COLORS.biolumTeal,
  };
}

export const PacificHUD: React.FC<PacificHUDProps> = ({ sec }) => {
  const activeChapter =
    PF_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    PF_CHAPTERS[PF_CHAPTERS.length - 1];

  const activeSub = PF_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = PF_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );
  const meter = getOceanTelemetry(sec);

  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.16);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.16);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 6;
  }

  const inTitleCard =
    sec >= PF_TITLE_CARD_WINDOW.startSec - 0.15 &&
    sec <= PF_TITLE_CARD_WINDOW.endSec + 0.15;
  const inEndFade = sec >= PF_CUE_TIMES.c39_outro.endSec + 0.35;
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
              color: 'rgba(241, 245, 249, 0.68)',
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
              backgroundColor: 'rgba(3, 9, 22, 0.86)',
              border: '1px solid rgba(56, 189, 248, 0.42)',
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
                color: PF_COLORS.textMain,
                letterSpacing: '0.02em',
              }}
            >
              {activeChapter.label}
            </span>
          </div>
        </div>

        {/* Live Oceanographic Readout */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '5px 16px',
            borderRadius: 999,
            backgroundColor: 'rgba(3, 9, 22, 0.88)',
            border: `1px solid ${meter.color}55`,
          }}
        >
          <span
            style={{
              fontFamily: '"JetBrains Mono", "Noto Sans SC", monospace',
              fontSize: 21,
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
              color: PF_COLORS.textSub,
            }}
          >
            {meter.stateLabel}
          </span>
        </div>
      </div>

      {/* Progress Hairline */}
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
            width: `${Math.min(100, (sec / PF_DURATION_SEC) * 100)}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${PF_COLORS.oceanCyan}, ${PF_COLORS.biolumTeal}, ${PF_COLORS.alertCoral})`,
          }}
        />
      </div>

      {/* Contextual Footnote Pill cleanly docked at top: 88 */}
      {activeNote && !inTitleCard && sec < PF_CUE_TIMES.c39_outro.startSec - 0.5 && (
        <div
          style={{
            position: 'absolute',
            top: 88,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '4px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(3, 9, 22, 0.88)',
            border: '1px solid rgba(56, 189, 248, 0.38)',
            color: PF_COLORS.oceanCyan,
            fontSize: 21,
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          {activeNote.text}
        </div>
      )}

      {/* ZONE 4: Single-Line Chinese + Bilingual Subtitle */}
      {activeSub && subAlpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 40,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: subAlpha,
            transform: `translateY(${subDriftY.toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(3, 9, 22, 0.90)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: 16,
              padding: '12px 34px 11px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.65)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              maxWidth: 1680,
            }}
          >
            <div
              style={{
                fontSize: 52,
                fontWeight: 800,
                lineHeight: 1.24,
                color: PF_COLORS.textMain,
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
                color: PF_COLORS.textSub,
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
