import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

import {
  GM_ACTS,
  GM_SHOW_LABEL,
  GM_SUBTITLES,
  GM_TITLE_CARD_WINDOW,
} from './constants';
import { smoothstep } from './motionEngine';
import { GLACIER_PALETTE } from './palette';

function renderHighlightedZh(zh: string, highlight?: string) {
  if (!highlight) return zh;
  const idx = zh.indexOf(highlight);
  if (idx === -1) return zh;
  const before = zh.slice(0, idx);
  const after = zh.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span style={{ color: GLACIER_PALETTE.iceCyan }}>{highlight}</span>
      {after}
    </>
  );
}

/**
 * 手机竖屏安全区 HUD：
 * - Top HUD 延迟至 sec >= 0.36 显影，避开第 0–14 帧封面溶解窗口
 * - 字幕 bottom: 255px，右侧保留 112px 安全距避开抖音互动栏
 */
export const GlacierMeltHUD: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const activeAct = GM_ACTS.find((a) => sec >= a.startSec && sec < a.endSec) ?? GM_ACTS[GM_ACTS.length - 1];
  const activeSub = GM_SUBTITLES.find((s) => sec >= s.startSec && sec <= s.endSec);

  const hudAlpha = smoothstep(0.36, 0.72, sec);
  const inTitleCard = sec >= GM_TITLE_CARD_WINDOW.startSec && sec <= GM_TITLE_CARD_WINDOW.endSec;
  const titleOpacity = inTitleCard
    ? smoothstep(GM_TITLE_CARD_WINDOW.startSec, GM_TITLE_CARD_WINDOW.startSec + 0.55, sec) *
      (1 - smoothstep(GM_TITLE_CARD_WINDOW.endSec - 0.55, GM_TITLE_CARD_WINDOW.endSec, sec))
    : 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: '"Noto Sans SC", "Microsoft YaHei", sans-serif',
      }}
    >
      {/* 顶部栏 */}
      <div
        style={{
          position: 'absolute',
          top: 140,
          left: 52,
          right: 112,
          opacity: hudAlpha,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1.5px solid ${GLACIER_PALETTE.ruleLine}`,
          paddingBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              padding: '5px 16px',
              borderRadius: 999,
              backgroundColor: 'rgba(56, 189, 248, 0.16)',
              border: `1.5px solid ${GLACIER_PALETTE.iceCyan}`,
              color: GLACIER_PALETTE.iceCyan,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: 1,
            }}
          >
            {activeAct.label}
          </span>
        </div>
        <span
          style={{
            color: GLACIER_PALETTE.textSecondary,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 1.5,
          }}
        >
          {GM_SHOW_LABEL}
        </span>
      </div>

      {/* 开场宏大 Title Card */}
      {titleOpacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            top: 320,
            left: 52,
            right: 112,
            opacity: titleOpacity,
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: GLACIER_PALETTE.iceCyan,
              letterSpacing: 5,
              marginBottom: 16,
              textShadow: '0 4px 16px rgba(0, 0, 0, 0.9)',
            }}
          >
            GLOBAL CRYOSPHERE COLLAPSE
          </div>
          <div
            style={{
              fontSize: 78,
              fontWeight: 900,
              lineHeight: 1.18,
              color: GLACIER_PALETTE.textPrimary,
              textShadow: '0 8px 28px rgba(0, 0, 0, 0.95)',
            }}
          >
            假如地球所有冰川
            <br />
            <span style={{ color: GLACIER_PALETTE.iceCyan }}>一夜之间融化</span>
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 32,
              fontWeight: 700,
              color: GLACIER_PALETTE.goldWarn,
              textShadow: '0 4px 16px rgba(0, 0, 0, 0.92)',
            }}
          >
            海平面暴涨 66 米 · 哪些城市归海？地球为何变慢？
          </div>
        </div>
      ) : null}

      {/* 底部竖屏大白话双语字幕区 */}
      {activeSub ? (
        <div
          style={{
            position: 'absolute',
            bottom: 255,
            left: 52,
            right: 112,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div
            style={{
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.24,
              color: GLACIER_PALETTE.textPrimary,
              textShadow:
                '0 4px 18px rgba(4, 7, 12, 0.98), -2px -2px 0 rgba(4,7,12,0.92), 2px -2px 0 rgba(4,7,12,0.92), -2px 2px 0 rgba(4,7,12,0.92), 2px 2px 0 rgba(4,7,12,0.92)',
              whiteSpace: 'nowrap',
            }}
          >
            {renderHighlightedZh(activeSub.zh, activeSub.highlight)}
          </div>
          <div
            style={{
              fontSize: 26,
              fontWeight: 600,
              fontStyle: 'italic',
              color: GLACIER_PALETTE.textSecondary,
              letterSpacing: 0.4,
              textShadow: '0 2px 10px rgba(4, 7, 12, 0.96)',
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
