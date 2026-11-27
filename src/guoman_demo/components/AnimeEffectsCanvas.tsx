import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill } from 'remotion';
import {
  GUOMAN_COLORS,
  clamp01,
  easeOutCubic,
  seededRand,
} from '../constants';
import {
  GUOMAN_EVENTS,
  GUOMAN_HEIGHT,
  GUOMAN_WIDTH,
} from '../timeline';

interface AnimeEffectsCanvasProps {
  sec: number;
}

function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  segments: number,
  jitter: number,
  seed: number,
  colorCore: string,
  colorGlow: string,
  width: number
): void {
  const pts: Array<[number, number]> = [[x0, y0]];
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const bx = x0 + (x1 - x0) * t;
    const by = y0 + (y1 - y0) * t;
    const dx = (seededRand(seed + i * 7.1) - 0.5) * 2 * jitter;
    const dy = (seededRand(seed + i * 11.3) - 0.5) * 2 * jitter;
    pts.push([bx + dx, by + dy]);
  }
  pts.push([x1, y1]);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 外层青蓝辉光
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.strokeStyle = colorGlow;
  ctx.lineWidth = width * 3.4;
  ctx.shadowColor = colorGlow;
  ctx.shadowBlur = 18;
  ctx.stroke();

  // 内层白炽电芯
  ctx.shadowBlur = 0;
  ctx.strokeStyle = colorCore;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

