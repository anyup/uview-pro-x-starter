# 11 工程最小集

> 适用：从零把 uni-app x 工程配到「能写页面」。组件库安装接入（导入、easycom、注册、`uni.scss` 主题变量）见 [01-install-and-setup](01-install-and-setup.md)；本文只补工程级配置与字段语义。

## 两条起点

| 起点 | 做法 |
|---|---|
| 空白 uni-app x 项目（HBuilderX 新建） | 按本文顺序配：目录 → `manifest.json` → `pages.json` → `main.ts` → `uni.scss`（见 `spec/01`）→ 首屏；完整步骤见 [recipe-new-project](../recipes/recipe-new-project.md) |
| 模板工程 `uview-pro-x-starter` | 先用 `cleanup-starter-x` 技能裁剪示例（清理计划 → 删示例 → 收口配置），裁完再按 `spec/02` / `spec/03` 写页面；本文只用于查字段含义，**不复制模板整份配置** |

## 目录结构（最小集）

```
your-project/
├─ pages/
│  └─ index/index.uvue      # 页面（.uvue）
├─ static/                  # 静态资源（字体、图片）
├─ uni_modules/
│  └─ uview-pro-x/          # 组件库（见 spec/01）
├─ App.uvue                 # 应用入口：全局生命周期 + 全局样式
├─ main.ts                  # 应用入口：createSSRApp + 注册插件
├─ pages.json               # 路由 / 全局样式 / easycom / tabBar / 分包
├─ manifest.json            # 应用标识 / 平台打包配置
└─ uni.scss                 # 全局 SCSS 变量（主题变量接入见 spec/01）
```

## pages.json 字段语义

| 字段 | 语义 | 注意 |
|---|---|---|
| `pages` | 页面清单，**第一项为启动页** | `path` 为相对项目根的文件路径，不带 `.uvue`；`style` 为页面级配置（`navigationBarTitleText`、`navigationStyle` 等） |
| `globalStyle` | 全局窗口样式 | `navigationStyle`：`"custom"` 全项目用自定义导航栏（配 `ux-navbar`），`"default"` 用原生导航栏；可在单页 `style` 里覆盖。颜色字段可写 `@变量名` 引用项目根 `theme.json` 的同名键（`light` / `dark` 各一份），系统暗黑模式自动取值 |
| `easycom` | `ux-*` 自动解析规则 | 完整规则见 `spec/01`；缺失会报模板标签未解析 |
| `tabBar` | 原生 tabBar（`list[].pagePath` 指向已注册页面） | 与自绘 `ux-tabbar` **二选一**，同时开启时 H5 出现两条导航栏（见 `spec/05` 症状表）；自绘方案查 `api/ux-tabbar.md` |
| `subPackages` | 分包：`root` 为分包根目录，`pages[].path` 相对 `root` | 子包页面同样需要注册，跳转路径为 `root + '/' + path` |

最小示例（启动页 + 全局自定义导航 + easycom）：

```json
{
  "pages": [
    {
      "path": "pages/index/index",
      "style": { "navigationBarTitleText": "首页" }
    }
  ],
  "globalStyle": {
    "navigationStyle": "custom",
    "navigationBarTextStyle": "@navigationBarTextStyle",
    "navigationBarBackgroundColor": "@navigationBarBackgroundColor",
    "backgroundColor": "@backgroundColor"
  },
  "easycom": {
    "autoscan": true,
    "custom": {
      "^ux-(.*)": "@/uni_modules/uview-pro-x/components/ux-$1/ux-$1.uvue"
    }
  }
}
```

分包与原生 tabBar 的追加形态：

```json
{
  "subPackages": [
    {
      "root": "pages/sub",
      "pages": [
        { "path": "detail/index", "style": { "navigationBarTitleText": "详情" } }
      ]
    }
  ],
  "tabBar": {
    "color": "@tabBarColor",
    "selectedColor": "@tabBarSelectedColor",
    "backgroundColor": "@tabBarBackgroundColor",
    "borderStyle": "@tabBarBorderStyle",
    "list": [
      { "pagePath": "pages/index/index" }
    ]
  }
}
```

