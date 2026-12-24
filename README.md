# kano-trainer
为 Kano 接入 Next Trainer，让用户在 Kano 中轻松完成数据集处理、智能打标和 LoRA 训练。

## Kano 嵌入模式（0.3.0）

在「配置 → 运行与加速 → 训练服务」开关 Kano 嵌入模式，保存后重启。默认开启。关闭后仍使用 Kano 启动参数，页面恢复训练器原有布局。

- 概览每 8 秒读取运行中的本机服务，展示训练进度、任务队列、显存和 Kohya 状态。点「打开工作台」进入应用内 WebUI。
- 首页提供训练、数据集、智能打标、标签编辑、任务与引擎入口。点「展开原版首页」可查看原有内容。紧凑侧栏在窄窗口下切换为原有抽屉导航。
- 主题默认跟随 WebView 报告的系统配色，尊重训练器已保存的深浅色选择。Kano 单独设置的主题如果未传给 WebView，内外配色可能不同。新增快捷入口使用中文。
- 启动时仅复制 frontend/dist 到进程临时目录，通过 MIKAZUKI_FRONTEND_DIST 加载，原仓库不写入嵌入代码。同一服务端口的外部浏览器也显示嵌入版。已有自定义前端路径或复制失败时回退原界面。强制终止进程时可能留下系统临时目录 kano-next-*。
- 使用独立测试目录准备好训练器后，执行 node smoke.mjs --original 验证关闭模式。Windows 安装 Edge 的环境中可执行 npm install --prefix .validation/browser playwright-core，再执行 node smoke.mjs --ui 检查六个路由、窄屏与配色切换。

## 使用范围

这是独立开发的 Kano 插件，当前为本地验证版。面向 Kano 1.0.5、插件 SDK 1.4.0，配方声明支持 Windows 和 Linux x64。实际启动验证在 Windows x64 上完成。

- **全新安装**　选择空目录。Kano 按配方浅克隆 [Next Trainer](https://github.com/wochenlong/lora-scripts-next) 的 main 分支，准备 Python 3.10.19 并安装 requirements.txt。新实例预设端口为 28011。
- **导入已有实例**　选择含 gui.py 和 mikazuki/app 的应用根目录。插件依次查找 venv、.venv、.kano/venv，找不到时需在 Kano 中指定已有解释器。导入不会自动重装主程序或 Kohya。默认端口为 28010。
- **首次启动**　新装实例收到 launch:ready 后，插件核对本机地址并查询 Kohya。仅在 not_installed 时提交安装。请保持训练器运行，在任务页确认最终结果。提交失败可重启重试，任务已提交后若失败，请在引擎管理中手动修复。其他引擎由用户按需安装。

插件启动完整的 gui.py，绑定 127.0.0.1，关闭外部浏览器自动打开、独立训练监控和 TensorBoard 监听，以免 Kano 选错端口。端口冲突时请修改实例端口。插件不提供 SSH 服务。

## 更新和修复

先停止实例并备份本地修改。Git 版本管理交给 Kano，默认跟踪训练器 main。没有 .git 的导入目录不能直接拉取更新。浅克隆可能需要补齐历史才能切换旧版本。插件仓库和训练器仓库分别更新。

启动参数跳过自动环境准备。更新后如缺少主程序依赖，请确认 Kano 选中的解释器属于该实例，按根目录 requirements.txt 修复。也可在训练器目录用 uv 执行以下命令，Linux 将解释器路径换成 venv/bin/python。Kohya 使用独立环境，需从训练器引擎管理页修复。

```powershell
uv pip install --python venv/Scripts/python.exe -r requirements.txt
uv pip check --python venv/Scripts/python.exe
```

## 开发验证

在插件目录执行以下命令。npm test 会先构建插件，npm run bundle 仅在本地打包。

```powershell
npm ci
npm test
npm run typecheck
npm run check
npm run bundle
```

首次准备独立验证实例时执行以下命令。测试使用本机端口 39217，请确保端口空闲。脚本会启动真实训练器、检查首页和 Kohya 状态、请求安装计划并关闭测试进程。安装计划使用 dry_run，不下载训练引擎。

```powershell
git clone --depth 1 --branch main https://github.com/wochenlong/lora-scripts-next.git .validation/trainer
uv venv --python 3.10.19 .validation/trainer/venv
uv pip install --python .validation/trainer/venv/Scripts/python.exe -r .validation/trainer/requirements.txt
npm run smoke
```

自动测试模拟 Kano 生命周期。以下结果来自 Windows x64 的 Kano 本地开发挂载，未验证 Linux 或实际训练。

## Kano 联调记录

| 操作 | 验证结果 |
| --- | --- |
| 空目录一键安装 | 主程序 v3.5.0、Python 3.10.19 和工作台依赖安装完成，解释器位于 .kano/venv |
| 首次启动 | 仅提交一个 Kohya 任务，自检通过，PyTorch 2.7.0+cu128、CUDA 12.8、GPU 可用 |
| 重新启动 | 引擎保持 ready，任务列表为空，安装状态、虚拟环境配置和 torch 入口文件时间戳均未改变 |
| Git 更新 | 独立测试副本从 1a0eca7 经「版本与更新 → 立即更新」回到 f6c91fd，与 origin/main 一致 |
| 主环境修复 | 删除测试环境的 toml 后，「重新检测环境」提示缺少 toml==0.10.2，启动时自动恢复，80 个包通过 uv pip check |
| 引擎修复 | 中断安装后，在「设置 → 训练引擎 → Kohya-ss → 修复」恢复至 ready |
| 导入现有 venv | 导入后启动成功，解释器、pyvenv.cfg、依赖目录、toml 和 gui.py 修改时间不变，无安装任务，Kohya 保持 not_installed |

同一插件 ID 只启用一个开发挂载，避免重载时旧归档接管。多个实例请分别设置端口并点击「保存配置」后启动。首次安装和修复建议串行执行。实测两个实例共用 uv 缓存时，后一个任务等待 torch 锁 300 秒后超时。等前一个任务完成再点「修复」即可，无需手动删除锁或清空缓存。
