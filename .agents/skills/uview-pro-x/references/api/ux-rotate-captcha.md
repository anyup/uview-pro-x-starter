<!-- 生成物，勿手改：由 scripts/gen-api-cards.mjs 渲染，改动会在下次再生成时丢失 -->

# ux-rotate-captcha API

> 来源：`components/ux-rotate-captcha`（uview-pro-x v2.1.46）
> API 指纹：`sha256:a3d2a699c61fed6cbfc49020e684819eb048df641a3a5453a32f1b5081c696bf`
> 再生成（组件库源码可读时）：`node scripts/gen-api-cards.mjs --lib <uview-pro-x 路径> --only rotate-captcha`

拖动滑块旋转图片，将图片转正即通过验证；默认弹窗形态，传 inline 时为内嵌卡片形态，支持本地容差判定与外部异步校验。

## 属性

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `custom-style` / `customStyle` | 自定义根节点样式 | `string \| JsonObject` | - |
| `custom-class` / `customClass` | 自定义根节点样式类 | `string` | `''` |
| `src` | 验证图片地址，建议正方形；留空或加载失败进入「图片不可用」态 | `string` | `''` |
| `angle` | 图片初始倾斜角度（0–360），通常由服务端随机下发 | `number` | `120` |
| `tolerance` | 本地校验容差（度） | `number` | `6` |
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
| `RotateCaptchaAttempt` | `{ id: number; value: number; }` |

## 双向绑定（v-model）

| 写法 | 通道 | 说明 |
| --- | --- | --- |
| `v-model:show` | defineModel（组件内可直接改写） | `show` 属性，默认 `false` |

## 事件

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| `@verify` | `attempt: RotateCaptchaAttempt` | 松手提交校验时触发，参数 { id, value } |
| `@success` | `attempt: RotateCaptchaAttempt` | 校验通过时触发，参数 { id, value } |
| `@fail` | `attempt: RotateCaptchaAttempt` | 校验未通过时触发，参数 { id, value } |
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
