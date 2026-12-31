# 写法配方库（照着写）

> **recipe-first 强制规则**：编写页面时，本目录存在对应场景的配方**必须采用**，禁止自造写法。
> 配方均为**消费者视角**（可整体复制到任意使用 uview-pro-x 的 uni-app x 项目），并注明三端差异。

## 配方索引

| 文件 | 场景 / 关键词 | 说明 |
|---|---|---|
| `recipe-page-scaffold.md` | 新页面、骨架、脚手架、路由注册、主题联动 | 最小业务页面：注册路由 + 根节点主题绑定 + 内容 |
| `recipe-new-project.md` | 新建工程、从零、模板起步、manifest、pages.json、首屏 | 空白 uni-app x 工程 0→1；第二条起点指向 `cleanup-starter-x` |
| `recipe-conditional-compile.md` | 条件编译、#ifdef、宏、APP/MP/WEB、transition、keyframes | 常用宏写法与场景配方（权威清单见 `spec/05`） |
| `recipe-text-ellipsis.md` | 省略、截断、单行、多行、max-lines、line-clamp | 文本省略照抄（双轨正文见 `spec/03`） |
| `recipe-page-scroll.md` | 滚动、scrollTop、返回顶部、ux-back-top、三端滚动监听 | App 用 scroll-view / H5+小程序用 onPageScroll |
| `recipe-http-instance.md` | 接口、http、request、拦截器、token、useRequest、上传下载 | 业务请求单例 api/request.ts + 拦截器 + 页面三态 |

## 新增配方约定

一个配方一个文件（不并入其它文件），新增时在本表登记一行；内容要求：

1. 消费者视角、可复制即用
2. 标注适用场景与三端差异
3. 与 `spec/` 冲突时以 `spec/` 为准，冲突本身应回写 spec
