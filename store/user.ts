/**
 * 用户 Store（setup store 写法）
 * - state：ref
 * - getter：computed
 * - action：普通函数
 * - 持久化：token 与资料写本地存储，冷启动自动回填（pinia 本身不持久化）
 */
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { TOKEN_KEY, USER_KEY } from '@/config/storage'

/** 本地缓存的用户资料：与 token 分开存，资料缺失时仍可凭 token 维持登录态 */
type UserCache = {
	token: string
	nickname: string
	avatar: string
}

export const useUserStore = defineStore('user', () => {
	// state
	const token = ref<string>('')
	const nickname = ref<string>('')
	const avatar = ref<string>('')

	// 初始化回填：store 首次被使用时执行，此时 uni API 一定可用
	const savedToken = uni.getStorageSync(TOKEN_KEY)
	if (savedToken != null && typeof savedToken == 'string') {
		token.value = savedToken as string
	}
	const savedCache = uni.getStorageSync(USER_KEY)
	if (savedCache != null && typeof savedCache == 'string' && (savedCache as string).length > 0) {
		try {
			const cache = JSON.parse(savedCache as string) as UserCache
			// 缓存可能来自旧版本（字段缺失），逐字段判类型，避免 undefined 带进界面
			if (typeof cache.nickname == 'string') nickname.value = cache.nickname
			if (typeof cache.avatar == 'string') avatar.value = cache.avatar
		} catch (e) {
			// 缓存损坏：当作没登录，别让脏数据进界面
			uni.removeStorageSync(USER_KEY)
		}
	}

	// getters
	const isLogin = computed((): boolean => token.value.length > 0)

	// actions
	function persist(): void {
		uni.setStorageSync(TOKEN_KEY, token.value)
		const cache: UserCache = {
			token: token.value,
			nickname: nickname.value,
			avatar: avatar.value
		}
		uni.setStorageSync(USER_KEY, JSON.stringify(cache))
	}

	/** 登录成功：token 与资料一起落盘，之后重启应用仍是登录态 */
	function setLogin(nextToken: string, name: string, url: string): void {
		token.value = nextToken
		nickname.value = name
		avatar.value = url
		persist()
	}

	function setNickname(name: string): void {
		nickname.value = name
		persist()
	}

	function setAvatar(url: string): void {
		avatar.value = url
		persist()
	}

	/** 退出登录：内存与本地存储一起清，避免残留 token 继续注入请求头 */
	function logout(): void {
		token.value = ''
		nickname.value = ''
		avatar.value = ''
		uni.removeStorageSync(TOKEN_KEY)
		uni.removeStorageSync(USER_KEY)
	}

	return {
		token,
		nickname,
		avatar,
		isLogin,
		setLogin,
		setNickname,
		setAvatar,
		logout
	}
})
