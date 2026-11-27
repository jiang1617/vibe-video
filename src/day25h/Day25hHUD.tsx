import React from 'react';
import {
  D25_ANNOTATIONS,
  D25_CHAPTERS,
  D25_COLORS,
  D25_CUE_TIMES,
  D25_DURATION_SEC,
  D25_SUBTITLES,
  D25_TITLE_CARD_WINDOW,
} from './constants';

interface Day25hHUDProps {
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
          color: D25_COLORS.solarAmber,
          fontWeight: 900,
          padding: '0 2px',
        }}
      >
        {highlight}
      </span>
      {text.slice(idx + highlight.length)}
    </>
  );
}

function getChronoTelemetry(sec: number): {
  metric: string;
  color: string;
} {
  if (sec < D25_CHAPTERS[0].endSec) {
    return { metric: '减慢 67 km/h', color: D25_COLORS.solarAmber };
  }
  if (sec < D25_CHAPTERS[1].endSec) {
    return { metric: '海水涌向两极', color: D25_COLORS.polarIce };
  }
  if (sec < D25_CUE_TIMES.c24_t6.startSec) {
    return { metric: '卫星跑偏 15°', color: D25_COLORS.alertCoral };
  }
  if (sec < D25_CHAPTERS[2].endSec) {
    return { metric: '年少 14.6 天', color: D25_COLORS.solarAmber };
  }
  if (sec < D25_CHAPTERS[3].endSec) {
    return { metric: '生物钟 24h11分', color: D25_COLORS.bioTeal };
  }
  return { metric: '2亿年后变25h', color: D25_COLORS.chronoCyan };
}

export const Day25hHUD: React.FC<Day25hHUDProps> = ({ sec }) => {
  const activeChapter =
    D25_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    D25_CHAPTERS[D25_CHAPTERS.length - 1];

  const activeSub = D25_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = D25_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );
  const meter = getChronoTelemetry(sec);

  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.14);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.14);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 6;
  }

  const introReveal = sec < 0.36 ? 0 : Math.min(1, (sec - 0.36) / 0.14);
  const inTitleCard =
    sec >= D25_TITLE_CARD_WINDOW.startSec - 0.15 &&
    sec <= D25_TITLE_CARD_WINDOW.endSec + 0.15;
  const inEndFade = sec >= D25_CUE_TIMES.c45_outro.endSec + 0.35;
  const hudChromeAlpha = (inTitleCard || inEndFade ? 0.24 : 1) * introReveal;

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
      <div
        style={{
          position: 'absolute',
          top: 140,
          left: 38,
          right: 38,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: hudChromeAlpha,
          transition: 'opacity 0.2s linear',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span
            style={{
              fontFamily: '"JetBrains Mono", Consolas, monospace',
              fontSize: 22,
              fontWeight: 700,
              color: 'rgba(241, 245, 249, 0.78)',
              letterSpacing: '0.04em',
            }}
          >
            @Vibe知识大赏
          </span>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 9,
              padding: '6px 16px',
              borderRadius: 999,
              backgroundColor: 'rgba(3, 8, 22, 0.90)',
              border: '1px solid rgba(56, 189, 248, 0.48)',
            }}
          >
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                backgroundColor: meter.color,
              }}
            />
            <span
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: D25_COLORS.textMain,
                whiteSpace: 'nowrap',
              }}
            >
              {activeChapter.label}
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '6px 16px',
            borderRadius: 999,
            backgroundColor: 'rgba(3, 8, 22, 0.90)',
            border: `1.5px solid ${meter.color}77`,
          }}
        >
          <span
            style={{
              fontFamily: '"JetBrains Mono", "Noto Sans SC", monospace',
              fontSize: 24,
              fontWeight: 900,
              color: meter.color,
              whiteSpace: 'nowrap',
            }}
          >
            {meter.metric}
          </span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 204,
          left: 38,
          right: 38,
          height: 4,
          backgroundColor: 'rgba(148, 163, 184, 0.16)',
          borderRadius: 2,
          overflow: 'hidden',
          opacity: hudChromeAlpha * 0.92,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, (sec / D25_DURATION_SEC) * 100)}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${D25_COLORS.chronoCyan}, ${D25_COLORS.solarAmber}, ${D25_COLORS.bioTeal})`,
          }}
        />
      </div>

      {activeNote && !inTitleCard && sec < D25_CUE_TIMES.c45_outro.startSec - 0.4 && (
        <div
          style={{
            position: 'absolute',
            top: 218,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '5px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(3, 8, 22, 0.92)',
            border: '1px solid rgba(56, 189, 248, 0.42)',
            color: D25_COLORS.chronoCyan,
            fontSize: 24,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            maxWidth: 980,
          }}
        >
          {activeNote.text}
        </div>
      )}

      {activeSub && subAlpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 255,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: subAlpha,
            transform: `translateY(${subDriftY.toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(3, 8, 22, 0.92)',
              border: '1.5px solid rgba(56, 189, 248, 0.34)',
              borderRadius: 18,
              padding: '14px 32px 13px',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.72)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              maxWidth: 980,
            }}
          >
            <div
              style={{
                fontSize: 56,
                fontWeight: 900,
                lineHeight: 1.24,
                color: D25_COLORS.textMain,
                whiteSpace: 'nowrap',
                letterSpacing: '0.02em',
                textShadow: '0 2px 14px rgba(0, 0, 0, 0.88)',
              }}
            >
              {renderHighlightedZh(activeSub.zh, activeSub.highlight)}
            </div>
            <div
              style={{
                marginTop: 6,
                fontFamily: 'Georgia, "Times New Roman", serif',
                fontStyle: 'italic',
                fontSize: 26,
                fontWeight: 500,
                lineHeight: 1.3,
                color: D25_COLORS.textSub,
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
