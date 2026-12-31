# 配方：文本截断与省略（照抄）

**适用场景**：单行 / 多行文本省略、横向 flex 布局里长文本挤走相邻元素。

**权威写法**：双轨规则与解释见 `spec/03` 的「文本省略（三端双轨，强制写法）」；本配方只给可直接复制的片段，冲突以 `spec/03` 为准。

## 1. 单行省略

模板：

```vue
<text class="title-ellipsis" :max-lines="1">{{ title }}</text>
```

样式：

```scss
.title-ellipsis {
    /* #ifdef APP */
    white-space: nowrap;
    /* #endif */

    /* #ifndef APP */
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
    flex-shrink: 1;
    /* #endif */
}
```

## 2. 多行省略（如 2 行）

模板 `:max-lines="2"`，样式 `-webkit-line-clamp: 2`，其余同上：

```vue
<text class="desc-ellipsis" :max-lines="2">{{ desc }}</text>
```

```scss
.desc-ellipsis {
    /* #ifdef APP */
    white-space: nowrap;
    /* #endif */

    /* #ifndef APP */
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    flex-shrink: 1;
    /* #endif */
}
```

## 3. 横向 flex 里的省略（防止挤走右侧图标）

```vue
<view class="row">
    <text class="row-title" :max-lines="1">{{ title }}</text>
    <ux-icon name="arrow-right" color="#909399" />
</view>
```

```scss
.row {
    display: flex;
    flex-direction: row;
    align-items: center;
}

.row-title {
    flex-shrink: 1;
    min-width: 0;

    /* #ifdef APP */
    white-space: nowrap;
    /* #endif */

    /* #ifndef APP */
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 1;
    /* #endif */
}
```

右侧固定尺寸元素（图标、按钮、箭头）显式加 `flex-shrink: 0`，或使用组件自带的 `:flex-shrink="false"` 类能力。

## 4. 关键点说明

| 点 | 说明 |
|---|---|
| 禁止 `lines: N` | 非标准属性，App 编译告警且不生效；只用 `:max-lines` + `-webkit-line-clamp` 双轨 |
| `max-lines` 动态值 | 绑定值必须始终合法：不限制回落 `-1`，禁止 `undefined` / `null`（鸿蒙端空值降为 0 行、整块文字不显示）；字面量写法天然安全 |
| 横向布局必配 | 省略文本加 `flex-shrink: 1` + `min-width: 0`，相邻固定元素 `flex-shrink: 0` |
| 文字属性位置 | 字号 / 颜色 / 行高写在 `<text>` 上，写在 `<view>` 不生效（`spec/05` 红线 1） |
| 优先用 `ux-text` | 需要现成的单行 / 多行省略能力时先查 `api/ux-text.md`（组件内置 `lines` 与省略处理） |

## 5. 继续开发

- 样式红线与双轨正文：`spec/03`
- 三端红线与症状表：`spec/05`
- 页面骨架：`recipe-page-scaffold.md`