## App.uvue（全局生命周期 + 全局样式）

`<script setup lang="ts">` 顶层直接调用应用生命周期（无需导入）：

| 生命周期 | 触发时机 |
|---|---|
| `onLaunch` | 应用启动一次（可做字体登记、初始化） |
| `onAppShow` / `onAppHide` | 应用切前台 / 切后台 |
| `onError` | 应用级错误 |
| `onLastPageBackPress` | 最后一个页面按返回键（仅 `APP-ANDROID` / `APP-HARMONY`，需条件编译包裹） |
| `onExit` | 应用退出（同上，仅 App） |

全局样式写在同一文件的 `<style lang="scss">`；自定义图标字体的 `@font-face` 也放这里——**uni-app x 的 `@font-face` 只支持 `font-family` 与 `src`**，写了 `font-weight` / `font-style` / `font-display` 会编译报错，字体文件必须放 `static/`（详见 `spec/10`）：

```vue
<script setup lang="ts">
onLaunch(() => {
    console.log('App Launch')
})

// #ifdef APP-ANDROID || APP-HARMONY
onLastPageBackPress(() => {
    console.log('LastPageBackPress')
})
// #endif
</script>

<style lang="scss">
/* 每个页面公共样式 */
</style>
```

## main.ts（应用入口）

注册顺序固定：`createSSRApp(App)` → `app.use(createPinia())`（**必须在任何 store 使用之前**，见 `spec/09`）→ `app.use(uViewProX, options)`（安装选项全表见 `spec/01`）。语言包与主题列表按需传入（`spec/06` / `spec/07`）：

```ts
import App from './App.uvue'
import { uViewProX } from '@/uni_modules/uview-pro-x'
import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'

export function createApp() {
    const app = createSSRApp(App)
    app.use(createPinia())
    app.use(uViewProX, {
        locale: { defaultLocale: 'zh-CN' }
    })
    return { app }
}
```

## manifest.json 关键项

| 节点 | 字段 | 语义 |
|---|---|---|
| 根 | `appid` | DCloud 应用标识（新建项目自动生成） |
| 根 | `vueVersion` | 固定 `"3"` |
| `uni-app-x` | `vapor` | 蒸汽模式渲染开关（`true` 为 uview-pro-x 2.0 适配的渲染模式） |
| `uni-app-x` | `vapor-render-target` | `"bytecode"` |
| `uni-app-x` | `vapor-default-script-lang` | `"ts"` |
| `uni-app-x` | `styleIsolationVersion` | `"2"`（样式隔离 2.0；开启后 H5 端需在 `main.ts` 用 `#ifdef WEB` 引入基础样式文件） |
| `mp-weixin` | `appid` | 运行 / 上传微信小程序前必填 |
| `web` | `darkmode` | H5 暗黑样式跟随系统（`true`） |
| `web.devServer` | `port` | 本地 H5 端口（模板工程约定 9000） |
| `app-android` / `app-ios` / `app-harmony` | `distribute` | App 打包配置（图标、启动图、签名等）；权限在 HBuilderX 的 manifest 可视化界面按用到的原生能力勾选 |

## 验证与下一步

- 工程级验证：HBuilderX 三端运行（H5 / App 真机或模拟器 / 小程序模拟器，见 `spec/01` 第五步）；工程配置无静态门禁，页面改完仍要跑 `scripts/verify-ux-usage.mjs` 与 `scripts/verify-x-rules.mjs`
- 从零搭建步骤：[recipe-new-project](../recipes/recipe-new-project.md)
- 页面骨架：[recipe-page-scaffold](../recipes/recipe-page-scaffold.md)
- 路由与生命周期：[02-page-script-ts](02-page-script-ts.md)
- 原生基础组件：[12-basic-components](12-basic-components.md)
