# 《破妄》云端情感配音快速指南（单格一键极速版）

---

## 一、最快省心用法：Google Colab 单格一键极速版

我们已经把旧的 4 个代码格**合并成了 1 个单元格**，并加上了 **Google Drive 双重核心缓存**（避开 Drive FUSE 不支持锁机制导致 `uv` 失败的问题）：
1. **模型权重缓存**（`/content/drive/MyDrive/IndexTTS_Checkpoints/`）：~6 GB 权重无需重下。
2. **CUDA 算子缓存**（`anti_alias_activation_cuda.so`）：首次编译后自动存进 Drive，下次开机直接秒级拷贝跳过编译，且锁定单卡架构（`TORCH_CUDA_ARCH_LIST`）；`uv` 依赖则留在高速 Colab 本地盘秒拉。

### 使用步骤（只需点 1 次 ▶）
1. 登录 Google Colab，上传最新版 `colab/IndexTTS2_Colab_Server.ipynb`。
2. 菜单 **代码执行程序 → 更改运行时类型**，选 **L4 GPU**（或 **T4 GPU**）。
3. **直接点击唯一那个代码格左侧的 ▶ 运行按钮**。
4. 稍等输出如下内容后，把最后那整行命令发给本地运行即可：
   ```text
   COLAB_API_URL = https://xxxx-xxxx.trycloudflare.com
   COLAB_API_KEY = xxxxxxxxxxxxxxxx
   ------------------------------------------------------------------------
   python scripts/build_guoman_demo_audio.py --backend indextts --emo-mode text --api-url "..." --api-key "..."
   ```
5. 本地配音与渲染结束后，**停止该单元格并「断开连接并删除运行时」**即可立刻归还 GPU。

---

## 二、嫌每次开 Colab 还是麻烦？长期彻底免折腾的 3 条路

如果你不想每次出片都打开浏览器点一次 Colab，推荐下面 3 种彻底免折腾方案：

| 方案 | 特点 | 适合场景 |
| :--- | :--- | :--- |
| **1. Serverless 云端 API（最省心，如硅基流动 SiliconFlow）** | 直接在平台调 `IndexTeam/IndexTTS-2` 或 `FunAudioLLM/CosyVoice2-0.5B`，**0 开机等待、24 小时随时调、几毛钱一集** | 想要全自动流水线、写好剧本直接一条命令出成片 |
| **2. 本机 RTX 5060 8GB 直接跑** | 你的笔记本显卡本身就有 **8 GB 显存**（`IndexTTS-2.5` 开 `BF16` 只需 ~6 GB），装一次以后**永远离线秒出，不依赖网络和 Colab 限额** | 不介意占用 ~12GB 硬盘空间，追求长期零花钱高频出片 |
| **3. 本工程单格极速 Colab（推荐白嫖党）** | 只点 1 下，不占本机 1MB 空间，且配合上面三重缓存比以前快很多 | 不想在本地电脑装 PyTorch/大模型、又不想花 API 钱 |

*(注：代码里我也已同时预留了 `--backend hf_space` 以支持直接连接无认证限制的自托管 Gradio 5 Space；但 HuggingFace 官方托管的 ZeroGPU 公开 Space 会拦截匿名 REST 直连配额，因此日常不建议依赖官方匿名免费 Space。)*

---

## 三、自定义声优音色（随时切换）
- 角色参考干声位于 `public/guoman_demo/voice_refs/`：
  - `xuansha.wav`：反派大叔音（当前已预置开源官方厚重男低音）
  - `moxuan.wav`：主角少年音（当前已预置专业男主声优质感干声）
- 随时放入任意 5~12 秒干净无 BGM 的干声覆盖它们，脚本会自动检测文件哈希变更并重新克隆！
