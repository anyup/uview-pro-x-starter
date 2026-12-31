# 配方：条件编译宏常用写法

**适用场景**：同一份页面代码需要按端保留不同样式 / 逻辑时，照下面的宏与形态写。

**权威清单**：宏名与禁用项见 `spec/05` 的「条件编译宏（权威清单）」；本配方只给可照抄的常见组合。

## 宏速查

| 宏 | 命中平台 |
|---|---|
| `APP` | App 全平台（Android / iOS / HarmonyOS） |
| `APP-ANDROID` / `APP-IOS` / `APP-HARMONY` | 指定 App 平台（多个用 `\|\|` 组合） |
| `MP` | 全部小程序 |
| `MP-WEIXIN` 等 | 指定小程序（仅当确实只针对该端时才用） |
| `WEB` | H5 |

**禁用**：`APP-PLUS`（uni-app x 无效）、`APP-NVUE` / `#ifndef APP-NVUE`（表达「非 App」写 `#ifndef APP`）。

## 1. 三处语法

```vue
<!-- 模板：HTML 注释 -->
<!-- #ifdef APP -->
<scroll-view class="page" direction="vertical">...</scroll-view>
<!-- #endif -->

<script setup lang="ts">
// 脚本：行注释
// #ifdef APP
const isApp = true
// #endif
</script>

<style lang="scss">
/* 样式：CSS 注释 */
.page {
    /* #ifndef APP */
    min-height: 100vh;
    /* #endif */
    /* #ifdef APP */
    flex: 1;
    /* #endif */
}
</style>
```

## 2. 场景配方

### App 满屏高度双轨

```scss
.page {
    display: flex;
    flex-direction: column;
    /* #ifndef APP */
    min-height: 100vh;
    /* #endif */
    /* #ifdef APP */
    flex: 1;
    /* #endif */
    background-color: $u-bg-color;
}
```

### 横向 scroll-view 补行方向（App 端内容默认纵向）

```scss
.tabs-scroll {
    width: 100%;
    /* #ifdef APP */
    flex-direction: row;
    /* #endif */
}
.tabs-item {
    flex-shrink: 0;
}
```

### 微信小程序禁过渡动画

```scss
.btn-inner {
    /* #ifndef MP-WEIXIN */
    transition: all 0.15s;
    /* #endif */
}
```

### 小程序补 @keyframes（宏用 `MP`，不要写窄成 `MP-WEIXIN`）

```scss
.loading-icon {
    /* #ifdef MP */
    animation: spin 1s linear infinite;
    /* #endif */
}
/* #ifdef MP */
@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}
/* #endif */
```

注意：`animation` 声明与 `@keyframes` 定义在同一宏域，时长带单位，动画节点不加 `flatten`（见 `spec/05` 红线 34）。

### H5 入口引入基础样式（main.ts）

```ts
// #ifdef WEB
import './style/reset.scss'
// #endif
```

### App 专属能力（返回键退出确认）

```ts
// #ifdef APP-ANDROID || APP-HARMONY
onLastPageBackPress(() => {
    uni.showToast({ title: '再按一次退出', position: 'bottom' })
})
// #endif
```

### 平台能力缺失：早返回式隔离 + 防重入

一个函数只放一套分支；平台专属分支置顶并 `return`，避免互补宏在部分端同时成立；无能力平台回传失败事件而不是静默 `return`：

```ts
function chooseMediaByApi(): void {
    // 防重入锁：多端事件链重复派发时只响应一次
    if (choosing) return
    choosing = true
    // #ifdef WEB || MP-ALIPAY
    uni.showActionSheet({
        itemList: ['拍照', '相册'],
        complete: () => { choosing = false }
    })
    return
    // #endif
    uni.chooseMedia({
        count: 1,
        mediaType: ['image'],
        complete: () => { choosing = false }
    })
}
```

## 3. 关键点说明

| 点 | 说明 |
|---|---|
| 宏粒度 | 一般场景优先平台级宏（`APP` / `MP` / `WEB`）；能力缺失是「小程序 vs App/H5」时用 `MP`，只有某一家确有差异（如微信 `transition` 卡顿）才用 `MP-WEIXIN` |
| 同宏域 | 相互依赖的声明与定义（`animation` ↔ `@keyframes`）必须落在同一个宏块里 |
| 页面生命周期 | `onPageScroll` 不加条件编译，直接写在页面 `<script setup>` 顶层（`spec/02`） |
| 与模板红线联动 | 条件编译里同样遵守 `spec/05` 红线表；改完跑 `verify-x-rules.mjs` 校验 |

## 4. 继续开发

- 宏权威清单与三端红线：`spec/05`
- 路由与生命周期：`spec/02`
- 页面骨架：`recipe-page-scaffold.md`
