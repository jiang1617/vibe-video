# 《破妄》国漫专属配音 · Colab T4 一键微调训练手册（GPT-SoVITS）

## 一、为什么不能直接在刚才的 `IndexTTS2_Colab_Server.ipynb` 里训练？

1. `IndexTTS2_Colab_Server.ipynb` 加载的是 **IndexTTS-2.5 零样本推理服务**（本身只占满 T4 显存做推理，不提供微调训练入口）。
2. 如果要满足“真正喂给模型 1~5 分钟国漫角色切片并训练权重”，需要使用开源业界做动漫角色微调效果最成熟的 **GPT-SoVITS**，因此我们单独提供了 [`GPT_SoVITS_Colab_Train.ipynb`](./GPT_SoVITS_Colab_Train.ipynb)。
3. **重要顺序**：去 Colab 先**停止**当前运行的 `IndexTTS2_Colab_Server.ipynb` 单元格（并可断开运行时释放显存），再上传/打开 `GPT_SoVITS_Colab_Train.ipynb`。

---

## 二、为什么默认内置 48kHz 录音棚无 BGM 素材，而不是直接爬取 YouTube 高燃混剪？

- YouTube / B 站上的“国漫高燃混剪”通常同时叠着**重低音战鼓 BGM、刀剑碰撞音效、混响回声与多角色抢话**，而且 YouTube 对非登录机器下载有频繁反爬验证。如果直接拿混有 BGM 的音频去微调，训练出来的声线会带明显电音撕裂感与底噪。
- 因此本训练笔记本在 `ROLE_PRESET` 里默认为你自动从公开 48kHz 录音棚原生数据集下载 **~3 分钟（约 30~55 句）零背景音、零 ASR 错字**的国产头部动漫/游戏一线声优原声与精准 `.list` 台词表：
  - `Dainsleif_孙晔_反派魔尊`（适合反派「玄煞」这类压迫感霸总/魔尊）
  - `Xiao_kinsen_冷冽剑客`（适合主角「墨玄」这类冷冽战损少年/剑客）
  - `Zhongli_彭博_威严宗主`（厚重沉稳宗师/长老）
  - `Tartaglia_鱼冻_热血狂战`（张扬青年/热血战斗系）
- > ⚖️ 个人学习与 Demo 测试提醒：公开声优音频素材与微调权重仅限个人技术验证与本地 Demo 使用，请勿用于商业分发或冒充声优本人发声。

### 如果你一定要微调自己从 YouTube/B站找的某部特定国漫角色怎么办？
1. 将下载的 1~5 分钟角色视频/音频传到 Google Drive 的 `/content/drive/MyDrive/GPT_SoVITS_Datasets/Custom_Raw/`。
2. 在笔记本第 2 步表单里把 `ROLE_PRESET` 选为 `Custom_Drive_Audio` 并运行。
3. 打开第 3 步启动的 WebUI，进入 **0-前置数据集获取工具**：
   - 先用自带 **UVR5** 剥离伴奏 BGM 和混响（`HP5` / `DeEcho`），拿到纯干声；
   - 再依次点击 **语音切分** 与 **1A 中文 ASR 自动打标**，然后进入 `1A -> 1B` 训练即可。

---

## 三、Colab T4 极速 3 步微调流程（总耗时约 15~20 分钟）

1. **更改运行时**：Colab 菜单 `代码执行程序 -> 更改运行时类型 -> T4 GPU`。
2. **第 1 步单元格**：安装 Conda Python 3.10 环境（执行完提示内核重启属正常现象，无需手动干预）。
3. **第 2 步单元格**：选择角色预设并运行（自动安装 GPT-SoVITS + 下载 UVR5 + 拉取 ~3 分钟无 BGM 数据集并生成 `.list` 标注，约 5 分钟）。运行结束会在底部印出你的 `.list` 路径和音频目录。
4. **第 3 步单元格**：启动 WebUI 并点击 `.gradio.live` 链接：
   - 在 `1A-训练集格式化工具` 填入第 2 步印出的 `.list` 路径和音频目录，依次跑完特征提取（1~2 分钟）；
   - 在 `1B-微调训练` 设 `batch_size=4`，SoVITS 跑 `8` 轮 + GPT 跑 `15` 轮（T4 合计约 10 分钟）；
   - 训练好的权重会自动同步到你的 Google Drive `/content/drive/MyDrive/GPT_SoVITS_Weights/`，下次重连都不会丢！
