# kano-trainer
为 Kano 接入 Next Trainer，让用户在 Kano 中轻松完成数据集处理、智能打标和 LoRA 训练。

## 使用范围

这是独立开发的 Kano 插件，当前为本地验证版。面向 Kano 1.0.5、插件 SDK 1.4.0，配方声明支持 Windows 和 Linux x64。实际启动验证在 Windows x64 上完成。

- **全新安装**　选择空目录。Kano 按配方浅克隆 [Next Trainer](https://github.com/wochenlong/lora-scripts-next) 的 main 分支，准备 Python 3.10.19 并安装 requirements.txt。新实例预设端口为 28011。
- **导入已有实例**　选择含 gui.py 和 mikazuki/app 的应用根目录。插件依次查找 venv、.venv，找不到时需在 Kano 中指定已有解释器。导入不会自动重装主程序或 Kohya。默认端口为 28010。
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

自动测试模拟 Kano 生命周期。仍需在 Kano 内验证新装路径变量替换、首次启动事件、Kohya 完整安装及重启、版本切换和环境修复操作。
