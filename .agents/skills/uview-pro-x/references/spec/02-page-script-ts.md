# 02 页面脚本 TS 规范

## 基本形态

`.uvue` 页面使用组合式 API + TS：

```vue
<script setup lang="ts">
import { $u, useTheme, useLocale, type TabbarItem } from '@/uni_modules/uview-pro-x'

const count = ref(0)
const theme = useTheme()
</script>
```

| 规则 | 说明 |
|---|---|
| 无需导入 | `ref` / `computed` / `watch` / `reactive` 等 Vue API，以及 `onLoad` / `onShow` / `onPageScroll` 等页面生命周期，**自动注入**，不要手写 import |
| 组件库导入 | 统一从 `@/uni_modules/uview-pro-x` 导入（`$u`、hooks、类型）；`<ux-*>` 组件靠 easycom 免导入 |
| 类型导入 | 内联 `type` 修饰符：`import { $u, type TabbarItem } from '@/uni_modules/uview-pro-x'` |

## TS 高频类型陷阱（❌/✅ 对照）

TS 是强类型语言（编译到 Kotlin/Swift/ArkTS），很多 JS 习惯写法会编译报错或运行期抛异常。

| 场景 | ❌ 错误写法 | ✅ 正确写法 |
|---|---|---|
| 空值 | `let name = undefined` | `let name: string \| null = null` |
| 真值判断 | `if (list) { }` | `if (list != null) { }`（条件必须是布尔表达式） |
| 对象字面量 | `let u: { name: string } = {...}`（内联字面量类型） | `type User = { name: string }; let u: User = { name: 'a' }` |
| 数字转换 | `Number(str)` | `parseInt(str)` 或 `$u.toNumber(str)`（无 `Number()` 构造） |
| 字符串转换 | `String(num)` | `num.toString()`（无 `String()` 构造） |
| 定时器声明 | `let t; t = setTimeout(...)` | `let t: number \| null = null`（必须显式类型） |
| 定时器清理 | `clearTimeout(t)` | `clearTimeout(t!)`（非空断言 `!`） |
| watch getter | `watch(() => x.value, (v) => ...)` | `watch((): boolean => x.value, (v: boolean) => ...)`（显式返回类型 + 参数类型） |
| 数组越界 | `arr[i]` 直接读 | 先 `if (i >= 0 && i < arr.length)` 再读（App 端越界会抛异常） |
| JSON 取值 | `data['key']` 直接当 string 用 | 先 `typeof v == 'string'` 判断，再 `as string` 断言 |
| JSON 解析 | `JSON.parse(str)` 直接用 | `const obj = JSON.parse(str) as JsonObject` |
| 函数作值传参 | `setTimeout(fn, 300)` 直传声明函数 | `setTimeout(() => { fn() }, 300)`（箭头函数包装） |
| 函数声明顺序 | 顶层立即调用后面才定义的函数 | **先定义后使用**（把被调用的 function 写在使用位置之前） |
| v-for index 传参 | `onSelect(index)` 直接传 number 形参 | `onSelect(index as number)`（index 推断类型需断言） |
| 事件对象 | `(e: any)` | 滚动 `(e: UniScrollEvent)`，取 `e.detail.scrollTop`；拿不准时由模板上下文推导 |

对象的值来源不明时，用 `as` 断言收窄 + `??` 兜底：

```ts
const raw = uni.getStorageSync('keyword')
const keyword = (raw != null && typeof raw == 'string') ? raw as string : ''
```

## 模板绑定规则

| 规则 | 正确写法 | 备注 |
|---|---|---|
| 动态属性 | `:title="pageTitle"` | 必须带冒号；**不要**写 `title="{{ pageTitle }}"` |
| 点击事件 | `@click="onTap"` | 统一 `@click` |
| 裸布尔属性 | `show-icon` | 等价于 `:show-icon="true"` |
| ref 解包 | `{{ scrollTop }}` | 模板中 ref 自动解包，**不写** `.value` |
| 默认 v-model | `v-model="current"` | 组件的默认双向绑定 |
| 命名 v-model | `v-model:show="visible"` | 命名模型（如 ux-popup 的 `show`）；**不要**写 `v-model:model-value` |
| 列表渲染 | `v-for="(item, index) in list" :key="index"` | `:key` 必写 |
| 条件渲染 | `v-if` / `v-show` | 与 Vue 一致 |

### v-for 子项内动态绑定的硬约束（App 端原生崩溃红线）

v-for 子项内的动态绑定**不得读取「源数组自身」**（如 `list.length`、`list[index]` 反向依赖）。App 端 Vapor 引擎下会触发字段表越界原生崩溃。把这类派生数据**提前落到数据层**：

```ts
type Item = { name: string; last: boolean }

// ❌ 模板里 :class="{ 'is-last': index == list.length - 1 }"
// ✅ 构建数据时给每个 item 写入派生字段，模板只读 item 自身
const list = ref<Item[]>([
    { name: 'A', last: false },
    { name: 'B', last: true }
])
```

## 路由与页面生命周期

### 页面生命周期

页面生命周期（`onLoad` / `onShow` / `onReady` / `onHide` / `onUnload` / `onBackPress` / `onPageScroll` / `onReachBottom` / `onPullDownRefresh`）在 `<script setup>` 顶层直接调用，无需导入：

