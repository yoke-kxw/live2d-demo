- 以下是**中文翻译**（简体中文）：

  ------

  [English](https://chatgpt.com/c/README.md) / [日本語](https://chatgpt.com/c/README.ja.md)

  ------

  # Cubism Web 示例

  这是一个用于显示由 **Live2D Cubism Editor** 输出模型的应用程序示例实现。

  该示例与 **Cubism Web Framework** 和 **Live2D Cubism Core** 一同使用。

  ------

  ## 许可证

  在使用本 SDK 之前，请务必查看 [许可证](https://chatgpt.com/c/LICENSE.md)。

  ------

  ## 注意事项

  在使用本 SDK 之前，请查看 [注意事项](https://chatgpt.com/c/NOTICE.md)。

  ------

  ## 与 Cubism 5 新功能及旧版 Cubism SDK 的兼容性

  本 SDK 兼容 **Cubism 5**。
  关于与 Cubism 5 Editor 新功能的兼容性，请参考 [此处](https://docs.live2d.com/en/cubism-sdk-manual/cubism-5-new-functions/)。
  关于与旧版 Cubism SDK 的兼容性，请参考 [此处](https://docs.live2d.com/en/cubism-sdk-manual/compatibility-with-cubism-5/)。

  ------

  ## 目录结构

  ```
  .
  ├─ .vscode          # Visual Studio Code 的项目设置目录
  ├─ Core             # 包含 Live2D Cubism Core 的目录
  ├─ Framework        # 包含渲染、动画等功能源码的目录
  └─ Samples
     ├─ Resources     # 包含模型文件、图片等资源的目录
     └─ TypeScript    # TypeScript 示例项目目录
  ```

  ------

  ## Live2D Cubism Core（Web）

  用于加载模型的库。

  本仓库**不包含** Cubism Core。
  请从 [这里](https://www.live2d.com/download/cubism-sdk/download-web/) 下载 Cubism SDK for Web，并将文件复制到 `Core` 目录中。

  ------

  ## 开发环境搭建

  1. 安装 [Node.js] 和 [Visual Studio Code]
  2. 在 Visual Studio Code 中打开 **本 SDK 的顶层目录**，并安装推荐的扩展
     - 除了弹出的通知外，也可以在扩展页面中输入 `@recommended` 查看推荐扩展

  ------

  ### 示例 Demo 的运行确认

  在命令面板中输入 `>Tasks: Run Task`（*视图 > 命令面板…*）以显示任务列表。

  1. 从任务列表中选择
     `npm: install - Samples/TypeScript/Demo` 以下载依赖包
  2. 选择
     `npm: build - Samples/TypeScript/Demo` 以构建示例 Demo
  3. 选择
     `npm: serve - Samples/TypeScript/Demo` 以启动用于运行确认的简易服务器
  4. 在浏览器地址栏中访问
     `http://localhost:5000`
  5. 在命令面板中输入
     `>Tasks: Terminate Task`，并选择 `npm: serve` 以停止服务器

  如需了解其他任务，请参阅示例项目中的
  [Samples/TypeScript/README.md](https://chatgpt.com/c/Samples/TypeScript/README.md)。

  **注意：** 调试相关的设置位于 `.vscode/tasks.json`。

  ------

  ### 项目调试

  在 Visual Studio Code 中打开 **本 SDK 的顶层目录**，按下 **F5** 键即可启动 Chrome 调试器。

  你可以在 Visual Studio Code 中设置断点，并与 Chrome 浏览器联动进行调试。

  **注意：** 调试设置位于 `.vscode/launch.json`。

  ------

  ## SDK 使用手册

  [Cubism SDK 官方手册](https://docs.live2d.com/cubism-sdk-manual/top/)

  ------

  ## 更新日志

  - Samples：[CHANGELOG.md](https://chatgpt.com/c/CHANGELOG.md)
  - Framework：[CHANGELOG.md](https://chatgpt.com/c/Framework/CHANGELOG.md)
  - Core：[CHANGELOG.md](https://chatgpt.com/c/Core/CHANGELOG.md)

  ------

  ## 开发环境

  ### Node.js

  - 24.0.1
  - 22.15.0

  ------

  ## 运行环境

  | 平台         | 浏览器          | 版本          |
  | ------------ | --------------- | ------------- |
  | Android      | Google Chrome   | 136.0.7103.87 |
  | Android      | Microsoft Edge  | 136.0.3240.50 |
  | Android      | Mozilla Firefox | 138.0.2       |
  | iOS / iPadOS | Google Chrome   | 136.0.7103.91 |
  | iOS / iPadOS | Microsoft Edge  | 136.0.3240.61 |
  | iOS / iPadOS | Mozilla Firefox | 138.1         |
  | iOS / iPadOS | Safari          | 18.4          |
  | macOS        | Google Chrome   | 136.0.7103.93 |
  | macOS        | Microsoft Edge  | 136.0.3240.64 |
  | macOS        | Mozilla Firefox | 138.0.1       |
  | macOS        | Safari          | 18.4          |
  | Windows      | Google Chrome   | 136.0.7103.93 |
  | Windows      | Microsoft Edge  | 136.0.3240.64 |
  | Windows      | Mozilla Firefox | 138.0.1       |

  **备注：**
  你可以通过运行 `./Samples/TypeScript/Demo/package.json` 中的 `serve` 脚本来启动用于运行确认的服务器。

  ------

  ## 参与贡献

  你可以通过多种方式参与本项目，例如：提交 Bug、在 GitHub 上提交 Pull Request，或在 Live2D Community 中反馈问题和提出建议。

  ### Fork 与 Pull Request

  我们非常欢迎你的 Pull Request，无论是修复问题、改进功能，还是新增功能。
  不过需要注意的是，该封装设计目标是**尽量轻量和浅层**，因此通常只接受 Bug 修复以及内存/性能方面的改进。
  为保持主仓库的整洁，请在你自己的 Fork 中创建功能分支进行开发。

  ------

  ### Bug 报告

  我们会定期查看 Live2D Community 中的 Bug 报告和功能请求。
  在提交 Bug 报告之前，请先在 Live2D Community 中搜索，确认是否已有相同的问题或请求。
  如果已存在，请补充相关信息并添加你的反馈。

  ------

  ### 建议

  我们也非常欢迎你对 SDK 未来发展的建议。
  你可以在 Live2D Community 中提交建议或功能请求。
  为了提高效率，请尽量提供更详细的信息，以便更清晰地定义需求。

  ------

  ## 论坛

  如果你希望与其他用户交流 Cubism SDK 的使用方法，欢迎访问以下论坛：

  - [Live2D 创作者论坛（英文）](https://community.live2d.com/)
  - [Live2D 官方创作者论坛（日文）](https://creatorsforum.live2d.com/)

  ------

  如果你需要**繁体中文版本**、**只翻译某一部分**，或者想把它整理成 **README.zh.md**，我也可以帮你直接整理好。
