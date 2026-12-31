<!-- 生成物，勿手改：由 scripts/gen-api-cards.mjs 渲染，改动会在下次再生成时丢失 -->

# ux-row-notice API

> 来源：`components/ux-row-notice`（uview-pro-x v2.1.46）
> API 指纹：`sha256:db2c2e09e2e69e1f0d7aa95857f66977071b727031b23c43cf4b1977e6ffd358`
> 再生成（组件库源码可读时）：`node scripts/gen-api-cards.mjs --lib <uview-pro-x 路径> --only row-notice`

水平滚动通告栏，支持主题、图标、关闭等

## 属性

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `custom-style` / `customStyle` | 自定义根节点样式 | `string \| JsonObject` | - |
| `custom-class` / `customClass` | 自定义根节点样式类 | `string` | `''` |
| `list` | 显示的内容，数组 | `string[]` | - |
| `type` | 显示的主题，success\|error\|primary\|info\|warning\|none | `primary`｜`info`｜`error`｜`warning`｜`success`｜`default`｜`none` | `'warning'` |
| `volume-icon` / `volumeIcon` | 是否显示左侧的音量图标 | `boolean` | `true` |
| `more-icon` / `moreIcon` | 是否显示右侧的右箭头图标 | `boolean` | `false` |
| `close-icon` / `closeIcon` | 是否显示右侧的关闭图标 | `boolean` | `false` |
| `autoplay` | 是否自动播放 | `boolean` | `true` |
| `color` | 文字颜色，各图标也会使用文字颜色 | `string` | `''` |
| `bg-color` / `bgColor` | 背景颜色 | `string` | `''` |
| `show` | 是否显示 | `boolean` | `true` |
| `font-size` / `fontSize` | 字体大小，单位px | `string \| number` | `13` |
| `volume-size` / `volumeSize` | 音量喇叭的大小 | `string \| number` | `17` |
| `speed` | 水平滚动时的滚动速度，即每秒滚动多少px | `string \| number` | `160` |
| `play-state` / `playState` | 播放状态，play-播放，paused-暂停 | `PlayState`（`play`｜`paused`） | `'play'` |
| `padding` | 通知的边距 | `string \| number` | `'9px 12px'` |

## 类型定义

> 本卡引用的自定义类型展开定义（源自组件 types.ts / 全局 types/global.ts），对象字面量可直接赋值。

| 类型 | 定义 |
| --- | --- |
| `JsonObject` | `Record<string, any>`（普通对象，任意键值、可嵌套；全库统一对象类型，含内联样式） |
| `PlayState` | `'play' \| 'paused'` |
| `ThemeType` | `'primary' \| 'info' \| 'error' \| 'warning' \| 'success' \| 'default'` |

## 双向绑定（v-model）

该组件无双向绑定。

> ⚠️ `show` 为单向属性（无 `update:show` 事件），**不支持** `v-model:show`。

## 事件

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| `@click` | - | 点击通告文字触发 |
| `@close` | - | 点击右侧关闭图标触发 |
| `@getMore` | - | 点击右侧向右图标触发 |

## 插槽

无插槽。

## 外部样式类

| 名称 | 说明 |
| --- | --- |
| `custom-class` | 自定义根节点样式类 |
