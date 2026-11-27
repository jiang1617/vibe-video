import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GUOMAN_COLORS, GUOMAN_FONTS } from './constants';

export const GuomanDemoCover: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: GUOMAN_COLORS.bgInk }}>
      {/* 高燃高潮画面作为封面底图 */}
      <Img
        src={staticFile('guoman_demo/shot5_slash_climax.png')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: '50% 42%',
          filter: 'contrast(1.14) saturate(1.16)',
        }}
      />

      {/* 上下温和暗角压暗，确保大字片名与标语醒目 */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(6,6,10,0.72) 0%, rgba(6,6,10,0.12) 28%, rgba(6,6,10,0.06) 66%, rgba(6,6,10,0.82) 100%)',
        }}
      />

      {/* 顶部大字片名与朱砂印章 */}
      <div
        style={{
          position: 'absolute',
          top: 108,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontFamily: GUOMAN_FONTS.sans,
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: '0.35em',
            color: GUOMAN_COLORS.moltenGold,
            marginBottom: 14,
            textShadow: '0 2px 10px rgba(0,0,0,0.95)',
          }}
        >
          热血国漫先导样片
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18 }}>
          <span
            style={{
              fontFamily: GUOMAN_FONTS.calligraphy,
              fontSize: 184,
              lineHeight: 1.0,
              color: GUOMAN_COLORS.paperWhite,
              letterSpacing: '0.18em',
              paddingLeft: '0.18em',
              WebkitTextStroke: '3px #0A080C',
              textShadow: `0 0 42px ${GUOMAN_COLORS.crimsonFlame}, 0 0 20px ${GUOMAN_COLORS.moltenGold}, 0 12px 26px rgba(0,0,0,0.95)`,
            }}
          >
            破妄
          </span>

          <div
            style={{
              width: 56,
              height: 56,
              marginBottom: 16,
              backgroundColor: '#B81D18',
              border: '3px solid #F7E8D0',
              boxShadow: '0 6px 16px rgba(0,0,0,0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: GUOMAN_FONTS.calligraphy,
              fontSize: 36,
              color: '#F7F3EA',
              transform: 'rotate(-4deg)',
            }}
          >
            刃
          </div>
        </div>
      </div>

      {/* 底部醒目金字短标语 */}
      <div
        style={{
          position: 'absolute',
          bottom: 180,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            width: 320,
            height: 2,
            background:
              'linear-gradient(90deg, transparent 0%, #FFB830 50%, transparent 100%)',
          }}
        />
        <div
          style={{
            fontFamily: GUOMAN_FONTS.sans,
            fontSize: 44,
            fontWeight: 900,
            letterSpacing: '0.26em',
            color: GUOMAN_COLORS.paperWhite,
            textShadow: `0 0 22px ${GUOMAN_COLORS.crimsonFlame}, 0 4px 16px rgba(0,0,0,0.98)`,
          }}
        >
          剑断，人不屈
        </div>
      </div>
    </AbsoluteFill>
  );
};
