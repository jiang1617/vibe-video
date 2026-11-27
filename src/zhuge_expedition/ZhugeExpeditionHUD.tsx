import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

import { ZG_ACTS, ZG_SUBTITLES, ZHUGE_SHOW_LABEL } from './constants';
import { clamp01, getStageInkPalette, smoothstep } from './motionEngine';
import { getZhugeStageAt } from './stageTheme';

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
 * 《假如诸葛亮北伐成功》v9.0 纯净历史推演竖屏 HUD
 * - 废除冗余英文翻译行，底部专留单行 58px 高对比中文大白话（失焦扫现），释放中间画幅给竹简、古画与沙盘
 * - 与 Canvas 共用 getZhugeStageAt(sec) 单一事实源，确保深暗与宣纸舞台极性 100% 同步
 */
export const ZhugeExpeditionHUD: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const activeAct = ZG_ACTS.find((a) => sec >= a.startSec && sec < a.endSec) ?? ZG_ACTS[ZG_ACTS.length - 1];
  const activeSub = ZG_SUBTITLES.find((s) => sec >= s.startSec && sec <= s.endSec);

  const stage = getZhugeStageAt(sec);
  const isLightStage = stage.isLight;
  const ink = getStageInkPalette(isLightStage);

  const nearCutFade = Math.min(
    1,
    ...ZG_ACTS.slice(0, 4).map((a) => Math.min(1, Math.abs(sec - a.endSec) / 0.22)),
  );
  const hudAlpha = smoothstep(0.12, 0.32, sec) * (0.2 + 0.8 * nearCutFade);

  // 字幕前 0.30s 柔和失焦扫现与微上浮
  const subReveal = activeSub ? smoothstep(activeSub.startSec, activeSub.startSec + 0.30, sec) : 0;
  const subBlurPx = (1 - clamp01(subReveal)) * 4.2;
  const subRiseY = (1 - clamp01(subReveal)) * 10;

  const subHighlight = isLightStage
    ? stage.kind === 'guanzhong_loess'
      ? '#B45309'
      : '#B91C1C'
    : stage.kind === 'wei_frost'
      ? '#7DD3FC'
      : '#F5D78E';

  const subShadow = isLightStage
    ? '0 2px 16px rgba(246, 242, 233, 0.96), 0 1px 2px rgba(20, 33, 49, 0.16)'
    : '0 4px 22px rgba(3, 6, 12, 0.98), 0 1px 4px rgba(0, 0, 0, 0.92)';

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
            letterSpacing: 1.6,
            fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
          }}
        >
          {ZHUGE_SHOW_LABEL}
        </span>
      </div>

      {/* 底部纯净中文单行大字幕（<=16字，单行居中，零英文遮挡） */}
      {activeSub ? (
        <div
          style={{
            position: 'absolute',
            bottom: 248,
            left: 44,
            right: 102,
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
              fontSize: 58,
              fontWeight: 900,
              lineHeight: 1.24,
              color: ink.textPrimary,
              textShadow: subShadow,
              whiteSpace: 'nowrap',
              letterSpacing: 0.8,
            }}
          >
            {renderHighlightedZh(activeSub.zh, activeSub.highlight, subHighlight)}
          </div>
        </div>
      ) : null}
    </div>
  );
};
