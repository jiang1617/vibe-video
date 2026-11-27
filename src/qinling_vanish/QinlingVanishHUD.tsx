import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

import { QL_ACTS, QL_SHOW_LABEL, QL_SUBTITLES } from './constants';
import { clamp01, getStageInkPalette, smoothstep } from './motionEngine';
import { getQinlingStageAt } from './stageTheme';

function renderHighlightedZh(zh: string, highlight: string | undefined, accentColor: string) {
  if (!highlight) return zh;
  const idx = zh.indexOf(highlight);
  if (idx === -1) return zh;
  const before = zh.slice(0, idx);
  const after = zh.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span style={{ color: accentColor }}>{highlight}</span>
      {after}
    </>
  );
}

/**
 * v8.0 电影感失焦扫现（Blur-to-Sharp Wipe）极性同步手机竖屏 HUD
 * - 与 Canvas 共用 getQinlingStageAt(sec) 单一事实源，极性 100% 严丝合缝
 * - 字幕采衬线+粗黑混合高级感，摒弃塑料厚白描边，每句自带前 0.32s 左→右柔和失焦扫现动效
 */
export const QinlingVanishHUD: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const activeAct = QL_ACTS.find((a) => sec >= a.startSec && sec < a.endSec) ?? QL_ACTS[QL_ACTS.length - 1];
  const activeSub = QL_SUBTITLES.find((s) => sec >= s.startSec && sec <= s.endSec);

  const stage = getQinlingStageAt(sec);
  const isLightStage = stage.isLight;
  const ink = getStageInkPalette(isLightStage);

  // 第 0–5 帧极短首帧封面溶解后立刻全显 HUD（0.16s 即见），幕间转场前 0.22s 柔隐防跨缝
  const nearCutFade = Math.min(
    1,
    ...QL_ACTS.slice(0, 4).map((a) => Math.min(1, Math.abs(sec - a.endSec) / 0.22)),
  );
  const hudAlpha = smoothstep(0.14, 0.34, sec) * (0.2 + 0.8 * nearCutFade);

  // 字幕前 0.32s 失焦→锐利聚焦与微上浮（对标《运气的形状》丝滑字幕观感）
  const subReveal = activeSub ? smoothstep(activeSub.startSec, activeSub.startSec + 0.32, sec) : 0;
  const subBlurPx = (1 - clamp01(subReveal)) * 4.5;
  const subRiseY = (1 - clamp01(subReveal)) * 10;

  const subHighlight = isLightStage
    ? stage.kind === 'warm_amber'
      ? '#B45309'
      : '#0F766E'
    : stage.kind === 'deep_frost'
      ? '#7DD3FC'
      : '#F5D78E';

  const subShadow = isLightStage
    ? '0 2px 14px rgba(248, 244, 236, 0.92), 0 1px 2px rgba(20, 33, 49, 0.14)'
    : '0 4px 20px rgba(3, 6, 12, 0.96), 0 1px 4px rgba(0, 0, 0, 0.88)';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: '"Noto Serif SC", "Songti SC", "Noto Sans SC", serif',
      }}
    >
      {/* 顶部极性自适应导航条 */}
      <div
        style={{
          position: 'absolute',
          top: 138,
          left: 52,
          right: 112,
          opacity: hudAlpha,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1.5px solid ${ink.ruleLine}`,
          paddingBottom: 14,
        }}
      >
        <span
          style={{
            padding: '5px 18px',
            borderRadius: 999,
            backgroundColor: ink.hudPillBg,
            border: `1.5px solid ${ink.hudPillBorder}`,
            color: isLightStage ? ink.textPrimary : '#F5D78E',
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1,
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          {activeAct.label}
        </span>
        <span
          style={{
            color: ink.textSecondary,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 1.8,
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          {QL_SHOW_LABEL}
        </span>
      </div>

      {/* 底部竖屏大白话双语字幕区（电影级柔和聚焦显影） */}
      {activeSub ? (
        <div
          style={{
            position: 'absolute',
            bottom: 248,
            left: 48,
            right: 108,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            opacity: subReveal,
            transform: `translateY(${subRiseY.toFixed(1)}px)`,
            filter: subBlurPx > 0.3 ? `blur(${subBlurPx.toFixed(1)}px)` : 'none',
          }}
        >
          <div
            style={{
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.24,
              color: ink.textPrimary,
              textShadow: subShadow,
              whiteSpace: 'nowrap',
              letterSpacing: 0.6,
            }}
          >
            {renderHighlightedZh(activeSub.zh, activeSub.highlight, subHighlight)}
          </div>
          <div
            style={{
              fontSize: 26,
              fontWeight: 600,
              fontStyle: 'italic',
              fontFamily: 'Georgia, "Times New Roman", serif',
              color: ink.textSecondary,
              letterSpacing: 0.5,
              textShadow: isLightStage
                ? '0 1px 10px rgba(248, 244, 236, 0.94)'
                : '0 2px 12px rgba(3, 6, 12, 0.96)',
              whiteSpace: 'nowrap',
            }}
          >
            {activeSub.en}
          </div>
        </div>
      ) : null}
    </div>
  );
};
