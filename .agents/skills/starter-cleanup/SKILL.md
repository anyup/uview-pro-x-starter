---
name: "starter-cleanup"
description: "uview-pro-x-starter 模板的清理与瘦身技能（本地权威，不参与自动同步）——把 6 页启动模板裁剪成用户自己的项目：按清理单元删除示例页、form、request、utils、主题语言开关、pinia store，并同步收口 pages.json 注册、config/entries.ts 入口、locales 双语键，删完跑 verify-all 到 0 error。触发词：清理示例、瘦身成自己的项目、删掉请求示例、删掉表单示例、去掉示例页、模板裁剪、只留首页和我的。"
---

# starter-cleanup（模板清理与瘦身）

> **本技能是「从 uview-pro-x-starter 里删东西」的唯一权威入口。**
> 写页面 / 写 TS / 写 UCSS / 选组件 / 接接口 / 配主题的规范**不在本技能**，去 `.agents/skills/uview-pro-x/`（上游镜像，随仓库自动同步）。

## 适用场景

- 用户说「清理示例」「瘦身成自己的项目」「删掉请求示例」「只留首页和我的」「把演示页都去掉」
- 用户想基于模板开始自己的业务，需要一份「删哪些文件、改哪些注册点、哪些文案变孤儿」的清单
- 不适用：从零写页面、改组件库源码、写 TS/UCSS 写法 → 那些去 `uview-pro-x` 技能

## 强制机制

1. **先出计划，再动手**：任何删除之前必须跑 `node scripts/cleanup-plan.mjs --unit <name>`（或 `--all`），把「将删文件 / 需改注册点 / 将变孤儿文案键」摆给用户确认。
2. **一处权威**：清理单元矩阵写在 `scripts/cleanup-plan.mjs` 的 `UNITS` 与 `references/units.md`，两边必须一致；改一边就要改另一边。
3. **不可删清单优先**：删任何东西前先过一遍 `references/keep-skeleton.md`，命中即停。
4. **删完必须归零**：`node scripts/verify-all.mjs` 必须 0 error、0 warn 才算完成；脚本报什么就改什么，不许「先这样吧」。
5. **不做 git 写操作**：不 `add` / 不 `commit` / 不 `push` / 不 `tag`，改动留在工作区由用户处理。

## 5 步流程（固定顺序）

**第 1 步 读清单**
读 `references/units.md`：确认用户要删的单元名（`components` / `form` / `request` / `utils` / `theme-locale-switch` / `pinia-store`），以及每个单元的耦合面与删除顺序。

**第 2 步 跑计划**
```
node scripts/cleanup-plan.mjs --all            # 看全部 6 个单元
node scripts/cleanup-plan.mjs --unit request   # 只看要删的那个
node scripts/cleanup-plan.mjs --unit request --json   # 机器可读
```
把输出里的「将删文件 / 需改注册点 / 将变孤儿文案键 / 风险」复述给用户，确认后再删。

**第 3 步 按固定顺序删**
顺序不能乱（先删使用方，再删被引用方）：
1. **页面**：删 `pages/demo/<unit>/`（`theme-locale-switch` / `pinia-store` 无整页，改为改页面）
2. **pages.json**：删对应 `pages` 项（`tabBar.list` 里的 home / mine **不动**）
3. **config/entries.ts**：删对应入口对象（否则首页点进去是空路由）
4. **locales/lang/{zh,en}.json**：删对应组（`components` / `form` / `request` / `utils` / `list` / `entries.*`），zh 与 en 必须同步删，键集合保持一致
5. **辅助文件**：`api/demo.ts`、`api/list.ts`、`store/counter.ts`、`store/`、`theme.ts` 按 `references/units.md` 的区别处理（`api/request.ts`、`theme.ts` 默认保留）

**第 4 步 跑到 0**
```
node scripts/verify-all.mjs
```
- `verify-starter` 报 error → 通常是「路由还在但文件没了」或「entries 还指向已删路由」或「文案键只剩单语」，按 `references/verify.md` 的对照表修
- `verify-uvue-css` 报 error → 改动页面时碰了 UCSS 红线，按 `references/verify.md` 修
- `verify-ux-usage` 报 error → `<ux-*>` 用法不对，去 `uview-pro-x` 技能查 `references/api/ux-<name>.md` 卡片

**第 5 步 汇报**
给用户三段：① 删了哪些文件 / 注册点 / 文案键；② `verify-all` 结果（几项通过、剩余 warn 是什么）；③ 下一步建议（接自己的接口改 `api/request.ts` 的 `BASE_URL`、改 `config/app.ts` 的应用名版本号、改 `pages.json` 导航标题）。

## 禁止清单

- 禁止删 `uni_modules/uview-pro-x/**`（组件库本体，删了全项目编译不过）
- 禁止删 `.agents/skills/uview-pro-x/**`（上游镜像，手改会被下次同步覆盖，且 `verify-all` 第 3 项依赖它）
- 禁止删 `App.uvue` / `main.ts` / `index.html` / `manifest.json` / `pages.json` / `theme.json` / `theme.ts` / `uni.scss` / `style/reset.scss` / `locales/index.ts`
- 禁止删 `pages/home/index`、`pages/mine/index`（tabBar 两项，删了 tabBar 直接崩）
- 禁止手改 `UPSTREAM.json`（同步脚本生成）
- 禁止在清理时顺手「重构」用户已有业务代码；只做删除与注册点收口
- 禁止用 `rm -rf` 式整目录删除绕过计划；逐个单元按计划删

## 分工

| 要做的事 | 去哪 |
|---|---|
| 删示例 / 瘦身 / 收口注册点 | **本技能** |
| 写 / 改页面、选组件、TS、UCSS、请求实例、主题、i18n、pinia | `.agents/skills/uview-pro-x/`（`references/spec/` + `references/recipes/` + `references/api/`） |
| 查 `<ux-*>` 属性 / 事件 / 插槽 | `.agents/skills/uview-pro-x/references/api/ux-<name>.md` |
| 写法门禁 | `node scripts/verify-all.mjs`（第 3 项内部调用技能的 `verify-ux-usage.mjs`） |

## references 索引

| 文件 | 职责 |
|---|---|
| `references/units.md` | 6 个清理单元的耦合面矩阵、删除顺序、风险点 |
| `references/keep-skeleton.md` | 不可删清单与「删了会怎样」 |
| `references/verify.md` | 三个验证脚本用法、error/warn 修复对照、H5 冒烟 |