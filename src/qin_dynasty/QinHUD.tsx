import React from 'react';
import {
  QN_ANNOTATIONS,
  QN_CHAPTERS,
  QN_COLORS,
  QN_CUE_TIMES,
  QN_DURATION_SEC,
  QN_SUBTITLES,
  QN_TITLE_CARD_WINDOW,
} from './constants';

interface QinHUDProps {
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
          color: QN_COLORS.imperialGold,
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

function getHistoricalMeter(sec: number): {
  metric: string;
  stateLabel: string;
  color: string;
} {
  if (sec < QN_CUE_TIMES.c04_fusu1.startSec) {
    return {
      metric: '公元前 210 年',
      stateLabel: '沙丘行宫 · 改写遗传',
      color: QN_COLORS.imperialGold,
    };
  }
  if (sec < QN_CHAPTERS[0].endSec) {
    return {
      metric: '扶苏 × 蒙恬',
      stateLabel: '三十万北军平稳交棒',
      color: QN_COLORS.jadeCyan,
    };
  }
  if (sec < QN_CUE_TIMES.c11_market2.startSec) {
    return {
      metric: '直道 + 驰道网',
      stateLabel: '咸阳辐射全国高速动脉',
      color: QN_COLORS.imperialGold,
    };
  }
  if (sec < QN_CHAPTERS[1].endSec) {
    return {
      metric: '40 年和平红利',
      stateLabel: '同度同币 · 统一大市场',
      color: QN_COLORS.imperialGold,
    };
  }
  if (sec < QN_CUE_TIMES.c16_valve1.startSec) {
    return {
      metric: '30,000+ 简牍',
      stateLabel: '睡虎地/里耶精密文书',
      color: QN_COLORS.jadeCyan,
    };
  }
  if (sec < QN_CHAPTERS[2].endSec) {
    return {
      metric: '负荷 94% → 42%',
      stateLabel: '停土木 · 缓秦律减压阀',
      color: QN_COLORS.jadeCyan,
    };
  }
  if (sec < QN_CUE_TIMES.c24_name1.startSec) {
    return {
      metric: '丝路提前百年',
      stateLabel: '锁死阴山 · 通西域先声',
      color: QN_COLORS.imperialGold,
    };
  }
  if (sec < QN_CHAPTERS[3].endSec) {
    return {
      metric: '秦人 · 秦字',
      stateLabel: '三百年延续下的族称改写',
      color: QN_COLORS.sealCrimson,
    };
  }
  if (sec < QN_CHAPTERS[4].endSec) {
    return {
      metric: '外儒内法天平',
      stateLabel: '打天下 vs 坐天下宿命',
      color: QN_COLORS.imperialGold,
    };
  }
  if (sec < QN_CUE_TIMES.c38_outro1.startSec) {
    return {
      metric: '汉承秦制',
      stateLabel: 'Qin → China 千年音译',
      color: QN_COLORS.imperialGold,
    };
  }
  return {
    metric: '延绵 2,000+ 年',
    stateLabel: '制度基因从未离开',
    color: QN_COLORS.jadeCyan,
  };
}

export const QinHUD: React.FC<QinHUDProps> = ({ sec }) => {
  const activeChapter =
    QN_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    QN_CHAPTERS[QN_CHAPTERS.length - 1];

  const activeSub = QN_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = QN_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );
  const meter = getHistoricalMeter(sec);

  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.16);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.16);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 6;
  }

  const inTitleCard =
    sec >= QN_TITLE_CARD_WINDOW.startSec - 0.15 &&
    sec <= QN_TITLE_CARD_WINDOW.endSec + 0.15;
  const inEndFade = sec >= QN_CUE_TIMES.c39_outro2.endSec + 0.35;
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
              backgroundColor: 'rgba(245, 158, 11, 0.35)',
            }}
          />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '5px 15px',
              borderRadius: 999,
              backgroundColor: 'rgba(12, 10, 18, 0.84)',
              border: '1px solid rgba(252, 211, 77, 0.34)',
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
                color: QN_COLORS.textMain,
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
            backgroundColor: 'rgba(12, 10, 18, 0.84)',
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
              backgroundColor: 'rgba(245, 158, 11, 0.32)',
            }}
          />
          <span
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: QN_COLORS.textSub,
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
            width: `${Math.min(100, (sec / QN_DURATION_SEC) * 100)}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${QN_COLORS.jadeCyan}, ${QN_COLORS.imperialGold}, ${QN_COLORS.sealCrimson})`,
          }}
        />
      </div>

      {/* ZONE 3: y ≈ 72% Contextual Annotation Pill (cleared cleanly before Act 6 outro citations!) */}
      {activeNote && !inTitleCard && sec < QN_CUE_TIMES.c38_outro1.startSec - 0.5 && (
        <div
          style={{
            position: 'absolute',
            top: 752,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '5px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(7, 6, 11, 0.84)',
            border: '1px solid rgba(252, 211, 77, 0.42)',
            color: QN_COLORS.imperialGold,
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
              backgroundColor: 'rgba(7, 6, 11, 0.84)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.68)',
              border: '1px solid rgba(252, 211, 77, 0.14)',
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
