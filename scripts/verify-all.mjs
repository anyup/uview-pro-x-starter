#!/usr/bin/env node
/**
 * 一键门禁：顺序跑三项校验并汇总（CI 与本地同一条命令）
 *
 *   1. scripts/verify-starter.mjs            路由 / 入口 / 多语言 / 技能产物
 *   2. scripts/verify-uvue-css.mjs           App 端 UCSS 红线
 *   3. .agents/skills/uview-pro-x/scripts/verify-ux-usage.mjs   <ux-*> 用法（pages + components 本地组件，用实装库比对）
 *
 * 用法：
 *   node scripts/verify-all.mjs              任一失败则退出码 1
 *   node scripts/verify-all.mjs --json       机器可读汇总
 *   node scripts/verify-all.mjs --skip-skill 跳过第 3 项（技能尚未同步 / 离线时用）
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SKILL_USAGE = path.join(ROOT, '.agents', 'skills', 'uview-pro-x', 'scripts', 'verify-ux-usage.mjs')

const argv = process.argv.slice(2)
const json = argv.includes('--json')
const skipSkill = argv.includes('--skip-skill')

function runNode(args) {
	const result = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' })
	return {
		exitCode: result.status == null ? 1 : result.status,
		stdout: (result.stdout ?? '').trim(),
		stderr: (result.stderr ?? '').trim()
	}
}

const steps = []

steps.push({ name: 'verify-starter', ...runNode(['scripts/verify-starter.mjs']) })
steps.push({ name: 'verify-uvue-css', ...runNode(['scripts/verify-uvue-css.mjs']) })

if (skipSkill) {
	steps.push({ name: 'verify-ux-usage', skipped: true, exitCode: 0, stdout: '', stderr: '' })
} else if (!fs.existsSync(SKILL_USAGE)) {
	steps.push({
		name: 'verify-ux-usage',
		skipped: false,
		exitCode: 1,
		stdout: '',
		stderr: '技能脚本缺失：' + path.relative(ROOT, SKILL_USAGE) + '，先跑 node scripts/sync-skill.mjs'
	})
} else {
	steps.push({
		name: 'verify-ux-usage',
		...runNode([path.relative(ROOT, SKILL_USAGE), 'pages', 'components', '--lib', 'uni_modules/uview-pro-x'])
	})
}

const failed = steps.filter((s) => s.exitCode !== 0)

if (json) {
	console.log(
		JSON.stringify(
			{
				ok: failed.length === 0,
				steps: steps.map((s) => ({
					name: s.name,
					skipped: s.skipped === true,
					exitCode: s.exitCode,
					output: (s.stdout + (s.stderr === '' ? '' : '\n' + s.stderr)).trim()
				}))
			},
			null,
			2
		)
	)
	process.exitCode = failed.length === 0 ? 0 : 1
} else {
	for (const step of steps) {
		const label = step.skipped === true ? 'SKIP' : step.exitCode === 0 ? 'OK  ' : 'FAIL'
		console.log('\n=== [' + label + '] ' + step.name + ' ===')
		if (step.skipped === true) {
			console.log('  已按 --skip-skill 跳过')
			continue
		}
		if (step.stdout !== '') console.log(step.stdout)
		if (step.stderr !== '') console.log(step.stderr)
	}
	console.log('\n[verify-all] ' + (steps.length - failed.length) + ' / ' + steps.length + ' 项通过')
	if (failed.length > 0) {
		console.log('[verify-all] 失败项：' + failed.map((s) => s.name).join(', '))
	}
	process.exitCode = failed.length === 0 ? 0 : 1
}