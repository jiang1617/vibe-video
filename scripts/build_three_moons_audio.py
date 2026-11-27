#!/usr/bin/env python3
"""
build_three_moons_audio.py — 为《如果地球同时拥有三颗月亮》生成 Edge Neural TTS 配音、
We Never BGM 自动侧链闪避、帧级电影音效（SFX）混合音轨与零漂移 TypeScript 时间轴。
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILL_SCRIPTS = ROOT / ".agents" / "skills" / "vibe-knowledge-video" / "scripts"
sys.path.insert(0, str(SKILL_SCRIPTS))

from tts_narrate_mix import NarrationCue, mix_narrated_project  # noqa: E402


ACTS = [
    {
        "act": 1,
        "label": "第一幕 · 三月当空",
        "subLabel": "ACT 01 · THREE MOONS OVERHEAD",
    },
    {
        "act": 2,
        "label": "第二幕 · 十倍巨潮",
        "subLabel": "ACT 02 · SYZYGY MEGA-TIDES",
    },
    {
        "act": 3,
        "label": "第三幕 · 白夜与狂暴地壳",
        "subLabel": "ACT 03 · BRIGHT NIGHTS & TIDAL FIRE",
    },
    {
        "act": 4,
        "label": "第四幕 · 三体混沌",
        "subLabel": "ACT 04 · GRAVITATIONAL CHAOS",
    },
    {
        "act": 5,
        "label": "第五幕 · 撕裂成环",
        "subLabel": "ACT 05 · ROCHE LIMIT & RING WINTER",
    },
    {
        "act": 6,
        "label": "第六幕 · 唯一月亮的温柔",
        "subLabel": "ACT 06 · REAL MINIMOONS & OUR HOME",
    },
]


CUES: list[NarrationCue] = [
    # ===================== ACT 1: HOOK -> TITLE CARD -> CROWDED HILL SPHERE =====================
    NarrationCue(
        id="c01_hook1",
        act=1,
        zh="假如今晚抬头，天空同时挂着三颗月亮，",
        tts_text="假如今晚抬头，天空同时挂着三颗月亮，",
        en="What if tonight you looked up and saw three moons?",
        highlight="三颗月亮",
        annotation="假想推演 · 近地轨道多卫星系统",
        pre_gap_sec=0.0,
        post_hold_sec=0.18,
        sfx=[{"kind": "shimmer", "duration": 2.4, "intensity": 0.45, "offsetSec": 0.1}],
    ),
    NarrationCue(
        id="c02_hook2",
        act=1,
        zh="你以为那是双倍浪漫的绝美奇观？",
        tts_text="你以为那是双倍浪漫的绝美奇观？",
        en="Does that sound like an extra-romantic night sky?",
        highlight="绝美奇观",
        pre_gap_sec=0.22,
        post_hold_sec=0.24,
    ),
    NarrationCue(
        id="c03_hook3",
        act=1,
        zh="物理定律会立刻掀翻海洋，撕碎天空！",
        tts_text="物理定律会立刻掀翻海洋，撕碎天空！",
        en="Orbital physics would rip the oceans apart — and tear the sky.",
        highlight="掀翻海洋",
        annotation="三重潮汐力与引力混沌预警",
        pre_gap_sec=0.25,
        post_hold_sec=0.55,
        sfx=[
            {"kind": "riser_impact", "duration": 2.4, "intensity": 0.92, "offsetSec": 1.6},
            {"kind": "shimmer", "duration": 3.8, "intensity": 0.65, "anchor": "end", "offsetSec": 1.25},
        ],
    ),
    # >>> 在 c04 前插入 6.2 秒干净片名卡音乐留白
    NarrationCue(
        id="c04_hill1",
        act=1,
        zh="首先，地球的引力地盘其实小得可怜。",
        tts_text="首先，地球的引力地盘其实小得可怜。",
        en="First, Earth's gravitational territory is surprisingly tight.",
        highlight="引力地盘",
        annotation="地球希尔球半径约 150 万公里（约 0.01 天文单位）",
        pre_gap_sec=0.35,
        post_hold_sec=0.24,
        sfx=[{"kind": "data_ping", "duration": 0.6, "intensity": 0.48, "offsetSec": 0.4}],
    ),
    NarrationCue(
        id="c05_hill2",
        act=1,
        zh="稳定圈半径不过几十万公里，塞进三颗大月，",
        tts_text="稳定圈半径不过几十万公里，塞进三颗大月，",
        en="Within that narrow pocket, packing three large moons together,",
        highlight="几十万公里",
        pre_gap_sec=0.22,
        post_hold_sec=0.20,
    ),
    NarrationCue(
        id="c06_hill3",
        act=1,
        zh="几乎相当于在单行道里并排开三辆重卡。",
        tts_text="几乎相当于在单行道里并排开三辆重卡。",
        en="is like driving three heavy trucks side-by-side in one lane.",
        highlight="并排开三辆重卡",
        annotation="现今月球轨道约 38.4 万公里 · 挤入内外双邻",
        pre_gap_sec=0.20,
        post_hold_sec=0.35,
        sfx=[{"kind": "tectonic_rumble", "duration": 1.8, "intensity": 0.42, "offsetSec": 0.2}],
    ),

    # ===================== ACT 2: CUBIC TIDES & SYZYGY MEGA-TSUNAMI =====================
    NarrationCue(
        id="c07_tide1",
        act=2,
        zh="第一记重拳，就是超乎想象的超级大潮。",
        tts_text="第一记重拳，就是超乎想象的超级大潮。",
        en="The first blow strikes the oceans: apocalyptic mega-tides.",
        highlight="超级大潮",
        pre_gap_sec=0.75,
        post_hold_sec=0.24,
        sfx=[
            {"kind": "whoosh", "duration": 0.85, "intensity": 0.60, "offsetSec": -0.15},
            {"kind": "hurricane_swell", "duration": 2.4, "intensity": 0.58, "offsetSec": 0.4},
        ],
    ),
    NarrationCue(
        id="c08_tide2",
        act=2,
        zh="记住这条铁律：潮汐力和距离的三次方成反比。",
        tts_text="记住这条铁律：潮汐力和距离的三次方成反比。",
        en="Remember the cubic law: tidal force scales inversely as distance cubed.",
        highlight="距离的三次方成反比",
        annotation="F ∝ 1 / d³  ·  距离减半，潮汐力激增 2³ = 8 倍！",
        pre_gap_sec=0.24,
        post_hold_sec=0.26,
        sfx=[{"kind": "data_ping", "duration": 0.55, "intensity": 0.52, "offsetSec": 0.9}],
    ),
    NarrationCue(
        id="c09_tide3",
        act=2,
        zh="只要内月拉近一半，仅它自己就贡献八倍潮汐。",
        tts_text="只要内月拉近一半，仅它自己就贡献八倍潮汐。",
        en="Place an inner moon half as far, and it triggers 8x tides alone.",
        highlight="八倍潮汐",
        pre_gap_sec=0.24,
        post_hold_sec=0.25,
    ),
    NarrationCue(
        id="c10_syzygy1",
        act=2,
        zh="最恐怖的，是三颗月亮连成直线的瞬间！",
        tts_text="最恐怖的，是三颗月亮连成直线的瞬间！",
        en="Worst of all is Syzygy: when all three moons align in one row!",
        highlight="连成直线",
        annotation="三星连珠（Syzygy）· 潮汐叠加突破十倍阈值",
        pre_gap_sec=0.30,
        post_hold_sec=0.22,
        sfx=[{"kind": "riser_impact", "duration": 2.2, "intensity": 0.85, "offsetSec": 1.35}],
    ),
    NarrationCue(
        id="c11_syzygy2",
        act=2,
        zh="引力矢量同向叠加，地球海面会瞬间弹高十倍，",
        tts_text="引力矢量同向叠加，地球海面会瞬间弹高十倍，",
        en="Their pulls add up, bulging oceans nearly ten times higher,",
        highlight="弹高十倍",
        pre_gap_sec=0.22,
        post_hold_sec=0.20,
        sfx=[{"kind": "hurricane_swell", "duration": 2.8, "intensity": 0.72, "offsetSec": 0.3}],
    ),
    NarrationCue(
        id="c12_syzygy3",
        act=2,
        zh="每天两次几十米水墙洗刷东京、上海与纽约，",
        tts_text="每天两次几十米水墙洗刷东京、上海与纽约，",
        en="sending walls of water tens of meters tall over coastal cities daily,",
        highlight="几十米水墙",
        annotation="现代平均潮差仅 1~2 米 · 沿海大都市每日两次失守",
        pre_gap_sec=0.22,
        post_hold_sec=0.20,
    ),
    NarrationCue(
        id="c13_syzygy4",
        act=2,
        zh="退潮时，数十公里泥泞海底直接暴露在太阳下。",
        tts_text="退潮时，数十公里泥泞海底直接暴露在太阳下。",
        en="and exposing tens of kilometers of seabed every low tide.",
        highlight="海底暴露",
        pre_gap_sec=0.22,
        post_hold_sec=0.35,
    ),

    # ===================== ACT 3: BRIGHT NIGHTS, ECLIPSES & TIDAL FIRES =====================
    NarrationCue(
        id="c14_night1",
        act=3,
        zh="第二重剧变在夜空：地球将几乎失去黑夜。",
        tts_text="第二重剧变在夜空：地球将几乎失去黑夜。",
        en="Next comes the sky: Earth nearly loses true darkness.",
        highlight="失去黑夜",
        pre_gap_sec=0.75,
        post_hold_sec=0.24,
        sfx=[
            {"kind": "whoosh", "duration": 0.85, "intensity": 0.58, "offsetSec": -0.15},
            {"kind": "shimmer", "duration": 2.2, "intensity": 0.52, "offsetSec": 0.4},
        ],
    ),
    NarrationCue(
        id="c15_night2",
        act=3,
        zh="三颗近月接力反射阳光，满月亮度暴涨数倍，",
        tts_text="三颗近月接力反射阳光，满月亮度暴涨数倍，",
        en="Three moons reflect far more sunlight, brightening nights manyfold:",
        highlight="亮度暴涨数倍",
        annotation="近月视面积放大四倍 · 满夜照度可接近黄昏暮光",
        pre_gap_sec=0.22,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c16_night3",
        act=3,
        zh="银河从肉眼彻底隐身，夜行生物导航全线瘫痪。",
        tts_text="银河从肉眼彻底隐身，夜行生物导航全线瘫痪。",
        en="the Milky Way vanishes from sight, scrambling nocturnal life.",
        highlight="银河隐身",
        pre_gap_sec=0.24,
        post_hold_sec=0.26,
    ),
    NarrationCue(
        id="c17_eclipse",
        act=3,
        zh="但白天也不安生：三倍高频的日全食随时降临。",
        tts_text="但白天也不安生：三倍高频的日全食随时降临。",
        en="Days flicker too, as frequent solar eclipses sweep the globe.",
        highlight="日全食随时降临",
        annotation="实景日冕影像 · Wikimedia CC BY-SA 4.0",
        pre_gap_sec=0.30,
        post_hold_sec=0.30,
        sfx=[{"kind": "clock_tick", "duration": 1.4, "intensity": 0.52, "offsetSec": 0.1}],
    ),
    NarrationCue(
        id="c18_solid1",
        act=3,
        zh="更狂暴的撕扯，藏在我们脚下的地幔深处。",
        tts_text="更狂暴的撕扯，藏在我们脚下的地幔深处。",
        en="Even fiercer violence churns deep inside Earth's rocky crust.",
        highlight="地幔深处",
        pre_gap_sec=0.32,
        post_hold_sec=0.22,
        sfx=[{"kind": "tectonic_rumble", "duration": 2.4, "intensity": 0.65, "offsetSec": 0.25}],
    ),
    NarrationCue(
        id="c19_solid2",
        act=3,
        zh="看看木星的三颗卫星：它们锁在1比2比4共振里，",
        tts_text="看看木星的三颗卫星：它们锁在 1 比 2 比 4 共振里，",
        en="Look at Jupiter's moons locked in 1:2:4 Laplace resonance:",
        highlight="1比2比4共振",
        annotation="拉普拉斯共振实例 · NASA Galileo 真彩色木卫一",
        pre_gap_sec=0.22,
        post_hold_sec=0.20,
        sfx=[{"kind": "data_ping", "duration": 0.6, "intensity": 0.50, "offsetSec": 0.8}],
    ),
    NarrationCue(
        id="c20_solid3",
        act=3,
        zh="把木卫一活生生揉成了太阳系最狂暴的火山地狱！",
        tts_text="把木卫一活生生揉成了太阳系最狂暴的火山地狱！",
        en="tidal kneading turns Io into the solar system's volcanic inferno.",
        highlight="火山地狱",
        pre_gap_sec=0.22,
        post_hold_sec=0.26,
        sfx=[{"kind": "mountain_crack", "duration": 1.5, "intensity": 0.72, "offsetSec": 0.5}],
    ),
    NarrationCue(
        id="c21_solid4",
        act=3,
        zh="三重固体潮揉捏地壳，地震与火山连番爆发。",
        tts_text="三重固体潮揉捏地壳，地震与火山连番爆发。",
        en="Triple solid-Earth tides flex our crust into constant quakes and eruptions.",
        highlight="地震与火山连番爆发",
        pre_gap_sec=0.24,
        post_hold_sec=0.38,
    ),

    # ===================== ACT 4: THREE-BODY GRAVITATIONAL CHAOS =====================
    NarrationCue(
        id="c22_chaos1",
        act=4,
        zh="哪怕人类扛住了海啸与火山，天体力学也不答应。",
        tts_text="哪怕人类扛住了海啸与火山，天体力学也不答应。",
        en="Even if humanity survived fires and floods, orbital mechanics won't.",
        highlight="天体力学不答应",
        pre_gap_sec=0.75,
        post_hold_sec=0.24,
        sfx=[{"kind": "whoosh", "duration": 0.85, "intensity": 0.60, "offsetSec": -0.15}],
    ),
    NarrationCue(
        id="c23_chaos2",
        act=4,
        zh="木星能养七十多颗卫星，只因它的希尔球够大；",
        tts_text="木星能养七十多颗卫星，只因它的希尔球够大；",
        en="Jupiter holds dozens of moons only thanks to its colossal Hill sphere.",
        highlight="希尔球够大",
        annotation="木星希尔球约 5300 万公里 vs 地球仅 150 万公里",
        pre_gap_sec=0.22,
        post_hold_sec=0.24,
        sfx=[{"kind": "data_ping", "duration": 0.55, "intensity": 0.48, "offsetSec": 0.6}],
    ),
    NarrationCue(
        id="c24_chaos3",
        act=4,
        zh="地球系统则陷入残酷的三体混沌，迟早要清零。",
        tts_text="地球系统则陷入残酷的三体混沌，迟早要清零。",
        en="Around tiny Earth, three big moons fall into three-body chaos.",
        highlight="三体混沌",
        pre_gap_sec=0.24,
        post_hold_sec=0.26,
        sfx=[{"kind": "clock_tick", "duration": 1.3, "intensity": 0.55, "offsetSec": 0.1}],
    ),
    NarrationCue(
        id="c25_fate1",
        act=4,
        zh="结局只有三种：外月被弹弓效应狠狠甩出轨道，",
        tts_text="结局只有三种：外月被弹弓效应狠狠甩出轨道，",
        en="Only three endings await: one moon gets violently slung away,",
        highlight="甩出轨道",
        annotation="引力扰动累积 · 多体混沌最终只留一至零颗稳定",
        pre_gap_sec=0.28,
        post_hold_sec=0.20,
        sfx=[{"kind": "whoosh", "duration": 1.1, "intensity": 0.68, "offsetSec": 0.9}],
    ),
    NarrationCue(
        id="c26_fate2",
        act=4,
        zh="或者双月迎头对撞炸裂，整夜天空下满火雨；",
        tts_text="或者双月迎头对撞炸裂，整夜天空下满火雨；",
        en="or two moons collide head-on, raining fiery debris across the sky;",
        highlight="对撞炸裂",
        pre_gap_sec=0.20,
        post_hold_sec=0.24,
        sfx=[{"kind": "riser_impact", "duration": 1.9, "intensity": 0.85, "offsetSec": 0.95}],
    ),
    NarrationCue(
        id="c27_fate3",
        act=4,
        zh="再或者，内侧那颗失稳螺旋坠向地球……",
        tts_text="再或者，内侧那颗失稳螺旋坠向地球。",
        en="or else, the innermost moon spirals steadily down toward Earth...",
        highlight="螺旋坠向地球",
        pre_gap_sec=0.25,
        post_hold_sec=0.38,
        sfx=[{"kind": "tectonic_rumble", "duration": 2.0, "intensity": 0.55, "offsetSec": 0.3}],
    ),

    # ===================== ACT 5: ROCHE LIMIT SHATTERING -> PLANETARY RING =====================
    NarrationCue(
        id="c28_roche1",
        act=5,
        zh="内月一旦跌破一万八千公里的「洛希极限」，",
        tts_text="内月一旦跌破一万八千公里的洛希极限，",
        en="Once that inner moon crosses the 18,000-km Roche limit,",
        highlight="洛希极限",
        annotation="流体洛希极限 ≈ 2.44 倍地球半径（地月潮汐撕裂线）",
        pre_gap_sec=0.75,
        post_hold_sec=0.22,
        sfx=[
            {"kind": "whoosh", "duration": 0.9, "intensity": 0.65, "offsetSec": -0.15},
            {"kind": "clock_tick", "duration": 1.2, "intensity": 0.55, "offsetSec": 0.2},
        ],
    ),
    NarrationCue(
        id="c29_roche2",
        act=5,
        zh="地球潮汐剪力会瞬间超过月球自身的引力抓握，",
        tts_text="地球潮汐剪力会瞬间超过月球自身的引力抓握，",
        en="Earth's tidal shear overwhelms the moon's own self-gravity,",
        highlight="超过自身引力",
        pre_gap_sec=0.22,
        post_hold_sec=0.20,
    ),
    NarrationCue(
        id="c30_roche3",
        act=5,
        zh="把整颗月亮活生生碾碎，铺成璀璨的地球光环！",
        tts_text="把整颗月亮活生生碾碎，铺成璀璨的地球光环！",
        en="shredding the entire world into a dazzling planetary ring!",
        highlight="地球光环",
        annotation="堪比土星环的绝美奇观 · 却伴随冰封代价",
        pre_gap_sec=0.22,
        post_hold_sec=0.45,
        sfx=[
            {"kind": "riser_impact", "duration": 2.2, "intensity": 0.90, "offsetSec": 0.9},
            {"kind": "shimmer", "duration": 2.8, "intensity": 0.65, "offsetSec": 1.2},
        ],
    ),
    NarrationCue(
        id="c31_ring1",
        act=5,
        zh="但美得令人窒息的代价，是漫长的冰封寒冬。",
        tts_text="但美得令人窒息的代价，是漫长的冰封寒冬。",
        en="Yet behind that breathtaking beauty hides a brutal ice age.",
        highlight="冰封寒冬",
        pre_gap_sec=0.35,
        post_hold_sec=0.24,
        sfx=[{"kind": "heat_wind", "duration": 2.2, "intensity": 0.48, "offsetSec": 0.3}],
    ),
    NarrationCue(
        id="c32_ring2",
        act=5,
        zh="浓密光环向地面投下千里黑影，遮蔽阳光，",
        tts_text="浓密光环向地面投下千里黑影，遮蔽阳光，",
        en="Dense rings cast vast dark shadows across the winter hemisphere,",
        highlight="千里黑影",
        annotation="环形冰岩遮光降温 · 太阳直射大幅衰减",
        pre_gap_sec=0.22,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c33_ring3",
        act=5,
        zh="碎石百年不绝砸入大气，近地卫星全灭。",
        tts_text="碎石百年不绝砸入大气，近地卫星全灭。",
        en="and meteor showers wipe out every satellite in Earth's orbit.",
        highlight="近地卫星全灭",
        pre_gap_sec=0.22,
        post_hold_sec=0.35,
        sfx=[{"kind": "mountain_crack", "duration": 1.4, "intensity": 0.65, "offsetSec": 0.4}],
    ),

    # ===================== ACT 6: REAL MINIMOONS TWIST & THE ONE PERFECT MOON =====================
    NarrationCue(
        id="c34_real1",
        act=6,
        zh="奇妙的是，地球真的抓到过「第二颗月亮」。",
        tts_text="奇妙的是，地球真的抓到过第二颗月亮。",
        en="Remarkably, Earth really has captured extra moons in real life.",
        highlight="第二颗月亮",
        pre_gap_sec=0.80,
        post_hold_sec=0.26,
        sfx=[
            {"kind": "whoosh", "duration": 0.85, "intensity": 0.58, "offsetSec": -0.15},
            {"kind": "data_ping", "duration": 0.6, "intensity": 0.55, "offsetSec": 0.5},
        ],
    ),
    NarrationCue(
        id="c35_real2",
        act=6,
        zh="如二零二四迷你月，和天问二号追的震荡天星，",
        tts_text="如二零二四迷你月，和天问二号追的震荡天星，",
        en="From minimoon 2024 PT5 to Tianwen-2's target Kamoʻoalewa,",
        highlight="震荡天星",
        annotation="实测小天体 · 2024 PT5 (~11米) & Kamoʻoalewa (~40–100米)",
        pre_gap_sec=0.24,
        post_hold_sec=0.24,
    ),
    NarrationCue(
        id="c36_real3",
        act=6,
        zh="可它们只有几十米宽，几乎算不上月亮。",
        tts_text="可它们只有几十米宽，几乎算不上月亮。",
        en="yet they measure mere tens of meters wide — harmless cosmic pebbles.",
        highlight="几十米宽",
        pre_gap_sec=0.24,
        post_hold_sec=0.35,
    ),
    NarrationCue(
        id="c37_axis",
        act=6,
        zh="真正撑起生命的，正是此刻唯一那颗大月亮。",
        tts_text="真正撑起生命的，正是此刻唯一那颗大月亮。",
        en="What sustains complex life is having just one large, steady Moon.",
        highlight="唯一那颗大月亮",
        annotation="陀螺稳定效应 · 将地球自转轴倾角锚定在 23.4°",
        pre_gap_sec=0.40,
        post_hold_sec=0.28,
        sfx=[{"kind": "shimmer", "duration": 2.6, "intensity": 0.62, "offsetSec": 0.4}],
    ),
    NarrationCue(
        id="c38_outro1",
        act=6,
        zh="不多不少，恰恰稳住二十三点四度四季流转，",
        tts_text="不多不少，恰恰稳住二十三点四度四季流转，",
        en="Never too chaotic, locking our 23.4-degree tilt for gentle seasons,",
        highlight="二十三点四度",
        pre_gap_sec=0.26,
        post_hold_sec=0.24,
    ),
    NarrationCue(
        id="c39_outro2",
        act=6,
        zh="才留下安稳海岸，和抬头可见的满天星河。",
        tts_text="才留下安稳海岸，和抬头可见的满天星河。",
        en="leaving us calm coastlines and a sky still dark enough for stars.",
        highlight="安稳海岸",
        pre_gap_sec=0.26,
        post_hold_sec=0.5,
        sfx=[{"kind": "shimmer", "duration": 3.5, "intensity": 0.72, "offsetSec": 0.25}],
    ),
]


def display_len(text: str) -> float:
    total = 0.0
    for ch in text:
        total += 0.55 if ord(ch) < 128 else 1.0
    return total


def main() -> int:
    for c in CUES:
        w = display_len(c.zh)
        if w > 22.5:
            raise ValueError(f"Subtitle too wide ({w:.1f} > 22.5): {c.id} -> {c.zh}")

    cache_dir = ROOT / "out" / "three_moons_tts_cache"
    out_wav = ROOT / "public" / "three_moons_audio.wav"
    out_ts = ROOT / "src" / "three_moons" / "timeline.ts"

    report = mix_narrated_project(
        cues=CUES,
        acts=ACTS,
        out_wav=out_wav,
        out_ts=out_ts,
        cache_dir=cache_dir,
        voice="zh-CN-YunjianNeural",
        rate="+4%",
        pitch="+0Hz",
        title_card_gap_cue_id="c04_hill1",
        title_card_duration_sec=6.2,
        outro_hold_sec=5.2,
        initial_silence_sec=0.45,
        ts_prefix="TM",
        fps=30,
        width=1920,
        height=1080,
        seed=20261121,
    )
    print(f"DONE: duration={report['durationSec']}s ({report['totalFrames']} frames)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
