# 05 三端兼容与避错

## 条件编译宏（权威清单）

uni-app x 可用平台宏：

| 宏 | 命中平台 |
|---|---|
| `APP` | App 全平台（Android / iOS / HarmonyOS） |
| `APP-ANDROID` / `APP-IOS` / `APP-HARMONY` | 指定 App 平台 |
| `MP` | 全部小程序 |
| `MP-WEIXIN` 等 | 指定小程序 |
| `WEB` | H5 |

**禁止**：

- 使用旧宏 `APP-PLUS`（uni-app x 中无效）
- 用 `#ifndef APP-NVUE` 表达「非 App」（nvue 概念不适用于 uni-app x）→ 应写 `#ifndef APP`

三处均可条件编译，语法不同：

```vue
<!-- 模板 -->
<!-- #ifdef APP -->
<scroll-view>...</scroll-view>
<!-- #endif -->

<script setup lang="ts">
// 脚本
// #ifdef APP
// App 专属逻辑
// #endif

// 页面生命周期不加条件编译：onPageScroll 页面层三端都可用，
// 但必须写在页面脚本里（小程序编译期靠它给页面挂滚动钩子）
onPageScroll((e) => {
    setScrollTop(e.scrollTop);
});
</script>

<style lang="scss">
/* 样式 */
/* #ifndef APP */
min-height: 100vh;
/* #endif */
/* #ifdef APP */
flex: 1;
/* #endif */
</style>
```

一般场景优先用平台级宏（`APP` / `MP` / `WEB`）；仅当确实只针对单一平台时才用细分宏。需要多平台时用 `||` 组合（如 `#ifdef MP-WEIXIN || MP-BAIDU`）。

## 三端红线速查

写页面时逐条自查；每条红线对应「错误 → 正确」：

