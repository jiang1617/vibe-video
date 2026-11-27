import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  GUOMAN_COLORS,
  GUOMAN_FONTS,
  GUOMAN_SAFE_AREA,
  clamp01,
  easeOutBack,
  easeOutCubic,
  lerp,
  seededRand,
} from '../constants';
import {
  GUOMAN_CUES,
  GUOMAN_EVENTS,
  GUOMAN_FPS,
  GUOMAN_SHOTS,
  GuomanCue,
} from '../timeline';

interface MangaTypographyProps {
  sec: number;
}

function getActiveCue(sec: number): GuomanCue | null {
  for (let i = 0; i < GUOMAN_CUES.length; i++) {
    const cue = GUOMAN_CUES[i];
    const shot = GUOMAN_SHOTS.find((s) => s.id === cue.shotId);
    const maxEnd = shot ? Math.min(cue.endSec + 0.14, shot.endSec - 0.03) : cue.endSec;
    if (sec >= cue.startSec && sec <= maxEnd) {
      return cue;
    }
  }
  return null;
}

function renderHighlightedLine(
  text: string,
  highlight: string,
  accentColor: string
): React.ReactNode {
  if (!highlight) return text;
  const idx = text.indexOf(highlight);
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const after = text.slice(idx + highlight.length);
  return (
    <>
      {before}
      <span
        style={{
          color: accentColor,
          textShadow: `0 0 18px ${accentColor}AA, 0 4px 10px rgba(0,0,0,0.98), -2px -2px 0 #07070A, 2px -2px 0 #07070A, -2px 2px 0 #07070A, 2px 2px 0 #07070A`,
          fontWeight: 900,
          display: 'inline-block',
          transform: 'scale(1.06)',
          margin: '0 2px',
        }}
      >
        {highlight}
      </span>
      {after}
    </>
  );
}

