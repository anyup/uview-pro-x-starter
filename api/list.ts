/**
 * 分页列表示例接口：默认走本地 mock（断网也能翻页），接后端时换成 fetchListPageFromServer
 * 页面只依赖 ListPage 形状 { items, hasMore }，换实现不用改页面
 */
import { request } from './request'
import type { HttpAbortSignal, JsonObject } from '@/uni_modules/uview-pro-x'

export type ListItem = {
	/** 唯一 id：翻页追加时用作 key，也是「示例数据 N」的序号 */
	id: number
}

export type ListPage = {
	items: ListItem[]
	/** 是否还有下一页 */
	hasMore: boolean
}

/** mock 总量：10 + 10 + 10 + 2，第四页之后才会出现「没有更多」 */
const MOCK_TOTAL = 32

/** 模拟分页请求：page 从 1 开始，500ms 后返回；signal 取消时 reject */
export function fetchListPage(page: number, size: number, signal: HttpAbortSignal | null = null): Promise<ListPage> {
	return new Promise<ListPage>((resolve, reject) => {
		setTimeout(() => {
			// 模拟「请求已取消」：页面卸载或重新发起时不该再回调
			if (signal != null && signal.aborted) {
				reject(new Error('request aborted'))
				return
			}
			const start = (page - 1) * size
			const end = start + size < MOCK_TOTAL ? start + size : MOCK_TOTAL
			const items: ListItem[] = []
			for (let i = start; i < end; i++) {
				items.push({ id: i + 1 })
			}
			resolve({ items: items, hasMore: end < MOCK_TOTAL })
		}, 500)
	})
}

/**
 * 真实分页接口写法（接后端后替换上面的 fetchListPage）：
 * 用 await 拿解包后的业务数据再逐字段映射，不写 `as Promise<T>`
 */
export async function fetchListPageFromServer(page: number, size: number, signal: HttpAbortSignal): Promise<ListPage> {
	const params: JsonObject = {}
	params['page'] = page
	params['size'] = size
	const data = await request.get('/list/page', params, { signal: signal })
	const res = data as JsonObject

	const rawItems = res['items'] as ListItem[]
	const items: ListItem[] = []
	if (rawItems != null) {
		for (let i = 0; i < rawItems.length; i++) {
			const raw = rawItems[i]
			items.push({ id: raw.id })
		}
	}
	const hasMore = res['hasMore'] as boolean
	return { items: items, hasMore: hasMore == true }
}