| # | 场景 | ❌ 错误写法 | ✅ 正确写法 |
|---|---|---|---|
| 1 | 文字样式 | 在 `<view>` 上写 `font-size` / `color` / `font-weight` / `line-height` | 写到 `<text>` 上（或直接使用 `ux-text`） |
| 2 | display | `display: block` / `inline` / `inline-block` | App 端仅支持 `flex` / `none`；纵向用 `flex-direction: column` |
| 3 | 满屏高度 | 直接写 `min-height: 100vh` | `/* #ifndef APP */ 100vh /* #endif */` + `/* #ifdef APP */ flex: 1 /* #endif */` |
| 4 | 滚动监听 | 在页面里手写 `#ifdef` 分端注册，或把 `onPageScroll` 写进 `.ts` / hook | 用 `usePageScroll()`，但 `onPageScroll((e) => setScrollTop(e.scrollTop))` 必须留在**页面脚本**里：页面层三端可用、组件内不触发，小程序编译期靠页面文件里这次调用挂钩子 |
| 5 | 空值 | `undefined` | `null` 或 `''` |
| 6 | 条件判断 | `if (list)` 真值判断 | `if (list != null)` 等显式布尔表达式 |
| 7 | 数组读取 | `arr[i]` 无边界判断 | `if (i >= 0 && i < arr.length)` 后再读 |
| 8 | v-for 子项动态绑定 | 绑定中读取源数组（`list.length` 等） | 派生字段落到数据层（`item.last`），模板只读 item 自身 |
| 9 | 数字/字符串转换 | `Number(x)` / `String(x)` | `parseInt(x)` / `$u.toNumber(x)` / `x.toString()` |
| 10 | 定时器 | `let t` 无类型；销毁不清理 | `let t: number \| null = null`；`onUnload` 中 `clearTimeout(t!)` |
| 11 | watch getter | `watch(() => x.value, ...)` | `watch((): boolean => x.value, (v: boolean) => ...)`（显式类型） |
| 12 | 多行省略 | 样式写 `lines: 2` | `<text :max-lines="2">` + `#ifndef APP` 写 `-webkit-line-clamp`（见 `spec/03`） |
| 13 | 选择器 | 标签 / ID / 属性 / 通配选择器；后代 / 子代 / 兄弟组合（`.a .b`、`.a > .b`） | 仅**单个 class** 选择器（App 端 UCSS 限制，组合选择器编译期报 `Invalid selector`）；状态样式改同节点多 class |
| 14 | 对象字面量 | 内联类型 `let u: { name: string }` | `type User = {...}` 后再用 |
| 15 | 双向绑定 | `v-model:model-value="x"` | 默认模型 `v-model="x"`；命名模型 `v-model:show="x"` |
| 16 | 动态属性 | `title="{{ x }}"` | `:title="x"` |
| 17 | 页面主题联动 | 页面根节点未绑定 `cssVars` | 根节点 `:style="cssVarsStyle"`（见 `spec/03`） |
| 18 | custom-class 样式 | 写在 scoped 样式中 | 写非 scoped 页面样式，确保命中组件内部节点 |
| 19 | 横向滚动 | 横向 `<scroll-view direction="horizontal">` 只写 `direction` 就以为能滚（App 端内容主轴默认 column，唯一子内容被拉成可视宽） | 滚动模式下给 scroll-view 补 `/* #ifdef APP */ flex-direction: row`，内容层再补 `flex-shrink: 0`；非滚动模式**不要**加（那里靠 `width: 100%` 均分） |
| 20 | 原生组件配色 | 直接依赖 `picker-view` 自带的蒙层/指示器颜色（小程序、App 跟系统深色模式，H5 写死白色，均不跟应用主题） | 用 `mask-style` / `indicator-style` 按 `$u.color.*` 内联接管：MP+H5 可叠两层渐变；App 的 `background-image` 只支持单层三参数渐变，上下蒙层拆到 `mask-top-style` / `mask-bottom-style`，指示器还要 `background-color: transparent` 清掉自带高亮底色 |
| 21 | 点击事件 | `@tap` | `@click` / `@click.stop`（部分小程序端 tap 与 click 并存，一次点击派发两次） |
| 22 | 平台能力缺失 | 互补宏 `#ifdef A \|\| B` / `#ifndef A \|\| B` 二分，无能力分支静默 `return` | 「平台分支置顶 + `return`」隔离；无能力分支必须回传失败事件（如 `choose-fail`），选择类入口加防重入锁在 `complete` 解锁 |
| 23 | 默认插槽承载 | `<text><slot /></text>` 直接用 `<text>` 包裹 `<slot />`（微信小程序渲染层不支持，插槽内容失去响应） | 小程序端用 `#ifdef MP` 的 `<view>` 承载 `<slot />`，纯文字兜底另起 `<text v-else>`；非小程序可保留 `<text>` 包裹以继承字号/颜色 |
| 24 | 具名作用域插槽浮层 | 插槽内依赖 `width: 100%` / `flex: 1`，父级浮层 `flex-direction: row` + `align-items: center` | 小程序会给具名作用域插槽外包一层按内容定宽的 `uni__inherit_flex_box_style`，插槽内只剩绝对定位元素时宽度塌成 0；`#ifdef MP` 浮层改 `flex-direction: column; align-items: stretch`，App/H5 保持横排居中，插槽高度用固定值 |
| 25 | 越界装饰 | 子元素 `position: absolute` + `left/right: 100%` 或负偏移，父级靠默认 `overflow` | 三端 `view` 默认 `overflow: hidden`（H5 演示工程 `reset.scss` 全局放开会掩盖问题）；在定位基准节点与 `flex: 1` 列节点都显式 `overflow: visible`，组件不依赖使用方 reset |
| 26 | 百分比高度链 | 子级写 `height: 100%` 依赖父级定高（常见于插槽内容、按钮区想做等高铺满） | App 端父级高度未显式给出时 `100%` 退化为内容高度，出现灰底塌陷/不居中（H5 正常）；改为固定高度（如 `68px`）并 `align-items: center` 居中 |
| 27 | 图标与配色 token | 按语义自造图标名（如 `message`）；自定义样式里写死色值或直接取 `$u.color.*` 喂给字符串形参 / `return` 到 `string` | 图标名以 `ux-icon.ts` 的 `fontData` 为准（聊天类为 `chat` / `chat-fill`），颜色传主题名或 `$u.strOr($u.color.xxx)`（返回 `string` 与形参均需包）；样式里的语义色用 `$u-bg-*` / `$u-main-color` 等 `$u-*` 变量，暗黑自动联动 |
| 28 | 原生输入控件暗黑底色 | H5 暗黑模式下给原生 `<input>` / `<textarea>` 只靠外层 `$u-bg-white` 控底色，宿主节点不声明背景 | H5 内置样式给 `uni-input` / `uni-textarea` 宿主固定白底（仅系统 `prefers-color-scheme: dark` 时变灰，不跟应用 CSS 变量主题）；宿主元素所挂的类显式补 `background-color: transparent;`，由外层根节点用 `$u-*` 变量控底色（`ux-input` / `ux-textarea` / `ux-search` 已内置） |
| 29 | 同页多实例测量 | 依赖 `v-for` ref 调 `getBoundingClientRectAsync()` 取几何（支付宝端 ref 编译成 `scopeId` + 下标固定 id，同页多实例重复，页面级查询命中首个实例） | 测量节点绑实例唯一 `:id`（`$u.guid(8)` 前缀）；`#ifdef MP-ALIPAY` 用 `uni.createSelectorQuery().select('#' + id).boundingClientRect().exec()` 取宽高，其余端保留 `getBoundingClientRectAsync()`；测得 `> 0` 才回写 |
| 30 | 类覆盖内联边框 | 内联 `border-width: 1px` 简写后再靠 class（如 `--no-border-right`）写 `border-right-width: 0` 去边 | 内联优先级高于 class，去边无效导致相邻项双线；静态 `border-width` / `border-style` 放 class（`--bordered` 声明在 `--no-border-right` 之前），内联只留动态 `border-color` |
| 31 | Boolean 三态继承 prop | 类型收窄成 `boolean` 后省略 `withDefaults` 默认值，或访问处用 `if (props.xxx)` 真值判断 | 未传要保留第三态（继承父级 / 自动）时：类型只写 `boolean`，`withDefaults` 显式写 `xxx: undefined`（UTS 侧 `null`）作哨兵，访问处 `val != null` 判空；不传 = 继承，直接写属性 = true，`:xxx="false"` = 显式关闭（Vue 对无 `default` 的 Boolean prop 会把未传值转成 `false`） |
| 32 | 绝对定位铺满层测量 | 测量绝对定位铺满层（`position: absolute` / `fixed` + 四边 0）的尺寸来算网格或铺展范围，`fixed` 也去测该层矩形 | 绝对层在容器内由内容撑开、在支付宝端几何接口返回值不可靠（`fixed` 常测到 0）；容器模式改测流内根节点（`#ifdef MP-ALIPAY` 页面级 `selectorQuery` 按实例唯一 id 查询），`fixed` 直接取 `uni.getWindowInfo()` 的窗口宽高；铺满层显式写 `width / height`；测得无效不覆盖已有值并有限补测（3 次 × 100ms），卸载清定时器 |
| 33 | 微信小程序过渡动画 | 微信小程序端声明 `transition`（含 `transition: all`） | 用 `/* #ifndef MP-WEIXIN */` 包裹 `transition` 声明，H5/App 保留：鸿蒙微信真机与原生组件（input 等）共存时卡顿明显（页面能显示但约 3 秒无法滑动） |
| 34 | 关键帧动画 `@keyframes` / `animation` | 只给小程序补动画时宏写窄成 `#ifdef MP-WEIXIN`；`animation` 时长不写单位；动画节点加 `flatten`；`animation` 与 `@keyframes` 分处不同宏域 | 小程序补动画宏用 `#ifdef MP`（写窄会让支付宝端两头落空）；`animation` 声明与 `@keyframes` 定义**同一宏域**；时长必须带单位（`300ms`）；动画节点不加 `flatten`；App 端 `@keyframes` 需 `manifest.json` 开 `vapor: true` + HBuilderX ≥ 5.31（VDOM 模式不播） |
| 35 | hover-class 按压反馈 | `hover-class` 反馈类不带 `!important`，而根节点有内联 `background-color` | 反馈类声明必须带 `!important`（内联背景优先级高于类：H5/小程序按 CSS 级联内联必赢，App 仅 class 中 `!important` 可覆盖内联）；类放 scoped 也能生效，与作用域无关 |
| 36 | 页面根容器底色 / 限高 | 根容器不设主题底色与限高，短页面在小程序端露系统色条带；或去改 `pages.json` / `theme.json` | 根容器写 `background-color: $u-bg-color` + `/* #ifndef APP */ min-height: 100vh; /* #endif */`（App 用 `flex: 1`；根节点是 scroll-view 时保持原 `flex: 1` 不另限高）；`pages.json` / `theme.json` 是编译期静态值只跟系统，运行期切不动，不要靠改它们修主题 |

