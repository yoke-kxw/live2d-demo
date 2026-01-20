[English](NOTICE.md) / [日本語](NOTICE.ja.md)

---

# 通知

## 【注意事项】关于升级至 Cubism 4 SDK for Web R1 及以后版本的注意事项

随着 **Cubism 4 SDK for Web R1** 从此前的测试版（Beta）正式发布，为了提升使用便利性，
对 **软件包及仓库的目录结构** 进行了调整。

此次结构调整的目的在于：

- 与 **Cubism 4 SDK for Native** 保持一致的目录结构进行运用；
- 避免将用户无需管理的文件混杂在一起。

关于结构变更的具体内容，以及从 **Cubism 4 SDK for Web beta2 及更早版本项目** 升级的方法，
已在 **[Cubism SDK 使用手册]** 中进行了详细说明。
在进行升级前，请务必仔细阅读并确认相关内容。

[Cubism SDK 使用手册]: https://docs.live2d.com/cubism-sdk-manual/warning-for-cubism4-web-r1-update/

---

## 【注意事项】关于依赖包中声明重复错误的问题（2023-02-23）

在 **Cubism 4 SDK for Web Samples** 使用的依赖包中，
可能会由于 `@types/node` 导致 **声明重复（Duplicate declaration）错误**。

已确认可通过以下任一方法解决该问题。

### 解决方案 1：使用 npm-check-updates

1. 在终端中进入 `/Samples/TypeScript/Demo` 目录
2. 执行命令：

   ```bash
   npm i -g npm-check-updates
   ```

3. 执行命令：

   ```bash
   ncu
   ```

### 解决方案 2：重新明确安装 @types/node

1. 在终端中进入 `/Samples/TypeScript/Demo` 目录
2. 执行命令：

   ```bash
   npm uninstall @types/node
   ```

3. 执行命令：

   ```bash
   npm install @types/node
   ```

---

© Live2D
