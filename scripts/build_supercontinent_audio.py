#!/usr/bin/env python3
"""
build_supercontinent_audio.py — 为《如果大陆连成一块》生成 Edge Neural TTS 配音、
BGM 自动侧链闪避、帧级电影音效（SFX）混合音轨与零漂移 TypeScript 时间轴。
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
        "label": "第一幕 · 大陆碰撞",
        "subLabel": "ACT 01 · SEVEN BECOME ONE",
    },
    {
        "act": 2,
        "label": "第二幕 · 万米天堑",
        "subLabel": "ACT 02 · MEGA-MOUNTAINS & RAIN SHADOW",
    },
    {
        "act": 3,
        "label": "第三幕 · 五十度炼狱",
        "subLabel": "ACT 03 · 8% HABITABLE ZONE",
    },
    {
        "act": 4,
        "label": "第四幕 · 泛大洋狂飙",
        "subLabel": "ACT 04 · PANTHALASSA & EXTINCTION",
    },
    {
        "act": 5,
        "label": "第五幕 · 文明大洗牌",
        "subLabel": "ACT 05 · RAILS VS COLLAPSED TRADE",
    },
    {
        "act": 6,
        "label": "第六幕 · 终极盘古",
        "subLabel": "ACT 06 · PANGAEA ULTIMA (+250 Ma)",
    },
]


CUES: list[NarrationCue] = [
    # ===================== ACT 1: HOOK -> TITLE CARD -> ANCHOR =====================
    NarrationCue(
        id="c01_hook1",
        act=1,
        zh="假如七大洲一夜撞成一块大陆，",
        tts_text="假如七大洲一夜撞成一块大陆，",
        en="What if all seven continents slammed into one overnight?",
        highlight="撞成一块大陆",
        annotation="假想推演 · 七大板块全速聚合",
        pre_gap_sec=0.0,
        post_hold_sec=0.18,
        sfx=[{"kind": "tectonic_rumble", "duration": 2.6, "intensity": 0.65, "offsetSec": 0.1}],
    ),
    NarrationCue(
        id="c02_hook2",
        act=1,
        zh="你以为终于能坐着高铁环游世界？",
        tts_text="你以为终于能坐着高铁环游世界？",
        en="Think you could finally travel the world by high-speed rail?",
        highlight="环游世界",
        pre_gap_sec=0.22,
        post_hold_sec=0.24,
        sfx=[{"kind": "rail_pass", "duration": 1.3, "intensity": 0.45, "offsetSec": 0.8}],
    ),
    NarrationCue(
        id="c03_hook3",
        act=1,
        zh="现实可能正好相反：地球会变成炼狱。",
        tts_text="现实可能正好相反：地球会变成炼狱。",
        en="In reality, Earth could turn into a scorching wasteland.",
        highlight="变成炼狱",
        annotation="气候灾变警告 · 海洋调节器失效",
        pre_gap_sec=0.25,
        post_hold_sec=0.55,
        sfx=[
            {"kind": "riser_impact", "duration": 2.4, "intensity": 0.92, "offsetSec": 1.55},
        ],
    ),
    # >>> 在 c04 前自动插入 6.2 秒干净片名卡音乐留白（无配音，BGM 自动回升 + 柔和泛音）
    NarrationCue(
        id="c04_pangaea1",
        act=1,
        zh="其实早在两亿五千万年前，地球就这样过。",
        tts_text="其实早在两亿五千万年前，地球就这样过。",
        en="In fact, Earth looked just like this 250 million years ago.",
        highlight="两亿五千万年前",
        annotation="古生代末期 · 二叠纪-三叠纪之交",
        pre_gap_sec=0.35,
        post_hold_sec=0.25,
        sfx=[
            {"kind": "clock_tick", "duration": 1.5, "intensity": 0.55, "offsetSec": 0.1},
        ],
    ),
    NarrationCue(
        id="c05_pangaea2",
        act=1,
        zh="科学家管它叫「盘古大陆」——唯一陆地。",
        tts_text="科学家管它叫盘古大陆，意思是唯一陆地。",
        en="Geologists call it Pangaea — literally 'All Lands'.",
        highlight="盘古大陆",
        pre_gap_sec=0.25,
        post_hold_sec=0.28,
        sfx=[{"kind": "data_ping", "duration": 0.6, "intensity": 0.42, "offsetSec": 0.6}],
    ),
    NarrationCue(
        id="c06_pangaea3",
        act=1,
        zh="今天所有海岸和山脉，都在诉说那次大合并。",
        tts_text="今天所有海岸和山脉，都在诉说那次大合并。",
        en="Today's coastlines and mountain chains still echo that union.",
        highlight="那次大合并",
        annotation="南美东岸与非洲西岸完美咬合",
        pre_gap_sec=0.28,
        post_hold_sec=0.35,
    ),

    # ===================== ACT 2: MEGA-MOUNTAINS & RAIN SHADOW =====================
    NarrationCue(
        id="c07_mtn1",
        act=2,
        zh="大陆硬生生撞在一起，首当其冲就是地壳。",
        tts_text="大陆硬生生撞在一起，首当其冲就是地壳。",
        en="When continents collide head-on, the crust takes the first blow.",
        highlight="首当其冲",
        pre_gap_sec=0.75,
        post_hold_sec=0.22,
        sfx=[
            {"kind": "whoosh", "duration": 0.85, "intensity": 0.58, "offsetSec": -0.15},
            {"kind": "tectonic_rumble", "duration": 2.4, "intensity": 0.65, "offsetSec": 0.25},
        ],
    ),
    NarrationCue(
        id="c08_mtn2",
        act=2,
        zh="缝合处会顶起一万多米高的超级山脉！",
        tts_text="缝合处会顶起一万多米高的超级山脉！",
        en="Collision sutures thrust up mega-mountains over 10,000 meters tall.",
        highlight="一万多米高",
        annotation="中央盘古山脉 · 比珠峰更高一截",
        pre_gap_sec=0.24,
        post_hold_sec=0.28,
        sfx=[{"kind": "mountain_crack", "duration": 1.6, "intensity": 0.80, "offsetSec": 0.5}],
    ),
    NarrationCue(
        id="c09_mtn3",
        act=2,
        zh="哪怕珠穆朗玛峰，在它面前都算矮了一头。",
        tts_text="哪怕珠穆朗玛峰，在它面前都算矮了一头。",
        en="Even Mount Everest would look modest beside these tectonic giants.",
        highlight="矮了一头",
        pre_gap_sec=0.25,
        post_hold_sec=0.30,
    ),
    NarrationCue(
        id="c10_rain1",
        act=2,
        zh="但这道万米高墙，彻底切断了水汽通道。",
        tts_text="但这道万米高墙，彻底切断了水汽通道。",
        en="Yet this ten-kilometer wall chokes off inland moisture.",
        highlight="切断水汽通道",
        annotation="地形抬升 · 强迫迎风坡降下全部雨水",
        pre_gap_sec=0.35,
        post_hold_sec=0.22,
        sfx=[{"kind": "heat_wind", "duration": 2.4, "intensity": 0.45, "offsetSec": 0.4}],
    ),
    NarrationCue(
        id="c11_rain2",
        act=2,
        zh="海风迎风坡暴雨倾盆，翻过山脊一滴不剩。",
        tts_text="海风迎风坡暴雨倾盆，翻过山脊一滴不剩。",
        en="Windward slopes flood in torrents; leeward air arrives bone-dry.",
        highlight="一滴不剩",
        pre_gap_sec=0.24,
        post_hold_sec=0.25,
    ),
    NarrationCue(
        id="c12_rain3",
        act=2,
        zh="物理学家叫它「雨影效应」，内陆变成绝境。",
        tts_text="物理学家叫它雨影效应，内陆变成绝境。",
        en="This extreme rain-shadow starves the continental core.",
        highlight="雨影效应",
        pre_gap_sec=0.25,
        post_hold_sec=0.28,
    ),
    NarrationCue(
        id="c13_desert",
        act=2,
        zh="离开海岸两千公里，大地化作无边红沙荒漠。",
        tts_text="离开海岸两千公里，大地化作无边红沙荒漠。",
        en="Two thousand kilometers inland, everything turns to hyper-arid desert.",
        highlight="无边红沙荒漠",
        annotation="盘古中心荒漠 · 年降水量趋近于零",
        pre_gap_sec=0.25,
        post_hold_sec=0.35,
        sfx=[{"kind": "heat_wind", "duration": 2.2, "intensity": 0.58, "offsetSec": 0.2}],
    ),

    # ===================== ACT 3: 50°C HELL, MONSOON & 8-16% ZONE =====================
    NarrationCue(
        id="c14_heat1",
        act=3,
        zh="更致命的是，内陆彻底失去了海洋空调。",
        tts_text="更致命的是，内陆彻底失去了海洋空调。",
        en="Worse still, the interior loses the ocean's thermal buffer.",
        highlight="失去海洋空调",
        pre_gap_sec=0.75,
        post_hold_sec=0.22,
        sfx=[
            {"kind": "whoosh", "duration": 0.85, "intensity": 0.58, "offsetSec": -0.15},
            {"kind": "heat_wind", "duration": 2.5, "intensity": 0.52, "offsetSec": 0.3},
        ],
    ),
    NarrationCue(
        id="c15_heat2",
        act=3,
        zh="沙石吸热快放热也快，夏季直冲五十摄氏度！",
        tts_text="沙石吸热快放热也快，夏季直冲五十摄氏度！",
        en="Rock and sand bake fast, driving summer heat to 40–50°C.",
        highlight="五十摄氏度",
        annotation="超级大陆内地 · 极端大陆性气候飙升",
        pre_gap_sec=0.22,
        post_hold_sec=0.30,
        sfx=[{"kind": "data_ping", "duration": 0.5, "intensity": 0.50, "offsetSec": 1.1}],
    ),
    NarrationCue(
        id="c16_heat3",
        act=3,
        zh="冬天却冻成冰窖，昼夜与冬夏冰火两重天。",
        tts_text="冬天却冻成冰窖，昼夜与冬夏冰火两重天。",
        en="Winters freeze like a vault, swinging violently between extremes.",
        highlight="冰火两重天",
        pre_gap_sec=0.25,
        post_hold_sec=0.28,
    ),
    NarrationCue(
        id="c17_monsoon",
        act=3,
        zh="巨大温差还引爆「超级季风」，半年旱半年淹。",
        tts_text="巨大温差还引爆超级季风，半年旱半年淹。",
        en="Thermal contrast fuels megamonsoons: half a year drought, half flood.",
        highlight="超级季风",
        annotation="陆海气压剧烈反转 · 季节性灾变循环",
        pre_gap_sec=0.30,
        post_hold_sec=0.30,
        sfx=[{"kind": "hurricane_swell", "duration": 2.3, "intensity": 0.55, "offsetSec": 0.35}],
    ),
    NarrationCue(
        id="c18_bristol1",
        act=3,
        zh="二零二三年，自然地球科学发表震撼模型：",
        tts_text="二零二三年，自然地球科学发表震撼模型：",
        en="A 2023 Nature Geoscience study modeled this exact supercontinent fate.",
        highlight="自然地球科学",
        annotation="Farnsworth et al., Nature Geoscience 2023",
        pre_gap_sec=0.35,
        post_hold_sec=0.22,
        sfx=[{"kind": "clock_tick", "duration": 1.2, "intensity": 0.45, "offsetSec": 0.1}],
    ),
    NarrationCue(
        id="c19_bristol2",
        act=3,
        zh="大陆升温叠加热火山喷发与衰老太阳变亮，",
        tts_text="大陆升温叠加热火山喷发与衰老太阳变亮，",
        en="Continentality, volcanic CO2, and a 2.5% brighter Sun stack together,",
        highlight="火山与太阳变亮",
        pre_gap_sec=0.22,
        post_hold_sec=0.20,
        sfx=[{"kind": "tectonic_rumble", "duration": 2.2, "intensity": 0.62, "offsetSec": 0.3}],
    ),
    NarrationCue(
        id="c20_bristol3",
        act=3,
        zh="超高温加上湿热，直接锁死哺乳动物散热！",
        tts_text="超高温加上湿热，直接锁死哺乳动物散热！",
        en="locking out evaporative cooling for almost all mammals.",
        highlight="锁死散热",
        annotation="湿球极限突破 · 人类与兽类无法靠出汗降温",
        pre_gap_sec=0.22,
        post_hold_sec=0.28,
        sfx=[{"kind": "riser_impact", "duration": 2.1, "intensity": 0.78, "offsetSec": 1.3}],
    ),
    NarrationCue(
        id="c21_bristol4",
        act=3,
        zh="整块大陆，只剩百分之八到十六勉强宜居。",
        tts_text="整块大陆，只剩百分之八到百分之十六勉强宜居。",
        en="Only 8% to 16% of the landmass remains habitable for mammals.",
        highlight="百分之八到十六",
        annotation="布里斯托大学测算 · 哺乳动物面临大灭绝压力",
        pre_gap_sec=0.26,
        post_hold_sec=0.45,
        sfx=[{"kind": "data_ping", "duration": 0.7, "intensity": 0.58, "offsetSec": 0.8}],
    ),

    # ===================== ACT 4: PANTHALASSA HURRICANES & EVOLUTION =====================
    NarrationCue(
        id="c22_ocean1",
        act=4,
        zh="转到地球背面，剩下的是一整片泛大洋。",
        tts_text="转到地球背面，剩下的是一整片泛大洋。",
        en="Turn to Earth's far side: one unbroken ocean called Panthalassa.",
        highlight="一整片泛大洋",
        pre_gap_sec=0.75,
        post_hold_sec=0.22,
        sfx=[
            {"kind": "whoosh", "duration": 0.9, "intensity": 0.62, "offsetSec": -0.15},
            {"kind": "hurricane_swell", "duration": 2.8, "intensity": 0.55, "offsetSec": 0.3},
        ],
    ),
    NarrationCue(
        id="c23_ocean2",
        act=4,
        zh="两万公里无遮挡水面，成了台风狂飙跑道。",
        tts_text="两万公里无遮挡水面，成了台风狂飙跑道。",
        en="Twenty thousand kilometers of open water fuel monstrous storms.",
        highlight="台风狂飙跑道",
        annotation="无岛屿摩擦削弱 · 热带气旋持续汲取海水热量",
        pre_gap_sec=0.24,
        post_hold_sec=0.25,
    ),
    NarrationCue(
        id="c24_ocean3",
        act=4,
        zh="登陆时不再是台风，而是远超五级的超级飓风。",
        tts_text="登陆时不再是台风，而是远超五级的超级飓风。",
        en="They strike coasts as hypercanes far beyond Category 5.",
        highlight="超级飓风",
        pre_gap_sec=0.25,
        post_hold_sec=0.35,
        sfx=[{"kind": "riser_impact", "duration": 2.2, "intensity": 0.82, "offsetSec": 1.35}],
    ),
    NarrationCue(
        id="c25_bio1",
        act=4,
        zh="而生命演化网，也被这波合并彻底洗牌。",
        tts_text="而生命演化网，也被这波合并彻底洗牌。",
        en="Meanwhile, Earth's tree of life undergoes brutal reshuffling.",
        highlight="彻底洗牌",
        pre_gap_sec=0.38,
        post_hold_sec=0.22,
        sfx=[{"kind": "data_ping", "duration": 0.6, "intensity": 0.48, "offsetSec": 0.5}],
    ),
    NarrationCue(
        id="c26_bio2",
        act=4,
        zh="澳洲和马达加斯加消失，孤岛避难所没了。",
        tts_text="澳洲和马达加斯加消失，孤岛避难所没了。",
        en="With Australia and Madagascar gone, island sanctuaries vanish.",
        highlight="孤岛避难所没了",
        annotation="浅海大陆架锐减 · 海洋物种多样性同步萎缩",
        pre_gap_sec=0.24,
        post_hold_sec=0.25,
    ),
    NarrationCue(
        id="c27_bio3",
        act=4,
        zh="袋鼠、狐猴直面狼群狮群，物种走向同质化。",
        tts_text="袋鼠、狐猴直面狼群狮群，物种走向同质化。",
        en="Marsupials and lemurs face apex predators, homogenizing life.",
        highlight="走向同质化",
        pre_gap_sec=0.25,
        post_hold_sec=0.35,
        sfx=[{"kind": "tectonic_rumble", "duration": 2.0, "intensity": 0.45, "offsetSec": 0.2}],
    ),

    # ===================== ACT 5: HUMAN CIVILIZATION: RAIL VS SEA TRADE =====================
    NarrationCue(
        id="c28_human1",
        act=5,
        zh="那人类文明呢？好消息和坏消息同时到来。",
        tts_text="那人类文明呢？好消息和坏消息同时到来。",
        en="What about human civilization? Good news arrives with harsh costs.",
        highlight="好消息和坏消息",
        pre_gap_sec=0.75,
        post_hold_sec=0.24,
        sfx=[{"kind": "whoosh", "duration": 0.85, "intensity": 0.58, "offsetSec": -0.15}],
    ),
    NarrationCue(
        id="c29_rail",
        act=5,
        zh="好消息是，北京坐高铁能一路开到纽约和巴黎。",
        tts_text="好消息是，北京坐高铁能一路开到纽约和巴黎。",
        en="Good news: bullet trains could run from Beijing straight to Paris and New York.",
        highlight="高铁直通纽约巴黎",
        annotation="泛大陆高速铁路网 · 彻底消除跨洋航程",
        pre_gap_sec=0.24,
        post_hold_sec=0.28,
        sfx=[{"kind": "rail_pass", "duration": 1.6, "intensity": 0.78, "offsetSec": 0.85}],
    ),
    NarrationCue(
        id="c30_sea1",
        act=5,
        zh="但代价太沉重：今天全球八成贸易靠海运。",
        tts_text="但代价太沉重：今天全球八成贸易靠海运。",
        en="The hidden price: over 80% of global trade depends on cheap sea lanes.",
        highlight="八成贸易靠海运",
        annotation="UNCTAD 海运统计 · 货轮运费远低于陆运",
        pre_gap_sec=0.28,
        post_hold_sec=0.25,
        sfx=[{"kind": "data_ping", "duration": 0.6, "intensity": 0.52, "offsetSec": 0.7}],
    ),
    NarrationCue(
        id="c31_sea2",
        act=5,
        zh="大陆锁成一块，大半陆地离海动辄几千公里。",
        tts_text="大陆锁成一块，大半陆地离海动辄几千公里。",
        en="Once merged, most cities sit thousands of kilometers from water.",
        highlight="离海几千公里",
        pre_gap_sec=0.24,
        post_hold_sec=0.25,
    ),
    NarrationCue(
        id="c32_sea3",
        act=5,
        zh="海运帝国崩塌，粮食与工业物流成本暴涨！",
        tts_text="海运帝国崩塌，粮食与工业物流成本暴涨！",
        en="Maritime empires collapse, and inland logistics costs skyrocket.",
        highlight="物流成本暴涨",
        pre_gap_sec=0.24,
        post_hold_sec=0.28,
        sfx=[{"kind": "mountain_crack", "duration": 1.2, "intensity": 0.60, "offsetSec": 0.35}],
    ),
    NarrationCue(
        id="c33_border",
        act=5,
        zh="无数国家挤进狭窄沿海宜居带，边界摩擦翻倍。",
        tts_text="无数国家挤进狭窄沿海宜居带，边界摩擦翻倍。",
        en="Nations crowd into narrow green coasts, multiplying border friction.",
        highlight="边界摩擦翻倍",
        annotation="陆地接壤剧增 · 宜居港口成最高战略咽喉",
        pre_gap_sec=0.26,
        post_hold_sec=0.35,
    ),

    # ===================== ACT 6: THE TWIST (+250 Ma) & SERENE OUTRO =====================
    NarrationCue(
        id="c34_twist1",
        act=6,
        zh="最让人脊背发凉的是：这根本不是假设。",
        tts_text="最让人脊背发凉的是：这根本不是假设。",
        en="Here is the chilling twist: this isn't just science fiction.",
        highlight="根本不是假设",
        pre_gap_sec=0.80,
        post_hold_sec=0.28,
        sfx=[
            {"kind": "whoosh", "duration": 0.9, "intensity": 0.62, "offsetSec": -0.15},
            {"kind": "clock_tick", "duration": 1.4, "intensity": 0.60, "offsetSec": 0.3},
        ],
    ),
    NarrationCue(
        id="c35_drift",
        act=6,
        zh="你脚下的大陆，正以指甲生长速度悄悄移动。",
        tts_text="你脚下的大陆，正以指甲生长速度悄悄移动。",
        en="Right now, plates beneath your feet drift as fast as fingernails grow.",
        highlight="指甲生长速度",
        annotation="板块实测速率 · 每年约 2 至 10 厘米",
        pre_gap_sec=0.26,
        post_hold_sec=0.26,
    ),
    NarrationCue(
        id="c36_ultima1",
        act=6,
        zh="大约两亿五千万年后，大西洋将再次闭合，",
        tts_text="大约两亿五千万年后，大西洋将再次闭合，",
        en="Roughly 250 million years ahead, the Atlantic will close again,",
        highlight="两亿五千万年后",
        pre_gap_sec=0.26,
        post_hold_sec=0.22,
        sfx=[{"kind": "tectonic_rumble", "duration": 2.4, "intensity": 0.55, "offsetSec": 0.4}],
    ),
    NarrationCue(
        id="c37_ultima2",
        act=6,
        zh="七大洲重新拥抱，构成「终极盘古大陆」。",
        tts_text="七大洲重新拥抱，构成终极盘古大陆。",
        en="forming the next supercontinent: Pangaea Ultima.",
        highlight="终极盘古大陆",
        annotation="C. R. Scotese 模型 · 周期性聚合与分裂（约 5 亿年一轮回）",
        pre_gap_sec=0.22,
        post_hold_sec=0.45,
        sfx=[{"kind": "shimmer", "duration": 2.6, "intensity": 0.65, "offsetSec": 0.6}],
    ),
    NarrationCue(
        id="c38_outro1",
        act=6,
        zh="原来大海从未真正隔开人类——",
        tts_text="原来大海从未真正隔开人类，",
        en="In the end, the oceans never truly divided us —",
        highlight="从未真正隔开",
        pre_gap_sec=0.55,
        post_hold_sec=0.35,
    ),
    NarrationCue(
        id="c39_outro2",
        act=6,
        zh="正是彼此守望的海洋，把地球温成了家园。",
        tts_text="正是彼此守望的海洋，把地球温成了家园。",
        en="it is the fragmented oceans that keep Earth a living home.",
        highlight="把地球温成了家园",
        annotation="感谢地球此刻恰到好处的分散与温柔",
        pre_gap_sec=0.28,
        post_hold_sec=0.5,
        sfx=[{"kind": "shimmer", "duration": 3.4, "intensity": 0.72, "offsetSec": 0.2}],
    ),
]


def display_len(text: str) -> float:
    """Estimate Chinese-equivalent character width so every subtitle fits 1 line at 52px."""
    total = 0.0
    for ch in text:
        total += 0.55 if ord(ch) < 128 else 1.0
    return total


def main() -> int:
    for c in CUES:
        w = display_len(c.zh)
        if w > 22.0:
            raise ValueError(f"Subtitle too wide ({w:.1f} > 22): {c.id} -> {c.zh}")

    cache_dir = ROOT / "out" / "supercontinent_tts_cache"
    out_wav = ROOT / "public" / "supercontinent_audio.wav"
    out_ts = ROOT / "src" / "supercontinent" / "timeline.ts"

    # Compute exact title-card shimmer SFX after timing starts
    extra_sfx = []
    # Note: mix_narrated_project places extra_sfx after computing cue timestamps only if known;
    # let's tie title card shimmer cleanly right onto c03_hook3 end + 1.0s!
    CUES[2].sfx.append(
        {"kind": "shimmer", "duration": 3.6, "intensity": 0.62, "anchor": "end", "offsetSec": 1.15}
    )

    report = mix_narrated_project(
        cues=CUES,
        acts=ACTS,
        out_wav=out_wav,
        out_ts=out_ts,
        cache_dir=cache_dir,
        voice="zh-CN-YunjianNeural",
        rate="+4%",
        pitch="+0Hz",
        title_card_gap_cue_id="c04_pangaea1",
        title_card_duration_sec=6.2,
        outro_hold_sec=5.0,
        initial_silence_sec=0.45,
        ts_prefix="SC",
        fps=30,
        width=1920,
        height=1080,
        extra_sfx_events=extra_sfx,
        seed=202611,
    )
    print(f"DONE: duration={report['durationSec']}s ({report['totalFrames']} frames)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
