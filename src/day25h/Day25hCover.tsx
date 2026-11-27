import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { drawConcentricEarthClock, drawCoverSlantedBadge } from './canvasHelpers';
import { D25_COLORS } from './constants';
import { drawAnamorphicFlare } from './motionEngine';

export interface Day25hCoverProps {
  variant?: '9x16' | '3x4';
}

export const Day25hCover: React.FC<Day25hCoverProps> = ({
  variant = '9x16',
}) => {
  const is9x16 = variant === '9x16';
  const width = 1080;
  const height = is9x16 ? 1920 : 1440;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [issImg, setIssImg] = useState<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender(`Preloading Day25h Cover v6.5 (${variant})`)
  );

  useEffect(() => {
    let cancelled = false;
    let resolved = false;
    const finish = () => {
      if (!resolved) {
        resolved = true;
        continueRender(handle);
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = async () => {
      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore
        }
      }
      if (!cancelled) {
        setIssImg(img);
        setLoaded(true);
      }
      finish();
    };
    img.onerror = () => {
      if (!cancelled) setLoaded(true);
      finish();
    };
    img.src = staticFile('day25h_assets/iss_earth_limb.jpg');

    return () => {
      cancelled = true;
      finish();
    };
  }, [handle]);

  useEffect(() => {
    if (!loaded) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.52,
      40,
      width * 0.5,
      height * 0.5,
      height * 0.78
    );
    bg.addColorStop(0, '#0C2545');
    bg.addColorStop(0.55, '#051126');
    bg.addColorStop(1, D25_COLORS.bgDeep);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    if (issImg && issImg.complete && issImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.14;
      const sc = Math.max(width / issImg.naturalWidth, height / issImg.naturalHeight);
      const dw = issImg.naturalWidth * sc;
      const dh = issImg.naturalHeight * sc;
      ctx.drawImage(issImg, width * 0.5 - dw * 0.5, height * 0.5 - dh * 0.5, dw, dh);
      ctx.restore();
    }

    // Eyebrow pill
    const eyeY = is9x16 ? 185 : 108;
    ctx.save();
    ctx.fillStyle = 'rgba(3, 8, 22, 0.92)';
    ctx.strokeStyle = D25_COLORS.chronoCyan;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(width * 0.5 - 260, eyeY - 26, 520, 52, 999);
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 28px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = D25_COLORS.chronoCyan;
    ctx.fillText('VIBE知识大赏 · 天文科普推演', width * 0.5, eyeY + 1);
    ctx.restore();

    // Giant two-line stacked title
    const titleY1 = is9x16 ? 310 : 212;
    const titleY2 = is9x16 ? 430 : 318;
    const titleSz = is9x16 ? 102 : 90;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 24;
    ctx.font = `900 ${titleSz}px "Noto Serif SC", "Noto Sans SC", serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('假如一天一夜', width * 0.5, titleY1);

    const gText = ctx.createLinearGradient(160, titleY2 - 40, 920, titleY2 + 40);
    gText.addColorStop(0, D25_COLORS.chronoCyan);
    gText.addColorStop(0.5, D25_COLORS.solarAmber);
    gText.addColorStop(1, D25_COLORS.dangerRed);
    ctx.fillStyle = gText;
    ctx.fillText('变成25小时?!', width * 0.5, titleY2);
    ctx.restore();

    drawAnamorphicFlare(ctx, width * 0.5, titleY2 + 52, 0.58, '#FFFFFF', D25_COLORS.solarAmber, 820);

    // Full-Bleed Concentric 3D Earth + Fractured 25h Astrolabe Ring Centerpiece!
    const heroCy = is9x16 ? 905 : 685;
    const ringR = is9x16 ? 315 : 245;
    const earthR = is9x16 ? 202 : 158;

    drawConcentricEarthClock(ctx, {
      cx: width * 0.5,
      cy: heroCy,
      ringRadius: ringR,
      earthRadius: earthR,
      splitProgress: 0.94,
      sec: 2.6,
      sparkElapsedSec: 0.45,
      hideText: true,
    });

    // Clean digital readout just below concentric ring
    ctx.save();
    const readY = heroCy + ringR + (is9x16 ? 48 : 38);
    ctx.font = '900 44px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = D25_COLORS.solarAmber;
    ctx.fillText('24:00 -> 25:00:00', width * 0.5, readY);
    ctx.restore();

    // High-CTR accessible slanted stamp placed cleanly top-right of concentric ring
    drawCoverSlantedBadge(ctx, {
      cx: width * 0.5 + ringR - 25,
      cy: heroCy - ringR + 28,
      line1: '人类睡不够',
      line2: '海水还北淹!',
    });

    // Three 0.5-second plain-language takeaway strips
    const listY0 = is9x16 ? 1425 : 1095;
    const stepY = is9x16 ? 78 : 66;
    const bullets = [
      { text: '赤道海水退近300米 · 两极反涨500多米', col: D25_COLORS.chronoCyan },
      { text: '同步卫星每天跑偏15° · 一年少半个月', col: D25_COLORS.solarAmber },
      { text: '哈佛证伪25小时钟 · 天天犯困倒时差!', col: D25_COLORS.alertCoral },
    ];
    bullets.forEach((b, i) => {
      const yPos = listY0 + i * stepY;
      ctx.save();
      ctx.fillStyle = 'rgba(3, 8, 22, 0.92)';
      ctx.strokeStyle = `${b.col}88`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(90, yPos - 28, 900, 56, 14);
      ctx.fill();
      ctx.stroke();

      ctx.font = '800 30px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = b.col;
      ctx.fillText(b.text, width * 0.5, yPos + 1);
      ctx.restore();
    });

    const tagY = is9x16 ? 1720 : 1345;
    ctx.save();
    ctx.fillStyle = 'rgba(3, 8, 22, 0.92)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(width * 0.5 - 395, tagY - 26, 790, 52, 999);
    ctx.fill();
    ctx.stroke();

    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = D25_COLORS.textSub;
    ctx.fillText(
      '离心力甩水 × 卫星跑偏 × 2亿年后月亮踩出的未来',
      width * 0.5,
      tagY + 1
    );
    ctx.restore();
  }, [loaded, issImg, width, height, is9x16]);

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: D25_COLORS.bgDeep,
        position: 'relative',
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
