# 开发与测试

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

## WebUI 回归

在已安装 Edge 的 Windows 主机上执行以下命令。截图写入 .validation，确认不含个人信息后再选入产品文档。

```powershell
node smoke.mjs --original
npm install --prefix .validation/browser playwright-core
node smoke.mjs --ui
```

默认烟雾测试与浏览器回归都使用 39217 端口，请依次运行。验证环境不需要安装训练引擎。
