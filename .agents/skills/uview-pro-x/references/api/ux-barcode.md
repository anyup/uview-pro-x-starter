<!-- 生成物，勿手改：由 scripts/gen-api-cards.mjs 渲染，改动会在下次再生成时丢失 -->

# ux-barcode API

> 来源：`components/ux-barcode`（uview-pro-x v2.1.32）
> API 指纹：`sha256:4d9384082c5b0ce68d7685878ea3a6a5a7a79501514087175bbd6b697394daf2`
> 再生成（组件库源码可读时）：`node scripts/gen-api-cards.mjs --lib <uview-pro-x 路径> --only barcode`

基于 canvas 2D 的条形码，支持 code128 \| code39 \| ean13 \| ean8 \| upca \| itf \| itf14 七种码制；颜色固定走 prop 默认黑白（不跟随主题与暗黑，反色会显著降低可扫性），导出为 png 的 base64 dataURL；内容无效或宽度不足时展示错误覆盖层并触发 error

## 属性

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `text` | 要编码的内容 | `string` | `''` |
| `format` | 码制 | `BarcodeFormat`（`code128`｜`code39`｜`ean13`｜`ean8`｜`upca`｜`itf`｜`itf14`） | `'code128'` |
| `width` | 组件宽度，支持 px / 百分比 | `string \| number` | `'100%'` |
| `height` | 条码区高度（px，含文字区） | `string \| number` | `96` |
| `color` | 条与文字颜色 | `string` | `'#000000'` |
| `bg-color` / `bgColor` | 背景色 | `string` | `'#ffffff'` |
| `show-text` / `showText` | 是否绘制下方文本 | `boolean` | `true` |
| `font-size` / `fontSize` | 文本字号（px） | `string \| number` | `14` |
| `margin` | 左右额外留白（px），叠加在编码自带静区外 | `string \| number` | `0` |
| `bar-width` / `barWidth` | 单模块宽度（px），0 表示铺满可用宽度 | `string \| number` | `0` |
| `pixel-ratio` / `pixelRatio` | 位图倍率，0 表示跟随设备 dpr | `number` | `0` |
| `show-error` / `showError` | 内容无效 / 宽度不足时是否显示错误覆盖层 | `boolean` | `true` |
| `custom-class` / `customClass` | 根节点自定义类 | `string` | `''` |
| `custom-style` / `customStyle` | 根节点自定义样式 | `string \| JsonObject` | - |

## 类型定义

> 本卡引用的自定义类型展开定义（源自组件 types.ts / 全局 types/global.ts），对象字面量可直接赋值。

| 类型 | 定义 |
| --- | --- |
| `BarcodeFormat` | `'code128' \| 'code39' \| 'ean13' \| 'ean8' \| 'upca' \| 'itf' \| 'itf14'` |
| `JsonObject` | `Record<string, any>`（普通对象，任意键值、可嵌套；全库统一对象类型，含内联样式） |

## 双向绑定（v-model）

该组件无双向绑定。

## 事件

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| `@ready` | `value: string` | 每次成功绘制后触发，回传最终编码值（含自动补全的校验位） |
| `@complete` | `image: string` | 首次绘制成功后触发一次，回传 png 的 base64 dataURL |
| `@error` | `errMsg: string` | 内容为空、码制不支持、内容不符合码制规则、宽度不足或画布不可用时触发，回传错误文案 |

## 插槽

| 插槽名 | 说明 |
| --- | --- |
| `error` | 错误覆盖层内容，替换默认文案 |

## 外部样式类

| 名称 | 说明 |
| --- | --- |
| `custom-class` | 自定义根节点样式类 |

## 命令式方法（通过组件 ref 调用）

| 方法 | 说明 |
| --- | --- |
| `toDataURL` | - |
| `refresh` | - |
