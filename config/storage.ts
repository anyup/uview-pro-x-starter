/**
 * 本地存储 key 统一出口
 *
 * 请求拦截器（api/request.ts）、用户 store（store/user.ts）、登录页三处共用，
 * 分散写字符串迟早会对不上，统一从这里取。
 */

/** 登录凭证：请求拦截器每次请求实时读取，登录 / 登出后立即生效 */
export const TOKEN_KEY: string = 'token'

/** 用户资料缓存（JSON 字符串，含 token / nickname / avatar） */
export const USER_KEY: string = 'user_profile'

/** 登录过期标记：401 跳转前写入，登录页读到后提示「登录已过期」并清除 */
export const LOGIN_EXPIRED_KEY: string = 'login_expired'
