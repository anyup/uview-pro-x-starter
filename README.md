# uview-pro-x-starter

基于 **uni-app x + TypeScript + [uview-pro-x](https://github.com/uview-pro/uview-pro-x)** 的**轻量启动模板**：8 个页面、统一页面骨架、双语 + 多主题 + 暗黑、登录闭环、零 npm 依赖，开箱即可写业务。

> 与 `hello-uview-pro-x`（93 页全量演示库）的区别：这里只保留**骨架 + 可抄样板**，其余一律删掉。
> 写页面 / 组件 / TS / UCSS 的规范在 `.agents/skills/uview-pro-x/`（随仓库自动同步）；删功能用 `.agents/skills/starter-cleanup/`。

## 目录

- [快速开始](#快速开始)
- [框架特性](#框架特性)
- [目录结构](#目录结构)
- [8 个页面](#8-个页面)
- [怎么写自己的页面](#怎么写自己的页面)
- [接自己的接口](#接自己的接口)
- [登录与鉴权](#登录与鉴权)
- [清理示例（瘦身成自己的项目）](#清理示例瘦身成自己的项目)
- [验证脚本](#验证脚本)
- [组件库升级](#组件库升级)
- [技能自动同步](#技能自动同步)
- [发版前检查](#发版前检查)
- [常见问题](#常见问题)

## 快速开始

**环境**：HBuilderX 5.31+（uni-app x + Vapor + TypeScript）、Node.js 20+（只跑脚本，不参与构建）。

```bash
# 1. 用 HBuilderX 直接「打开目录」导入本模板
# 2. 运行到浏览器（H5 端口固定 9020）
#    HBuilderX → 运行 → 运行到浏览器 → Chrome
# 3. 运行到手机 / 模拟器：运行 → 运行到手机或模拟器（首次会自动装基座）
```

- **不需要** `npm install`：没有 `package.json`，组件库以 `uni_modules` 全量副本内置。
- 所有脚本都用 `node scripts/*.mjs` 直接跑，零依赖。
- H5 地址：`http://localhost:9020`。
- 演示账号：`admin` / `123456`（登录接口默认走本地 mock，断网也能跑通）。

## 框架特性

一张表看清模板带了什么。标 **可删** 的都能用 `starter-cleanup` 技能按单元移除，删完不影响其余部分。

### 一、页面骨架层

| 特性 | 落点 | 说明 |
|---|---|---|
| 全局父组件 | `components/app-page/app-page.uvue` | 一个标签包住内容：导航栏、内容内边距、主题变量注入、可选 tabBar |
| 主题渐变导航栏 | 同上 | `ux-navbar` 背景由主题主色到主色加深 50% 的横向渐变，白字保证对比度，随换肤联动 |
| 根节点主题变量注入 | 同上 | `$u.toStyle(cssVars)` 把当前主题 CSS 变量挂到页面根，页面的 `$u-*` 与组件库同步换肤 / 暗黑 |
| 统一内容内边距 | 同上 | 默认 16px；通栏页传 `:padded="false"` 自己控制 |
| 无导航页支持 | 同上 | 登录页传 `:navbar="false"`，配合 `ux-status-bar` 自己撑状态栏高度 |
| 下拉刷新 + 触底加载 | `pages/demo/list` | 页面级 `onPullDownRefresh`（`pages.json` 开 `enablePullDownRefresh`）+ `onReachBottom`（`onReachBottomDistance: 100`），不依赖 `scroll-view` |
| App 滚动容器 | 同上 | App 端根节点用 `scroll-view`（与原生滚动手感一致），非 App 用普通 `view` |
| 自定义 tabBar | 同上 + `ux-tabbar` | 挂载时 `uni.hideTabBar()` 隐藏原生 bar，自绘图标 / 高亮 / 底部安全区；自带占位不遮内容 |
| tabBar 文案国际化 | `ux-tabbar` + `locales` | 文案取 `t('tabbar.home')`，切语言即时生效；`pages.json` 的 `tabBar.list` 只注册 `pagePath` |
| 双击返回退出 | `App.uvue` | Android / 鸿蒙：2 秒内按两次返回才退出，防误触 |
| H5 iOS 首屏锚点兜底 | `app-page` 内 `#ifdef H5` | 首屏做一次 1px 滚动往返，提前规避 iOS 17+ fixed 浮层偏移 |

### 二、主题 · 暗黑 · 多语言

| 特性 | 落点 | 说明 |
|---|---|---|
| 多主题 | `theme.ts` | 基线主题 + `green`（清新绿），`main.ts` 注册；加主题只往数组里加一项 |
| 暗黑模式 | `useTheme()` | `isInDarkMode` / `setDarkMode('dark' \| 'light')`，组件库内部持久化 |
| 主题切换 | `useTheme()` | `themes` / `currentTheme` / `setTheme(name)`，「我的」页用 `ux-action-sheet` 演示 |
| 双语（中 / 英） | `locales/lang/{zh,en}.json` | `locales/index.ts` 聚合导出，`main.ts` 注册；`useLocale('demo')` 固定命名空间 |
| 文案 key 强校验 | `scripts/verify-starter.mjs` | 页面里 `t('a.b')` 的 key 在 zh / en 必须都存在，`useLocale` 实参只能是 `'demo'` |
| 原生导航配色跟随主题 | `theme.json` + `pages.json` | `pages.json` 的 `@变量` 取浅色 / 深色两套值 |
| 取色统一 | `uni.scss` | `$u-*` SCSS 变量（带 CSS 变量兜底）或脚本内 `$u.color.*`，不硬编码色值 |

### 三、网络 · 状态 · 登录

| 特性 | 落点 | 说明 |
|---|---|---|
| 业务请求单例 | `api/request.ts` | `http.create` 派生实例，全站共享 `baseURL` / 超时 / 请求头 / 拦截器 |
| 三个具名拦截器 | 同上 | `injectToken`（每次请求实时读 token）、`unwrapResponse`（解包唯一位置）、`handleResponseError` |
| 环境分层 | `config/env.ts` | `dev` / `test` / `prod` 三套 `baseURL` + `timeout`，切环境只改 `ENV` 常量 |
| 401 统一兜底 | `api/request.ts` | 已登录时收到 401 → 清登录态 + `reLaunch` 登录页；3 秒内只处理一次；未登录时的 401 视为账号密码错误，不跳转 |
| 页面三态 | `useRequest` | `loading` / `data` / `error` + 重试 + 竞态丢弃 + 卸载自动取消 |
| 登录态持久化 | `store/user.ts` | `setLogin(token, nickname, avatar)` 写内存 + 本地存储，冷启动自动回填；`isLogin` 以 token 为准 |
| 登录接口 | `api/auth.ts` | 默认本地 mock（`admin` / `123456`），后端就绪后换 `loginFromServer` |
| 页面守卫 | `utils/auth.ts` | `ensureLogin()`：未登录跳登录页并返回 `false`，受保护页在 `onLoad` 调一次 |
| 存储 key 统一 | `config/storage.ts` | `token` / `user_profile` / `login_expired` 只在一处定义，拦截器与 store 共用 |
| 全局错误兜底 | `App.uvue` | `onError` 统一收口：日志 + 非生产环境提示（3 秒内一次）；接监控上报就加在这一处 |
| pinia 状态 | `store/` | setup store 写法（`user` / `counter`），`main.ts` 注册 |
| 离线 mock | `api/demo.ts` | 默认返回本地模拟数据，断网也能跑通三态；真实调用写法在注释里 |

### 四、配置与约定

| 特性 | 落点 | 说明 |
|---|---|---|
| 应用常量 | `config/app.ts` | 应用名 / 版本号，首页与「我的」页展示 |
| 入口单一数据源 | `config/entries.ts` | 首页入口只改这个数组，不碰页面模板 |
| 页面约定 | `AGENTS.md` | 骨架 / 命名 / 取色 / UCSS 红线 / TS 陷阱 / 门禁，一页写完 |
| AI 协作约定 | `AGENTS.md` | 给 AI 的最短上手说明：写错就要返工的约定 + 交付前自检清单 |
| 写作规范随仓库走 | `.agents/skills/uview-pro-x/` | spec（TS / UCSS / 三端 / i18n / 主题 / 请求 / pinia）+ recipes + API 卡片 |

### 五、工程化与门禁

| 特性 | 落点 | 说明 |
|---|---|---|
| 零 npm 依赖 | 无 `package.json` | 组件库走 `uni_modules`，脚本是纯 `.mjs`，不用装依赖 |
| 一键门禁 | `scripts/verify-all.mjs` | 顺序跑三项，任一失败退出码 1，CI 与本地同一条命令 |
| CI 门禁 | `.github/workflows/ci.yml` | push / PR 自动跑 `verify-all`，失败即标红；不跑编译（App 编译要 HBuilderX） |
| 结构门禁 | `scripts/verify-starter.mjs` | 路由 ↔ 文件双向一致、tabBar 项已注册、入口指向已注册路由、双语 key 齐全、`useLocale` 实参、孤儿文案 warn |
| UCSS 红线门禁 | `scripts/verify-uvue-css.mjs` | 单 class 选择器、`display` 仅 `flex` / `none`、文字属性位置、禁 `lines` |
| 组件用法门禁 | `.agents/skills/uview-pro-x/scripts/verify-ux-usage.mjs` | 用 `uni_modules/uview-pro-x` 实装库比对 `<ux-*>` 的属性 / 事件 / 插槽 |
| 清理计划 | `scripts/cleanup-plan.mjs` | 只读输出 8 个可删单元要动的文件 / 路由 / 入口 / 文案键 |
| 清理技能 | `.agents/skills/starter-cleanup/` | 按「读单元 → 出计划 → 删 → 归零」四步瘦身 |
| 技能自动同步 | `scripts/sync-skill.mjs` + GitHub Actions | 每周一 04:00 同步上游写作技能，同步后必须仍 0 error 才开 PR |
| 同步记录 | `UPSTREAM.json` | `repo` / `ref` / `commit` / `syncedAt` / `fileCount` / `hash`，内容无变化不重写 |
| 发版清单 | 本 README「发版前检查」 | 切环境、版本号、图标、权限、真机回归逐项过 |

### 六、页面样板

| 样板 | 页面 | 可抄什么 |
|---|---|---|
| 列表 + 公告 | `pages/home` | `ux-cell-group` 遍历入口、`ux-notice-bar` 竖向轮播、文案全走 `t()` |
| 分页列表 | `pages/demo/list` | 分页状态机（page / hasMore / loading / error）、下拉刷新 `onPullDownRefresh`、滚到底 `onReachBottom` 自动加载 + `ux-loadmore` 点击兜底 |
| 设置页 | `pages/mine` | 主题 / 暗黑 / 语言三个 cell、`ux-action-sheet`、`ux-switch`、命令式 `ux-toast` |
| 登录页 | `pages/login` | 无导航骨架、输入 + 异步提交 + loading、登录成功后返回 |
| 组件用法 | `pages/demo/components` | 每页 ≤ 8 个组件的分组示范 |
| 表单 | `pages/demo/form` | `ux-form` 校验规则、`ux-picker` 回填、`validate()` / `resetFields()` |
| 请求 | `pages/demo/request` | `useRequest` 三态 + 重试 + mock 失败开关 |
| 工具 | `pages/demo/utils` | `$u.test` / `$u.color` / `$u.addUnit` / `$u.toStyle` / `$u.deepClone` / `$u.debounce` + pinia 计数 |

## 目录结构

```
uview-pro-x-starter/
├── .agents/skills/
│   ├── uview-pro-x/                  # 上游写作技能镜像（自动同步，勿手改）
│   │   ├── SKILL.md
│   │   ├── references/{spec,recipes,api}/
│   │   ├── scripts/verify-ux-usage.mjs
│   │   └── UPSTREAM.json             # 同步记录（commit / hash / 时间）
│   └── starter-cleanup/              # 清理技能（本地权威）
│       ├── SKILL.md
│       └── references/{units,keep-skeleton,verify}.md
├── .github/workflows/
│   ├── ci.yml                        # push / PR 跑 verify-all
│   └── sync-skill.yml                # 每周自动同步技能 + 门禁 + 开 PR
├── api/
│   ├── request.ts                    # 业务请求实例 + 拦截器 + 401 统一处理
│   ├── auth.ts                       # 登录接口（mock + 真实调用）
│   ├── list.ts                       # 分页列表接口（mock + 真实调法）
│   └── demo.ts                       # 示例接口（本地 mock）
├── config/
│   ├── app.ts                        # 应用名 / 版本号常量
│   ├── env.ts                        # 环境 → baseURL / timeout（切环境改 ENV）
│   ├── storage.ts                    # 本地存储 key 统一出口
│   └── entries.ts                    # 首页 4 个入口的唯一数据源
├── components/app-page/app-page.uvue # 全局父组件：导航栏 + 内容区 + 自定义 tabBar
├── locales/
│   ├── index.ts                      # 语言包聚合导出
│   └── lang/{zh,en}.json             # 双语文案（demo 命名空间）
├── pages/
│   ├── home/index.uvue               # 首页（tab 1）
│   ├── mine/index.uvue               # 我的（tab 2）+ 登录入口
│   ├── login/index.uvue              # 登录页
│   └── demo/{components,form,request,utils,list}/index.uvue
├── scripts/
│   ├── verify-starter.mjs            # 路由 / 入口 / 双语 / 技能产物
│   ├── verify-uvue-css.mjs           # App 端 UCSS 红线
│   ├── verify-ux-usage.mjs           # ← 不在此处，随技能发货（.agents/skills/uview-pro-x/scripts/）
│   ├── verify-all.mjs                # 一键门禁（CI 与本地同一条）
│   ├── cleanup-plan.mjs              # 只读清理计划（8 个单元）
│   └── sync-skill.mjs                # 上游技能同步
├── store/{user,counter}.ts           # pinia setup store（user 持久化登录态）
├── utils/auth.ts                     # ensureLogin() 页面守卫
├── style/reset.scss
├── uni_modules/uview-pro-x/**        # 组件库全量副本（升级=整体替换）
├── App.uvue  main.ts  index.html  manifest.json
├── pages.json  theme.json  theme.ts  uni.scss
├── AGENTS.md                         # 给 AI 的工程约定
└── README.md
```

## 8 个页面

| 路由 | 内容 | 可抄什么 |
|---|---|---|
| `pages/home/index` | 品牌区（名称 / 标语 / 版本）+ `ux-notice-bar` + `ux-cell-group` 4 个入口（数据来自 `config/entries.ts`） | 列表页、入口卡片、文案走 `t()` |
| `pages/mine/index` | 用户区（登录态驱动）+ 主题切换（`ux-action-sheet`）+ 暗黑（`ux-switch`）+ 语言切换 + 版本 + 登录 / 退出 + `ux-toast` | 设置页、主题 / 暗黑 / 双语联动、命令式组件 ref 调用、登录入口 |
| `pages/login/index` | 无导航骨架 + 账号 / 密码输入 + 异步登录 + 错误提示 + 过期提示 | 登录页、`navbar=false`、异步提交与 loading、`navigateBack` 兜底 |
| `pages/demo/components/index` | `ux-button` / `ux-tag` / `ux-badge` / `ux-avatar` / `ux-switch` / `ux-empty` / `ux-steps` | 每页组件数 ≤ 8 的分组示范 |
| `pages/demo/form/index` | `ux-form` + `ux-form-item` + `ux-input` + `ux-picker` → 校验 → `ux-toast` | 表单规则、选择器回填、`validate()` 用法 |
| `pages/demo/request/index` | `useRequest` 三态（loading / error / 重试）+ 本地 mock 默认离线可跑 | 接口页三态骨架、mock 开关、错误重试 |
| `pages/demo/utils/index` | `$u.test.*` / `$u.color` / `$u.addUnit` / `$u.toStyle` / `$u.deepClone` / `$u.debounce` + pinia 计数 | 工具函数与全局状态的常见用法 |
| `pages/demo/list/index` | 分页状态机 + 下拉刷新（`onPullDownRefresh` 回到第一页）+ 滚到底自动加载（`onReachBottom`）+ `ux-loadmore` 三态（点击兜底 / 加载中 / 没有更多），失败可重试 | 下拉刷新与追加式翻页共存、错误不丢已加载数据、换真实接口时页面不改 |

页面统一写法（照抄即可）：

```vue
<template>
	<app-page :title="t('home.entriesTitle')">
		<text class="section-title">{{ t('home.entriesTitle') }}</text>
	</app-page>
</template>

<script setup lang="ts">
import { useLocale } from '@/uni_modules/uview-pro-x'

const { t } = useLocale('demo')
</script>
```

全局父组件 `components/app-page/app-page.uvue` 统一负责五件事：自定义导航栏（`ux-navbar` 主题渐变 + 可随语言变的标题）、16px 内容内边距、根节点主题 CSS 变量注入（换肤 / 暗黑联动）、可选自定义 tabBar（`ux-tabbar`）、无导航场景开关（`:navbar="false"`）。页面只需传参：`title` 必填，二级页加 `back`，tab 页加 `tabbar`，通栏页加 `:padded="false"`。

自定义 tabBar 的做法：`pages.json` 保留 `tabBar.list`（`uni.switchTab` 与「是否 tab 页」判定依赖它），运行时由 `ux-tabbar` 挂载时调 `uni.hideTabBar()` 隐藏原生 bar，再自绘带图标 / 高亮 / 底部安全区的 tabBar（`ux-tabbar` 自带占位，不遮内容）。

## 怎么写自己的页面

三件事就够了：

1. **新建页面**：在 `pages/` 下加 `xxx/index.uvue`，然后
   - `pages.json` 的 `pages` 加一项（`path` 不带扩展名）
   - 想让它出现在首页入口 → `config/entries.ts` 加一条（`path` 不带前导斜杠）
   - 文案 → `locales/lang/zh.json` 与 `en.json` 的 `demo` 下同步加
2. **写页面内容**：先查 `.agents/skills/uview-pro-x/references/api/ux-<组件名>.md` 卡片（属性 / 事件 / 插槽 / 类型一页俱全），再按 `references/spec/02`（TS）、`03`（UCSS）写
3. **收尾**：`node scripts/verify-all.mjs` 到 0 error

关键约定（`AGENTS.md` 里有完整版）：

- `useLocale('demo')` 固定实参，不自建命名空间
- 样式只写单 class 选择器，`display` 只用 `flex` / `none`，文字属性只写在 `<text>`
- 取色走 `$u-*` SCSS 变量或 `$u.color.*`，不硬编码色值
- 页面统一套 `<app-page>`，不要在页面里自己写导航栏 / `pageStyle`
- 行高用无单位倍数（建议 `1.4`），不要写死 px（`font-size` 可能由外部 prop 传入）

## 接自己的接口

两步：切环境、换接口函数。

### 1. 切环境

`config/env.ts` 是环境 → 配置的唯一映射：

```ts
export const ENV: EnvName = 'dev'   // dev / test / prod，发版前改成 'prod'

const ENV_CONFIGS: Map<EnvName, EnvConfig> = new Map<EnvName, EnvConfig>([
	['dev',  { baseURL: 'https://dev-api.example.com',  timeout: 15000 }],
	['test', { baseURL: 'https://test-api.example.com', timeout: 15000 }],
	['prod', { baseURL: 'https://api.example.com',      timeout: 15000 }]
])
```

`api/request.ts` 建实例时读 `currentEnv`（`BASE_URL` 也从这里来），**业务代码里不要再写域名**。

### 2. 换接口函数

`api/demo.ts` 给了两种写法：默认本地 mock（断网可跑三态），`fetchDemoListFromServer` 是真实调法。页面里用 `useRequest` 拿三态（照抄 `pages/demo/request/index.uvue`）：

```ts
const { loading, data, error, run, cancel } = useRequest<DemoItem[]>(
	(ctx) => request.get('/demo/list', null, { signal: ctx.signal }),  // signal 必须传下去
	{ immediate: true }
)
```

要点：

- `useRequest` 的 `immediate` 默认 **false**，想进页面就请求要显式写 `immediate: true`
- fetcher 必须把 `ctx.signal` 传给 http，否则 `cancel()` 无效
- 拦截器只在模块顶层注册**一次**，没有 eject；页面里别注册
- 多域名时不要用同一个实例，另建一个 `http.create`

## 登录与鉴权

闭环四段已经接好，只差把 mock 换成真实后端：

| 段 | 文件 | 做什么 |
|---|---|---|
| 登录接口 | `api/auth.ts` | `login()` 默认本地 mock（`admin` / `123456`）；后端就绪后改成 `loginFromServer()` |
| 登录态 | `store/user.ts` | `setLogin(token, nickname, avatar)` 写内存 + 本地存储；冷启动自动回填；`isLogin` 以 token 为准 |
| 请求鉴权 | `api/request.ts` | `injectToken` 每次请求实时读 token；401 时清态并 `reLaunch` 登录页 |
| 页面守卫 | `utils/auth.ts` | `ensureLogin()`：未登录跳登录页并返回 `false` |

受保护页面写法：

```ts
import { ensureLogin } from '@/utils/auth'

onLoad(() => {
	if (!ensureLogin()) return
	// 之后是受保护逻辑
})
```

- 二级页用 `redirectTo`（受保护页不留在栈里，登录后 back 能直接回上一页）。
- **tab 页不能用 `redirectTo` 跳非 tab 页**，tab 页鉴权请改用 `uni.navigateTo`，或像「我的」页那样先展示未登录态。
- 401 兜底只对「本地已有登录态」生效：登录接口自身返回 401 属于账号密码错误，不会触发跳转。
- 并发多个请求同时 401 时，3 秒内只处理一次，不会连着 `reLaunch`。
- 登录过期提示通过 `login_expired` 本地标记传给登录页，文案走 i18n，不在接口层硬编码。

## 清理示例（瘦身成自己的项目）

模板自带清理技能 `.agents/skills/starter-cleanup/`，流程是「先出计划 → 再删 → 跑到 0」。

```bash
# 1. 看计划（只读，不写盘）
node scripts/cleanup-plan.mjs --all
node scripts/cleanup-plan.mjs --unit login

# 2. 按计划删（人工 / AI 按 SKILL.md 执行）

# 3. 归零
node scripts/verify-all.mjs
```

8 个清理单元：

| 单元 | 删掉什么 | 保留什么 |
|---|---|---|
| `components` | `pages/demo/components/` + 注册 + 入口 + 文案 | — |
| `form` | `pages/demo/form/` + 注册 + 入口 + 文案 | — |
| `request` | `pages/demo/request/` + `api/demo.ts` + 注册 + 入口 + 文案 | **`api/request.ts`**（接自己的接口要用） |
| `utils` | `pages/demo/utils/` + 注册 + 入口 + 文案 | `$u` 工具能力本身 |
| `list` | `pages/demo/list/` + `api/list.ts` + 注册 + 入口 + 文案 | `api/request.ts`（业务实例） |
| `login` | `pages/login/` + `api/auth.ts` + `utils/auth.ts` + 注册 + 我的页登录入口 + 401 分支 | `config/storage.ts` 的 `TOKEN_KEY`（请求拦截器仍用） |
| `theme-locale-switch` | 「我的」页三个切换 + `main.ts` 的 locales/themes 收敛 + 可选删 `en.json` | `theme.ts` 文件（只裁数组） |
| `pinia-store` | `store/` + 两页的 store 用法 + `main.ts` 的 `createPinia` | — |

**不可删清单**（删了项目就废）见 `.agents/skills/starter-cleanup/references/keep-skeleton.md`：`App.uvue`、`main.ts`、`pages.json`、`theme.*`、`uni.scss`、`style/reset.scss`、`locales/index.ts`、`config/env.ts`、`config/storage.ts`、`api/request.ts`、两个 tab 页、登录页（做登录闭环时）、`uni_modules/uview-pro-x/**`、`.agents/skills/uview-pro-x/**`。

## 验证脚本

一条命令，CI 与本地一致：

```bash
node scripts/verify-all.mjs          # 0 error 才算完成
node scripts/verify-all.mjs --json   # 机器可读
node scripts/verify-all.mjs --skip-skill  # 技能未同步 / 离线时临时跳过第 3 项
```

| 项 | 查什么 |
|---|---|
| `verify-starter` | `pages.json` ↔ 文件双向一致、`tabBar` 项已注册、`config/entries.ts` 指向已注册路由、页面 `t()` 的 key 中英双语都存在、`useLocale` 实参只能是 `'demo'`；warn 孤儿文案键 / `UPSTREAM.json` 缺失 |
| `verify-uvue-css` | App 端 UCSS 红线（单 class 选择器、`display` 仅 flex/none、文字属性位置、禁 `lines`） |
| `verify-ux-usage` | `<ux-*>` 属性 / 事件 / 插槽用法（用 `uni_modules/uview-pro-x` 实装库比对） |

退出码 `0` = 全绿，`1` = 有 error。详见 `.agents/skills/starter-cleanup/references/verify.md`。

## 组件库升级

组件库是 `uni_modules/uview-pro-x/**` 的**全量副本**，升级就是整体替换：

1. 从上游 release 拿到新版 `uview-pro-x` 目录
2. 删除本仓库 `uni_modules/uview-pro-x/`，把新目录放进去（路径与文件名保持 `uni_modules/uview-pro-x/`）
3. `node scripts/verify-all.mjs` → 第 3 项会用新库比对页面用法，报错就按报错改页面
4. 新版若带 `manifest.json` 的 `name` / `version` 字段，确认没覆盖本模板的 `manifest.json`

**不要**「只留用到的组件」：库内部互相引用，删一个就连带断链。

## 技能自动同步

写作技能 `.agents/skills/uview-pro-x/` 是上游 [`uview-pro/skills`](https://github.com/uview-pro/skills) 的**镜像**，靠 GitHub Actions 自动跟进，不需要手动拷贝。

- **定时**：每周一 04:00（北京时间，cron `0 20 * * 0` UTC）
- **手动**：仓库 Actions 页面 → `Sync uview-pro-x skill` → Run workflow
- **流程**：`git clone --depth 1 --filter=blob:none --sparse` → `sparse-checkout set skills/uview-pro-x` → 内容哈希比对 → 覆盖写入 → `verify-all` 必须仍 0 error → 开 PR（分支 `chore/sync-uview-pro-x-skill`）
- **记录**：`.agents/skills/uview-pro-x/UPSTREAM.json`（`repo` / `ref` / `path` / `commit` / `syncedAt` / `fileCount` / `hash`）
- **无变化不落盘**：内容哈希与上游一致时脚本直接退出 0、不重写 `UPSTREAM.json`（否则每周定时会刷出只有时间戳变化的 PR）

本地手动跑同一条：

```bash
node scripts/sync-skill.mjs               # 同步
node scripts/sync-skill.mjs --check       # 只查是否落后（落后 exit 1，可挂 pre-commit）
node scripts/sync-skill.mjs --json        # 机器可读
```

- 想全自动合并：把 workflow 最后一步 `peter-evans/create-pull-request@v6` 换成 `git commit && git push`
- 托管在 Gitee / 内网（没有 Actions）：同一脚本挂平台计划任务或 Windows 计划任务，逻辑不变
- 若模板位于单仓子目录，把 workflow 顶部 `STARTER_DIR` 改成 `uview-pro-x-starter`

## 发版前检查

打包前逐项过一遍（表里都是模板刻意留空、必须自己填的）：

| 项 | 改哪里 |
|---|---|
| 环境切生产 | `config/env.ts` → `ENV = 'prod'`，三套域名换成真实地址 |
| 版本号 | `config/app.ts` 的 `APP_VERSION` + `manifest.json` 的 `versionName` / `versionCode`（两处手改，脚本不代劳） |
| 应用标识 | `manifest.json` 的 `appid`（App 端 DCloud appid）、`mp-weixin.appid`（当前未配） |
| 图标 / 启动图 | `manifest.json` → `app.distribute.icons` / `app-android.distribute.icons`（当前为空，不填打包会报警告或拿默认图） |
| 域名白名单 | 微信小程序后台的 request 合法域名；App 端若走 HTTP 需开明文传输 |
| 权限 / 隐私政策 | Android、鸿蒙按平台补齐，应用市场审核会查 |
| 鸿蒙打包 | 本模板未内置 `harmony-configs/`，首次打鸿蒙包时由 HBuilderX 生成，再补签名与 SDK 版本 |
| 门禁 | `node scripts/verify-all.mjs` → 0 error |
| 真机回归 | 登录 → 切主题 / 暗黑 / 语言 → 请求示例三态 → 分页列表演示下拉刷新 + 触底加载 → 杀进程重进看登录态是否回填 |

## 常见问题

**Q：`App.uvue` 的 `onError` 能兜住 Promise 拒绝吗？**
A：不能。它只收同步来源的错误（渲染、事件、生命周期、`setup()`、侦听器）；`onUnhandledRejection` 在 App（Android / iOS / 鸿蒙）不回调，只有 H5 / 小程序可用。所以请求错误统一在 `api/request.ts` 收口，页面里的异步调用自己 `catch`（`useRequest` 已经把错误放进 `error`）。

**Q：为什么没有 `package.json`？**
A：模板不含构建期依赖，组件库走 `uni_modules`，脚本是零依赖 `.mjs`。加 `package.json` 只会让「装依赖」变成多余步骤。

**Q：H5 端口为什么要 9020？**
A：`manifest.json` 的 `web.devServer.port` 固定为 9020，避免和其他 demo（如 hello-uview-pro-x）抢端口。改这个值时 `AGENTS.md` 也一并改。

**Q：怎么切开发 / 测试 / 生产环境？**
A：改 `config/env.ts` 的 `ENV` 常量（`'dev'` / `'test'` / `'prod'`）。`api/request.ts` 建实例时读 `currentEnv`，全站生效，不要在业务代码里写域名。

**Q：登录态重启后还在吗？**
A：在。`store/user.ts` 在 `setLogin` / `logout` 时同步写本地存储，store 首次被使用时回填；`isLogin` 以 token 为准，不依赖昵称。

**Q：接口返回 401 会怎样？**
A：已登录状态下收到 401 → 清登录态 → `reLaunch` 到登录页并提示「登录已过期」；3 秒内只处理一次。未登录时（比如登录接口本身）返回 401 不跳转，避免把用户困在登录页。

**Q：怎么让某个页面必须登录才能进？**
A：在页面 `onLoad` 里写 `if (!ensureLogin()) return`（`utils/auth.ts`）。二级页可用 `redirectTo`，tab 页要改用 `navigateTo`。

**Q：下拉刷新怎么接？**
A：三步：① `pages.json` 的该页 `enablePullDownRefresh: true`；② 页面脚本里 `onPullDownRefresh(() => refresh())`（页面生命周期自动注入，不用 import）；③ 成功后和失败后**都要**调 `uni.stopPullDownRefresh()`，否则顶部指示器一直转。`pages/demo/list` 的 `refresh()` 把 `page` 重置为 1、用第一页数据替换 `items`，与触底追加靠 `loading` / `refreshing` 互为守卫。注意：鸿蒙 vapor 当前 dts 把 `onPullDownRefresh` 标为不支持（`unixVaporVer: "x"`），所以那页给了一个 `#ifdef APP-HARMONY` 的手动刷新入口；等官方支持后删掉这段即可。

**Q：`pages/demo/list` 滚到底是怎么自动加载的？**
A：用页面级生命周期 `onReachBottom`（`pages.json` 里该页配了 `onReachBottomDistance: 100` 提前触发）。App 端 `app-page` 的 `scroll-view` 不设固定高度（默认高度 = 子元素高度之和），滚动发生在页面层，所以页面事件就是三端统一通道，不需要给 `scroll-view` 绑 `@scrolltolower`。内容不满一屏时不会触发，因此保留底部 `ux-loadmore` 点击；点击和自动加载走同一个 `loadNext()`，`loading` 守卫防重复，失败后 `hasMore` 不变、再滑到底或点一下就是重试。

**Q：改了 `.agents/skills/uview-pro-x/` 里的东西怎么没了？**
A：那是上游镜像，每次同步整体覆盖。要改规范请到上游仓库提；本地只管 `starter-cleanup`（不会被同步）。

**Q：`verify-starter` 报「文案 key 缺失」怎么办？**
A：`locales/lang/zh.json` 与 `en.json` 的 `demo` 下必须同时存在该 key。补一边没补另一边就会报（这是刻意的，防止漏翻）。

**Q：切到英文后顶部导航标题和 tabBar 还是中文？**
A：本模板的导航栏与 tabBar 都是**自绘组件**（`app-page` 里的 `ux-navbar` / `ux-tabbar`），文案直接取 `t('tabbar.home')` 这类 key，切语言即时生效。`pages.json` 的 `navigationBarTitleText` / `tabBar.list[].text` 是原生导航 / 原生 tabBar 的静态文案，本模板已用 `navigationStyle: custom` + `uni.hideTabBar()` 屏蔽，不影响界面；但 `tabBar.list` 不能删（`uni.switchTab` 与「是否 tab 页」判定依赖它）。

**Q：`ux-avatar` 只给 `text` 不传 `bg-color` 为什么看不见？**
A：组件 `bgColor` 默认值为 `transparent`，而文字色固定白色 → 白字白底。文字头像必须写 `bg-color="var(--u-type-primary, #2979ff)"`（带兜底的 CSS 变量，跟随主题）。

**Q：`ux-notice-bar` 横向模式为什么看起来文案重复？**
A：`mode="horizontal"` 会渲染两份相同文案做无缝跑马灯，短文案在宽屏下会把两份都显示出来。模板首页因此用 `mode="vertical"`（竖向轮播，`list` 放 2 条）。另：竖向模式下组件库没有把 `autoplay` 透传给内部 swiper（库缺陷，默认 2000ms 轮播不受影响），要暂停用 `play-state="paused"`。

**Q：想只要单页（不要 tabBar）？**
A：删 `pages.json` 的 `tabBar` 段与 `pages/mine/index.uvue`，把 `pages` 的第一项换成你的首页；把 `components/app-page/app-page.uvue` 的 `tabbarList` 裁到只剩一项（`ux-tabbar` 至少两项，单页就直接删 `<ux-tabbar>` 与 `tabbar` prop 分支），页面上的 `tabbar` 属性一并去掉。跑 `verify-all` 收尾。

**Q：App 端白屏 / 报错？**
A：先看 `.agents/skills/uview-pro-x/references/spec/05-cross-platform.md` 的三端红线与症状表；再看 UCSS 是不是碰了红线（`verify-uvue-css` 会拦）。App 端编译需要 HBuilderX 5.31+ 与对应基座。
