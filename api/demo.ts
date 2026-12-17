/**
 * 示例接口：默认走本地模拟数据，断网也能跑通 loading / data / error 三态
 * 接真实后端时：把 fetchDemoList 换成 request.get(...)，页面无需改动
 */
import { request } from './request'
import type { HttpAbortSignal } from '@/uni_modules/uview-pro-x'

export type DemoItem = {
	id: number
}

/**
 * 模拟请求：delay 毫秒后返回固定 3 条数据；fail 为 true 时走错误分支
 * 真实写法（注释保留，直接换掉函数体即可）：
 *
 * export function fetchDemoList(signal: HttpAbortSignal): Promise<DemoItem[]> {
 *     return request.get('/demo/list', null, { signal }) as Promise<DemoItem[]>
 * }
 */
export function fetchDemoList(fail: boolean, signal: HttpAbortSignal | null = null): Promise<DemoItem[]> {
	return new Promise<DemoItem[]>((resolve, reject) => {
		setTimeout(() => {
			// 模拟「请求已取消」：页面卸载或重新发起时不该再回调
			if (signal != null && signal.aborted) {
				reject(new Error('request aborted'))
				return
			}
			if (fail) {
				reject(new Error('mock request failed'))
				return
			}
			const list: DemoItem[] = []
			for (let i = 1; i <= 3; i++) {
				list.push({ id: i })
			}
			resolve(list)
		}, 600)
	})
}

/** 真实接口调用示例（接后端后可直接使用，勿删注释按需替换） */
export function fetchDemoListFromServer(signal: HttpAbortSignal): Promise<DemoItem[]> {
	return request.get('/demo/list', null, { signal }) as Promise<DemoItem[]>
}