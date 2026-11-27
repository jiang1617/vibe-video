import { SA_COLORS, SA_WIDTH } from '../constants';
import {
  clamp01,
  dampedWave,
  drawBambooQuoteCard,
  drawBrushRevealText,
  drawCapsuleBadge,
  drawDynastyRiverMap,
  drawInkArrow,
  drawLacquerCard,
  drawMagnifierLoupe,
  drawMuseumPlate,
  drawShockwaveRing,
  drawSlamStamp,
  drawZhouTripodDing,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  SAImageMap,
  smoothstep,
} from '../canvasHelpers';

export function drawAct1HookAndTitle(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: SAImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const hookFadeOut = 1 - smoothstep(14.5, 15.3, sec);
  const titleFadeIn = smoothstep(15.2, 16.0, sec);
  const titleFadeOut = 1 - smoothstep(21.2, 22.0, sec);

  // ================= Beat A (0 .. 15.3s): Hero River Map Contraction Theater =================
  if (hookFadeOut > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * hookFadeOut;

    // Headline glides in cleanly on start
    const headIn = smoothstep(0.3, 1.0, sec);
    ctx.save();
    ctx.globalAlpha *= headIn;
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '549 年裂变全景：中国版图怎么从 140 多个小国拼成大一统？',
      SA_WIDTH * 0.5,
      146 + lerp(16, 0, easeOutCubic(headIn))
    );
    ctx.restore();

    const progress = clamp01(sec / 14.2);
    const liveYear = Math.round(lerp(770, 221, easeInOutCubic(progress)));

    const currentEra =
      sec < 4.5
        ? ('hundred_states' as const)
        : sec < 8.5
          ? ('five_hegemons' as const)
          : sec < 11.8
            ? ('seven_states' as const)
            : ('qin_sweep' as const);

    const unifyStep =
      sec >= 11.8 ? Math.min(6, Math.floor(((sec - 11.8) / 2.6) * 7)) : 0;

    // Smooth camera pan: starts HUGE and centered (0..3.6s), then glides smoothly left to reveal Right Counter & Relic Panel
    const splitShift = smoothstep(3.6, 4.7, sec);
    const mapX = lerp(290, 150, splitShift);
    const mapW = lerp(1340, 1020, splitShift);

    drawLacquerCard(ctx, mapX, 198, mapW, 480, 'rgba(252, 211, 77, 0.45)');
    drawDynastyRiverMap(ctx, {
      x: mapX + 35,
      y: 226,
      w: mapW - 70,
      h: 424,
      sec,
      era: currentEra,
      unifyStep,
      actionProgress:
        currentEra === 'hundred_states' ? clamp01(sec / 4.3) : 1,
    });

    // Dynamic glowing year odometer inside map corner when centered, then clean corner pill
    const stagePill =
      currentEra === 'hundred_states'
        ? '开局 · 140 余个诸侯小邦'
        : currentEra === 'five_hegemons'
          ? '春秋 · 五霸讲规矩抢老大'
          : currentEra === 'seven_states'
            ? '战国 · 七雄互相血拼兼并'
            : '前 221 年 · 秦王扫六合统一！';
    drawCapsuleBadge(
      ctx,
      mapX + 205,
      244,
      stagePill,
      currentEra === 'qin_sweep' ? '#FFFFFF' : '#0F172A',
      currentEra === 'qin_sweep' ? SA_COLORS.crimson : SA_COLORS.goldBright,
      '#FFFFFF',
      22
    );

    // Shockwave burst at era transitions
    drawShockwaveRing(ctx, mapX + mapW * 0.5, 438, sec - 4.5, 220, SA_COLORS.emerald, 0.7);
    drawShockwaveRing(ctx, mapX + mapW * 0.5, 438, sec - 8.5, 240, SA_COLORS.orange, 0.7);
    drawShockwaveRing(ctx, mapX + mapW * 0.5, 438, sec - 11.8, 280, SA_COLORS.crimson, 0.8);

    // Right Progressive Panel slides in at 3.8s
    const rightIn = smoothstep(3.8, 4.8, sec);
    if (rightIn > 0.01) {
      const rx = 1210 + lerp(60, 0, easeOutCubic(rightIn));
      ctx.save();
      ctx.globalAlpha *= rightIn;
      drawLacquerCard(
        ctx,
        rx,
        198,
        560,
        480,
        currentEra === 'qin_sweep'
          ? 'rgba(225, 29, 72, 0.78)'
          : 'rgba(125, 211, 252, 0.40)'
      );

      // Rolling year clock
      ctx.textAlign = 'center';
      ctx.font = '900 72px "JetBrains Mono", "Noto Sans SC", sans-serif';
      ctx.fillStyle =
        currentEra === 'qin_sweep' ? SA_COLORS.redBright : SA_COLORS.goldBright;
      ctx.fillText(`前 ${liveYear} 年`, rx + 280, 276);

      // Animated Contraction Ladder (4 steps lighting sequentially on cue!)
      const ladderSteps = [
        { label: '140+ 诸侯弹珠小国', start: 4.5, col: SA_COLORS.emerald },
        { label: '5 霸轮流讲规矩坐庄', start: 5.8, col: SA_COLORS.cyanBright },
        { label: '7 雄破规则互相血拼', start: 8.5, col: SA_COLORS.orange },
        { label: '1 家大秦帝国定鼎', start: 11.4, col: '#FECDD3' },
      ];
      const activeIdx =
        sec < 5.8 ? 0 : sec < 8.5 ? 1 : sec < 11.4 ? 2 : 3;

      for (let i = 0; i < ladderSteps.length; i++) {
        const st = ladderSteps[i];
        const rowIn = smoothstep(st.start, st.start + 0.45, sec);
        if (rowIn <= 0.01) continue;
        const isCur = i === activeIdx;
        const ry = 352 + i * 68;
        ctx.save();
        ctx.globalAlpha *= rowIn * (isCur ? 1.0 : 0.48);
        drawLacquerCard(
          ctx,
          rx + 36,
          ry - 24,
          488,
          50,
          isCur ? (i === 3 ? SA_COLORS.crimson : st.col) : 'rgba(148,163,184,0.28)',
          isCur ? (i === 3 ? 'rgba(159, 18, 57, 0.48)' : 'rgba(24, 32, 62, 0.95)') : 'rgba(14, 18, 36, 0.85)',
          12
        );
        ctx.font = `800 23px "Noto Sans SC", sans-serif`;
        ctx.fillStyle = isCur ? st.col : SA_COLORS.textMain;
        ctx.fillText(st.label, rx + 280, ry + 1);
        ctx.restore();
      }

      // 12.2s+: Real Terracotta Army preview corner + stamp!
      const terraIn = smoothstep(12.2, 13.0, sec);
      if (terraIn > 0.02 && images?.terracottaArmy) {
        ctx.save();
        ctx.globalAlpha *= terraIn;
        drawCapsuleBadge(
          ctx,
          rx + 280,
          636,
          '奠定两千年文化基因 · 文明源代码',
          '#0F172A',
          SA_COLORS.cyanBright,
          '#FFFFFF',
          22
        );
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // ================= Beat B (15.2 .. 22.0s): Epic Brush-Reveal Title Card =================
  const tAlpha = titleFadeIn * titleFadeOut;
  if (tAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * tAlpha;

    // Animated horizontal gold rules expanding from center
    const lineExt = lerp(0, 175, easeOutCubic(clamp01((sec - 15.2) / 0.7)));
    ctx.strokeStyle = 'rgba(229, 184, 91, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(SA_WIDTH * 0.5 - 255 - lineExt, 306);
    ctx.lineTo(SA_WIDTH * 0.5 - 255, 306);
    ctx.moveTo(SA_WIDTH * 0.5 + 255, 306);
    ctx.lineTo(SA_WIDTH * 0.5 + 255 + lineExt, 306);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 26px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.fillText('VIBE 知 识 大 赏 · 史 诗 科 普', SA_WIDTH * 0.5, 306);

    // Progressive glowing brush reveal across main serif title
    const brushProg = clamp01((sec - 15.6) / 1.4);
    ctx.save();
    ctx.shadowColor = 'rgba(229, 184, 91, 0.38)';
    ctx.shadowBlur = 28;
    drawBrushRevealText(
      ctx,
      '《 五 百 年 大 洗 牌 ： 春 秋 战 国 》',
      SA_WIDTH * 0.5,
      416,
      brushProg,
      {
        font: '900 66px "Noto Serif SC", "Songti SC", serif',
        fillStyle: SA_COLORS.goldBright,
        glowTipColor: 'rgba(252, 211, 77, 0.75)',
      }
    );
    ctx.restore();

    const subIn = smoothstep(16.7, 17.5, sec);
    if (subIn > 0.01) {
      ctx.save();
      ctx.globalAlpha *= subIn;
      ctx.font = '700 31px "Noto Sans SC", "PingFang SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMain;
      ctx.fillText(
        '时间线全解 × 列国关系变化 × 真实史书原句 × 百家争鸣之谜',
        SA_WIDTH * 0.5,
        514 + lerp(14, 0, easeOutCubic(subIn))
      );

      ctx.font = 'italic 24px "Georgia", serif';
      ctx.fillStyle = SA_COLORS.textSub;
      ctx.fillText(
        'Spring & Autumn to Warring States  ·  770 BCE – 221 BCE',
        SA_WIDTH * 0.5,
        568
      );
      ctx.restore();
    }

    // Four staggered floating highlight pills at bottom
    const pills = [
      '前 770 平王东迁',
      '五霸 vs 七雄',
      '商鞅南门立木',
      '前 221 秦灭六国',
    ];
    for (let i = 0; i < pills.length; i++) {
      const pi = smoothstep(17.6 + i * 0.32, 18.0 + i * 0.32, sec);
      if (pi <= 0.01) continue;
      const sc = easeOutBack(pi, 1.3);
      ctx.save();
      ctx.globalAlpha *= pi;
      ctx.translate(420 + i * 360, 650);
      ctx.scale(sc, sc);
      drawCapsuleBadge(
        ctx,
        0,
        0,
        pills[i],
        '#0F172A',
        i === 3 ? SA_COLORS.crimson : SA_COLORS.goldBright,
        '#FFFFFF',
        22
      );
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct2SpringAutumn(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: SAImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const subBlend = smoothstep(35.8, 37.5, sec);
  const phaseA = 1 - subBlend;

  // ================= Phase A (22 .. 36.6s): Zhou King Honorary Chairman + Da Ke Ding Relic =================
  if (phaseA > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * phaseA;

    const eastMoved = sec >= 27.2;
    const isBossAnalogy = sec >= 32.0;

    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      isBossAnalogy
        ? '周天子沦为只管盖公章的「名誉董事长」· 权力旁落霸主'
        : eastMoved
          ? '前 770 年平王东迁洛邑：王室地盘缩水，九鼎权威悄然裂开'
          : '「春秋」为何如此文艺？源于孔子按四季编纂的鲁国编年史',
      SA_WIDTH * 0.5,
      146
    );

    // Left Card: Rotating Four-Season Chronicle -> East Move Trajectory -> Cracking Bronze Ding!
    drawLacquerCard(ctx, 150, 198, 760, 480, 'rgba(229, 184, 91, 0.48)');

    // 22.4s+: Rotating Seasons Dial behind Ding (`春·夏·秋·冬`)
    const dialIn = smoothstep(22.4, 23.2, sec);
    if (dialIn > 0.01) {
      ctx.save();
      ctx.globalAlpha *= dialIn * (eastMoved ? 0.45 : 0.95);
      const seasons = ['春', '夏', '秋', '冬'];
      const dRot = sec * 0.35;
      for (let i = 0; i < 4; i++) {
        const ang = -Math.PI * 0.5 + dRot + (i * Math.PI) / 2;
        const sx = 530 + Math.cos(ang) * 145;
        const sy = 408 + Math.sin(ang) * 105;
        ctx.font = '900 26px "Noto Serif SC", serif';
        ctx.fillStyle = i % 2 === 0 ? SA_COLORS.goldBright : SA_COLORS.cyanBright;
        ctx.fillText(seasons[i], sx, sy);
      }
      ctx.restore();
    }

    // Top migration vector (`27.2s`: 镐京 ---> 洛邑)
    const moveArrowP = smoothstep(27.2, 28.8, sec);
    if (moveArrowP > 0.01) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textSub;
      ctx.fillText('镐京（西周）', 295, 250);
      ctx.fillStyle = SA_COLORS.goldBright;
      ctx.fillText('洛邑（前770东迁）', 755, 250);
      drawInkArrow(ctx, 385, 250, 645, 250, moveArrowP, SA_COLORS.crimson, 4.5, false);
      ctx.restore();
    } else {
      drawCapsuleBadge(
        ctx,
        530,
        248,
        '孔子修订鲁国《春秋》：一年记四季 → 时代得名',
        '#0F172A',
        SA_COLORS.goldBright,
        '#FFFFFF',
        22
      );
    }

    // Center Bronze Tripod Ding: drains bright power -> visibly cracks down the middle at 28.8s!
    const zhouFade = clamp01(1 - smoothstep(27.8, 32.5, sec) * 0.82);
    const crackProg = smoothstep(28.5, 29.8, sec);
    const shakeX = dampedWave(sec - 28.6, 28, 5) * 9;
    drawZhouTripodDing(ctx, 530 + shakeX, 412, 1.55, zhouFade, crackProg > 0.02, crackProg);
    drawShockwaveRing(ctx, 530, 412, sec - 28.6, 130, SA_COLORS.crimson, 0.7);

    // Live authority power gauge beneath Ding
    const authPct = Math.round(lerp(95, 14, smoothstep(27.8, 32.5, sec)));
    ctx.textAlign = 'left';
    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textSub;
    ctx.fillText(`周王室实际掌控力：${authPct}%`, 220, 560);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.beginPath();
    ctx.roundRect(220, 584, 620, 20, 10);
    ctx.fill();
    ctx.fillStyle = authPct > 50 ? SA_COLORS.goldBright : SA_COLORS.crimson;
    ctx.beginPath();
    ctx.roundRect(220, 584, 620 * (authPct / 100), 20, 10);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.font = '600 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMuted;
    ctx.fillText(
      eastMoved
        ? '地盘缩成巴掌大，没钱没兵全靠祖宗招牌硬撑'
        : '以「春」「秋」二字统摄全年四时：前 770—前 476 年',
      530,
      642
    );

    // Right Stage: 22..32s Real Da Ke Ding Artifact + Swinging Loupe -> 32..36.6s Honorary Chairman Org Chart + SLAM SEAL!
    if (sec < 32.2) {
      const plateOut = 1 - smoothstep(31.4, 32.2, sec);
      const plateIn = smoothstep(22.5, 23.4, sec);
      ctx.save();
      ctx.globalAlpha *= plateIn * plateOut;
      drawMuseumPlate(ctx, images?.daKeDing, {
        x: 960,
        y: 198,
        w: 810,
        h: 480,
        tag: '西周重器',
        caption: '上海博物馆藏 · 大克鼎（王室礼器与九鼎权威象征）',
        zoom: 1.04 + (sec - 22) * 0.012,
        panX: Math.sin(sec * 0.4) * 0.15,
      });

      // Swinging magnifying loupe gliding across inscription / taotie pattern
      const loupeProg = smoothstep(24.0, 29.5, sec);
      if (loupeProg > 0.02 && images?.daKeDing) {
        const lx = lerp(1140, 1460, loupeProg);
        const ly = 395 + Math.sin(sec * 1.4) * 28;
        drawMagnifierLoupe(ctx, images.daKeDing, {
          lensX: lx,
          lensY: ly,
          radius: 92,
          srcNormX: lerp(0.38, 0.62, loupeProg),
          srcNormY: 0.48,
          srcRadiusNorm: 0.13,
          label: '青铜饕餮纹 · 礼制实证',
        });
      }
      ctx.restore();
    }

    if (sec >= 31.6) {
      const chartIn = smoothstep(31.6, 32.4, sec);
      ctx.save();
      ctx.globalAlpha *= chartIn;
      drawLacquerCard(ctx, 950, 198, 820, 480, 'rgba(56, 189, 248, 0.48)');
      drawCapsuleBadge(
        ctx,
        1360,
        244,
        '秒懂东周权力架构：名义老板 vs 实权强藩',
        '#0F172A',
        SA_COLORS.cyanBright,
        '#FFFFFF',
        23
      );

      // Boss Box + Stamp
      const bossShake = dampedWave(sec - 33.4, 30, 5.5) * 8;
      drawLacquerCard(
        ctx,
        1120 + bossShake,
        292,
        480,
        104,
        'rgba(229, 184, 91, 0.55)',
        'rgba(20, 26, 48, 0.94)',
        16
      );
      ctx.textAlign = 'center';
      ctx.font = '800 28px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.goldBright;
      ctx.fillText('名誉董事长：周天子', 1360 + bossShake, 328);
      ctx.font = '600 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMuted;
      ctx.fillText('谁敢抢地盘全看强国愿不愿出头', 1360 + bossShake, 366);

      // Animated connectors down to 3 Hegemons staggered!
      const branchConn = smoothstep(32.5, 33.2, sec);
      drawInkArrow(ctx, 1360, 396, 1360, 444, branchConn, SA_COLORS.goldBright, 3);
      if (branchConn > 0.6) {
        drawInkArrow(ctx, 1360, 444, 1110, 480, (branchConn - 0.6) / 0.4, SA_COLORS.emerald, 3);
        drawInkArrow(ctx, 1360, 444, 1610, 480, (branchConn - 0.6) / 0.4, SA_COLORS.orange, 3);
      }

      const branches = [
        { cx: 1110, name: '齐国巨头', sub: '东边海盐富豪', col: SA_COLORS.emerald, at: 32.8 },
        { cx: 1360, name: '晋国强军', sub: '坐拥北方大盘', col: SA_COLORS.cyanBright, at: 33.1 },
        { cx: 1610, name: '楚国霸主', sub: '长江自带皇冠', col: SA_COLORS.orange, at: 33.4 },
      ];
      for (const b of branches) {
        const bIn = smoothstep(b.at, b.at + 0.45, sec);
        if (bIn <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha *= bIn;
        drawLacquerCard(
          ctx,
          b.cx - 112,
          482,
          224,
          142,
          b.col,
          'rgba(16, 22, 46, 0.94)',
          16
        );
        ctx.font = '800 26px "Noto Sans SC", sans-serif';
        ctx.fillStyle = b.col;
        ctx.fillText(b.name, b.cx, 532);
        ctx.font = '600 21px "Noto Sans SC", sans-serif';
        ctx.fillStyle = SA_COLORS.textMain;
        ctx.fillText(b.sub, b.cx, 578);
        ctx.restore();
      }

      // Crimson stamp slams right beside Zhou King box!
      drawSlamStamp(ctx, 1668, 344, '只管盖章', sec, 33.4, {
        color: SA_COLORS.crimson,
        fontSize: 22,
        angle: -0.1,
      });

      ctx.restore();
    }

    ctx.restore();
  }

  // ================= Phase B (36.6 .. 64.0s): Five Hegemons Spotlight + Zuo Zhuan Rituals =================
  if (subBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * subBlend;

    // 5 crisp beat segments aligned directly to SA_SUBTITLES
    const stageIdx =
      sec < 41.5 ? 0 : sec < 46.5 ? 1 : sec < 51.5 ? 2 : sec < 56.5 ? 3 : 4;

    const titles = [
      '春秋五霸接力赛：齐 · 晋 · 楚 · 吴 · 越轮流扛大旗',
      '前 651 年葵丘之盟：齐桓公喊「尊王攘夷」抢到首霸！',
      '前 632 年城濮之战：晋文公「退避三舍」诱敌反杀楚军',
      '前 606 楚庄王「问九鼎」· 前 473 越王勾践「卧薪尝胆」灭吴',
      '《左传》揭秘：为什么春秋打仗还讲究「礼制与体面」？',
    ];
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(titles[stageIdx], SA_WIDTH * 0.5, 146);

    const activeState = ['齐', '齐', '晋', '越', '楚'][stageIdx];

    // Left Animated Map highlighting exact current Hegemon + 90-li retreat arrows on Jin!
    drawLacquerCard(ctx, 150, 198, 820, 480, 'rgba(52, 211, 153, 0.48)');
    drawDynastyRiverMap(ctx, {
      x: 175,
      y: 222,
      w: 770,
      h: 390,
      sec,
      era: 'five_hegemons',
      highlightState: activeState,
      actionProgress:
        stageIdx === 2 ? smoothstep(46.8, 50.6, sec) : 1,
    });

    const mapFooters = [
      '春秋霸主规则：打赢不吞并，谁当带头大哥周天子认谁',
      '前 651 葵丘之盟：周王亲赐祭肉，认齐桓公为诸侯盟主',
      '前 632 城濮之战：守信退九十里拉长楚军补给，斜刺反杀',
      '前 606 问鼎中原 · 前 473 越灭吴：春秋最后一位江湖霸主',
      '打赢主要求对手「签盟约、纳贡」，极少直接斩草除根',
    ];
    drawCapsuleBadge(
      ctx,
      560,
      636,
      mapFooters[stageIdx],
      '#0F172A',
      stageIdx === 4 ? SA_COLORS.cyanBright : SA_COLORS.goldBright,
      '#FFFFFF',
      22
    );

    // Right Stage: Strictly ONE clean active focus + progressive Bamboo Scroll!
    if (stageIdx === 0) {
      // 36.6..41.5: Sequential Hegemon Medal Strip (lights up 1 by 1)
      drawLacquerCard(ctx, 1010, 198, 760, 232, 'rgba(52, 211, 153, 0.45)');
      drawCapsuleBadge(
        ctx,
        1390,
        244,
        '谁在春秋五大巨头榜上？（轮流坐庄）',
        '#0F172A',
        SA_COLORS.emerald,
        '#FFFFFF',
        23
      );
      const roster = ['齐桓公', '晋文公', '楚庄王', '吴王阖闾', '越王勾践'];
      for (let i = 0; i < roster.length; i++) {
        const mIn = smoothstep(37.2 + i * 0.65, 37.7 + i * 0.65, sec);
        if (mIn <= 0.01) continue;
        const sc = easeOutBack(mIn, 1.35);
        ctx.save();
        ctx.globalAlpha *= mIn;
        ctx.translate(1098 + i * 145, 344);
        ctx.scale(sc, sc);
        drawLacquerCard(ctx, -64, -44, 128, 88, SA_COLORS.goldBright, 'rgba(16, 22, 46, 0.94)', 14);
        ctx.textAlign = 'center';
        ctx.font = '800 23px "Noto Sans SC", sans-serif';
        ctx.fillStyle = SA_COLORS.goldBright;
        ctx.fillText(roster[i], 0, 2);
        ctx.restore();
      }
    } else if (stageIdx === 1) {
      // 41.6..46.5: Qi Huan'gong + Guan Zhong Reform
      drawLacquerCard(ctx, 1010, 198, 760, 232, 'rgba(52, 211, 153, 0.55)');
      drawCapsuleBadge(
        ctx,
        1330,
        244,
        '首霸绝招：高举「尊王攘夷」大旗号令天下',
        '#0F172A',
        SA_COLORS.emerald,
        '#FFFFFF',
        23
      );
      ctx.textAlign = 'center';
      ctx.font = '700 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMain;
      ctx.fillText('管仲改革把海盐与铁器做成强国引擎，国力遥遥领先', 1390, 314);
      const c2 = smoothstep(43.2, 43.9, sec);
      ctx.save();
      ctx.globalAlpha *= c2;
      ctx.fillStyle = SA_COLORS.goldBright;
      ctx.fillText('前 651 年葵丘之盟：周襄王亲赐祭肉承认老大地位！', 1390, 372);
      ctx.restore();
      drawSlamStamp(ctx, 1695, 244, '首霸加冕', sec, 43.5, {
        color: SA_COLORS.goldBright,
        fontSize: 20,
      });
    } else if (stageIdx === 2) {
      // 46.6..51.5: Jin Wen'gong 90-li retreat counter
      drawLacquerCard(ctx, 1010, 198, 760, 232, 'rgba(56, 189, 248, 0.55)');
      drawCapsuleBadge(
        ctx,
        1390,
        244,
        '信用变绝杀：「退避三舍」诱敌深入大破楚军',
        '#0F172A',
        SA_COLORS.cyanBright,
        '#FFFFFF',
        23
      );
      const liCount = Math.round(lerp(0, 90, smoothstep(46.8, 48.2, sec)));
      ctx.textAlign = 'center';
      ctx.font = '900 44px "JetBrains Mono", "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.goldBright;
      ctx.fillText(`后撤 ${liCount} 里`, 1220, 344);
      ctx.font = '700 23px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMain;
      ctx.fillText('兑现昔日流亡承诺', 1220, 392);

      const strikeIn = smoothstep(48.1, 48.8, sec);
      if (strikeIn > 0.01) {
        ctx.save();
        ctx.globalAlpha *= strikeIn;
        drawInkArrow(ctx, 1365, 344, 1445, 344, strikeIn, SA_COLORS.goldBright, 4);
        drawCapsuleBadge(
          ctx,
          1595,
          344,
          '拉长补给线 · 反杀称霸',
          '#FFFFFF',
          SA_COLORS.crimson,
          '#FDA4AF',
          22
        );
        ctx.restore();
      }
    } else if (stageIdx === 3) {
      // 51.6..56.5: Goujian's Real Sword Specimen Plate + Rotating Magnifier Loupe!
      const plateIn = smoothstep(51.6, 52.4, sec);
      ctx.save();
      ctx.globalAlpha *= plateIn;
      drawMuseumPlate(ctx, images?.goujianSword, {
        x: 1010,
        y: 198,
        w: 760,
        h: 232,
        tag: '千年菱形暗格纹',
        caption: '湖北省博物馆藏 · 越王勾践剑（廿年卧薪尝胆灭吴称霸）',
        zoom: 1.06 + (sec - 51.6) * 0.02,
      });
      const sweep = smoothstep(52.3, 55.8, sec);
      if (images?.goujianSword && sweep > 0.02) {
        drawMagnifierLoupe(ctx, images.goujianSword, {
          lensX: lerp(1240, 1550, sweep),
          lensY: 286,
          radius: 64,
          srcNormX: lerp(0.28, 0.56, sweep),
          srcNormY: 0.42,
          srcRadiusNorm: 0.11,
        });
      }
      ctx.restore();
    } else {
      // 56.6..64.0: Zuo Zhuan Ritual Battle Scene (Song Xianggong waiting for enemy)
      drawLacquerCard(ctx, 1010, 198, 760, 232, 'rgba(252, 211, 77, 0.50)');
      drawCapsuleBadge(
        ctx,
        1390,
        244,
        '名场面：等对手渡河排好队列再敲战鼓！',
        '#0F172A',
        SA_COLORS.goldBright,
        '#FFFFFF',
        23
      );
      ctx.textAlign = 'center';
      ctx.font = '700 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMain;
      ctx.fillText('贵族战车交锋把「君子体面」看得极重，胜了只要对方认大哥', 1390, 318);
      ctx.font = '700 23px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.emerald;
      ctx.fillText('绝少连人带城池连根拔起 — 下个时代规则彻底改写！', 1390, 372);
    }

    // Bottom Authentic Bamboo Scroll Quote (Animates progressively at transition points!)
    if (stageIdx < 4) {
      drawBambooQuoteCard(
        ctx,
        1010,
        448,
        760,
        230,
        '《左传·宣公三年》',
        '「问鼎之轻重」',
        '楚庄王打听周天子九鼎多重 — 暗暗试探取代周室的野心',
        '春秋名梗',
        { sec, appearAt: 37.8 }
      );
    } else {
      drawBambooQuoteCard(
        ctx,
        1010,
        448,
        760,
        230,
        '《左传·成公十三年》',
        '「国之大事，在祀与戎」',
        '祭祖与出兵同等讲礼，是春秋贵族最后的体面底线',
        '礼制时代',
        { sec, appearAt: 56.8 }
      );
    }

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct3GreatSplit(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: SAImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const techSwitch = smoothstep(85.5, 87.3, sec);
  const splitPhase = 1 - techSwitch;

  // ================= Phase A (64 .. 86.2s): Three Families Splitting Jin + Zizhi Tongjian =================
  if (splitPhase > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * splitPhase;

    const subPhase = sec < 69.6 ? 0 : sec < 75.0 ? 1 : sec < 80.5 ? 2 : 3;
    const titles = [
      '分水岭爆发：前 453 年「三家分晋」· 一记铁锤劈裂百年老牌霸主！',
      '前 403 年周威烈王竟盖章承认三家分晋 · 「规矩遮羞布」彻底碎裂',
      '司马光震撼开篇《资治通鉴》：这才是战国大洗牌的真实起点！',
      '前 386 年「田氏代齐」上线 · 战国七雄正式凑齐开战阵容！',
    ];

    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(titles[subPhase], SA_WIDTH * 0.5, 146);

    const splitProg = smoothstep(65.2, 69.2, sec);

    // Left Animated Shattering Map
    drawLacquerCard(ctx, 150, 198, 820, 480, 'rgba(251, 146, 60, 0.58)');
    drawDynastyRiverMap(ctx, {
      x: 175,
      y: 222,
      w: 770,
      h: 390,
      sec,
      era: sec >= 80.6 ? 'seven_states' : 'split_jin',
      splitProgress: splitProg,
      highlightState: sec >= 80.6 ? '齐' : undefined,
    });
    drawCapsuleBadge(
      ctx,
      560,
      636,
      sec < 69.6
        ? '前453晋阳之战：韩·赵·魏联手干掉智伯，瓜分老晋国！'
        : sec < 80.6
          ? '前403周威烈王盖章认命：打工仔篡位写进《资治通鉴》！'
          : '前386田氏代齐：齐楚燕韩赵魏秦 7 大巨兽同框集结',
      '#FFFFFF',
      'rgba(190, 18, 60, 0.92)',
      '#FDA4AF',
      22
    );

    // Right Top Progressive Timeline Facts
    drawLacquerCard(ctx, 1010, 198, 760, 224, 'rgba(252, 211, 77, 0.45)');
    const f1In = smoothstep(64.8, 65.5, sec);
    const f2In = smoothstep(69.6, 70.4, sec);
    const f3In = smoothstep(80.6, 81.4, sec);

    // Fact 1
    ctx.save();
    ctx.globalAlpha *= f1In * (subPhase > 0 ? 0.5 : 1.0);
    ctx.textAlign = 'left';
    ctx.font = '800 24px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.orange;
    ctx.fillText('① 前 453 晋阳之战：部下韩赵魏三家瓜分强晋版图', 1052, 248);
    ctx.restore();

    // Fact 2 + Zhou King Slamming Seal!
    if (f2In > 0.01) {
      const shake = dampedWave(sec - 71.2, 26, 5) * 6;
      ctx.save();
      ctx.globalAlpha *= f2In * (subPhase > 1 ? 0.55 : 1.0);
      ctx.textAlign = 'left';
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.redBright;
      ctx.fillText('② 前 403 周威烈王破格盖章：打工仔篡老板竟合法！', 1044 + shake, 308);
      ctx.restore();

      drawSlamStamp(ctx, 1690, 308, '名分碎裂', sec, 71.2, {
        color: SA_COLORS.crimson,
        fontSize: 20,
      });
    }

    // Fact 3 + 7 states ignite sequentially
    if (f3In > 0.01) {
      ctx.save();
      ctx.globalAlpha *= f3In;
      const seven = ['齐', '楚', '燕', '韩', '赵', '魏', '秦'];
      ctx.textAlign = 'left';
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.emerald;
      ctx.fillText('③ 七雄集齐：', 1052, 374);
      for (let i = 0; i < seven.length; i++) {
        const chipIn = smoothstep(81.2 + i * 0.35, 81.6 + i * 0.35, sec);
        if (chipIn <= 0.01) continue;
        const sc = easeOutBack(chipIn, 1.3);
        ctx.save();
        ctx.globalAlpha *= chipIn;
        ctx.translate(1228 + i * 78, 374);
        ctx.scale(sc, sc);
        drawCapsuleBadge(
          ctx,
          0,
          0,
          seven[i],
          '#0F172A',
          i === 6 ? SA_COLORS.crimson : SA_COLORS.goldBright,
          '#FFFFFF',
          21
        );
        ctx.restore();
      }
      ctx.restore();
    }

    // Right Bottom: Unrolling Sima Guang Scroll (starts dramatically at 74.8s, previews Bianzhong before 74.8s!)
    if (sec < 74.8 && images?.bianzhong) {
      drawMuseumPlate(ctx, images.bianzhong, {
        x: 1010,
        y: 444,
        w: 760,
        h: 234,
        tag: '旧礼乐尾声',
        caption: '曾侯乙编钟 · 东周青铜礼乐巅峰随旧秩序一并远去',
        zoom: 1.05 + (sec - 64) * 0.012,
      });
    } else {
      drawBambooQuoteCard(
        ctx,
        1010,
        444,
        760,
        234,
        '司马光《资治通鉴》第一句',
        '「初命晋大夫魏斯、赵籍、韩虔为诸侯」',
        '司马光痛批天子亲手撕毁礼法 — 前403正式标志战国狂潮开篇！',
        '开篇重磅',
        { sec, appearAt: 74.8 }
      );
    }

    ctx.restore();
  }

  // ================= Phase B (86.2 .. 106s): Sequential Kinetic Contrast (NOT dual wall of text!) =================
  if (techSwitch > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * techSwitch;

    const switchFocus = sec >= 97.6 ? 1 : 0;

    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      switchFocus === 1
        ? '开关 ② 引爆：打赢直接分地升官，贵族单挑变成全民血拼！'
        : '打仗规模怎么从几千人暴涨到几十万？藏着两个底层大开关！',
      SA_WIDTH * 0.5,
      146
    );

    // SPOTLIGHT 1 (86.2 .. 97.6 bright; dims gracefully to 0.42 after 97.6!)
    const leftAlpha = lerp(1.0, 0.42, smoothstep(97.4, 98.4, sec));
    ctx.save();
    ctx.globalAlpha *= leftAlpha;

    drawLacquerCard(
      ctx,
      150,
      204,
      780,
      470,
      switchFocus === 0 ? SA_COLORS.goldBright : 'rgba(252, 211, 77, 0.25)'
    );
    drawCapsuleBadge(
      ctx,
      540,
      254,
      '开关 ① ：生产力爆发（铁犁 + 牛耕）',
      '#0F172A',
      SA_COLORS.goldBright,
      '#FFFFFF',
      24
    );

    // Live odometer + Grain & Troop bar race (86.2 .. 95.5)
    const farmProg = easeOutCubic(clamp01((sec - 88.2) / 5.5));
    const troopNum = Math.round(lerp(3000, 300000, easeInOutCubic(clamp01((sec - 86.8) / 6.5))));
    ctx.textAlign = 'center';
    ctx.font = '900 32px "JetBrains Mono", "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.emerald;
    ctx.fillText(`可养常备大军：${troopNum.toLocaleString()} 人`, 540, 312);

    drawLacquerCard(
      ctx,
      200,
      344,
      680,
      216,
      'rgba(125, 211, 252, 0.25)',
      'rgba(8, 12, 28, 0.94)',
      16
    );

    // Left bar: Wood/Stone 3万 vs Right bar: Iron Plow + Oxen climbing smoothly to 30万!
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.fillRect(300, 502 - 44, 120, 44);
    ctx.font = '700 21px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMuted;
    ctx.fillText('过去木石锄地', 360, 434);
    ctx.fillText('只能打季度短仗', 360, 534);

    const grainH = lerp(42, 122, farmProg);
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.fillRect(610, 502 - grainH, 130, grainH);
    ctx.font = '800 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.fillText('铁器开荒粮食翻倍', 675, 502 - grainH - 22);
    ctx.fillStyle = SA_COLORS.emerald;
    ctx.fillText('连打三年都不饿肚子！', 675, 534);

    drawCapsuleBadge(
      ctx,
      540,
      626,
      '91.6s+ 粮食人口井喷 · 战争正式迈入「几十万人绞肉机」',
      '#0F172A',
      SA_COLORS.emerald,
      '#FFFFFF',
      21
    );
    ctx.restore();

    // SPOTLIGHT 2 (97.6 .. 106.0 bursts bright; pre-staged dimmed before 97.6!)
    const rPreIn = smoothstep(89.5, 91.5, sec);
    const rightFocusAlpha =
      sec < 97.6 ? rPreIn * 0.30 : lerp(0.30, 1.0, smoothstep(97.4, 98.4, sec));

    if (rightFocusAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha *= rightFocusAlpha;
      drawLacquerCard(
        ctx,
        990,
        204,
        780,
        470,
        switchFocus === 1 ? SA_COLORS.crimson : 'rgba(225, 29, 72, 0.35)'
      );
      drawCapsuleBadge(
        ctx,
        1380,
        254,
        '开关 ② ：制度彻底改写（废分封 → 军功爵）',
        '#FFFFFF',
        SA_COLORS.crimson,
        '#FDA4AF',
        24
      );

      // Step A (97.8s): Old noble script
      const a1 = switchFocus === 1 ? smoothstep(97.6, 98.2, sec) : 1;
      ctx.save();
      ctx.globalAlpha *= a1 * (sec >= 99.6 ? 0.48 : 1);
      drawLacquerCard(
        ctx,
        1040,
        304,
        680,
        118,
        'rgba(148, 163, 184, 0.35)',
        'rgba(18, 25, 48, 0.90)',
        16
      );
      ctx.textAlign = 'center';
      ctx.font = '700 25px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textSub;
      ctx.fillText('春秋老剧本：贵族驾马车决斗（百姓围观）', 1380, 344);
      ctx.font = '600 21px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMuted;
      ctx.fillText('拼血统、拼礼仪、赢了也不动你祖先坟头', 1380, 388);
      ctx.restore();

      // Animated transforming arrow down at 99.2s!
      const arrP = switchFocus === 1 ? smoothstep(99.0, 100.0, sec) : 0.2;
      drawInkArrow(ctx, 1380, 424, 1380, 492, arrP, SA_COLORS.goldBright, 5);

      // Step B (100.0s+): Glowing crimson Warring States Full-Citizen Merit War + Slamming Seal!
      const bIn = switchFocus === 1 ? smoothstep(99.6, 100.6, sec) : 0.3;
      ctx.save();
      ctx.globalAlpha *= bIn;
      drawLacquerCard(
        ctx,
        1040,
        494,
        680,
        148,
        SA_COLORS.crimson,
        'rgba(52, 12, 26, 0.94)',
        16
      );
      ctx.textAlign = 'center';
      ctx.font = '900 28px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FECDD3';
      ctx.fillText('战国新剧本：全村青壮冲锋 · 斩首分田封爵！', 1380, 544);
      ctx.font = '700 23px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.goldBright;
      ctx.fillText('穷小子也能砍出公侯府邸 → 人人红了眼往前冲！', 1380, 598);
      ctx.restore();

      drawSlamStamp(ctx, 1615, 458, '全民血拼', sec, 101.4, {
        color: SA_COLORS.redBright,
        fontSize: 22,
        angle: -0.08,
      });

      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}
