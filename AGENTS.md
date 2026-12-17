# AGENTS.md — uview-pro-x-starter 工程约定

> 给 AI / 新人的最短上手说明。只写「必须遵守、写错就要返工」的约定；细节去 `.agents/skills/`（两个技能是唯一权威）。

## 1. 技术栈与环境

| 项 | 值 |
|---|---|
| 框架 | uni-app x（Vue 3 `<script setup>` + Vapor 渲染） |
| 语言 | **TypeScript**（`vapor-default-script-lang: ts`）；不是 UTS 版 |
| 组件库 | uview-pro-x **2.x**，内置全量副本 `uni_modules/uview-pro-x/`，easycom 前缀 `ux-*` |
| 状态 | pinia（`store/` 下 setup store） |
| 样式 | SCSS + **UCSS 子集**（App 端限制，见 §4） |
| 语言包 | 应用层 `locales/lang/{zh,en}.json` 的 `demo` 命名空间 |
| 构建工具 | HBuilderX **5.31+**（必须，低版本编译不了 Vapor / TS 模板） |
| Node | 20+，**仅**用于 `scripts/*.mjs`；项目无 `package.json`、无 npm 依赖 |
| H5 端口 | **9020**（`manifest.json` → `web.devServer.port`；别改成常见 8080/5173） |
| AppID | `manifest.json` 的 `appid` 刻意留空（模板不绑定应用）；运行到 App / 小程序前在 HBuilderX 里获取，只跑 H5 可不填 |

## 2. 门禁（唯一收尾命令）

```bash
node scripts/verify-all.mjs      # 0 error 才算完成；warn 允许但要在汇报里说明
```

三项：`verify-starter`（路由/入口/双语/技能产物）+ `verify-uvue-css`（UCSS 红线）+ `verify-ux-usage`（`<ux-*>` 用法，随技能发货）。

- 只改一处时跑对应单项即可（例如只改页面样式 → `node scripts/verify-uvue-css.mjs`）。
- `--skip-skill` 仅用于技能尚未同步 / 离线，**不许**当默认姿势。
- 不启 dev server 做「冒烟」除非用户明确要求跑 H5。
- 不做任何 git 写操作（add / commit / push / tag 一律由用户做）。

## 3. 页面约定（写新页面前必读）

1. **语言**：`const { t } = useLocale('demo')` —— 实参**只能**是 `'demo'`，不自建命名空间；key 带组前缀（`t('home.entriesTitle')`），zh / en 同步加。
2. **页面骨架**：所有页面用全局父组件 `<app-page :title="t('...')">`（`components/app-page/app-page.uvue`）包住内容。导航栏、16px 内容内边距、主题 CSS 变量注入（`$u.toStyle(cssVars)`）由它统一负责，页面里**不要**再写 `pageStyle` / `.page` 根样式。二级页加 `back`，tab 页加 `tabbar`，通栏页加 `:padded="false"`，登录页这类不需要导航的场景加 `:navbar="false"`（此时用 `ux-status-bar` 自己撑状态栏）。
3. **组件**：`ux-*` 走 easycom 自动解析，不手写 import 组件；写之前查 `.agents/skills/uview-pro-x/references/api/ux-<name>.md` 卡片，卡上没有的属性不猜。
4. **取色**：`$u-*` SCSS 变量或 `$u.color.*`，**不硬编码色值**。
5. **文字头像必须传 `bg-color`**：`ux-avatar` 的 `bgColor` 默认是 `transparent`，而文字色是白色 → 不传就是「白字白底 = 看不见」。写法：`bg-color="var(--u-type-primary, #2979ff)"`（跟随主题，带兜底色）。
6. **`ux-steps` 的 `current` 是包含式下标**：`index <= current` 全算已完成（显示对勾），所以 `current` 等于最后一项时三步会全一样；要演示「已完成 / 未完成」就给 `current = list.length - 2` 或更小。
7. **注册三件套**（新页面必做，缺一个 `verify-starter` 就报）：
   - `pages.json` → `pages` 加 `{ path }`（不带扩展名）
   - 要上首页 → `config/entries.ts` 加 `{ path, titleKey, descKey }`（`path` **不带前导斜杠**）
   - `locales/lang/{zh,en}.json` 的 `demo` 下同步加 key
