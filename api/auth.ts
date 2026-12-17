/**
 * 登录接口：默认走本地 mock，后端就绪后把 login 的实现换成 loginFromServer
 * 演示账号 admin / 密码 123456（只在 mock 分支生效）
 */
import { request } from './request'
import type { JsonObject, HttpAbortSignal } from '@/uni_modules/uview-pro-x'

export type LoginParams = {
	username: string
	password: string
}

export type LoginResult = {
	token: string
	nickname: string
	avatar: string
}

const DEMO_USERNAME: string = 'admin'
const DEMO_PASSWORD: string = '123456'

/**
 * 模拟登录：delay 毫秒后校验演示账号；signal 用于页面卸载 / 重复提交时取消
 * 接真实后端时把函数体换成 return loginFromServer(params, signal != null ? signal : request.abortController().signal)
 */
export function login(params: LoginParams, signal: HttpAbortSignal | null = null): Promise<LoginResult> {
	return new Promise<LoginResult>((resolve, reject) => {
		setTimeout(() => {
			// 模拟「请求已取消」：页面已卸载或重复提交时不该再回调
			if (signal != null && signal.aborted) {
				reject(new Error('request aborted'))
				return
			}
			if (params.username != DEMO_USERNAME || params.password != DEMO_PASSWORD) {
				reject(new Error('invalid credentials'))
				return
			}
			const result: LoginResult = {
				token: 'demo-token-' + Date.now().toString(),
				nickname: params.username,
				avatar: ''
			}
			resolve(result)
		}, 600)
	})
}

/** 真实登录接口：响应拦截器已解包，拿到的就是业务数据 */
export async function loginFromServer(params: LoginParams, signal: HttpAbortSignal): Promise<LoginResult> {
	const body: JsonObject = {}
	body['username'] = params.username
	body['password'] = params.password
	const data = await request.post('/auth/login', body, { signal })
	return data as LoginResult
}