export const MangaTypography: React.FC<MangaTypographyProps> = ({ sec }) => {
  const { awakeSec, slashSec, titleSlamSec } = GUOMAN_EVENTS;
  const activeCue = getActiveCue(sec);

  // 1. 觉醒瞬间书法拟声大字「铮！！」
  const clangStart = awakeSec + 0.06;
  const clangEnd = awakeSec + 1.28;
  const showClang = sec >= clangStart && sec <= clangEnd;
  let clangScale = 1;
  let clangOpacity = 0;
  let clangShakeX = 0;
  let clangShakeY = 0;
  if (showClang) {
    const t = sec - clangStart;
    const enterT = clamp01(t / 0.14);
    const exitT = clamp01((t - 0.88) / 0.34);
    clangScale = lerp(2.35, 1.0, easeOutCubic(enterT));
    clangOpacity = enterT * (1 - easeOutCubic(exitT));
    if (t >= 0.12 && t < 0.28) {
      const f = Math.floor(t * GUOMAN_FPS);
      clangShakeX = (seededRand(f * 13 + 1) - 0.5) * 14;
      clangShakeY = (seededRand(f * 19 + 3) - 0.5) * 14;
    }
  }

  // 2. 高潮破妄挥剑书法招式大字「破 妄」
  const moveStart = slashSec + 0.08;
  const moveEnd = slashSec + 1.28;
  const showMoveTitle = sec >= moveStart && sec <= moveEnd;
  let moveScale = 1;
  let moveOpacity = 0;
  let moveJitterY = 0;
  if (showMoveTitle) {
    const t = sec - moveStart;
    const enterT = clamp01(t / 0.16);
    const exitT = clamp01((t - 0.82) / 0.40);
    moveScale = lerp(2.4, 1.0, easeOutBack(enterT, 1.2));
    moveOpacity = clamp01(enterT * 1.4) * (1 - easeOutCubic(exitT));
    if (t >= 0.12 && t < 0.30) {
      const f = Math.floor(t * GUOMAN_FPS);
      moveJitterY = (seededRand(f * 29 + 5) - 0.5) * 12;
    }
  }

  // 3. 终幕《破妄》片名与印章落版 (Shot 6)
  const showFinalTitle = sec >= titleSlamSec;
  let titleScale = 1;
  let titleOpacity = 0;
  let titleSlamShakeY = 0;
  let sealScale = 0;
  let sealOpacity = 0;
  let lineWidthPct = 0;
  let subOpacity = 0;
  if (showFinalTitle) {
    const t = sec - titleSlamSec;
    const slamT = clamp01(t / 0.24);
    titleScale = lerp(2.55, 1.0, easeOutBack(slamT, 1.15));
    titleOpacity = clamp01(t / 0.12);
    if (t >= 0.18 && t <= 0.34) {
      const f = Math.floor(t * GUOMAN_FPS);
      titleSlamShakeY = (seededRand(f * 37 + 9) - 0.5) * 10;
    }
    const sealT = clamp01((t - 0.22) / 0.22);
    sealScale = lerp(1.9, 1.0, easeOutBack(sealT, 1.4));
    sealOpacity = clamp01((t - 0.22) / 0.10);

    lineWidthPct = easeOutCubic(clamp01((t - 0.32) / 0.38)) * 100;
    subOpacity = easeOutCubic(clamp01((t - 0.44) / 0.35));
  }

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Shot 4 右上角高燃拟声书法「铮！！」 */}
      {showClang && (
        <div
          style={{
            position: 'absolute',
            top: '11.5%',
            right: 68,
            opacity: clangOpacity,
            transform: `translate3d(${clangShakeX.toFixed(1)}px, ${clangShakeY.toFixed(1)}px, 0) rotate(-8deg) scale(${clangScale.toFixed(3)})`,
            fontFamily: GUOMAN_FONTS.calligraphy,
            fontSize: 142,
            lineHeight: 1,
            color: '#FFF4D6',
            WebkitTextStroke: '3px #120606',
            textShadow: `0 0 34px ${GUOMAN_COLORS.crimsonFlame}, 0 0 16px ${GUOMAN_COLORS.moltenGold}, 6px 8px 0 #090608`,
            letterSpacing: '0.04em',
            userSelect: 'none',
          }}
        >
          铮！！
        </div>
      )}

      {/* Shot 5 顶部震撼毛笔招式字「破 妄」 */}
      {showMoveTitle && (
        <div
          style={{
            position: 'absolute',
            top: '10.5%',
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: moveOpacity,
            transform: `translate3d(0, ${moveJitterY.toFixed(1)}px, 0) scale(${moveScale.toFixed(3)})`,
          }}
        >
          <div
            style={{
              fontFamily: GUOMAN_FONTS.calligraphy,
              fontSize: 176,
              lineHeight: 1.05,
              color: '#FFFDF7',
              letterSpacing: '0.22em',
              paddingLeft: '0.22em',
              WebkitTextStroke: '4px #180708',
              textShadow: `0 0 42px ${GUOMAN_COLORS.crimsonFlame}, 0 0 18px ${GUOMAN_COLORS.moltenGold}, 0 10px 24px rgba(0,0,0,0.95)`,
              userSelect: 'none',
            }}
          >
            破妄
          </div>
        </div>
      )}

      {/* Shot 6 终幕电影片名《破妄》+ 朱砂印章「刃」+ 副标题 */}
      {showFinalTitle && (
        <div
          style={{
            position: 'absolute',
            top: '17.5%',
            left: 56,
            right: 124,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `translate3d(0, ${titleSlamShakeY.toFixed(1)}px, 0)`,
          }}
        >
          {/* 主片名行 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 22,
              opacity: titleOpacity,
              transform: `scale(${titleScale.toFixed(3)})`,
            }}
          >
            <span
              style={{
                fontFamily: GUOMAN_FONTS.calligraphy,
                fontSize: 196,
                lineHeight: 1.0,
                color: GUOMAN_COLORS.paperWhite,
                letterSpacing: '0.18em',
                paddingLeft: '0.18em',
                WebkitTextStroke: '3px #0A080C',
                textShadow: `0 0 38px rgba(255, 184, 48, 0.55), 0 0 16px rgba(255, 59, 29, 0.45), 0 12px 28px rgba(0, 0, 0, 0.96)`,
              }}
            >
              破妄
            </span>

            {/* 朱砂方形阴刻印章「刃」 */}
            <div
              style={{
                width: 62,
                height: 62,
                marginBottom: 16,
                backgroundColor: '#B81D18',
                border: '3px solid #F7E8D0',
                boxShadow: '0 6px 18px rgba(0,0,0,0.75), 0 0 16px rgba(255,59,29,0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: GUOMAN_FONTS.calligraphy,
                fontSize: 40,
                color: '#F7F3EA',
                opacity: sealOpacity,
                transform: `scale(${sealScale.toFixed(3)}) rotate(-4deg)`,
              }}
            >
              刃
            </div>
          </div>

          {/* 锋刃金线分割线 */}
          <div
            style={{
              width: `${(lineWidthPct * 0.62).toFixed(1)}%`,
              height: 3,
              marginTop: 24,
              background:
                'linear-gradient(90deg, transparent 0%, #FFB830 22%, #FFF3D1 50%, #FF3B1D 78%, transparent 100%)',
              boxShadow: '0 0 14px rgba(255, 184, 48, 0.7)',
            }}
          />

          {/* 副标题与概念标 */}
          <div
            style={{
              marginTop: 20,
              opacity: subOpacity,
              transform: `translate3d(0, ${((1 - subOpacity) * 14).toFixed(1)}px, 0)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div
              style={{
                fontFamily: GUOMAN_FONTS.sans,
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: '0.32em',
                color: GUOMAN_COLORS.moltenGold,
                textShadow: '0 2px 10px rgba(0,0,0,0.95)',
              }}
            >
              剑断，人不屈
            </div>
            <div
              style={{
                fontFamily: GUOMAN_FONTS.mono,
                fontSize: 18,
                letterSpacing: '0.24em',
                color: 'rgba(247, 243, 234, 0.78)',
                textShadow: '0 2px 8px rgba(0,0,0,0.95)',
              }}
            >
              BLADE OF AWAKENING · DONGHUA DEMO
            </div>
          </div>
        </div>
      )}

      {/* 竖屏安全区人物对话硬字幕 */}
      {activeCue && (() => {
        const localT = sec - activeCue.startSec;
        const enterT = clamp01(localT / 0.13);
        const popScale = lerp(0.92, 1.0, easeOutCubic(enterT));
        const shiftY = lerp(12, 0, easeOutCubic(enterT));
        const isBoss = activeCue.speaker === 'xuansha';
        const badgeAccent = isBoss ? GUOMAN_COLORS.bossCrimsonGlow : GUOMAN_COLORS.moltenGold;
        const textHighlight = isBoss ? '#FF4D62' : GUOMAN_COLORS.moltenGold;

        return (
          <div
            style={{
              position: 'absolute',
              bottom: GUOMAN_SAFE_AREA.subtitleBottomPx,
              left: GUOMAN_SAFE_AREA.leftMarginPx,
              right: GUOMAN_SAFE_AREA.rightMarginPx,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              opacity: clamp01(localT / 0.08),
              transform: `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${popScale.toFixed(3)})`,
            }}
          >
            {/* 国风角色铭牌 */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                padding: '6px 20px',
                backgroundColor: isBoss
                  ? 'rgba(34, 6, 12, 0.84)'
                  : 'rgba(18, 12, 8, 0.84)',
                border: `1.5px solid ${badgeAccent}`,
                boxShadow: `0 0 18px ${badgeAccent}44, 0 4px 12px rgba(0,0,0,0.7)`,
                transform: 'skewX(-10deg)',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  backgroundColor: badgeAccent,
                  transform: 'rotate(45deg)',
                  display: 'inline-block',
                }}
              />
              <span
                style={{
                  fontFamily: GUOMAN_FONTS.sans,
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: '0.24em',
                  color: badgeAccent,
                  transform: 'skewX(10deg)',
                }}
              >
                {activeCue.speakerName}
              </span>
            </div>

            {/* 对白正文（多重浓黑立体描边，高清不遮画面） */}
            <div
              style={{
                fontFamily: GUOMAN_FONTS.sans,
                fontSize: activeCue.zh.length > 16 ? 42 : 46,
                fontWeight: 800,
                lineHeight: 1.38,
                textAlign: 'center',
                color: GUOMAN_COLORS.paperWhite,
                letterSpacing: '0.04em',
                textShadow:
                  '0 5px 14px rgba(0,0,0,0.98), -2.5px -2.5px 0 #060609, 2.5px -2.5px 0 #060609, -2.5px 2.5px 0 #060609, 2.5px 2.5px 0 #060609, 0 0 22px rgba(0,0,0,0.9)',
                maxWidth: 860,
              }}
            >
              {renderHighlightedLine(activeCue.zh, activeCue.highlight, textHighlight)}
            </div>
          </div>
        );
      })()}
    </AbsoluteFill>
  );
};
