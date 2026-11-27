import React, { useEffect, useRef, useState } from 'react';
import {
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  drawKejuBackdrop,
  KejuImageMap,
  smoothstep,
} from './canvasHelpers';
import { KEJU_HEIGHT, KEJU_WIDTH } from './constants';
import {
  drawAct1FunnelAndTitle,
  drawAct2OriginsAndTang,
  drawAct3SongAntiCheat,
  drawAct4FourTierLadder,
} from './scenes/act1To4';
import {
  drawAct5ExamCellsAndPuSongling,
  drawAct6EightLeggedEssay,
  drawAct7CheatingAndScandal,
  drawAct8AbolitionAndLegacy,
} from './scenes/act5To8';

const ASSET_PATHS: { key: keyof KejuImageMap; file: string }[] = [
  { key: 'songPalace', file: 'keju_assets/song_palace_exam.jpg' },
  { key: 'qiuYingPassList', file: 'keju_assets/qiu_ying_pass_list.jpg' },
  { key: 'xuYangHall', file: 'keju_assets/xu_yang_exam_hall.jpg' },
  { key: 'nanjingCells', file: 'keju_assets/nanjing_cells_photo.jpg' },
  { key: 'beijingCells', file: 'keju_assets/beijing_cells_photo.jpg' },
  { key: 'zhuangyuanScroll', file: 'keju_assets/zhuangyuan_scroll_1598.jpg' },
  { key: 'cheatingGarment', file: 'keju_assets/cheating_garment.jpg' },
  { key: 'cellWoodblock', file: 'keju_assets/cell_woodblock_1605.png' },
];

function sceneAlpha(
  sec: number,
  start: number,
  end: number,
  fade = 0.65
): number {
  const fadeIn = start === 0 ? 1 : smoothstep(start - fade, start + fade, sec);
  const fadeOut =
    end >= 330 ? 1 : 1 - smoothstep(end - fade, end + fade, sec);
  return Math.max(0, Math.min(1, fadeIn * fadeOut));
}

export const KejuCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [images, setImages] = useState<KejuImageMap>({});
  const [loaded, setLoaded] = useState(false);
  const [handle] = useState(() =>
    delayRender('Preloading Keju museum historical plates')
  );

  useEffect(() => {
    let cancelled = false;
    const map: KejuImageMap = {};

    const loadAll = async () => {
      await Promise.all(
        ASSET_PATHS.map(
          ({ key, file }) =>
            new Promise<void>((resolve) => {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.onload = () => {
                map[key] = img;
                resolve();
              };
              img.onerror = () => {
                resolve();
              };
              img.src = staticFile(file);
            })
        )
      );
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
    };

    loadAll();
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

    ctx.clearRect(0, 0, KEJU_WIDTH, KEJU_HEIGHT);
    drawKejuBackdrop(ctx, sec);

    drawAct1FunnelAndTitle(ctx, sec, sceneAlpha(sec, 0, 26), images);
    drawAct2OriginsAndTang(ctx, sec, sceneAlpha(sec, 26, 70));
    drawAct3SongAntiCheat(ctx, sec, sceneAlpha(sec, 70, 110));
    drawAct4FourTierLadder(ctx, sec, sceneAlpha(sec, 110, 164), images);
    drawAct5ExamCellsAndPuSongling(ctx, sec, sceneAlpha(sec, 164, 216), images);
    drawAct6EightLeggedEssay(ctx, sec, sceneAlpha(sec, 216, 256));
    drawAct7CheatingAndScandal(ctx, sec, sceneAlpha(sec, 256, 294), images);
    drawAct8AbolitionAndLegacy(ctx, sec, sceneAlpha(sec, 294, 330));
  }, [sec, loaded, images]);

  return (
    <canvas
      ref={canvasRef}
      width={KEJU_WIDTH}
      height={KEJU_HEIGHT}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};
