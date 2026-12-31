<!-- 生成物，勿手改：由 scripts/gen-api-cards.mjs 渲染，改动会在下次再生成时丢失 -->

# ux-car-keyboard API

> 来源：`components/ux-car-keyboard`（uview-pro-x v2.1.46）
> API 指纹：`sha256:a4787530d5fbcb6ebdf3e9ab8cc3f632a2968fbef5191b799447e7bcf198b204`
> 再生成（组件库源码可读时）：`node scripts/gen-api-cards.mjs --lib <uview-pro-x 路径> --only car-keyboard`

车牌号键盘：省份简称与字母数字两套按键，点「中 / 英」切换；支持长按退格连续删除，也可打乱按键顺序

## 属性

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| `custom-style` / `customStyle` | 自定义根节点样式 | `string \| JsonObject` | - |
| `custom-class` / `customClass` | 自定义根节点样式类 | `string` | `''` |
| `random` | 是否打乱键盘按键的顺序 | `boolean` | `false` |

## 类型定义

> 本卡引用的自定义类型展开定义（源自组件 types.ts / 全局 types/global.ts），对象字面量可直接赋值。

| 类型 | 定义 |
| --- | --- |
| `JsonObject` | `Record<string, any>`（普通对象，任意键值、可嵌套；全库统一对象类型，含内联样式） |

## 双向绑定（v-model）

该组件无双向绑定。

## 事件

| 事件 | 回调参数 | 说明 |
| --- | --- | --- |
| `@change` | `value: string` | 点击按键时触发，携带按键内容 |
| `@backspace` | - | 点击退格键时触发；长按会以 250ms 间隔连续触发 |

## 插槽

无插槽。

## 外部样式类

| 名称 | 说明 |
| --- | --- |
| `custom-class` | 自定义根节点样式类 |
