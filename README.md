# 微信小程序自定义底部导航

公开仓库交付的是一套微信原生小程序页面骨架，`app.json` 启用 `custom` tabBar；五个页面通过 `onShow` 同步当前下标。`custom-tab-bar/` 使用 TypeScript、WXML 与 WXSS，角标由全局 `badgeStore.badge` 驱动。TDesign 小程序包作为应用依赖，页面使用其 `t-icon` 组件。

## 页面与范围

- 首页：`pages/home/index`
- 商机：`pages/resource/index`
- 活动、学院：只提供纯文字占位，供对应工单替换
- 我的：`pages/mine/index`，展示红色数字角标；大于 99 时显示 `99+`
- tab 切换不做登录或认证拦截；具体受限功能由页面自身处理。本仓库不包含后端接口

## 安装、构建与测试

需要 Node.js 20 或更新版本及 npm。安装依赖并运行：

```sh
npm ci
npm test
npm run build
npm run shots
```

`npm test` 会先构建 TypeScript 与图标，再运行 Node 内置测试。`npm run shots` 使用本地 Chrome 和 Playwright 截取 5 个页面选中态、badge=5/120 和两种设备尺寸的本地预览截图，存放在 `screenshots/`。预览用于回归组件布局；要在微信开发者工具中真机预览，请导入仓库根目录，安装 npm 构建依赖并在工具的「工具 > 构建 npm」完成组件包构建，然后选择 iPhone SE 或 iPhone 15 Pro Max 模拟器。截图是本地浏览器预览图，并非微信开发者工具截图。

## 角标状态

```ts
import { badgeStore } from './store';
badgeStore.setBadge(5);   // 我的显示 5
badgeStore.setBadge(120); // 我的显示 99+
```

只接受正整数；零、负数、小数及非有限数清空角标。订阅者收到即时状态与后续更新，组件卸载时释放订阅。

## 主题与安全区

自定义导航读取 `--tabbar-background`、`--tabbar-color`、`--tabbar-selected-color` 主题变量，并为每个 tab 提供默认及选中 81×81 PNG 图标和 SVG 源文件。底栏使用 `env(safe-area-inset-bottom)` 留出底部安全区；页面内容需预留底栏空间。

## 资源与对接

`custom-tab-bar/assets/` 含五组双态 SVG 与由脚本生成的 PNG。TDesign 图标路径在 `app.json` 声明；私有页面、路由与服务接口尚未接入，S1-PROTO 依赖由本地页面骨架承接。本仓库只包含虚构内容，不含客户信息或密钥。
