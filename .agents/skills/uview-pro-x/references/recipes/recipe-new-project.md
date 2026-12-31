# 配方：从零搭一个 uni-app x 工程

**适用场景**：HBuilderX 新建空白 uni-app x 项目，从 0 到「首屏能跑、门禁全绿」。

**另一条起点**：不想从零配，可用官方模板工程 `uview-pro-x-starter` 起步——先用 `cleanup-starter-x` 技能做清理计划并裁剪示例，再直接写业务页面（清理完的骨架即成品）；模板配置字段含义查 `spec/11`。

**前置**：HBuilderX（建议 ≥ 5.31，uview-pro-x 2.0 所需）+ 新建「uni-app x」空白项目（默认 TypeScript）。

## 1. 目录检查

新建后确认以下入口存在（缺失的按 `spec/11` 补齐）：

```
your-project/
├─ pages/index/index.uvue
├─ static/
├─ App.uvue
├─ main.ts
├─ pages.json
├─ manifest.json
└─ uni.scss
```

## 2. manifest.json 关键项

```json
{
  "name": "your-project",
  "appid": "__UNI__XXXXXX",
  "vueVersion": "3",
  "uni-app-x": {
    "vapor": true,
    "vapor-render-target": "bytecode",
    "vapor-default-script-lang": "ts",
    "styleIsolationVersion": "2"
  },
  "mp-weixin": {
    "appid": "wx0000000000000000"
  },
  "web": {
    "darkmode": true,
    "devServer": { "port": 9000 }
  }
}
```

| 点 | 说明 |
|---|---|
| `appid` | 新建项目自动生成，保留原值即可 |
| `uni-app-x` 四项 | `vapor: true` + `bytecode` + `ts` 是 uview-pro-x 2.0 适配组合；`styleIsolationVersion: "2"` 开启后 H5 端需在 `main.ts` 引入基础样式（见第 4 步） |
| `mp-weixin.appid` | 要运行到微信小程序模拟器必须换成自己的 appid |
| 字段全表 | 见 `spec/11` |

## 3. 安装组件库 + easycom

按 `spec/01` 第一步从插件市场导入 uview-pro-x；在 `pages.json` 配 easycom：

```json
{
  "easycom": {
    "autoscan": true,
    "custom": {
      "^ux-(.*)": "@/uni_modules/uview-pro-x/components/ux-$1/ux-$1.uvue"
    }
  }
}
```

## 4. main.ts 注册

```ts
import App from './App.uvue'
import { uViewProX } from '@/uni_modules/uview-pro-x'
import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'

// 样式隔离 2.0 策略下 H5 需引入基础样式（项目未建该文件时可先去掉这两行）
// #ifdef WEB
import './style/reset.scss'
// #endif

export function createApp() {
    const app = createSSRApp(App)
    app.use(createPinia())      // 必须在任何 store 使用之前
    app.use(uViewProX)          // 语言/主题选项按需传，见 spec/01
    return { app }
}
```

## 5. 接入主题变量（uni.scss）

按 `spec/01` 第四步：加密版把 `theme.scss` 的 `$u-*` 变量块复制进 `uni.scss` 末尾；源码版追加 `@import '@/uni_modules/uview-pro-x/theme.scss';`（两种不要同时用）。

## 6. 首屏页面

按 [`recipe-page-scaffold`](recipe-page-scaffold.md) 复制骨架到 `pages/index/index.uvue`，并在 `pages.json` 的 `pages` 里注册（首项即启动页）。要点：

- 根节点 `:style="cssVarsStyle"`（主题/暗黑联动）
- 根容器 `background-color: $u-bg-color` + `/* #ifndef APP */ min-height: 100vh; /* #endif */`
- 文字放 `<text>`、点击用 `@click`

## 7. 验证

1. HBuilderX 三端运行（H5 浏览器 / App 真机或模拟器 / 微信小程序模拟器），首屏无报错
2. 写完页面跑两个静态门禁到 0 违规：

```bash
node scripts/verify-ux-usage.mjs pages/index/index.uvue
node scripts/verify-x-rules.mjs pages/index/index.uvue
```

## 8. 继续开发

- 工程配置字段语义：`spec/11`；组件库安装选项全表：`spec/01`
- 写脚本与路由：`spec/02`；写样式：`spec/03`
- 选组件：`spec/04`；三端红线：`spec/05`
- 需要接口 / pinia：`spec/08` + `recipe-http-instance`、`spec/09`
