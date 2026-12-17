# 清理单元矩阵（units）

> 权威副本：本文件与 `scripts/cleanup-plan.mjs` 的 `UNITS` 常量必须一致；改一边就改另一边。
> 用 `node scripts/cleanup-plan.mjs --unit <name>` 拿当前仓库的真实计划（会标注文件是否真的存在、路由是否真的登记）。

## 单元总览

| 单元名 | 一句话 | 删掉后项目还剩什么 | 典型触发语 |
|---|---|---|---|
| `components` | 组件示例页 | 首页 / 我的两页 + 表单、请求、工具三页（如未删） | 「组件示例不用了」 |
| `form` | 表单示例页 | 其余示例页 | 「表单我自己写」「删掉表单示例」 |
| `request` | 请求示例页 + mock 数据 | `api/request.ts`（业务实例）保留 | 「删掉请求示例」「不用 mock」 |
| `utils` | 工具示例页 | `$u` 工具仍可用（那是库能力，不是示例） | 「工具示例页删掉」 |
| `list` | 分页列表示例页 | `api/request.ts`（业务实例）保留 | 「列表我自己写」「不用分页样例」 |
| `login` | 登录闭环（登录页 + 接口 + 守卫 + 持久化） | 无登录态的纯浏览型项目 | 「不需要登录」「先不接账号体系」 |
| `theme-locale-switch` | 主题 / 暗黑 / 语言切换 | 单主题 + 单语言的最简项目 | 「只留一种主题」「不要英文」「不要暗黑」 |
| `pinia-store` | pinia 状态（user / counter） | 无全局状态的纯页面项目 | 「不要 pinia」「昵称写死」 |

## 单元详情

### 1. `components` — 组件示例页

- **删文件**：`pages/demo/components/`（1 个 `.uvue`）
- **改注册点**：`pages.json` 删 `pages/demo/components/index`；`config/entries.ts` 删对应入口对象
- **孤儿文案**：`demo.components.*`、`demo.entries.componentsTitle`、`demo.entries.componentsDesc`（zh 与 en 同步删）
- **风险**：entries 没删时首页会跳到不存在的路由（`verify-starter` 会拦）
- **删除顺序**：页面 → pages.json → entries.ts → locales

### 2. `form` — 表单示例页

- **删文件**：`pages/demo/form/`
- **改注册点**：同 `components` 的四个位置（路由 + 入口 + 两组文案）
- **孤儿文案**：`demo.form.*`、`demo.entries.formTitle`、`demo.entries.formDesc`
- **风险**：表单示例是 `FormRule` / `PickerOption` 类型唯一的现实用法样例；删页后若项目里再无表单，页面里的相关类型 import 随之消失是正常的，不用去补
- **删除顺序**：页面 → pages.json → entries.ts → locales

### 3. `request` — 请求示例页

- **删文件**：`pages/demo/request/`、`api/demo.ts`
- **改注册点**：`pages.json` 删 `pages/demo/request/index`；`config/entries.ts` 删入口
- **孤儿文案**：`demo.request.*`、`demo.entries.requestTitle`、`demo.entries.requestDesc`
- **保留**：`api/request.ts` —— 这是**业务请求实例**（`http.create` + 具名拦截器），接自己的接口还要用，只需改 `BASE_URL`、`injectToken` 里的取 token 逻辑
- **风险**：`api/request.ts` 与 `api/demo.ts` 名字相近，**不要整目录删 `api/`**
- **删除顺序**：页面 → `api/demo.ts` → pages.json → entries.ts → locales

### 4. `utils` — 工具示例页

- **删文件**：`pages/demo/utils/`
- **改注册点**：`pages.json` 删路由；`config/entries.ts` 删入口
- **孤儿文案**：`demo.utils.*`、`demo.entries.utilsTitle`、`demo.entries.utilsDesc`
- **注意**：`$u.test` / `$u.color` / `$u.addUnit` / `$u.toStyle` / `$u.deepClone` / `$u.debounce` 是**组件库能力**，删示例页不影响它们继续可用，只是没有现成抄法了
- **和 `pinia-store` 重叠**：`demo.utils.counterTitle/increment/decrement/reset/countText` 属计数器卡片，一起删 `pinia-store` 更干净
- **删除顺序**：页面 → pages.json → entries.ts → locales（重叠键随 `pinia-store` 一起清）

### 5. `list` — 分页列表示例页

- **删文件**：`pages/demo/list/`、`api/list.ts`
- **改注册点**：`pages.json` 删 `pages/demo/list/index`；`config/entries.ts` 删入口
- **孤儿文案**：`demo.list.*`、`demo.entries.listTitle`、`demo.entries.listDesc`
- **保留**：`api/request.ts`（页面里的 `fetchListPageFromServer` 只是真实调法示例）
- **风险**：`api/list.ts` 与 `api/request.ts` 名字相近，**不要整目录删 `api/`**
- **删除顺序**：页面 → `api/list.ts` → pages.json → entries.ts → locales