8. **每页组件数 ≤ 8**：模板刻意保持轻量，别把示例页堆成文档站。
9. **tabBar**：自定义 tabBar 由 `<app-page tabbar>` 内的 `ux-tabbar` 渲染（文案 `tabbar.home` / `tabbar.mine`，图标用内置 `home` / `account`），组件挂载时调 `uni.hideTabBar()` 隐藏原生 bar。`pages.json` 的 `tabBar.list` 仍要保留（`uni.switchTab` 与「是否 tab 页」判定依赖它，每项只需 `pagePath`，不写 `text`），新增 tab 页时两处同步加。

## 4. UCSS 红线（App 端，写错 H5 能跑 App 崩）

| 红线 | 说明 |
|---|---|
| 选择器 | 只允许**单 class**（`.a`）；禁 `.a .b`、`.a > .b`、`.a.b`、`#id`、标签、`*` |
| `display` | 只允许 `flex` / `none`；禁 `block` / `inline-block` / `grid` |
| 文字属性 | `font-size` / `color` / `line-height` 等只写在 `<text>` 的 class 上，**不给 `<view>`** |
| 省略号 | 禁 `lines`；App 用 `max-lines`，H5 用 `-webkit-line-clamp`（双轨注释说明） |
| 其他 | 禁 `float`、`position: fixed` 的复杂嵌套；动画优先 `transition` |
| 间距 | App 端不支持 flex 的 `gap`；行内多个元素的间距用包裹 `<view class="row-item">` + `margin-right`（不能给 `ux-*` 加 `class`） |
| 行高 | 文字行高用相对字号的**无单位倍数**（建议 `1.4`），不要写死 px（`font-size` 可能由外部 prop 传入）；`line-height: 1` 会裁掉汉字字身与 g/y 降部，叠容器 `overflow: hidden` 时更明显 |

细节与症状对照：`.agents/skills/uview-pro-x/references/spec/03-page-style-ucss.md`。

## 5. TS 陷阱（uni-app x 编译器限制）

- 不用 `Number()` / `String()` / `parseInt()` 强转 → 用字面量类型提取或显式类型标注
- 判空用 `!= null`（同时挡 `null` 与 `undefined`），不要只写 `!== undefined`
- `v-for` 的 index 传参要标 `as number`
- `v-for` 子项内**禁**读源数组（App 端响应式限制）
- Vue API（`ref` / `computed` / `watch` / `onMounted`）**自动注入，不要 import**
- 页面生命周期（`onLoad` / `onReachBottom` / `onPageScroll` 等）同样**自动注入，不要 import**；滚动加载用页面级 `onReachBottom`（`pages.json` 配 `onReachBottomDistance`），别给 `app-page` 的 `scroll-view` 绑 `@scrolltolower`——它不设固定高度、滚动发生在页面层。**模板不提供页面级下拉刷新**（H5 编译期关闭、鸿蒙 vapor 不回调，跨端表现不一致）
- `JsonObject` 用于动态对象（如 toast options、表单 model）；具名类型从 `@/uni_modules/uview-pro-x` 导入（`FormRule` / `PickerOption` / `ActionSheetTips` / `StepsListItem` 等）

完整表：`.agents/skills/uview-pro-x/references/spec/02-page-script-ts.md`。

## 6. 接口与状态

- 请求统一走 `api/request.ts` 的业务单例（`http.create` + 具名拦截器 `injectToken` / `unwrapResponse` / `handleResponseError`）；**页面里不建实例、不改 defaults、不注册拦截器**（拦截器无 eject，只注册一次）。
- **环境**：`baseURL` / `timeout` 只从 `config/env.ts` 取，切环境改 `ENV` 常量（`dev` / `test` / `prod`）；**不在业务代码里写域名**。
- **登录态**：`store/user.ts` 自己持久化（`TOKEN_KEY` / `USER_KEY`），`isLogin` 以 token 为准；`api/request.ts` 在 401 时清登录态并 `reLaunch` 到登录页（并发 401 3 秒内只处理一次，未登录时的 401 视为账号密码错误不跳转）。
- **页面守卫**：uni-app x 没有全局路由守卫，受保护页在 `onLoad` 里写 `if (!ensureLogin()) return`（`utils/auth.ts`，二级页用 `redirectTo`；tab 页不能用它，改 `navigateTo`）。
- 页面三态用 `useRequest<T>((ctx) => ..., { immediate: true })`，fetcher **必须**把 `ctx.signal` 传给 http，`immediate` 默认 false。
- **全局错误兜底**在 `App.uvue` 的 `onError`（日志 + 非生产环境提示 3 秒一次）；接监控上报加这一处。App 端不回调 `onUnhandledRejection`，异步错误在调用处 `catch`，别指望全局钩子。
- 跨页状态用 pinia setup store；`createPinia()` 在 `main.ts` 里必须先于任何 store 使用。

