#!/usr/bin/env node
/**
 * 清理计划（只读）：列出删掉某个示例单元时要动的文件 / 注册点 / 文案键
 *
 * 内置 8 个单元：components / form / request / utils / list / login / theme-locale-switch / pinia-store
 * 本脚本不写盘，只输出计划；真正的删除由 starter-cleanup 技能按计划执行。
 *
 * 用法：
 *   node scripts/cleanup-plan.mjs --all            列出全部单元
 *   node scripts/cleanup-plan.mjs --unit request   只看一个单元
 *   node scripts/cleanup-plan.mjs --all --json     机器可读
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/**
 * 单元矩阵
 * - files：要删的文件或目录（相对仓库根）
 * - routes：要同时从 pages.json 移除的 path
 * - entryPaths：要同时从 config/entries.ts 移除的入口
 * - localeKeys：会变成孤儿的文案键（精确键或前缀）
 * - manual：脚本删不了、必须手改的地方
 * - risks：删错的后果
 */
const UNITS = {
	components: {
		label: '组件示例页（按钮 / 标签 / 徽标 / 头像 / 开关 / 空状态 / 步骤条）',
		files: ['pages/demo/components'],
		routes: ['pages/demo/components/index'],
		entryPaths: ['pages/demo/components/index'],
		localeKeys: ['components', 'entries.componentsTitle', 'entries.componentsDesc'],
		manual: [
			'pages.json：删对应 pages 项',
			'config/entries.ts：删对应入口对象',
			'locales/lang/{zh,en}.json：删 components 组与 entries.componentsTitle / entries.componentsDesc'
		],
		risks: ['entries 还留着时，首页会跳到不存在的路由']
	},
	form: {
		label: '表单示例页（ux-form 校验 + picker）',
		files: ['pages/demo/form'],
		routes: ['pages/demo/form/index'],
		entryPaths: ['pages/demo/form/index'],
		localeKeys: ['form', 'entries.formTitle', 'entries.formDesc'],
		manual: [
			'pages.json：删对应 pages 项',
			'config/entries.ts：删对应入口对象',
			'locales/lang/{zh,en}.json：删 form 组与 entries.formTitle / entries.formDesc'
		],
		risks: ['表单规则里用到 FormRule / PickerOption 类型，若项目里再无表单，可同时清掉相关 import']
	},
	request: {
		label: '请求示例页（http 实例 + useRequest 三态）',
		files: ['pages/demo/request', 'api/demo.ts'],
		routes: ['pages/demo/request/index'],
		entryPaths: ['pages/demo/request/index'],
		localeKeys: ['request', 'entries.requestTitle', 'entries.requestDesc'],
		manual: [
			'pages.json：删对应 pages 项',
			'config/entries.ts：删对应入口对象',
			'locales/lang/{zh,en}.json：删 request 组与 entries.requestTitle / entries.requestDesc',
			'api/request.ts：保留（业务请求实例，接接口时还要用），只改 BASE_URL'
		],
		risks: ['api/request.ts 与 api/demo.ts 名字相近，别整目录删掉 api/']
	},
	utils: {
		label: '工具示例页（$u 工具函数 + pinia 计数）',
		files: ['pages/demo/utils'],
		routes: ['pages/demo/utils/index'],
		entryPaths: ['pages/demo/utils/index'],
		localeKeys: ['utils', 'entries.utilsTitle', 'entries.utilsDesc'],
		manual: [
			'pages.json：删对应 pages 项',
			'config/entries.ts：删对应入口对象',
			'locales/lang/{zh,en}.json：删 utils 组与 entries.utilsTitle / entries.utilsDesc',
			'store/counter.ts：若不再需要计数器，一并删除（见 pinia-store 单元）'
		],
		risks: ['utils 组键与 pinia-store 单元有重叠（计数器文案），按 pinia-store 一起删更干净']
	},
	list: {
		label: '分页列表示例页（翻页状态机 + ux-loadmore）',
		files: ['pages/demo/list', 'api/list.ts'],
		routes: ['pages/demo/list/index'],
		entryPaths: ['pages/demo/list/index'],
		localeKeys: ['list', 'entries.listTitle', 'entries.listDesc'],
		manual: [
			'pages.json：删对应 pages 项',
			'config/entries.ts：删对应入口对象',
			'locales/lang/{zh,en}.json：删 list 组与 entries.listTitle / entries.listDesc'
		],
		risks: ['api/list.ts 与 api/request.ts 名字相近，别整目录删 api/']
	},
	'login': {
		label: '登录闭环（登录页 + 登录接口 + 访问守卫 + 登录态持久化）',
		files: ['pages/login', 'api/auth.ts', 'utils/auth.ts'],
		routes: ['pages/login/index'],
		entryPaths: [],
		localeKeys: [
			'login',
			'mine.loginPrompt',
			'mine.loginSubtitle',
			'mine.login',
			'mine.logout',
			'mine.logoutTitle',
			'mine.logoutConfirm',
			'mine.logoutDone'
		],
		manual: [
			'pages.json：删 pages/login/index 注册',
			'pages/mine/index.uvue：删 profile 点击、登录/退出按钮与 displayName / profileSubtitle / primaryActionText 等 computed，昵称改回常量',
			'api/request.ts：删 redirectToLogin 与 handleResponseError 里的 401 分支（以及它们对 store / storage 的 import）',
			'store/user.ts：删 token / setLogin / logout 与本地存储读写，只留只读昵称（若连 store 一起删，见 pinia-store 单元）',
			'locales/lang/{zh,en}.json：删 login 组与 mine 下 8 个登录相关 key'
		],
		risks: [
			'删除顺序：先删页面使用方（mine / login 页）→ 再删 api/auth.ts 与 utils/auth.ts → 最后改 request.ts 与 store，每步跑一次 verify-all',
			'删掉 401 分支后，登录态过期只能由页面自己处理，request 层不再兜底',
			'config/storage.ts 的 LOGIN_EXPIRED_KEY 只服务登录页，可一并删'
		]
	},
	'theme-locale-switch': {
		label: '主题 / 暗黑 / 语言切换（我的页里的外观卡片 + theme.ts 裁剪）',
		// theme.ts 被 main.ts 直接 import，只能裁数组、不能删文件，所以不放 files
		files: [],
		routes: [],
		entryPaths: [],
		localeKeys: [
			'mine.themeLabel',
			'mine.darkLabel',
			'mine.localeLabel',
			'mine.themeDefault',
			'mine.themeGreen',
			'mine.darkAuto',
			'mine.darkLight',
			'mine.darkDark'
		],
		manual: [
			'pages/mine/index.uvue：删外观卡片里的主题色点 / 暗黑分段 / 语言分段',
			'pages/mine/index.uvue：同时删 darkModes / currentThemeName / currentLocaleName / themeDotColor / themeDisplayName 等 computed 与 useTheme 相关 import',
			'theme.ts：数组裁到只剩基线项 { name: BASE_THEME_NAME, color: {} }，不要删文件',
			'main.ts：从 locales 去掉 enUS（只留中文），themes 随之只剩一项',
			'locales/lang/en.json：不再需要英文时整份删除，并去掉 main.ts 里的 enUS import'
		],
		risks: [
			'theme.ts 被 main.ts 引用，不要直接删文件；要单主题就把数组裁到只剩基线项 { name: BASE_THEME_NAME, color: {} }',
			'删 en.json 后仍留着 main.ts 的 enUS import 会直接编译报错'
		]
	},
	'pinia-store': {
		label: 'pinia 状态（store/user.ts + store/counter.ts）',
		files: ['store'],
		routes: [],
		entryPaths: [],
		localeKeys: [
			'utils.counterTitle',
			'utils.increment',
			'utils.decrement',
			'utils.reset',
			'utils.countText'
		],
		manual: [
			'pages/demo/utils/index.uvue：删计数器卡片（整页删则一起取消 pages 注册）',
			'pages/mine/index.uvue：昵称改为常量或删 user store 用法',
			'main.ts：不再用 pinia 时删 createPinia 与 app.use(createPinia())'
		],
		risks: ['createPinia 必须在任何 store 使用前注册，删 store 时记得同步删 main.ts 的注册']
	}
}

