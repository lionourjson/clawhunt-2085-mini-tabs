# 微信小程序自定义底部导航

这个仓库是一套微信原生小程序页面骨架：`app.json` 启用自定义 tabBar，组件代码在 `custom-tab-bar/`，使用 TypeScript、WXML 和 WXSS。每个页面在 `onShow` 里同步当前选中的 tab。「我的」上的角标由全局 `badgeStore` 的 `badge` 字段驱动。页面图标使用 TDesign 小程序组件的 `t-icon`。

## 页面与范围

- 首页：`pages/home/index`
- 商机：`pages/resource/index`
- 活动、学院：只放纯文字占位，由对应工单替换
- 我的：`pages/mine/index`，显示红色数字角标；超过 99 时显示 `99+`
- 切换 tab 时不做登录或认证拦截，受限功能由页面自己处理。本仓库不含后端接口。

## 安装、构建与测试

需要 Node 20 或更高版本。

```sh
npm ci
npm test
npm run build
```

- `npm run build`：生成图标，编译 TypeScript，再运行 `scripts/check-miniapp.mjs`。这个脚本会检查页面文件、导入路径、组件路径、事件处理函数和 AppID。**它不会运行小程序**，所以还要在微信开发者工具里检查。
- `npm test`：先执行构建，再运行 Node 内置测试，共 7 项测试，都在 `tests/tabs.test.cjs` 里。

**在微信开发者工具里运行：** 导入仓库根目录，AppID 填 `touristappid`（游客模式），点「工具 → 构建 npm」，然后编译。

## 角标

```ts
import { badgeStore } from './store/index';
badgeStore.setBadge(5);   // 「我的」显示 5
badgeStore.setBadge(120); // 「我的」显示 99+
```

在开发者工具的 Console 里，也可以用 `getApp().badgeStore.setBadge(5)` 设置。`app.ts` 把同一个 `badgeStore` 挂在 App 实例上，测试会检查它和 tabBar 订阅的是同一个 store。

`setBadge` 只接受正整数；传入 0、负数、小数或非有限数时会清空角标。订阅后会立即收到当前值，之后每次变化都会通知；组件销毁时取消订阅。

## 主题与安全区

自定义导航读取 `--tabbar-background`、`--tabbar-color`、`--tabbar-selected-color` 三个主题变量。每个 tab 都有默认和选中两套 81×81 PNG 图标，以及对应的 SVG 源文件，共 10 张 PNG、10 份 SVG。底栏用 `env(safe-area-inset-bottom)` 预留底部安全区；页面内容也要给底栏留出空间。

## 微信开发者工具中的验证

2026-12-02，Windows 11，微信开发者工具 2.02.2609250，**游客模式**，基础库 **3.18.2**（工具提示是灰度版；`project.config.json` 里写的 3.8.7 没有测试）。**没有使用真机。** 截图由 AI 助手在用户授权后，操作开发者工具拍摄，使用的代码就是提交截图的这个 commit。只截取了工具的部分区域，没有拼接，也没有修改画面内容。

| 文件（`evidence/devtools/`） | 内容 |
| --- | --- |
| `iphone-15-pro-max/01` 到 `05` | 重新编译后显示首页，再依次点击商机、活动、学院、我的。选中的图标和文字都变成主题色，并和页面标题一致 |
| `iphone-15-pro-max/06-badge-5.jpg`、`07-badge-120.jpg` | 在 Console 执行 `getApp().badgeStore.setBadge(5)` 和 `setBadge(120)` 后，「我的」分别显示 `5` 和 `99+`。图里能看到命令和返回值 |
| `iphone-15-pro-max/08-safe-area.jpg` | 底栏特写：图标和文字都在底部横条上方，没有被遮挡 |
| `iphone-15-pro-max/09-device-list.jpg` | 机型列表，勾选的是「iPhone 14/15 Pro Max（430 × 932，Dpr 3）」 |
| `iphone-se/01` 到 `09` | 在 iPhone SE 上拍的同一组截图 |

- **iPhone 15 Pro Max：** 使用工具自带的「iPhone 14/15 Pro Max」预设，两款机型共用。
- **iPhone SE：** 这个版本的工具没有 iPhone SE 预设，所以新建了自定义机型「iPhone SE 2/3 自定义」，尺寸是 375 × 667，Dpr 2，底部安全区为 0，按第 2、3 代 iPhone SE 的屏幕尺寸设置。**它不是工具自带的机型，也不是真机。**
- **Console：** 编译后没有红色报错。黄色警告来自三处：游客模式下 `wx.operateWXData` 受限、灰度基础库提示、工具脚本预加载。
- **没有检查：** 真机、基础库 3.8.7、快速连续切换 tab 时是否闪烁、切换主题变量后的效果。

以前 `screenshots/` 里的图来自另写的浏览器预览页 `preview/index.html`，不是这个组件在小程序里的实际效果，所以已经和 `scripts/shots.mjs` 一起删除。

## 资源与对接

`custom-tab-bar/assets/` 里有 5 组图标，每组都有默认和选中两种状态。SVG 是源文件，PNG 由 `scripts/generate-icons.mjs` 生成。TDesign 组件在 `app.json` 里声明。真实页面、路由和服务接口还没有接入；依赖的 S1-PROTO（可点击原型）目前由本地页面骨架代替。本仓库只包含虚构内容，没有客户信息或密钥。
