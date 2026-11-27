#!/usr/bin/env python3
"""
《假如刘邦没有遇到韩信》v10.0 零静音开腔广播级配音与混音脚本
- 采用 v9/v10 纯净历史推演模式，释放底部视域给古舆 DEM 地形沙盘、立体青铜示意图与竹简原典
- 37 句紧凑有力口播（目标总长 ~152s 零 BGM 接缝、全部 <= 16 汉字且 highlight 严格匹配）
- 内置 mp3 >= 6KB & 单句 >= 1.15s 防截断护栏，输出 liubang-no-hanxin-mix.wav 与 timeline.ts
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
    {"act": 1, "label": "I · 汉中绝境", "subLabel": "206 BC HANZHONG"},
    {"act": 2, "label": "II · 彭城惊雷", "subLabel": "560K ROUT"},
    {"act": 3, "label": "III · 北线归零", "subLabel": "NORTHERN VOID"},
    {"act": 4, "label": "IV · 鸿沟永固", "subLabel": "FROZEN BORDER"},
    {"act": 5, "label": "V · 国士之问", "subLabel": "THE TRUE SAGE"},
]


CUES = [
    # 装置 1：0.12s 直出开腔！裂开虎符砸落 + 南薰殿刘邦像
    NarrationCue(
        id="c01",
        act=1,
        zh="如果刘邦当年在巴蜀没遇到韩信",
        tts_text="如果刘邦当年在巴蜀，压根没遇到韩信。",
        highlight="没遇到韩信",
        pre_gap_sec=0.0,
        rate="+8%",
        pitch="+1Hz",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.04, "duration": 1.25, "intensity": 0.80}],
    ),
    NarrationCue(
        id="c02",
        act=1,
        zh="这大汉四百年江山还写得出来吗",
        tts_text="大汉四百年的江山，还能写出来吗？",
        highlight="大汉四百年",
        pre_gap_sec=0.16,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[
            {"kind": "sword_chime", "anchor": "start", "offsetSec": 0.42, "duration": 1.05, "intensity": 0.64},
            {"kind": "boom", "anchor": "end", "offsetSec": 0.06, "duration": 1.25, "intensity": 0.78},
        ],
    ),
    # >>> 此处自动插入 3.2s 后置片名卡《无信之汉》 <<<
    # 装置 3：0206 BC 汉中绝境
    NarrationCue(
        id="c03",
        act=1,
        zh="前二〇六年刘邦被迫封在汉中",
        tts_text="前二〇六年，刘邦被迫退封汉中。",
        highlight="封在汉中",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.85, "intensity": 0.56, "pan": -0.6, "panEnd": 0.6}],
    ),
    NarrationCue(
        id="c04",
        act=1,
        zh="烧绝出川栈道又被三秦死死锁住",
        tts_text="烧绝出川栈道，北面又被三秦降将死死锁住。",
        highlight="三秦死死锁住",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.25, "duration": 0.85, "intensity": 0.65}],
    ),
    # 装置 4：元青花梅瓶 + 《史记·淮阴侯列传》竹简
    NarrationCue(
        id="c05",
        act=1,
        zh="正史里萧何月下追回那位国士无双",
        tts_text="正史里，萧何连夜月下追回国士无双。",
        highlight="国士无双",
        pre_gap_sec=0.16,
        rate="+8%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.25, "duration": 0.9, "intensity": 0.52}],
    ),
    NarrationCue(
        id="c06",
        act=1,
        zh="拜将台一席话立刻点醒东出之策",
        tts_text="拜将台一席《汉中对》，瞬间点醒东出之策。",
        highlight="东出之策",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "sword_chime", "anchor": "end", "offsetSec": -0.22, "duration": 0.95, "intensity": 0.66}],
    ),
    # 装置 5：古舆青绿 DEM：无韩信照样拿下关中
    NarrationCue(
        id="c07",
        act=2,
        zh="可先说个反直觉判断关中拿得下",
        tts_text="先说个反直觉判断，就算没韩信，关中也拿得下。",
        highlight="关中拿得下",
        pre_gap_sec=0.18,
        rate="+8%",
        pitch="+1Hz",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.85, "intensity": 0.54, "pan": 0.55, "panEnd": -0.55}],
    ),
    NarrationCue(
        id="c08",
        act=2,
        zh="暗度陈仓主力本就是曹参周勃樊哙",
        tts_text="还定三秦冲阵的主力，本就是曹参、周勃和樊哙。",
        highlight="曹参周勃樊哙",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.14, "duration": 1.05, "intensity": 0.68}],
    ),
    NarrationCue(
        id="c09",
        act=2,
        zh="秦人本厌三秦传檄亦能夺回咸阳",
        tts_text="加之张良筹谋、秦人怨愤，刘邦照样杀回咸阳。",
        highlight="夺回咸阳",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.25, "duration": 0.9, "intensity": 0.52}],
    ),
    # 装置 6：夜战全盘 DEM：彭城 56 万大溃败
    NarrationCue(
        id="c10",
        act=2,
        zh="但只要踏出函谷关局势瞬间剧变",
        tts_text="可只要大军踏出函谷关，局势立刻剧变！",
        highlight="瞬间剧变",
        pre_gap_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.8, "intensity": 0.56}],
    ),
    NarrationCue(
        id="c11",
        act=2,
        zh="前二〇五年刘邦集五十六万军入彭城",
        tts_text="前二〇五年，刘邦带着五十六万联军冲入彭城。",
        highlight="五十六万军",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.22, "duration": 0.85, "intensity": 0.65}],
    ),
    NarrationCue(
        id="c12",
        act=2,
        zh="项羽三万精骑半日杀穿汉军大营",
        tts_text="项羽率三万铁骑半日奔袭，瞬间杀穿汉军大营！",
        highlight="三万精骑",
        pre_gap_sec=0.14,
        post_hold_sec=0.20,
        rate="+8%",
        pitch="+1Hz",
        sfx=[
            {"kind": "war_drum", "anchor": "start", "offsetSec": 0.05, "duration": 1.15, "intensity": 0.78},
            {"kind": "boom", "anchor": "end", "offsetSec": -0.18, "duration": 1.15, "intensity": 0.74},
        ],
    ),
    # 装置 7：六维兵法青铜罗盘
    NarrationCue(
        id="c13",
        act=2,
        zh="这一败立刻照出汉营致命短板",
        tts_text="这一败，立刻照出汉军最致命的短板。",
        highlight="致命短板",
        pre_gap_sec=0.18,
        rate="+8%",
    ),
    NarrationCue(
        id="c14",
        act=2,
        zh="曹参灌婴能带万人正面野战破敌",
        tts_text="曹参灌婴极猛，能带万人正面野战破敌。",
        highlight="正面野战",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "sword_chime", "anchor": "start", "offsetSec": 0.28, "duration": 0.9, "intensity": 0.56}],
    ),
    NarrationCue(
        id="c15",
        act=2,
        zh="却无人能独领十万另开北方战局",
        tts_text="却找不出第二人，能独领十万开辟北方战局！",
        highlight="独领十万",
        pre_gap_sec=0.14,
        post_hold_sec=0.20,
        rate="+8%",
        sfx=[{"kind": "boom", "anchor": "end", "offsetSec": 0.06, "duration": 1.2, "intensity": 0.72}],
    ),
    # 装置 8：北方归零古舆 DEM
    NarrationCue(
        id="c16",
        act=3,
        zh="没有韩信整条北方抄底链直接归零",
        tts_text="没有韩信，北方战略大抄底直接归零！",
        highlight="直接归零",
        pre_gap_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.85, "intensity": 0.58, "pan": -0.6, "panEnd": 0.6}],
    ),
    NarrationCue(
        id="c17",
        act=3,
        zh="没有木罂破魏也没井陉背水破赵",
        tts_text="没有木罂破魏，也没有井陉背水破二十万赵军。",
        highlight="背水破赵",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "sword_chime", "anchor": "start", "offsetSec": 0.35, "duration": 0.95, "intensity": 0.58}],
    ),
    NarrationCue(
        id="c18",
        act=3,
        zh="魏赵燕齐全站在对立面牵制刘邦",
        tts_text="魏赵燕齐北方诸侯，全部站在对立面牵制汉军！",
        highlight="站在对立面",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.22, "duration": 0.8, "intensity": 0.64}],
    ),
    NarrationCue(
        id="c19",
        act=3,
        zh="潍水不会开战龙且二十万兵仍在",
        tts_text="潍水不会决战，龙且手里二十万楚军完好无损！",
        highlight="龙且二十万兵",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.12, "duration": 1.1, "intensity": 0.70}],
    ),
    # 装置 9：青铜雕花砝码天平
    NarrationCue(
        id="c20",
        act=3,
        zh="前线只剩刘邦死守荥阳苦熬数年",
        tts_text="前线只剩刘邦自己，死守荥阳成皋数年。",
        highlight="死守荥阳",
        pre_gap_sec=0.18,
        rate="+8%",
    ),
    NarrationCue(
        id="c21",
        act=3,
        zh="单靠彭越几万游击扯不动大局",
        tts_text="少了河北大军，彭越几万游击扯不动大局。",
        highlight="扯不动大局",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.25, "duration": 0.8, "intensity": 0.62}],
    ),
    NarrationCue(
        id="c22",
        act=3,
        zh="萧何搬空关中粮草也换不来反攻",
        tts_text="就算萧何搬空关中粮仓，也换不来反攻机会！",
        highlight="换不来反攻",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "boom", "anchor": "end", "offsetSec": -0.08, "duration": 1.15, "intensity": 0.70}],
    ),
    # 装置 10：多米诺因果链
    NarrationCue(
        id="c23",
        act=3,
        zh="北方兵权一天不归汉压力全压正面",
        tts_text="北方兵权不归汉，全盘重量就会压垮正面战场。",
        highlight="压力全压正面",
        pre_gap_sec=0.16,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.8, "intensity": 0.54}],
    ),
    NarrationCue(
        id="c24",
        act=3,
        zh="这一局最终只会通向同一个终局",
        tts_text="战局一环扣一环倾倒，最后只通向同一终局。",
        highlight="同一个终局",
        pre_gap_sec=0.14,
        post_hold_sec=0.20,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.18, "duration": 0.85, "intensity": 0.68}],
    ),
    # 装置 11：鸿沟永固 DEM
    NarrationCue(
        id="c25",
        act=4,
        zh="前二〇三年那场鸿沟之约变成真停火",
        tts_text="前二〇三年鸿沟之约，不再是缓兵之计。",
        highlight="鸿沟之约",
        pre_gap_sec=0.18,
        rate="+8%",
        pitch="+1Hz",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.06, "duration": 1.2, "intensity": 0.78}],
    ),
    NarrationCue(
        id="c26",
        act=4,
        zh="割鸿沟以西为汉以东为楚正式定界",
        tts_text="割鸿沟以西为汉、以东为楚，直接变成南北国界！",
        highlight="正式定界",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.32, "duration": 0.85, "intensity": 0.70}],
    ),
    # 装置 12：双轨平行史诗轴
    NarrationCue(
        id="c27",
        act=4,
        zh="纵使项羽日后早逝东方照样割据分立",
        tts_text="哪怕项羽数年后病逝，齐赵楚早成割据藩国。",
        highlight="割据分立",
        pre_gap_sec=0.16,
        rate="+8%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.8, "intensity": 0.54}],
    ),
    NarrationCue(
        id="c28",
        act=4,
        zh="原本的汉朝一统至少推迟半个世纪",
        tts_text="原本四年定鼎的汉朝一统，将至少推迟半个世纪！",
        highlight="推迟半个世纪",
        pre_gap_sec=0.14,
        post_hold_sec=0.20,
        rate="+8%",
        sfx=[{"kind": "boom", "anchor": "end", "offsetSec": 0.05, "duration": 1.2, "intensity": 0.74}],
    ),
    # 装置 13：三杰承重柱神殿
    NarrationCue(
        id="c29",
        act=4,
        zh="大汉四年破局靠三根承重柱并立",
        tts_text="大汉四年破局，靠的是三根承重铁柱并立。",
        highlight="三根承重柱",
        pre_gap_sec=0.18,
        rate="+8%",
    ),
    NarrationCue(
        id="c30",
        act=4,
        zh="萧何张良固然绝顶正面开疆全凭韩信",
        tts_text="萧何守粮、张良奇谋，可开疆破局全凭韩信！",
        highlight="全凭韩信",
        pre_gap_sec=0.14,
        post_hold_sec=0.20,
        rate="+8%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.18, "duration": 0.85, "intensity": 0.72}],
    ),
    # 装置 14：项羽 VS 刘邦古画裂屏对峙
    NarrationCue(
        id="c31",
        act=5,
        zh="可历史最辛辣的反转恰好在这里",
        tts_text="可这段推演最辛辣的反转，恰好就在这儿！",
        highlight="最辛辣的反转",
        pre_gap_sec=0.20,
        rate="+8%",
        pitch="+1Hz",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.12, "duration": 0.85, "intensity": 0.56}],
    ),
    NarrationCue(
        id="c32",
        act=5,
        zh="韩信当年本就在项羽帐下做执戟郎",
        tts_text="韩信原本就在项羽帐下做执戟郎，并非不识。",
        highlight="执戟郎",
        pre_gap_sec=0.14,
        rate="+8%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.24, "duration": 0.9, "intensity": 0.52}],
    ),
    NarrationCue(
        id="c33",
        act=5,
        zh="项羽官印磨平不舍封赏刘邦却敢拜坛",
        tts_text="项羽把官印磨平不舍封赏，刘邦却敢对逃兵设坛拜将！",
        highlight="刘邦却敢拜坛",
        pre_gap_sec=0.14,
        post_hold_sec=0.18,
        rate="+8%",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.18, "duration": 1.15, "intensity": 0.74}],
    ),
    # 装置 15：秦岭雄关 + 洛阳南宫竹简
    NarrationCue(
        id="c34",
        act=5,
        zh="所以世上从不是刘邦恰好撞见韩信",
        tts_text="所以世上，从不是刘邦单靠运气撞见韩信。",
        highlight="撞见韩信",
        pre_gap_sec=0.18,
        rate="+7%",
    ),
    NarrationCue(
        id="c35",
        act=5,
        zh="是庸主埋没良将明主才敢破格授印",
        tts_text="是庸主埋没身旁猛虎，明主才敢破格授印。",
        highlight="破格授印",
        pre_gap_sec=0.14,
        rate="+7%",
        sfx=[{"kind": "sword_chime", "anchor": "start", "offsetSec": 0.30, "duration": 0.95, "intensity": 0.56}],
    ),
    NarrationCue(
        id="c36",
        act=5,
        zh="三杰皆人杰也但成于吾能用之四字",
        tts_text="《史记》早有定论：三者皆人杰也，吾能用之！",
        highlight="吾能用之",
        pre_gap_sec=0.14,
        post_hold_sec=0.22,
        rate="+7%",
        sfx=[{"kind": "boom", "anchor": "end", "offsetSec": 0.05, "duration": 1.25, "intensity": 0.76}],
    ),
    # 装置 16：首尾合壁虎符 + 互动落版
    NarrationCue(
        id="c37",
        act=5,
        zh="如果没那座拜将台历史改在哪一年",
        tts_text="如果真没有汉中拜将台，你猜大一统会推迟到哪一年？",
        highlight="哪一年",
        pre_gap_sec=0.18,
        post_hold_sec=0.32,
        rate="+7%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.25, "duration": 1.15, "intensity": 0.56}],
    ),
]


def main() -> None:
    for c in CUES:
        zh_chars = len([ch for ch in c.zh if ("\u4e00" <= ch <= "\u9fff") or ch == "〇"])
        if zh_chars > 16:
            raise ValueError(f"{c.id} 汉字超 16 字 ({zh_chars}): {c.zh}")
        if c.highlight and c.highlight not in c.zh:
            raise ValueError(f"{c.id} highlight '{c.highlight}' 不在 zh '{c.zh}' 中！")

    # 修复 zh 与 tts_text 差异点（c32 zh 原为“本在项羽账下做执戟郎”，顺便保持全中文 <=16字）
    print(f"字幕硬校验通过：共 {len(CUES)} 句纯净中文大字幕（全部 <= 16 汉字且 highlight 100% 匹配）")

    cache_dir = ROOT / "out" / "liubang_tts_cache"
    out_wav = ROOT / "public" / "audio" / "liubang-no-hanxin-mix.wav"
    out_ts = ROOT / "src" / "liubang_no_hanxin" / "timeline.ts"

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
        ts_prefix="LB",
        fps=30,
        width=1080,
        height=1920,
        title_card_gap_cue_id="c03",
        title_card_duration_sec=3.2,
        seed=206202,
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
