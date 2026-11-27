import React from 'react';
import { COLORS } from '../constants';

interface EndCardProps {
  sec: number;
}

export const EndCard: React.FC<EndCardProps> = ({ sec }) => {
  if (sec < 49.0) return null;

  const progress = Math.min(1, Math.max(0, (sec - 49.0) / 1.2));
  const subProgress = Math.min(1, Math.max(0, (sec - 50.2) / 1.2));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        background: `rgba(6, 8, 14, ${(0.58 * progress).toFixed(3)})`,
      }}
    >
      <div
        style={{
          opacity: progress,
          transform: `translateY(${(1 - progress) * 16}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: '"JetBrains Mono", Consolas, monospace',
            fontSize: 13,
            letterSpacing: '0.28em',
            color: COLORS.cyanBright,
          }}
        >
          DIETRICH BRAESS · 1968
        </div>

        <div
          style={{
            fontFamily:
              '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif',
            fontSize: 56,
            fontWeight: 600,
            letterSpacing: '0.12em',
            color: COLORS.textPrimary,
          }}
        >
          布莱斯悖论
        </div>

        <div
          style={{
            fontFamily: '"Inter", "Segoe UI", sans-serif',
            fontSize: 22,
            letterSpacing: '0.18em',
            color: COLORS.slateLight,
            marginTop: -6,
          }}
        >
          BRAESS&apos;S PARADOX
        </div>

        {/* Minimal visual equation */}
        <div
          style={{
            opacity: subProgress,
            marginTop: 18,
            padding: '12px 28px',
            borderRadius: 999,
            border: '1px solid rgba(148, 163, 184, 0.22)',
            backgroundColor: 'rgba(10, 15, 28, 0.72)',
            fontFamily: '"JetBrains Mono", Consolas, monospace',
            fontSize: 16,
            color: COLORS.slateLight,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <span style={{ color: COLORS.gold }}>+1 SHORTCUT</span>
          <span>→</span>
          <span style={{ color: COLORS.cyanBright }}>65 min</span>
          <span>→</span>
          <span style={{ color: COLORS.crimson }}>80 min</span>
        </div>

        <div
          style={{
            opacity: subProgress,
            marginTop: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div
            style={{
              fontFamily:
                '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif',
              fontSize: 28,
              fontWeight: 400,
              letterSpacing: '0.08em',
              color: COLORS.textPrimary,
            }}
          >
            局部的捷径，有时正是全局的拥堵
          </div>
          <div
            style={{
              fontFamily: '"Inter", "Segoe UI", sans-serif',
              fontSize: 16,
              letterSpacing: '0.04em',
              color: COLORS.slateMuted,
            }}
          >
            Adding capacity to a network can reduce overall performance.
          </div>
        </div>
      </div>
    </div>
  );
};
