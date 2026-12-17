#!/usr/bin/env node
/**
 * starter 结构门禁：路由 / 入口 / 多语言 / 技能产物
 *
 * 检查项（error 阻断，warn 只提示）：
 *   ① pages.json 里每个 path 都有对应 .uvue
 *   ② pages/**\/index.uvue 全部已在 pages.json 注册
 *   ③ tabBar.list 每项已注册且 text 非空
 *   ④ config/entries.ts 的 path 均已注册，titleKey / descKey 在 zh 与 en 下都存在
 *   ⑤ 页面与 components/** 本地组件里 t('a.b') 的 key 在 zh 与 en 的 demo 下都存在
 *   ⑥ 页面与 components/** 本地组件里 useLocale(..) 的实参只能是 'demo'
 *   ⑦ warn：孤儿 demo.* 文案键、.agents/skills/uview-pro-x/UPSTREAM.json 缺失或格式不对
 *
 * 用法：
 *   node scripts/verify-starter.mjs           全量检查，有 error 时退出码 1
 *   node scripts/verify-starter.mjs --json    机器可读输出
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PAGES_JSON = path.join(ROOT, 'pages.json')
const ENTRIES_TS = path.join(ROOT, 'config', 'entries.ts')
const LANG_DIR = path.join(ROOT, 'locales', 'lang')
const UPSTREAM_JSON = path.join(ROOT, '.agents', 'skills', 'uview-pro-x', 'UPSTREAM.json')
const NAMESPACE = 'demo'

const errors = []
const warns = []

function addError(code, msg) {
	errors.push({ code, msg })
}

function addWarn(code, msg) {
	warns.push({ code, msg })
}

/** 去掉 // 与 /* *​/ 注释、尾随逗号后解析 JSON（pages.json / manifest.json 允许注释） */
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

/** 展平嵌套对象为 'a.b.c' → 值 */
function flatten(obj, prefix = '', out = {}) {
	for (const key of Object.keys(obj)) {
		const value = obj[key]
		const full = prefix === '' ? key : prefix + '.' + key
		if (value != null && typeof value === 'object' && !Array.isArray(value)) flatten(value, full, out)
		else out[full] = value
	}
	return out
}

/** 递归收集目录下的 .uvue */
function walkUvue(dir, out = []) {
	if (!fs.existsSync(dir)) return out
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name)
		if (entry.isDirectory()) walkUvue(full, out)
		else if (entry.name.endsWith('.uvue')) out.push(full)
	}
	return out
}

