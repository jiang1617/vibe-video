#!/usr/bin/env python3
"""
《假如诸葛亮北伐成功》v9.0 零静音开腔广播级配音与混音脚本
- 采用 v9.0 纯净历史推演模式（en=""），释放底部视域，专注画面竹简古文、宋锦古画与兵棋演绎
- 严格遵循 0.12s 直接开腔 + 后置 3.2s 片名卡 + war_drum/sword_chime 帧级音效对齐
- 输出 public/audio/zhuge-expedition-mix.wav 与 src/zhuge_expedition/timeline.ts
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL_SCRIPTS = ROOT / ".agents" / "skills" / "vibe-knowledge-video" / "scripts"
sys.path.insert(0, str(SKILL_SCRIPTS))

from tts_narrate_mix import NarrationCue, mix_narrated_project  # noqa: E402


ACTS = [
    {"act": 1, "label": "I · 绝境赌局", "subLabel": "228 AD GAMBLE"},
    {"act": 2, "label": "II · 响震关中", "subLabel": "GUANZHONG TAKEN"},
    {"act": 3, "label": "III · 棋局重洗", "subLabel": "WEI & WU SHIFT"},
    {"act": 4, "label": "IV · 消弭乱华", "subLabel": "AVERTING CHAOS"},
    {"act": 5, "label": "V · 千古余韵", "subLabel": "ETERNAL ECHO"},
]


CUES = [
    # 装置 1：0.12s 直出开腔！战鼓砸落 + 孔明画像与大汉帅印登场
    NarrationCue(
        id="c01",
        act=1,
        zh="如果诸葛亮真的打下了长安",
        tts_text="如果，诸葛亮当年真的打下了长安！",
        highlight="打下了长安",
        pre_gap_sec=0.0,
        rate="+5%",
        pitch="+1Hz",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.05, "duration": 1.2, "intensity": 0.78}],
    ),
    NarrationCue(
        id="c02",
        act=1,
        zh="中国历史或许会少流三百年的血",
        tts_text="中国历史，或许会少流三百年的血。",
        highlight="三百年的血",
        pre_gap_sec=0.20,
        post_hold_sec=0.25,
        rate="+5%",
        sfx=[
            {"kind": "sword_chime", "anchor": "start", "offsetSec": 0.55, "duration": 1.1, "intensity": 0.62},
            {"kind": "boom", "anchor": "end", "offsetSec": 0.10, "duration": 1.4, "intensity": 0.78},
        ],
    ),
    # >>> 此处自动插入 3.2s 后置片名卡《北伐若成》 <<<
    # 装置 3：《出师表》石刻实拍 + 竹简动态展开原典金句
    NarrationCue(
        id="c03",
        act=1,
        zh="公元二二七年，诸葛亮写下出师表",
        tts_text="公元二二七年，诸葛亮写下千古出师表。",
        highlight="出师表",
        pre_gap_sec=0.18,
        rate="+4%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.85, "intensity": 0.54, "pan": -0.6, "panEnd": 0.6}],
    ),
    NarrationCue(
        id="c04",
        act=1,
        zh="明知不可为，仍要北定中原还旧都",
        tts_text="明明知道胜算渺茫，仍立誓北定中原，还于旧都。",
        highlight="还旧都",
        pre_gap_sec=0.20,
        rate="+4%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.75, "duration": 1.0, "intensity": 0.48}],
    ),
    # 装置 4：动态倾斜天平（94 万 VS 443 万）
    NarrationCue(
        id="c05",
        act=1,
        zh="当时的蜀汉，其实穷得捉襟见肘",
        tts_text="因为当时的蜀汉，其实穷得捉襟见肘。",
        highlight="捉襟见肘",
        pre_gap_sec=0.22,
        rate="+5%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.12, "duration": 0.75, "intensity": 0.50}],
    ),
    NarrationCue(
        id="c06",
        act=1,
        zh="全国人口仅九十四万，不足百万",
        tts_text="全国在籍人口只有九十四万，竟不足一百万。",
        highlight="九十四万",
        pre_gap_sec=0.18,
        rate="+5%",
        sfx=[{"kind": "tick", "anchor": "start", "offsetSec": 0.15, "duration": 0.5, "intensity": 0.48}],
    ),
    NarrationCue(
        id="c07",
        act=1,
        zh="而对手曹魏四百多万，兵力近五倍",
        tts_text="而对手曹魏人口四百多万，兵力接近五倍。",
        highlight="兵力近五倍",
        pre_gap_sec=0.18,
        post_hold_sec=0.24,
        rate="+5%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.25, "duration": 0.85, "intensity": 0.70}],
    ),
    # 装置 5：建兴六年出祁山，三郡翻棋归汉 + 竹简亮《三国志》原典
    NarrationCue(
        id="c08",
        act=2,
        zh="但建兴六年春，奇迹差点就发生了",
        tts_text="但建兴六年春天，奇迹差点就真的发生了！",
        highlight="建兴六年",
        pre_gap_sec=0.26,
        rate="+6%",
        pitch="+1Hz",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.06, "duration": 1.15, "intensity": 0.72}],
    ),
    NarrationCue(
        id="c09",
        act=2,
        zh="赵云箕谷引敌，大军奇袭直扑祁山",
        tts_text="赵云斜谷疑兵吸引曹真，诸葛亮大军突袭祁山。",
        highlight="直扑祁山",
        pre_gap_sec=0.18,
        rate="+6%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.15, "duration": 0.85, "intensity": 0.58, "pan": -0.65, "panEnd": 0.65}],
    ),
    NarrationCue(
        id="c10",
        act=2,
        zh="陇右三郡瞬间倒戈，史称关中响震",
        tts_text="南安天水安定三郡瞬间倒戈，正史记作关中响震！",
        highlight="关中响震",
        pre_gap_sec=0.18,
        rate="+6%",
        sfx=[{"kind": "sword_chime", "anchor": "start", "offsetSec": 0.45, "duration": 1.1, "intensity": 0.65}],
    ),
    # 装置 6：街亭兵棋改写（当道扎营锁喉 vs 马谡败笔）
    NarrationCue(
        id="c11",
        act=2,
        zh="假如当年街亭没有犯舍水上山大错",
        tts_text="假如当年守街亭，没有犯下舍水上山的大错。",
        highlight="舍水上山",
        pre_gap_sec=0.22,
        rate="+5%",
        sfx=[{"kind": "tick", "anchor": "start", "offsetSec": 0.1, "duration": 0.45, "intensity": 0.45}],
    ),
    NarrationCue(
        id="c12",
        act=2,
        zh="稳稳当道扎营，张郃骑兵寸步难行",
        tts_text="只要稳稳当道扎营，张郃西援骑兵便寸步难行。",
        highlight="寸步难行",
        pre_gap_sec=0.18,
        rate="+5%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.25, "duration": 0.8, "intensity": 0.70}],
    ),
    # 装置 7：东下长安、锁死潼关 + 秦蜀雄关实拍（秦岭从锁链变成护盾）
    NarrationCue(
        id="c13",
        act=2,
        zh="蜀汉不仅坐稳陇右，更能东下克长安",
        tts_text="蜀汉不仅站稳陇右，更能顺势东下，克复长安。",
        highlight="克长安",
        pre_gap_sec=0.22,
        rate="+6%",
        pitch="+1Hz",
        sfx=[
            {"kind": "war_drum", "anchor": "start", "offsetSec": 0.6, "duration": 1.1, "intensity": 0.76},
            {"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.8, "intensity": 0.55},
        ],
    ),
    NarrationCue(
        id="c14",
        act=2,
        zh="封死潼关，秦岭立刻成大汉后方铁盾",
        tts_text="一旦封死潼关，秦岭就从枷锁变成护汉铁盾。",
        highlight="后方铁盾",
        pre_gap_sec=0.18,
        rate="+5%",
    ),
    # 装置 8：后勤逆转天平（蜀道十石耗八 VS 关中沃野屯田与凉州战马）
    NarrationCue(
        id="c15",
        act=2,
        zh="从此告别蜀道运粮十石消耗八石",
        tts_text="彻底告别蜀道运粮，走一趟十石消耗八石的噩梦。",
        highlight="十石消耗八石",
        pre_gap_sec=0.20,
        rate="+5%",
        sfx=[{"kind": "tick", "anchor": "start", "offsetSec": 0.2, "duration": 0.5, "intensity": 0.45}],
    ),
    NarrationCue(
        id="c16",
        act=2,
        zh="关中沃野就地屯田，更有陇右铁骑",
        tts_text="坐拥关中千里沃野就地屯田，还握住陇右战马命脉！",
        highlight="关中沃野",
        pre_gap_sec=0.18,
        post_hold_sec=0.24,
        rate="+5%",
        sfx=[{"kind": "chime", "anchor": "end", "offsetSec": -0.25, "duration": 0.9, "intensity": 0.52}],
    ),
    # 装置 9：《诸葛亮像》VS《司马懿像》裂屏对决
    NarrationCue(
        id="c17",
        act=3,
        zh="反观曹魏，司马懿彻底丧失守城筹码",
        tts_text="反观曹魏一侧，司马懿将彻底丧失死守消耗的筹码。",
        highlight="守城筹码",
        pre_gap_sec=0.26,
        rate="+5%",
        sfx=[
            {"kind": "sword_chime", "anchor": "start", "offsetSec": 0.08, "duration": 1.15, "intensity": 0.65},
            {"kind": "whoosh", "anchor": "start", "offsetSec": -0.15, "duration": 0.8, "intensity": 0.56},
        ],
    ),
    NarrationCue(
        id="c18",
        act=3,
        zh="丢掉长安大罪之下，绝难再苟待篡权",
        tts_text="背着丢掉长安的惊天大罪，他绝无机会安稳熬到篡权。",
        highlight="丢掉长安",
        pre_gap_sec=0.18,
        rate="+5%",
        sfx=[{"kind": "heavy_impact", "anchor": "end", "offsetSec": -0.28, "duration": 0.85, "intensity": 0.72}],
    ),
    # 装置 10：曹魏政治内爆贝塞尔因果树
    NarrationCue(
        id="c19",
        act=3,
        zh="洛阳门户洞开，魏明帝被迫连番换帅",
        tts_text="洛阳西门洞开，魏明帝曹叡与朝堂必陷猜忌震荡。",
        highlight="连番换帅",
        pre_gap_sec=0.22,
        rate="+5%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.12, "duration": 0.75, "intensity": 0.50}],
    ),
    NarrationCue(
        id="c20",
        act=3,
        zh="司马氏要么被清算，要么提前鱼死网破",
        tts_text="司马氏要么遭宗室清算，要么仓促兵变鱼死网破。",
        highlight="鱼死网破",
        pre_gap_sec=0.18,
        rate="+5%",
    ),
    # 装置 11：明代木刻版画 + 三国版图金属圆盘重划（强汉制衡东吴）
    NarrationCue(
        id="c21",
        act=3,
        zh="汉军跨有益州关陇，国力瞬间翻倍",
        tts_text="汉军跨有巴蜀与关陇，战争潜力瞬间翻倍暴涨！",
        highlight="瞬间翻倍",
        pre_gap_sec=0.22,
        rate="+6%",
        sfx=[{"kind": "boom", "anchor": "start", "offsetSec": 0.35, "duration": 1.2, "intensity": 0.74}],
    ),
    NarrationCue(
        id="c22",
        act=3,
        zh="东吴想背刺也已力不从心，大势难逆",
        tts_text="即便东吴孙权心怀忌惮，面对顺江而下的强汉也难翻天。",
        highlight="力不从心",
        pre_gap_sec=0.18,
        rate="+5%",
    ),
    # 装置 12：季汉贤相梯队接力 + 《隆中对》竹简呼应
    NarrationCue(
        id="c23",
        act=3,
        zh="更可怕的是，诸葛亮身后早有整套班底",
        tts_text="更难得的是，诸葛亮还亲手搭好了蒋琬费祎姜维接力梯队。",
        highlight="整套班底",
        pre_gap_sec=0.20,
        rate="+5%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.25, "duration": 0.9, "intensity": 0.48}],
    ),
    NarrationCue(
        id="c24",
        act=3,
        zh="不再苦于积贫，三国将提前迈向一统",
        tts_text="关中民心所向箪食壶浆，三国乱世将提前收束一统。",
        highlight="迈向一统",
        pre_gap_sec=0.18,
        post_hold_sec=0.24,
        rate="+5%",
    ),
    # 装置 13：228–316 双轨平行历史分叉时间轴（核心升华！）
    NarrationCue(
        id="c25",
        act=4,
        zh="而最改写中国国运的，远不止魏蜀吴",
        tts_text="而真正改写华夏命运的，远不止魏蜀吴这三家。",
        highlight="中国国运",
        pre_gap_sec=0.26,
        rate="+4%",
        pitch="+1Hz",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.1, "duration": 1.25, "intensity": 0.74}],
    ),
    NarrationCue(
        id="c26",
        act=4,
        zh="原历史线上，西晋篡魏后迅速腐化",
        tts_text="原历史线上，司马氏篡魏立晋后门阀迅速腐化。",
        highlight="迅速腐化",
        pre_gap_sec=0.20,
        rate="+5%",
    ),
    NarrationCue(
        id="c27",
        act=4,
        zh="八王之乱耗干中原，引爆五胡乱华",
        tts_text="十六年八王之乱打空家底，紧接着引爆百年五胡乱华。",
        highlight="五胡乱华",
        pre_gap_sec=0.18,
        rate="+6%",
        sfx=[{"kind": "heavy_impact", "anchor": "start", "offsetSec": 0.65, "duration": 0.9, "intensity": 0.72}],
    ),
    NarrationCue(
        id="c28",
        act=4,
        zh="可若强汉驻守长安，北方绝不至于崩",
        tts_text="可若由严明守法的汉家王师镇守长安，中原脊梁绝不会断。",
        highlight="绝不至于崩",
        pre_gap_sec=0.20,
        rate="+5%",
        sfx=[{"kind": "sword_chime", "anchor": "start", "offsetSec": 0.5, "duration": 1.15, "intensity": 0.64}],
    ),
    # 装置 14：胡汉治理对照星阵粒子演戏
    NarrationCue(
        id="c29",
        act=4,
        zh="参考他南征攻心之道，关陇胡汉共居",
        tts_text="参照他南征攻心为上之策，西北氐羌必遭严密军屯融合。",
        highlight="胡汉共居",
        pre_gap_sec=0.22,
        rate="+4%",
        sfx=[{"kind": "whoosh", "anchor": "start", "offsetSec": -0.14, "duration": 0.85, "intensity": 0.54}],
    ),
    NarrationCue(
        id="c30",
        act=4,
        zh="没有八王自残，衣冠南渡悲剧或许清零",
        tts_text="没有八王自相残杀，永嘉衣冠南渡的惨剧或许根本不会上演！",
        highlight="衣冠南渡",
        pre_gap_sec=0.18,
        post_hold_sec=0.28,
        rate="+5%",
        pitch="+1Hz",
        sfx=[{"kind": "chime", "anchor": "end", "offsetSec": -0.25, "duration": 1.15, "intensity": 0.56}],
    ),
    # 装置 15：武侯祠红墙竹影实拍 + 「鞠躬尽瘁，死而后已」竹简千古升华
    NarrationCue(
        id="c31",
        act=5,
        zh="只可惜历史没有如果，街亭终成遗憾",
        tts_text="只可惜历史从不给如果，五丈原的星辰终究提前陨落。",
        highlight="没有如果",
        pre_gap_sec=0.26,
        rate="+3%",
        pitch="-1Hz",
        sfx=[{"kind": "wind", "anchor": "start", "offsetSec": 0.1, "duration": 2.4, "intensity": 0.42}],
    ),
    NarrationCue(
        id="c32",
        act=5,
        zh="明知以弱敌强难于登天，仍六出祁山",
        tts_text="明知以一州抗九州难于登天，他仍六次北伐寸步不退。",
        highlight="六出祁山",
        pre_gap_sec=0.20,
        rate="+4%",
    ),
    NarrationCue(
        id="c33",
        act=5,
        zh="一句鞠躬尽瘁，竟成了千年风骨标尺",
        tts_text="一句鞠躬尽瘁死而后已，写成了中国人最硬的脊梁标尺。",
        highlight="鞠躬尽瘁",
        pre_gap_sec=0.20,
        rate="+4%",
        sfx=[{"kind": "chime", "anchor": "start", "offsetSec": 0.45, "duration": 1.2, "intensity": 0.55}],
    ),
    # 装置 16：大汉帅印归位长安城头闭环 + 互动提问与文献
    NarrationCue(
        id="c34",
        act=5,
        zh="若他当年真破了长安，天下早已改姓",
        tts_text="若当年他真能跨出潼关，华夏早提前迎来一个大汉盛世。",
        highlight="早已改姓",
        pre_gap_sec=0.22,
        rate="+4%",
    ),
    NarrationCue(
        id="c35",
        act=5,
        zh="你觉得北伐没成最痛的一步是街亭吗",
        tts_text="你觉得孔明北伐最意难平的一步，是错用街亭吗？",
        highlight="街亭",
        pre_gap_sec=0.22,
        rate="+4%",
        sfx=[{"kind": "war_drum", "anchor": "start", "offsetSec": 0.1, "duration": 1.0, "intensity": 0.58}],
    ),
    NarrationCue(
        id="c36",
        act=5,
        zh="评论区聊聊你的推演，我们下期见",
        tts_text="评论区写出你的平行推演，我们下期见。",
        highlight="下期见",
        pre_gap_sec=0.22,
        post_hold_sec=0.5,
        rate="+3%",
        sfx=[{"kind": "chime", "anchor": "end", "offsetSec": 0.1, "duration": 1.35, "intensity": 0.52}],
    ),
]


def main() -> None:
    for c in CUES:
        zh_chars = len([ch for ch in c.zh if "\u4e00" <= ch <= "\u9fff"])
        if zh_chars > 16:
            raise ValueError(f"{c.id} 汉字超 16 字 ({zh_chars}): {c.zh}")

    print(f"字幕校验通过：共 {len(CUES)} 句纯净中文大字幕（全部 <= 16 汉字）")

    mix_narrated_project(
        cues=CUES,
        acts=ACTS,
        out_wav=ROOT / "public" / "audio" / "zhuge-expedition-mix.wav",
        out_ts=ROOT / "src" / "zhuge_expedition" / "timeline.ts",
        cache_dir=ROOT / "out" / "zhuge_tts_cache",
        voice="zh-CN-YunyangNeural",
        rate="+4%",
        pitch="+0Hz",
        initial_silence_sec=0.12,
        outro_hold_sec=3.6,
        ts_prefix="ZG",
        fps=30,
        width=1080,
        height=1920,
        title_card_gap_cue_id="c03",
        title_card_duration_sec=3.2,
        seed=228263,
    )


if __name__ == "__main__":
    main()