## 症状 → 修法速查

| 症状 | 根因 | 修法 |
|---|---|---|
| App 端文字大小/颜色不生效 | 样式写在了 `<view>` 上 | 移到 `<text>` |
| App 端布局错乱、元素挤在一行 | `display`/`flex-direction` 使用不当 | `display: flex` + 显式 `flex-direction` |
| App 端省略号不出现 | 只写了 CSS `line-clamp` | 补 `<text :max-lines>`（双轨写法） |
| H5 / 小程序端省略号不出现 | 只写了 `max-lines` | 补 `#ifndef APP` 的 `-webkit-line-clamp` 一套 |
| 长文本挤走相邻图标/按钮 | 文本节点未允许收缩 | 文本 `flex-shrink: 1` + `min-width: 0`；相邻元素 `flex-shrink: 0` |
| App 端满屏高度失效 | 用了 `100vh` | 条件编译改用 `flex: 1`（父级需为 flex 且有高度） |
| 小程序端滚动距离恒为 0 | 把 `onPageScroll` 注册写进了 `.ts` / hook / 组件，小程序编译期没在页面文件里看到这次调用 | 注册行写到页面 `<script setup>` 里，回调里调 `setScrollTop(e.scrollTop)` |
| 编译报错：条件表达式不是布尔 | 真值判断 | 改显式比较（`!= null` / `== true`） |
| 编译告警 possibly null | 可空类型未收窄 | 判空分支或非空断言 `!` |
| 编译告警 `Type 'string \| null \| undefined' is not assignable to type 'string'.`（如 `computed((): string => $u.color.tipsColor)`、`if (…) return $u.color.error;`） | `$u.color.*` 声明为可空（`string \| null \| undefined`），而返回值 / 三元落点是 `string` | 返回值也包 `$u.strOr($u.color.xxx)` 单参收窄（`return $u.strOr($u.color.error);`），每个分支单独包；不用 `as string` / `!`；见 component-writer `spec/03-theme-color.md` |
| 编译告警 `Argument of type 'string \| null \| undefined' is not assignable to parameter of type 'string'`（常见于 `$u.hexToRgba($u.color.bgWhite, 0.95)`） | `$u.color.*` 声明为可空（`string \| null`），`hexToRgba` 等形参是 `string` | 取色先过 `$u.strOr($u.color.bgWhite, '#ffffff')`（双参：令牌 + 兜底色，单参等于没兜底）；要交付 CSS 字符串时用 `createStyle()` 逐键赋值再 `$u.toStyle(style)`，不裸手拼样式串（见 component-writer `recipe-dynamic-style`） |
| 编译报错：类型不匹配 | string/number 混用 | `$u.toNumber` / `toString()` / `as` 断言 |
| 运行崩溃（偶发、原生层） | v-for 子项动态绑定读源数组 | 派生字段落数据层 |
| 数组相关运行异常 | 越界读取 | 边界判断；v-for index 传参 `as number` |
| 传给组件的 `custom-class` 样式不生效 | 类写在 scoped 样式里 | 移到非 scoped 页面样式 |
| App 端横向 scroll-view 不滚、末位内容被截断（H5 正常） | scroll-view 内层默认 `flex-direction: column`，唯一子内容在交叉轴被拉成可视宽 → 内容宽=可视宽，可滚范围恒为 0 | 滚动模式加 `#ifdef APP { flex-direction: row }`，内容层加 `flex-shrink: 0`；非滚动模式保持 column |
| 系统深色 + 应用亮色时 picker/select 候选列表被压黑、指示器边框消失；暗色主题下 H5 蒙层发白 | `picker-view` 的蒙层与指示器颜色由各端内置实现绘制，不读应用主题（小程序/App 跟系统深色模式，H5 固定白色渐变 + 浅灰线） | 见红线 20：`mask-style` / `indicator-style` 按主题色接管；App 蒙层拆 `mask-top/bottom-style` 并清掉指示器底色 |
| App 选中行是一条灰色高亮带，小程序只有上下两条线 | App 指示器自带高亮底色，其它端没有 | `indicator-style` 里补 `background-color: transparent; background-image: none;`，只保留下发边框 |
| 模板里 `<ux-xxx>` 未解析/报错 | easycom 未配置 | pages.json 增加 `^ux-(.*)` 规则（见 `spec/01`） |
| 主题/暗黑切换后页面自定义颜色不联动 | 页面根节点未绑定 `cssVars` | 根节点 `:style="cssVarsStyle"` |
| 全项目 `$u-xxx` SCSS 变量编译报错 | `uni.scss` 未接入主题变量 | 加密版把 `theme.scss` 的 `$u-*` 变量块复制进 `uni.scss`；源码版追加 `@import '@/uni_modules/uview-pro-x/theme.scss';`（见 `spec/01`） |
| H5 底部出现两条导航栏 | 原生 tabBar 与自绘 `ux-tabbar` 同时显示 | 检查 pages.json 的 tabBar 配置，二者只保留一种方案 |
| 图标不显示（无报错） | `name` 传了不存在的图标名 | 查 `ux-icon.ts` 的 `fontData` 取真实名（聊天类为 `chat` / `chat-fill`），不要按语义自造 |
| App 端插槽/操作区背景塌成一条、内容不居中（H5 正常） | 子级 `height: 100%` 依赖父级定高，App 端退化为内容高度 | 定为固定高度并与同排项对齐（如统一 `68px` + 居中），见红线 26 |
| 暗黑模式下演示/插槽区域发白、颜色不跟随主题 | 写死 `#ffffff` 等色值，或 `$u.color.*` 未按用途二选一 | 样式用 `$u-bg-gray-light` 等 `$u-*` 变量，脚本取色走 `$u.strOr($u.color.xxx)` 并显式导入 `$u`，见红线 27 |
| 支付宝小程序点一次选择弹两次面板 / 点了完全没反应 | 互补宏在支付宝端同时成立；无能力分支静默 `return` | 平台分支置顶 `return` + 防重入锁 + `choose-fail` 文案（见红线 21–22） |
| 上传中再选文件没反应、新项卡在待传 | 用批次锁判定忙碌，单文件重试与父层替换 v-model 时失真 | 按数据事实判定：列表里存在 `status === 'uploading'` 即忙 |
| 微信小程序端组件插槽内容失去响应（插槽内点击不触发、父层 setData 后文案不刷新） | 组件模板把 `<slot />` 直接嵌在 `<text>` 内，微信小程序渲染层不支持，插槽节点失联 | 小程序端改用 `<view>` 承载 `<slot />`（`#ifdef MP`），纯文字兜底放独立 `<text>` 分支；非小程序保留 `<text>` 包裹 |
| 小程序端具名插槽内容整体不可见（App / H5 正常） | 小程序给具名作用域插槽包一层按内容定宽的 flex 节点，插槽内只剩绝对定位元素时宽度塌成 0 | 浮层 `#ifdef MP` 改 `flex-direction: column; align-items: stretch`；关键高度用固定值，不依赖百分比链 |
| 绝对定位在父盒外的单位/角标除 H5 外都不显示 | `view` 默认 `overflow: hidden` 裁掉越界部分；H5 演示工程 `reset.scss` 全局 `overflow: visible` 掩盖了问题 | 定位基准与 `flex: 1` 列节点都显式 `overflow: visible`，组件不依赖使用方 reset |
| 多选项切换各格文字相互重叠/遮挡、窄屏更严重 | `ux-subsection` 等分整行且项不折行，单格宽 = 容器宽/项数 | 选项多或标签长改用 `ux-radio-group`（自动折行）+ `ux-radio size="small"`，或 `ux-tabs` 横向滚动；`ux-subsection` 只用于 2–4 个短标签 |
| Canvas 条形码条间出现白缝、窄条被吞 | 模块边界用浮点逻辑 px，抗锯齿把 0.5px 边界渲染成灰白 | 模块边界按物理像素取整后再除回倍率（offset/unit 用物理 px），同一模块起止共用同一舍入边界；位图倍率封顶 2 |
| 支付宝小程序 canvas 高度被撑成 dpr 倍、绘制表面被重置 | 设过位图尺寸后背衬尺寸参与布局，容器高度用百分比或 auto | 容器高度下发像素值（如 `height: 96px`），不要用百分比 |
| H5 暗黑模式下 `ux-textarea` / 原生 `<input>` `<textarea>` 内部发白（外层容器已变暗） | 宿主元素（`uni-input` / `uni-textarea`）被 H5 运行时内置样式固定白底，只在系统 `prefers-color-scheme: dark` 下切换，不跟应用 CSS 变量主题 | 在该宿主元素所挂的类上写 `background-color: transparent;`，背景交给外层根节点用 `$u-bg-white` / `$u-bg-gray-light` 控（见红线 28） |
| 同页多个 `ux-subsection` 时支付宝端滑条宽度/位移错位（取到了另一实例的分段宽度），其余端正常 | 小程序给 `v-for` ref 生成的 id 按 `scopeId` + 下标固定，同页实例重复；支付宝端 `getBoundingClientRectAsync` 为页面级 id 查询，命中页面首个同 id 节点 | 测量节点绑定实例唯一 `:id`，支付宝端改 `uni.createSelectorQuery().select('#' + id).boundingClientRect()`，其余端保留元素几何接口（见红线 29） |
| 分段器选项卡（`mode="subsection"`）相邻项之间出现双线 / 粗竖线，`--no-border-right` 不生效 | 内联 `border-width: 1px` 简写优先级高于类里的 `border-right-width: 0`，去右边框被覆盖 | `border-width` / `border-style` 移入 class（`--bordered` 在 `--no-border-right` 之前），内联只留动态 `border-color`（见红线 30） |
| 父子同名开关 prop 不继承父级、切换父级开关子项毫无反应（或未传时被当成 false） | Vue 3 对未传且无 `default` 的 Boolean prop 自动转 `false`，访问处 `val != null` 恒真，三态退化成恒 false（类型收窄时省略了 `withDefaults` 默认值） | `withDefaults` 显式写 `xxx: undefined`（UTS 侧 `null`）保留未传哨兵，类型只写 `boolean`，访问处 `val != null` 判空；验证不传 / 直接写属性 / `:xxx="false"` 三种写法（见 component-writer `spec/10-pitfalls.md`） |
| 支付宝小程序上 `fixed` 整页水印不显示、容器水印偏移 / 有空白 / 铺不满（其它端正常） | 网格尺寸取自绝对定位铺满层：绝对层宽度由内容撑开，支付宝端 `getBoundingClientRectAsync` 对该类节点返回异常 / 0，`boxWidth / boxHeight` 为 0 时 `cells` 为空或按偏小尺寸居中 | 改测流内根节点（支付宝端页面级 `selectorQuery` 按唯一 id），`fixed` 取 `getWindowInfo()` 窗口宽高，铺满层显式宽高，无效测量不覆盖并有限补测（见红线 32） |
| 小程序端短页面底部露出浅白 / 深色条带（内容满屏时不出现，应用主题与系统明暗不一致时复现） | 页面根容器缺主题底色或限高，露出小程序原生页面底色（`theme.json` 只跟系统走，运行期切不动） | 根容器补 `background-color: $u-bg-color` + `#ifndef APP` 的 `min-height: 100vh`；不要改 `pages.json` / `theme.json`（见红线 36） |
| 微信小程序（鸿蒙真机明显）页面能显示但数秒无法滑动、placeholder 延迟显示，H5 / App 正常 | 微信小程序端声明了 `transition`，与原生组件（input 等）共存时卡顿 | `transition` 声明用 `/* #ifndef MP-WEIXIN */` 包裹（见红线 33） |
| 支付宝小程序端 loading 不转、动画不播（微信正常） | 补动画宏写窄成 `#ifdef MP-WEIXIN`，脚本动画与 CSS 兜底在支付宝端双双落空 | 能力缺失是「小程序 vs App/H5」的，宏一律用 `MP`；`animation` 与 `@keyframes` 同宏域、时长带单位、节点不加 `flatten`（见红线 34） |
| `hover-class` 点击无按压反馈（根节点有内联背景） | 反馈类未带 `!important`，被内联 `background-color` 覆盖 | 反馈类声明补 `!important`（见红线 35） |

