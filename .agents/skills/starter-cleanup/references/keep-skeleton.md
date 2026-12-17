# 不可删清单（keep-skeleton）

> 删任何东西前先过一遍本页；命中清单 = 立刻停手。
> 本页只列「为什么不能删」和「删了会怎样」，具体删法见 `units.md`。

## 一、工程骨架（删了编译不过）

| 路径 | 作用 | 删了会怎样 |
|---|---|---|
| `App.uvue` | 应用入口组件、`style/reset.scss` 引入、App 端双击退出 | 编译失败 / 全局样式全丢 |
| `main.ts` | `createSSRApp` + pinia + `uViewProX` 注册（locale、theme） | 组件库命令式 API（`$u.toast` 等）全部失效，页面白屏 |
| `index.html` | H5 入口 HTML | H5 端跑不起来 |
| `manifest.json` | 应用名 / appid / 版本 / 各端配置 / 端口 9020 | 无法编译打包 |
| `pages.json` | 路由表 + `easycom` + `tabBar` + `globalStyle` | **全项目瞬间无路由**；`easycom.custom` 一删 `<ux-*>` 全部要手写 import |
| `theme.json` | `pages.json` 里 `@变量` 的取值来源（浅色 / 深色两套） | 导航栏 / tabBar / 背景色引用不到变量，编译期报错 |
| `theme.ts` | `main.ts` 注册的主题数组 | 编译报模块不存在；要单主题就**裁数组**，不要删文件 |
| `uni.scss` | `$u-*` 主题 SCSS 变量 | 页面里所有 `$u-primary` 之类变量失效 |
| `style/reset.scss` | 全局重置样式 | 排版与盒子模型全乱 |
| `locales/index.ts` | 语言包聚合导出（`zhCN` / `enUS`） | `main.ts` import 失败 |

## 二、组件库本体（删了全项目废）

| 路径 | 作用 |
|---|---|
| `uni_modules/uview-pro-x/**` | `ux-*` 组件源码、`libs`（hooks / request / utils）、全局 `$u`、类型定义 |

- 升级方式：整体**替换**这个目录，见 `README.md`「组件库升级」。
- 绝不允许「只留用到的组件」局部删：内部组件互相引用，`libs/index.ts` 统一导出，删一个就断链。

## 三、上游技能镜像（删了门禁失效 + 手改会被覆盖）

| 路径 | 作用 |
|---|---|
| `.agents/skills/uview-pro-x/**` | 写作技能（`spec/` 规范、`recipes/` 配方、`api/` 组件卡片、`scripts/verify-ux-usage.mjs`） |

- `verify-all.mjs` 第 3 项直接调用该目录的 `scripts/verify-ux-usage.mjs`；缺了会直接失败。
- **不要手改**：它是 `scripts/sync-skill.mjs` 从上游镜像下来的，下次同步整体覆盖（含 `UPSTREAM.json`）。
- 想改写作规范 → 去上游仓库提，本地不落笔。

## 四、两个 tab 页与入口

| 路径 | 作用 | 删了会怎样 |
|---|---|---|
| `pages/home/index.uvue` | tabBar 第 1 项 | `tabBar.list` 指向不存在页面，启动即崩 |
| `pages/mine/index.uvue` | tabBar 第 2 项 + 登录入口 | 同上；登录闭环也失去入口 |
| `pages/login/index.uvue` | 登录页（401 兜底 `reLaunch` 的目标） | `api/request.ts` 的 401 跳转找不到页面；删它要同时删登录链（见 `units.md` 的 `login` 单元） |
| `pages.json` 的 `tabBar` 段 | 底部两个 tab 的文案与配色 | 删了就没有 tab 结构（要做单页项目时才删，并同时删上面的页面） |
| `pages.json` 的 `easycom.custom` | `^ux-(.*)` 自动解析 | 每个 `<ux-*>` 都要手写 import，不建议删 |

## 五、配置与文案底座

| 路径 | 说明 |
|---|---|
| `config/app.ts` | 应用名 / 版本号常量，首页与「我的」页展示用；删了那两页引用报错 |
| `config/env.ts` | 环境 → `baseURL` / `timeout` 的唯一映射；`api/request.ts` 建实例时读它，删了请求层与登录链都断 |
| `config/storage.ts` | 本地存储 key 统一出口（`token` / `user_profile` / `login_expired`）；请求拦截器与用户 store 共用 |
| `config/entries.ts` | 首页入口的**唯一数据源**；可以删单个入口对象，**不要删文件**（首页 `v-for` 依赖它） |
| `locales/lang/zh.json` | 中文语言包；可删里面的组，不要整份删（`useLocale('demo')` 会取不到 key） |
| `api/request.ts` | 业务请求实例 + 具名拦截器（`injectToken` / `unwrapResponse` / `handleResponseError`）；401 统一回登录页 |
| `api/auth.ts` | 登录接口（mock + `loginFromServer`）；接真实后端改这里 |
| `utils/auth.ts` | 受保护页面的 `ensureLogin()` 守卫 |

## 六、清单外但等同不可删的

- `scripts/` 下 5 个脚本：`verify-starter` / `verify-uvue-css` / `verify-all` / `cleanup-plan` / `sync-skill`。删任何一个都会让门禁与清理计划失效。
- `.github/workflows/sync-skill.yml`：技能自动同步 + 同步后跑门禁。
- `.agents/skills/starter-cleanup/**`：本技能自身（本地权威）。

## 判断口诀

删之前问三句：

1. **它在 `manifest.json` / `pages.json` / `main.ts` 里被引用吗？** 是 → 先改引用点。
2. **它是「示例」还是「骨架」？** `pages/demo/*` 是示例；`pages/home`、`pages/mine`、`uni_modules`、`.agents/skills/uview-pro-x` 是骨架。
3. **删完 `node scripts/verify-all.mjs` 还能 0 error 吗？** 不能 → 说明碰了不可删的东西，回退那一步。