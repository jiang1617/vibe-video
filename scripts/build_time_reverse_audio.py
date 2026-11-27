#!/usr/bin/env python3
"""
《假如时间真的可以倒流》v10.1 广播级配音与混音脚本
- 遵循 DOUYIN_SAFE_ZONE 全面屏防裁切铁律：36 句大字幕全部 <= 14 汉字且 highlight 严格匹配
- 紧凑干练（目标 ~138–148s 零 BGM 接缝 bgmSeams=0），内置 mp3 >= 6KB & 单句 >= 1.15s 防截断护栏
- 输出 public/audio/time-reverse-mix.wav 与 src/time_reverse/timeline.ts
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL_SCRIPTS = ROOT / ".agents" / "skills" / "vibe-knowledge-video" / "scripts"
sys.path.insert(0, str(SKILL_SCRIPTS))

from tts_narrate_mix import NarrationCue, mix_narrated_project  # noqa: E402


ACTS = [
    {"act": 1, "label": "I · 破镜重圆", "subLabel": "TIME SYMMETRY"},
    {"act": 2, "label": "II · 熵之锁链", "subLabel": "ENTROPY LOCK"},
    {"act": 3, "label": "III · 漆黑世界", "subLabel": "BLIND & AMNESIA"},
    {"act": 4, "label": "IV · 量子裂隙", "subLabel": "QUANTUM REVERSAL"},
    {"act": 5, "label": "V · 单程之光", "subLabel": "ONE-WAY BEAUTY"},
]


CUES = [
    # 装置 1：0.12s 直出开腔！立体黄铜机械怀表倒转 + 18块碎瓷倒聚
    NarrationCue(
        id="c01",
        act=1,
        zh="如果时间真能从此刻开始倒流",
        tts_text="如果时间真的能从此刻起倒流。",
        highlight="此刻开始倒流",
        pre_gap_sec=0.0,
        rate="+8%",
        pitch="+1Hz",
        sfx=[
            {"kind": "war_drum", "anchor": "start", "offsetSec": 0.04, "duration": 1.15, "intensity": 0.78},
            {"kind": "tick", "anchor": "start", "offsetSec": 0.85, "duration": 0.9, "intensity": 0.52},
        ],
    ),
    NarrationCue(
        id="c02",
        act=1,
        zh="最先发生的绝不是回到童年",
        tts_text="最先发生的，绝不是重返童年！",
        highlight="绝不是回到童年",
        pre_gap_sec=0.16,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[
            {"kind": "sword_chime", "anchor": "start", "offsetSec": 0.36, "duration": 1.0, "intensity": 0.62},
            {"kind": "boom", "anchor": "end", "offsetSec": 0.06, "duration": 1.25, "intensity": 0.76},
        ],
    ),
    # >>> 此处自动插入 3.2s 后置片名卡《逆流之箭》 <<<
    # 装置 3：双槽台球碰撞（微观对称）
    NarrationCue(
        id="c03",
        act=1,
        zh="单个粒子的公式其实能正反算",
        tts_text="物理学最底层方程里，时间其实正反都成立。",
        highlight="正反算",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.85, "intensity": 0.56, "pan": -0.6, "panEnd": 0.6}],
    ),
    NarrationCue(
        id="c04",
        act=1,
        zh="台球相撞视频倒放也毫无破绽",
        tts_text="把台球撞散录像倒着放，也毫无破绽。",
        highlight="倒放",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.24, "duration": 0.8, "intensity": 0.66}],
    ),
    # 装置 4：1877 玻尔兹曼墓碑实拍 + S = k ln W
    NarrationCue(
        id="c05",
        act=1,
        zh="可微观亿万粒子一多就画风大变",
        tts_text="可只要粒子多到亿万个，画风瞬间变成单行道。",
        highlight="画风大变",
        pre_gap_sec=0.16,
        rate="+8%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.25, "duration": 0.9, "intensity": 0.52}],
    ),
    NarrationCue(
        id="c06",
        act=1,
        zh="玻尔兹曼在墓碑刻下那条熵增律",
        tts_text="玻尔兹曼将公式刻在墓碑上：封闭世界总会越变越乱。",
        highlight="熵增律",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.2, "duration": 0.85, "intensity": 0.68}],
    ),
    # 装置 5：双腔玻璃气体分子扩散模拟器
    NarrationCue(
        id="c07",
        act=2,
        zh="一滴墨水化进清水只需短短三秒",
        tts_text="一滴墨水散进整杯清水，只需短短三秒钟。",
        highlight="短短三秒",
        pre_gap_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.85, "intensity": 0.54, "pan": 0.55, "panEnd": -0.55}],
    ),
    NarrationCue(
        id="c08",
        act=2,
        zh="想让分子自己聚回概率几乎为零",
        tts_text="但指望千万亿颗分子自己聚回一滴，几率近乎为零。",
        highlight="概率几乎为零",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "boom", "anchor": "end", "offsetSec": 0.04, "duration": 1.15, "intensity": 0.72}],
    ),
    # 装置 6：精工青铜砝码天平
    NarrationCue(
        id="c09",
        act=2,
        zh="混乱的排法永远多过整齐亿万倍",
        tts_text="因为混乱的摆法，永远比整齐多出无数个零！",
        highlight="混乱",
        pre_gap_sec=0.16,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.22, "duration": 0.85, "intensity": 0.65}],
    ),
    NarrationCue(
        id="c10",
        act=2,
        zh="这才是时间绝不肯回头的锁链",
        tts_text="这就是锁定宇宙绝不回头的那道热力学锁链。",
        highlight="绝不肯回头",
        pre_gap_sec=0.14,
        post_hold_sec=0.20,
        rate="+8%",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.14, "duration": 1.1, "intensity": 0.70}],
    ),
    # 装置 7：核爆反转一——NASA SDO 太阳 + 光学全盲
    NarrationCue(
        id="c11",
        act=3,
        zh="假如明天物理法则突然强行倒转",
        tts_text="那假如明天宇宙规律真被迫全线倒放呢？",
        highlight="强行倒转",
        pre_gap_sec=0.18,
        rate="+8%",
        pitch="+1Hz",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.85, "intensity": 0.56}],
    ),
    NarrationCue(
        id="c12",
        act=3,
        zh="第一秒你的眼前会瞬间漆黑全盲",
        tts_text="第一秒钟，你的眼前就会瞬间漆黑全盲！",
        highlight="瞬间漆黑全盲",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[
            {"kind": "war_drum", "anchor": "start", "offsetSec": 0.05, "duration": 1.15, "intensity": 0.78},
            {"kind": "boom", "anchor": "end", "offsetSec": -0.16, "duration": 1.15, "intensity": 0.74},
        ],
    ),
    NarrationCue(
        id="c13",
        act=3,
        zh="光不再进眼睛而是倒射回太阳",
        tts_text="阳光不再进眼睛，反而从视网膜倒射回太阳！",
        highlight="倒射回太阳",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "sword_chime", "anchor": "start", "offsetSec": 0.24, "duration": 0.95, "intensity": 0.58}],
    ),
    # 装置 8：声波倒吸 + 氧气热流逆向双舱
    NarrationCue(
        id="c14",
        act=3,
        zh="声音从耳膜倒抽回乐器彻底静音",
        tts_text="声音从耳膜倒吸回声源，四周陷入死寂。",
        highlight="彻底静音",
        pre_gap_sec=0.16,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.8, "intensity": 0.54}],
    ),
    NarrationCue(
        id="c15",
        act=3,
        zh="氧气倒逃出肺部冷水会越放越烫",
        tts_text="氧气倒逃出肺部，冷水倒吸周围热量越放越烫！",
        highlight="倒逃出肺部",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.18, "duration": 0.85, "intensity": 0.68}],
    ),
    # 装置 9：核爆反转二——大脑突触记忆磁带抹除（霍金心理学之箭）
    NarrationCue(
        id="c16",
        act=3,
        zh="但比失明更恐怖的事正悄悄发生",
        tts_text="但比失明更令人脊背发凉的事，才刚刚开始。",
        highlight="更恐怖的事",
        pre_gap_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "boom", "anchor": "start", "offsetSec": 0.15, "duration": 1.15, "intensity": 0.72}],
    ),
    NarrationCue(
        id="c17",
        act=3,
        zh="记事本身也在消耗热量制造熵增",
        tts_text="大脑保存一段记忆，本质也在耗能并制造熵增。",
        highlight="制造熵增",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "tick", "anchor": "start", "offsetSec": 0.25, "duration": 0.9, "intensity": 0.50}],
    ),
    NarrationCue(
        id="c18",
        act=3,
        zh="时间倒回昨晚你就刚好忘掉昨晚",
        tts_text="倒退回昨晚那刻，记忆就会一帧一帧同步清零！",
        highlight="忘掉昨晚",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.28, "duration": 0.9, "intensity": 0.54}],
    ),
    NarrationCue(
        id="c19",
        act=3,
        zh="哪怕时间倒流了你根本毫无察觉",
        tts_text="所以哪怕世界正在倒流，你也绝对毫无察觉！",
        highlight="毫无察觉",
        pre_gap_sec=0.14,
        post_hold_sec=0.20,
        rate="+8%",
        pitch="+1Hz",
        sfx=[{"kind": "boom", "anchor": "end", "offsetSec": 0.05, "duration": 1.2, "intensity": 0.76}],
    ),
    # 装置 10：立体青铜简牌 5 步多米诺崩塌
    NarrationCue(
        id="c20",
        act=3,
        zh="要是只让万物倒退却留住记忆",
        tts_text="要是强行留下自己记忆、只让外面万物倒退呢？",
        highlight="留住记忆",
        pre_gap_sec=0.16,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.12, "duration": 0.85, "intensity": 0.56}],
    ),
    NarrationCue(
        id="c21",
        act=3,
        zh="五重物理撕裂瞬间毁掉全部因果",
        tts_text="光声气热五重撕裂，一秒就会彻底炸碎因果律！",
        highlight="全部因果",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.18, "duration": 0.85, "intensity": 0.70}],
    ),
    # 装置 11：1949 费曼反粒子逆时时空图
    NarrationCue(
        id="c22",
        act=4,
        zh="可物理学家真在微观找到了后门",
        tts_text="可物理学家偏偏在微观尽头，撬开了时间后门。",
        highlight="找到了后门",
        pre_gap_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.85, "intensity": 0.56, "pan": -0.6, "panEnd": 0.6}],
    ),
    NarrationCue(
        id="c23",
        act=4,
        zh="费曼发现反粒子宛如逆时行走",
        tts_text="一九四九年费曼画出时空图：正电子恰似逆时而行的电子！",
        highlight="逆时行走",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "sword_chime", "anchor": "start", "offsetSec": 0.35, "duration": 0.95, "intensity": 0.56}],
    ),
    # 装置 12：2019 IBM 量子计算机 85% 局域反转
    NarrationCue(
        id="c24",
        act=4,
        zh="一九年科学家借量子计算机出手",
        tts_text="二〇一九年，科研团队更直接在 IBM 量子计算机里出手了。",
        highlight="量子计算机",
        pre_gap_sec=0.16,
        rate="+8%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.25, "duration": 0.9, "intensity": 0.54}],
    ),
    NarrationCue(
        id="c25",
        act=4,
        zh="让两枚量子比特瞬间退回初态",
        tts_text="他们以八成半成功率，让两个量子位退回片刻之前！",
        highlight="退回初态",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.14, "duration": 1.1, "intensity": 0.72}],
    ),
    NarrationCue(
        id="c26",
        act=4,
        zh="可机房外却排出了远超以往的热",
        tts_text="可代价值得深思：机房外制冷却排出了翻倍总熵！",
        highlight="排出",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.18, "duration": 0.85, "intensity": 0.68}],
    ),
    # 装置 13：哈勃超深空 + 双轨平行轴：霍金认错史
    NarrationCue(
        id="c27",
        act=4,
        zh="连霍金都猜过宇宙坍缩会倒流",
        tts_text="就连霍金也一度猜想：未来宇宙收缩能让时间逆转。",
        highlight="霍金",
        pre_gap_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.8, "intensity": 0.54}],
    ),
    NarrationCue(
        id="c28",
        act=4,
        zh="直到学生佩奇证明坍缩照样增熵",
        tts_text="直到学生唐·佩奇拿出计算证明，霍金才在书里公开认错：",
        highlight="照样增熵",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.24, "duration": 0.9, "intensity": 0.52}],
    ),
    NarrationCue(
        id="c29",
        act=4,
        zh="即便塌陷成黑洞时间依旧不倒退",
        tts_text="宇宙就算彻底大坍缩，时间之箭也决不回头！",
        highlight="不倒退",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "boom", "anchor": "end", "offsetSec": 0.05, "duration": 1.2, "intensity": 0.74}],
    ),
    # 装置 14：六维物理制约青铜罗盘
    NarrationCue(
        id="c30",
        act=4,
        zh="所以影视剧里按一下键全部改写",
        tts_text="对照这枚物理罗盘，影视剧的倒流按键全是幻想。",
        highlight="影视剧",
        pre_gap_sec=0.16,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.12, "duration": 0.8, "intensity": 0.54}],
    ),
    NarrationCue(
        id="c31",
        act=4,
        zh="现实仅容极低温下极微弱回拨",
        tts_text="自然界只准极寒实验室里的几颗粒子短暂局部回拨！",
        highlight="极微弱回拨",
        pre_gap_sec=0.14,
        post_hold_sec=0.20,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.18, "duration": 0.85, "intensity": 0.70}],
    ),
    # 装置 15：机械怀表实拍 + 暮光卷轴“此刻”篆印
    NarrationCue(
        id="c32",
        act=5,
        zh="也许我们该庆幸时间绝不肯回头",
        tts_text="但想通这一切，也许我们反倒该庆幸它不回头。",
        highlight="绝不肯回头",
        pre_gap_sec=0.20,
        rate="+7%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.25, "duration": 0.95, "intensity": 0.54}],
    ),
    NarrationCue(
        id="c33",
        act=5,
        zh="正是单向熵增把阳光送进你瞳孔",
        tts_text="正是不可逆转，九亿里的阳光才得以奔进你眼里。",
        highlight="阳光送进你瞳孔",
        pre_gap_sec=0.14,
        rate="+7%",
        sfx=[{"kind": "sword_chime", "anchor": "start", "offsetSec": 0.28, "duration": 0.95, "intensity": 0.56}],
    ),
    NarrationCue(
        id="c34",
        act=5,
        zh="正是不可逆转大脑才留得住昨天",
        tts_text="正是熵增筑起记忆，生命才留得住昨天和笑容。",
        highlight="留得住昨天",
        pre_gap_sec=0.14,
        rate="+7%",
    ),
    NarrationCue(
        id="c35",
        act=5,
        zh="遗憾与重逢全长在这趟单程列车",
        tts_text="所有重逢的喜悦、失去的重量，都只长在这张单程车票里！",
        highlight="单程列车",
        pre_gap_sec=0.14,
        post_hold_sec=0.24,
        rate="+7%",
        sfx=[{"kind": "boom", "anchor": "end", "offsetSec": 0.05, "duration": 1.25, "intensity": 0.74}],
    ),
    # 装置 16：首尾顺时针怀表重启 + 失忆三分钟之问 + 科学归档
    NarrationCue(
        id="c36",
        act=5,
        zh="如果能倒回三分钟但失忆你按吗",
        tts_text="假如给你三分钟倒流按钮，但代价是彻底忘掉那三分钟，你还按吗？",
        highlight="失忆你按吗",
        pre_gap_sec=0.18,
        post_hold_sec=0.35,
        rate="+7%",
        sfx=[
            {"kind": "tick", "anchor": "start", "offsetSec": 0.15, "duration": 0.9, "intensity": 0.54},
            {"kind": "chime", "anchor": "start", "offsetSec": 1.1, "duration": 1.2, "intensity": 0.56},
        ],
    ),
]


def main() -> None:
    for c in CUES:
        zh_chars = len([ch for ch in c.zh if ("\u4e00" <= ch <= "\u9fff") or ch == "〇"])
        if zh_chars > 14:
            raise ValueError(f"{c.id} 汉字超 14 字全面屏安全限 ({zh_chars}): {c.zh}")
        if c.highlight and c.highlight not in c.zh:
            raise ValueError(f"{c.id} highlight '{c.highlight}' 不在 zh '{c.zh}' 中！")

    print(f"字幕全面屏硬校验通过：共 {len(CUES)} 句纯净中文大字幕（全部 <= 14 汉字且 highlight 100% 匹配）")

    cache_dir = ROOT / "out" / "time_reverse_tts_cache"
    out_wav = ROOT / "public" / "audio" / "time-reverse-mix.wav"
    out_ts = ROOT / "src" / "time_reverse" / "timeline.ts"

    kwargs = dict(
        cues=CUES,
        acts=ACTS,
        out_wav=out_wav,
        out_ts=out_ts,
        cache_dir=cache_dir,
        voice="zh-CN-YunyangNeural",
        rate="+8%",
        pitch="+0Hz",
        initial_silence_sec=0.12,
        outro_hold_sec=3.6,
        ts_prefix="TR",
        fps=30,
        width=1080,
        height=1920,
        title_card_gap_cue_id="c03",
        title_card_duration_sec=3.2,
        seed=18772019,
    )

    mix_narrated_project(**kwargs)

    # 防 TTS 静默截断二次护栏
    bad_files = []
    for p in sorted(cache_dir.glob("*.mp3")):
        if p.stat().st_size < 6000:
            bad_files.append(p)
    ts_txt = out_ts.read_text(encoding="utf-8")
    for m in re.finditer(r'"(c\d+)":\s*\{\s*"startSec":\s*([\d.]+),\s*"endSec":\s*([\d.]+)', ts_txt):
        cid, s0, s1 = m.group(1), float(m.group(2)), float(m.group(3))
        if (s1 - s0) < 1.15:
            for p in cache_dir.glob(f"*_{cid}.*"):
                bad_files.append(p)

    if bad_files:
        print(f"检测到潜在截断 TTS 缓存 {[p.name for p in bad_files]}，自动清理并重新合成...")
        for p in set(bad_files):
            meta = p.with_suffix(".meta.json")
            p.unlink(missing_ok=True)
            meta.unlink(missing_ok=True)
        mix_narrated_project(**kwargs)


if __name__ == "__main__":
    main()
