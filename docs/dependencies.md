# 依赖来源与交付边界

基线为 [插件 1.0.1 的提交](https://github.com/wochenlong/kano-trainer/tree/a31672ca3f6f1f9f72d3ebe4f456a42bfc527190)。锁文件只覆盖插件的 Node 构建依赖，不覆盖训练器、驱动和模型。

[按包核对版本、许可和分发范围](dependency-licenses.md)

## 构建和发布

| 组件 | 实际版本或来源 | 用途与校验 |
| --- | --- | --- |
| [Kano SDK](https://www.npmjs.com/package/@syncshio/kano-plugin-sdk/v/1.5.0) | 1.5.0 | 插件契约、构建和归档工具。清单支持 pluginSdk ^1.4.0 |
| [Vite](https://www.npmjs.com/package/vite/v/8.4.6) | 8.4.6 | 生成插件入口并内嵌头像与工作台 |
| [TypeScript](https://www.npmjs.com/package/typescript/v/5.9.3) | 5.9.3 | 类型检查 |
| [Vue](https://www.npmjs.com/package/vue/v/3.5.48) | 锁文件 3.5.48 | 入口从宿主导入 vue，声明 peerDependencies ^3.4.0，宿主实际版本可不同 |
| [CI](../.github/workflows/ci.yml) | Node 24、actions/checkout@v6、actions/setup-node@v6 | Windows 和 Ubuntu 构建与测试，仓库内容只读，不发布。动作使用可变主版本标签 |
| 本地界面测试 | Playwright Core 与系统 Edge | 单独装在 .validation/browser，未纳入插件锁文件和发布包，见[测试说明](testing.md) |

[package-lock.json](../package-lock.json) 共 63 个非根条目，含可选平台包，均来自 registry.npmjs.org，均有 SHA-512 integrity。实际安装数量因平台而异。fsevents 标有安装脚本。SDK 1.5.0 包元数据和锁文件中未见 license 字段，须核实可分发条款和署名要求。其他依赖的声明见锁文件，不能据此推断所有打包内容均由项目的 Apache-2.0 许可覆盖。

[npm 1.0.1](https://www.npmjs.com/package/kano-plugin-next-trainer/v/1.0.1) 含 LICENSE、README.md、package.json、plugin.json 和 dist/entry.js。源码仓库保留 private=true，发布候选包在隔离目录移除此字段。GitHub Release 1.0.0 的校验文件仅适用于 1.0.0。

## 安装和运行

| 阶段 | 来源 | 可变因素 |
| --- | --- | --- |
| 新装 | [安装配方](../next-trainer.kano-recipe.json) 从 [Next Trainer](https://github.com/wochenlong/lora-scripts-next) 的 main 分支浅克隆 | 实际提交随上游更新。导入目录的来源由用户决定 |
| 工作台 | Kano 管理 Python 3.10.19，按训练器 [requirements.txt](https://github.com/wochenlong/lora-scripts-next/blob/f6c91fd0ab5c7f392b8a563e46bf12280ac31085/requirements.txt) 安装 | 包含精确版本、范围及未固定版本，例如 pandas、requests。下载地址受宿主和包索引配置影响 |
| Kohya | 训练器 [environment.py](https://github.com/wochenlong/lora-scripts-next/blob/f6c91fd0ab5c7f392b8a563e46bf12280ac31085/mikazuki/engines/kohya/environment.py) 构建独立环境，使用 uv 和配置的 Python 包索引 | 复测使用 torch 2.7.0+cu128。对应 PyTorch 默认下载源为 [cu128](https://download.pytorch.org/whl/cu128/)，可受镜像和平台配置影响 |
| 其他引擎、模型、数据集及驱动 | 用户或训练器按功能选择 | 不随插件归档提供。记录来源、版本、许可证和校验信息后再使用 |

训练器链接固定到复测提交 f6c91fd，不能代表以后每次安装。需要复现时请同时保存训练器提交、工作台与引擎的实际包清单、镜像来源及 GPU 驱动版本。分享这些记录前请清除凭据和私人路径。
