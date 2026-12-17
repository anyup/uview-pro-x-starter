# 验证与收口（verify）

> 只有一条收尾命令：`node scripts/verify-all.mjs`。CI 与本地是同一条，不搞两套。
> 全部是秒级静态检查，零依赖、零编译、不启 dev server。

## 一、三个验证项

| 顺序 | 脚本 | 查什么 | 典型耗时 |
|---|---|---|---|
| 1 | `scripts/verify-starter.mjs` | 路由 ↔ 文件双向、tabBar、entries、双语 key、`useLocale` 实参、技能产物 | < 1s |
| 2 | `scripts/verify-uvue-css.mjs` | App 端 UCSS 红线（`display` 仅 flex/none、组合选择器禁用、文字属性位置等） | < 1s |
| 3 | `.agents/skills/uview-pro-x/scripts/verify-ux-usage.mjs pages --lib uni_modules/uview-pro-x` | `<ux-*>` 属性 / 事件 / 插槽用法，用实装库比对 | 1~2s |

## 二、常用命令

```bash
# 全量门禁（收尾必跑）
node scripts/verify-all.mjs

# 机器可读（CI 摘要 / 自己 grep）
node scripts/verify-all.mjs --json

# 技能还没同步 / 离线时临时跳过第 3 项
node scripts/verify-all.mjs --skip-skill

# 单独跑某一项（改哪块跑哪块，快）
node scripts/verify-starter.mjs
node scripts/verify-uvue-css.mjs
node .agents/skills/uview-pro-x/scripts/verify-ux-usage.mjs pages --lib uni_modules/uview-pro-x
```

退出码：`0` = 全绿；`1` = 有 error。**warn 不算失败但要在汇报里说清楚**。

## 三、`verify-starter` 检查项与修法

| # | 检查 | 报错信息大致长什么样 | 怎么修 |
|---|---|---|---|
| ① | `pages.json` 每个 `pages[].path` 都有对应 `.uvue` | `路由已注册但文件不存在：pages/demo/xxx/index` | 要么补文件，要么删 `pages.json` 该项 |
| ② | `pages/**/index.uvue` 全部已注册 | `页面文件未在 pages.json 注册：pages/xxx/index` | 在 `pages.json` 的 `pages` 里加一项 |
| ③ | `tabBar.list` 每项已注册且 `text` 非空 | `tabBar 项未注册 / text 为空` | 改 `pagePath` 指向真实路由，补 `text` |
| ④ | `config/entries.ts` 的 `path` 已注册，`titleKey`/`descKey` 双语存在 | `entry 指向未注册路由` / `entry 文案 key 缺 en` | 删该入口对象，或补注册 + 补双语 |
| ⑤ | 页面 `t('a.b')` 在 zh 与 en 的 `demo` 下都存在 | `文案 key 缺失：demo.xxx（zh/en 其一或无）` | 两边语言包同步补键（或删掉那个 `t()` 调用） |
| ⑥ | 页面 `useLocale(..)` 实参只能是 `'demo'` | `useLocale 实参必须为 'demo'，收到 'xxx'` | 改回 `useLocale('demo')`；页面有 `t()` 却没 `useLocale` 也会报 |
| ⑦ | warn：孤儿 `demo.*` 键、zh/en 配对不同、`UPSTREAM.json` 缺失或字段不全 | `warn: 孤儿文案键 demo.form.xxx` | 删掉没页面对应的键；技能产物 warn → 跑 `node scripts/sync-skill.mjs` |

`--json` 时的结构：`{ "errors": [...], "warnings": [...] }`，可直接喂给 CI 摘要。

## 四、`verify-uvue-css` 红线速查

| 症状 | 原因 | 修法 |
|---|---|---|
| `不允许的组合选择器` | 写了 `.a .b` / `.a > .b` / `.a.b` | 拆成单 class，或用 `:class` 在模板里组合 |
| `display 只允许 flex / none` | 写了 `display: block / inline-block / grid` | 用 `flex` + `flex-direction` 表达 |
| 文字属性不在 `<text>` 上 | `font-size` / `color` / `line-height` 写给了 `<view>` | 移到 `<text>` 的样式里（App 端 `view` 不支持文字属性） |
| `禁止 lines 属性` | 用了 `lines` | 用 `max-lines`（App）+ H5 侧 `-webkit-line-clamp` 双轨 |
| 选择了非 class 选择器 | `#id` / `text` / `*` | 只允许单 class |

## 五、`verify-ux-usage` 报错怎么处理

它的 error 都是「属性 / 事件 / 插槽名跟实装库对不上」。处理顺序：

1. 打开 `.agents/skills/uview-pro-x/references/api/ux-<组件名>.md` 卡片，看该属性的**准确名字与取值**
2. 改页面，别改卡片、别改库源码
3. 重跑同一条命令到 0

常见坑（模板里已经避开的，改页面时别踩回去）：

- `ux-toast` 没有 `v-model`，文案字段是 `title`（不是 `message`）：`toastRef.value?.show?.({ title, type })`
- `ux-notice-bar` 没有 `text`，用 `:list="stringArray"`
- `ux-cell-item` 没有 `is-link`，`arrow` 才是右侧箭头开关
- `ux-switch` 的事件是 `@change(value: boolean | number | string)`

## 六、清理后的自检清单（人工过一遍）

- [ ] `node scripts/verify-all.mjs` 0 error
- [ ] `node scripts/cleanup-plan.mjs --unit <刚删的单元>` 里「将删文件」全部标成「当前不存在，跳过」，说明真删干净了
- [ ] 首页 4 个入口中，删掉的示例不再出现（`config/entries.ts` 已同步）
- [ ] zh 与 en 的键集合一致（`verify-starter` 的 ⑤ 会拦，肉眼再扫一眼 `entries.*` 有没有半删）
- [ ] `main.ts` 若去掉了 pinia / 多语言 / 多主题，对应 import 也一并删了（死代码检查）
- [ ] 没有残留 `pages/demo/*` 空目录（空目录不影响编译，但看着脏）

## 七、H5 冒烟（按需，不做默认动作）

模板 `manifest.json` 里 `web.devServer.port` 固定 **9020**，HBuilderX「运行到浏览器」后访问 `http://localhost:9020`。

只在改动涉及运行期行为（路由、tabBar、页面逻辑）且用户明确要求时才做，逐页确认：

1. `#/pages/home/index` — 4 个入口能跳
2. `#/pages/mine/index` — 主题 / 暗黑 / 语言切换即时生效，toast 能弹
3. `#/pages/demo/components/index` — 按钮 / 标签 / 徽标 / 头像 / 开关 / 空状态 / 步骤条正常
4. `#/pages/demo/form/index` — 空提交报校验、正确提交弹成功
5. `#/pages/demo/request/index` — 加载 → 成功；打开 mock 失败 → 错误态 → 重试
6. `#/pages/demo/utils/index` — `$u` 各工具与 pinia 计数正常
7. `#/pages/demo/list/index` — 首屏 10 条 → 下拉刷新回到第一页 → 滚到底自动追加 → 翻完显示「没有更多」（内容不满一屏时点底部 `ux-loadmore` 也能加载）

App 端（安卓 / iOS / 鸿蒙）编译与真机表现由用户在 HBuilderX 验证，脚本不做。