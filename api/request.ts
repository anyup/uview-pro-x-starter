/**
 * 业务请求实例（模块级单例）
 * 规则见 .agents/skills/uview-pro-x/references/recipes/recipe-http-instance.md
 */
import { http } from '@/uni_modules/uview-pro-x'
import type { JsonObject, HttpInstance, ResolvedHttpConfig, HttpResponse, HttpError } from '@/uni_modules/uview-pro-x'
import { currentEnv } from '@/config/env'
import { TOKEN_KEY, LOGIN_EXPIRED_KEY } from '@/config/storage'
import { useUserStore } from '@/store/user'

/** 后端地址来自环境配置：切环境改 config/env.ts 的 ENV，不要在这里改 */
export const BASE_URL: string = currentEnv.baseURL

/** 默认请求头：模块级只建一次 */
const defaultHeaders: JsonObject = {}
defaultHeaders['content-type'] = 'application/json'
defaultHeaders['x-client'] = 'uview-pro-x-starter'

/**
 * 请求拦截器：token 每次请求实时读取，登录 / 登出后立即生效
 * 返回 null 表示中断本次请求（例如未登录场景）
 */
export const injectToken = (config: ResolvedHttpConfig): ResolvedHttpConfig | null => {
	const token = uni.getStorageSync(TOKEN_KEY)
	if (token != null && typeof token == 'string' && (token as string).length > 0) {
		config.headers['authorization'] = 'Bearer ' + (token as string)
	}
	return config
}

/** 响应拦截器（成功）：解包唯一位置，页面拿到的就是业务数据 */
export const unwrapResponse = (response: HttpResponse): any => {
	return response.data
}

/** 并发 401 的上次处理时间：3 秒内只处理一次，避免多个请求同时失败时重复 reLaunch */
let lastUnauthorizedAt = 0

/**
 * 登录态失效的统一出口：清登录态 + 回登录页
 * - 只在「本地已有登录态」时处理：登录接口自身返回 401 属于账号密码错误，不应跳转
 * - pinia 尚未就绪（极少数启动期请求）时退化为只清本地凭证
 */
function redirectToLogin(): void {
	let loggedIn = false
	try {
		loggedIn = useUserStore().isLogin
	} catch (e) {
		const token = uni.getStorageSync(TOKEN_KEY)
		loggedIn = token != null && typeof token == 'string' && (token as string).length > 0
	}
	if (!loggedIn) return
	const now = Date.now()
	if (now - lastUnauthorizedAt < 3000) return
	lastUnauthorizedAt = now

	try {
		useUserStore().logout()
	} catch (e) {
		uni.removeStorageSync(TOKEN_KEY)
	}
	// 标记交给登录页消费（提示「登录已过期」），文案走 i18n，不在接口层硬编码
	uni.setStorageSync(LOGIN_EXPIRED_KEY, '1')
	uni.reLaunch({ url: '/pages/login/index' })
}

/** 响应拦截器（失败）：401 统一回登录页，其余只记录，页面按需再提示 */
export const handleResponseError = (error: HttpError): HttpError => {
	if (error.status === 401) {
		redirectToLogin()
		return error
	}
	console.warn('[request] ' + error.code + ' / ' + error.status.toString())
	return error
}

/**
 * 业务实例：ESM 模块只执行一次，所有页面 import 到的都是同一份实例，
 * 因此 baseURL / 超时 / 请求头 / 拦截器全站共享
 */
export const request: HttpInstance = http.create({
	baseURL: BASE_URL,
	timeout: currentEnv.timeout,
	headers: defaultHeaders
})

// create 不继承拦截器，只在模块顶层注册一次（拦截器没有 eject，页面里不要重复注册）
request.interceptors.request.use(injectToken)
request.interceptors.response.use(unwrapResponse, handleResponseError)