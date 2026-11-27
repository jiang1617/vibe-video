import React from 'react';
import {
  RS_ANNOTATIONS,
  RS_CHAPTERS,
  RS_COLORS,
  RS_CUE_TIMES,
  RS_DURATION_SEC,
  RS_SUBTITLES,
  RS_TITLE_CARD_WINDOW,
} from './constants';

interface RiversSwapHUDProps {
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
          color: RS_COLORS.yangtzeCyan,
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

function getHydroTelemetry(sec: number): {
  metric: string;
  color: string;
} {
  if (sec < RS_CUE_TIMES.c05_num1.startSec) {
    return { metric: '16.5× 水差', color: RS_COLORS.yangtzeCyan };
  }
  if (sec < RS_CHAPTERS[0].endSec) {
    return { metric: '16亿t 黄沙', color: RS_COLORS.yellowAmber };
  }
  if (sec < RS_CUE_TIMES.c16_n1.startSec) {
    return { metric: '+10m 悬河溃堤', color: RS_COLORS.alertCoral };
  }
  if (sec < RS_CHAPTERS[1].endSec) {
    return { metric: '1/16 水量淤槽', color: RS_COLORS.yellowAmber };
  }
  if (sec < RS_CHAPTERS[2].endSec) {
    return { metric: '气候即模具', color: RS_COLORS.yellowAmber };
  }
  if (sec < RS_CUE_TIMES.c33_x6.startSec) {
    return { metric: '0°C 冰封锁航', color: RS_COLORS.iceBlue };
  }
  if (sec < RS_CHAPTERS[3].endSec) {
    return { metric: '东海咸潮倒灌', color: RS_COLORS.dangerRed };
  }
  return { metric: '920亿+ 调水', color: RS_COLORS.biolumTeal };
}

export const RiversSwapHUD: React.FC<RiversSwapHUDProps> = ({ sec }) => {
  const activeChapter =
    RS_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    RS_CHAPTERS[RS_CHAPTERS.length - 1];

  const activeSub = RS_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = RS_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );
  const meter = getHydroTelemetry(sec);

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
    sec >= RS_TITLE_CARD_WINDOW.startSec - 0.15 &&
    sec <= RS_TITLE_CARD_WINDOW.endSec + 0.15;
  const inEndFade = sec >= RS_CUE_TIMES.c44_outro.endSec + 0.35;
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
      {/* SAFE ZONE TOP HUD (y = 140..248, clears mobile status bar y=0..135) */}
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
              backgroundColor: 'rgba(4, 10, 22, 0.90)',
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
                color: RS_COLORS.textMain,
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
            backgroundColor: 'rgba(4, 10, 22, 0.90)',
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

      {/* Progress Hairline */}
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
            width: `${Math.min(100, (sec / RS_DURATION_SEC) * 100)}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${RS_COLORS.yangtzeCyan}, ${RS_COLORS.yellowAmber}, ${RS_COLORS.biolumTeal})`,
          }}
        />
      </div>

      {/* Contextual Footnote Pill at top: 218 */}
      {activeNote && !inTitleCard && sec < RS_CUE_TIMES.c44_outro.startSec - 0.4 && (
        <div
          style={{
            position: 'absolute',
            top: 218,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '5px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(4, 10, 22, 0.92)',
            border: '1px solid rgba(56, 189, 248, 0.42)',
            color: RS_COLORS.yangtzeCyan,
            fontSize: 24,
            fontWeight: 700,
            whiteSpace: 'nowrap',
            maxWidth: 980,
          }}
        >
          {activeNote.text}
        </div>
      )}

      {/* MOBILE-FIRST SINGLE-LINE SUBTITLE CARD (bottom: 255 -> clears Douyin/WeChat bottom bar) */}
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
              backgroundColor: 'rgba(4, 10, 22, 0.92)',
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
                color: RS_COLORS.textMain,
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
                color: RS_COLORS.textSub,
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