### 6. `login` — 登录闭环

- **删文件**：`pages/login/`、`api/auth.ts`、`utils/auth.ts`
- **改注册点**：`pages.json` 删 `pages/login/index`
- **改页面**：`pages/mine/index.uvue` 删 profile 的 `@click`、登录/退出按钮，以及 `displayName` / `profileSubtitle` / `primaryActionText` 等 computed（昵称改回常量）
- **改请求层**：`api/request.ts` 删 `redirectToLogin` 与 `handleResponseError` 里的 401 分支，连同对 `store/user` 与 `config/storage` 的 import
- **改 store**：`store/user.ts` 删 `token` / `setLogin` / `logout` 与本地存储读写，只留只读昵称
- **孤儿文案**：`demo.login.*`（整个组）、`demo.mine.loginPrompt/loginSubtitle/login/logout/logoutTitle/logoutConfirm/logoutDone`
- **保留**：`config/storage.ts` 的 `TOKEN_KEY` 若仍被请求拦截器使用就留着（只删 `LOGIN_EXPIRED_KEY`）
- **风险**：这是一条跨三层（页面 / 请求 / store）的链路，按下面顺序删，每步跑 `verify-all` 都能定位漏项
- **删除顺序**：页面使用方（mine → login 页）→ `api/auth.ts` 与 `utils/auth.ts` → `pages.json` → `api/request.ts` → `store/user.ts` → locales

### 7. `theme-locale-switch` — 主题 / 暗黑 / 语言切换

- **删文件**：**不删文件**；`theme.ts` 只做裁剪（保留基线项 `{ name: BASE_THEME_NAME, color: {} }`）
- **改页面**：`pages/mine/index.uvue` 删「主题 / 暗黑 / 语言」三个 `ux-cell-item` 与两个 `ux-action-sheet`，同时删掉 `themeTips` / `localeTips` / `darkOn` / `themeLabel` / `localeLabel` 等 computed 与 `useTheme` 相关 import
- **改 `main.ts`**：`locale.locales` 只留 `zhCN`（或只留 `enUS`），`themes` 只留基线项
- **删文件（可选）**：不再需要英文时删 `locales/lang/en.json`，**同时**去掉 `main.ts` 里的 `enUS` import
- **孤儿文案**：`demo.mine.themeLabel`、`demo.mine.darkLabel`、`demo.mine.localeLabel`、`demo.mine.themeSheetTitle`、`demo.mine.localeSheetTitle`
- **风险**：`theme.ts` 被 `main.ts` 直接 import，**不要删文件**；要单主题就裁数组；删了 `en.json` 却留着 `enUS` import 会直接编译报错
- **删除顺序**：先改 `main.ts`（locale/themes 收敛）→ 再改 `pages/mine` → 再裁 `theme.ts` → 最后删 `en.json` 与文案

### 8. `pinia-store` — pinia 状态

- **删文件**：`store/`（`user.ts` + `counter.ts`）
- **改页面**：`pages/demo/utils/index.uvue` 删计数器卡片；`pages/mine/index.uvue` 把昵称改成常量（如 `config/app.ts` 里的名字）或删掉 user store 用法
- **改 `main.ts`**：删 `import { createPinia }` 与 `app.use(createPinia())`
- **孤儿文案**：`demo.utils.counterTitle/increment/decrement/reset/countText`
- **风险**：`createPinia()` 必须在任何 store 使用前注册；删 store 时若 `main.ts` 还留着 `app.use(createPinia())` 不报错但成了死代码，一起删干净
- **删除顺序**：先改两个页面去掉 store 用法 → 再删 `store/` → 最后清 `main.ts` 注册

## 组合清理建议

| 用户目标 | 建议组合 | 备注 |
|---|---|---|
| 只要一张白纸 | `--all` 八单元 | 表单一并删，`FormRule` 相关 import 自然消失 |
| 保留请求能力、删演示 | `components form utils` | `api/request.ts` 留下接自己的接口 |
| 中英文二选一 | `theme-locale-switch` 的部分步骤 | 只改 `main.ts` 的 locales、删 `en.json`，主题保留 |
| 不要登录态 | `login` | 删完 request 层不再做 401 兜底，鉴权逻辑要自己在页面处理 |
| 不要全局状态 | `pinia-store` + `utils` | 计数器文案两组一起清 |

## 固定删除顺序（跨单元通用）

```
页面目录 → pages.json 注册 → config/entries.ts 入口 → locales/lang/{zh,en}.json 组 → 辅助文件（api/store/theme.ts）
```

理由：先删使用方再删被引用方，中间每一步都能跑 `node scripts/verify-all.mjs`（会立刻报出「注册了但文件不存在」「入口指向未注册路由」「键只剩单语」），不会出现删到一半项目跑不起来又找不到原因。