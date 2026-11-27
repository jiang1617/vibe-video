import React, { useMemo } from 'react';
import { CHAPTERS, COLORS, DURATION_SECONDS } from '../constants';
import { getNetworkMetricsAtTime, NetworkMetrics } from '../simulation/braessModel';

interface TelemetryHUDProps {
  metrics: NetworkMetrics;
  dimFactor?: number;
}

export const TelemetryHUD: React.FC<TelemetryHUDProps> = ({
  metrics,
  dimFactor = 1,
}) => {
  const { sec, avgCommute, flows, shortcutProgress, shortcutSever } = metrics;

  const activeChapter =
    CHAPTERS.find((c) => sec >= c.startSec && sec < c.endSec) ??
    CHAPTERS[CHAPTERS.length - 1];

  // Precompute sparkline history up to current second
  const sparklinePath = useMemo(() => {
    const width = 280;
    const height = 56;
    const sampleCount = 96;
    const pts: string[] = [];

    for (let i = 0; i <= sampleCount; i++) {
      const t = (i / sampleCount) * Math.min(sec, 49);
      const m = getNetworkMetricsAtTime(t);
      const x = (t / 49) * width;
      // Map 60..84 min into height..0
      const normY = (m.avgCommute - 60) / 24;
      const y = height - Math.max(0, Math.min(1, normY)) * height;
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [sec]);

  const isCongested = avgCommute > 70;
  const accentColor =
    avgCommute > 74
      ? COLORS.crimson
      : avgCommute > 66.5
        ? COLORS.amber
        : COLORS.cyanBright;

  const topShare = Math.round(flows.AE * 100);
  const botShare = Math.round(flows.SB * 100);
  const shortShare = Math.round(flows.AB * 100);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity: dimFactor,
        fontFamily:
          '"Inter", "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif',
      }}
    >
      {/* Top-Left Chapter & Series Identity */}
      <div
        style={{
          position: 'absolute',
          top: 44,
          left: 60,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 13,
            letterSpacing: '0.18em',
            fontFamily: '"JetBrains Mono", Consolas, monospace',
            color: COLORS.slateLight,
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: accentColor,
              boxShadow: `0 0 12px ${accentColor}`,
            }}
          />
          <span>GAME THEORY // BRAESS&apos;S PARADOX</span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 14,
          }}
        >
          <span
            style={{
              fontFamily: '"JetBrains Mono", Consolas, monospace',
              fontSize: 24,
              fontWeight: 700,
              color: accentColor,
            }}
          >
            {activeChapter.index}
          </span>
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: COLORS.textPrimary,
              letterSpacing: '0.06em',
            }}
          >
            {activeChapter.titleZh}
          </span>
          <span
            style={{
              fontFamily: '"JetBrains Mono", Consolas, monospace',
              fontSize: 13,
              color: COLORS.slateMuted,
              letterSpacing: '0.12em',
            }}
          >
            {activeChapter.titleEn}
          </span>
        </div>

        {/* Thin timeline progress */}
        <div
          style={{
            width: 260,
            height: 2,
            backgroundColor: 'rgba(148, 163, 184, 0.16)',
            borderRadius: 2,
            overflow: 'hidden',
            marginTop: 4,
          }}
        >
          <div
            style={{
              width: `${Math.min(100, (sec / DURATION_SECONDS) * 100)}%`,
              height: '100%',
              backgroundColor: accentColor,
            }}
          />
        </div>
      </div>

      {/* Top-Right Live Telemetry HUD */}
      <div
        style={{
          position: 'absolute',
          top: 40,
          right: 60,
          width: 324,
          padding: '20px 22px',
          borderRadius: 14,
          backgroundColor: COLORS.glassBg,
          border: `1px solid ${isCongested ? 'rgba(251, 113, 133, 0.35)' : COLORS.glassBorder}`,
          backdropFilter: 'blur(12px)',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: '"JetBrains Mono", Consolas, monospace',
            fontSize: 11,
            letterSpacing: '0.14em',
            color: COLORS.slateLight,
          }}
        >
          <span>AVG COMMUTE TIME</span>
          <span
            style={{
              padding: '2px 8px',
              borderRadius: 4,
              fontSize: 10,
              fontWeight: 700,
              backgroundColor:
                avgCommute > 72
                  ? 'rgba(239, 68, 68, 0.18)'
                  : shortcutProgress > 0.7 && shortcutSever < 0.2 && avgCommute < 66
                    ? 'rgba(251, 191, 36, 0.16)'
                    : 'rgba(56, 189, 248, 0.15)',
              color:
                avgCommute > 72
                  ? COLORS.crimson
                  : shortcutProgress > 0.7 && shortcutSever < 0.2 && avgCommute < 66
                    ? COLORS.gold
                    : COLORS.cyanBright,
            }}
          >
            {avgCommute > 72
              ? `+${(avgCommute - 65).toFixed(1)} MIN WORSE`
              : shortcutProgress > 0.7 && shortcutSever < 0.2 && avgCommute < 66
                ? 'SHORTCUT: 40 MIN'
                : 'EQUILIBRIUM'}
          </span>
        </div>

        {/* Main numerical readout */}
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              fontFamily: '"JetBrains Mono", Consolas, monospace',
              fontSize: 44,
              fontWeight: 700,
              lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
              color: accentColor,
            }}
          >
            {avgCommute.toFixed(1)}
            <span
              style={{
                fontSize: 17,
                fontWeight: 500,
                color: COLORS.slateLight,
                marginLeft: 6,
              }}
            >
              min
            </span>
          </div>

          <div
            style={{
              fontFamily: '"JetBrains Mono", Consolas, monospace',
              fontSize: 12,
              color: COLORS.slateMuted,
              textAlign: 'right',
            }}
          >
            <div>BASE: 65.0m</div>
            <div>PEAK: 80.0m</div>
          </div>
        </div>

        {/* Live Sparkline */}
        <div
          style={{
            position: 'relative',
            height: 58,
            borderRadius: 8,
            backgroundColor: 'rgba(6, 8, 14, 0.65)',
            border: '1px solid rgba(148, 163, 184, 0.1)',
            padding: '4px 6px',
          }}
        >
          <svg width="280" height="56" style={{ overflow: 'visible' }}>
            {/* Baseline 65 min */}
            <line
              x1="0"
              y1={56 - ((65 - 60) / 24) * 56}
              x2="280"
              y2={56 - ((65 - 60) / 24) * 56}
              stroke="rgba(56, 189, 248, 0.28)"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            {/* Peak 80 min */}
            <line
              x1="0"
              y1={56 - ((80 - 60) / 24) * 56}
              x2="280"
              y2={56 - ((80 - 60) / 24) * 56}
              stroke="rgba(251, 113, 133, 0.25)"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
            <path
              d={sparklinePath}
              fill="none"
              stroke={accentColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Route Distribution Bars */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 7,
            fontFamily: '"JetBrains Mono", Consolas, monospace',
            fontSize: 11,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', color: COLORS.slateLight }}>
            <span>S→A→E / S→B→E</span>
            <span>{topShare + botShare}%</span>
          </div>
          <div
            style={{
              height: 5,
              borderRadius: 3,
              backgroundColor: 'rgba(148, 163, 184, 0.14)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${topShare + botShare}%`,
                height: '100%',
                backgroundColor: COLORS.cyan,
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              color: shortShare > 0 ? COLORS.gold : COLORS.slateMuted,
              marginTop: 2,
            }}
          >
            <span>S→A→B→E (SHORTCUT)</span>
            <span>{shortShare}%</span>
          </div>
          <div
            style={{
              height: 5,
              borderRadius: 3,
              backgroundColor: 'rgba(148, 163, 184, 0.14)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${shortShare}%`,
                height: '100%',
                backgroundColor: avgCommute > 72 ? COLORS.crimson : COLORS.gold,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
