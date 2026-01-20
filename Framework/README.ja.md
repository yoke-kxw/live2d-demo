以下是**完整中文翻译**（保持 README 结构与技术语义）：

---

[English](README.md) / [日本語](README.ja.md)

---

# Cubism Web Framework

这是一个用于在应用程序中使用 **由 Live2D Cubism Editor 输出的模型** 的框架。

该框架提供了用于**显示和操作模型**的多种功能。
在加载模型时，需要与 **Live2D Cubism Core** 库配合使用。

通过构建（build），可以将其作为**可在浏览器中使用的 JavaScript 库**来使用。

---

## 许可证

在使用本 SDK 之前，请务必确认 [许可证](LICENSE.md)。

---

## 关于 Cubism 5 新功能及与旧版本的兼容性

本 SDK 是**支持 Cubism 5 的产品**。

关于 **Cubism 5 Editor 中新增功能在 SDK 中的支持情况**，请参阅：
👉 [这里](https://docs.live2d.com/cubism-sdk-manual/cubism-5-new-functions/)

关于 **与旧版本 Cubism SDK 的兼容性**，请参阅：
👉 [这里](https://docs.live2d.com/cubism-sdk-manual/compatibility-with-cubism-5/)

---

## 开发环境

### Node.js

- 24.0.1
- 22.15.0

### TypeScript

- 5.8.3

---

## 开发环境搭建

1. 安装 [Node.js] 和 [Visual Studio Code]
2. 使用 Visual Studio Code 打开本项目，并安装**推荐的扩展**
   - 可在扩展选项卡中输入 `@recommended` 进行查看

3. 打开命令面板（_View > Command Palette..._），输入 `>Tasks: Run Task` 显示任务列表
4. 选择 `npm: install`，下载依赖包

可以通过命令面板中的任务列表执行各种命令。

**注意：**
用于调试的设置写在 `.vscode/tasks.json` 中。

---

## 任务列表

### `npm: build`

构建源文件，并输出到 `dist` 目录。

可以通过编辑 `tsconfig.json` 来修改相关配置。

---

### `npm: test`

执行 TypeScript 的类型检查测试。

可以通过编辑 `tsconfig.json` 来修改相关配置。

---

### `npm: lint`

对 `src` 目录中的 TypeScript 文件进行静态分析。

可以通过编辑 `.eslintrc.yml` 来修改相关配置。

---

### `npm: lint:fix`

对 `src` 目录中的 TypeScript 文件进行静态分析并自动修复。

可以通过编辑 `.eslintrc.yml` 来修改相关配置。

---

### `npm: clean`

删除构建产物目录（`dist`）。

---

## 组件

### effect

提供对模型附加**类似特效的运动信息**的功能，例如自动眨眼、口型同步等。

---

### id

以自定义类型的形式管理模型中设置的**参数名、部件名和 Drawable 名称**。

---

### math

提供模型操作和绘制所需的**算术运算功能**，如矩阵计算、向量计算等。

---

### model

提供用于操作模型的各类功能（创建、更新、销毁）。

---

### motion

提供将运动数据应用到模型的功能（如**动作播放、参数混合**）。

---

### physics

提供对模型应用**基于物理运算的形变控制**功能。

---

### rendering

提供实现了图形绘制指令的**渲染器**，用于模型绘制。

---

### type

提供框架内部使用的**类型定义**。

---

### utils

提供诸如 **JSON 解析器、日志输出** 等实用工具功能。

---

## Live2D Cubism Core for Web

本仓库**不包含 Cubism Core for Web**。

请从以下地址下载：
👉 [Cubism SDK for Web]

[Cubism SDK for Web]: https://www.live2d.com/download/cubism-sdk/download-web/

---

## 示例

标准应用程序的实现示例请参考：
👉 [CubismWebSamples]

[CubismWebSamples]: https://github.com/Live2D/CubismWebSamples

---

## 使用手册

👉 [Cubism SDK Manual](https://docs.live2d.com/cubism-sdk-manual/top/)

---

## 更新日志

有关本仓库的变更记录，请参阅 [CHANGELOG.md](CHANGELOG.md)。

---

## 参与项目贡献

你可以通过多种方式为项目做出贡献，例如：

- 记录并提交 Bug 日志
- 在 GitHub 上提交 Pull Request
- 在 Live2D 社区报告问题或提出改进建议

### Fork 与 Pull Request

无论是修复问题、改进功能，还是新增功能，我们都非常欢迎 Pull Request。
为了保持主仓库的整洁，请根据需要创建个人 Fork 和功能分支。

---

### Bug 反馈

Live2D 社区会定期检查问题报告和功能请求。
在提交 Bug 报告之前，请先在 Live2D 社区中搜索，确认是否已有相同的问题或功能请求。
如果问题已存在，请在原有帖子中补充相关评论。

---

### 建议

我们也非常重视对 SDK 未来发展的反馈。
你可以在 Live2D 社区中提交建议或功能请求。
为了让处理流程更加高效，请尽量提供**清晰、具体且完整的信息**。

---

## 论坛

如果你希望与其他用户交流 **Cubism SDK 的使用经验、提问或建议**，欢迎使用以下论坛：

- [Live2D 官方创作者论坛（日文）](https://creatorsforum.live2d.com/)
- [Live2D Creator's Forum（英文）](https://community.live2d.com/)

---