## 平台差异提醒

- **导航栏**：自定义导航栏（`ux-navbar`）需在 pages.json 该页 style 中设 `"navigationStyle": "custom"`；否则使用原生导航栏，不要两者叠加。
- **安全区 / 状态栏**：底部用 `ux-safe-bottom` 占位或 `useSafeArea().bottom`；顶部用 `ux-status-bar` 或 `useWindowInfo().statusBarHeight`。
- **回退按钮**：`ux-navbar` 内部已处理返回逻辑（`uni.navigateBack()`），页面无需自行绑定返回事件。
- **App 端原生主题联动**：`setDarkMode` 后库内部会同步 App 原生页面背景/导航栏（`uni.setAppTheme`），页面样式联动仍需 `cssVars` 绑定。
- **原生组件主题接管**：`picker-view`（`ux-picker` / `ux-select` 内部）的蒙层与指示器颜色不跟应用主题——小程序/App 跟系统深色模式，H5 固定为白色渐变与浅灰线；三端统一靠 `mask-style` / `indicator-style` 内联下发，取色用 `$u.strOr($u.color.bgWhite, '#ffffff')` / `$u.strOr($u.color.borderColor, '#dcdfe6')` 收窄后喂给 `$u.hexToRgba`；样式字符串交付一律 `createStyle()` + `$u.toStyle()`，注意 App 端单层渐变限制。
- **字体图标**：内置图标集随组件库分发，三端无需额外配置。

## 收尾自查清单

1. 脚本：无 `undefined`、无真值判断、无 `Number()/String()`、定时器已清理、watch getter 有显式类型
2. 模板：动态属性全部 `:attr`、`v-model` 形式正确、v-for 有 `:key`、子项绑定不读源数组
3. 样式：文字属性在 `<text>`、无 vh/vw（App）、省略走双轨、用 `$u-*` 取色、custom-class 类非 scoped、`transition` / `animation` / `flatten` 按红线 33–35
4. 三端各跑一遍目标页面：App / H5 / 小程序均无编译报错与运行报错；短页面在小程序端「系统亮暗 × 应用亮暗」四种组合下底部无条带