export const AnimeEffectsCanvas: React.FC<AnimeEffectsCanvasProps> = ({ sec }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = GUOMAN_WIDTH;
    const H = GUOMAN_HEIGHT;
    ctx.clearRect(0, 0, W, H);

    const { shot2Sec, shot3Sec, awakeSec, slashSec, titleSlamSec } = GUOMAN_EVENTS;

    // 1. 暴雨夜斜向雨丝 (Shot 1 & Shot 3)
    const inRainShot1 = sec < shot2Sec;
    const inRainShot3 = sec >= shot3Sec && sec < awakeSec;
    if (inRainShot1 || inRainShot3) {
      const count = inRainShot1 ? 185 : 135;
      const isFlash = inRainShot1 && ((sec >= 0.17 && sec <= 0.25) || (sec >= 0.30 && sec <= 0.36));
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const speed = 1650 + seededRand(i * 3.1) * 1150;
        const len = 46 + seededRand(i * 5.7) * 78;
        const baseX = seededRand(i * 7.3) * (W + 420) - 120;
        const baseY = seededRand(i * 11.9) * H;
        const y = (baseY + sec * speed) % (H + 220) - 110;
        const x = baseX - (y / H) * 260;
        const alpha = (isFlash ? 0.55 : 0.24) + seededRand(i * 13.7) * 0.22;
        ctx.strokeStyle = isFlash
          ? `rgba(210, 245, 255, ${alpha.toFixed(3)})`
          : `rgba(175, 210, 235, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.0 + seededRand(i * 17.1) * 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - len * 0.22, y + len);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. 妖将压迫暗黑水墨妖雾粒子 (Shot 2)
    if (sec >= shot2Sec && sec < shot3Sec) {
      const local = sec - shot2Sec;
      ctx.save();
      for (let i = 0; i < 36; i++) {
        const px = seededRand(i * 19.3) * W;
        const py = H - ((seededRand(i * 23.1) * 550 + local * (140 + seededRand(i * 2.9) * 160)) % 920);
        const r = 34 + seededRand(i * 29.7) * 78;
        const grad = ctx.createRadialGradient(px, py, r * 0.1, px, py, r);
        const isCrimson = i % 5 === 0;
        grad.addColorStop(
          0,
          isCrimson ? 'rgba(180, 20, 42, 0.22)' : 'rgba(12, 10, 16, 0.42)'
        );
        grad.addColorStop(1, 'rgba(10, 10, 14, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. 阶梯爆发赤金火星与炽热余烬 (Shot 3 -> Shot 4 -> Shot 5 -> Shot 6)
    if (sec >= shot3Sec) {
      let emberCount = 30;
      let speedY = 260;
      let stretch = 12;
      let radialBurst = false;
      if (sec >= awakeSec && sec < slashSec) {
        emberCount = 95;
        speedY = 580;
        stretch = 24;
      } else if (sec >= slashSec && sec < titleSlamSec) {
        emberCount = 165;
        speedY = 920;
        stretch = 42;
        radialBurst = true;
      } else if (sec >= titleSlamSec) {
        emberCount = 38;
        speedY = 125;
        stretch = 6;
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < emberCount; i++) {
        let x: number;
        let y: number;
        let vx: number;
        let vy: number;

        if (radialBurst) {
          const post = sec - slashSec;
          const angle = seededRand(i * 4.3 + 5) * Math.PI * 2;
          const spd = 280 + seededRand(i * 8.9) * 1150;
          const originX = 520 + (seededRand(i * 2.1) - 0.5) * 180;
          const originY = 860 + (seededRand(i * 6.7) - 0.5) * 260;
          const dist = (seededRand(i * 13.1) * 180 + post * spd) % 1450;
          vx = Math.cos(angle);
          vy = Math.sin(angle);
          x = originX + vx * dist;
          y = originY + vy * dist;
        } else {
          const driftSpd = speedY * (0.65 + seededRand(i * 9.3) * 0.9);
          const sway = Math.sin(sec * (2.5 + seededRand(i * 1.7) * 3.5) + i) * 34;
          x = (seededRand(i * 15.1) * W + sway + W) % W;
          y = H - ((seededRand(i * 17.7) * H + sec * driftSpd) % (H + 140)) + 60;
          vx = sway * 0.015;
          vy = -1;
        }

        const sz = 2.0 + seededRand(i * 21.3) * 4.2;
        const isGold = i % 3 !== 0;
        const alpha = 0.55 + seededRand(i * 31.1) * 0.42;
        ctx.strokeStyle = isGold
          ? `rgba(255, 198, 74, ${alpha.toFixed(2)})`
          : `rgba(255, 76, 36, ${alpha.toFixed(2)})`;
        ctx.lineWidth = sz;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - vx * stretch, y - vy * stretch);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. 苍蓝锯齿雷弧 (Shot 4 觉醒周围 & Shot 5 高潮撕裂)
    if ((sec >= awakeSec && sec < titleSlamSec) || (sec >= 0.17 && sec <= 0.35)) {
      const boltStep = Math.floor(sec * 18);
      if (sec < shot2Sec) {
        // Shot 1 开场天空惊雷
        drawLightningBolt(
          ctx,
          790,
          0,
          640,
          560,
          10,
          55,
          boltStep + 11,
          '#FFFFFF',
          GUOMAN_COLORS.cyanArc,
          3.0
        );
      } else if (sec >= awakeSec && sec < slashSec) {
        // Shot 4 沿斜举断剑剑锋（左下->右上约-28°）贴合跳跃的细碎苍蓝电弧
        for (let b = 0; b < 4; b++) {
          const tPos = 0.15 + seededRand(boltStep * 3 + b * 5) * 0.65;
          const baseX = 110 + tPos * 560;
          const baseY = 1480 - tPos * 320;
          const span = 120 + seededRand(boltStep * 7 + b) * 140;
          const ang = -0.48 + (seededRand(boltStep * 11 + b) - 0.5) * 0.55;
          const sx = baseX + (seededRand(boltStep + b * 2) - 0.5) * 54;
          const sy = baseY + (seededRand(boltStep + b * 3) - 0.5) * 54;
          const ex = sx + Math.cos(ang) * span;
          const ey = sy + Math.sin(ang) * span;
          drawLightningBolt(
            ctx,
            sx,
            sy,
            ex,
            ey,
            7,
            22,
            boltStep * 10 + b,
            '#F4FFFF',
            GUOMAN_COLORS.cyanArc,
            1.7
          );
        }
      } else if (sec >= slashSec && sec < slashSec + 1.65) {
        // Shot 5 爆炸初期苍蓝闪电沿屏幕边缘四射
        for (let b = 0; b < 4; b++) {
          const ang = seededRand(boltStep * 7 + b * 13) * Math.PI * 2;
          const r0 = 360;
          const r1 = 880;
          drawLightningBolt(
            ctx,
            W * 0.5 + Math.cos(ang) * r0,
            H * 0.48 + Math.sin(ang) * r0,
            W * 0.5 + Math.cos(ang + 0.15) * r1,
            H * 0.48 + Math.sin(ang + 0.15) * r1,
            9,
            48,
            boltStep * 17 + b,
            '#FFFFFF',
            GUOMAN_COLORS.cyanArc,
            2.8
          );
        }
      }
    }

    // 5. 漫画放射速度线 Speed Lines (Shot 4 爆发期 & Shot 5 高潮前半段，避开人物面部中心区)
    const inSpeedShot4 = sec >= awakeSec && sec < slashSec;
    const inSpeedShot5 = sec >= slashSec && sec < slashSec + 1.9;
    if (inSpeedShot4 || inSpeedShot5) {
      const intensity = inSpeedShot5
        ? 1 - clamp01((sec - slashSec) / 1.9) * 0.6
        : 0.5 + 0.5 * clamp01((sec - awakeSec) / (slashSec - awakeSec));
      const lineStep = Math.floor(sec * 24);
      const cx = W * 0.5;
      const cy = inSpeedShot4 ? H * 0.39 : H * 0.46;
      const numLines = inSpeedShot5 ? 78 : 54;
      ctx.save();
      for (let i = 0; i < numLines; i++) {
        const ang = (i / numLines) * Math.PI * 2 + (seededRand(lineStep + i) - 0.5) * 0.06;
        const innerR = (inSpeedShot4 ? 380 : 320) + seededRand(lineStep * 3 + i) * 230;
        const outerR = 1320;
        const x0 = cx + Math.cos(ang) * innerR;
        const y0 = cy + Math.sin(ang) * innerR;
        const x1 = cx + Math.cos(ang) * outerR;
        const y1 = cy + Math.sin(ang) * outerR;
        const isWarm = i % 4 === 0;
        const alpha = (0.14 + seededRand(lineStep * 5 + i) * 0.28) * intensity;
        ctx.strokeStyle = isWarm
          ? `rgba(255, 175, 70, ${alpha.toFixed(3)})`
          : `rgba(255, 250, 240, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.5 + seededRand(lineStep * 7 + i) * 3.8;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 6. Shot 5 破妄一斩：对角炽白剑痕撕裂 + 双重扩散冲击波光环
    if (sec >= slashSec && sec < slashSec + 0.65) {
      const t = sec - slashSec;
      const fade = 1 - easeOutCubic(t / 0.65);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // 主对角炽白+朱砂剑弧光
      if (t < 0.36) {
        const slashFade = 1 - easeOutCubic(t / 0.36);
        const wBeam = 44 * slashFade + 6;
        const grad = ctx.createLinearGradient(W * 0.96, H * 0.08, W * 0.04, H * 0.86);
        grad.addColorStop(0, `rgba(255, 180, 60, ${0.95 * slashFade})`);
        grad.addColorStop(0.5, `rgba(255, 255, 255, ${slashFade})`);
        grad.addColorStop(1, `rgba(255, 59, 29, ${0.9 * slashFade})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = wBeam;
        ctx.shadowColor = GUOMAN_COLORS.crimsonFlame;
        ctx.shadowBlur = 35;
        ctx.beginPath();
        ctx.moveTo(W * 0.98, H * 0.06);
        ctx.quadraticCurveTo(W * 0.56, H * 0.44, W * 0.02, H * 0.85);
        ctx.stroke();
      }

      // 两个错峰扩散冲击波圆环
      const rings = [
        { delay: 0.0, maxR: 1220, color: `rgba(255, 224, 150, ${(0.85 * fade).toFixed(3)})`, lw: 14 * fade },
        { delay: 0.06, maxR: 1050, color: `rgba(255, 75, 35, ${(0.72 * fade).toFixed(3)})`, lw: 9 * fade },
      ];
      for (const ring of rings) {
        const rt = clamp01((t - ring.delay) / 0.48);
        if (rt > 0 && rt < 1) {
          const radius = 60 + easeOutCubic(rt) * ring.maxR;
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = Math.max(1.5, ring.lw);
          ctx.beginPath();
          ctx.arc(W * 0.50, H * 0.48, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 7. 斜向水墨劈裂切镜转场 (Shot 1->2, Shot 2->3, Shot 3->4)
    const cutPoints = [shot2Sec, shot3Sec, awakeSec];
    for (const cp of cutPoints) {
      const dist = Math.abs(sec - cp);
      if (dist <= 0.11) {
        const wipeP = (sec - (cp - 0.11)) / 0.22; // 0 -> 1
        const cx = (wipeP * 1.4 - 0.2) * W;
        const bandW = 460 * Math.sin(wipeP * Math.PI);
        if (bandW > 4) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(cx - bandW * 0.5 + 220, 0);
          ctx.lineTo(cx + bandW * 0.5 + 220, 0);
          ctx.lineTo(cx + bandW * 0.5 - 220, H);
          ctx.lineTo(cx - bandW * 0.5 - 220, H);
          ctx.closePath();
          ctx.fillStyle = '#07070A';
          ctx.fill();

          // 水墨边缘附带一道赤金闪刃线条
          ctx.strokeStyle = GUOMAN_COLORS.moltenGold;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(cx + bandW * 0.5 + 220, 0);
          ctx.lineTo(cx + bandW * 0.5 - 220, H);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 8. 电影感暗角 Vignette & 上下极细片框装饰
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.45, W * 0.28, W * 0.5, H * 0.48, H * 0.65);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(4,4,8,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#050508';
    ctx.fillRect(0, 0, W, 36);
    ctx.fillRect(0, H - 36, W, 36);
  }, [sec]);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <canvas
        ref={canvasRef}
        width={GUOMAN_WIDTH}
        height={GUOMAN_HEIGHT}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </AbsoluteFill>
  );
};
