```md
[English](README.md) / [日本語](README.ja.md)

---

# Cubism Web TypeScript 示例

这是一个使用 **TypeScript** 实现的应用程序示例。

---

## 开发环境

| 软件包     | 版本  |
| ---------- | ----- |
| TypeScript | 5.8.3 |
| Vite       | 6.3.5 |

其他依赖包请查看各项目中的 `package.json`。  
有关其他开发环境和运行环境的信息，请参阅顶层目录中的 [README.md](/README.md)。

---

## 任务列表

### `npm: start`

启动用于开发的本地服务器，并创建项目的监视构建（watch build）。  
对项目所做的任何更改都会自动重新构建，并触发浏览器刷新。  
你可以通过 **Visual Studio Code** 中的 **[Debug Project]** 进行调试。

在 Visual Studio Code 中终止任务时，请在命令面板中输入  
`>Tasks: Terminate Task`，然后选择对应的任务。

---

### `npm: build`

将 TypeScript 的构建产物输出到 `dist` 目录。  
输出结果是通过 **Vite** 打包成单个文件的 JavaScript 文件。  
执行该命令时，也会一并复制运行所需的相关文件。

你可以通过编辑 `tsconfig.json` 和 `vite.config.mts` 来修改相关设置。

---

### `npm: build:prod`

在上述构建流程的基础上进行优化构建。  
由于会减小构建体积，因此适用于生成 **生产环境** 用的交付文件。

---

### `npm: test`

执行 TypeScript 的类型检查测试。

你可以通过编辑 `tsconfig.json` 来修改相关设置。

---

### `npm: lint`

对 `src` 目录中的 TypeScript 文件执行静态代码分析。

你可以通过编辑 `.eslintrc.yml` 来修改相关设置。

---

### `npm: lint:fix`

对 `src` 目录中的 TypeScript 文件执行静态代码分析，并自动修复可修复的问题。

你可以通过编辑 `.eslintrc.yml` 来修改相关设置。

---

### `npm: serve`

启动一个简单的本地服务器。  
你可以在浏览器中访问服务器中的  
`/Samples/TypeScript/Demo` 来查看 `index.html`。

在执行该命令之前，需要先完成项目构建。

该方式可在接近生产环境的条件下验证构建产物。

---

### `npm: clean`

删除构建产物目录（`dist`）。
```
