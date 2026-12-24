<img align="right" src="https://raw.githubusercontent.com/wochenlong/kano-trainer/main/assets/next-trainer.webp" width="80" alt="Next Trainer">

# Next Trainer for Kano

在 Kano 里用 [Next Trainer](https://github.com/wochenlong/lora-scripts-next) 完成模型训练全流程。整理数据集、自动打标、选择底模并配置训练参数，启动 LoRA 训练后可实时查看进度和 Loss 曲线。支持一键安装或导入已有训练环境。

**社区插件 · windsing**　包名 `kano-plugin-next-trainer` · [更新日志](https://github.com/wochenlong/kano-trainer/blob/main/CHANGELOG.md) · [1.0.0 发布说明](https://github.com/wochenlong/kano-trainer/blob/main/docs/releases/1.0.0.md)

在 Kano 的「资源市场 → 插件扩展 → 发现插件」中搜索 **Next Trainer**，选择「社区发布」并安装。也可从 [GitHub Releases](https://github.com/wochenlong/kano-trainer/releases/latest) 下载安装包，按下方步骤本地导入。已加载插件的用户可直接选择新装或导入。

已有训练环境？直接[导入现有目录](#选择新装或导入)，保留原来的 Python 和训练引擎。首次使用？选择「Next Trainer + Kohya」，启动后等待引擎就绪。

![嵌入工作台的浅色首页，显示服务连接状态、显存和六个快捷入口](https://raw.githubusercontent.com/wochenlong/kano-trainer/main/docs/screenshots/workspace.png)

[本地安装](#本地安装) · [界面预览](#界面预览) · [更新和修复](#更新和修复) · [开发与测试](https://github.com/wochenlong/kano-trainer/blob/main/docs/testing.md) · [联调记录](https://github.com/wochenlong/kano-trainer/blob/main/docs/validation.md)

## 使用前准备

- **已验证环境**　Windows x64、Kano 1.0.5、Next Trainer 3.5.0。Linux x64 配方尚未实测。LoRA 实训使用 NVIDIA RTX 3080 20 GB，显存需求随底模和训练参数变化。
- **网络与磁盘**　全新安装会从 GitHub 获取训练器，并下载 Python 和数 GB 的引擎依赖。请预留额外空间存放模型、数据集和训练状态。底模和数据集需自行准备。
- **权限用途**　插件读取目录以识别实例，通过 Git 获取和更新训练器，使用 Python 运行服务，通过本机 HTTP 接口读取状态和提交引擎安装，并保存首次安装标记。

## 本地安装

### 在 Kano 加载插件

已拿到本地测试包可直接从第 2 步开始。自行构建需要 Git、Node.js（建议使用 Node.js 24 LTS）和 npm。

1. 在终端中运行以下命令，生成与源码版本对应的 `kano-plugin-next-trainer-<版本号>.tgz`。

   ```powershell
   git clone https://github.com/wochenlong/kano-trainer.git
   cd kano-trainer
   npm ci
   npm run bundle
   ```

2. 在 Kano 的 **设置 → 桌面客户端** 开启插件开发者模式。
3. 打开 **资源市场 → 插件扩展 → 本地开发 → 导入 .tgz 包**，选择归档。只保留一个运行中的 `next-trainer` 开发挂载，避免旧归档与开发服务器互相接管。

## 选择新装或导入

| | 全新安装 | 已有 Next Trainer |
| --- | --- | --- |
| 入口 | 资源市场 → 应用与整合包 → Next Trainer + Kohya | 侧栏「+」→ 从本地目录导入 |
| 目录 | 选择空目录并点击「一键安装」 | 选择含 `gui.py` 和 `mikazuki/app` 的根目录 |
| Python | 准备独立的 Python 3.10.19 和工作台依赖 | 优先识别 `venv`、`.venv`、`.kano/venv`，请核对解释器 |
| 默认端口 | 28011 | 28010 |
| Kohya | 首次启动后检查状态，未安装时自动提交安装任务 | 保留已有环境，不自动安装 Kohya |

**新装请等引擎就绪。** 工作台能打开时，Kohya 可能还在下载数 GB 的依赖。请保持服务运行，在「任务」中查看进度，在「训练引擎」中确认状态。其他引擎按需安装。导入时不会重建环境，启动前 Kano 仍可能按依赖清单补齐缺失的包。

## 第一次训练

1. 在「训练引擎」确认 Kohya 已就绪，再到「数据集」检查图片和标注。
2. 打开「训练」，选择与底模匹配的训练方案，指定模型、数据集和输出目录。计划续训时，请启用训练状态保存并设置保存间隔。
3. 提交后在 Kano 概览查看进度，进入「任务」查看步数、Loss 和日志。需要中止时，点击「停止任务」并确认。

**续训提示**　停止时不一定生成新状态。请从最近一次完整保存的状态目录恢复，重新排队不会自动加载该状态。在 Next Trainer 3.5.0 的一次跨轮续训中，任务页和权重记录的步数与优化器实际更新次数不一致。再次续训前请核对日志和状态，详见[实训记录](https://github.com/wochenlong/kano-trainer/blob/main/docs/validation.md)。

## 界面预览

在 Kano 的应用概览查看训练进度、运行和等待任务数、显存占用与 Kohya 状态。点击「打开工作台」进入 WebUI。工作台按窗口宽度调整布局，窄屏下可从左上角打开导航。

<p>
  <img src="https://raw.githubusercontent.com/wochenlong/kano-trainer/main/docs/screenshots/dark.png" width="65%" alt="深色工作台及收起的侧栏">
  <img src="https://raw.githubusercontent.com/wochenlong/kano-trainer/main/docs/screenshots/compact.png" width="32.5%" alt="窄窗口单列快捷入口">
</p>

**智能打标**支持切换标签与自然语言模式。可以先用单张图片试标，再批量处理数据集。

![Next Trainer 智能打标页，含模型选择、标签设置和单图试标区](https://raw.githubusercontent.com/wochenlong/kano-trainer/main/docs/screenshots/tagger.png)

<details>
<summary>导入已有实例后，如何检查训练引擎？</summary>

如果导入的环境还没有 Kohya，训练页会提示安装。先核对当前实例和解释器，再点击「管理」查看各引擎的状态。导入本身不会自动安装引擎。

![训练页中的 LoRA 选项和引擎安装提示](https://raw.githubusercontent.com/wochenlong/kano-trainer/main/docs/screenshots/training.png)

![训练引擎列表及按需安装入口](https://raw.githubusercontent.com/wochenlong/kano-trainer/main/docs/screenshots/engines.png)

</details>

以上截图来自独立验证实例的实际 WebUI，显存数字随机器负载变化。主题跟随 WebView 的系统配色，并尊重训练器已保存的偏好。Kano 单独设置的主题可能与 WebUI 不同。

### 切回原版页面

- 临时查看原版内容，点击工作台下方的「展开原版首页」。
- 完全切回原版布局，在 **配置 → 运行与加速 → 训练服务** 关闭「Kano 嵌入模式」，点击「保存配置」并重启实例。Kano 可能保留上次打开的页面，若布局未变化，请先保存工作，再点击地址栏旁的「刷新 WebUI」。

嵌入模式通过 `MIKAZUKI_FRONTEND_DIST` 加载本次进程的临时前端副本，不改写训练器源码或原版前端。浏览器访问同一个服务端口也会显示嵌入版。已有自定义前端路径或复制失败时沿用原界面。强制终止进程可能留下 `kano-next-*` 临时目录。

## 更新和修复

| 情况 | 操作 |
| --- | --- |
| 更新训练器 | 停止实例、备份本地修改，再进入「配置 → 版本与更新」。新装默认跟踪训练器 main 分支，实际版本可能高于已验证版本。没有 .git 的目录不能直接拉取更新。 |
| 更新插件 | 单独更新本仓库，重新构建并导入 .tgz。更新训练器不会更新插件。 |
| 端口被占用 | 在「训练服务」中改为未占用的端口，保存配置后启动。多个实例需使用不同端口。 |
| 主程序缺包 | 核对「Python 与依赖」中的解释器。通过启动按钮旁的菜单「重新检测环境」，查看未满足的依赖，再启动修复。 |
| Kohya 安装中断 | 在「设置 → 训练引擎 → Kohya-ss」点击「修复」。遇到 uv 缓存锁超时，等另一个实例安装结束再重试。 |
| 看不到工作台 | 检查插件挂载版本、嵌入模式开关及自定义前端路径。确认服务就绪再打开 WebUI。 |

插件以本机回环地址启动完整的 `gui.py`，关闭外部浏览器自动弹出、独立训练监控和 TensorBoard 监听，避免 Kano 误选辅助端口。不提供独立 SSH 服务。

## 安全与隐私

请只导入可信的训练器目录。插件与 Kano 共享运行环境，Python 虚拟环境只隔离依赖。训练器新装跟踪上游 main 分支。

[安全政策](https://github.com/wochenlong/kano-trainer/blob/main/SECURITY.md) · [隐私说明](https://github.com/wochenlong/kano-trainer/blob/main/PRIVACY.md) · [依赖来源](https://github.com/wochenlong/kano-trainer/blob/main/docs/dependencies.md)

## 反馈与许可

安全问题请[私密报告](https://github.com/wochenlong/kano-trainer/security/advisories/new)，不要公开敏感细节。普通使用问题可在 [GitHub Issues](https://github.com/wochenlong/kano-trainer/issues) 反馈，请注明系统、Kano、插件和训练器版本，说明是新装还是导入，并附复现步骤。分享日志前请遮盖用户名、私人路径、令牌及训练素材。

本项目自有代码采用 Apache-2.0 许可证。第三方组件见[依赖许可清单](https://github.com/wochenlong/kano-trainer/blob/main/docs/dependency-licenses.md)。训练器、引擎与模型各自适用其原有许可。

[市场发现机制](https://github.com/wochenlong/kano-trainer/blob/main/MARKET.md) · [Kano 插件 SDK](https://github.com/syncshio/kano-plugin-sdk) · [许可证](https://github.com/wochenlong/kano-trainer/blob/main/LICENSE)
