import React, { useEffect, useRef, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import {
  drawCoverSlantedBadge,
  drawDemCardFrame,
  drawGeoRiverPath,
} from './canvasHelpers';
import {
  RS_COLORS,
  RS_DEM_REGIONS,
  YANGTZE_LONLAT,
  YELLOW_LONLAT,
  projectLonLatToDemPx,
} from './constants';

export interface RiversSwapCoverProps {
  variant?: '9x16' | '3x4';
}

export const RiversSwapCover: React.FC<RiversSwapCoverProps> = ({
  variant = '9x16',
}) => {
  const is9x16 = variant === '9x16';
  const width = 1080;
  const height = is9x16 ? 1920 : 1440;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [demImg, setDemImg] = useState<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender(`Preloading Rivers Swap Cover (${variant}) DEM`)
  );

  useEffect(() => {
    let cancelled = false;
    let resolvedHandle = false;
    const finish = () => {
      if (!resolvedHandle) {
        resolvedHandle = true;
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
        setDemImg(img);
        setLoaded(true);
      }
      finish();
    };
    img.onerror = () => {
      if (!cancelled) setLoaded(true);
      finish();
    };
    img.src = staticFile('rivers_swap_dem/dem_china_dual_base.jpg');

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

    // Rich vertical atmospheric radial backdrop
    const bg = ctx.createRadialGradient(
      width * 0.5,
      height * 0.54,
      50,
      width * 0.5,
      height * 0.5,
      height * 0.78
    );
    bg.addColorStop(0, '#09233D');
    bg.addColorStop(0.55, '#051226');
    bg.addColorStop(1, RS_COLORS.bgDeep);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Top eyebrow pill
    const eyeY = is9x16 ? 185 : 108;
    ctx.save();
    ctx.fillStyle = 'rgba(5, 16, 36, 0.92)';
    ctx.strokeStyle = RS_COLORS.yangtzeCyan;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(width * 0.5 - 260, eyeY - 26, 520, 52, 999);
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 28px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = RS_COLORS.yangtzeCyan;
    ctx.fillText('VIBE知识大赏 · 水文假想推演', width * 0.5, eyeY + 1);
    ctx.restore();

    // Giant two-line stacked title
    const titleY1 = is9x16 ? 310 : 212;
    const titleY2 = is9x16 ? 430 : 318;
    const titleSz = is9x16 ? 104 : 92;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 24;
    ctx.font = `900 ${titleSz}px "Noto Serif SC", "Noto Sans SC", serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText('假如长江黄河', width * 0.5, titleY1);

    const gText = ctx.createLinearGradient(160, titleY2 - 40, 920, titleY2 + 40);
    gText.addColorStop(0, RS_COLORS.yangtzeCyan);
    gText.addColorStop(0.5, RS_COLORS.yellowAmber);
    gText.addColorStop(1, RS_COLORS.dangerRed);
    ctx.fillStyle = gText;
    ctx.fillText('河床完全对调?!', width * 0.5, titleY2);
    ctx.restore();

    // Centerpiece real AWS Terrarium China Dual-River DEM
    const mapCy = is9x16 ? 920 : 695;
    const mapMaxW = is9x16 ? 880 : 790;
    const mapMaxH = is9x16 ? 760 : 590;

    const box = drawDemCardFrame(ctx, {
      regionId: 'china_dual',
      baseImg: demImg ?? undefined,
      cx: width * 0.5,
      cy: mapCy,
      maxW: mapMaxW,
      maxH: mapMaxH,
      caption: '实测 AWS Terrarium DEM · 双河跨纬度空间互换',
      borderColor: 'rgba(56, 189, 248, 0.62)',
    });

    if (box) {
      drawGeoRiverPath(ctx, 'china_dual', box, YELLOW_LONLAT, {
        color: RS_COLORS.yellowAmber,
        glowColor: '#FEF08A',
        lineWidth: 7.5,
      });
      drawGeoRiverPath(ctx, 'china_dual', box, YANGTZE_LONLAT, {
        color: RS_COLORS.yangtzeCyan,
        glowColor: '#BAE6FD',
        lineWidth: 8,
      });

      // Dramatic bidirectional swap arrows bridging the rivers
      const rgn = RS_DEM_REGIONS.china_dual;
      const pTop = projectLonLatToDemPx(rgn, 113.0, 35.6, box);
      const pBot = projectLonLatToDemPx(rgn, 113.0, 29.8, box);
      ctx.save();
      ctx.strokeStyle = '#FFFFFF';
      ctx.shadowColor = RS_COLORS.dangerRed;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(pTop.x - 44, pTop.y);
      ctx.lineTo(pBot.x - 44, pBot.y);
      ctx.moveTo(pTop.x - 58, pBot.y - 20);
      ctx.lineTo(pBot.x - 44, pBot.y);
      ctx.lineTo(pTop.x - 30, pBot.y - 20);
      ctx.stroke();

      ctx.strokeStyle = RS_COLORS.yangtzeCyan;
      ctx.beginPath();
      ctx.moveTo(pBot.x + 44, pBot.y);
      ctx.lineTo(pTop.x + 44, pTop.y);
      ctx.moveTo(pBot.x + 30, pTop.y + 20);
      ctx.lineTo(pTop.x + 44, pTop.y);
      ctx.lineTo(pBot.x + 58, pTop.y + 20);
      ctx.stroke();
      ctx.restore();

      // Slanted crimson stamp on upper-right of DEM card
      drawCoverSlantedBadge(ctx, {
        cx: box.x + box.w - 64,
        cy: box.y + 66,
        line1: '16倍水量',
        line2: '悬河炸堤',
      });
    }

    // Three ultra-legible mobile takeaway strips below the map
    const listY0 = is9x16 ? 1425 : 1095;
    const stepY = is9x16 ? 78 : 66;
    const bullets = [
      { text: '高出地面十米 · 江南梅雨首日直接溃堤', col: RS_COLORS.yangtzeCyan },
      { text: '十六亿吨黄沙 · 千年后各自重塑原本江河', col: RS_COLORS.yellowAmber },
      { text: '冰封与咸潮 · 大运河甚至变成北粮南运!', col: RS_COLORS.alertCoral },
    ];
    bullets.forEach((b, i) => {
      const yPos = listY0 + i * stepY;
      ctx.save();
      ctx.fillStyle = 'rgba(4, 12, 26, 0.90)';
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

    // Bottom anchor tag pill
    const tagY = is9x16 ? 1720 : 1345;
    ctx.save();
    ctx.fillStyle = 'rgba(5, 16, 36, 0.92)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(width * 0.5 - 390, tagY - 26, 780, 52, 999);
    ctx.fill();
    ctx.stroke();

    ctx.font = '800 28px "Noto Sans SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = RS_COLORS.textSub;
    ctx.fillText(
      '实测 Terrarium DEM × 悬河剖面 × 南水北调工程破局',
      width * 0.5,
      tagY + 1
    );
    ctx.restore();
  }, [loaded, demImg, width, height, is9x16]);

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: RS_COLORS.bgDeep,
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
