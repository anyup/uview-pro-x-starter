<!-- 生成物，勿手改：由 scripts/gen-api-cards.mjs 渲染，改动会在下次再生成时丢失 -->

# ux-waterfall API

> 来源：`components/ux-waterfall`（uview-pro-x v2.1.46）
> API 指纹：`sha256:8c8fa340717924574b44e9b644e9980de90f7f37433b656d1194ff3113b5eb9f`
> 再生成（组件库源码可读时）：`node scripts/gen-api-cards.mjs --lib <uview-pro-x 路径> --only waterfall`

数据驱动的多列瀑布流布局，按数据项的比例估算高度分配至最矮列或按顺序轮流排列；内容由数据项提供，默认渲染图片与标题，也可通过 item 插槽自绘卡片，支持加载区与空态区替换。

## 属性

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `custom-style` / `customStyle` | 自定义根节点样式 | `string \| JsonObject` | - |
| `custom-class` / `customClass` | 自定义根节点样式类 | `string` | `''` |
| `list` | 瀑布流数据 | `WaterfallItem[]` | - |
| `col` | 列数（1-6，默认 2） | `number` | `2` |
| `gap` | 列间距与项间距，单位 px（默认 10） | `number \| string` | `10` |
| `border-radius` / `borderRadius` | 项圆角，单位 px（默认 10；0 为直角） | `number \| string` | `10` |
| `balanced` | 是否优先放入最矮列（默认 true；false 按顺序轮流） | `boolean` | `true` |
| `show-loading` / `showLoading` | 是否显示加载区（默认 false；位于列表末尾，list 为空时即首屏加载区；为 true 时保留已有项且不显示空态） | `boolean` | `false` |

## 类型定义

> 本卡引用的自定义类型展开定义（源自组件 types.ts / 全局 types/global.ts），对象字面量可直接赋值。

| 类型 | 定义 |
| --- | --- |
| `JsonObject` | `Record<string, any>`（普通对象，任意键值、可嵌套；全库统一对象类型，含内联样式） |
| `WaterfallItem` | `{ src?: string; title?: string; imageWidth?: number; imageHeight?: number; ratio?: number; [key: string]: any; }` |

## 双向绑定（v-model）

该组件无双向绑定。

## 事件

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| `@item-click` | `item: WaterfallItem, index: number, columnIndex: number` | 点击某项（含 item 插槽内容冒泡）时触发，参数 item、index、columnIndex |

## 插槽

| 插槽名 | 说明 |
| --- | --- |
| `item` | 自定义每项内容，作用域 { item, index, columnIndex } |
| `loading` | 自定义加载区内容（show-loading 为 true 时渲染） |
| `empty` | 自定义空态区内容（未显示加载区且 list 为空时渲染） |

## 外部样式类

| 名称 | 说明 |
| --- | --- |
| `custom-class` | 自定义根节点样式类 |