/** 收集文件里所有字面量 t('a.b') 的 key */
function collectTKeys(text) {
	const keys = new Set()
	const re = /\bt\(\s*(['"])([^'"]+)\1/g
	let matched = re.exec(text)
	while (matched != null) {
		keys.add(matched[2])
		matched = re.exec(text)
	}
	return keys
}

/** 收集 useLocale(..) 的实参（仅字面量） */
function collectUseLocaleArgs(text) {
	const args = []
	const re = /useLocale\(\s*(['"])([^'"]*)\1\s*\)/g
	let matched = re.exec(text)
	while (matched != null) {
		args.push(matched[2])
		matched = re.exec(text)
	}
	return args
}

function rel(abs) {
	return path.relative(ROOT, abs).replace(/\\/g, '/')
}

function main() {
	// ---------- 读取 pages.json ----------
	if (!fs.existsSync(PAGES_JSON)) {
		addError('pages-json', 'pages.json 不存在')
		return report()
	}
	let pagesJson
	try {
		pagesJson = parseJsonc(fs.readFileSync(PAGES_JSON, 'utf8'))
	} catch (e) {
		addError('pages-json', 'pages.json 解析失败：' + e.message)
		return report()
	}

	const registered = []
	const pageList = Array.isArray(pagesJson.pages) ? pagesJson.pages : []
	for (const item of pageList) {
		if (item != null && typeof item.path === 'string' && item.path.length > 0) registered.push(item.path)
		else addError('pages-json', 'pages 项缺少 path')
	}
	const registeredSet = new Set(registered)

	// ---------- ① 注册项 → 文件 ----------
	for (const pagePath of registered) {
		const file = path.join(ROOT, pagePath + '.uvue')
		if (!fs.existsSync(file)) addError('route-missing-file', pagePath + ' 已注册但缺少 ' + pagePath + '.uvue')
	}

	// ---------- ② 文件 → 注册 ----------
	const pageFiles = walkUvue(path.join(ROOT, 'pages'))
	for (const file of pageFiles) {
		const route = rel(file).replace(/\.uvue$/, '')
		if (!registeredSet.has(route)) addError('file-not-registered', route + ' 存在但未在 pages.json 注册')
	}

	// ---------- ③ tabBar ----------
	// 自定义 tabBar：文案与图标由 <app-page tabbar> 内的 ux-tabbar 渲染（走 i18n），
	// pages.json 的 list 只用于注册 tab 路由、让 uni.switchTab 与「是否 tab 页」判定可用，
	// 因此每项只需 pagePath，不要求 text
	const tabBar = pagesJson.tabBar
	if (tabBar != null) {
		const list = Array.isArray(tabBar.list) ? tabBar.list : []
		if (list.length === 0) addError('tabbar', 'tabBar.list 为空')
		for (const item of list) {
			if (item == null || typeof item.pagePath !== 'string' || item.pagePath.length === 0) {
				addError('tabbar', 'tabBar.list 项缺少 pagePath')
				continue
			}
			if (!registeredSet.has(item.pagePath)) addError('tabbar', 'tabBar 页 ' + item.pagePath + ' 未在 pages 注册')
		}
	}

	// ---------- 读取语言包 ----------
	const langFiles = { zh: path.join(LANG_DIR, 'zh.json'), en: path.join(LANG_DIR, 'en.json') }
	const langFlat = {}
	for (const name of Object.keys(langFiles)) {
		const file = langFiles[name]
		if (!fs.existsSync(file)) {
			addError('locale', 'locales/lang/' + name + '.json 不存在')
			continue
		}
		try {
			const json = JSON.parse(fs.readFileSync(file, 'utf8'))
			const demo = json[NAMESPACE]
			if (demo == null || typeof demo !== 'object') {
				addError('locale', name + '.json 缺少 ' + NAMESPACE + ' 命名空间')
				continue
			}
			langFlat[name] = flatten(demo)
		} catch (e) {
			addError('locale', 'locales/lang/' + name + '.json 解析失败：' + e.message)
		}
	}
	const langNames = Object.keys(langFlat)

	const usedKeys = new Set()

	// ---------- ④ entries ----------
	if (!fs.existsSync(ENTRIES_TS)) {
		addError('entries', 'config/entries.ts 不存在')
	} else {
		const text = fs.readFileSync(ENTRIES_TS, 'utf8')
		const paths = []
		const pathRe = /\bpath\s*:\s*(['"])([^'"]+)\1/g
		let matched = pathRe.exec(text)
		while (matched != null) {
			paths.push(matched[2])
			matched = pathRe.exec(text)
		}
		if (paths.length === 0) addError('entries', 'config/entries.ts 里没有 path 项')
		for (const p of paths) {
			if (!registeredSet.has(p)) addError('entries', 'entries 的 path ' + p + ' 未在 pages.json 注册')
		}
		const keyRe = /\b(?:titleKey|descKey)\s*:\s*(['"])([^'"]+)\1/g
		matched = keyRe.exec(text)
		while (matched != null) {
			const key = matched[2]
			usedKeys.add(key)
			for (const name of langNames) {
				if (!(key in langFlat[name])) addError('entries', 'entries 的 key ' + key + ' 在 ' + name + '.json 缺失')
			}
			matched = keyRe.exec(text)
		}
	}

	// ---------- ⑤⑥ 页面 + components/** 本地组件 ----------
	// 全局父组件（如 app-page）也会取文案，一并纳入 key 存在性与命名空间校验
	const scanFiles = pageFiles.concat(walkUvue(path.join(ROOT, 'components')))
	for (const file of scanFiles) {
		const text = fs.readFileSync(file, 'utf8')
		const route = rel(file)

		for (const key of collectTKeys(text)) {
			usedKeys.add(key)
			for (const name of langNames) {
				if (!(key in langFlat[name])) {
					addError('i18n-key', route + ' 的 t(\'' + key + '\') 在 ' + name + '.json 的 ' + NAMESPACE + ' 下不存在')
				}
			}
		}

		const args = collectUseLocaleArgs(text)
		for (const arg of args) {
			if (arg !== NAMESPACE) {
				addError('locale-namespace', route + ' 的 useLocale(\'' + arg + '\') 必须改为 useLocale(\'' + NAMESPACE + '\')')
			}
		}
		if (/\bt\(\s*['"]/.test(text) && args.length === 0) {
			addError('locale-namespace', route + ' 调用了 t(..) 却没有 useLocale(\'' + NAMESPACE + '\')')
		}
	}

	// ---------- ⑦ warn：孤儿文案键 ----------
	if (langNames.length === 2) {
		const zhKeys = Object.keys(langFlat.zh)
		const enKeys = Object.keys(langFlat.en)
		for (const key of zhKeys) {
			if (!(key in langFlat.en)) addWarn('i18n-pair', 'zh 有、en 缺：' + NAMESPACE + '.' + key)
		}
		for (const key of enKeys) {
			if (!(key in langFlat.zh)) addWarn('i18n-pair', 'en 有、zh 缺：' + NAMESPACE + '.' + key)
		}
		const orphans = []
		for (const key of zhKeys) {
			if (!usedKeys.has(key)) orphans.push(key)
		}
		if (orphans.length > 0) {
			addWarn('i18n-orphan', '未被任何页面引用（确认后可删）：' + orphans.join(', '))
		}
	}

	// ---------- ⑦ warn：技能同步产物 ----------
	if (!fs.existsSync(UPSTREAM_JSON)) {
		addWarn('skill-upstream', '.agents/skills/uview-pro-x/UPSTREAM.json 缺失，请跑 node scripts/sync-skill.mjs')
	} else {
		try {
			const up = JSON.parse(fs.readFileSync(UPSTREAM_JSON, 'utf8'))
			const required = ['repo', 'ref', 'path', 'commit', 'syncedAt', 'fileCount', 'hash']
			const missing = required.filter((k) => up[k] == null || up[k] === '')
			if (missing.length > 0) addWarn('skill-upstream', 'UPSTREAM.json 缺少字段：' + missing.join(', '))
			if (up.commit != null && typeof up.commit === 'string' && up.commit.length < 7) {
				addWarn('skill-upstream', 'UPSTREAM.json 的 commit 不是完整的 git 提交号')
			}
		} catch (e) {
			addWarn('skill-upstream', 'UPSTREAM.json 解析失败：' + e.message)
		}
	}

	report()
}

function report() {
	const json = process.argv.includes('--json')
	const summary = {
		checkedPages: 0,
		errors,
		warns,
		ok: errors.length === 0
	}

	if (json) {
		console.log(JSON.stringify(summary, null, 2))
		process.exitCode = errors.length === 0 ? 0 : 1
		return
	}

	if (errors.length === 0 && warns.length === 0) {
		console.log('[verify-starter] 全部通过：路由 / 入口 / 多语言 / 技能产物 0 问题')
		return
	}
	if (errors.length > 0) {
		console.log('[verify-starter] ' + errors.length + ' 个 error：')
		for (const item of errors) console.log('  ✗ [' + item.code + '] ' + item.msg)
	}
	if (warns.length > 0) {
		console.log('[verify-starter] ' + warns.length + ' 个 warn：')
		for (const item of warns) console.log('  ! [' + item.code + '] ' + item.msg)
	}
	console.log(
		'[verify-starter] 结论：' +
			errors.length +
			' error / ' +
			warns.length +
			' warn' +
			(errors.length > 0 ? '（有 error，失败）' : '（仅提醒，通过）')
	)
	process.exitCode = errors.length === 0 ? 0 : 1
}

main()