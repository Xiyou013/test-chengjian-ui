# 城建 UI 测试项目

| 工程 | 源码 | 依赖与构建配置 | 构建产物 |
| --- | --- | --- | --- |
| Web | `src/` | 根目录 | `dist/` |
| 移动端（uni-app） | `mobile/src/` | `mobile/` | `mobile/dist/` |

以下命令都从 `test-chengjian-ui` 根目录执行。两个工程各有自己的 `package.json` 和 `package-lock.json`，可以分别安装，也可以在两个终端同时启动。

## Web

```sh
npm ci
npm run dev
```

默认开发地址为 `http://localhost:5173`，运行 `npm run build` 生成发布文件。

## 移动端

```sh
npm --prefix mobile ci
npm --prefix mobile run dev:h5
```

H5 默认开发地址为 `http://localhost:5174`。移动页面放在 `mobile/src/pages/`，并在 `mobile/src/pages.json` 注册。首页提供一个可直接操作的轻提示示例。

| 用途 | 根目录命令 | 输出目录 |
| --- | --- | --- |
| 构建 H5 | `npm --prefix mobile run build:h5` | `mobile/dist/build/h5/` |
| 监听并编译 App 调试资源 | `npm --prefix mobile run dev:app` | `mobile/dist/dev/app/` |
| 编译 App 资源 | `npm --prefix mobile run build:app` | `mobile/dist/build/app/` |
| 监听并编译微信小程序 | `npm --prefix mobile run dev:mp-weixin` | `mobile/dist/dev/mp-weixin/` |
| 构建微信小程序 | `npm --prefix mobile run build:mp-weixin` | `mobile/dist/build/mp-weixin/` |
| 检查移动端类型 | `npm --prefix mobile run type-check` | — |

App 真机调试和安装包制作可使用 HBuilderX。正式打包前，在 `mobile/src/manifest.json` 中填写项目自己的 DCloud AppID。

### 用 HBuilderX 和微信开发者工具打开

1. 在 HBuilderX 选择 **文件 → 导入 → 从本地目录导入**，选择包含 `package.json` 和 `src/` 的 `mobile/` 目录。
2. 首次联动时，在微信开发者工具的 **设置 → 安全设置** 中开启 **服务端口**。在 HBuilderX 的 **运行 → 运行到小程序模拟器 → 运行设置** 中填写微信开发者工具的安装目录。
3. 在 HBuilderX 项目树选中 `mobile`，点击 **运行 → 运行到小程序模拟器 → 微信开发者工具**。保存 `mobile/src/` 中的源码后即可在模拟器查看效果。

也可以手动导入。在仓库根目录运行 `npm --prefix mobile run dev:mp-weixin` 并保持终端运行，然后在微信开发者工具的 **小程序 → 导入** 中选择 `mobile/dist/dev/mp-weixin/`。该目录包含 `project.config.json` 和 `app.json`。

首次导入时，如果 AppID 显示为 `touristappid` 且提示「游客 AppID 无法使用此功能」，点击 AppID 右侧的 **测试号**，按提示使用微信提供的测试 AppID。也可以填写你有开发权限的微信小程序 AppID。本示例选择 **不使用云服务**，开发模式选择 **小程序**，然后点击 **导入**。

要让后续编译沿用同一个 AppID，把选用的微信 AppID 填入 `mobile/src/manifest.json` 的 `mp-weixin.appid`，再重新运行 `npm --prefix mobile run dev:mp-weixin`。
