<!-- 生成物，勿手改：由 scripts/gen-api-cards.mjs 渲染，改动会在下次再生成时丢失 -->

# ux-watermark API

> 来源：`components/ux-watermark`（uview-pro-x v2.1.46）
> API 指纹：`sha256:5c4c5e54879f7b90dc9897a84fbece9f47189637cac78667f118010fe522ec2a`
> 再生成（组件库源码可读时）：`node scripts/gen-api-cards.mjs --lib <uview-pro-x 路径> --only watermark`

纯 CSS 平铺水印，按容器或视口尺寸生成网格并渲染旋转的文字或图片单元；默认叠加在默认插槽内容之上且不拦截点击，支持间距、隔行交错、透明度、字号，以及 fixed 视口水印与自定义层级。

## 属性

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `custom-style` / `customStyle` | 自定义根节点样式 | `string \| JsonObject` | - |
| `custom-class` / `customClass` | 自定义根节点样式类 | `string` | `''` |
| `text` | 水印文本，多行用 \n 分隔 | `string` | `''` |
| `src` | 图片水印地址，非空时优先于 text | `string` | `''` |
| `show` | 是否显示水印层 | `boolean` | `true` |
| `width` | 单个水印单元宽度（px，下限 32） | `number` | `120` |
| `height` | 单个水印单元高度（px，下限 24） | `number` | `80` |
| `gap` | 相邻单元额外间距（px，同时作用于水平与垂直，负数按 0） | `number` | `0` |
| `staggered` | 是否隔行交错排列 | `boolean` | `false` |
| `angle` | 旋转角度（deg） | `number` | `-24` |
| `opacity` | 不透明度（0–1，夹取） | `number` | `0.18` |
| `color` | 文字颜色，空串回退主题主文字色 | `string` | `''` |
| `font-size` / `fontSize` | 文字字号（px，行高 = ceil(fontSize × 1.4)） | `number` | `14` |
| `fixed` | 水印层是否以 position: fixed 铺满视口（整页 / 全应用水印） | `boolean` | `false` |
| `z-index` / `zIndex` | 水印层层级；留空时容器内不写 z-index，fixed 回退 $u.zIndex.tabbar + 1（1000） | `number \| string` | `''` |

## 类型定义

> 本卡引用的自定义类型展开定义（源自组件 types.ts / 全局 types/global.ts），对象字面量可直接赋值。

| 类型 | 定义 |
| --- | --- |
| `JsonObject` | `Record<string, any>`（普通对象，任意键值、可嵌套；全库统一对象类型，含内联样式） |

## 双向绑定（v-model）

该组件无双向绑定。

> ⚠️ `show` 为单向属性（无 `update:show` 事件），**不支持** `v-model:show`。

## 事件

无类型化自定义事件（原生事件不受影响，可直接透传监听）。

## 插槽

| 插槽名 | 说明 |
| --- | --- |
| `default` | 被水印覆盖的内容 |

## 外部样式类

| 名称 | 说明 |
| --- | --- |
| `custom-class` | 自定义根节点样式类 |

## 命令式方法（通过组件 ref 调用）

| 方法 | 说明 |
| --- | --- |
| `refresh` | - |
