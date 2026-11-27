import React from 'react';
import {
  QO_ANNOTATIONS,
  QO_CHAPTERS,
  QO_COLORS,
  QO_CUE_TIMES,
  QO_DURATION_SEC,
  QO_SUBTITLES,
  QO_TITLE_CARD_WINDOW,
} from './constants';

interface QingOpenHUDProps {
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
          color: QO_COLORS.brightGold,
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

function getHistoricalReadout(sec: number): {
  metric: string;
  stateLabel: string;
  color: string;
} {
  if (sec < QO_CUE_TIMES.c05_gdp1.startSec) {
    return {
      metric: '1793 分叉点',
      stateLabel: '广州十三行 · 解除一口通商推演',
      color: QO_COLORS.brightGold,
    };
  }
  if (sec < QO_CHAPTERS[0].endSec) {
    return {
      metric: 'GDP 32.9%',
      stateLabel: '1820 世界第一大经济体 · 缺乏蒸汽工业',
      color: QO_COLORS.imperialGold,
    };
  }
  if (sec < QO_CUE_TIMES.c12_comp1.startSec) {
    return {
      metric: '提前 40 年',
      stateLabel: '五口主动通商 · 机床锅炉蒸汽船政',
      color: QO_COLORS.porcelainCyan,
    };
  }
  if (sec < QO_CHAPTERS[1].endSec) {
    return {
      metric: '1840 对等抗衡',
      stateLabel: '复仇女神号对比早产船政船坞',
      color: QO_COLORS.emeraldGreen,
    };
  }
  if (sec < QO_CUE_TIMES.c18_trap4.startSec) {
    return {
      metric: '高水平陷阱',
      stateLabel: '极廉价人工压低工业化边际回报',
      color: QO_COLORS.steamAmber,
    };
  }
  if (sec < QO_CHAPTERS[2].endSec) {
    return {
      metric: '三重制度铁锁',
      stateLabel: '八股科举 × 官督商办 × 产权真空',
      color: QO_COLORS.cinnabarRed,
    };
  }
  if (sec < QO_CHAPTERS[3].endSec) {
    return {
      metric: 'A/B 双轨分叉',
      stateLabel: '停在器物 vs 商贸倒逼制度革鼎',
      color: QO_COLORS.jadeTeal,
    };
  }
  if (sec < QO_CHAPTERS[4].endSec) {
    return {
      metric: '太平洋多极',
      stateLabel: '零赔款失血 · 沪粤世界金融中心',
      color: QO_COLORS.porcelainCyan,
    };
  }
  return {
    metric: '推开制度之窗',
    stateLabel: '真正的闭关在于停止自我更新',
    color: QO_COLORS.brightGold,
  };
}

export const QingOpenHUD: React.FC<QingOpenHUDProps> = ({ sec }) => {
  const activeChapter =
    QO_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    QO_CHAPTERS[QO_CHAPTERS.length - 1];

  const activeSub = QO_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = QO_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );
  const meter = getHistoricalReadout(sec);

  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.16);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.16);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 6;
  }

  const inTitleCard =
    sec >= QO_TITLE_CARD_WINDOW.startSec - 0.15 &&
    sec <= QO_TITLE_CARD_WINDOW.endSec + 0.15;
  const inEndFade = sec >= QO_CUE_TIMES.c34_outro.endSec + 0.35;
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
              backgroundColor: 'rgba(5, 9, 22, 0.84)',
              border: '1px solid rgba(245, 185, 66, 0.40)',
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
                color: QO_COLORS.textMain,
                letterSpacing: '0.02em',
              }}
            >
              {activeChapter.label}
            </span>
          </div>
        </div>

        {/* Live Historical Counterfactual Instrument */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '5px 16px',
            borderRadius: 999,
            backgroundColor: 'rgba(5, 9, 22, 0.86)',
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
              color: QO_COLORS.textSub,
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
            width: `${Math.min(100, (sec / QO_DURATION_SEC) * 100)}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${QO_COLORS.porcelainCyan}, ${QO_COLORS.brightGold}, ${QO_COLORS.emeraldGreen})`,
          }}
        />
      </div>

      {/* Contextual Footnote Pill cleanly docked under top progress bar (y = 92..124, zero overlap with Canvas footer pills at y = 748!) */}
      {activeNote && !inTitleCard && sec < QO_CUE_TIMES.c34_outro.startSec - 0.5 && (
        <div
          style={{
            position: 'absolute',
            top: 90,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '4px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(5, 9, 22, 0.86)',
            border: '1px solid rgba(245, 185, 66, 0.36)',
            color: QO_COLORS.brightGold,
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
              backgroundColor: 'rgba(4, 8, 18, 0.90)',
              border: '1px solid rgba(245, 185, 66, 0.25)',
              borderRadius: 16,
              padding: '12px 34px 11px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.65)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              maxWidth: 1660,
            }}
          >
            <div
              style={{
                fontSize: 52,
                fontWeight: 800,
                lineHeight: 1.24,
                color: QO_COLORS.textMain,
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
                color: QO_COLORS.textSub,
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
