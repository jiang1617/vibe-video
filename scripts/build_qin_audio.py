#!/usr/bin/env python3
"""
build_qin_audio.py — 为《如果秦朝没有二世而亡》生成 Edge Neural TTS 配音、
We Never BGM 自动侧链闪避、先秦编钟/玉玺/竹简等帧级电影音效（SFX）混合音轨与零漂移时间轴。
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
        "label": "第一幕 · 沙丘分岔点",
        "subLabel": "ACT 01 · SHAQiu BIFURCATION (210 BCE)",
    },
    {
        "act": 2,
        "label": "第二幕 · 基建红利兑现",
        "subLabel": "ACT 02 · HIGHWAYS & UNIFIED MARKET",
    },
    {
        "act": 3,
        "label": "第三幕 · 精密简牍机器",
        "subLabel": "ACT 03 · LEGALIST BUREAUCRACY & RELIEF",
    },
    {
        "act": 4,
        "label": "第四幕 · 提前百年的丝路",
        "subLabel": "ACT 04 · GREAT WALL & QIN PEOPLE",
    },
    {
        "act": 5,
        "label": "第五幕 · 自我汉化宿命",
        "subLabel": "ACT 05 · GUO QIN LUN PARADOX",
    },
    {
        "act": 6,
        "label": "第六幕 · 大秦从未离开",
        "subLabel": "ACT 06 · HAN INHERITED QIN",
    },
]


CUES: list[NarrationCue] = [
    # ===================== ACT 1: HOOK -> TITLE CARD -> FUSU & MENG TIAN =====================
    NarrationCue(
        id="c01_hook1",
        act=1,
        zh="公元前210年沙丘之变，如果遗诏未被篡改，",
        tts_text="公元前两百一十年沙丘之变，如果遗诏未被篡改，",
        en="In 210 BCE at Shaqiu, what if the emperor's true will prevailed,",
        highlight="沙丘之变",
        annotation="公元前 210 年 · 秦始皇第五次东巡病逝",
        pre_gap_sec=0.0,
        post_hold_sec=0.18,
        sfx=[{"kind": "bronze_bell", "duration": 3.0, "intensity": 0.72, "offsetSec": 0.05}],
    ),
    NarrationCue(
        id="c02_hook2",
        act=1,
        zh="长子扶苏带着蒙恬三十万北军稳稳即位，",
        tts_text="长子扶苏带着蒙恬三十万北军稳稳即位，",
        en="and Prince Fusu took the throne backed by Meng Tian's 300,000 troops?",
        highlight="扶苏",
        pre_gap_sec=0.22,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c03_hook3",
        act=1,
        zh="没有二世而亡的大秦，会将中国带向何方？",
        tts_text="没有二世而亡的大秦，会将中国带向何方？",
        en="Had Qin survived past its second ruler, where would China go?",
        highlight="没有二世而亡",
        annotation="历史沙盘重演 · 消除赵高矫诏十五年崩盘线",
        pre_gap_sec=0.24,
        post_hold_sec=0.55,
        sfx=[
            {"kind": "seal_slam", "duration": 1.1, "intensity": 0.90, "offsetSec": 1.45},
            {"kind": "shimmer", "duration": 3.8, "intensity": 0.64, "anchor": "end", "offsetSec": 1.25},
        ],
    ),
    # >>> 在 c04 前自动插入 6.2 秒干净玄黑鎏金片名卡音乐留白
    NarrationCue(
        id="c04_fusu1",
        act=1,
        zh="现实里赵高矫诏赐死扶苏与蒙恬，",
        tts_text="现实里赵高矫诏赐死扶苏与蒙恬，",
        en="In real history, Zhao Gao's forged edict forced Fusu and Meng Tian to die,",
        highlight="赐死扶苏",
        annotation="公元前 207 年秦亡 · 仅立国十五载",
        pre_gap_sec=0.35,
        post_hold_sec=0.22,
        sfx=[{"kind": "clock_tick", "duration": 1.4, "intensity": 0.50, "offsetSec": 0.1}],
    ),
    NarrationCue(
        id="c05_fusu2",
        act=1,
        zh="短短十五年的秦帝国随后轰然崩塌。",
        tts_text="短短十五年的秦帝国随后轰然崩塌。",
        en="collapsing the fifteen-year empire into brutal civil war.",
        highlight="十五年",
        pre_gap_sec=0.20,
        post_hold_sec=0.24,
    ),
    NarrationCue(
        id="c06_fusu3",
        act=1,
        zh="可若一文一武平稳接棒，剧本就彻底改写了。",
        tts_text="可若一文一武平稳接棒，剧本就彻底改写了。",
        en="Yet a peaceful handoff between scholar-prince and general rewrites all.",
        highlight="平稳接棒",
        annotation="扶苏宽仁修文 × 蒙恬镇守上郡精锐",
        pre_gap_sec=0.24,
        post_hold_sec=0.35,
        sfx=[{"kind": "seal_slam", "duration": 0.9, "intensity": 0.72, "offsetSec": 0.85}],
    ),

    # ===================== ACT 2: INFRASTRUCTURE DIVIDEND =====================
    NarrationCue(
        id="c07_infra1",
        act=2,
        zh="真实历史最冤的一点，是秦刚交完巨额学费，",
        tts_text="真实历史最冤的一点，是秦刚交完巨额学费，",
        en="Historically, Qin paid the colossal upfront cost of unification,",
        highlight="巨额学费",
        pre_gap_sec=0.75,
        post_hold_sec=0.22,
        sfx=[
            {"kind": "whoosh", "duration": 0.85, "intensity": 0.58, "offsetSec": -0.15},
            {"kind": "data_ping", "duration": 0.6, "intensity": 0.48, "offsetSec": 0.6},
        ],
    ),
    NarrationCue(
        id="c08_infra2",
        act=2,
        zh="还没来得及收割红利，就猝死在黎明前夜。",
        tts_text="还没来得及收割红利，就猝死在黎明前夜。",
        en="only to collapse before ever harvesting the economic dividends.",
        highlight="收割红利",
        pre_gap_sec=0.22,
        post_hold_sec=0.25,
    ),
    NarrationCue(
        id="c09_road",
        act=2,
        zh="如果和平延续四十年，车同轨路网彻底激活：",
        tts_text="如果和平延续四十年，车同轨路网彻底激活：",
        en="Given forty years of peace, standardized roads ignite commerce:",
        highlight="车同轨路网",
        annotation="秦铜车马真迹 × 咸阳辐射驰道与九原秦直道",
        pre_gap_sec=0.26,
        post_hold_sec=0.24,
        sfx=[{"kind": "whoosh", "duration": 1.0, "intensity": 0.55, "offsetSec": 0.8}],
    ),
    NarrationCue(
        id="c10_market1",
        act=2,
        zh="东起齐鲁、南下灵渠、北通九原的秦直道，",
        tts_text="东起齐鲁、南下灵渠、北通九原的秦直道，",
        en="the Straight Road north, Lingqu Canal south, and highways east,",
        highlight="秦直道",
        pre_gap_sec=0.22,
        post_hold_sec=0.20,
    ),
    NarrationCue(
        id="c11_market2",
        act=2,
        zh="配上统一铜诏权、半两钱与小篆书同文，",
        tts_text="配上统一铜诏权、半两钱与小篆书同文，",
        en="paired with bronze weights, Banliang coins, and unified script,",
        highlight="半两钱与小篆",
        annotation="秦廿六年铜诏权 × 秦半两铜钱真迹巡检",
        pre_gap_sec=0.22,
        post_hold_sec=0.24,
        sfx=[{"kind": "data_ping", "duration": 0.6, "intensity": 0.52, "offsetSec": 0.5}],
    ),
    NarrationCue(
        id="c12_market3",
        act=2,
        zh="中原将提前爆发空前繁荣的统一大市场！",
        tts_text="中原将提前爆发空前繁荣的统一大市场！",
        en="would ignite East Asia's first colossal single market ahead of time.",
        highlight="统一大市场",
        pre_gap_sec=0.24,
        post_hold_sec=0.35,
        sfx=[{"kind": "shimmer", "duration": 2.0, "intensity": 0.55, "offsetSec": 0.4}],
    ),

    # ===================== ACT 3: SLIPS PROOF & PRESSURE RELIEF VALVE =====================
    NarrationCue(
        id="c13_slips1",
        act=3,
        zh="别以为秦朝只有蛮力，考古简牍颠覆了认知：",
        tts_text="别以为秦朝只有蛮力，考古简牍颠覆了认知：",
        en="Far from brute force alone, unearthed slips prove Qin's precision:",
        highlight="考古简牍",
        pre_gap_sec=0.75,
        post_hold_sec=0.22,
        sfx=[
            {"kind": "whoosh", "duration": 0.85, "intensity": 0.58, "offsetSec": -0.15},
            {"kind": "clock_tick", "duration": 1.3, "intensity": 0.52, "offsetSec": 0.5},
        ],
    ),
    NarrationCue(
        id="c14_slips2",
        act=3,
        zh="睡虎地秦简细到田律仓粮、工匠定额与时辰；",
        tts_text="睡虎地秦简细到田律仓粮、工匠定额与时辰；",
        en="Shuihudi slips codified granaries, rations, and labor quotas;",
        highlight="睡虎地秦简",
        annotation="湖北云梦睡虎地秦简《秦律十八种》(Wikimedia CC0)",
        pre_gap_sec=0.22,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c15_slips3",
        act=3,
        zh="里耶秦简三万枚档案，连县衙投递几点都记录！",
        tts_text="里耶秦简三万枚档案，连县衙投递几点都记录！",
        en="Liye archives logged exact hours dispatches arrived at county halls.",
        highlight="里耶秦简",
        annotation="湖南龙山里耶秦简「洞庭郡迁陵县」(CC BY 4.0)",
        pre_gap_sec=0.24,
        post_hold_sec=0.28,
        sfx=[{"kind": "data_ping", "duration": 0.55, "intensity": 0.52, "offsetSec": 0.8}],
    ),
    NarrationCue(
        id="c16_valve1",
        act=3,
        zh="这台古代极客官僚机器，其实缺的不是效率，",
        tts_text="这台古代极客官僚机器，其实缺的不是效率，",
        en="This hyper-efficient bureaucratic engine lacked not precision,",
        highlight="极客官僚机器",
        pre_gap_sec=0.30,
        post_hold_sec=0.20,
    ),
    NarrationCue(
        id="c17_valve2",
        act=3,
        zh="而是一个避免锅炉炸裂的「民生减压阀」。",
        tts_text="而是一个避免锅炉炸裂的民生减压阀。",
        en="but a relief valve to keep the social boiler from exploding.",
        highlight="民生减压阀",
        annotation="郡县四级青铜齿轮 × 民力过载警戒调节",
        pre_gap_sec=0.22,
        post_hold_sec=0.26,
        sfx=[{"kind": "riser_impact", "duration": 2.0, "intensity": 0.75, "offsetSec": 1.15}],
    ),
    NarrationCue(
        id="c18_valve3",
        act=3,
        zh="只要扶苏叫停阿房宫与骊山陵、放宽刑律，",
        tts_text="只要扶苏叫停阿房宫与骊山陵、放宽刑律，",
        en="If Fusu halted mega-palaces, cut corvee, and eased harsh penalties,",
        highlight="叫停阿房宫",
        pre_gap_sec=0.24,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c19_valve4",
        act=3,
        zh="本可由汉文帝景帝完成的休养生息就会提前启动。",
        tts_text="本可由汉文帝景帝完成的休养生息就会提前启动。",
        en="prosperity later credited to Han emperors would begin inside Qin.",
        highlight="休养生息提前启动",
        pre_gap_sec=0.22,
        post_hold_sec=0.36,
    ),

    # ===================== ACT 4: NORTHERN FRONTIER, SILK ROAD & "QIN PEOPLE" =====================
    NarrationCue(
        id="c20_north1",
        act=4,
        zh="对外格局同样颠覆：蒙恬三十万铁骑不死，",
        tts_text="对外格局同样颠覆：蒙恬三十万铁骑不死，",
        en="Beyond the frontier, had Meng Tian's northern army held fast,",
        highlight="三十万铁骑",
        pre_gap_sec=0.75,
        post_hold_sec=0.22,
        sfx=[
            {"kind": "whoosh", "duration": 0.85, "intensity": 0.60, "offsetSec": -0.15},
            {"kind": "tectonic_rumble", "duration": 2.2, "intensity": 0.55, "offsetSec": 0.3},
        ],
    ),
    NarrationCue(
        id="c21_north2",
        act=4,
        zh="秦长城死死锁住河套与阴山，",
        tts_text="秦长城死死锁住河套与阴山，",
        en="holding the Ordos loop along the Great Wall,",
        highlight="秦长城",
        annotation="长城实景 × 秦直道军粮三十日直达漠北防线",
        pre_gap_sec=0.22,
        post_hold_sec=0.20,
    ),
    NarrationCue(
        id="c22_north3",
        act=4,
        zh="匈奴冒顿单于很难借中原内战崛起。",
        tts_text="匈奴冒顿单于很难借中原内战崛起。",
        en="the Xiongnu empire could scarcely rise from a Qin civil war.",
        highlight="冒顿单于",
        pre_gap_sec=0.22,
        post_hold_sec=0.26,
    ),
    NarrationCue(
        id="c23_silk",
        act=4,
        zh="连接中亚的陆上丝绸之路，甚至能提前百年打通！",
        tts_text="连接中亚的陆上丝绸之路，甚至能提前百年打通！",
        en="Overland trade routes west could open nearly a century before Zhang Qian!",
        highlight="提前百年打通",
        annotation="推演对比 · 张骞出使西域在公元前 138 年",
        pre_gap_sec=0.28,
        post_hold_sec=0.28,
        sfx=[{"kind": "shimmer", "duration": 2.2, "intensity": 0.58, "offsetSec": 0.5}],
    ),
    NarrationCue(
        id="c24_name1",
        act=4,
        zh="甚至连我们的名字，都会迎来震撼蝴蝶效应：",
        tts_text="甚至连我们的名字，都会迎来震撼蝴蝶效应：",
        en="Even our very identity would undergo a stunning butterfly effect:",
        highlight="蝴蝶效应",
        pre_gap_sec=0.32,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c25_name2",
        act=4,
        zh="若大秦延绵三百年，世上或许没有汉人汉语，",
        tts_text="若大秦延绵三百年，世上或许没有汉人汉语，",
        en="had Qin endured 300 years, perhaps no 'Han' name would exist —",
        highlight="没有汉人汉语",
        pre_gap_sec=0.22,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c26_name3",
        act=4,
        zh="十四亿后代今天互称「秦人」，写着「秦字」。",
        tts_text="十四亿后代今天互称秦人，写着秦字。",
        en="we might call ourselves the Qin people, writing Qin script.",
        highlight="秦人",
        annotation="文化命名惯性 · 王朝强盛即成民族共同体徽号",
        pre_gap_sec=0.22,
        post_hold_sec=0.38,
        sfx=[{"kind": "seal_slam", "duration": 0.95, "intensity": 0.80, "offsetSec": 0.65}],
    ),

    # ===================== ACT 5: HISTORICAL PARADOX — SELF-HANIFICATION =====================
    NarrationCue(
        id="c27_paradox1",
        act=5,
        zh="但最反直觉的史学真相是：就算秦不灭亡，",
        tts_text="但最反直觉的史学真相是：就算秦不灭亡，",
        en="Yet here is history's greatest paradox: even if Qin survived,",
        highlight="反直觉的史学真相",
        pre_gap_sec=0.75,
        post_hold_sec=0.22,
        sfx=[
            {"kind": "whoosh", "duration": 0.85, "intensity": 0.58, "offsetSec": -0.15},
            {"kind": "bronze_bell", "duration": 2.6, "intensity": 0.60, "offsetSec": 0.2},
        ],
    ),
    NarrationCue(
        id="c28_paradox2",
        act=5,
        zh="用不了三四代，它也必将「自我汉化」。",
        tts_text="用不了三四代，它也必将自我汉化。",
        en="within three generations, it would have had to transform into Han.",
        highlight="自我汉化",
        pre_gap_sec=0.22,
        post_hold_sec=0.28,
        sfx=[{"kind": "data_ping", "duration": 0.6, "intensity": 0.52, "offsetSec": 0.6}],
    ),
    NarrationCue(
        id="c29_guoqin",
        act=5,
        zh="贾谊在《过秦论》早点破死结：攻守之势异也。",
        tts_text="贾谊在过秦论早点破死结：攻守之势异也。",
        en="Jia Yi diagnosed the flaw in Faults of Qin: conquest differs from rule.",
        highlight="攻守之势异也",
        annotation="西汉贾谊《过秦论》：「仁义不施而攻守之势异也」",
        pre_gap_sec=0.26,
        post_hold_sec=0.26,
    ),
    NarrationCue(
        id="c30_scale1",
        act=5,
        zh="商鞅军功体制像台战时超跑，极度适合打天下；",
        tts_text="商鞅军功体制像台战时超跑，极度适合打天下；",
        en="Shang Yang's war machine excelled at conquering six kingdoms,",
        highlight="打天下",
        pre_gap_sec=0.26,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c31_scale2",
        act=5,
        zh="一旦全国太平，军功无处立，高压就反噬社会。",
        tts_text="一旦全国太平，军功无处立，高压就反噬社会。",
        en="yet in peacetime without wars of merit, sheer pressure backfires.",
        highlight="高压反噬",
        pre_gap_sec=0.22,
        post_hold_sec=0.24,
    ),
    NarrationCue(
        id="c32_scale3",
        act=5,
        zh="传到秦三世四世，大秦也必会转向儒法合流，",
        tts_text="传到秦三世四世，大秦也必会转向儒法合流，",
        en="By Qin's third or fourth ruler, fiscal reality forces Confucian-Legalist rule —",
        highlight="儒法合流",
        annotation="外儒内法制度天平 · 战时高压向长期治理的必然校准",
        pre_gap_sec=0.24,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c33_scale4",
        act=5,
        zh="换句话说，长寿的大秦，内核就是汉朝。",
        tts_text="换句话说，长寿的大秦，内核就是汉朝。",
        en="in essence, a long-lived Qin becomes another Han dynasty inside.",
        highlight="内核就是汉朝",
        pre_gap_sec=0.24,
        post_hold_sec=0.38,
    ),

    # ===================== ACT 6: FINAL TWIST — HAN INHERITED QIN + CHINA =====================
    NarrationCue(
        id="c34_twist1",
        act=6,
        zh="然而历史最惊艳的真相是：秦其实从未亡。",
        tts_text="然而历史最惊艳的真相是：秦其实从未亡。",
        en="And yet the most astonishing truth is: Qin never truly died.",
        highlight="秦其实从未亡",
        pre_gap_sec=0.80,
        post_hold_sec=0.26,
        sfx=[
            {"kind": "whoosh", "duration": 0.9, "intensity": 0.62, "offsetSec": -0.15},
            {"kind": "riser_impact", "duration": 2.0, "intensity": 0.85, "offsetSec": 0.9},
        ],
    ),
    NarrationCue(
        id="c35_hanqin",
        act=6,
        zh="汉朝建立后「汉承秦制」，全盘继承大秦骨架：",
        tts_text="汉朝建立后汉承秦制，全盘继承大秦骨架：",
        en="Han simply adopted the Qin system wholesale as its backbone:",
        highlight="汉承秦制",
        annotation="《汉书》与出土汉简实证 · 制度一脉相承",
        pre_gap_sec=0.24,
        post_hold_sec=0.26,
        sfx=[{"kind": "seal_slam", "duration": 1.1, "intensity": 0.88, "offsetSec": 0.55}],
    ),
    NarrationCue(
        id="c36_pillars",
        act=6,
        zh="郡县行政、文书官制、书同文与国家统一度量，",
        tts_text="郡县行政、文书官制、书同文与国家统一度量，",
        en="prefectures, civil bureaucracy, unified script, and standards —",
        highlight="郡县行政",
        pre_gap_sec=0.24,
        post_hold_sec=0.24,
        sfx=[{"kind": "clock_tick", "duration": 1.4, "intensity": 0.50, "offsetSec": 0.1}],
    ),
    NarrationCue(
        id="c37_china",
        act=6,
        zh="甚至今日世界叫我们的英文名，也依然源自秦音！",
        tts_text="甚至今日世界叫我们的英文名 China，也依然源自秦音！",
        en="even the global name 'China' still echoes the syllable 'Qin'!",
        highlight="依然源自秦音",
        annotation="丝路音译线索：秦 Qin → Cin / Cina → China",
        pre_gap_sec=0.26,
        post_hold_sec=0.40,
        sfx=[{"kind": "shimmer", "duration": 2.4, "intensity": 0.62, "offsetSec": 0.45}],
    ),
    NarrationCue(
        id="c38_outro1",
        act=6,
        zh="它以二世而亡的短暂生命，",
        tts_text="它以二世而亡的短暂生命，",
        en="In just fifteen fleeting years before its fall,",
        highlight="短暂生命",
        pre_gap_sec=0.45,
        post_hold_sec=0.26,
    ),
    NarrationCue(
        id="c39_outro2",
        act=6,
        zh="为中华文明写下了延绵两千多年的统一基因。",
        tts_text="为中华文明写下了延绵两千多年的统一基因。",
        en="Qin wrote the unified institutional DNA of a 2,000-year civilization.",
        highlight="延绵两千多年",
        pre_gap_sec=0.24,
        post_hold_sec=0.5,
        sfx=[
            {"kind": "bronze_bell", "duration": 3.8, "intensity": 0.68, "offsetSec": 0.25},
            {"kind": "shimmer", "duration": 3.5, "intensity": 0.55, "offsetSec": 0.4},
        ],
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
        if w > 22.0:
            raise ValueError(f"Subtitle too wide ({w:.1f} > 22.0): {c.id} -> {c.zh}")

    cache_dir = ROOT / "out" / "qin_tts_cache"
    out_wav = ROOT / "public" / "qin_audio.wav"
    out_ts = ROOT / "src" / "qin_dynasty" / "timeline.ts"

    report = mix_narrated_project(
        cues=CUES,
        acts=ACTS,
        out_wav=out_wav,
        out_ts=out_ts,
        cache_dir=cache_dir,
        voice="zh-CN-YunjianNeural",
        rate="+4%",
        pitch="+0Hz",
        title_card_gap_cue_id="c04_fusu1",
        title_card_duration_sec=6.2,
        outro_hold_sec=5.2,
        initial_silence_sec=0.45,
        ts_prefix="QN",
        fps=30,
        width=1920,
        height=1080,
        seed=210207,
    )
    print(f"DONE: duration={report['durationSec']}s ({report['totalFrames']} frames)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
