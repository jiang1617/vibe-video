import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawDeepSpaceBackdrop,
  drawFloatingPill,
  drawOrbitingThreeMoonsSystem,
  drawShockwaveRing,
  TMImageMap,
} from './canvasHelpers';
import { TM_COLORS } from './palette';

export interface ThreeMoonsCoverProps {
  variant?: '16x9' | '3x4';
}

export const ThreeMoonsCover: React.FC<ThreeMoonsCoverProps> = ({
  variant = '16x9',
}) => {
  const is16x9 = variant === '16x9';
  const width = is16x9 ? 1920 : 1080;
  const height = is16x9 ? 1080 : 1440;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [images, setImages] = useState<TMImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender(`Preloading Three Moons Cover (${variant}) NASA textures`)
  );

  useEffect(() => {
    let cancelled = false;
    const map: TMImageMap = {};
    const list: { key: keyof TMImageMap; file: string }[] = [
      { key: 'worldMap', file: 'earth_assets/world_map.jpg' },
      { key: 'moonFull', file: 'three_moons_assets/moon_full.jpg' },
      { key: 'ioVolcanic', file: 'three_moons_assets/io_volcanic.jpg' },
      { key: 'europaIcy', file: 'three_moons_assets/europa_icy.jpg' },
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

    if (is16x9) {
      drawDeepSpaceBackdrop(ctx, 14.0, 'ring_aurora', 1.0);
    } else {
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.60,
        60,
        width * 0.5,
        height * 0.5,
        height * 0.85
      );
      bg.addColorStop(0, '#0C1E3E');
      bg.addColorStop(0.55, '#070E24');
      bg.addColorStop(1, TM_COLORS.bgDeep);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
    }

    const gx = is16x9 ? 1365 : width * 0.5;
    const gy = is16x9 ? 515 : 855;
    const er = is16x9 ? 185 : 172;

    // Dramatic Roche Limit ring glow aura behind Earth
    const aura = ctx.createRadialGradient(gx, gy, er * 0.4, gx, gy, er * 2.5);
    aura.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    aura.addColorStop(0.55, 'rgba(252, 211, 77, 0.14)');
    aura.addColorStop(1, 'rgba(3, 6, 18, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);

    drawShockwaveRing(ctx, gx, gy, 0.22, er * 2.4, TM_COLORS.tideCyan, 0.85);

    // Real NASA Earth with 3D Planetary Ring + ALL THREE real photographic moons orbiting around it!
    drawOrbitingThreeMoonsSystem(
      ctx,
      gx,
      gy,
      {
        radius: er,
        rotLonDeg: 35,
        worldImg: images.worldMap,
        tidalBulgeMag: 0.72,
        tidalBulgeAngle: -0.25,
        ringShadowBand: { tiltRad: -0.24, alpha: 0.65 },
      },
      [
        {
          orbitRx: er * 2.15,
          orbitRy: er * 0.85,
          orbitTilt: -0.18,
          angle: -2.72,
          radius: is16x9 ? 54 : 50,
          img: images.moonFull,
          fullIllum: true,
          glowColor: 'rgba(226, 232, 240, 0.42)',
          orbitStrokeColor: 'rgba(226, 232, 240, 0.30)',
        },
        {
          orbitRx: er * 1.98,
          orbitRy: er * 0.76,
          orbitTilt: 0.14,
          angle: -0.45,
          radius: is16x9 ? 48 : 44,
          img: images.ioVolcanic,
          fullIllum: true,
          glowColor: 'rgba(249, 115, 22, 0.48)',
          orbitStrokeColor: 'rgba(252, 211, 77, 0.28)',
        },
        {
          orbitRx: er * 2.38,
          orbitRy: er * 0.94,
          orbitTilt: -0.05,
          angle: 0.85,
          radius: is16x9 ? 42 : 38,
          img: images.europaIcy,
          fullIllum: true,
          glowColor: 'rgba(125, 211, 252, 0.42)',
          orbitStrokeColor: 'rgba(56, 189, 248, 0.25)',
        },
      ],
      {
        sec: 12.0,
        ringProgress: 0.96,
        ringTiltRad: -0.24,
      }
    );

    drawFloatingPill(
      ctx,
      gx,
      gy + er + (is16x9 ? 115 : 108),
      '十倍巨潮撕岸 · 洛希极限碎裂成地球光环',
      '#FFFFFF',
      '#9F1239',
      TM_COLORS.coronaGold,
      is16x9 ? 25 : 25
    );

    if (is16x9) {
      drawFloatingPill(
        ctx,
        490,
        150,
        'VIBE知识大赏 · 有声天文奇观推演',
        '#0F172A',
        TM_COLORS.coronaGold,
        '#FFFFFF',
        25
      );

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '900 90px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 24;
      ctx.fillText('如果地球同时拥有', 135, 325);

      ctx.font = '900 100px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = TM_COLORS.coronaGold;
      ctx.fillText('三颗', 135, 472);
      const w1 = ctx.measureText('三颗').width;
      ctx.fillStyle = TM_COLORS.rocheRed;
      ctx.fillText('月亮会怎样?!', 146 + w1, 472);
      ctx.shadowBlur = 0;

      const pts = [
        '三星连珠 · 十倍海啸每日洗刷沿海城市',
        '银河隐身 · 三重固体潮点燃全球超级火山',
        '混沌终局 · 跌破洛希极限碾碎成土星环',
      ];
      for (let i = 0; i < pts.length; i++) {
        ctx.font = '700 28px "Noto Sans SC", "PingFang SC", sans-serif';
        ctx.fillStyle =
          i === 0
            ? TM_COLORS.tideCyan
            : i === 2
              ? TM_COLORS.rocheRed
              : TM_COLORS.coronaGold;
        ctx.fillText(pts[i], 140, 628 + i * 56);
      }

      drawFloatingPill(
        ctx,
        width * 0.5,
        960,
        'NASA 实拍卫星纹理 × F∝1/d³ 潮汐推演 × 洛希极限 3D 行星环 × 震荡天星',
        TM_COLORS.coronaGold,
        'rgba(6, 11, 26, 0.94)',
        TM_COLORS.coronaGold,
        24
      );
    } else {
      drawFloatingPill(
        ctx,
        width * 0.5,
        118,
        'VIBE知识大赏 · NASA实景天文科普',
        '#0F172A',
        TM_COLORS.coronaGold,
        '#FFFFFF',
        25
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 24;
      ctx.font = '900 92px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('如果地球同时拥有', width * 0.5, 268);

      ctx.font = '900 96px "Noto Sans SC", "PingFang SC", sans-serif';
      const p1 = '三颗';
      const p2 = '月亮会怎样?!';
      const w1 = ctx.measureText(p1).width;
      const w2 = ctx.measureText(p2).width;
      const sx = width * 0.5 - (w1 + w2) * 0.5;
      ctx.textAlign = 'left';
      ctx.fillStyle = TM_COLORS.coronaGold;
      ctx.fillText(p1, sx, 405);
      ctx.fillStyle = TM_COLORS.rocheRed;
      ctx.fillText(p2, sx + w1 + 10, 405);
      ctx.shadowBlur = 0;

      drawFloatingPill(
        ctx,
        width * 0.5,
        1320,
        '十倍超级海啸 × 白昼黑夜 × 洛希极限行星环',
        TM_COLORS.coronaGold,
        'rgba(6, 11, 26, 0.94)',
        TM_COLORS.coronaGold,
        25
      );
    }
  }, [loaded, images, is16x9, width, height]);

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: TM_COLORS.bgDeep,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width, height, display: 'block' }}
      />
    </div>
  );
};