/** 解析带注释的 JSON（pages.json 允许 // 与 /* *​/ 注释与尾随逗号） */
function parseJsonc(text) {
	let out = ''
	let i = 0
	let inStr = false
	let inLine = false
	let inBlock = false
	while (i < text.length) {
		const ch = text[i]
		const next = text[i + 1]
		if (inLine) {
			if (ch === '\n') {
				inLine = false
				out += ch
			}
			i++
			continue
		}
		if (inBlock) {
			if (ch === '*' && next === '/') {
				inBlock = false
				i += 2
				continue
			}
			i++
			continue
		}
		if (inStr) {
			out += ch
			if (ch === '\\') {
				out += next ?? ''
				i += 2
				continue
			}
			if (ch === '"') inStr = false
			i++
			continue
		}
		if (ch === '"') {
			inStr = true
			out += ch
			i++
			continue
		}
		if (ch === '/' && next === '/') {
			inLine = true
			i += 2
			continue
		}
		if (ch === '/' && next === '*') {
			inBlock = true
			i += 2
			continue
		}
		out += ch
		i++
	}
	return JSON.parse(out.replace(/,\s*([}\]])/g, '$1'))
}

function flatten(obj, prefix = '', out = {}) {
	for (const key of Object.keys(obj)) {
		const value = obj[key]
		const full = prefix === '' ? key : prefix + '.' + key
		if (value != null && typeof value === 'object' && !Array.isArray(value)) flatten(value, full, out)
		else out[full] = value
	}
	return out
}

