import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import {
  GUOMAN_COLORS,
  clamp01,
  easeInCubic,
  easeOutCubic,
  easeOutExpo,
  lerp,
  seededRand,
} from '../constants';
import {
  GUOMAN_CUES,
  GUOMAN_EVENTS,
  GUOMAN_FPS,
  GUOMAN_SHOTS,
  GuomanShot,
} from '../timeline';

interface ShotRendererProps {
  sec: number;
}

function getActiveShot(sec: number): GuomanShot {
  for (let i = 0; i < GUOMAN_SHOTS.length; i++) {
    const s = GUOMAN_SHOTS[i];
    if (sec >= s.startSec && sec < s.endSec) {
      return s;
    }
  }
  return GUOMAN_SHOTS[GUOMAN_SHOTS.length - 1];
}

export const ShotRenderer: React.FC<ShotRendererProps> = ({ sec }) => {
  const shot = getActiveShot(sec);
  const localSec = Math.max(0, sec - shot.startSec);
  const dur = Math.max(0.1, shot.endSec - shot.startSec);
  const progress = clamp01(localSec / dur);
  const localFrame = Math.floor(localSec * GUOMAN_FPS);

  let scale = 1.05;
  let tx = 0;
  let ty = 0;
  let rotateDeg = 0;
  let filter = 'none';
  let objectPosition = '50% 42%';
  let chromaticOffset = 0;
  let warmGlowOpacity = 0;
  let bloodPulseOpacity = 0;
  let flashWhiteOpacity = 0;

  switch (shot.id) {
    case 'shot1': {
      // 绝境暴雨远景：宿命感缓慢推镜 + 开头惊雷闪烁
      objectPosition = '50% 50%';
      scale = lerp(1.04, 1.14, easeOutCubic(progress));
      ty = lerp(8, -18, progress);
      const isLightning1 = sec >= 0.17 && sec <= 0.25;
      const isLightning2 = sec >= 0.30 && sec <= 0.36;
      if (isLightning1 || isLightning2) {
        filter = 'brightness(1.38) contrast(1.20) saturate(1.12)';
      } else {
        filter = 'contrast(1.06) saturate(1.05)';
      }
      break;
    }

    case 'shot2': {
      // 妖将威压：前 0.32s 急推刹车 + 威压震屏 + 暗红呼吸压迫
      objectPosition = '50% 24%';
      const snapT = clamp01(localSec / 0.32);
      const driftT = clamp01((localSec - 0.32) / Math.max(0.2, dur - 0.32));
      scale = lerp(1.02, 1.15, easeOutExpo(snapT)) + lerp(0, 0.07, driftT);
      ty = lerp(14, -10, easeOutCubic(progress));
      if (localSec < 0.35) {
        const amp = (1 - localSec / 0.35) * 11;
        tx = (seededRand(localFrame * 13 + 1) - 0.5) * 2 * amp;
        ty += (seededRand(localFrame * 17 + 2) - 0.5) * 2 * amp;
      }
      bloodPulseOpacity = 0.22 + 0.14 * Math.sin(localSec * 4.2);
      filter = 'contrast(1.10) saturate(1.08)';
      break;
    }

    case 'shot3': {
      // 残剑不屈：前段低沉推镜，第二句起点动态锁帧触发锐利微震+上仰，断剑发光呼应
      objectPosition = '50% 26%';
      const c04Cue = GUOMAN_CUES.find((c) => c.id === 'c04_hero2');
      const c04LocalStart = Math.max(
        0.5,
        (c04Cue ? c04Cue.startSec : shot.startSec + 1.8) - shot.startSec
      );
      const riseT = clamp01((localSec - c04LocalStart) / 0.45);
      scale = lerp(1.05, 1.11, progress) + lerp(0, 0.04, easeOutCubic(riseT));
      ty = lerp(10, -14, easeOutCubic(progress));
      if (localSec >= c04LocalStart && localSec < c04LocalStart + 0.26) {
        const amp = (1 - (localSec - c04LocalStart) / 0.26) * 9;
        tx = (seededRand(localFrame * 19 + 5) - 0.5) * 2 * amp;
        ty += (seededRand(localFrame * 23 + 9) - 0.5) * 2 * amp;
      }
      warmGlowOpacity = 0.28 + 0.20 * riseT + 0.08 * Math.sin(localSec * 6.5);
      filter = 'contrast(1.08) saturate(1.06)';
      break;
    }

    case 'shot4': {
      // 炎瞳觉醒：切入 3 帧冲击缩放过冲 -> 能量颤动升级 -> 结尾 0.24s 蓄力暗缩 (Anticipation)
      objectPosition = '50% 28%';
      const slamT = clamp01(localSec / 0.16);
      const baseScale =
        localSec < 0.16
          ? lerp(1.28, 1.13, easeOutCubic(slamT))
          : lerp(1.13, 1.24, clamp01((localSec - 0.16) / Math.max(0.2, dur - 0.40)));

      // 最后 0.24s 蓄力收缩迎接大招
      const antiStart = Math.max(0.4, dur - 0.24);
      const antiT = clamp01((localSec - antiStart) / 0.24);
      const antiScaleDelta = -0.045 * easeInCubic(antiT);
      scale = baseScale + antiScaleDelta;

      // 微倾斜 + 随蓄力增长的颤动
      rotateDeg = lerp(-1.4, -0.4, progress);
      const tremorAmp = lerp(1.5, 6.0, easeInCubic(progress));
      tx = (seededRand(localFrame * 31 + 3) - 0.5) * 2 * tremorAmp;
      ty = (seededRand(localFrame * 37 + 7) - 0.5) * 2 * tremorAmp;

      // 真空蓄力 80ms 略压暗对比制造炸裂反差
      const vacDark = sec >= GUOMAN_EVENTS.slashSec - 0.09 ? 0.78 : 1 - 0.16 * antiT;
      filter = `contrast(${(1.14 + 0.10 * progress).toFixed(2)}) saturate(${(1.18 + 0.15 * progress).toFixed(2)}) brightness(${vacDark.toFixed(2)})`;
      warmGlowOpacity = 0.22 + 0.22 * progress;
      break;
    }

    case 'shot5': {
      // 破妄一剑 · 核心高潮：Impact Frame -> Hit-Stop 顿帧+震屏色散 -> 子弹时间慢拉
      objectPosition = '50% 42%';
      if (localFrame === 0) {
        scale = 1.26;
        filter = 'grayscale(100%) contrast(340%) brightness(1.38) invert(100%)';
        flashWhiteOpacity = 0.35;
      } else if (localFrame === 1) {
        scale = 1.26;
        filter = 'grayscale(100%) contrast(310%) brightness(1.42)';
      } else if (localFrame === 2) {
        scale = 1.26;
        filter = 'grayscale(100%) contrast(290%) brightness(1.28) invert(90%)';
      } else if (localFrame <= 6) {
        // Hit-Stop 顿帧定格 + 剧烈高频震屏 + 红青色散
        scale = 1.26;
        const amp = 26 * (1 - (localFrame - 3) / 5);
        tx = (seededRand(localFrame * 41 + 11) - 0.5) * 2 * amp;
        ty = (seededRand(localFrame * 43 + 17) - 0.5) * 2 * amp;
        rotateDeg = (seededRand(localFrame * 47 + 19) - 0.5) * 2.2;
        chromaticOffset = 10 * (1 - (localFrame - 3) / 6);
        filter = 'contrast(1.22) saturate(1.26) brightness(1.10)';
      } else {
        // 史诗子弹时间缓拉释压
        const postSec = localSec - 7 / GUOMAN_FPS;
        const postT = clamp01(postSec / Math.max(0.3, dur - 7 / GUOMAN_FPS));
        scale = lerp(1.25, 1.05, easeOutCubic(postT));
        const shakeDecay = Math.max(0, 1 - postSec / 0.45);
        if (shakeDecay > 0) {
          const amp = 10 * shakeDecay * shakeDecay;
          tx = (seededRand(localFrame * 53 + 2) - 0.5) * 2 * amp;
          ty = (seededRand(localFrame * 59 + 8) - 0.5) * 2 * amp;
        }
        chromaticOffset = Math.max(0, 4 * shakeDecay);
        filter = 'contrast(1.12) saturate(1.16) brightness(1.04)';
      }
      break;
    }

    case 'shot6': {
      // 终幕片名落版底图：炽白剑芒余晖闪切入 + 平滑舒缓后拉
      objectPosition = '50% 48%';
      scale = lerp(1.10, 1.02, easeOutCubic(progress));
      ty = lerp(-8, 6, progress);
      flashWhiteOpacity = localSec < 0.24 ? (1 - easeOutCubic(localSec / 0.24)) * 0.72 : 0;
      warmGlowOpacity = 0.14 + 0.08 * Math.sin(localSec * 3.0);
      filter = 'contrast(1.08) saturate(1.04)';
      break;
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: GUOMAN_COLORS.bgInk, overflow: 'hidden' }}>
      {/* 主图渲染层 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${rotateDeg.toFixed(2)}deg)`,
          transformOrigin: '50% 44%',
          filter,
          willChange: 'transform, filter',
        }}
      >
        <Img
          src={staticFile(shot.image)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition,
            display: 'block',
          }}
        />
      </div>

      {/* Shot 5 打击瞬间红青色散偏移层 (Chromatic Aberration) */}
      {chromaticOffset > 0.4 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translate3d(${(tx + chromaticOffset).toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
              opacity: 0.28,
              mixBlendMode: 'screen',
              filter: 'sepia(100%) saturate(600%) hue-rotate(-35deg)',
              pointerEvents: 'none',
            }}
          >
            <Img
              src={staticFile(shot.image)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition,
              }}
            />
          </div>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translate3d(${(tx - chromaticOffset).toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`,
              opacity: 0.24,
              mixBlendMode: 'screen',
              filter: 'sepia(100%) saturate(500%) hue-rotate(145deg)',
              pointerEvents: 'none',
            }}
          >
            <Img
              src={staticFile(shot.image)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition,
              }}
            />
          </div>
        </>
      )}

      {/* Shot 2 反派暗红压迫呼吸脉冲 */}
      {bloodPulseOpacity > 0 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 35%, transparent 25%, rgba(160, 12, 32, 0.42) 88%, rgba(45, 2, 10, 0.72) 100%)',
            opacity: bloodPulseOpacity,
            mixBlendMode: 'multiply',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Shot 3 / 4 / 6 残剑或龙焰赤金呼吸辉光 */}
      {warmGlowOpacity > 0 && (
        <AbsoluteFill
          style={{
            background:
              shot.id === 'shot3'
                ? 'radial-gradient(circle at 58% 66%, rgba(255, 110, 30, 0.65) 0%, rgba(255, 60, 20, 0.22) 28%, transparent 56%)'
                : shot.id === 'shot4'
                  ? 'radial-gradient(circle at 46% 52%, rgba(255, 130, 32, 0.52) 0%, rgba(255, 50, 18, 0.18) 38%, transparent 66%)'
                  : 'radial-gradient(circle at 65% 68%, rgba(255, 145, 45, 0.45) 0%, transparent 45%)',
            opacity: warmGlowOpacity,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Shot 6 中上部温和墨晕压暗衬底，确保大字片名《破妄》极致醒目 */}
      {shot.id === 'shot6' && (
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg, rgba(6,6,10,0.68) 0%, rgba(6,6,10,0.42) 34%, rgba(6,6,10,0.06) 60%, rgba(6,6,10,0.45) 100%)',
            pointerEvents: 'none',
          }}
        />
      )}

      {/* 底部字幕安全区渐变暗衬（极轻柔自然融入画面底部 26%） */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, transparent 62%, rgba(5, 5, 8, 0.56) 82%, rgba(5, 5, 8, 0.84) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* 切镜白闪 / 剑芒冲击闪光 */}
      {flashWhiteOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#FFF6E6',
            opacity: flashWhiteOpacity,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
