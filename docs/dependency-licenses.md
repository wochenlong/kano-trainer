# 第三方依赖许可清单

基线为 [1.0.1 的锁文件](https://github.com/wochenlong/kano-trainer/blob/a31672ca3f6f1f9f72d3ebe4f456a42bfc527190/package-lock.json)。下表覆盖 63 个非根条目，含其他平台的可选组件。62 项有许可标识，1 项待确认。标识按包元数据记录，未逐一核实所有上游文件的版权归属。

## 实际分发范围

- **插件自身**　[Apache-2.0](../LICENSE) 适用于本项目自有代码。头像由项目方提供并确认可公开使用，未单独授予第三方商标使用权。
- **进入发布入口的 SDK 代码**　从 npm 重新下载的 1.0.1 入口与本地构建一致。入口保留了来自 @syncshio/kano-plugin-sdk/dist/index.js 的代码，包括服务标识初始化。仅将 SDK 列为开发依赖不能排除再分发问题。
- **宿主提供**　入口把 Vue 作为外部模块导入。锁定版本用于开发和测试，不代表用户客户端内置的 Vue 版本。
- **构建工具**　npm 包没有附带 node_modules。清单中其他条目主要来自构建链及其可选平台组件。不得仅根据锁文件推断每个组件都打进了发布包，也不能以本表替代随包提供的许可原文及必要声明。
- **另行安装**　训练器、Python、Kohya、模型和驱动不包含在这份 npm 清单里。详见[依赖来源](dependencies.md)。如果将来提供含这些组件的整合包，应重新审查具体版本和分发条件。

## 唯一未声明项

针对 SDK 1.5.0，检查了 [npm 版本元数据](https://registry.npmjs.org/@syncshio%2Fkano-plugin-sdk/1.5.0)、发布包文件列表、安装包内的源码与说明，以及 [上游仓库快照](https://github.com/syncshio/kano-plugin-sdk/tree/3a02e9b68002b36aa5abdfec26e695d40f4c9dc2)。未找到明确适用于该版本的许可证、NOTICE 或分发授权。该仓库快照仅为辅助核查，未建立与 1.5.0 的一一对应关系。

[官方发布指南](https://github.com/syncshio/kano-plugin-sdk/blob/main/docs/packaging-and-publishing.md) 介绍了第三方打包流程，但未说明随包 SDK 代码的具体授权范围。不能据此自行填写 MIT 或 Apache-2.0。也不能仅凭字段缺失判定作者禁止所有使用。

下一次分发前，优先取得适用于该版本的明确条款，核实是否允许打包、修改、公开分发，以及需要保留的版权、许可原文和署名。将依据与版本一起归档。若无法确认，评估能否在宿主支持下仅使用类型或外部引用，并复核最终交付物。现有 1.0.1 也纳入核实范围。

## 核对与维护

当前分布为 MIT 45、MPL-2.0 12、Apache-2.0 2、BSD-2-Clause 1、BSD-3-Clause 1、ISC 1、待确认 1。升级依赖后核对下表、锁文件的 resolved 与 integrity，以及实际产物中包含的组件。若引入新的随包组件，核对其原始许可、版权声明、NOTICE 和适用的源码提供要求，再检查最终归档是否包含必要材料。

| 包及版本来源 | 锁定版本 | 声明许可 |
| --- | --- | --- |
| [@babel/helper-string-parser](https://www.npmjs.com/package/@babel/helper-string-parser/v/7.29.20) | 7.29.20 | MIT |
| [@babel/helper-validator-identifier](https://www.npmjs.com/package/@babel/helper-validator-identifier/v/7.29.20) | 7.29.20 | MIT |
| [@babel/parser](https://www.npmjs.com/package/@babel/parser/v/7.29.21) | 7.29.21 | MIT |
| [@babel/types](https://www.npmjs.com/package/@babel/types/v/7.29.20) | 7.29.20 | MIT |
| [@jridgewell/sourcemap-codec](https://www.npmjs.com/package/@jridgewell/sourcemap-codec/v/1.6.0) | 1.6.0 | MIT |
| [@oxc-project/types](https://www.npmjs.com/package/@oxc-project/types/v/0.164.0) | 0.164.0 | MIT |
| [@rolldown/binding-android-arm-eabi](https://www.npmjs.com/package/@rolldown/binding-android-arm-eabi/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-android-arm64](https://www.npmjs.com/package/@rolldown/binding-android-arm64/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-darwin-arm64](https://www.npmjs.com/package/@rolldown/binding-darwin-arm64/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-darwin-x64](https://www.npmjs.com/package/@rolldown/binding-darwin-x64/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-freebsd-x64](https://www.npmjs.com/package/@rolldown/binding-freebsd-x64/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-linux-arm-gnueabihf](https://www.npmjs.com/package/@rolldown/binding-linux-arm-gnueabihf/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-linux-arm64-gnu](https://www.npmjs.com/package/@rolldown/binding-linux-arm64-gnu/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-linux-arm64-musl](https://www.npmjs.com/package/@rolldown/binding-linux-arm64-musl/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-linux-ppc64-gnu](https://www.npmjs.com/package/@rolldown/binding-linux-ppc64-gnu/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-linux-s390x-gnu](https://www.npmjs.com/package/@rolldown/binding-linux-s390x-gnu/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-linux-x64-gnu](https://www.npmjs.com/package/@rolldown/binding-linux-x64-gnu/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-linux-x64-musl](https://www.npmjs.com/package/@rolldown/binding-linux-x64-musl/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-openharmony-arm64](https://www.npmjs.com/package/@rolldown/binding-openharmony-arm64/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-wasm32-wasi](https://www.npmjs.com/package/@rolldown/binding-wasm32-wasi/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-win32-arm64-msvc](https://www.npmjs.com/package/@rolldown/binding-win32-arm64-msvc/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/binding-win32-x64-msvc](https://www.npmjs.com/package/@rolldown/binding-win32-x64-msvc/v/1.6.0) | 1.6.0 | MIT |
| [@rolldown/pluginutils](https://www.npmjs.com/package/@rolldown/pluginutils/v/1.1.2) | 1.1.2 | MIT |
| [@syncshio/kano-plugin-sdk](https://www.npmjs.com/package/@syncshio/kano-plugin-sdk/v/1.5.0) | 1.5.0 | 待确认 |
| [@vue/compiler-core](https://www.npmjs.com/package/@vue/compiler-core/v/3.5.48) | 3.5.48 | MIT |
| [@vue/compiler-dom](https://www.npmjs.com/package/@vue/compiler-dom/v/3.5.48) | 3.5.48 | MIT |
| [@vue/compiler-sfc](https://www.npmjs.com/package/@vue/compiler-sfc/v/3.5.48) | 3.5.48 | MIT |
| [@vue/compiler-ssr](https://www.npmjs.com/package/@vue/compiler-ssr/v/3.5.48) | 3.5.48 | MIT |
| [@vue/reactivity](https://www.npmjs.com/package/@vue/reactivity/v/3.5.48) | 3.5.48 | MIT |
| [@vue/runtime-core](https://www.npmjs.com/package/@vue/runtime-core/v/3.5.48) | 3.5.48 | MIT |
| [@vue/runtime-dom](https://www.npmjs.com/package/@vue/runtime-dom/v/3.5.48) | 3.5.48 | MIT |
| [@vue/server-renderer](https://www.npmjs.com/package/@vue/server-renderer/v/3.5.48) | 3.5.48 | MIT |
| [@vue/shared](https://www.npmjs.com/package/@vue/shared/v/3.5.48) | 3.5.48 | MIT |
| [csstype](https://www.npmjs.com/package/csstype/v/3.2.4) | 3.2.4 | MIT |
| [detect-libc](https://www.npmjs.com/package/detect-libc/v/2.1.2) | 2.1.2 | Apache-2.0 |
| [entities](https://www.npmjs.com/package/entities/v/7.0.1) | 7.0.1 | BSD-2-Clause |
| [estree-walker](https://www.npmjs.com/package/estree-walker/v/2.0.2) | 2.0.2 | MIT |
| [fdir](https://www.npmjs.com/package/fdir/v/6.5.0) | 6.5.0 | MIT |
| [fsevents](https://www.npmjs.com/package/fsevents/v/2.3.3) | 2.3.3 | MIT |
| [lightningcss](https://www.npmjs.com/package/lightningcss/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [lightningcss-android-arm64](https://www.npmjs.com/package/lightningcss-android-arm64/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [lightningcss-darwin-arm64](https://www.npmjs.com/package/lightningcss-darwin-arm64/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [lightningcss-darwin-x64](https://www.npmjs.com/package/lightningcss-darwin-x64/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [lightningcss-freebsd-x64](https://www.npmjs.com/package/lightningcss-freebsd-x64/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [lightningcss-linux-arm-gnueabihf](https://www.npmjs.com/package/lightningcss-linux-arm-gnueabihf/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [lightningcss-linux-arm64-gnu](https://www.npmjs.com/package/lightningcss-linux-arm64-gnu/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [lightningcss-linux-arm64-musl](https://www.npmjs.com/package/lightningcss-linux-arm64-musl/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [lightningcss-linux-x64-gnu](https://www.npmjs.com/package/lightningcss-linux-x64-gnu/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [lightningcss-linux-x64-musl](https://www.npmjs.com/package/lightningcss-linux-x64-musl/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [lightningcss-win32-arm64-msvc](https://www.npmjs.com/package/lightningcss-win32-arm64-msvc/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [lightningcss-win32-x64-msvc](https://www.npmjs.com/package/lightningcss-win32-x64-msvc/v/1.33.0) | 1.33.0 | MPL-2.0 |
| [magic-string](https://www.npmjs.com/package/magic-string/v/0.30.21) | 0.30.21 | MIT |
| [nanoid](https://www.npmjs.com/package/nanoid/v/3.3.20) | 3.3.20 | MIT |
| [napi-windows-process-start-time](https://www.npmjs.com/package/napi-windows-process-start-time/v/0.1.0) | 0.1.0 | MIT |
| [picocolors](https://www.npmjs.com/package/picocolors/v/1.1.1) | 1.1.1 | ISC |
| [picomatch](https://www.npmjs.com/package/picomatch/v/4.0.7) | 4.0.7 | MIT |
| [postcss](https://www.npmjs.com/package/postcss/v/8.5.35) | 8.5.35 | MIT |
| [rolldown](https://www.npmjs.com/package/rolldown/v/1.6.0) | 1.6.0 | MIT |
| [source-map-js](https://www.npmjs.com/package/source-map-js/v/1.3.0) | 1.3.0 | BSD-3-Clause |
| [tinyglobby](https://www.npmjs.com/package/tinyglobby/v/0.2.17) | 0.2.17 | MIT |
| [typescript](https://www.npmjs.com/package/typescript/v/5.9.3) | 5.9.3 | Apache-2.0 |
| [vite](https://www.npmjs.com/package/vite/v/8.4.6) | 8.4.6 | MIT |
| [vue](https://www.npmjs.com/package/vue/v/3.5.48) | 3.5.48 | MIT |
