import App from './App.uvue'
import { uViewProX } from '@/uni_modules/uview-pro-x'
import { zhCN, enUS } from './locales'
import themes from './theme'
import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'

export function createApp() {
	const app = createSSRApp(App)
	// pinia 必须在使用任何 store 之前注册
	app.use(createPinia())
	// 组件库安装：语言包 + 默认语言 + 主题列表
	app.use(uViewProX, {
		locale: {
			locales: [zhCN, enUS],
			defaultLocale: 'zh-CN',
			isForce: false
		},
		theme: themes
	})
	return {
		app
	}
}