import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

import { TR_ACTS, TR_SHOW_LABEL, TR_SUBTITLES } from './constants';
import { clamp01, DOUYIN_SAFE_ZONE, getStageInkPalette, smoothstep } from './motionEngine';
import { getTimeReverseStageAt } from './stageTheme';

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
 * 《假如时间真的可以倒流》v10.1 严格抖音全面屏安全区 HUD
 * - 顶部栏锁定 left=116, right=164 (width=800), top=168
 * - 底部纯净单行中文大字幕收紧为 48px / <=14汉字，抬升至 bottom=356px，彻底告别全面屏左右裁切与底/右UI遮挡
 */
export const TimeReverseHUD: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const activeAct = TR_ACTS.find((a) => sec >= a.startSec && sec < a.endSec) ?? TR_ACTS[TR_ACTS.length - 1];
  const activeSub = TR_SUBTITLES.find((s) => sec >= s.startSec && sec <= s.endSec);

  const stage = getTimeReverseStageAt(sec);
  const isLightStage = stage.isLight;
  const ink = getStageInkPalette(isLightStage);

  const nearCutFade = Math.min(
    1,
    ...TR_ACTS.slice(0, 4).map((a) => Math.min(1, Math.abs(sec - a.endSec) / 0.22)),
  );
  const hudAlpha = smoothstep(0.12, 0.32, sec) * (0.2 + 0.8 * nearCutFade);

  const subReveal = activeSub ? smoothstep(activeSub.startSec, activeSub.startSec + 0.3, sec) : 0;
  const subBlurPx = (1 - clamp01(subReveal)) * 4.0;
  const subRiseY = (1 - clamp01(subReveal)) * 9;

  const subHighlight = isLightStage
    ? '#B91C1C'
    : stage.kind === 'quantum_indigo'
      ? '#7DD3FC'
      : '#F5D78E';

  const subShadow = isLightStage
    ? '0 2px 16px rgba(246, 242, 233, 0.96), 0 1px 2px rgba(20, 33, 49, 0.16)'
    : '0 4px 22px rgba(3, 6, 12, 0.98), 0 1px 4px rgba(0, 0, 0, 0.92)';

  const rightInset = DOUYIN_SAFE_ZONE.canvasW - DOUYIN_SAFE_ZONE.right; // 164px

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: '"Noto Serif SC", "Songti SC", "Noto Sans SC", serif',
      }}
    >
      {/* 顶部极性自适应导航条（严格锁入 x ∈ [116, 916]） */}
      <div
        style={{
          position: 'absolute',
          top: DOUYIN_SAFE_ZONE.topHudY,
          left: DOUYIN_SAFE_ZONE.left,
          right: rightInset,
          opacity: hudAlpha,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1.5px solid ${ink.ruleLine}`,
          paddingBottom: 12,
        }}
      >
        <span
          style={{
            padding: '5px 16px',
            borderRadius: 999,
            backgroundColor: ink.hudPillBg,
            border: `1.5px solid ${ink.hudPillBorder}`,
            color: isLightStage ? ink.textPrimary : '#F5D78E',
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 0.8,
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          {activeAct.label}
        </span>
        <span
          style={{
            color: ink.textSecondary,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: 1.0,
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          {TR_SHOW_LABEL}
        </span>
      </div>

      {/* 底部纯净中文单行大字幕（48px, bottom=356px, 左右各留超180px绝对免疫全面屏裁剪） */}
      {activeSub ? (
        <div
          style={{
            position: 'absolute',
            bottom: DOUYIN_SAFE_ZONE.subtitleBottomPx,
            left: DOUYIN_SAFE_ZONE.left,
            right: rightInset,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: subReveal,
            transform: `translateY(${subRiseY.toFixed(1)}px)`,
            filter: subBlurPx > 0.3 ? `blur(${subBlurPx.toFixed(1)}px)` : 'none',
          }}
        >
          <div
            style={{
              fontSize: DOUYIN_SAFE_ZONE.subtitleFontSize,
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
        </div>
      ) : null}
    </div>
  );
};
