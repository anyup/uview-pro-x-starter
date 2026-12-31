# App 端崩溃 / 闪退排查

> 纪律：日志与栈是事实，引擎内部机理只能标注「推测」；**未复现、未验证前不下根因结论**。结论经用户 App 真机验证通过后，才固化进 `spec/05` 或 `known-signatures.md`。

## 第 1 步：取证

- **原生日志**（用户贴出的 logcat，常见为 `app-crash.txt`），抓三类行：
  - 引擎异常消息：`UNIAPPX_LOG:SharedDataAndroid: "FlushJobs ... error=..."`
  - 异常类型：`libc++abi: terminating due to uncaught exception ...`
  - 退出信号：`Process ... exited due to signal N`
- **dump 文件**：`unpackage/logs/android/` 下 `YYYYMMDD_HHMMSS_PID_io.dcloud.uniappx_crash.dmp`（同名 `.log` 记录设备侧路径）。同日多个 dump 都要记录，确认是否同一签名。
- **环境事实**（报障与复现都要写清）：
  - 崩溃页面路由（如 `pages/detail/index`）与触发时的操作步骤
  - `manifest.json` 是否 `"uni-app-x": { "vapor": true }`
  - HBuilderX 版本、运行端（Android / iOS / 鸿蒙）与基座版本
  - 是否偶发、是否必现（必现次数 / 偶发复现概率）

## 第 2 步：查签名

先对 [`known-signatures.md`](known-signatures.md) 查表：按「信号 + 线程 + 关键特征」匹配，命中即跳到对应修法，不命中走第 3 步全新排查。

- 同一现象、同日多个 dump 签名是否一致（= 确定性触发还是偶发）；
- 签名与历史条目不同就是新问题，不得援引历史结论。

## 第 3 步：最小复现与隔离

1. **排除编译脱节**：全量重新编译后再测，避免拿旧产物下结论。
2. **最小复现**：从崩溃页剥离到能复现的最少模板与脚本；二分注释可疑块，一次只动一个变量。
3. **对照实验**：区分是否仅 App 端出现（H5 / 小程序是否正常）、是否与特定操作顺序有关（如返回、关闭浮层、页面销毁窗口）。
4. **非必现问题**：每轮对照实验至少 8~10 次操作循环再下判断。
5. **先规避再求根治**：优先把依赖从「模板表达式 / 页面生命周期竞态」移到数据层、结构层或显式清理（定时器句柄保存、`onUnload` 清理、`onBackPress` 先关浮层），确认有效再整理根因。

## 第 4 步：报障与收尾

向 DCloud 报障时附齐：

- dump 文件（及同名 `.log`）
- 日志原文三行（引擎异常消息 / 异常类型 / 退出信号）
- 环境事实（HBuilderX 版本、运行端、基座版本、`vapor` 开关、页面路由）
- 最小复现步骤与对照实验结论（含「去掉哪一处即不崩」这类可验证结论）

收尾：规避写法回写 `spec/05` 红线表 / 症状表或 `known-signatures.md` 对应条目；在代码注释就地写明约束（代码即文档）；修复是否成立以用户 App 真机复测为准。