function countFiles(abs) {
	const stat = fs.statSync(abs)
	if (stat.isFile()) return 1
	let total = 0
	for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
		const full = path.join(abs, entry.name)
		total += entry.isDirectory() ? countFiles(full) : 1
	}
	return total
}

/** 读取当前仓库状态，供计划标注「实际会删几条」 */
function readState() {
	const state = { routes: [], entryPaths: [], zhKeys: [] }

	const pagesJsonPath = path.join(ROOT, 'pages.json')
	if (fs.existsSync(pagesJsonPath)) {
		try {
			const json = parseJsonc(fs.readFileSync(pagesJsonPath, 'utf8'))
			const list = Array.isArray(json.pages) ? json.pages : []
			state.routes = list.filter((p) => p != null && typeof p.path === 'string').map((p) => p.path)
		} catch (e) {
			state.pagesJsonError = e.message
		}
	}

	const entriesPath = path.join(ROOT, 'config', 'entries.ts')
	if (fs.existsSync(entriesPath)) {
		const text = fs.readFileSync(entriesPath, 'utf8')
		const re = /\bpath\s*:\s*(['"])([^'"]+)\1/g
		let matched = re.exec(text)
		while (matched != null) {
			state.entryPaths.push(matched[2])
			matched = re.exec(text)
		}
	}

	const zhPath = path.join(ROOT, 'locales', 'lang', 'zh.json')
	if (fs.existsSync(zhPath)) {
		try {
			const json = JSON.parse(fs.readFileSync(zhPath, 'utf8'))
			const demo = json.demo
			if (demo != null && typeof demo === 'object') state.zhKeys = Object.keys(flatten(demo))
		} catch (e) {
			state.zhKeysError = e.message
		}
	}

	return state
}

/** 单个单元的计划 */
function buildPlan(unitName, state) {
	const unit = UNITS[unitName]
	const files = []
	for (const item of unit.files) {
		const abs = path.join(ROOT, item)
		if (!fs.existsSync(abs)) {
			files.push({ path: item, exists: false, fileCount: 0 })
			continue
		}
		files.push({ path: item, exists: true, fileCount: countFiles(abs) })
	}

	const routes = unit.routes.map((r) => ({ path: r, registered: state.routes.indexOf(r) >= 0 }))
	const entryPaths = unit.entryPaths.map((p) => ({ path: p, present: state.entryPaths.indexOf(p) >= 0 }))

	const localeKeys = []
	for (const key of state.zhKeys) {
		for (const pattern of unit.localeKeys) {
			if (key === pattern || key.indexOf(pattern + '.') === 0) {
				localeKeys.push('demo.' + key)
				break
			}
		}
	}

	return {
		unit: unitName,
		label: unit.label,
		files,
		routes,
		entryPaths,
		localeKeys: localeKeys.sort(),
		manual: unit.manual,
		risks: unit.risks
	}
}

function printPlan(plan) {
	console.log('\n[cleanup-plan] 单元：' + plan.unit + ' —— ' + plan.label)

	console.log('  将删文件：')
	if (plan.files.length === 0) console.log('    （本单元不删文件）')
	for (const f of plan.files) {
		console.log('    ' + (f.exists ? '- ' + f.path + (f.fileCount > 1 ? '/  （' + f.fileCount + ' 个文件）' : '') : '· ' + f.path + '（当前不存在，跳过）'))
	}

	console.log('  需改注册点：')
	if (plan.routes.length === 0 && plan.entryPaths.length === 0) console.log('    （无路由 / 入口改动）')
	for (const r of plan.routes) {
		console.log('    pages.json ← ' + (r.registered ? '删 ' : '无 ') + r.path)
	}
	for (const e of plan.entryPaths) {
		console.log('    config/entries.ts ← ' + (e.present ? '删 ' : '无 ') + e.path)
	}

	console.log('  将变孤儿的文案键（zh / en 同步删）：')
	if (plan.localeKeys.length === 0) console.log('    （无）')
	for (const key of plan.localeKeys) console.log('    ' + key)

	console.log('  手动处理：')
	for (const item of plan.manual) console.log('    - ' + item)

	if (plan.risks.length > 0) {
		console.log('  风险：')
		for (const item of plan.risks) console.log('    ! ' + item)
	}
}

function main() {
	const argv = process.argv.slice(2)
	const json = argv.includes('--json')
	const all = argv.includes('--all')
	const unitIdx = argv.indexOf('--unit')
	const unitArg = unitIdx >= 0 ? argv[unitIdx + 1] : null

	if (!all && (unitArg == null || unitArg === '')) {
		console.error('用法：node scripts/cleanup-plan.mjs --all | --unit <name> [--json]')
		console.error('可用单元：' + Object.keys(UNITS).join(', '))
		process.exitCode = 1
		return
	}

	if (unitArg != null && unitArg !== '' && UNITS[unitArg] == null) {
		console.error('未知单元：' + unitArg)
		console.error('可用单元：' + Object.keys(UNITS).join(', '))
		process.exitCode = 1
		return
	}

	const state = readState()
	if (state.pagesJsonError != null) console.error('[cleanup-plan] pages.json 解析失败：' + state.pagesJsonError)
	if (state.zhKeysError != null) console.error('[cleanup-plan] zh.json 解析失败：' + state.zhKeysError)

	const names = all ? Object.keys(UNITS) : [unitArg]
	const plans = names.map((name) => buildPlan(name, state))

	if (json) {
		console.log(JSON.stringify({ units: plans }, null, 2))
		return
	}

	for (const plan of plans) printPlan(plan)
	console.log('\n[cleanup-plan] 只读脚本，未改动任何文件；按计划操作后跑 node scripts/verify-all.mjs 收口')
}

main()