| 生命周期 | 用途 |
|---|---|
| `onLoad((options) => {})` | 页面加载一次；取路由 query 参数、做登录守卫 |
| `onShow` | 每次页面显示（从子页返回也会触发），适合回刷数据 |
| `onReady` | 首次渲染完成（取节点尺寸等） |
| `onHide` / `onUnload` | 页面隐藏 / 销毁；定时器、`uni.$on` 监听等在 `onUnload` 清理 |
| `onBackPress` | 拦截物理返回键（App 端）；`return true` 表示已处理，`return false` 交回系统默认返回 |
| `onReachBottom` | 页面触底（`pages.json` 单页 `style.onReachBottomDistance` 可调触发距离） |

`onLoad` 取参（query 值来自 URL，先判空再收窄类型）：

```ts
onLoad((options) => {
    const id = options['id'] != null ? decodeURIComponent(options['id']! as string) : ''
    const from = options['from'] != null ? decodeURIComponent(options['from']! as string) : 'home'
    // 用 id / from 拉详情
})
```

`onBackPress` 返回布尔值（App 端生效，加条件编译更省心）：

```ts
// #ifdef APP
onBackPress(() => {
    if (popupVisible.value) {
        popupVisible.value = false
        return true
    }
    return false
})
// #endif
```

`onPageScroll` / `onUnload` 写法：

```ts
onPageScroll((e) => {
    scrollTop.value = e.scrollTop
})

onUnload(() => {
    if (timer != null) {
        clearInterval(timer!)
        timer = null
    }
})
```

平台差异注意：

- `onPageScroll` 在**页面层三端都可用**（含 App），但在**自定义组件内不触发**。
- **小程序端必须在页面脚本里写出 `onPageScroll(...)` 这次调用**：小程序编译期靠它给页面挂滚动钩子，写在 `.ts` / hook / 组件里都不会被挂载，滚动距离会恒为 0。
- 取滚动距离优先用 `usePageScroll()`（页面层 onPageScroll 写值 + 容器 `@scroll` 兜底），见 [recipe-page-scroll](../recipes/recipe-page-scroll.md)。
- 定时器、`uni.$on` 监听等副作用在 `onUnload` 中清理，避免页面销毁后回调触发。

### 路由跳转

| API | 语义 | 注意 |
|---|---|---|
| `uni.navigateTo({ url })` | 保留当前页，压入新页 | 不能跳 tab 页；页面栈有上限 |
| `uni.redirectTo({ url })` | 关闭当前页，打开新页 | **不能跳 tab 页**；受保护页跳登录页常用它，受保护页不留在栈里 |
| `uni.reLaunch({ url })` | 关闭所有页面，打开指定页 | 目标可为任意页（含 tab 页）；冷启动兜底常用 |
| `uni.switchTab({ url })` | 切换到 tabBar 页 | 只能跳 `pages.json` 的 `tabBar.list` 注册页，不能带 query 参数 |
| `uni.navigateBack({ delta })` | 返回上一页 / 前 N 页 | 栈底调用会走 `fail`，需要兜底时写 `fail: () => { uni.reLaunch({ url: '...' }) }` |

query 传参：URL 拼接并 `encodeURIComponent`，接收页在 `onLoad` 用 `decodeURIComponent` 还原：

```ts
// 发起页
const id = '1001'
uni.navigateTo({ url: '/pages/detail/index?id=' + encodeURIComponent(id) })
```

- **受保护页面（登录守卫）**：uni-app x 没有 vue-router 的全局守卫，在 `onLoad` 首行自调守卫函数；二级页未登录用 `redirectTo` 跳登录页；tab 页不能 `redirectTo` 到非 tab 页（改用 `navigateTo`，或先 `switchTab` 再跳）：

```ts
onLoad(() => {
    if (!ensureLogin()) return
    // 之后是受保护逻辑
})
```

- **返回刷新 / 回传数据**：`onShow` 重新拉取，或共用 pinia store（`spec/09`），或 `uni.$emit` + `onShow` 监听（`onUnload` 里 `uni.$off`）；不依赖返回回调参数，三端一致。
- **跨页提示 / 状态标记**不要塞进路由参数：用本地存储或 pinia，跨端一致且 `reLaunch` 后不丢。

### getCurrentPages 使用限制

```ts
const pages = getCurrentPages()
if (pages.length === 0) return ''
const current = pages[pages.length - 1]
const route = current.route   // 如 'pages/detail/index'
```

- 先判 `pages.length > 0` 再读末项，不要假定栈非空。
- 只在事件 / 生命周期回调里取当前页信息；**不要放进模板表达式或 computed**（它不参与响应式依赖收集）。
- tabBar 选中态等页面级状态可交给 `ux-tabbar` 自动适配（内部用 `getCurrentPages` 取当前路由）。

## 常见编译/运行报错 → 修法

| 报错/症状 | 根因 | 修法 |
|---|---|---|
| `Cannot read property 'x' of null` | 空值直接取属性 | 先 `!= null` 判断或用 `?.` |
| 告警 `possibly null` | 可空类型未收窄 | 加判空分支，或确认后非空断言 `!` |
| `Type 'string' is not assignable to...` | 类型不匹配 | 显式转换（`toString()` / `$u.toNumber` / `as` 断言） |
| 对象字面量编译报错 | 内联字面量类型 | 提取 `type X = {...}` 再使用 |
| 条件表达式编译报错 | 非布尔真值判断 | 改写为显式比较（`x != null` / `x == true`） |
| App 端 index 越界崩溃 | 数组越界读取 | 加边界判断；v-for index 传参用 `as number` |
| 页面偶发原生崩溃 | v-for 子项动态绑定读源数组 | 派生字段落入数据层（见上文红线） |

## 下一步

- 样式写法：[03-page-style-ucss](03-page-style-ucss.md)
- 组件使用：[04-component-usage](04-component-usage.md)
- 三端红线：[05-cross-platform](05-cross-platform.md)
