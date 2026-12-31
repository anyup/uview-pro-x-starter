# uview-pro-x references 手册

## 本手册是什么

指导在**任意 uni-app x 项目**中，使用 `uview-pro-x` 组件库编写页面。覆盖链路：

```
工程最小集（spec/11 / recipe-new-project）→ 安装接入 → 页面脚本（TS）→ 页面样式（UCSS / 主题）→ 原生基础组件（spec/12）与 ux-* 组件使用 → 三端兼容
多语言国际化（spec/06）与多主题 / 暗黑模式（spec/07）为跨环节能力，按需查阅；
HTTP 请求（spec/08 + recipe-http-instance）与 pinia 状态管理（spec/09）为可选配套能力；
自定义图标字体（spec/10）在项目自带 iconfont 时按需查阅；
条件编译查 recipe-conditional-compile，文本省略查 recipe-text-ellipsis；
出问题先看 troubleshooting/README.md 分流（App 端崩溃走 crash-app.md → known-signatures.md）。
```

## 权威源与优先级

1. **组件库源码** `uni_modules/uview-pro-x`（install API / `$u` / hooks / 各组件属性定义）——**源码可读时**为最终事实源
2. **API 快照卡片** `api/`（89 个公开组件属性/取值/事件/v-model/插槽/类型定义，随技能发货）——**源码不可读（加密）时即权威**
3. 本手册 `spec/`（按主题拆分，一个主题一个文件）
4. 本手册 `recipes/`（照抄写法）
5. 本手册 `troubleshooting/`（排障分流与崩溃签名）
6. 经验

**API 数据源细则**（A+B 双保险）：

- 写任何 `<ux-*>` 前先查 `api/ux-<name>.md` 卡片（卡上没有的写法不猜）；写完后必须跑 `node scripts/verify-ux-usage.mjs <页面>`（<ux-*> 用法）与 `node scripts/verify-x-rules.mjs <页面>`（框架级静态红线），均至 0 error。
- 卡片与 `api/model.json` 快照由 `scripts/gen-api-cards.mjs` 在**组件库源码可读时**一次生成、随技能发货（组件库改动后：`scripts/update-api.mjs` 一条命令重生成，流程见 `api/README.md`）；校验器默认零源码依赖（源码加密的项目全功能可用）。
- 源码可读的项目可传 `--lib <路径>` 现场比对实装库：版本/指纹不一致会提示「快照过旧」，此时**以实装库为准**并按 `api/README.md`「快照更新与版本升级流程」重生成；源码不可读时自动回退内置快照。
- 任何结论与权威源冲突时，以权威源为准。

> 本手册只描述**消费侧**正确用法，不描述组件库内部实现。
> 自增长约定：新踩坑 / 新写法新增独立文件并在下表登记，不并入既有文件。

## 文件索引

| 文件 | 定位 |
|---|---|
| `api/README.md` | 组件 API 卡片索引：89 个公开组件 → 卡片；含快照再生成与版本升级流程 |
| `spec/01-install-and-setup.md` | 安装与接入：插件市场导入、easycom、main.ts 注册、样式接入、install 选项全表 |
| `spec/02-page-script-ts.md` | 页面脚本：组合式写法、TS 类型陷阱 ❌/✅、模板绑定规则、页面生命周期 |
| `spec/03-page-style-ucss.md` | 页面样式：UCSS 红线、布局陷阱、文本省略双轨、主题变量表、暗黑模式 |
| `spec/04-component-usage.md` | 组件使用约定、全量组件速查表（按 7 类）、$u 工具与 hooks 速查、常用示例 |
| `spec/05-cross-platform.md` | 条件编译宏（权威清单）、三端红线表、症状→修法速查 |
| `spec/06-i18n-locale.md` | 多语言国际化：语言包注册（传入即注册全集）、useLocale API、默认语言优先级、16 个组件内置文案联动 |
| `spec/07-theme-dark-mode.md` | 多主题与暗黑模式：主题注册四形态、ThemeColor token、暗色板自动生成、useTheme API、cssVars 页面联动 |
| `spec/08-request-http.md` | HTTP 请求库：http 实例模型、拦截器链、错误与取消、上传下载、useRequest 三态与红线 |
| `spec/09-pinia-store.md` | pinia 状态管理：uni-app x 内置 3.0.4、main.ts 挂载、setup store、storeToRefs、持久化与红线 |
| `spec/10-custom-icon.md` | 自定义图标字体：static 字体 + App.uvue @font-face + registerIconFont 登记码点表、码点直传、三端排查 |
| `spec/11-project-setup.md` | 工程最小集：两条起点（空白工程 / starter 先 `cleanup-starter-x` 裁剪）、pages.json / App.uvue / main.ts / manifest.json 字段语义与最小示例 |
| `spec/12-basic-components.md` | 原生基础组件速查：view / text / scroll-view / image / input / textarea / button 的 uni-app x 写法规则（仅收已核实的写法） |
| `recipes/README.md` | 配方索引与 recipe-first 规则 |
| `recipes/recipe-page-scaffold.md` | 最小页面脚手架（注册 + 骨架 + 主题绑定） |
| `recipes/recipe-page-scroll.md` | 三端滚动监听与返回顶部绑定 |
| `recipes/recipe-http-instance.md` | 业务请求实例：api/request.ts + 拦截器 + 页面 useRequest |
| `recipes/recipe-new-project.md` | 空白工程 0→1：起点选择 → manifest / pages.json / uni.scss / main.ts → 首屏 → 跑门禁 |
| `recipes/recipe-conditional-compile.md` | 常用条件编译宏写法：宏速查表 + 7 个场景配方 + 平台能力缺失隔离模板 |
| `recipes/recipe-text-ellipsis.md` | 文本截断 / 省略照抄做法（单行 / 多行 / 横向 flex，与 `spec/03` 互链） |
| `troubleshooting/README.md` | 排障入口：按症状（编译 / 样式 / 三端 / 崩溃）分流到对应 spec 或校验器 |
| `troubleshooting/crash-app.md` | App 端崩溃取证（logcat 三行 + dump 路径）、最小复现与二分隔离、报障材料模板 |
| `troubleshooting/known-signatures.md` | 已知 App 崩溃签名速查（公开压缩版，其余回链 `spec/05` 红线） |

## 自包含声明

本技能（`uview-pro-x/`）可整体复制到任意使用 uview-pro-x 的 uni-app x 项目中独立使用。约定：

- 所有导入以 `@/uni_modules/uview-pro-x` 为前缀
- `<ux-*>` 组件依赖 easycom 免导入（接入见 `spec/01`）
- 不依赖任何特定宿主工程的目录、脚本或约定
- API 卡片与模型快照（`api/`）随技能发货；校验器 `scripts/verify-ux-usage.mjs` 默认只读技能内置数据，零源码依赖、零第三方依赖（Node ≥ 18）；`scripts/verify-x-rules.mjs` 只扫页面 `.uvue` 源码，同样零依赖
