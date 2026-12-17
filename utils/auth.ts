/**
 * 页面访问守卫
 *
 * uni-app x 没有 vue-router 的全局守卫，受保护页面自己调一次即可：
 *
 *   onLoad(() => {
 *       if (!ensureLogin()) return
 *       // 之后是受保护逻辑
 *   })
 */
import { useUserStore } from '@/store/user'

export const LOGIN_PAGE: string = '/pages/login/index'

/**
 * 已登录返回 true；未登录跳登录页并返回 false
 * - 二级页用 redirectTo：受保护页不留在栈里，登录后 back 能直接回上一页
 * - tab 页不能 redirectTo 到非 tab 页，tab 页请改用 uni.navigateTo
 */
export function ensureLogin(): boolean {
	const user = useUserStore()
	if (user.isLogin) return true
	uni.redirectTo({ url: LOGIN_PAGE })
	return false
}
