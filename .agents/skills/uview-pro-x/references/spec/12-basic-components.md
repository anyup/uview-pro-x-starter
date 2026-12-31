# 12 原生基础组件速查

> 只收 uni-app x 项目中已核实三端可用的原生组件写法。**能用 `ux-*` 组件的场景优先用 `ux-*`**（查 `api/` 卡片）；本文只覆盖骨架级原生用法（页面容器、文字、滚动、图片、原生输入）。事件与模板绑定统一按 `spec/02`（`@click`、`:attr`、v-for 必写 `:key`）。

## view

| 项 | 写法 / 规则 |
|---|---|
| 定位 | 布局容器，默认 `display: flex`（横向 row）；纵向排列显式写 `flex-direction: column` |
| 文字 | `<view>` 上写 `font-size` / `color` / `font-weight` / `line-height` **不生效**，文字一律放 `<text>`（`spec/05` 红线 1） |
| 事件 | `@click` / `@click.stop`（不用 `@tap`） |
| 样式 | class 只用单个类选择器；`display` 仅 `flex` / `none`；跨端避坑见 `spec/03` / `spec/05` |
| 满屏容器 | `/* #ifndef APP */ min-height: 100vh; /* #endif */` + `/* #ifdef APP */ flex: 1; /* #endif */`，并配 `background-color: $u-bg-color`（见 `spec/05` 红线 36） |

## text

- 所有文字属性的唯一承载节点；`<text>` 内放纯文本或插值。
- 单行 / 多行省略：`:max-lines="N"` + `#ifndef APP` 的 `-webkit-line-clamp` 双轨写法（见 `spec/03`、`recipe-text-ellipsis`）。
- `<slot />` 不能直接嵌在 `<text>` 内（微信小程序失去响应，见 `spec/05` 红线 23）。
- 长文本挤走相邻元素时给 `<text>` 加 `flex-shrink: 1` + `min-width: 0`，相邻固定元素 `flex-shrink: 0`。

## scroll-view

演示页（吸顶、瀑布流）与组件库滚动容器统一写法：

```vue
<scroll-view
    class="page-scroll"
    direction="vertical"
    :show-scrollbar="false"
    @scroll="onScroll"
>
    ...
</scroll-view>
```

| 项 | 规则 |
|---|---|
| `direction` | `vertical` 纵向 / `horizontal` 横向 |
| 横向滚动 | 只写 `direction="horizontal"` 在 App 端不滚：给容器补 `/* #ifdef APP */ flex-direction: row; /* #endif */`，内容层加 `flex-shrink: 0`；非滚动模式不要加（`spec/05` 红线 19） |
| 滚动监听 | `@scroll` 绑定 `usePageScroll()` 返回的 `onScroll`（容器滚动通道，页面里无需再注册 `onPageScroll`，见 `recipe-page-scroll`）；手写回调取 `e.detail.scrollTop` |
| 高度 | 区段内滚动时容器必须可定高（`flex: 1` 或固定高度），不写 `100vh` |

## image

```vue
<image class="cover" :src="coverUrl" mode="widthFix" />
```

| 项 | 规则 |
|---|---|
| `src` | 动态值用 `:src`；本地静态资源放 `static/` |
| `mode` | 演示页已用：`widthFix`（宽定高自适应，最多）、`aspectFit`（等比完整显示）、`aspectFill`（等比铺满裁切） |
| 空地址 | `:src` 可能为空串时加 `v-if="url !== ''"`，避免渲染破图占位 |

## input / textarea（原生）

页面表单**优先用 `ux-input` / `ux-textarea`**（卡片 `api/ux-input.md`、`api/ux-textarea.md`，已内置主题色、暗黑底色与事件封装）。确需原生输入控件时照组件库内部写法：

```vue
<input
    :value="keyword"
    placeholder="请输入关键字"
    :maxlength="20"
    @input="onKeywordInput"
/>
```

```ts
function onKeywordInput(e: UniInputEvent): void {
    keyword.value = e.detail.value
}
```

| 项 | 规则 |
|---|---|
| 取值 | 单向 `:value` + `@input` 回调取 `e.detail.value`（参数类型 `UniInputEvent`）；`@change` / `@blur` 同理（`UniInputChangeEvent` / `UniInputBlurEvent`） |
| 多行 | `<textarea>`，`auto-height` 随内容增高，`adjust-position` 键盘避让 |
| 常用属性 | `placeholder`、`placeholder-style`、`disabled`、`readonly`、`maxlength`、`focus`、`cursor-color` |
| H5 暗黑发白 | H5 给 `uni-input` / `uni-textarea` 宿主固定白底；宿主所挂类补 `background-color: transparent;`，底色交外层 `$u-bg-white` 控（`spec/05` 红线 28） |
| readonly 点击 | 原生 `disabled` 会阻止点击冒泡，需要点击时用 `readonly` 并在外层自绘捕获层（见 `ux-input` 写法） |

## button

原生 `<button>` 与 `ux-button` 样式体系不同，项目内按钮统一用 `ux-button`（卡片 `api/ux-button.md`：`type` / `size` / `shape` / `plain` / `disabled` / `loading` / `text` / 默认插槽 / `@click`）。确需原生 `<button>` 时以 DCloud 官方文档为准（演示工程未直接使用）。

## 未核实的条目

`list-view` / `list-item` / `sticky-header` 等长列表与吸顶原生组件未在演示工程直接使用，本文不给未核实写法：常规长列表与吸顶优先用组件库方案（`ux-waterfall`、`ux-sticky`、`ux-loadmore` 等，查 `api/` 卡片）或 `<scroll-view>`；确需原生列表组件时以 DCloud 官方 uni-app x 组件文档为准，并在三端真机验证后再固化。

## 下一步

- 选库组件：[04-component-usage](04-component-usage.md)
- 页面骨架：[recipe-page-scaffold](../recipes/recipe-page-scaffold.md)
- 滚动与返回顶部：[recipe-page-scroll](../recipes/recipe-page-scroll.md)
- 三端红线：[05-cross-platform](05-cross-platform.md)
