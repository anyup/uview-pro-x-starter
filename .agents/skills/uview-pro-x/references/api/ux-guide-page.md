<!-- 生成物，勿手改：由 scripts/gen-api-cards.mjs 渲染，改动会在下次再生成时丢失 -->

# ux-guide-page API

> 来源：`components/ux-guide-page`（uview-pro-x v2.1.46）
> API 指纹：`sha256:6faeadaf6c0288047acc31f3a5ff628d3d211130d15bc7f4c6b196a429f91bfe`
> 再生成（组件库源码可读时）：`node scripts/gen-api-cards.mjs --lib <uview-pro-x 路径> --only guide-page`

全屏分步引导，每页由若干卡片按方位组合展示；支持手势翻页、卡片延迟入场、已读本地记忆与全插槽替换。显示状态由 v-model:show 控制；卡片定位与尺寸取自数据里的 position / size，center 定位时忽略尺寸；单页配置 image 时按整屏设计图渲染并跳过默认卡片，hotspots 以百分比定位点击热区并按声明顺序叠放，全部页配置 image 时图片与热区随 swiper 页滑动，翻页动画由原生 swiper 横滑承载，不重载图片、无闪屏；跨页统一走同一入口刷新入场动画，索引真正变化时才派发 change，末页的 next 不隐式完成。

## 属性

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `custom-style` / `customStyle` | 自定义根节点样式 | `string \| JsonObject` | - |
| `custom-class` / `customClass` | 自定义根节点样式类 | `string` | `''` |
| `storage-key` / `storageKey` | 本地已读键：非空即启用「已读不展示 / 完成或跳过写已读」，原样作为存储键不追加版本（默认空串不启用） | `string` | `''` |
| `slides` | 引导页数据，为空时组件不渲染（默认空数组） | `GuidePageSlide[]` | - |
| `enable-swipe` / `enableSwipe` | 是否允许手势滑动切换（默认 true） | `boolean` | `true` |
| `show-dots` / `showDots` | 是否显示指示点区域，含 dots 插槽（默认 true） | `boolean` | `true` |
| `show-skip` / `showSkip` | 是否显示跳过按钮区域，含 skip 插槽（默认 true） | `boolean` | `true` |
| `show-header` / `showHeader` | 是否显示头部区域，含 header 插槽（默认 true） | `boolean` | `true` |
| `show-actions` / `showActions` | 是否显示底部操作按钮区域，含 actions 插槽（默认 true） | `boolean` | `true` |
| `title` | 头部主标题（默认空串） | `string` | `''` |
| `sub-title` / `subTitle` | 头部副标题（默认空串） | `string` | `''` |
| `desc` | 头部描述（默认空串） | `string` | `''` |
| `skip-text` / `skipText` | 跳过按钮文案，为空时回退组件语料 | `string` | `''` |
| `prev-text` / `prevText` | 上一步按钮文案，为空时回退组件语料 | `string` | `''` |
| `next-text` / `nextText` | 下一步按钮文案，为空时回退组件语料 | `string` | `''` |
| `complete-text` / `completeText` | 完成按钮文案，为空时回退组件语料 | `string` | `''` |
| `z-index` / `zIndex` | 层级，0 时回退主题弹层层级（默认 0） | `number \| string` | `0` |

## 类型定义

> 本卡引用的自定义类型展开定义（源自组件 types.ts / 全局 types/global.ts），对象字面量可直接赋值。

| 类型 | 定义 |
| --- | --- |
| `GuidePageCard` | `{ icon?: string; title?: string; desc?: string; position?: GuidePageCardPosition; size?: GuidePageCardSize; delay?: number; features?: string[]; }` |
| `GuidePageCardPosition` | `'top-left' \| 'top-right' \| 'center' \| 'bottom-left' \| 'bottom-right'` |
| `GuidePageCardSize` | `'small' \| 'medium' \| 'large'` |
| `GuidePageHotspot` | `{ left?: number \| string; top?: number \| string; width?: number \| string; height?: number \| string; action?: GuidePageHotspotAction; }` |
| `GuidePageHotspotAction` | `'none' \| 'next' \| 'prev' \| 'complete' \| 'skip'` |
| `GuidePageSlide` | `{ cards: GuidePageCard[]; image?: string; hotspots?: GuidePageHotspot[]; }` |
| `JsonObject` | `Record<string, any>`（普通对象，任意键值、可嵌套；全库统一对象类型，含内联样式） |

## 双向绑定（v-model）

| 写法 | 通道 | 说明 |
| --- | --- | --- |
| `v-model:show` | defineModel（组件内可直接改写） | `show` 属性，默认 `false` |

## 事件

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| `@change` | `index: number` | 页索引变化时触发，参数 index 从 0 开始 |
| `@complete` | - | 点击完成按钮或调用 complete 时触发 |
| `@skip` | - | 点击跳过按钮或调用 skip 时触发 |
| `@card-click` | `card: GuidePageCard, slideIndex: number, cardIndex: number` | 点击卡片时触发，参数 card、slideIndex、cardIndex |
| `@hotspot-click` | `hotspot: GuidePageHotspot, slideIndex: number` | 点击整屏热区时触发，参数 hotspot、slideIndex；action 非 none 时再执行对应切换或收尾 |

## 插槽

| 插槽名 | 说明 |
| --- | --- |
| `background` | 自定义背景层 |
| `skip` | 自定义跳过按钮（show-skip 为 true 时渲染） |
| `header` | 自定义头部，作用域 { current, total } |
| `slide` | 自定义整页内容，作用域 { slide, slideIndex, isActive } |
| `card-icon` | 自定义卡片图标，作用域 { card, slide, slideIndex, cardIndex, isActive } |
| `card-content` | 自定义卡片文案，作用域 { card, slide, slideIndex, cardIndex, isActive } |
| `dots` | 自定义指示点区域，作用域 { current, total } |
| `actions` | 自定义底部操作区，作用域 { current, total, isFirst, isLast } |

## 外部样式类

| 名称 | 说明 |
| --- | --- |
| `custom-class` | 自定义根节点样式类 |

## 命令式方法（通过组件 ref 调用）

| 方法 | 说明 |
| --- | --- |
| `goToSlide` | - |
| `next` | - |
| `prev` | - |
| `complete` | - |
| `skip` | - |
