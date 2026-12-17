#!/usr/bin/env node
/**
 * 把上游写作技能同步到 .agents/skills/<skill>（zip 级镜像，勿手改）
 *
 * 为什么是「git sparse-checkout + 内容哈希」而不是 submodule / subtree：
 * 上游 uview-pro/skills 是多技能聚合仓，submodule 会把 uview-pro、uview-pro-x-uts 等一并引入；
 * 这里只要单个技能目录，所以用浅克隆 + 稀疏检出，再用排序后的「相对路径 + 内容」哈希判断是否落后。
 *
 * 用法：
 *   node scripts/sync-skill.mjs                    同步（默认 --skill uview-pro-x --ref main）
 *   node scripts/sync-skill.mjs --check            只比对，不写盘；落后 / 未同步时退出码 1
 *   node scripts/sync-skill.mjs --skill uview-pro-x --ref main --json
 *
 * 退出码：0 = 已最新 / 已同步，1 = 落后（--check），2 = 环境错误（git 缺失、克隆失败、上游目录不存在）
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const REPO_URL = 'https://github.com/uview-pro/skills.git'
const REPO_LABEL = 'https://github.com/uview-pro/skills'
const UPSTREAM_FILE = 'UPSTREAM.json'

/** 打日志：--json 时只在 stderr 输出过程信息，stdout 留给结果 JSON */
const argv = process.argv.slice(2)
const asJson = argv.includes('--json')
function info(msg) {
	if (asJson) console.error(msg)
	else console.log(msg)
}

function fail(message, code = 2) {
	if (asJson) console.log(JSON.stringify({ ok: false, error: message }, null, 2))
	else console.error('[sync-skill] ' + message)
	process.exitCode = code
}

function parseArgs(args) {
	const opts = { skill: 'uview-pro-x', ref: 'main', check: false, json: false }
	for (let i = 0; i < args.length; i++) {
		const a = args[i]
		if (a === '--skill') opts.skill = args[++i] ?? opts.skill
		else if (a === '--ref') opts.ref = args[++i] ?? opts.ref
		else if (a === '--check') opts.check = true
		else if (a === '--json') opts.json = true
	}
	return opts
}

function git(args, cwd) {
	return spawnSync('git', args, { cwd, encoding: 'utf8' })
}

/** 递归收集文件（相对路径，posix 分隔），跳过 .git 与 UPSTREAM.json */
function collectFiles(dir, base = dir, out = []) {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		if (entry.name === '.git' || entry.name === UPSTREAM_FILE) continue
		const full = path.join(dir, entry.name)
		if (entry.isDirectory()) collectFiles(full, base, out)
		else out.push(path.relative(base, full).replace(/\\/g, '/'))
	}
	return out.sort()
}

/**
 * 目录内容哈希：排序后的「相对路径 + 内容」逐个喂给 sha256
 * 同一份上游内容在任意机器上哈希一致，可直接与 UPSTREAM.json 里的值比对
 */
function hashDir(dir) {
	const hash = crypto.createHash('sha256')
	for (const rel of collectFiles(dir)) {
		hash.update(rel)
		hash.update('\0')
		hash.update(fs.readFileSync(path.join(dir, rel)))
		hash.update('\0')
	}
	return { hash: hash.digest('hex'), fileCount: collectFiles(dir).length }
}

/** 清空目标目录（保留父目录），再整体拷贝 */
function replaceDir(src, dst) {
	fs.rmSync(dst, { recursive: true, force: true })
	fs.mkdirSync(path.dirname(dst), { recursive: true })
	fs.cpSync(src, dst, { recursive: true })
}

function readUpstreamRecord(file) {
	if (!fs.existsSync(file)) return null
	try {
		return JSON.parse(fs.readFileSync(file, 'utf8'))
	} catch (e) {
		return null
	}
}

