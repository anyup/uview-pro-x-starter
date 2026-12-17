/**
 * 环境配置：切环境只改下面的 ENV 常量
 *
 * 为什么不用 .env：uni-app x 的构建期变量注入在各端表现不一致，
 * 这里用「常量 → 配置表」的显式映射，三端行为一致、类型可查。
 * 需要运行时切环境（如测试包内置切换入口）时，读本地存储后再取对应项即可。
 */

export type EnvName = 'dev' | 'test' | 'prod'

export type EnvConfig = {
	/** 接口根地址 */
	baseURL: string
	/** 请求超时（毫秒） */
	timeout: number
}

/** 当前环境：dev / test / prod，发版前改成 'prod' */
export const ENV: EnvName = 'dev'

const ENV_CONFIGS: Map<EnvName, EnvConfig> = new Map<EnvName, EnvConfig>([
	[
		'dev',
		{
			baseURL: 'https://dev-api.example.com',
			timeout: 15000
		}
	],
	[
		'test',
		{
			baseURL: 'https://test-api.example.com',
			timeout: 15000
		}
	],
	[
		'prod',
		{
			baseURL: 'https://api.example.com',
			timeout: 15000
		}
	]
])

/** 按当前 ENV 取配置；环境名写错时兜底到 dev，避免整个应用因 baseURL 为空而不可用 */
export function getEnvConfig(): EnvConfig {
	const config = ENV_CONFIGS.get(ENV)
	if (config != null) return config
	return ENV_CONFIGS.get('dev') as EnvConfig
}

/** 当前环境配置：模块只求值一次，全应用共享 */
export const currentEnv: EnvConfig = getEnvConfig()