## 7. 两个技能的分工（别混用）

| 技能 | 位置 | 干什么 |
|---|---|---|
| `uview-pro-x` | `.agents/skills/uview-pro-x/` | **写**：页面、选组件、TS/UCSS、请求、主题、i18n、pinia、三端排查；含 `references/api/` 卡片与 `scripts/verify-ux-usage.mjs` |
| `starter-cleanup` | `.agents/skills/starter-cleanup/` | **删**：清理示例、瘦身、收口 `pages.json` / `entries.ts` / locales；含 `references/{units,keep-skeleton,verify}.md` |

- 工作区根 `.agents/skills/starter-cleanup/SKILL.md` 是**薄壳指针**，正文只在本目录维护一处。
- 清理流程固定 5 步：读 `units.md` → `node scripts/cleanup-plan.mjs --unit <name>` → 按「页面 → pages.json → entries → locales → 辅助文件」删 → `verify-all` 到 0 → 汇报。

## 8. 同步产物与不可手改

| 路径 | 性质 |
|---|---|
| `.agents/skills/uview-pro-x/**` | 上游 [`uview-pro/skills`](https://github.com/uview-pro/skills) 镜像，`scripts/sync-skill.mjs` 覆盖写入，**手改会被下次同步丢弃** |
| `.agents/skills/uview-pro-x/UPSTREAM.json` | 同步记录（repo / ref / path / commit / syncedAt / fileCount / hash），脚本生成，勿改 |
| `uni_modules/uview-pro-x/**` | 组件库全量副本，升级=整体替换，**不许只留用到的组件** |

- 自动同步：`.github/workflows/sync-skill.yml`（每周一 04:00 北京时间 + 手动触发）→ 同步 → `verify-all` 必须仍 0 error → 开 PR。
- 本地核对：`node scripts/sync-skill.mjs --check`（落后 exit 1）。
- 要改写作规范 → 去上游仓库提，本地不落笔。

## 9. 目录职责速查

| 路径 | 职责 |
|---|---|
| `config/app.ts` | 应用名 / 版本号常量（首页与「我的」展示） |
| `App.uvue` | 应用生命周期（双击返回退出）+ 全局错误兜底（`onError`） |
| `config/env.ts` | 环境 → `baseURL` / `timeout` 映射（切环境改 `ENV`） |
| `config/storage.ts` | 本地存储 key 统一出口（`token` / `user_profile` / `login_expired`） |
| `config/entries.ts` | 首页入口的**唯一数据源**（可删单条，不删文件） |
| `api/request.ts` | 业务请求实例 + 具名拦截器；401 统一回登录页 |
| `api/auth.ts` | 登录接口（mock 默认可用 + `loginFromServer`） |
| `api/list.ts` | 分页示例接口（mock 默认可用 + `fetchListPageFromServer`） |
| `api/demo.ts` | 示例接口（本地 mock；`cleanup-plan --unit request` 会一并删） |
| `utils/auth.ts` | `ensureLogin()` 页面守卫（受保护页 `onLoad` 调用） |
| `store/` | pinia store（`user` 持久化登录态 / `counter`） |
| `pages/login/index.uvue` | 登录页（`navbar=false` + `ux-status-bar`） |
| `locales/lang/*.json` | 双语文案，zh / en 键集合必须一致 |
| `theme.ts` | 主题数组（基线 + `green`），`main.ts` 注册；单主题就裁数组 |
| `theme.json` | `pages.json` 的 `@变量` 取值来源（浅色 / 深色） |
| `scripts/` | 5 个零依赖脚本：`verify-starter` / `verify-uvue-css` / `verify-all` / `cleanup-plan` / `sync-skill` |

## 10. 交付前自检

- [ ] `node scripts/verify-all.mjs` → 0 error
- [ ] 新页面已在 `pages.json` 注册；上了首页就同步了 `config/entries.ts`
- [ ] 新增文案在 `zh.json` 与 `en.json` 都存在
- [ ] 页面套了 `<app-page>`（`title` 必传；二级页 `back`；tab 页 `tabbar`；无导航页 `:navbar="false"`）
- [ ] 受保护页面有 `ensureLogin()`；新增接口没写死域名
- [ ] 没有硬编码色值、没有组合选择器、没有给 `<view>` 写文字属性
- [ ] 没改 `.agents/skills/uview-pro-x/**`、没改 `uni_modules/uview-pro-x/**`
- [ ] 没做 git 写操作