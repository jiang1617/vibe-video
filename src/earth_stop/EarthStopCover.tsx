import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawEarthGlobe,
  drawFloatingPill,
  drawShockwaveRing,
  drawVelocityArrow,
  ESImageMap,
} from './canvasHelpers';
import { ES_COLORS } from './constants';

export interface EarthStopCoverProps {
  variant?: '16x9' | '3x4';
}

export const EarthStopCover: React.FC<EarthStopCoverProps> = ({
  variant = '16x9',
}) => {
  const is16x9 = variant === '16x9';
  const width = is16x9 ? 1920 : 1080;
  const height = is16x9 ? 1080 : 1440;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [images, setImages] = useState<ESImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender(`Preloading Earth Stop Cover (${variant}) assets`)
  );

  useEffect(() => {
    let cancelled = false;
    const map: ESImageMap = {};
    const list: { key: keyof ESImageMap; file: string }[] = [
      { key: 'worldMap', file: 'earth_assets/world_map.jpg' },
      { key: 'apolloEarth', file: 'earth_assets/apollo17_earth.jpg' },
    ];

    Promise.all(
      list.map(
        ({ key, file }) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              map[key] = img;
              resolve();
            };
            img.onerror = () => resolve();
            img.src = staticFile(file);
          })
      )
    ).then(async () => {
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore
        }
      }
      if (!cancelled) {
        setImages(map);
        setLoaded(true);
        continueRender(handle);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [handle]);

  useEffect(() => {
    if (!loaded) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    // Deep cosmic radial gradient with subtle danger crimson flare on right
    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * (is16x9 ? 0.55 : 0.60),
      80,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.85
    );
    bg.addColorStop(0, '#121E3E');
    bg.addColorStop(0.55, '#070D20');
    bg.addColorStop(1, ES_COLORS.bgDeep);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const earthX = is16x9 ? 1360 : width * 0.5;
    const earthY = is16x9 ? 545 : 855;
    const earthR = is16x9 ? 285 : 275;

    // Crimson supersonic shock aura around Earth brake
    const shockAura = ctx.createRadialGradient(earthX, earthY, earthR * 0.5, earthX, earthY, earthR * 1.65);
    shockAura.addColorStop(0, 'rgba(244, 63, 94, 0.25)');
    shockAura.addColorStop(1, 'rgba(4, 7, 18, 0)');
    ctx.fillStyle = shockAura;
    ctx.fillRect(0, 0, width, height);

    drawShockwaveRing(ctx, earthX, earthY, 0.32, earthR * 1.48, ES_COLORS.dangerRed, 0.85);
    drawShockwaveRing(ctx, earthX, earthY, 0.18, earthR * 1.24, ES_COLORS.sunGold, 0.85);

    // Earth Globe with tectonic fault glow & ocean/equator contrast
    drawEarthGlobe(ctx, {
      cx: earthX,
      cy: earthY,
      radius: earthR,
      rotLonDeg: 35,
      oblateRatio: 1.05,
      worldImg: images.worldMap,
      terminatorMode: 'frozen_split',
      faultGlowProg: 0.92,
      atmosphereColor: ES_COLORS.dangerRed,
      velocityArcProg: 0.96,
      sec: 12.6,
    });

    // Supersonic Eastward Wind Arrows blasting off Earth waist
    for (const dy of [-85, 0, 85]) {
      drawVelocityArrow(
        ctx,
        earthX + earthR * 0.65,
        earthY + dy,
        earthX + earthR * 1.28,
        earthY + dy + (dy === 0 ? 0 : dy > 0 ? 22 : -22),
        1,
        dy === 0 ? ES_COLORS.dangerRed : ES_COLORS.sunGold,
        5,
        false
      );
    }

    // Speedometer Slam Callout near Globe
    drawFloatingPill(
      ctx,
      earthX,
      earthY + earthR + (is16x9 ? 46 : 44),
      '1,670 km/h ➔ 0  瞬间急刹!',
      '#FFFFFF',
      '#BE123C',
      '#FCD34D',
      is16x9 ? 25 : 26
    );

    if (is16x9) {
      // ==================== 16:9 LEFT TYPOGRAPHY + HERO RIGHT GLOBE ====================
      drawFloatingPill(
        ctx,
        490,
        155,
        'VIBE知识大赏 · 4 分钟硬核物理推演',
        '#0F172A',
        ES_COLORS.sunGold,
        '#FFFFFF',
        25
      );

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '900 94px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 24;
      ctx.fillText('如果地球停转一天', 135, 340);

      // High-contrast bi-color second headline line: gold + blazing danger red
      ctx.font = '900 104px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = ES_COLORS.sunGold;
      ctx.fillText('人类能活', 135, 488);
      const w1 = ctx.measureText('人类能活').width;
      ctx.fillStyle = ES_COLORS.dangerRed;
      ctx.fillText('几秒?!', 145 + w1, 488);
      ctx.shadowBlur = 0;

      // Clean 3 bullet shock facts below
      const pts = [
        '第 1 秒 · 465 m/s 万物向东音爆甩飞',
        '第 6 时 · 海水奔向两极露出赤道超级大陆',
        '24 小时 · 瞬间重启遭遇第二次反向急刹',
      ];
      for (let i = 0; i < pts.length; i++) {
        ctx.font = '700 28px "Noto Sans SC", sans-serif';
        ctx.fillStyle = i === 1 ? ES_COLORS.oceanCyan : ES_COLORS.textMain;
        ctx.fillText(pts[i], 140, 640 + i * 56);
      }

      drawFloatingPill(
        ctx,
        ES_WIDTH_CONST(width) * 0.5,
        960,
        '牛顿惯性 × NASA 地球观测 × Esri 零自转海洋模型 × 地磁盾崩塌',
        ES_COLORS.sunGold,
        'rgba(8, 13, 30, 0.94)',
        ES_COLORS.sunGold,
        24
      );
    } else {
      // ==================== 3:4 DOUYIN GRID VERTICAL COVER (1080x1440) ====================
      drawFloatingPill(
        ctx,
        width * 0.5,
        120,
        'VIBE知识大赏 · 4 分钟硬核物理推演',
        '#0F172A',
        ES_COLORS.sunGold,
        '#FFFFFF',
        25
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 24;
      ctx.font = '900 96px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('如果地球停转一天', width * 0.5, 275);

      ctx.font = '900 104px "Noto Sans SC", "PingFang SC", sans-serif';
      const p1 = '人类能活 ';
      const p2 = '几秒?!';
      const w1 = ctx.measureText(p1).width;
      const w2 = ctx.measureText(p2).width;
      const sx = width * 0.5 - (w1 + w2) * 0.5;
      ctx.textAlign = 'left';
      ctx.fillStyle = ES_COLORS.sunGold;
      ctx.fillText(p1, sx, 415);
      ctx.fillStyle = ES_COLORS.dangerRed;
      ctx.fillText(p2, sx + w1, 415);
      ctx.shadowBlur = 0;

      // Bottom high-contrast hook bar
      drawFloatingPill(
        ctx,
        width * 0.5,
        1320,
        '第1秒音爆甩飞 × 海水逃向两极 × 24小时灾难重启',
        ES_COLORS.sunGold,
        'rgba(8, 13, 30, 0.94)',
        ES_COLORS.sunGold,
        25
      );
    }
  }, [loaded, images, is16x9, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        backgroundColor: ES_COLORS.bgDeep,
      }}
    />
  );
};

function ES_WIDTH_CONST(w: number): number {
  return w;
}
