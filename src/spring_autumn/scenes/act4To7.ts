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
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  SAImageMap,
  smoothstep,
} from '../canvasHelpers';

export function drawAct4Reforms(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: SAImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const shangBlend = smoothstep(123.6, 125.4, sec);
  const wulingBlend = smoothstep(143.2, 145.0, sec);

  // ================= Beat A (106 .. 124.5s): Seven States Lineup + Sun Bin Strikes Wei + Poor Qin =================
  if (1 - shangBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - shangBlend);

    const subPhase = sec < 112.4 ? 0 : sec < 118.5 ? 1 : 2;
    const titles = [
      '战国七雄正式入场：齐楚燕韩赵魏秦，谁先改制谁拿红利！',
      '魏国率先变法夺冠 —— 结果被齐国孙膑两场大战打残！',
      '而西边的秦国还穷得叮当响 —— 连诸侯会盟都没它的座位！',
    ];
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(titles[subPhase], SA_WIDTH * 0.5, 146);

    // Mnemonic ping rotating clockwise through states on 106.8..112.2
    const rosterPing = ['齐', '楚', '燕', '秦', '赵', '魏', '韩'];
    const pingIdx = Math.min(6, Math.floor(Math.max(0, sec - 107.0) / 0.72));
    const mapHighlight =
      subPhase === 0
        ? rosterPing[pingIdx]
        : subPhase === 1
          ? sec < 115.5
            ? '魏'
            : '齐'
          : '秦';

    drawLacquerCard(ctx, 150, 198, 820, 480, 'rgba(52, 211, 153, 0.48)');
    drawDynastyRiverMap(ctx, {
      x: 175,
      y: 222,
      w: 770,
      h: 390,
      sec,
      era: 'seven_states',
      highlightState: mapHighlight,
    });
    drawCapsuleBadge(
      ctx,
      560,
      636,
      subPhase === 2
        ? '西陲荒凉的秦国：穷到全靠捡东边剩下的边角料过日子'
        : subPhase === 1
          ? '前 353 桂陵「围魏救赵」· 前 341 马陵「减灶诱敌」两挫魏锐'
          : '顺口溜方位记法：东南西北到中央 — 齐楚燕秦赵魏韩',
      '#0F172A',
      subPhase === 2 ? SA_COLORS.orange : SA_COLORS.emerald,
      '#FFFFFF',
      22
    );

    // Right Animated Power Bar Race (Wei crashing down under Sun Bin strikes!)
    drawLacquerCard(ctx, 1010, 198, 760, 480, 'rgba(252, 211, 77, 0.45)');
    drawCapsuleBadge(
      ctx,
      1390,
      248,
      '变法初期战力实时榜（前 400 — 前 341）',
      '#0F172A',
      SA_COLORS.goldBright,
      '#FFFFFF',
      24
    );

    const strikeHit = smoothstep(113.5, 117.2, sec);
    const weiShake = dampedWave(sec - 114.2, 32, 4.8) * 10;
    const bars = [
      {
        name: '魏国（最早李悝吴起变法）',
        pct: lerp(0.92, 0.48, strikeHit),
        col: strikeHit > 0.4 ? SA_COLORS.orange : SA_COLORS.emerald,
        xOff: weiShake,
        appearAt: 107.2,
      },
      {
        name: '齐国（孙膑痛击大梁超车登顶）',
        pct: lerp(0.68, 0.90, strikeHit),
        col: SA_COLORS.goldBright,
        xOff: 0,
        appearAt: 108.0,
      },
      {
        name: '楚国（疆域最广却改革半途废）',
        pct: 0.72,
        col: SA_COLORS.jade,
        xOff: 0,
        appearAt: 108.8,
      },
      {
        name: '秦国（还没请到狠人 · 穷得垫底）',
        pct: 0.28,
        col: SA_COLORS.redBright,
        xOff: 0,
        appearAt: 109.6,
      },
    ];

    for (let i = 0; i < bars.length; i++) {
      const b = bars[i];
      const bIn = smoothstep(b.appearAt, b.appearAt + 0.5, sec);
      const isSpotlight =
        (subPhase === 1 && (i === 0 || i === 1)) ||
        (subPhase === 2 && i === 3) ||
        subPhase === 0;
      const by = 324 + i * 86;

      ctx.save();
      ctx.globalAlpha *= bIn * (isSpotlight ? 1.0 : 0.40);
      ctx.textAlign = 'left';
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = b.col;
      ctx.fillText(b.name, 1055 + b.xOff, by - 14);

      ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.beginPath();
      ctx.roundRect(1055 + b.xOff, by + 6, 650, 26, 13);
      ctx.fill();

      ctx.fillStyle = b.col;
      ctx.beginPath();
      ctx.roundRect(1055 + b.xOff, by + 6, 650 * b.pct, 26, 13);
      ctx.fill();
      ctx.restore();
    }

    // Strike Beam Impact Effect hitting Wei Bar!
    drawShockwaveRing(ctx, 1620, 344, sec - 114.2, 130, SA_COLORS.crimson, 0.7);
    if (subPhase === 1 && sec > 113.5) {
      drawInkArrow(
        ctx,
        1580,
        420,
        1520,
        344,
        smoothstep(113.5, 114.4, sec),
        SA_COLORS.crimson,
        4
      );
      drawSlamStamp(ctx, 1640, 344, '马陵大败', sec, 114.3, {
        color: SA_COLORS.crimson,
        fontSize: 20,
      });
    }
    if (subPhase === 2) {
      drawCapsuleBadge(
        ctx,
        1490,
        598,
        '穷到连诸侯大趴体都不带它玩 → 憋大招！',
        '#FFFFFF',
        SA_COLORS.crimson,
        '#FDA4AF',
        21
      );
    }

    ctx.restore();
  }

  // ================= Beat B (124.5 .. 143.6s): Shang Yang's Pole + Shiji Scroll + 3 Iron Rules =================
  if (shangBlend * (1 - wulingBlend) > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * shangBlend * (1 - wulingBlend);

    const isLawsPhase = sec >= 137.0;
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      isLawsPhase
        ? '信任一旦立住：商鞅重塑「耕战军功制」把秦国炼成战争机器！'
        : sec >= 131.0
          ? '当场现付五十两黄金！《史记》亲证一诺千金彻底激活全秦'
          : '前 356 年秦孝公启用商鞅：先不谈大道理，南门扛木立信！',
      SA_WIDTH * 0.5,
      146
    );

    // Left Interactive Theater: South Gate -> North Gate Pole Moving & Coin Burst!
    drawLacquerCard(ctx, 150, 198, 860, 480, 'rgba(252, 211, 77, 0.52)');
    drawCapsuleBadge(
      ctx,
      580,
      248,
      '商鞅「南门立木」：扛木头移去北门，当场兑现奖金！',
      '#0F172A',
      SA_COLORS.goldBright,
      '#FFFFFF',
      23
    );

    const carryProg = easeInOutCubic(clamp01((sec - 130.4) / 2.4));
    const poleX = lerp(310, 850, carryProg);
    const isFifty = sec >= 127.6;
    const isPaid = sec >= 132.8;

    // Gates framing track
    drawLacquerCard(ctx, 225, 294, 170, 56, SA_COLORS.textSub, 'rgba(18, 25, 48, 0.92)', 12);
    drawLacquerCard(ctx, 765, 294, 170, 56, SA_COLORS.goldBright, 'rgba(18, 25, 48, 0.92)', 12);
    ctx.textAlign = 'center';
    ctx.font = '800 23px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.fillText('国都 · 南门', 310, 322);
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.fillText('国都 · 北门', 850, 322);

    // Dashed road
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.35)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(310, 424);
    ctx.lineTo(850, 424);
    ctx.stroke();
    ctx.setLineDash([]);

    // Sceptic citizens before 130.6s shaking heads at South Gate
    if (sec < 130.5) {
      ctx.font = '700 21px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMuted;
      ctx.fillText('围观路人：官府净瞎扯…谁信啊', 580, 392);
    } else if (carryProg < 0.98) {
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.emerald;
      ctx.fillText('壮士扛木狂奔过街 → 赌一把！', poleX, 336);
    }

    // 3-Zhang Wooden Pillar carried cleanly below gate headers
    const bob = carryProg > 0.02 && carryProg < 0.98 ? Math.sin(sec * 16) * 4 : 0;
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = SA_COLORS.goldBright;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(poleX - 18, 368 + bob, 36, 94, 8);
    ctx.fill();
    ctx.stroke();

    // Gold Payout Shockwave & Sparkles at North Gate!
    drawShockwaveRing(ctx, 850, 415, sec - 132.8, 160, SA_COLORS.goldBright, 0.85);
    if (isPaid) {
      for (let k = 0; k < 6; k++) {
        const ang = -Math.PI * 0.8 + k * 0.45 + (sec - 132.8) * 1.4;
        const dist = clamp01((sec - 132.8) / 0.8) * 62;
        ctx.beginPath();
        ctx.arc(850 + Math.cos(ang) * dist, 415 + Math.sin(ang) * dist, 6, 0, Math.PI * 2);
        ctx.fillStyle = SA_COLORS.goldBright;
        ctx.fill();
      }
    }

    // Escalating Reward Pill (`十金` -> Crimson spike `五十金!` -> Paid Gold!)
    const pillScale = isFifty && sec < 128.4 ? easeOutBack((sec - 127.6) / 0.5, 1.4) : 1;
    ctx.save();
    ctx.translate(580, 504);
    ctx.scale(pillScale, pillScale);
    drawCapsuleBadge(
      ctx,
      0,
      0,
      isPaid
        ? '当场现付：五十两真黄金！（秦国公信力爆表！）'
        : isFifty
          ? '商鞅当场加码：扛到北门直接发「五十金」！'
          : '先开悬赏「十金」→ 老百姓以为诈骗没人理',
      isPaid ? '#0F172A' : '#FFFFFF',
      isPaid
        ? SA_COLORS.goldBright
        : isFifty
          ? SA_COLORS.crimson
          : '#334155',
      '#FFFFFF',
      23
    );
    ctx.restore();

    // Qin Army Combat Meter shooting straight up after 133.5s
    const qinJump = easeOutCubic(clamp01((sec - 133.5) / 7.5));
    const qinPct = Math.round(lerp(28, 97, qinJump));
    ctx.textAlign = 'left';
    ctx.font = '800 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = qinPct > 65 ? SA_COLORS.goldBright : SA_COLORS.emerald;
    ctx.fillText(`军功授爵 + 奖励耕织 → 秦军战力指数：${qinPct}%`, 210, 580);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.beginPath();
    ctx.roundRect(210, 608, 740, 26, 13);
    ctx.fill();
    ctx.fillStyle = SA_COLORS.crimson;
    ctx.beginPath();
    ctx.roundRect(210, 608, 740 * (qinPct / 100), 26, 13);
    ctx.fill();

    // Right Top: Unrolling Shiji Scroll (appears 130.6s!) -> before 130.6s show quick setup badge
    if (sec < 130.5) {
      drawLacquerCard(ctx, 1040, 198, 730, 230, 'rgba(252, 211, 77, 0.40)');
      drawCapsuleBadge(ctx, 1405, 250, '变法第一关：信任危机怎么破？', '#0F172A', SA_COLORS.goldBright, '#FFFFFF', 23);
      ctx.textAlign = 'center';
      ctx.font = '700 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMain;
      ctx.fillText('空口画饼没人听！商鞅把木头架上城门，用真金立信！', 1405, 340);
    } else {
      drawBambooQuoteCard(
        ctx,
        1040,
        198,
        730,
        230,
        '《史记·商君列传》',
        '「能徙者予五十金 · 辄予之，以明不欺」',
        '砸真金白银买通全民信任 → 接下来法律军令才能说到做到！',
        '以明不欺',
        { sec, appearAt: 130.5 }
      );
    }

    // Right Bottom: Three Legalist Pillars gliding in cleanly when cue strikes (no empty box!)
    const rulesPanelIn = smoothstep(136.4, 137.1, sec);
    if (rulesPanelIn > 0.01) {
      ctx.save();
      ctx.globalAlpha *= rulesPanelIn;
      drawLacquerCard(ctx, 1040, 448, 730, 230, 'rgba(252, 211, 77, 0.45)');
      const qinRules = [
        { text: '① 二十级军功爵：贵族不斩首也要被摘官帽！', start: 136.8 },
        { text: '② 奖励种田织布：粮食多交免劳役，越拼越富', start: 138.8 },
        { text: '③ 法不阿贵连坐：哪怕太子犯法照样罚太子老师', start: 140.8 },
      ];
      const activeRuleIdx = sec < 138.8 ? 0 : sec < 140.8 ? 1 : 2;
      ctx.textAlign = 'left';
      for (let i = 0; i < qinRules.length; i++) {
        const rIn = smoothstep(qinRules[i].start, qinRules[i].start + 0.5, sec);
        if (rIn <= 0.01) continue;
        const isCur = i === activeRuleIdx;
        ctx.save();
        ctx.globalAlpha *= rIn * (isCur ? 1.0 : 0.45);
        ctx.font = `${isCur ? 800 : 700} 22px "Noto Sans SC", sans-serif`;
        ctx.fillStyle = isCur ? SA_COLORS.goldBright : SA_COLORS.textMain;
        ctx.fillText(qinRules[i].text, 1076, 502 + i * 58);
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // ================= Beat C (144 .. 156s): Zhao Wuling Hu Uniform & Cavalry Sprint vs Stuck Chariot! =================
  if (wulingBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * wulingBlend;

    const lazyPhase = sec >= 150.2;
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      lazyPhase
        ? '当秦赵疯狂变法狂奔，其余东方诸侯却在内耗偷懒彻底落队！'
        : '前 307 年赵武灵王「胡服骑射」：敢脱掉笨重礼袍，战斗力秒升级！',
      SA_WIDTH * 0.5,
      146
    );

    // Left Interactive Two-Lane Speed Race Track!
    drawLacquerCard(ctx, 150, 198, 820, 480, 'rgba(56, 189, 248, 0.52)');
    drawCapsuleBadge(
      ctx,
      560,
      248,
      '机动速度实战对决：重型宽袍战车 vs 胡服骑射轻骑',
      '#0F172A',
      SA_COLORS.cyanBright,
      '#FFFFFF',
      23
    );

    const raceT = smoothstep(144.6, 150.0, sec);
    const oldCarX = lerp(260, 465, easeOutCubic(raceT));
    const cavX = lerp(260, 815, easeOutCubic(raceT));

    // Lane 1: Slow heavy chariot getting bogged down
    drawLacquerCard(ctx, 195, 294, 730, 146, 'rgba(148,163,184,0.3)', 'rgba(16,22,42,0.9)', 14);
    ctx.textAlign = 'left';
    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMuted;
    ctx.fillText('传统：宽袍大袖 + 四马大车（掉头都困难）', 225, 330);
    // Track line + stalling chariot box
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(240, 396);
    ctx.lineTo(880, 396);
    ctx.stroke();
    drawCapsuleBadge(ctx, oldCarX, 396, '笨重战车 · 慢', '#E2E8F0', '#334155', '#64748B', 20);

    // Lane 2: Lighting Fast Cavalry with glowing trail + flying arrow!
    drawLacquerCard(ctx, 195, 464, 730, 168, SA_COLORS.cyanBright, 'rgba(8,28,54,0.94)', 14);
    ctx.textAlign = 'left';
    ctx.font = '800 23px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.cyanBright;
    ctx.fillText('胡服骑射：窄袖裤装 + 轻骑兵奔袭 · 转身快三倍！', 225, 502);
    // Speed glow trail
    drawInkArrow(ctx, 240, 566, cavX, 566, clamp01(raceT + 0.05), SA_COLORS.cyanBright, 5);
    drawCapsuleBadge(
      ctx,
      cavX,
      566,
      '赵国轻骑兵 ➔',
      '#0F172A',
      SA_COLORS.goldBright,
      '#FFFFFF',
      21
    );

    // Right Progressive Takeaways (2 beats synced at 144.2s and 150.2s!)
    const right1 = smoothstep(144.0, 144.8, sec);
    const right2 = smoothstep(150.0, 150.8, sec);

    ctx.save();
    ctx.globalAlpha *= right1 * (lazyPhase ? 0.45 : 1.0);
    drawLacquerCard(ctx, 1010, 198, 760, 224, 'rgba(56, 189, 248, 0.5)');
    drawCapsuleBadge(ctx, 1390, 244, '① 军事思维破圈', '#0F172A', SA_COLORS.cyanBright, '#FFFFFF', 22);
    ctx.textAlign = 'center';
    ctx.font = '800 25px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.fillText('向北方游牧民族学实用战术：不讲虚礼只讲能打', 1390, 316);
    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.fillText('赵国一举成为唯一能单挑秦国铁骑的北方悍将！', 1390, 370);
    ctx.restore();

    if (right2 > 0.01) {
      ctx.save();
      ctx.globalAlpha *= right2;
      drawLacquerCard(ctx, 1010, 444, 760, 234, 'rgba(225, 29, 72, 0.65)');
      drawCapsuleBadge(ctx, 1390, 492, '② 同时期的其余诸侯在干嘛？', '#FFFFFF', SA_COLORS.crimson, '#FDA4AF', 22);
      ctx.textAlign = 'center';
      ctx.font = '800 26px "Noto Sans SC", sans-serif';
      ctx.fillStyle = '#FECDD3';
      ctx.fillText('齐魏楚忙着宫廷内斗与分赃 — 改革全部停摆偷懒！', 1390, 560);
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.goldBright;
      ctx.fillText('秦赵两条腿狂飙 vs 四邻原地踏步 → 大局已悄然失衡', 1390, 616);
      ctx.restore();

      drawSlamStamp(ctx, 1660, 492, '差距拉开', sec, 151.2, {
        color: SA_COLORS.goldBright,
        fontSize: 20,
      });
    }

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct5Diplomacy(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  _images?: SAImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const isLianheng = sec >= 175.8;

  const headline = !isLianheng
    ? sec >= 169.4
      ? '苏秦游说六国：《战国策》名句「宁为鸡口，无为牛后」！'
      : '「合纵」上线：东边六国拉成一条金色铁链，合力锁死西秦！'
    : sec >= 196.6
      ? '「远交近攻」滚雪球：和远方画饼握手，专挑邻居韩魏切香肠！'
      : sec >= 182.6
        ? '就像 6 家小店抱团抗巨头：只要 1 家贪 8 折返点，联盟当场散伙！'
        : '「连横」反杀：秦国张仪狂撒重金挑拨，黄金铁链寸寸崩断！';

  ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
  ctx.fillStyle = SA_COLORS.textMain;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(headline, SA_WIDTH * 0.5, 146);

  // Left Animated Diplomacy Map
  drawLacquerCard(
    ctx,
    150,
    198,
    820,
    480,
    isLianheng ? 'rgba(225, 29, 72, 0.62)' : 'rgba(252, 211, 77, 0.58)'
  );
  drawDynastyRiverMap(ctx, {
    x: 175,
    y: 222,
    w: 770,
    h: 390,
    sec,
    era: isLianheng ? 'diplomacy_lianheng' : 'diplomacy_hezong',
    actionProgress: isLianheng
      ? smoothstep(176.2, 180.8, sec)
      : smoothstep(157.0, 162.5, sec),
  });

  // Dramatic red snowball wave sweeping East after 196.6s!
  if (sec >= 196.6) {
    const snowP = smoothstep(196.6, 206.0, sec);
    const r = lerp(45, 235, snowP);
    ctx.save();
    ctx.beginPath();
    ctx.arc(340 + lerp(0, 180, snowP), 415, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(225, 29, 72, 0.16)';
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.68)';
    ctx.lineWidth = 3;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawCapsuleBadge(
    ctx,
    560,
    636,
    isLianheng
      ? '连横破局：张仪花小钱各个击破 → 秦国越吞雪球越大'
      : '合纵锁秦：苏秦曾身佩六国相印，让秦军十五年不敢出函谷关',
    isLianheng ? '#FFFFFF' : '#0F172A',
    isLianheng ? SA_COLORS.crimson : SA_COLORS.goldBright,
    '#FFFFFF',
    21
  );

  // ================= Right Stage =================
  if (!isLianheng) {
    // 156.8..175.8: Power math + Bamboo Quote Scroll!
    drawLacquerCard(ctx, 1010, 198, 760, 222, 'rgba(252, 211, 77, 0.45)');
    drawCapsuleBadge(
      ctx,
      1390,
      244,
      '六国合力真打得过秦吗？算笔硬账！',
      '#0F172A',
      SA_COLORS.goldBright,
      '#FFFFFF',
      23
    );

    const barIn = smoothstep(158.0, 161.5, sec);
    ctx.textAlign = 'left';
    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.fillText('六国人口与领土之和 (6x)', 1060, 306);
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.beginPath();
    ctx.roundRect(1060, 326, 630 * barIn, 22, 11);
    ctx.fill();

    ctx.fillStyle = SA_COLORS.redBright;
    ctx.fillText('单一秦国基本盘 (1x)', 1060, 376);
    ctx.fillStyle = SA_COLORS.crimson;
    ctx.beginPath();
    ctx.roundRect(1060, 394, 210 * barIn, 18, 9);
    ctx.fill();

    // Unrolls Su Qin Quote cleanly at 169.2s!
    if (sec >= 169.0) {
      drawBambooQuoteCard(
        ctx,
        1010,
        440,
        760,
        238,
        '《战国策·韩策一》苏秦',
        '「宁为鸡口，无为牛后！」',
        '宁可自己当小国一把手，也不给秦国当尾巴看人家脸色！',
        '外交金句',
        { sec, appearAt: 169.2 }
      );
    } else {
      const mIn = smoothstep(162.8, 164.0, sec);
      ctx.save();
      ctx.globalAlpha *= mIn;
      drawLacquerCard(ctx, 1010, 440, 760, 238, 'rgba(52, 211, 153, 0.45)');
      ctx.textAlign = 'center';
      ctx.font = '800 28px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.emerald;
      ctx.fillText('只要齐楚燕韩赵魏手拉手不动摇：', 1390, 526);
      ctx.font = '700 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMain;
      ctx.fillText('秦军连家门口「函谷关」都不敢迈出半步！', 1390, 588);
      ctx.restore();
    }
  } else {
    // 175.8..208s: Progressive 6 Small Shops Betrayal Theater!
    drawLacquerCard(ctx, 1010, 198, 760, 480, 'rgba(225, 29, 72, 0.56)');
    drawCapsuleBadge(
      ctx,
      1315,
      246,
      sec >= 196.6
        ? '大秦连环吞并公式：远交齐楚 × 近攻韩魏'
        : '六小店合抗巨头 · 为何一拍就散伙？',
      '#FFFFFF',
      SA_COLORS.crimson,
      '#FDA4AF',
      22
    );

    // Interactive 6-Shop Street Row (progressive defection!)
    const shopNames = ['韩店', '魏店', '赵店', '楚店', '燕店', '齐店'];
    for (let i = 0; i < shopNames.length; i++) {
      const sx = 1095 + i * 118;
      const betrayedAt = 183.0 + i * 1.4;
      const isBetrayed = sec >= betrayedAt;
      const flash = isBetrayed && sec < betrayedAt + 0.6;

      drawLacquerCard(
        ctx,
        sx - 46,
        290,
        92,
        82,
        isBetrayed ? SA_COLORS.crimson : SA_COLORS.goldBright,
        flash ? 'rgba(225, 29, 72, 0.45)' : 'rgba(18, 22, 42, 0.92)',
        12
      );
      ctx.textAlign = 'center';
      ctx.font = '800 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = isBetrayed ? '#FCA5A5' : SA_COLORS.goldBright;
      ctx.fillText(shopNames[i], sx, 320);
      ctx.font = '700 18px "Noto Sans SC", sans-serif';
      ctx.fillStyle = isBetrayed ? SA_COLORS.redBright : SA_COLORS.emerald;
      ctx.fillText(isBetrayed ? '退群!' : '抱团', sx, 352);
    }

    // Sub-beats appearing strictly one by one below shops:
    const stepAIn = smoothstep(182.6, 183.5, sec);
    const stepBIn = smoothstep(189.6, 190.5, sec);
    const stepCIn = smoothstep(196.6, 197.5, sec);

    const lines = [
      {
        start: stepAIn,
        active: sec >= 182.6 && sec < 189.6,
        title: '① 秦记巨头偷偷塞折扣券：1家贪利拆台，其余急忙自保散伙！',
        col: SA_COLORS.goldBright,
        y: 428,
      },
      {
        start: stepBIn,
        active: sec >= 189.6 && sec < 196.6,
        title: '② 秦打韩国齐国在旁偷乐 · 秦揍魏国楚国赶紧趁火抢地盘！',
        col: '#FECDD3',
        y: 504,
      },
      {
        start: stepCIn,
        active: sec >= 196.6,
        title: '③ 远交近攻切香肠：跟远方画和平大饼，把近邻吞完再收拾你！',
        col: SA_COLORS.emerald,
        y: 582,
      },
    ];

    for (const ln of lines) {
      if (ln.start <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha *= ln.start * (ln.active ? 1.0 : 0.45);
      drawLacquerCard(
        ctx,
        1044,
        ln.y - 30,
        692,
        62,
        ln.active ? ln.col : 'rgba(148,163,184,0.28)',
        ln.active ? 'rgba(32, 16, 36, 0.94)' : 'rgba(14, 18, 36, 0.88)',
        14
      );
      ctx.textAlign = 'center';
      ctx.font = `${ln.active ? 800 : 700} 22px "Noto Sans SC", sans-serif`;
      ctx.fillStyle = ln.col;
      ctx.fillText(ln.title, 1390, ln.y + 1);
      ctx.restore();
    }

    drawSlamStamp(ctx, 1682, 246, '各自拆台', sec, 185.0, {
      color: SA_COLORS.goldBright,
      fontSize: 20,
    });
  }

  ctx.restore();
}

export function drawAct6ChangpingAndQin(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: SAImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const sweepBlend = smoothstep(234.2, 236.0, sec);

  // ================= Beat A (208 .. 235s): Battle of Changping Pincer & Spine Shatter! =================
  if (1 - sweepBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - sweepBlend);

    const trapPhase = sec >= 221.6;
    const spinePhase = sec >= 228.4;

    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      spinePhase
        ? '四十万赵军崩盘：东方六国唯一能扛秦国的脊梁，就此打断！'
        : trapPhase
          ? '白起「假装败退」诱敌深入 + 铁骑抄后彻底掐断 46 天粮道！'
          : sec >= 215.0
            ? '前 260 年长平决战：赵王临阵换下老将廉颇，启用「纸上谈兵」赵括！'
            : '秦国一路向东横扫，东方最后能正面叫板的只剩北方悍将赵国！',
      SA_WIDTH * 0.5,
      146
    );

    // Left Interactive Battlefield Sandbox
    drawLacquerCard(ctx, 150, 198, 1020, 480, 'rgba(225, 29, 72, 0.58)');
    drawCapsuleBadge(
      ctx,
      660,
      246,
      '长平之战 · 实战包夹断粮沙盘推演（前 260 年）',
      '#FFFFFF',
      SA_COLORS.crimson,
      '#FDA4AF',
      23
    );

    const rushProg = smoothstep(215.4, 220.4, sec);
    const trapProg = smoothstep(221.8, 226.4, sec);
    const cutHappened = sec >= 224.2;

    // Qin Camp (West) vs Zhao Rear Grain Base (East)
    drawLacquerCard(ctx, 195, 344, 175, 196, SA_COLORS.redBright, 'rgba(58, 12, 26, 0.92)', 16);
    ctx.textAlign = 'center';
    ctx.font = '800 24px "Noto Sans SC", sans-serif';
    ctx.fillStyle = '#FECDD3';
    ctx.fillText('白起秦军', 282, 412);
    ctx.font = '700 20px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.fillText(trapPhase ? '假败诱敌!' : '蓄势死守', 282, 456);

    drawLacquerCard(ctx, 965, 344, 165, 196, SA_COLORS.cyanBright, 'rgba(12, 32, 58, 0.92)', 16);
    ctx.font = '800 24px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.cyanBright;
    ctx.fillText('赵国大营', 1047, 412);
    ctx.font = '700 20px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.fillText('后方粮草线', 1047, 456);

    // Zhao Vanguard rushing blindly West (replacing steady Lian Po shield at x=730!)
    const zhaoX = lerp(740, 465, easeOutCubic(rushProg));
    const grainBrokenX = zhaoX + 145;

    // Fragile Grain Supply Line stretching out behind Zhao Kuo!
    ctx.save();
    ctx.strokeStyle = cutHappened ? 'rgba(225, 29, 72, 0.45)' : 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    if (!cutHappened) {
      ctx.moveTo(zhaoX + 82, 442);
      ctx.lineTo(965, 442);
    } else {
      ctx.moveTo(zhaoX + 82, 442);
      ctx.lineTo(grainBrokenX - 18, 442);
      ctx.moveTo(grainBrokenX + 18, 442);
      ctx.lineTo(965, 442);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Zhao General Pill (Lian Po Emerald Shield -> reckless Zhao Kuo Orange Spear!)
    drawLacquerCard(
      ctx,
      zhaoX - 90,
      392,
      180,
      100,
      sec < 215.0 ? SA_COLORS.emerald : SA_COLORS.orange,
      'rgba(18, 25, 48, 0.96)',
      14
    );
    ctx.font = '900 25px "Noto Sans SC", sans-serif';
    ctx.fillStyle = sec < 215.0 ? SA_COLORS.emerald : SA_COLORS.goldBright;
    ctx.fillText(sec < 215.0 ? '廉颇死守' : '赵括冒进', zhaoX, 428);
    ctx.font = '600 19px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.fillText(sec < 215.0 ? '三年防线稳如泰山' : '孤军脱离大营', zhaoX, 464);

    // Twin Qin Cavalry Pincer Envelopment Arcs slicing behind Zhao Kuo to sever supply!
    if (trapProg > 0.02) {
      ctx.save();
      ctx.strokeStyle = SA_COLORS.redBright;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(350, 396);
      ctx.quadraticCurveTo(
        535,
        290,
        lerp(380, grainBrokenX, trapProg),
        lerp(335, 434, trapProg)
      );
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(350, 488);
      ctx.quadraticCurveTo(
        535,
        585,
        lerp(380, grainBrokenX, trapProg),
        lerp(548, 450, trapProg)
      );
      ctx.stroke();
      ctx.restore();
    }

    // SCISSOR SEVER SHOCKWAVE + 46-day Starving Alarm Counter!
    drawShockwaveRing(ctx, grainBrokenX, 442, sec - 224.2, 140, SA_COLORS.crimson, 0.75);
    if (cutHappened) {
      const starveDays = Math.min(46, Math.round(lerp(1, 46, clamp01((sec - 224.2) / 3.8))));
      drawSlamStamp(ctx, grainBrokenX, 442, '断粮合围!', sec, 224.2, {
        color: SA_COLORS.redBright,
        fontSize: 22,
      });
      drawCapsuleBadge(
        ctx,
        zhaoX + 10,
        552,
        `绝境困守 · 断粮第 ${starveDays} 天！`,
        '#FFFFFF',
        '#9F1239',
        '#FDA4AF',
        22
      );
    }

    ctx.textAlign = 'center';
    ctx.font = '700 22px "Noto Sans SC", sans-serif';
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.fillText(
      sec < 215.0
        ? '廉颇深沟高垒扛住秦国猛攻，比的就是谁先耗尽粮草'
        : '赵括脱离坚城一路西冲 → 粮道腰斩后全军彻底绝望溃败',
      660,
      628
    );

    // Right Progressive Summary Panel (Staggers strictly 1 beat at a time!)
    drawLacquerCard(ctx, 1205, 198, 565, 480, 'rgba(252, 211, 77, 0.45)');
    drawCapsuleBadge(ctx, 1487, 248, '长平之战 · 历史骨牌拐点', '#0F172A', SA_COLORS.goldBright, '#FFFFFF', 23);

    const facts = [
      { head: '断粮 46 天', desc: '四十万赵卒覆灭，赵括乱箭阵亡', col: SA_COLORS.redBright, at: 222.8 },
      { head: '六国脊梁折断', desc: '唯一能单挑秦国的强赵一蹶不振', col: SA_COLORS.orange, at: 228.4 },
      { head: '从此只有倒计时', desc: '韩魏楚燕齐再也凑不出联合反扑', col: SA_COLORS.goldBright, at: 231.0 },
    ];
    for (let i = 0; i < facts.length; i++) {
      const f = facts[i];
      const fIn = smoothstep(f.at, f.at + 0.55, sec);
      if (fIn <= 0.01) continue;
      const isCur = i === (sec < 228.4 ? 0 : sec < 231.0 ? 1 : 2);
      const fy = 310 + i * 116;
      ctx.save();
      ctx.globalAlpha *= fIn * (isCur ? 1.0 : 0.48);
      drawLacquerCard(
        ctx,
        1235,
        fy,
        505,
        96,
        f.col,
        'rgba(22, 16, 36, 0.92)',
        14
      );
      ctx.textAlign = 'center';
      ctx.font = '800 26px "Noto Sans SC", sans-serif';
      ctx.fillStyle = f.col;
      ctx.fillText(f.head, 1487, fy + 34);
      ctx.font = '600 21px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMain;
      ctx.fillText(f.desc, 1487, fy + 70);
      ctx.restore();
    }

    ctx.restore();
  }

  // ================= Beat B (234.5 .. 252s): Terracotta Army Plate + 10-Year Conquest Blitz =================
  if (sweepBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * sweepBlend;

    const isFinale = sec >= 242.0;
    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      isFinale
        ? '公元前 221 年齐国投降：五百年大洗牌，大秦正式天下一统！'
        : '前 230—前 221 十年横扫六合：韩 · 赵 · 魏 · 楚 · 燕 · 齐挨个收编！',
      SA_WIDTH * 0.5,
      146
    );

    const stepFloat = clamp01((sec - 235.2) / 10.2) * 6;
    const unifyStep = Math.min(6, Math.floor(stepFloat + 0.45));

    // Left River Map turning Crimson state by state!
    drawLacquerCard(ctx, 150, 198, 820, 480, 'rgba(225, 29, 72, 0.72)');
    drawDynastyRiverMap(ctx, {
      x: 175,
      y: 222,
      w: 770,
      h: 390,
      sec,
      era: 'qin_sweep',
      unifyStep,
    });
    drawCapsuleBadge(
      ctx,
      560,
      636,
      unifyStep >= 6
        ? '前 221 年：大秦帝国版图合龙 — 结束五百年分裂战火'
        : `十年统一进度条：已吞并 ${unifyStep} / 6 国`,
      '#FFFFFF',
      SA_COLORS.crimson,
      '#FCD34D',
      22
    );

    // Right Top: Real Terracotta Army Pit 1 Photograph + Moving Brass Loupe!
    drawMuseumPlate(ctx, images?.terracottaArmy, {
      x: 1000,
      y: 198,
      w: 770,
      h: 256,
      tag: '大秦铁军实景 · 兵马俑',
      caption: '西安秦始皇陵兵马俑一号坑 · 虎狼之师标准化军工战阵威震六国',
      zoom: 1.05 + (sec - 235) * 0.015,
      borderColor: SA_COLORS.crimson,
    });
    const scanT = clamp01((sec - 235.5) / 10.5);
    if (images?.terracottaArmy) {
      drawMagnifierLoupe(ctx, images.terracottaArmy, {
        lensX: lerp(1190, 1590, scanT),
        lensY: 300,
        radius: 66,
        srcNormX: lerp(0.32, 0.68, scanT),
        srcNormY: 0.48,
        srcRadiusNorm: 0.12,
      });
    }

    // Right Bottom: 6 Domino Cards Igniting Red ONE BY ONE + Final Unification Slam Seal!
    drawLacquerCard(ctx, 1000, 470, 770, 208, 'rgba(252, 211, 77, 0.48)');
    const seq = [
      { s: '韩', y: '前230', at: 235.5 },
      { s: '赵', y: '前228', at: 237.2 },
      { s: '魏', y: '前225', at: 238.9 },
      { s: '楚', y: '前223', at: 240.6 },
      { s: '燕', y: '前222', at: 242.3 },
      { s: '齐', y: '前221', at: 244.0 },
    ];
    for (let i = 0; i < seq.length; i++) {
      const done = sec >= seq[i].at;
      const dx = 1026 + i * 122;
      const dy = 492;
      const pop = done && sec < seq[i].at + 0.4 ? easeOutBack((sec - seq[i].at) / 0.4, 1.35) : 1;

      ctx.save();
      ctx.translate(dx + 54, dy + 42);
      ctx.scale(pop, pop);
      drawLacquerCard(
        ctx,
        -54,
        -42,
        108,
        84,
        done ? SA_COLORS.crimson : 'rgba(148, 163, 184, 0.35)',
        done ? 'rgba(159, 18, 57, 0.45)' : 'rgba(16, 22, 42, 0.90)',
        12
      );
      ctx.textAlign = 'center';
      ctx.font = '900 27px "Noto Sans SC", sans-serif';
      ctx.fillStyle = done ? '#FECDD3' : SA_COLORS.textMain;
      ctx.fillText(seq[i].s, 0, -10);
      ctx.font = '700 18px "JetBrains Mono", "Noto Sans SC", sans-serif';
      ctx.fillStyle = done ? SA_COLORS.goldBright : SA_COLORS.textMuted;
      ctx.fillText(seq[i].y, 0, 22);
      ctx.restore();

      if (done) {
        drawShockwaveRing(ctx, dx + 54, dy + 42, sec - seq[i].at, 75, SA_COLORS.crimson, 0.45);
      }
    }

    // Bottom Unification Seal Slam!
    drawSlamStamp(ctx, 1385, 624, '前 221 · 天下一统', sec, 245.2, {
      color: SA_COLORS.goldBright,
      fontSize: 25,
      angle: -0.02,
      bgFill: 'rgba(190, 18, 60, 0.45)',
    });

    ctx.restore();
  }

  ctx.restore();
}

export function drawAct7SchoolsAndClosing(
  ctx: CanvasRenderingContext2D,
  sec: number,
  alpha: number,
  images?: SAImageMap
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;

  const timelineBlend = smoothstep(273.5, 275.3, sec);
  const creditsBlend = smoothstep(288.0, 290.0, sec);

  // ================= Beat A (252 .. 274.2s): Relics + Revolving Spotlight Schools + Sunzi Scroll =================
  if (1 - timelineBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * (1 - timelineBlend);

    const isTalentMarket = sec >= 266.6;
    const isIntroRelic = sec < 259.2;

    ctx.font = '800 39px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.textMain;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      isTalentMarket
        ? '「东方不亮西方亮」：诸侯抢人才造就空前百家争鸣！'
        : isIntroRelic
          ? '战火乱世中，为什么偏偏爆发出中国史上最高思想巅峰？'
          : '儒 · 道 · 墨 · 法 · 兵齐发声：为大一统打下两千年文明地基！',
      SA_WIDTH * 0.5,
      146
    );

    // Left Stage:
    // 252.6..259.2 -> Real Warring States Bamboo Slips Photo + Moving Loupe!
    // 259.2..274.2 -> Revolving Spotlight 5-School Philosophy Carousel!
    if (isIntroRelic && images?.warringSlips) {
      drawMuseumPlate(ctx, images.warringSlips, {
        x: 150,
        y: 198,
        w: 880,
        h: 480,
        tag: '战国简牍真迹',
        caption: '战国时期竹简墨书真迹 · 纸张尚未发明前全靠竹简流传百年思想',
        zoom: 1.05 + (sec - 252) * 0.015,
      });
      const sweep = clamp01((sec - 253.2) / 5.2);
      drawMagnifierLoupe(ctx, images.warringSlips, {
        lensX: lerp(340, 790, sweep),
        lensY: 420,
        radius: 96,
        srcNormX: lerp(0.28, 0.72, sweep),
        srcNormY: 0.45,
        srcRadiusNorm: 0.13,
        label: '战国古文字竹简实拍',
      });
    } else {
      drawLacquerCard(ctx, 150, 198, 880, 480, 'rgba(252, 211, 77, 0.50)');
      const cx = 590;
      const cy = 438;
      drawCapsuleBadge(
        ctx,
        cx,
        cy,
        '百家争鸣',
        '#0F172A',
        SA_COLORS.goldBright,
        '#FFFFFF',
        28
      );

      const schools = [
        { label: '儒 · 孔子/孟子', sub: '仁义礼乐守规矩', col: SA_COLORS.goldBright, at: 259.4 },
        { label: '道 · 老子/庄子', sub: '顺应自然放执念', col: SA_COLORS.cyanBright, at: 260.7 },
        { label: '墨 · 墨子工匠团', sub: '兼爱非攻反霸权', col: SA_COLORS.emerald, at: 262.0 },
        { label: '法 · 商鞅/韩非', sub: '赏罚明法重实效', col: SA_COLORS.crimson, at: 263.3 },
        { label: '兵 · 孙武/孙膑', sub: '不战而屈人之兵', col: SA_COLORS.orange, at: 264.6 },
      ];
      // Sequentially highlight ONE active school every ~1.3s cleanly!
      const spotIdx =
        sec < 266.2
          ? Math.min(4, Math.max(0, Math.floor((sec - 259.4) / 1.32)))
          : -1;

      for (let i = 0; i < schools.length; i++) {
        const sc = schools[i];
        const ang = -Math.PI * 0.5 + (i * Math.PI * 2) / 5 + sec * 0.08;
        const sx = cx + Math.cos(ang) * 276;
        const sy = cy + Math.sin(ang) * 162;

        const isSpot = spotIdx === -1 || spotIdx === i;
        const popScale = spotIdx === i ? 1.12 : 1.0;

        ctx.save();
        ctx.globalAlpha *= isSpot ? 1.0 : 0.42;
        ctx.strokeStyle = isSpot ? sc.col : 'rgba(252, 211, 77, 0.28)';
        ctx.lineWidth = isSpot ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 90, cy + Math.sin(ang) * 90);
        ctx.lineTo(sx, sy);
        ctx.stroke();

        ctx.translate(sx, sy);
        ctx.scale(popScale, popScale);
        drawLacquerCard(
          ctx,
          -118,
          -42,
          236,
          84,
          sc.col,
          isSpot ? 'rgba(22, 30, 62, 0.96)' : 'rgba(12, 18, 40, 0.92)',
          14
        );
        ctx.textAlign = 'center';
        ctx.font = '800 22px "Noto Sans SC", sans-serif';
        ctx.fillStyle = sc.col;
        ctx.fillText(sc.label, 0, -13);
        ctx.font = '600 19px "Noto Sans SC", sans-serif';
        ctx.fillStyle = SA_COLORS.textMain;
        ctx.fillText(sc.sub, 0, 18);
        ctx.restore();
      }
    }

    // Right Stage: Art of War Slips / Sunzi Bamboo Quote + Talent Flow Market
    drawBambooQuoteCard(
      ctx,
      1070,
      198,
      700,
      238,
      '《孙子兵法·始计篇》',
      '「兵者，国之大事，死生之地」',
      '最早把战争纳入国家算账高度 — 两千五百年至今全球必读！',
      '兵家圣经',
      { sec, appearAt: 254.0 }
    );

    // Right Bottom: 252..266 shows real Yinque-han Bingfa slips plate -> 266.6+ switches cleanly to Talent Market!
    if (sec < 266.6 && images?.artOfWarSlips) {
      drawMuseumPlate(ctx, images.artOfWarSlips, {
        x: 1070,
        y: 454,
        w: 700,
        h: 224,
        tag: '银雀山出土',
        caption: '山东临沂银雀山《孙子兵法》与《孙膑兵法》出土竹简',
        zoom: 1.06 + (sec - 252) * 0.015,
      });
    } else {
      const mIn = smoothstep(266.6, 267.4, sec);
      ctx.save();
      ctx.globalAlpha *= mIn;
      drawLacquerCard(ctx, 1070, 454, 700, 224, 'rgba(52, 211, 153, 0.55)');
      drawCapsuleBadge(
        ctx,
        1420,
        502,
        '思想爆发原因：诸侯自由高薪抢人才！',
        '#0F172A',
        SA_COLORS.emerald,
        '#FFFFFF',
        23
      );
      ctx.textAlign = 'center';
      ctx.font = '800 24px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMain;
      ctx.fillText('楚国老板不听劝？背上竹简直接跳槽去秦、去魏、去齐！', 1420, 566);
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.goldBright;
      ctx.fillText('五百年激烈碰撞，彻底写下中国人两千年的处事源代码', 1420, 620);
      ctx.restore();
    }

    ctx.restore();
  }

  // ================= Beat B (274.2 .. 288.5s): Travelling Golden Comet on 549-Year Timeline =================
  if (timelineBlend * (1 - creditsBlend) > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * timelineBlend * (1 - creditsBlend);

    ctx.font = '800 40px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('一镜收藏 · 春秋战国 549 年全流程关键坐标', SA_WIDTH * 0.5, 146);

    drawLacquerCard(ctx, 130, 198, 1660, 480, 'rgba(252, 211, 77, 0.48)');

    const beaconProg = easeInOutCubic(clamp01((sec - 274.6) / 7.8));
    const beaconX = lerp(210, 1710, beaconProg);

    // Subtle track rail behind beacon
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.18)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(210, 440);
    ctx.lineTo(1710, 440);
    ctx.stroke();

    // Glowing lit gold axis drawn progressively up to travelling comet!
    drawInkArrow(ctx, 210, 440, beaconX, 440, 1, SA_COLORS.goldBright, 5.5);

    const anchors = [
      { year: '前 770', event: '平王东迁\n春秋开篇', up: true, col: SA_COLORS.emerald },
      { year: '前 651', event: '齐桓公\n葵丘会盟', up: false, col: SA_COLORS.emerald },
      { year: '前 632', event: '城濮之战\n退避三舍', up: true, col: SA_COLORS.cyanBright },
      { year: '前 453/403', event: '三家分晋\n战国开启', up: false, col: SA_COLORS.orange },
      { year: '前 356', event: '商鞅变法\n南门立木', up: true, col: SA_COLORS.redBright },
      { year: '前 307', event: '赵武灵王\n胡服骑射', up: false, col: SA_COLORS.cyanBright },
      { year: '前 260', event: '长平之战\n脊梁折断', up: true, col: SA_COLORS.crimson },
      { year: '前 221', event: '秦灭六国\n天下一统', up: false, col: SA_COLORS.goldBright },
    ];

    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      const ax = 240 + i * 206;
      const litP = smoothstep(ax - 75, ax + 15, beaconX);
      const pop = litP > 0.05 ? lerp(0.85, 1.0, easeOutBack(litP, 1.2)) : 0.85;

      ctx.save();
      ctx.globalAlpha =
        alpha * timelineBlend * (1 - creditsBlend) * Math.max(0.22, litP);

      ctx.beginPath();
      ctx.arc(ax, 440, litP > 0.8 ? 12 : 9, 0, Math.PI * 2);
      ctx.fillStyle = a.col;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();

      const stemEndY = a.up ? 385 : 495;
      ctx.strokeStyle = a.col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ax, 440);
      ctx.lineTo(ax, stemEndY);
      ctx.stroke();

      const boxY = a.up ? 248 : 500;
      ctx.translate(ax, boxY + 66);
      ctx.scale(pop, pop);
      drawLacquerCard(
        ctx,
        -88,
        -66,
        176,
        132,
        a.col,
        'rgba(12, 18, 38, 0.94)',
        14
      );

      ctx.textAlign = 'center';
      ctx.font = '900 23px "JetBrains Mono", "Noto Sans SC", sans-serif';
      ctx.fillStyle = a.col;
      ctx.fillText(a.year, 0, -32);

      const lines = a.event.split('\n');
      ctx.font = '700 22px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMain;
      ctx.fillText(lines[0], 0, 8);
      ctx.fillStyle = SA_COLORS.textSub;
      ctx.fillText(lines[1], 0, 40);

      ctx.restore();
    }

    ctx.restore();
  }

  // ================= Beat C (288.5 .. 300s): Staggered Bookshelf + Closing Tribute =================
  if (creditsBlend > 0.01) {
    ctx.save();
    ctx.globalAlpha = alpha * creditsBlend;

    drawLacquerCard(
      ctx,
      240,
      148,
      1440,
      556,
      'rgba(252, 211, 77, 0.55)',
      'rgba(10, 15, 34, 0.94)',
      28
    );

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawBrushRevealText(
      ctx,
      '乱 世 争 雄  ·  文 明 定 型',
      SA_WIDTH * 0.5,
      232,
      clamp01((sec - 288.6) / 1.3),
      {
        font: '900 54px "Noto Serif SC", "Songti SC", serif',
        fillStyle: SA_COLORS.textMain,
        glowTipColor: 'rgba(252, 211, 77, 0.65)',
      }
    );

    ctx.font = 'italic 24px "Georgia", serif';
    ctx.fillStyle = SA_COLORS.goldBright;
    ctx.fillText(
      'Eastern Zhou (770 – 221 BCE)  ·  From Hundred States to Unified Empire',
      SA_WIDTH * 0.5,
      286
    );

    const ruleExt = lerp(0, 540, easeOutCubic(clamp01((sec - 289.2) / 0.8)));
    ctx.strokeStyle = 'rgba(252, 211, 77, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(SA_WIDTH * 0.5 - ruleExt, 326);
    ctx.lineTo(SA_WIDTH * 0.5 + ruleExt, 326);
    ctx.stroke();

    const books = [
      { title: '《左传》', desc: '看春秋贵族怎样打礼仪仗', at: 290.0 },
      { title: '《史记》', desc: '太史公写尽变法与七雄兴亡', at: 290.4 },
      { title: '《资治通鉴》', desc: '三家分晋看懂历史规律转折', at: 290.8 },
      { title: '《战国策》', desc: '苏秦张仪最过瘾的外交辩论', at: 291.2 },
    ];
    for (let i = 0; i < books.length; i++) {
      const bIn = smoothstep(books[i].at, books[i].at + 0.5, sec);
      if (bIn <= 0.01) continue;
      const sc = easeOutBack(bIn, 1.3);
      const bx = 305 + i * 335;
      ctx.save();
      ctx.globalAlpha *= bIn;
      ctx.translate(bx + 150, 428);
      ctx.scale(sc, sc);
      drawLacquerCard(
        ctx,
        -150,
        -66,
        300,
        132,
        'rgba(125, 211, 252, 0.42)',
        'rgba(18, 25, 48, 0.92)',
        16
      );
      ctx.font = '800 28px "Noto Serif SC", serif';
      ctx.fillStyle = SA_COLORS.goldBright;
      ctx.fillText(books[i].title, 0, -20);
      ctx.font = '600 21px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.textMain;
      ctx.fillText(books[i].desc, 0, 26);
      ctx.restore();
    }

    const closingIn = smoothstep(292.2, 293.4, sec);
    if (closingIn > 0.01) {
      ctx.save();
      ctx.globalAlpha *= closingIn;
      ctx.font = '800 27px "Noto Sans SC", sans-serif';
      ctx.fillStyle = SA_COLORS.emerald;
      ctx.fillText(
        '用血肉拼出统一版图，用五百年思想照亮两千年中国 · 感谢收看 Vibe知识大赏',
        SA_WIDTH * 0.5,
        594
      );
      drawCapsuleBadge(
        ctx,
        SA_WIDTH * 0.5,
        652,
        '点亮收藏 · 一键复盘春秋战国五百年全景',
        '#0F172A',
        SA_COLORS.goldBright,
        '#FFFFFF',
        23
      );
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}
