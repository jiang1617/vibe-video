import React from 'react';
import {
  SC_ANNOTATIONS,
  SC_CHAPTERS,
  SC_COLORS,
  SC_CUE_TIMES,
  SC_DURATION_SEC,
  SC_SUBTITLES,
  SC_TITLE_CARD_WINDOW,
} from './constants';

interface SupercontinentHUDProps {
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
          color: SC_COLORS.sunGold,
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

function getGeologicalTelemetry(sec: number): {
  metric: string;
  stateLabel: string;
  color: string;
} {
  if (sec < SC_CUE_TIMES.c03_hook3.startSec + 1.4) {
    return {
      metric: '7 大板块聚合中',
      stateLabel: '假想合拼开启',
      color: SC_COLORS.oceanCyan,
    };
  }
  if (sec < SC_CUE_TIMES.c04_pangaea1.startSec) {
    return {
      metric: '1 块超级大陆',
      stateLabel: '海岸线骤减六成',
      color: SC_COLORS.infernoRed,
    };
  }
  if (sec < SC_CHAPTERS[0].endSec) {
    return {
      metric: '2.5 亿年前',
      stateLabel: '盘古大陆历史实证',
      color: SC_COLORS.sunGold,
    };
  }
  if (sec < SC_CUE_TIMES.c10_rain1.startSec) {
    return {
      metric: '海拔 > 10,000 m',
      stateLabel: '中央超山挤压隆起',
      color: SC_COLORS.magmaAmber,
    };
  }
  if (sec < SC_CHAPTERS[1].endSec) {
    return {
      metric: '2,000+ km 荒漠',
      stateLabel: '地形雨影水汽耗竭',
      color: SC_COLORS.magmaAmber,
    };
  }
  if (sec < SC_CUE_TIMES.c18_bristol1.startSec) {
    return {
      metric: '内陆 40~50°C',
      stateLabel: '极端大陆气候+季风',
      color: SC_COLORS.infernoRed,
    };
  }
  if (sec < SC_CHAPTERS[2].endSec) {
    return {
      metric: '仅剩 8%~16%',
      stateLabel: '哺乳动物宜居海岸带',
      color: SC_COLORS.landEmerald,
    };
  }
  if (sec < SC_CUE_TIMES.c25_bio1.startSec) {
    return {
      metric: '70% 泛大洋',
      stateLabel: '超五级飓风无阻加速',
      color: SC_COLORS.oceanCyan,
    };
  }
  if (sec < SC_CHAPTERS[3].endSec) {
    return {
      metric: '孤岛屏障失效',
      stateLabel: '物种竞争高度同质化',
      color: SC_COLORS.infernoRed,
    };
  }
  if (sec < SC_CUE_TIMES.c30_sea1.startSec) {
    return {
      metric: '泛大陆高铁',
      stateLabel: '北京直达欧美陆运网',
      color: SC_COLORS.sunGold,
    };
  }
  if (sec < SC_CHAPTERS[4].endSec) {
    return {
      metric: '海运占比 80%+',
      stateLabel: '海运崩塌 · 沿海争端',
      color: SC_COLORS.infernoRed,
    };
  }
  if (sec < SC_CUE_TIMES.c38_outro1.startSec) {
    return {
      metric: '+250 Ma',
      stateLabel: '终极盘古必然归宿',
      color: SC_COLORS.sunGold,
    };
  }
  return {
    metric: '此刻 · 平衡之美',
    stateLabel: '海洋滋养蔚蓝家园',
    color: SC_COLORS.landEmerald,
  };
}

export const SupercontinentHUD: React.FC<SupercontinentHUDProps> = ({ sec }) => {
  const activeChapter =
    SC_CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    SC_CHAPTERS[SC_CHAPTERS.length - 1];

  const activeSub = SC_SUBTITLES.find(
    (s) => sec >= s.startSec && sec <= s.endSec
  );
  const activeNote = SC_ANNOTATIONS.find(
    (a) => sec >= a.startSec && sec <= a.endSec
  );
  const meter = getGeologicalTelemetry(sec);

  let subAlpha = 0;
  let subDriftY = 0;
  if (activeSub) {
    const fin = Math.min(1, (sec - activeSub.startSec) / 0.16);
    const fout = Math.min(1, (activeSub.endSec - sec) / 0.16);
    subAlpha = Math.max(0, Math.min(fin, fout));
    subDriftY = (1 - fin) * 6;
  }

  const inTitleCard =
    sec >= SC_TITLE_CARD_WINDOW.startSec - 0.15 &&
    sec <= SC_TITLE_CARD_WINDOW.endSec + 0.15;
  const inEndFade = sec >= SC_CUE_TIMES.c39_outro2.endSec + 0.35;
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
      {/* ZONE 1: Fixed Top Telemetry & Author Strip */}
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
              backgroundColor: 'rgba(8, 13, 30, 0.78)',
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
                color: SC_COLORS.textMain,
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
            backgroundColor: 'rgba(8, 13, 30, 0.80)',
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
              color: SC_COLORS.textSub,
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
            width: `${Math.min(100, (sec / SC_DURATION_SEC) * 100)}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${SC_COLORS.oceanCyan}, ${SC_COLORS.sunGold}, ${SC_COLORS.infernoRed})`,
          }}
        />
      </div>

      {/* ZONE 3: y ≈ 72% Concise Contextual Annotation */}
      {activeNote && !inTitleCard && sec < SC_CUE_TIMES.c38_outro1.startSec - 0.5 && (
        <div
          style={{
            position: 'absolute',
            top: 752,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '5px 22px',
            borderRadius: 999,
            backgroundColor: 'rgba(4, 7, 18, 0.78)',
            border: '1px solid rgba(252, 211, 77, 0.36)',
            color: SC_COLORS.sunGold,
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
              backgroundColor: 'rgba(4, 7, 18, 0.80)',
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
