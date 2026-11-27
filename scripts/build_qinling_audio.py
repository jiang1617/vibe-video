#!/usr/bin/env python3
"""
《假如没有南北分界线的秦岭》v8.0 爆款紧凑版配音与音画零漂移混音脚本：
- 严格执行 v8.0 铁律：0.12s 直出开腔（零静音等待）、片名卡后置到 c03 前（仅 3.2s）；
- 全片精炼 30 句大白话黄金脚本（约 135–148 秒），每 6–10 秒驱动一套独立物理/模拟装置；
- Edge Neural TTS 广播级男声（zh-CN-YunyangNeural）+ 逐句抑扬顿挫 + We Never 侧链闪避 + 帧级立体声 SFX；
- 自动输出 public/audio/qinling-vanish-mix.wav 与 src/qinling_vanish/timeline.ts。
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL_SCRIPTS = ROOT / ".agents" / "skills" / "vibe-knowledge-video" / "scripts"
sys.path.insert(0, str(SKILL_SCRIPTS))

from tts_narrate_mix import NarrationCue, mix_narrated_project  # noqa: E402


ACTS = [
    {"act": 1, "label": "I · 消失的秦岭", "subLabel": "1,600 KM DIVIDE"},
    {"act": 2, "label": "II · 寒潮南下冰封", "subLabel": "ARCTIC SURGE"},
    {"act": 3, "label": "III · 榨汁机与汉江", "subLabel": "WATER & DUST"},
    {"act": 4, "label": "IV · 冰期诺亚方舟", "subLabel": "BIO REFUGIUM"},
    {"act": 5, "label": "V · 锦绣南北闭环", "subLabel": "TWO CHINAS"},
]


CUES = [
    # 装置 1（0.12s 立即开口！3D 岩层石砖坠落解构并坍塌）
    NarrationCue(
        id="c01",
        act=1,
        zh="如果中国正中央的秦岭一夜抹平",
        en="What if China's central Qinling vanished",
        tts_text="如果，中国正中央的秦岭，一夜抹平？",
        highlight="一夜抹平",
        pre_gap_sec=0.0,
        rate="+5%",
        pitch="+1Hz",
        sfx=[{"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.06, "duration": 1.1, "intensity": 0.72}],
    ),
    NarrationCue(
        id="c02",
        act=1,
        zh="成都冬天会冻哭，北京水还甜吗",
        en="Would Chengdu freeze and Beijing run dry?",
        tts_text="成都冬天会冻哭吗，北京的水，还甜吗？",
        highlight="冻哭",
        pre_gap_sec=0.22,
        post_hold_sec=0.25,
        rate="+6%",
        pitch="+2Hz",
        sfx=[
            {"kind": "riser", "anchor": "end", "offsetSec": -0.05, "duration": 1.0, "intensity": 0.55},
            {"kind": "boom", "anchor": "end", "offsetSec": 0.12, "duration": 1.4, "intensity": 0.78},
        ],
    ),
    # >>> 此处自动插入 3.2s 后置粒子聚字片名卡《消失的秦岭》 <<<
    # 装置 3（机械滚轮 1600km / 3771m + 3D 山体展开成南北两副面孔 + 太白实拍）
    NarrationCue(
        id="c03",
        act=1,
        zh="秦岭绵延一千六百公里横卧中原",
        en="Qinling stretches 1,600 km across China",
        tts_text="秦岭绵延一千六百公里，横卧中原。",
        highlight="一千六百公里",
        pre_gap_sec=0.18,
        rate="+5%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.15, "duration": 0.85, "intensity": 0.56, "pan": -0.6, "panEnd": 0.6}],
    ),
    NarrationCue(
        id="c04",
        act=1,
        zh="主峰太白山高耸三千七百多米",
        en="Mount Taibai rises over 3,771 meters",
        tts_text="主峰太白山，高耸三千七百多米。",
        highlight="三千七百多米",
        pre_gap_sec=0.20,
        rate="+5%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.15, "duration": 0.9, "intensity": 0.45}],
    ),
    NarrationCue(
        id="c05",
        act=1,
        zh="山北黄土干冷，山南绿水葱郁",
        en="Dry loess north, lush green rivers south",
        tts_text="山北黄土干冷，山南却绿水葱郁。",
        highlight="绿水葱郁",
        pre_gap_sec=0.20,
        rate="+5%",
    ),
    # 装置 4（精炼真地理双线刻尺 + 朱砂印章「保温锁」重砸）
    NarrationCue(
        id="c06",
        act=1,
        zh="一月零度线和八百毫米雨线听它",
        en="Freezing and 800mm rain lines follow it",
        tts_text="一月零度线，和八百毫米雨线，全都听它。",
        highlight="一月零度线",
        pre_gap_sec=0.22,
        rate="+5%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.75, "intensity": 0.52}],
    ),
    NarrationCue(
        id="c07",
        act=1,
        zh="它像一把锁死南北气候的保温锁",
        en="It acts like a giant thermal climate lock",
        tts_text="它就像一把，锁死南北气候的巨型保温锁。",
        highlight="保温锁",
        pre_gap_sec=0.20,
        post_hold_sec=0.25,
        rate="+4%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.35, "duration": 0.8, "intensity": 0.68}],
    ),
    # 装置 5（240 颗冰蓝粒子撞击高墙反弹：“高个子保安”）
    NarrationCue(
        id="c08",
        act=2,
        zh="冬天西伯利亚寒潮通常厚两千米",
        en="Siberian cold surges are roughly 2km deep",
        tts_text="每年冬天，西伯利亚寒潮通常厚两千米。",
        highlight="厚两千米",
        pre_gap_sec=0.28,
        rate="+5%",
        sfx=[
            {"kind": "whoosh", "anchor": "start", "offsetSec": -0.15, "duration": 0.9, "intensity": 0.62, "pan": -0.7, "panEnd": 0.5},
            {"kind": "wind", "anchor": "start", "offsetSec": 0.2, "duration": 2.4, "intensity": 0.48, "pan": -0.6, "panEnd": 0.1},
        ],
    ),
    NarrationCue(
        id="c09",
        act=2,
        zh="碰上三千多米秦岭像撞上高个保安",
        en="Against 3.7km peaks, cold air hits a wall",
        tts_text="碰上三千多米的秦岭，就像撞上高个子保安。",
        highlight="高个保安",
        pre_gap_sec=0.20,
        rate="+5%",
        sfx=[{"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.65, "duration": 0.75, "intensity": 0.62}],
    ),
    # 装置 6（三城温度动态柱图 + 都江堰实拍空间让位）
    NarrationCue(
        id="c10",
        act=2,
        zh="一月均温西安零度而汉中近三度",
        en="January averages 0C north vs 2.8C south",
        tts_text="所以一月均温，西安在零度，汉中却近三度。",
        highlight="近三度",
        pre_gap_sec=0.22,
        rate="+5%",
        sfx=[{"kind": "tick", "anchor": "start", "offsetSec": 0.1, "duration": 0.5, "intensity": 0.48}],
    ),
    NarrationCue(
        id="c11",
        act=2,
        zh="翻过两道山，成都冬天接近六度",
        en="Sheltered Chengdu stays near 5.6 degrees",
        tts_text="再翻过两道山，成都冬天温暖接近六度。",
        highlight="接近六度",
        pre_gap_sec=0.20,
        rate="+5%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.4, "duration": 0.9, "intensity": 0.46}],
    ),
    # 装置 7（高墙压扁归零，240 冰粒暴冲盆地 + 温度滚轮骤降 + 「失守」「霜冻」双红章）
    NarrationCue(
        id="c12",
        act=2,
        zh="一旦抹平高墙，寒潮将长驱直入",
        en="Flatten the wall and arctic air pours in",
        tts_text="可一旦抹平高墙，寒潮就会长驱直入！",
        highlight="长驱直入",
        pre_gap_sec=0.24,
        rate="+7%",
        pitch="+2Hz",
        sfx=[
            {"kind": "boom", "anchor": "start", "offsetSec": 0.15, "duration": 1.35, "intensity": 0.80},
            {"kind": "wind", "anchor": "start", "offsetSec": 0.35, "duration": 2.6, "intensity": 0.58, "pan": -0.7, "panEnd": 0.75},
        ],
    ),
    NarrationCue(
        id="c13",
        act=2,
        zh="成都重庆冬天可能一夜冻进零下",
        en="Chengdu and Chongqing plunge below zero",
        tts_text="成都和重庆的冬天，可能一夜冻进零下。",
        highlight="冻进零下",
        pre_gap_sec=0.18,
        rate="+6%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.25, "duration": 0.7, "intensity": 0.65}],
    ),
    NarrationCue(
        id="c14",
        act=2,
        zh="满山柑橘与茶园都将难逃霜冻",
        en="Citrus groves and tea hills face frost",
        tts_text="满山柑橘和茶园，都将难逃剧烈霜冻。",
        highlight="难逃霜冻",
        pre_gap_sec=0.18,
        rate="+5%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.22, "duration": 0.7, "intensity": 0.64}],
    ),
    # 装置 8（渐进式贝塞尔因果决策分叉树：拆山后的多米诺连锁）
    NarrationCue(
        id="c15",
        act=2,
        zh="没有暖墙护佑，南方冬天彻底改写",
        en="Without shelter, southern winters shift",
        tts_text="没有暖墙护佑，整个南方的冬天被彻底改写。",
        highlight="彻底改写",
        pre_gap_sec=0.22,
        rate="+5%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.12, "duration": 0.75, "intensity": 0.52}],
    ),
    NarrationCue(
        id="c16",
        act=2,
        zh="采暖红线大举南移，能耗翻倍攀升",
        en="Heating zones drop south, energy surges",
        tts_text="采暖红线大举南移，冬季能耗也会翻倍攀升。",
        highlight="能耗翻倍",
        pre_gap_sec=0.18,
        post_hold_sec=0.22,
        rate="+5%",
        sfx=[{"kind": "chime", "anchor": "end", "offsetSec": -0.3, "duration": 0.85, "intensity": 0.45}],
    ),
    # 装置 9（物理水汽爬坡凝雨模拟器：“云朵榨汁机”灌满 374 亿方水箱）
    NarrationCue(
        id="c17",
        act=3,
        zh="夏天饱含水汽的海风撞上秦岭南坡",
        en="Moist summer winds hit the southern slope",
        tts_text="到了夏天，饱含水汽的海风，撞上秦岭南坡。",
        highlight="秦岭南坡",
        pre_gap_sec=0.28,
        rate="+5%",
        sfx=[
            {"kind": "whoosh", "anchor": "start", "offsetSec": -0.15, "duration": 0.85, "intensity": 0.58, "pan": 0.7, "panEnd": -0.4},
            {"kind": "ocean_swell", "anchor": "start", "offsetSec": 0.2, "duration": 2.4, "intensity": 0.45},
        ],
    ),
    NarrationCue(
        id="c18",
        act=3,
        zh="被迫爬升遇冷凝雨，像云朵榨汁机",
        en="Forced uplift squeezes rain like a juicer",
        tts_text="被迫爬升遇冷凝雨，活像一台巨型云朵榨汁机。",
        highlight="云朵榨汁机",
        pre_gap_sec=0.20,
        rate="+5%",
    ),
    # 装置 10（ISS 太空丹江口实拍 + 金属水盘实时切分 95% 汉江水源）
    NarrationCue(
        id="c19",
        act=3,
        zh="雨水汇成汉江，三百多亿方入水库",
        en="Rain feeds 37.4B m3 into Danjiangkou",
        tts_text="丰沛雨水汇成汉江，一年三百七十多亿方流进丹江口。",
        highlight="三百多亿方",
        pre_gap_sec=0.22,
        rate="+5%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.3, "duration": 0.9, "intensity": 0.50}],
    ),
    NarrationCue(
        id="c20",
        act=3,
        zh="这里正是南水北调中线京津水龙头",
        en="It supplies fresh tap water to Beijing",
        tts_text="这里，正是南水北调中线，直供京津的大水龙头。",
        highlight="京津水龙头",
        pre_gap_sec=0.18,
        rate="+5%",
    ),
    # 装置 11（实时水文衰减折线崩盘 + 沙尘微粒南侵 + 「告急」红章）
    NarrationCue(
        id="c21",
        act=3,
        zh="榨汁机一拆，湿云飘散汉江枯瘦",
        en="Remove the slope and Hanjiang runs thin",
        tts_text="榨汁机一拆，湿云直接飘散，汉江迅速萎缩枯瘦。",
        highlight="汉江枯瘦",
        pre_gap_sec=0.22,
        rate="+6%",
        pitch="+1Hz",
        sfx=[{"kind": "boom", "anchor": "start", "offsetSec": 0.15, "duration": 1.15, "intensity": 0.72}],
    ),
    NarrationCue(
        id="c22",
        act=3,
        zh="北方甘泉告急，西北沙尘趁势南侵",
        en="Water reserves drop as dust pushes south",
        tts_text="北方甘泉水位告急，西北沙尘还会趁势南侵。",
        highlight="甘泉告急",
        pre_gap_sec=0.18,
        post_hold_sec=0.22,
        rate="+5%",
        sfx=[
            {"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.6, "duration": 0.75, "intensity": 0.68},
            {"kind": "wind", "anchor": "start", "offsetSec": 0.7, "duration": 2.0, "intensity": 0.45, "pan": -0.6, "panEnd": 0.65},
        ],
    ),
    # 装置 12（垂直海拔四层气候切片 + 野生大熊猫实拍褪色）
    NarrationCue(
        id="c23",
        act=4,
        zh="山没了，大熊猫和金丝猴也无家归",
        en="Pandas and golden monkeys lose their home",
        tts_text="山没了，大熊猫、金丝猴和羚牛也将失去家园。",
        highlight="大熊猫",
        pre_gap_sec=0.28,
        rate="+4%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.8, "intensity": 0.50}],
    ),
    NarrationCue(
        id="c24",
        act=4,
        zh="一山四季的峡谷曾是冰期诺亚方舟",
        en="Its valleys served as an Ice Age Noah's ark",
        tts_text="一山四季的秦岭深谷，曾是冰河期的诺亚方舟。",
        highlight="诺亚方舟",
        pre_gap_sec=0.20,
        rate="+4%",
    ),
    # 装置 13（机械滚轮 1981→2025 + 朱鹮实拍 + 7 颗红点爆发成千点生命星阵）
    NarrationCue(
        id="c25",
        act=4,
        zh="一九八一年洋县只找到七只朱鹮",
        en="Only seven wild ibises survived in 1981",
        tts_text="一九八一年，洋县深谷里只找到仅存的七只朱鹮。",
        highlight="七只朱鹮",
        pre_gap_sec=0.22,
        rate="+4%",
        sfx=[{"kind": "tick", "anchor": "start", "offsetSec": 0.15, "duration": 0.6, "intensity": 0.48}],
    ),
    NarrationCue(
        id="c26",
        act=4,
        zh="靠着深谷庇护，如今重回数千只",
        en="Sheltered valleys restored thousands",
        tts_text="靠着秦岭深谷庇护，如今种群才重回数千只！",
        highlight="重回数千只",
        pre_gap_sec=0.18,
        post_hold_sec=0.25,
        rate="+5%",
        pitch="+1Hz",
        sfx=[{"kind": "chime", "anchor": "end", "offsetSec": -0.35, "duration": 1.15, "intensity": 0.56}],
    ),
    # 装置 14（破晓青黛舞台 + 金属双盘南北风物对比 + 前文四器物线稿回响）
    NarrationCue(
        id="c27",
        act=5,
        zh="北穿棉袄吃麦面，南撑花伞划小船",
        en="Wheat and coats north, rice and boats south",
        tts_text="北边穿棉袄吃麦面，南边撑花伞划小船。",
        highlight="南撑花伞",
        pre_gap_sec=0.28,
        rate="+4%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.15, "duration": 0.8, "intensity": 0.56, "pan": -0.7, "panEnd": 0.7}],
    ),
    NarrationCue(
        id="c28",
        act=5,
        zh="一条秦岭淮河，划出两个绚烂中国",
        en="One mountain line shapes two vibrant worlds",
        tts_text="一条秦岭淮河，划出了两个同样绚烂的中国。",
        highlight="两个绚烂中国",
        pre_gap_sec=0.20,
        rate="+4%",
        sfx=[{"kind": "chime", "anchor": "end", "offsetSec": -0.2, "duration": 1.0, "intensity": 0.52}],
    ),
    # 装置 15（3D 秦岭岩砖重塑归位首尾呼应 + 权威文献与互动收束）
    NarrationCue(
        id="c29",
        act=5,
        zh="千百万年沉默岩石，撑起锦绣山河",
        en="Silent rock upheld our landscape for eons",
        tts_text="千百万年的沉默岩石，撑起了今日锦绣山河。",
        highlight="锦绣山河",
        pre_gap_sec=0.22,
        rate="+3%",
        pitch="-1Hz",
    ),
    NarrationCue(
        id="c30",
        act=5,
        zh="你家在秦岭南边还是北边？评论见",
        en="Are you south or north of Qinling?",
        tts_text="你家是在秦岭南边，还是北边呢？评论区见。",
        highlight="南边还是北边",
        pre_gap_sec=0.22,
        post_hold_sec=0.45,
        rate="+3%",
        sfx=[{"kind": "chime", "anchor": "end", "offsetSec": 0.1, "duration": 1.3, "intensity": 0.50}],
    ),
]


def main() -> None:
    for c in CUES:
        zh_chars = len([ch for ch in c.zh if "\u4e00" <= ch <= "\u9fff"])
        if zh_chars > 15:
            raise ValueError(f"{c.id} 汉字超 15 字 ({zh_chars}): {c.zh}")
        if len(c.en) > 52:
            raise ValueError(f"{c.id} 英文超 52 字符 ({len(c.en)}): {c.en}")

    print(f"字幕校验通过：共 {len(CUES)} 句，全部满足 zh <= 15 汉字 且 en <= 52 字符")

    mix_narrated_project(
        cues=CUES,
        acts=ACTS,
        out_wav=ROOT / "public" / "audio" / "qinling-vanish-mix.wav",
        out_ts=ROOT / "src" / "qinling_vanish" / "timeline.ts",
        cache_dir=ROOT / "out" / "qinling_tts_v8_cache",
        voice="zh-CN-YunyangNeural",
        rate="+5%",
        pitch="+0Hz",
        initial_silence_sec=0.12,
        outro_hold_sec=3.6,
        ts_prefix="QL",
        fps=30,
        width=1080,
        height=1920,
        title_card_gap_cue_id="c03",
        title_card_duration_sec=3.2,
        seed=20261126,
    )


if __name__ == "__main__":
    main()