function main() {
	const opts = parseArgs(argv)

	// 目录名只允许一段安全名称，避免 --skill ../../ 之类的越界
	if (!/^[A-Za-z0-9._-]+$/.test(opts.skill) || opts.skill === '.' || opts.skill === '..') {
		fail('--skill 只能是单段目录名，收到：' + opts.skill)
		return
	}

	const targetDir = path.join(ROOT, '.agents', 'skills', opts.skill)
	const upstreamPath = 'skills/' + opts.skill
	const upstreamRecordFile = path.join(targetDir, UPSTREAM_FILE)

	const probe = git(['--version'], ROOT)
	if (probe.status !== 0) {
		fail('未找到 git 命令，无法同步技能（装 git 后重试）')
		return
	}

	const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-skill-'))
	const cloneDir = path.join(tmpRoot, 'repo')
	try {
		info('[sync-skill] 浅克隆 ' + REPO_URL + '（ref=' + opts.ref + '）')
		const clone = git(
			['clone', '--depth', '1', '--filter=blob:none', '--sparse', '--branch', opts.ref, REPO_URL, cloneDir],
			tmpRoot
		)
		if (clone.status !== 0) {
			fail('git clone 失败：' + (clone.stderr ?? '').trim())
			return
		}

		const sparse = git(['sparse-checkout', 'set', upstreamPath], cloneDir)
		if (sparse.status !== 0) {
			fail('git sparse-checkout 失败：' + (sparse.stderr ?? '').trim())
			return
		}

		const upstreamDir = path.join(cloneDir, upstreamPath)
		if (!fs.existsSync(upstreamDir) || !fs.statSync(upstreamDir).isDirectory()) {
			fail('上游目录不存在：' + REPO_LABEL + '/tree/' + opts.ref + '/' + upstreamPath + '（技能改名或挪目录了？）')
			return
		}

		const headResult = git(['rev-parse', 'HEAD'], cloneDir)
		if (headResult.status !== 0) {
			fail('读取上游 commit 失败：' + (headResult.stderr ?? '').trim())
			return
		}
		const commit = (headResult.stdout ?? '').trim()
		const upstream = hashDir(upstreamDir)
		const localRecord = readUpstreamRecord(upstreamRecordFile)

		// ---------- --check：只比对 ----------
		if (opts.check) {
			if (!fs.existsSync(targetDir)) {
				if (asJson) {
					console.log(JSON.stringify({ ok: false, behind: true, reason: 'missing', commit, upstream }, null, 2))
				} else {
					console.log('[sync-skill] 目标目录不存在：' + path.relative(ROOT, targetDir).replace(/\\/g, '/'))
					console.log('[sync-skill] 先跑 node scripts/sync-skill.mjs 做首次同步')
				}
				process.exitCode = 1
				return
			}
			const local = hashDir(targetDir)
			if (local.hash === upstream.hash) {
				if (asJson) {
					console.log(
						JSON.stringify({ ok: true, behind: false, commit, upstream, local }, null, 2)
					)
				} else {
					console.log(
						'[sync-skill] 已最新：' + opts.skill + '（' + upstream.fileCount + ' 个文件，commit ' + commit.slice(0, 7) + '）'
					)
				}
				return
			}
			if (asJson) {
				console.log(
					JSON.stringify({ ok: false, behind: true, reason: 'outdated', commit, upstream, local, localRecord }, null, 2)
				)
			} else {
				console.log('[sync-skill] 落后上游：' + opts.skill)
				console.log('  本地 hash ' + local.hash.slice(0, 12) + ' / 上游 hash ' + upstream.hash.slice(0, 12))
				console.log('  本地 commit ' + (localRecord == null ? '（无记录）' : String(localRecord.commit).slice(0, 7)))
				console.log('  上游 commit ' + commit.slice(0, 7))
				console.log('  跑 node scripts/sync-skill.mjs 更新')
			}
			process.exitCode = 1
			return
		}

		// 内容已与上游一致时不动盘：保住 UPSTREAM.json 里的 syncedAt，
		// 否则每周定时任务都会产生一个只有时间戳变化的 PR
		if (fs.existsSync(targetDir) && fs.statSync(targetDir).isDirectory()) {
			const local = hashDir(targetDir)
			if (local.hash === upstream.hash) {
				if (asJson) {
					console.log(JSON.stringify({ ok: true, synced: false, upToDate: true, commit, upstream }, null, 2))
				} else {
					console.log(
						'[sync-skill] 已是最新，未改动任何文件：' + opts.skill + '（' + upstream.fileCount + ' 个文件，commit ' + commit.slice(0, 7) + '）'
					)
				}
				return
			}
		}

		// ---------- 同步 ----------
		info('[sync-skill] 写入 ' + path.relative(ROOT, targetDir).replace(/\\/g, '/'))
		replaceDir(upstreamDir, targetDir)

		const record = {
			repo: REPO_LABEL,
			ref: opts.ref,
			path: upstreamPath,
			commit,
			syncedAt: new Date().toISOString(),
			fileCount: upstream.fileCount,
			hash: upstream.hash
		}
		fs.writeFileSync(upstreamRecordFile, JSON.stringify(record, null, 2) + '\n')

		if (asJson) {
			console.log(JSON.stringify({ ok: true, synced: true, target: path.relative(ROOT, targetDir), record }, null, 2))
		} else {
			console.log(
				'[sync-skill] 已同步 ' + upstream.fileCount + ' 个文件，commit ' + commit.slice(0, 7) + ' → ' +
					path.relative(ROOT, targetDir).replace(/\\/g, '/')
			)
			console.log('[sync-skill] 下一步：node scripts/verify-all.mjs 确认同步后仍 0 error')
		}
	} finally {
		fs.rmSync(tmpRoot, { recursive: true, force: true })
	}
}

main()