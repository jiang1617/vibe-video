#!/usr/bin/env python3
"""
build_qing_open_audio.py — 为《假如清朝后期没有闭关锁国，中国会怎么发展？》生成 Edge Neural TTS 配音、
We Never BGM 自动侧链闪避与立体声朝向电影 SFX 混合音轨及零漂移 timeline.ts。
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
        "label": "第一幕 · 1793 历史分叉点",
        "subLabel": "ACT 01 · CANTON SYSTEM & THE 1793 CROSSROADS",
    },
    {
        "act": 2,
        "label": "第二幕 · 提前四十年的工业火种",
        "subLabel": "ACT 02 · EARLY STEAMSHIPS & OPEN PORTS",
    },
    {
        "act": 3,
        "label": "第三幕 · 高水平均衡陷阱",
        "subLabel": "ACT 03 · LABOR TRAP & INSTITUTIONAL LOCKS",
    },
    {
        "act": 4,
        "label": "第四幕 · 器物还是制度的岔路口",
        "subLabel": "ACT 04 · HARDWARE ALONE VS. DEEP REFORM",
    },
    {
        "act": 5,
        "label": "第五幕 · 重绘的东亚与世界航图",
        "subLabel": "ACT 05 · REDRAWING THE PACIFIC CENTURY",
    },
    {
        "act": 6,
        "label": "第六幕 · 锁住的从来不只是海港",
        "subLabel": "ACT 06 · NEVER MERELY A CLOSED HARBOR",
    },
]


CUES: list[NarrationCue] = [
    # ===================== ACT 1: HOOK -> TITLE CARD -> 1820 GDP 32.9% =====================
    NarrationCue(
        id="c01_hook1",
        act=1,
        zh="假如一七五七年的海禁，",
        tts_text="假如一七五七年的海禁，",
        en="What if Qianlong's 1757 single-port edict",
        highlight="一七五七年",
        annotation="1757 乾隆「一口通商」· 仅留广州十三行对接全球",
        pre_gap_sec=0.0,
        post_hold_sec=0.18,
        sfx=[
            {"kind": "bronze_bell", "duration": 2.4, "intensity": 0.66, "offsetSec": 0.04},
            {"kind": "clock_tick", "duration": 1.3, "intensity": 0.44, "offsetSec": 0.45},
        ],
    ),
    NarrationCue(
        id="c02_hook2",
        act=1,
        zh="并未把大清锁死在广州十三行。",
        tts_text="并未把大清锁死在广州十三行。",
        en="had never locked Qing trade inside Canton alone?",
        highlight="广州十三行",
        pre_gap_sec=0.18,
        post_hold_sec=0.28,
        sfx=[{"kind": "seal_slam", "duration": 1.1, "intensity": 0.72, "offsetSec": 0.35}],
    ),
    NarrationCue(
        id="c03_hook3",
        act=1,
        zh="马戛尔尼带来的蒸汽与天文学，",
        tts_text="马戛尔尼带来的蒸汽与天文学，",
        en="If Macartney's 1793 engines and science",
        highlight="蒸汽与天文学",
        pre_gap_sec=0.20,
        post_hold_sec=0.20,
    ),
    NarrationCue(
        id="c04_hook4",
        act=1,
        zh="真能改写中国近两百年的命运吗？",
        tts_text="真能改写中国近两百年的命运吗？",
        en="had been welcomed instead of dismissed?",
        highlight="近两百年",
        annotation="1793 历史推演沙盘 · 假如东方巨轮提前接入世界",
        pre_gap_sec=0.20,
        post_hold_sec=0.58,
        sfx=[
            {"kind": "riser_impact", "duration": 2.1, "intensity": 0.84, "offsetSec": 1.30},
            {"kind": "shimmer", "duration": 4.2, "intensity": 0.56, "anchor": "end", "offsetSec": 1.15},
        ],
    ),
    # >>> 6.2 秒电影片名卡留白（背景缓慢推近马戛尔尼使团觐见乾隆画卷）
    NarrationCue(
        id="c05_gdp1",
        act=1,
        zh="很多人误以为，当时的清朝穷弱不堪；",
        tts_text="很多人误以为，当时的清朝穷弱不堪；",
        en="Many assume late-Qing China started poor and weak;",
        highlight="穷弱不堪",
        annotation="安格斯·麦迪森估算：1820 年清朝 GDP 占全球 32.9%",
        pre_gap_sec=0.35,
        post_hold_sec=0.20,
        sfx=[{"kind": "arrival_chime", "duration": 0.9, "intensity": 0.50, "offsetSec": 0.20}],
    ),
    NarrationCue(
        id="c06_gdp2",
        act=1,
        zh="可一八二零年中国占全球产值近三分之一！",
        tts_text="可一八二零年，中国占全球产值近三分之一！",
        en="yet in 1820, China still produced 32.9% of world GDP!",
        highlight="近三分之一",
        pre_gap_sec=0.18,
        post_hold_sec=0.24,
        sfx=[{"kind": "sub_drop", "duration": 1.4, "intensity": 0.72, "offsetSec": 0.35}],
    ),
    NarrationCue(
        id="c07_gdp3",
        act=1,
        zh="茶丝瓷器换来海量白银，却唯独缺了工业。",
        tts_text="茶丝瓷器换来海量白银，却唯独缺了工业。",
        en="Tea and silk drew oceans of silver, yet zero steam industry.",
        highlight="缺了工业",
        pre_gap_sec=0.20,
        post_hold_sec=0.40,
        sfx=[
            {
                "kind": "whoosh",
                "duration": 0.85,
                "intensity": 0.62,
                "pan": -0.4,
                "panEnd": 0.45,
                "anchor": "end",
                "offsetSec": 0.22,
            }
        ],
    ),

    # ===================== ACT 2: FIVE OPEN PORTS & PREMATURE INDUSTRIALIZATION =====================
    NarrationCue(
        id="c08_open1",
        act=2,
        zh="如果不锁海门，沿海五口会提前四十年开放。",
        tts_text="如果不锁海门，沿海五口会提前四十年开放。",
        en="Without isolation, five coastal ports open 40 years earlier.",
        highlight="提前四十年开放",
        annotation="1793–1830s 假设航图 · 广州 厦门 福州 宁波 上海主动开埠",
        pre_gap_sec=0.58,
        post_hold_sec=0.20,
        sfx=[
            {
                "kind": "monsoon_gush",
                "duration": 2.4,
                "intensity": 0.60,
                "pan": -0.60,
                "panEnd": 0.60,
                "offsetSec": 0.50,
            }
        ],
    ),
    NarrationCue(
        id="c09_open2",
        act=2,
        zh="第一批吃透红利的，是江南与粤闽海商；",
        tts_text="第一批吃透红利的，是江南与粤闽海商；",
        en="Coastal merchants in Canton and Jiangnan seize maritime trade first;",
        highlight="江南与粤闽海商",
        pre_gap_sec=0.20,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c10_open3",
        act=2,
        zh="他们不再只买鸦片，而是整船进口机床、",
        tts_text="他们不再只买鸦片，而是整船进口机床、",
        en="trading tea and silk not for opium, but for lathes,",
        highlight="整船进口机床",
        pre_gap_sec=0.20,
        post_hold_sec=0.20,
        sfx=[{"kind": "arrival_chime", "duration": 0.9, "intensity": 0.50, "offsetSec": 0.25}],
    ),
    NarrationCue(
        id="c11_open4",
        act=2,
        zh="蒸汽锅炉、精钢锻件与近代测绘航海术。",
        tts_text="蒸汽锅炉、精钢锻件与近代测绘航海术。",
        en="high-pressure boilers, rolled steel, and modern navigation.",
        highlight="蒸汽锅炉",
        pre_gap_sec=0.18,
        post_hold_sec=0.25,
        sfx=[
            {
                "kind": "rail_pass",
                "duration": 1.6,
                "intensity": 0.56,
                "pan": -0.7,
                "panEnd": 0.7,
                "offsetSec": 0.30,
            }
        ],
    ),
    NarrationCue(
        id="c12_comp1",
        act=2,
        zh="到了一八四零年，东海迎来的不再是木帆；",
        tts_text="到了一八四零年，东海迎来的不再是木帆；",
        en="By 1840, ironclads meet an Empire no longer trapped in wooden junks;",
        highlight="不再是木帆",
        annotation="同构图对比 · 1841 复仇女神号铁甲碾压 vs 开放船政船坞",
        pre_gap_sec=0.24,
        post_hold_sec=0.20,
        sfx=[{"kind": "sub_drop", "duration": 1.3, "intensity": 0.75, "offsetSec": 0.28}],
    ),
    NarrationCue(
        id="c13_comp2",
        act=2,
        zh="官商合办的船政船坞可能早已点亮炉火。",
        tts_text="官商合办的船政船坞可能早已点亮炉火。",
        en="steamship arsenals could have fired furnaces three decades early.",
        highlight="点亮炉火",
        pre_gap_sec=0.20,
        post_hold_sec=0.22,
        sfx=[{"kind": "bronze_bell", "duration": 1.8, "intensity": 0.58, "offsetSec": 0.28}],
    ),
    NarrationCue(
        id="c14_comp3",
        act=2,
        zh="单边碾压不会发生，大清绝不会惨败割地！",
        tts_text="单边碾压不会发生，大清绝不会惨败割地！",
        en="Making one-sided defeat and unequal treaties far less likely!",
        highlight="绝不会惨败割地",
        pre_gap_sec=0.18,
        post_hold_sec=0.45,
        sfx=[
            {
                "kind": "whip_whoosh",
                "duration": 0.44,
                "intensity": 0.78,
                "pan": 0.75,
                "panEnd": -0.80,
                "anchor": "end",
                "offsetSec": 0.25,
            }
        ],
    ),

    # ===================== ACT 3: COUNTER-INTUITIVE TURN — HIGH-LEVEL EQUILIBRIUM TRAP =====================
    NarrationCue(
        id="c15_trap1",
        act=3,
        zh="可先别急着欢呼，经济史藏着一把冷冷水刀：",
        tts_text="可先别急着欢呼，经济史藏着一把冷冷水刀：",
        en="Yet don't celebrate too soon: economic history warns otherwise:",
        highlight="冷冷水刀",
        pre_gap_sec=0.55,
        post_hold_sec=0.22,
        sfx=[{"kind": "sub_drop", "duration": 1.2, "intensity": 0.72, "offsetSec": 0.20}],
    ),
    NarrationCue(
        id="c16_trap2",
        act=3,
        zh="仅仅打开海港，并不等于自动触发工业革命！",
        tts_text="仅仅打开海港，并不等于自动触发工业革命！",
        en="Opening every port does NOT automatically spark industrial take-off!",
        highlight="不等于自动触发",
        annotation="伊懋可「高水平均衡陷阱」· 廉价人工压垮高成本蒸汽机",
        pre_gap_sec=0.20,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c17_trap3",
        act=3,
        zh="当人力便宜到极致，老板为什么要买蒸汽机？",
        tts_text="当人力便宜到极致，老板为什么要买蒸汽机？",
        en="Why buy costly coal engines when human labor stays ultra-cheap?",
        highlight="人力便宜到极致",
        pre_gap_sec=0.20,
        post_hold_sec=0.26,
        sfx=[{"kind": "tectonic_rumble", "duration": 1.9, "intensity": 0.62, "offsetSec": 0.30}],
    ),
    NarrationCue(
        id="c18_trap4",
        act=3,
        zh="八股科举还在选拔背书官僚，而非工程师；",
        tts_text="八股科举还在选拔背书官僚，而非工程师；",
        en="Imperial exams still rewarded essayists rather than engineers;",
        highlight="八股科举",
        annotation="制度三道铁锁 · 八股科举 × 官督商办 × 无专利国债",
        pre_gap_sec=0.24,
        post_hold_sec=0.20,
        sfx=[{"kind": "seal_slam", "duration": 0.9, "intensity": 0.68, "offsetSec": 0.30}],
    ),
    NarrationCue(
        id="c19_trap5",
        act=3,
        zh="民商一做大，官府就伸手摊派、官督商办；",
        tts_text="民商一做大，官府就伸手摊派、官督商办；",
        en="arbitrary levies clipped every private merchant the moment they grew;",
        highlight="官督商办",
        pre_gap_sec=0.20,
        post_hold_sec=0.20,
        sfx=[{"kind": "seal_slam", "duration": 0.9, "intensity": 0.72, "offsetSec": 0.30}],
    ),
    NarrationCue(
        id="c20_trap6",
        act=3,
        zh="没有产权、专利与现代税制，资本只会买田！",
        tts_text="没有产权、专利与现代税制，资本只会买田！",
        en="with no patent law or bond market, fortunes fled back into farmland.",
        highlight="资本只会买田",
        pre_gap_sec=0.20,
        post_hold_sec=0.42,
        sfx=[
            {"kind": "seal_slam", "duration": 0.95, "intensity": 0.76, "offsetSec": 0.25},
            {"kind": "riser_impact", "duration": 1.9, "intensity": 0.78, "anchor": "end", "offsetSec": 0.35},
        ],
    ),

    # ===================== ACT 4: TWO TRACKS — HARDWARE VS. INSTITUTIONAL REFORM =====================
    NarrationCue(
        id="c21_fork1",
        act=4,
        zh="所以不闭关后，十九世纪将劈成两条分叉路：",
        tts_text="所以不闭关后，十九世纪将劈成两条分叉路：",
        en="So opening the ports splits the 19th century along two stark tracks:",
        highlight="两条分叉路",
        annotation="1820–1890 路径分化 · 停在器物还是倒逼制度转型",
        pre_gap_sec=0.60,
        post_hold_sec=0.22,
        sfx=[{"kind": "arrival_chime", "duration": 1.1, "intensity": 0.56, "offsetSec": 0.15}],
    ),
    NarrationCue(
        id="c22_fork2",
        act=4,
        zh="A轨只买枪炮不改制度，滑向大号奥斯曼；",
        tts_text="A轨只买枪炮不改制度，滑向大号奥斯曼；",
        en="Track A buys guns without reform—resembling a giant Ottoman decline;",
        highlight="大号奥斯曼",
        pre_gap_sec=0.20,
        post_hold_sec=0.24,
        sfx=[{"kind": "sub_drop", "duration": 1.25, "intensity": 0.72, "offsetSec": 0.30}],
    ),
    NarrationCue(
        id="c23_fork3",
        act=4,
        zh="下轨却让自由港商潮，逼出一次彻底的改革。",
        tts_text="下轨却让自由港商潮，逼出一次彻底的改革。",
        en="while Track B lets coastal commerce compel deep institutional overhaul.",
        highlight="逼出一次彻底的改革",
        pre_gap_sec=0.20,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c24_fork4",
        act=4,
        zh="自主关税、实学书院、股份银行与渐进立宪，",
        tts_text="自主关税、实学书院、股份银行与渐进立宪，",
        en="Autonomous tariffs, applied science, joint-stock banks, constitutional rule",
        highlight="股份银行与渐进立宪",
        pre_gap_sec=0.20,
        post_hold_sec=0.22,
        sfx=[{"kind": "arrival_chime", "duration": 1.0, "intensity": 0.54, "offsetSec": 0.30}],
    ),
    NarrationCue(
        id="c25_fork5",
        act=4,
        zh="若比明治维新早三十年启动，结果可想而知！",
        tts_text="若比明治维新早三十年启动，结果可想而知！",
        en="launching thirty years ahead of Japan's 1868 Meiji Restoration!",
        highlight="早三十年",
        pre_gap_sec=0.20,
        post_hold_sec=0.45,
        sfx=[
            {
                "kind": "whoosh",
                "duration": 0.85,
                "intensity": 0.66,
                "pan": -0.45,
                "panEnd": 0.65,
                "anchor": "end",
                "offsetSec": 0.25,
            }
        ],
    ),

    # ===================== ACT 5: REDRAWING EAST ASIA & THE PACIFIC CENTURY =====================
    NarrationCue(
        id="c26_world1",
        act=5,
        zh="沿下轨走完一百年，东亚格局将彻底改写。",
        tts_text="沿下轨走完一百年，东亚格局将彻底改写。",
        en="Along Track B, the map of East Asia and the world is redrawn.",
        highlight="彻底改写",
        annotation="1890s 全球海运模拟 · 东方制造与自主金融极提前崛起",
        pre_gap_sec=0.58,
        post_hold_sec=0.20,
        sfx=[{"kind": "sub_drop", "duration": 1.25, "intensity": 0.72, "offsetSec": 0.15}],
    ),
    NarrationCue(
        id="c27_world2",
        act=5,
        zh="中国能避开赔款十亿两白银的漫长失血，",
        tts_text="中国能避开赔款十亿两白银的漫长失血，",
        en="China avoids a century of bleeding silver to war indemnities,",
        highlight="避开赔款",
        pre_gap_sec=0.20,
        post_hold_sec=0.22,
        sfx=[
            {
                "kind": "rail_pass",
                "duration": 1.6,
                "intensity": 0.58,
                "pan": -0.70,
                "panEnd": 0.70,
                "offsetSec": 0.30,
            }
        ],
    ),
    NarrationCue(
        id="c28_world3",
        act=5,
        zh="上海与广州，早早就会跻身全球金融航运中心；",
        tts_text="上海与广州，早早就会跻身全球金融航运中心；",
        en="as Shanghai and Canton rise early into global banking hubs,",
        highlight="全球金融航运中心",
        pre_gap_sec=0.20,
        post_hold_sec=0.22,
        sfx=[
            {
                "kind": "monsoon_gush",
                "duration": 2.0,
                "intensity": 0.52,
                "pan": 0.55,
                "panEnd": -0.55,
                "offsetSec": 0.30,
            }
        ],
    ),
    NarrationCue(
        id="c29_world4",
        act=5,
        zh="铁路连通腹地，东亚多极工业时代提前百年，",
        tts_text="铁路连通腹地，东亚多极工业时代提前百年，",
        en="railroads knit the interior and a multipolar Pacific emerges early,",
        highlight="多极工业时代",
        pre_gap_sec=0.20,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c30_world5",
        act=5,
        zh="亚洲现代化，本可以不是别人强加给我们的。",
        tts_text="亚洲现代化，本可以不是别人强加给我们的。",
        en="and Asia's modernity arrives by choice rather than gunboats.",
        highlight="不是别人强加",
        pre_gap_sec=0.20,
        post_hold_sec=0.45,
        sfx=[
            {"kind": "arrival_chime", "duration": 1.1, "intensity": 0.54, "offsetSec": 0.35},
            {"kind": "shimmer", "duration": 3.5, "intensity": 0.52, "anchor": "end", "offsetSec": 0.35},
        ],
    ),

    # ===================== ACT 6: PULLBACK-COOL OUTRO =====================
    NarrationCue(
        id="c31_end1",
        act=6,
        zh="回望一七九三年那道没能推开的木门，",
        tts_text="回望一七九三年那道没能推开的木门，",
        en="Looking back at that unopened wooden gate of 1793,",
        highlight="没能推开的木门",
        annotation="真正的闭关，从不在海岸线上，而在自我更新的制度神经里",
        pre_gap_sec=0.62,
        post_hold_sec=0.20,
        sfx=[{"kind": "shimmer", "duration": 3.8, "intensity": 0.54, "offsetSec": 0.12}],
    ),
    NarrationCue(
        id="c32_end2",
        act=6,
        zh="闭关真正锁住的，从来不只是港口与商船。",
        tts_text="闭关真正锁住的，从来不只是港口与商船。",
        en="isolation never sealed off merely harbors or merchant fleets.",
        highlight="不只是港口与商船",
        pre_gap_sec=0.20,
        post_hold_sec=0.22,
    ),
    NarrationCue(
        id="c33_end3",
        act=6,
        zh="它锁住的是一个古老文明，感知世界的神经。",
        tts_text="它锁住的是一个古老文明，感知世界的神经。",
        en="It numbed an ancient civilization's senses toward a changing world.",
        highlight="感知世界的神经",
        pre_gap_sec=0.22,
        post_hold_sec=0.24,
        sfx=[{"kind": "arrival_chime", "duration": 1.1, "intensity": 0.52, "offsetSec": 0.45}],
    ),
    NarrationCue(
        id="c34_outro",
        act=6,
        zh="历史没有假如，但每一次推开窗都还不算晚。",
        tts_text="历史没有假如，但每一次推开窗都还不算晚。",
        en="History grants no rewrites—yet opening the window is never too late.",
        highlight="推开窗",
        pre_gap_sec=0.24,
        post_hold_sec=0.40,
        sfx=[{"kind": "shimmer", "duration": 4.5, "intensity": 0.60, "offsetSec": 0.55}],
    ),
]


def main() -> None:
    mix_narrated_project(
        cues=CUES,
        acts=ACTS,
        out_wav=ROOT / "public" / "qing_open_audio.wav",
        out_ts=ROOT / "src" / "qing_open" / "timeline.ts",
        cache_dir=ROOT / "out" / "qing_open_tts_cache",
        voice="zh-CN-YunjianNeural",
        rate="+4%",
        pitch="+0Hz",
        outro_hold_sec=4.8,
        initial_silence_sec=0.45,
        ts_prefix="QO",
        fps=30,
        width=1920,
        height=1080,
        title_card_gap_cue_id="c05_gdp1",
        title_card_duration_sec=6.2,
        seed=179301,
    )


if __name__ == "__main__":
    main()
