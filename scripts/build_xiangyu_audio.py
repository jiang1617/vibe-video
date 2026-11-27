#!/usr/bin/env python3
"""
《假如项羽在垓下成功突围，退回江东》v9.0 零静音开腔广播级配音与混音脚本
- 采用 v9.0 纯净历史推演模式（en=""），释放底部视域，专注画面竹简古文、宋锦古画与兵棋演绎
- 口播与单行大字幕紧凑同步（全片 ~155s、bgmSeams=0、<=16字/句），内置防截断自检
- 输出 public/audio/xiangyu-jiangdong-mix.wav 与 src/xiangyu_jiangdong/timeline.ts
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL_SCRIPTS = ROOT / ".agents" / "skills" / "vibe-knowledge-video" / "scripts"
sys.path.insert(0, str(SKILL_SCRIPTS))

from tts_narrate_mix import NarrationCue, mix_narrated_project  # noqa: E402


ACTS = [
    {"act": 1, "label": "I · 乌江绝路", "subLabel": "202 BC BREAKOUT"},
    {"act": 2, "label": "II · 划江而治", "subLabel": "JIANGDONG SHIELD"},
    {"act": 3, "label": "III · 异姓王乱", "subLabel": "LORDS SHUFFLE"},
    {"act": 4, "label": "IV · 霸王死穴", "subLabel": "LIMITS OF CHU"},
    {"act": 5, "label": "V · 千年悲歌", "subLabel": "ETERNAL SPIRIT"},
]


CUES = [
    # 装置 1：0.12s 直出开腔！战鼓砸落 + 霸王像与 3D 兵符登场
    NarrationCue(
        id="c01",
        act=1,
        zh="如果项羽当年真上了乌江那条船",
        tts_text="如果项羽当年，真上了乌江那条船。",
        highlight="乌江那条船",
        pre_gap_sec=0.0,
        rate="+5%",
        pitch="+1Hz",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.04, "duration": 1.25, "intensity": 0.80}],
    ),
    NarrationCue(
        id="c02",
        act=1,
        zh="他真能杀回中原改写大汉四百年吗",
        tts_text="他真能杀回中原，改写大汉四百年吗？",
        highlight="改写大汉",
        pre_gap_sec=0.18,
        post_hold_sec=0.22,
        rate="+5%",
        sfx=[
            {"kind": "sword_chime", "anchor": "start", "offsetSec": 0.48, "duration": 1.15, "intensity": 0.64},
            {"kind": "boom", "anchor": "end", "offsetSec": 0.10, "duration": 1.35, "intensity": 0.78},
        ],
    ),
    # >>> 此处自动插入 3.2s 后置片名卡《重渡江东》 <<<
    # 装置 3：公元前202年垓下合围 → 八百骑 → 东城二十八骑真地理沙盘
    NarrationCue(
        id="c03",
        act=1,
        zh="前二〇二年，三十万汉军合围垓下",
        tts_text="公元前二〇二年，三十万汉军合围垓下。",
        highlight="合围垓下",
        pre_gap_sec=0.16,
        rate="+6%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.85, "intensity": 0.55, "pan": -0.6, "panEnd": 0.6}],
    ),
    NarrationCue(
        id="c04",
        act=1,
        zh="夜率八百骑溃围，东城只剩二十八骑",
        tts_text="项羽夜率八百骑溃围，杀到东城只剩二十八骑。",
        highlight="二十八骑",
        pre_gap_sec=0.16,
        rate="+6%",
        sfx=[{"kind": "sword_chime", "anchor": "start", "offsetSec": 0.55, "duration": 1.05, "intensity": 0.58}],
    ),
    NarrationCue(
        id="c05",
        act=1,
        zh="他一路杀穿重围，来到乌江亭长船前",
        tts_text="他一路杀穿追兵来到乌江，亭长正撑船等候。",
        highlight="杀穿重围",
        pre_gap_sec=0.16,
        rate="+6%",
        sfx=[{"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.22, "duration": 0.8, "intensity": 0.66}],
    ),
    # 装置 4：汉画像石 + 《史记·项羽本纪》竹简动态展开
    NarrationCue(
        id="c06",
        act=1,
        zh="江东虽小，地方千里，众仍有数十万",
        tts_text="江东虽小，方圆仍有千里，人口足有数十万！",
        highlight="地方千里",
        pre_gap_sec=0.20,
        rate="+5%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.25, "duration": 0.95, "intensity": 0.50}],
    ),
    NarrationCue(
        id="c07",
        act=1,
        zh="只要迈步登船，连刘邦都拿他没办法",
        tts_text="只要他迈步登船，连刘邦一时间也拿他毫无办法。",
        highlight="迈步登船",
        pre_gap_sec=0.16,
        post_hold_sec=0.22,
        rate="+6%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.25, "duration": 0.85, "intensity": 0.68}],
    ),
    # 装置 5：改写第一步——收起傲气登舟东渡，姑苏会稽翻红
    NarrationCue(
        id="c08",
        act=2,
        zh="假如霸王收起傲气，这一步真上了船",
        tts_text="假如霸王收起傲气，这一步真的踏上了船。",
        highlight="真上了船",
        pre_gap_sec=0.24,
        rate="+6%",
        pitch="+1Hz",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.06, "duration": 1.15, "intensity": 0.72}],
    ),
    NarrationCue(
        id="c09",
        act=2,
        zh="灌婴五千铁骑追到江边只能干瞪眼",
        tts_text="灌婴五千铁骑追到江岸，也只能望江干瞪眼。",
        highlight="只能干瞪眼",
        pre_gap_sec=0.16,
        rate="+6%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.85, "intensity": 0.56, "pan": -0.65, "panEnd": 0.65}],
    ),
    # 装置 6：长江实拍 + 汉军步骑陆战 vs 水师空白切分盘
    NarrationCue(
        id="c10",
        act=2,
        zh="当时汉军精于陆战，几乎毫无水师",
        tts_text="因为当时汉军全靠陆战，几乎毫无像样水师。",
        highlight="毫无水师",
        pre_gap_sec=0.18,
        rate="+6%",
        sfx=[{"kind": "tick", "anchor": "start", "offsetSec": 0.18, "duration": 0.45, "intensity": 0.45}],
    ),
    NarrationCue(
        id="c11",
        act=2,
        zh="万里长江立刻变天堑，南北划江而治",
        tts_text="万里长江立刻变成天堑，南北大势被迫划江而治。",
        highlight="划江而治",
        pre_gap_sec=0.16,
        rate="+6%",
        sfx=[{"kind": "sword_chime", "anchor": "start", "offsetSec": 0.35, "duration": 1.05, "intensity": 0.62}],
    ),
    # 装置 7：中原焦土 VS 江东会稽鱼盐农桑完整（天平摆平）
    NarrationCue(
        id="c12",
        act=2,
        zh="再看双方底盘，中原已是焦土千里",
        tts_text="再看双方底盘，中原历经四年血战，早已焦土千里。",
        highlight="焦土千里",
        pre_gap_sec=0.18,
        rate="+6%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.12, "duration": 0.75, "intensity": 0.50}],
    ),
    NarrationCue(
        id="c13",
        act=2,
        zh="反观江东避开战火，鱼盐农桑完整",
        tts_text="反观江东避开主力战火，鱼盐与农桑依然保存完整。",
        highlight="鱼盐农桑",
        pre_gap_sec=0.16,
        rate="+6%",
        sfx=[{"kind": "chime", "anchor": "end", "offsetSec": -0.22, "duration": 0.85, "intensity": 0.50}],
    ),
    # 装置 8：古堡遗迹 + 120 粒吴中火种粒子聚成楚军新阵
    NarrationCue(
        id="c14",
        act=2,
        zh="虽八千子弟折尽，项氏吴中威望仍在",
        tts_text="哪怕八千子弟折尽，项氏在吴中威望依然还在。",
        highlight="威望仍在",
        pre_gap_sec=0.18,
        rate="+6%",
    ),
    NarrationCue(
        id="c15",
        act=2,
        zh="不出一年，霸王就能重聚数万楚军",
        tts_text="不出一年，霸王就能在江南重聚起数万大军！",
        highlight="重聚数万",
        pre_gap_sec=0.16,
        post_hold_sec=0.20,
        rate="+6%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.22, "duration": 0.85, "intensity": 0.72}],
    ),
    # 装置 9：刘邦 VS 韩信古画裂屏对峙
    NarrationCue(
        id="c16",
        act=3,
        zh="项羽只要活着过江，刘邦绝对睡不着",
        tts_text="项羽只要活着过江，全天下最睡不着的就是刘邦。",
        highlight="睡不着",
        pre_gap_sec=0.22,
        rate="+6%",
        sfx=[
            {"kind": "sword_chime", "anchor": "start", "offsetSec": 0.08, "duration": 1.10, "intensity": 0.65},
            {"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.80, "intensity": 0.56},
        ],
    ),
    NarrationCue(
        id="c17",
        act=3,
        zh="但整个大汉最先改命的人是韩信",
        tts_text="可整个大汉最先被改写命运的人，其实是韩信！",
        highlight="是韩信",
        pre_gap_sec=0.16,
        rate="+6%",
        sfx=[{"kind": "boom", "anchor": "end", "offsetSec": -0.22, "duration": 0.95, "intensity": 0.68}],
    ),
    # 装置 10：汉初异姓王多米诺贝塞尔因果树
    NarrationCue(
        id="c18",
        act=3,
        zh="原史线上鸟尽弓藏，异姓王遭连环杀",
        tts_text="原史线上狡兔死走狗烹，异姓诸侯王遭连环清算。",
        highlight="遭连环杀",
        pre_gap_sec=0.18,
        rate="+6%",
        sfx=[{"kind": "tick", "anchor": "start", "offsetSec": 0.14, "duration": 0.45, "intensity": 0.48}],
    ),
    NarrationCue(
        id="c19",
        act=3,
        zh="如今南边蹲着猛虎，刘邦敢随便杀谁",
        tts_text="如今南边蹲着西楚猛虎，刘邦又敢随便动谁？",
        highlight="猛虎",
        pre_gap_sec=0.16,
        rate="+6%",
    ),
    # 装置 11：淮河韩信 + 英布 + 江东项羽南北夹击沙盘
    NarrationCue(
        id="c20",
        act=3,
        zh="淮河韩信与旧部英布，极可能暗通楚",
        tts_text="坐镇淮河的韩信与旧部英布，极可能暗中通楚。",
        highlight="暗通楚",
        pre_gap_sec=0.18,
        rate="+6%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.80, "intensity": 0.54}],
    ),
    NarrationCue(
        id="c21",
        act=3,
        zh="楚汉若遭南北夹击，天下恐再度分裂",
        tts_text="一旦形成南北夹击，大汉刚定下的天下恐怕再度分裂。",
        highlight="南北夹击",
        pre_gap_sec=0.16,
        rate="+6%",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.30, "duration": 1.15, "intensity": 0.72}],
    ),
    # 装置 12：杜牧《题乌江亭》VS 王安石《叠题乌江亭》双竹简交锋
    NarrationCue(
        id="c22",
        act=3,
        zh="千年后杜牧慨叹，卷土重来未可知",
        tts_text="千年后杜牧感叹：江东子弟多才俊，卷土重来未可知。",
        highlight="卷土重来",
        pre_gap_sec=0.18,
        rate="+5%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.22, "duration": 0.95, "intensity": 0.52}],
    ),
    NarrationCue(
        id="c23",
        act=3,
        zh="可王安石冷笑反问，父老还肯跟你吗",
        tts_text="可王安石却冷笑反问：江东父老，还肯与你卷土重来吗？",
        highlight="还肯跟你吗",
        pre_gap_sec=0.16,
        post_hold_sec=0.20,
        rate="+5%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.22, "duration": 0.85, "intensity": 0.70}],
    ),
    # 装置 13：202BC–180BC 双轨平行历史分叉时间轴（核心理性推演）
    NarrationCue(
        id="c24",
        act=4,
        zh="把推演拉长二十年，答案其实很残酷",
        tts_text="把推演拉长二十年，真实答案其实非常残酷。",
        highlight="很残酷",
        pre_gap_sec=0.22,
        rate="+5%",
        pitch="+1Hz",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.08, "duration": 1.15, "intensity": 0.72}],
    ),
    NarrationCue(
        id="c25",
        act=4,
        zh="项羽过江确能续命十年，划出楚汉线",
        tts_text="项羽过江确能续命十年，在长江逼出楚河汉界。",
        highlight="续命十年",
        pre_gap_sec=0.16,
        rate="+6%",
    ),
    NarrationCue(
        id="c26",
        act=4,
        zh="可真要说反攻统一，胜算其实微乎其微",
        tts_text="可要说最终反攻统一天下，胜算其实微乎其微。",
        highlight="微乎其微",
        pre_gap_sec=0.16,
        rate="+6%",
        sfx=[{"kind": "sword_chime", "anchor": "end", "offsetSec": -0.25, "duration": 1.0, "intensity": 0.58}],
    ),
    # 装置 14：双死穴硬伤对比卡 + 80% vs 20% 国力底盘切分盘
    NarrationCue(
        id="c27",
        act=4,
        zh="第一道死穴：汉初江南人口仅约两成",
        tts_text="第一道死穴，汉初江南尚未开发，人口不足两成。",
        highlight="仅约两成",
        pre_gap_sec=0.18,
        rate="+6%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.12, "duration": 0.75, "intensity": 0.52}],
    ),
    NarrationCue(
        id="c28",
        act=4,
        zh="第二道死穴：坑降卒早已耗尽中原民心",
        tts_text="第二道死穴，坑降卒烧咸阳，早耗尽中原民心。",
        highlight="耗尽中原民心",
        pre_gap_sec=0.16,
        rate="+6%",
    ),
    NarrationCue(
        id="c29",
        act=4,
        zh="刘邦握关中粮仓加郡县，国力越滚越大",
        tts_text="刘邦背靠关中粮仓加郡县制度，越打家底越厚。",
        highlight="郡县",
        pre_gap_sec=0.16,
        rate="+6%",
    ),
    NarrationCue(
        id="c30",
        act=4,
        zh="项羽困在贵族分封旧梦，终难敌大一统",
        tts_text="项羽仍困在分封旧梦里，终究敌不过大一统大势。",
        highlight="大一统",
        pre_gap_sec=0.16,
        post_hold_sec=0.22,
        rate="+6%",
        sfx=[{"kind": "chime", "anchor": "end", "offsetSec": -0.22, "duration": 1.0, "intensity": 0.55}],
    ),
    # 装置 15：李清照《夏日绝句》竹简千古升华
    NarrationCue(
        id="c31",
        act=5,
        zh="只是历史没有如果，他还是在江边举剑",
        tts_text="只是历史没有如果，乌江边他终究举剑自刎。",
        highlight="没有如果",
        pre_gap_sec=0.22,
        rate="+4%",
        pitch="-1Hz",
        sfx=[{"kind": "wind", "anchor": "start", "offsetSec": 0.10, "duration": 2.2, "intensity": 0.42}],
    ),
    NarrationCue(
        id="c32",
        act=5,
        zh="反倒成全李清照那句，不肯过江东",
        tts_text="却反倒成全了李清照那句，至今不肯过江东。",
        highlight="不肯过江东",
        pre_gap_sec=0.18,
        rate="+5%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.35, "duration": 1.15, "intensity": 0.55}],
    ),
    NarrationCue(
        id="c33",
        act=5,
        zh="倘若当年登船苟活，不过多一个偏安王",
        tts_text="若当年登船苟活，史书或许只多一位偏安之主。",
        highlight="偏安王",
        pre_gap_sec=0.18,
        rate="+5%",
    ),
    NarrationCue(
        id="c34",
        act=5,
        zh="那份宁折不弯傲骨，让霸王红了两千年",
        tts_text="正是那份宁折不弯的傲骨，让霸王震撼两千年。",
        highlight="宁折不弯",
        pre_gap_sec=0.18,
        rate="+5%",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.30, "duration": 1.15, "intensity": 0.62}],
    ),
    # 装置 16：3D 兵符归位首尾呼应 + 互动灵魂拷问 + 权威出处落版
    NarrationCue(
        id="c35",
        act=5,
        zh="如果站在乌江边的是你，你会登船吗",
        tts_text="如果站在乌江边的人是你，你会登船吗？",
        highlight="你会登船吗",
        pre_gap_sec=0.20,
        rate="+5%",
    ),
    NarrationCue(
        id="c36",
        act=5,
        zh="评论区留下你的选择，我们下期接着聊",
        tts_text="评论区留下你的选择，我们下期接着聊！",
        highlight="你的选择",
        pre_gap_sec=0.20,
        post_hold_sec=0.5,
        rate="+4%",
        sfx=[{"kind": "chime", "anchor": "end", "offsetSec": 0.10, "duration": 1.35, "intensity": 0.52}],
    ),
]


def main() -> None:
    for c in CUES:
        zh_chars = len([ch for ch in c.zh if ("\u4e00" <= ch <= "\u9fff") or ch == "〇"])
        if zh_chars > 16:
            raise ValueError(f"{c.id} 汉字超 16 字 ({zh_chars}): {c.zh}")
        if c.highlight and c.highlight not in c.zh:
            raise ValueError(f"{c.id} highlight '{c.highlight}' 不在 zh '{c.zh}' 中！")

    print(f"字幕硬校验通过：共 {len(CUES)} 句纯净中文大字幕（全部 <= 16 汉字且 highlight 100% 匹配）")

    cache_dir = ROOT / "out" / "xiangyu_tts_cache"
    out_wav = ROOT / "public" / "audio" / "xiangyu-jiangdong-mix.wav"
    out_ts = ROOT / "src" / "xiangyu_jiangdong" / "timeline.ts"

    kwargs = dict(
        cues=CUES,
        acts=ACTS,
        out_wav=out_wav,
        out_ts=out_ts,
        cache_dir=cache_dir,
        voice="zh-CN-YunyangNeural",
        rate="+5%",
        pitch="+0Hz",
        initial_silence_sec=0.12,
        outro_hold_sec=3.6,
        ts_prefix="XY",
        fps=30,
        width=1080,
        height=1920,
        title_card_gap_cue_id="c03",
        title_card_duration_sec=3.2,
        seed=202196,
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
