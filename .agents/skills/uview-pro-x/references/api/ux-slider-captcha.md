<!-- 生成物，勿手改：由 scripts/gen-api-cards.mjs 渲染，改动会在下次再生成时丢失 -->

# ux-slider-captcha API

> 来源：`components/ux-slider-captcha`（uview-pro-x v2.1.46）
> API 指纹：`sha256:a7326ed39523d2441f5735a097694b43fa5f98d6a61fa0f61c1c5950f3f9a153`
> 再生成（组件库源码可读时）：`node scripts/gen-api-cards.mjs --lib <uview-pro-x 路径> --only slider-captcha`

向右拖动滑块对齐缺口拼块即通过验证；默认弹窗形态，传 inline 时为内嵌卡片形态，支持本地容差判定与外部异步校验。

## 属性

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `custom-style` / `customStyle` | 自定义根节点样式 | `string \| JsonObject` | - |
| `custom-class` / `customClass` | 自定义根节点样式类 | `string` | `''` |
| `src` | 底图地址；留空或加载失败进入「图片不可用」态 | `string` | `''` |
| `piece-src` / `pieceSrc` | 独立拼块图地址；仅异步校验时需要，留空进入不可用态；本地模式留空时从 src 裁切拼块 | `string` | `''` |
| `target` | 缺口横向目标位置（百分比 0–100，夹取）；本地模式参与容差判定并绘制缺口框，异步模式不参与判定 | `number` | `72` |
| `offset-y` / `offsetY` | 拼块纵向偏移百分比（0–100，夹取；顶缘 = 板高 × 0.6 × offsetY%）；两模式均用于拼块定位，不参与判定 | `number` | `50` |
| `tolerance` | 本地校验容差（百分点，≥ 0） | `number` | `3` |
| `async-verify` / `asyncVerify` | 异步校验模式：松手只派发 verify，等待外部调用 complete(id, passed) 回执 | `boolean` | `false` |
| `timeout` | 异步校验等待 complete 回执的超时时间（毫秒），超时按未通过处理；传 0 表示不限制 | `number` | `10000` |
| `inline` | 是否内嵌卡片形态：默认 false 走弹窗（由 v-model:show 控制显隐）；true 时直接渲染在页面里并忽略 show | `boolean` | `false` |
| `disabled` | 是否禁用交互 | `boolean` | `false` |
| `active-color` / `activeColor` | 滑块进度与成功强调色，留空走主题主色 | `string` | `''` |
| `title` | 标题文案，留空走内置文案 | `string` | `''` |
| `tips` | 滑块提示语，留空走内置文案 | `string` | `''` |

## 类型定义

> 本卡引用的自定义类型展开定义（源自组件 types.ts / 全局 types/global.ts），对象字面量可直接赋值。

| 类型 | 定义 |
| --- | --- |
| `JsonObject` | `Record<string, any>`（普通对象，任意键值、可嵌套；全库统一对象类型，含内联样式） |
| `SliderCaptchaAttempt` | `{ id: number; value: number; }` |

## 双向绑定（v-model）

| 写法 | 通道 | 说明 |
| --- | --- | --- |
| `v-model:show` | defineModel（组件内可直接改写） | `show` 属性，默认 `false` |

## 事件

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| `@verify` | `attempt: SliderCaptchaAttempt` | 松手提交校验时触发，参数 { id, value } |
| `@success` | `attempt: SliderCaptchaAttempt` | 校验通过时触发，参数 { id, value } |
| `@fail` | `attempt: SliderCaptchaAttempt` | 校验未通过时触发，参数 { id, value } |
| `@reset` | - | 点击重置或调用 reset() 时触发 |
| `@close` | - | 弹窗形态关闭（关闭图标 / 遮罩）时触发 |
| `@error` | - | 图片加载失败时触发 |

## 插槽

无插槽。

## 外部样式类

| 名称 | 说明 |
| --- | --- |
| `custom-class` | 自定义根节点样式类 |

## 命令式方法（通过组件 ref 调用）

| 方法 | 说明 |
| --- | --- |
| `reset` | - |
| `complete` | - |
