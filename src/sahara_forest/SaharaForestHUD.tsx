import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

import {
  SF_ACTS,
  SF_SHOW_LABEL,
  SF_SUBTITLES,
  SF_TITLE_CARD_WINDOW,
} from './constants';
import { smoothstep } from './motionEngine';
import { SAHARA_PALETTE } from './palette';

function renderHighlightedZh(zh: string, highlight?: string) {
  if (!highlight) return zh;
  const idx = zh.indexOf(highlight);
  if (idx === -1) return zh;
  const before = zh.slice(0, idx);
  const after = zh.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span style={{ color: SAHARA_PALETTE.phosphorusGold }}>{highlight}</span>
      {after}
    </>
  );
}

/**
 * 手机竖屏安全区 HUD：
 * - Top HUD 延迟至 sec >= 0.36 显影，避免与第 0–14 帧嵌入封面产生叠加碰撞
 * - 字幕固定 bottom: 255px，右侧保留 112px 安全区避开抖音赞评图标列
 */
export const SaharaForestHUD: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const activeAct = SF_ACTS.find((a) => sec >= a.startSec && sec < a.endSec) ?? SF_ACTS[SF_ACTS.length - 1];
  const activeSub = SF_SUBTITLES.find((s) => sec >= s.startSec && sec <= s.endSec);

  const hudAlpha = smoothstep(0.36, 0.72, sec);
  const inTitleCard = sec >= SF_TITLE_CARD_WINDOW.startSec && sec <= SF_TITLE_CARD_WINDOW.endSec;
  const titleOpacity = inTitleCard
    ? smoothstep(SF_TITLE_CARD_WINDOW.startSec, SF_TITLE_CARD_WINDOW.startSec + 0.55, sec) *
      (1 - smoothstep(SF_TITLE_CARD_WINDOW.endSec - 0.55, SF_TITLE_CARD_WINDOW.endSec, sec))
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
      {/* 顶部栏：避开刘海与顶部功能键（top: 140px） */}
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
          borderBottom: `1.5px solid ${SAHARA_PALETTE.ruleLine}`,
          paddingBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              padding: '5px 16px',
              borderRadius: 999,
              backgroundColor: 'rgba(244, 185, 86, 0.16)',
              border: `1.5px solid ${SAHARA_PALETTE.sandGold}`,
              color: SAHARA_PALETTE.sandGold,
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
            color: SAHARA_PALETTE.textSecondary,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 1.5,
          }}
        >
          {SF_SHOW_LABEL}
        </span>
      </div>

      {/* 开场宏大电影 Title Card（与地球前景压暗同步） */}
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
              color: SAHARA_PALETTE.emeraldBright,
              letterSpacing: 5,
              marginBottom: 16,
              textShadow: '0 4px 16px rgba(0, 0, 0, 0.9)',
            }}
          >
            PLANETARY BUTTERFLY EFFECT
          </div>
          <div
            style={{
              fontSize: 78,
              fontWeight: 900,
              lineHeight: 1.18,
              color: SAHARA_PALETTE.textPrimary,
              textShadow: '0 8px 28px rgba(0, 0, 0, 0.95)',
            }}
          >
            假如撒哈拉沙漠
            <br />
            <span style={{ color: SAHARA_PALETTE.emeraldBright }}>一夜变成森林</span>
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 32,
              fontWeight: 700,
              color: SAHARA_PALETTE.sandPale,
              textShadow: '0 4px 16px rgba(0, 0, 0, 0.92)',
            }}
          >
            920万km²绿洲 · 为何会饿死万里外的雨林？
          </div>
        </div>
      ) : null}

      {/* 底部竖屏大白话双语字幕区（bottom: 255px 避开底部栏，左对齐安全距） */}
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
              color: SAHARA_PALETTE.textPrimary,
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
              color: SAHARA_PALETTE.textSecondary,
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
