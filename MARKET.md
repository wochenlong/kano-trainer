# Kano 插件发现机制

适用范围为本地验证的 Kano 1.0.5、SDK 1.4.0（构建工具已复测至 1.5.0） 和默认 npm 公共源。[Next Trainer 1.0.0](https://www.npmjs.com/package/kano-plugin-next-trainer/v/1.0.0) 已发布，默认列表与完整名称搜索均命中。

## 发现插件

客户端「资源市场 → 插件扩展 → 发现插件」请求配置的 Registry 的 `-/v1/search`，查询文本为 `keywords:kano-plugin` 加搜索词，使用 `size=30` 和 `from` 分页。可用[同样的查询](https://registry.npmjs.org/-/v1/search?text=keywords%3Akano-plugin%20&size=30&from=0)复核。搜索排序由源返回，输入关键词不保证精确匹配。

- 在这一版本的发现流程里，公开包被所选源索引且匹配关键词后才有机会出现在列表中。没有看到单独的预登记请求或 GitHub Issue 步骤。GitHub 推送和本地挂载均不会使 npm 搜索返回插件。
- 客户端按包名另行判断官方来源。社区包被搜索到不等于官方认证，也不保证通过安装、清单或兼容性检查。可在「更多插件操作」按包名安装已发布的包。
- 应用配方由插件提供。「应用与整合包」中的本地配方与「发现插件」中的公开包是两个入口。未验证插件安装前的全局配方推荐规则。

## 市场展示

- 初次搜索使用 npm 搜索结果的 description 和 author。Kano 读取字符串作者或 author.name。实测 1.0.0 的 npm 版本元数据含作者，搜索结果却省略了该字段，因此卡片可能显示「作者未提供」。
- 获取安装详情后优先使用 plugin.json 的作者和简介。两处都应说明模型训练用途。
- Kano 1.0.5 的发现列表从本地安装记录读取图标和颜色。没有本地记录时使用默认拼图。插件运行时的 app.icon 使用内嵌头像。

## 维护者检查

1. 依照[官方 SDK 打包与发布说明](https://github.com/syncshio/kano-plugin-sdk/blob/main/docs/packaging-and-publishing.md)，检查 package.json 的 kano.manifest、keywords 和 plugin.json 的版本、权限、兼容范围。保留插件 ID next-trainer。
2. 完成自动测试和本地归档回归。项目保留 private=true，防止意外发布。公开分发前另行核对包名、账号权限、许可证和包内容。
3. 新版本公开分发后，在未开发挂载的客户端分别验证按包名安装、搜索、来源标注、配方加载和升级。索引生效时间以实际查询为准。

参考 [Kano 官方插件示例](https://github.com/syncshio/kano-plugins) 和 [Kano 客户端发行说明](https://github.com/syncshio/kano/releases)。
