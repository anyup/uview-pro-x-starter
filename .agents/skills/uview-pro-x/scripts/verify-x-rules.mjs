#!/usr/bin/env node
/**
 * verify-x-rules.mjs —— uni-app x 页面框架红线静态校验（消费侧，零依赖 Node >= 18）
 * ------------------------------------------------------------------
 * 只做 verify-ux-usage.mjs（管 <ux-*> 用法）覆盖不到的「框架级静态规则」：
 *   ① 样式 / 内联样式红线（display 取值、vh 单位、选择器种类、深度选择器）
 *   ② 模板红线（@tap、v-model:model-value、v-html、动态组件、
 *      <view> 内直接文本 / 非 <text> 节点文字属性、旧条件编译宏）
 *   ③ 脚本红线（$refs / document. / window.、= undefined 字面量赋值）
 * 条件编译感知：`#ifndef APP` / `#ifdef WEB` 等「非 App 域」内的 App 专属红线
 * （vh 单位、display 取值）不报错，避免误伤省略双轨、满屏高度双轨写法。
 *
 * 用法：
 *   node scripts/verify-x-rules.mjs [paths...] [--json]
 *   paths 缺省 <cwd>/pages；目录递归扫 *.uvue（跳过 uni_modules / node_modules / unpackage / .git 与隐藏目录）
 *
 * 退出码：0 = 0 error（warn 不失败）；1 = 有 error 或环境错误；2 = 参数错误
 */

import fs from 'node:fs';
import path from 'node:path';

const SKIP_DIRS = new Set(['uni_modules', 'node_modules', 'unpackage', '.git']);

const TEXT_PROPS = new Set(['font-size', 'color', 'font-weight', 'line-height', 'text-align']);

const RULES = {
    'view-text-style': { level: 'warn', ref: 'spec/05 红线 1' },
    'display-value': { level: 'error', ref: 'spec/03 / spec/05 红线 2' },
    'vh-unit': { level: 'error', ref: 'spec/05 红线 3' },
    'selector-kind': { level: 'error', ref: 'spec/03 / spec/05 红线 13' },
    'tap-event': { level: 'error', ref: 'spec/05 红线 21' },
    'model-value-arg': { level: 'error', ref: 'spec/02 模板绑定规则' },
    'v-html': { level: 'error', ref: 'spec/05' },
    'bad-ifdef-macro': { level: 'error', ref: 'spec/05 条件编译宏清单' },
    'deep-selector': { level: 'error', ref: 'spec/03 UCSS 选择器红线' },
    'dom-api': { level: 'error', ref: 'spec/05' },
    'dynamic-component': { level: 'error', ref: 'spec/05' },
    'undefined-literal': { level: 'warn', ref: 'spec/02 空值（用 null）' }
};

/* ================================ CLI ================================ */

function usage() {
    console.error('用法：node scripts/verify-x-rules.mjs [paths...] [--json]');
}

function parseArgs(argv) {
    const opts = { paths: [], json: false };
    for (const a of argv) {
        if (a === '--json') opts.json = true;
        else if (a.startsWith('--')) {
            console.error(`未知参数：${a}`);
            usage();
            process.exit(2);
        } else opts.paths.push(a);
    }
    if (opts.paths.length === 0) opts.paths.push(path.join('pages'));
    return opts;
}

function collectFiles(inputs, cwd) {
    const files = [];
    const envErrors = [];
    const walk = (abs) => {
        let entries;
        try {
            entries = fs.readdirSync(abs, { withFileTypes: true });
        } catch {
            envErrors.push(`无法读取路径：${abs}`);
            return;
        }
        for (const e of entries.sort((x, y) => x.name.localeCompare(y.name))) {
            const p = path.join(abs, e.name);
            if (e.isDirectory()) {
                if (SKIP_DIRS.has(e.name) || e.name.startsWith('.')) continue;
                walk(p);
            } else if (e.isFile() && /\.uvue$/i.test(e.name)) {
                files.push(p);
            }
        }
    };
    for (const input of inputs) {
        const abs = path.resolve(cwd, input);
        if (!fs.existsSync(abs)) {
            envErrors.push(`路径不存在：${abs}`);
            continue;
        }
        const st = fs.statSync(abs);
        if (st.isDirectory()) walk(abs);
        else if (/\.uvue$/i.test(abs)) files.push(abs);
        else envErrors.push(`不是 .uvue 文件：${abs}`);
    }
    const uniq = [...new Set(files)];
    uniq.sort((a, b) => a.localeCompare(b));
    return { files: uniq, envErrors };
}

/* ============================ 通用工具 ============================ */

function buildLineStarts(src) {
    const starts = [0];
    for (let i = 0; i < src.length; i++) {
        if (src[i] === '\n') starts.push(i + 1);
    }
    return starts;
}

function lineAtOffset(starts, offset) {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (starts[mid] <= offset) lo = mid;
        else hi = mid - 1;
    }
    return lo + 1;
}

function escapeRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findSections(src, starts, tagName) {
    const re = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'gi');
    const out = [];
    let m;
    while ((m = re.exec(src)) != null) {
        const openEnd = m[0].indexOf('>');
        const openLen = openEnd < 0 ? 0 : openEnd + 1;
        const contentStart = m.index + openLen;
        out.push({
            content: m[1],
            baseLine: lineAtOffset(starts, contentStart)
        });
    }
    return out;
}

function parseCond(cond) {
    return cond.trim().split('||').map((t) => t.trim().toUpperCase()).filter((t) => t !== '');
}

function isAppApplicable(stack) {
    for (const f of stack) {
        const hasApp = f.tokens.some((t) => t === 'APP' || t.startsWith('APP-'));
        if (f.def && !hasApp) return false;
        if (!f.def && hasApp) return false;
    }
    return true;
}

function stripComments(line, state) {
    let out = '';
    let i = 0;
    while (i < line.length) {
        if (state.inComment) {
            const close = line.indexOf(state.closeMark, i);
            if (close < 0) return out;
            state.inComment = false;
            i = close + state.closeMark.length;
            continue;
        }
        const open = line.indexOf(state.openMark, i);
        if (open < 0) {
            out += line.slice(i);
            break;
        }
        out += line.slice(i, open);
        const close = line.indexOf(state.closeMark, open + state.openMark.length);
        if (close < 0) {
            state.inComment = true;
            break;
        }
        i = close + state.closeMark.length;
    }
    return out;
}

/**
 * 预处理带注释宏的段落：剥离宏注释与普通注释、保留行数不变，
 * 并记录每行是否作用于 App（用于 App 专属红线）。
 */
function preprocessMarkupSection(content, baseLine, macroRe, stateProto) {
    const rawLines = content.split(/\r?\n/);
    const stack = [];
    const flags = [];
    const visibleLines = [];
    const commentState = { ...stateProto };
    for (let idx = 0; idx < rawLines.length; idx++) {
        const raw = rawLines[idx].replace(/\r$/, '');
        macroRe.lastIndex = 0;
        let mm;
        while ((mm = macroRe.exec(raw)) != null) {
            const kind = mm[1].toLowerCase();
            if (kind === 'endif') stack.pop();
            else stack.push({ def: kind === 'ifdef', tokens: parseCond(mm[2] ?? '') });
        }
        const visible = stripComments(raw, commentState);
        visibleLines.push(visible);
        flags.push(isAppApplicable(stack));
    }
    return { visible: visibleLines.join('\n'), flags, baseLine };
}

/* ============================ 问题记录 ============================ */

function createCollector(file) {
    const list = [];
    const seen = new Set();
    return {
        list,
        add(rule, line, message) {
            const meta = RULES[rule];
            const level = meta?.level ?? 'error';
            const key = `${line}|${rule}|${message}`;
            if (seen.has(key)) return;
            seen.add(key);
            list.push({
                rule,
                level,
                file,
                line,
                message: meta ? `${message}（${meta.ref}）` : message
            });
        }
    };
}

/* ============================ 模板扫描 ============================ */

function getAttrValue(attrs, name) {
    const re = new RegExp(`(?:^|\\s)${escapeRe(name)}\\s*=\\s*("([^"]*)"|'([^']*)')`);
    const m = attrs.match(re);
    if (m == null) return null;
    return m[2] != null ? m[2] : m[3];
}

function isNativeNonText(name) {
    return name !== 'text' && !name.startsWith('ux-') && name !== 'template' && name !== 'slot' && name !== 'component';
}

function checkDisplayValue(value, cb) {
    const v = value.replace(/!important/i, '').trim().toLowerCase();
    if (v !== 'flex' && v !== 'none') {
        cb(`display 只允许 flex / none，实际为 ${v}`);
    }
}

function analyzeTemplate(tpl, collector, file) {
    const { visible, flags, baseLine } = tpl;
    const lineStarts = buildLineStarts(visible);
    const lineOf = (offset) => baseLine + (lineAtOffset(lineStarts, offset) - 1);
    const lineIdxOf = (offset) => lineAtOffset(lineStarts, offset) - 1;

    // 模板级指令规则（注释已剥离）
    const scan = (re, rule, message) => {
        for (const m of visible.matchAll(re)) {
            collector.add(rule, lineOf(m.index), message(m));
        }
    };
    scan(/(?<![\w-])@tap(?:\.\w+)*\b/g, 'tap-event', () => '点击事件统一 @click，不用 @tap');
    scan(/v-model:model-value(?:[.\w-]+)?/g, 'model-value-arg', () => '默认模型写 v-model，命名模型写 v-model:show，不用 v-model:model-value');
    scan(/(?<![\w-])v-html(?:\.[\w-]+)*\s*=/g, 'v-html', () => 'uni-app x 不支持 v-html');
    scan(/<component\b[^>]*?\s:is\s*=/g, 'dynamic-component', () => '不支持 <component :is> 动态组件');

    // 标签解析：内联样式红线、class 归属、<view> 直接文本
    const stack = [];
    const classUsage = { text: [], nonText: [] };
    const textDecls = [];
    let i = 0;
    const len = visible.length;
    while (i < len) {
        const c = visible[i];
        if (c === '<') {
            if (visible[i + 1] === '/') {
                const gt = visible.indexOf('>', i);
                if (gt < 0) break;
                const cname = visible.slice(i + 2, gt).trim().toLowerCase();
                for (let k = stack.length - 1; k >= 0; k--) {
                    if (stack[k].name === cname) {
                        stack.splice(k);
                        break;
                    }
                }
                i = gt + 1;
                continue;
            }
            if (visible[i + 1] === '!') {
                const gt = visible.indexOf('>', i);
                i = gt < 0 ? len : gt + 1;
                continue;
            }
            let j = i + 1;
            while (j < len && /[-\w]/.test(visible[j])) j++;
            const name = visible.slice(i + 1, j);
            if (name === '') {
                i++;
                continue;
            }
            let k = j;
            let q = null;
            let gt = -1;
            while (k < len) {
                const ch = visible[k];
                if (q != null) {
                    if (ch === q) q = null;
                } else if (ch === '"' || ch === "'") q = ch;
                else if (ch === '>') {
                    gt = k;
                    break;
                }
                k++;
            }
            if (gt < 0) break;
            let attrs = visible.slice(j, gt);
            const selfClosing = /\/\s*$/.test(attrs);
            if (selfClosing) attrs = attrs.slice(0, attrs.lastIndexOf('/'));
            const startOffset = i;
            const line = lineOf(startOffset);
            const appOk = flags[lineIdxOf(startOffset)] ?? true;

            // 静态 style 属性
            const staticStyle = getAttrValue(attrs, 'style');
            if (staticStyle != null) {
                for (const decl of staticStyle.split(';')) {
                    const ci = decl.indexOf(':');
                    if (ci < 0) continue;
                    const prop = decl.slice(0, ci).trim().toLowerCase();
                    const val = decl.slice(ci + 1).trim();
                    if (appOk) {
                        if (prop === 'display') {
                            checkDisplayValue(val, (msg) => collector.add('display-value', line, msg));
                        }
                        if (/\d(?:\.\d+)?vh\b/i.test(val)) {
                            collector.add('vh-unit', line, 'App 端不要用 vh 单位（改用 flex: 1 / 100%）');
                        }
                    }
                    if (isNativeNonText(name) && TEXT_PROPS.has(prop)) {
                        collector.add('view-text-style', line, `非 <text> 标签（<${name}>）上写了 ${prop}，App 端不生效`);
                    }
                }
            }

            // 动态 :style 绑定（内联样式对象）
            const styleBind = getAttrValue(attrs, ':style');
            if (styleBind != null) {
                if (appOk) {
                    for (const m of styleBind.matchAll(/display\s*:\s*([^,}]+)/g)) {
                        for (const sm of m[1].matchAll(/['"]([^'"]+)['"]/g)) {
                            checkDisplayValue(sm[1], (msg) => collector.add('display-value', line, msg));
                        }
                    }
                    if (/\d(?:\.\d+)?vh\b/i.test(styleBind)) {
                        collector.add('vh-unit', line, 'App 端不要用 vh 单位（改用 flex: 1 / 100%）');
                    }
                }
            }

            // class 归属（供 view-text-style 判定）
            const clsText = [getAttrValue(attrs, 'class'), getAttrValue(attrs, ':class')]
                .filter((v) => v != null && v !== '')
                .join(' ');
            if (clsText !== '') {
                if (name === 'text') classUsage.text.push(clsText);
                else if (isNativeNonText(name)) classUsage.nonText.push(clsText);
            }

            if (!selfClosing) stack.push({ name: name.toLowerCase() });
            i = gt + 1;
            continue;
        }

        // 文本节点
        let next = visible.indexOf('<', i);
        if (next < 0) next = len;
        const text = visible.slice(i, next);
        if (text.trim() !== '' && stack.length > 0 && stack[stack.length - 1].name === 'view') {
            collector.add('view-text-style', lineOf(i), '<view> 内不能直接放文本，改用 <text> 包裹');
        }
        i = next;
    }

    return { classUsage, textDecls };
}

/* ============================ 样式扫描 ============================ */

function splitSelectorList(prelude) {
    return prelude.split(',').map((s) => s.trim()).filter((s) => s !== '');
}

function analyzeStyle(styleSec, collector, file) {
    const { visible, flags, baseLine } = styleSec;
    const textDecls = [];
    const blocks = [];
    const inKeyframes = () => blocks.some((b) => b.kind === 'at' && (b.atName === '@keyframes' || b.atName === '@-webkit-keyframes' || b.atName === '@font-face'));
    const currentSelectors = () => {
        for (let k = blocks.length - 1; k >= 0; k--) {
            if (blocks[k].kind === 'rule') return blocks[k].selectors;
        }
        return [];
    };

    let prelude = '';
    let preludeStartLine = baseLine;
    let lineIdx = 0;
    let quote = null;
    let paren = 0;

    const handleDecl = (rawDecl, line) => {
        const decl = rawDecl.trim();
        if (decl === '' || decl.startsWith('@')) return;
        const ci = decl.indexOf(':');
        if (ci < 0) return;
        const prop = decl.slice(0, ci).trim().toLowerCase();
        const val = decl.slice(ci + 1).trim();
        if (prop === '' || prop.startsWith('--')) return;
        const appOk = flags[lineIdx] ?? true;
        if (appOk) {
            if (prop === 'display') {
                checkDisplayValue(val, (msg) => collector.add('display-value', line, msg));
            }
            if (/\d(?:\.\d+)?vh\b/i.test(val)) {
                collector.add('vh-unit', line, 'App 端不要用 vh 单位（改用 flex: 1 / 100%）');
            }
        }
        if (TEXT_PROPS.has(prop)) {
            for (const sel of currentSelectors()) {
                if (/^\.[A-Za-z_][\w-]*$/.test(sel)) {
                    textDecls.push({ className: sel.slice(1), prop, line });
                }
            }
        }
    };

    const handlePrelude = (preludeText, line, isBlock) => {
        const p = preludeText.trim();
        if (p === '') return;
        if (isBlock) {
            if (p.startsWith('@')) {
                const atName = p.split(/[\s({]/)[0].toLowerCase();
                blocks.push({ kind: 'at', atName });
                return;
            }
            const selectors = splitSelectorList(p);
            blocks.push({ kind: 'rule', selectors });
            if (inKeyframes()) return;
            for (const seg of p.split(',')) {
                const sel = seg.trim().replace(/\s+/g, ' ');
                if (sel === '' || sel === 'page') continue;
                if (/::v-deep|\/deep\/|>>>/.test(sel)) continue;
                // 单个 class 或同一节点多 class（.a.b）均合法；其余（标签/ID/属性/通配/组合）报错
                if (/^\.[A-Za-z_][\w-]*(?:\.[A-Za-z_][\w-]*)*$/.test(sel)) continue;
                collector.add('selector-kind', line, `仅允许 class 选择器或 page，实际选择器：${sel}`);
            }
        } else {
            handleDecl(p, line);
        }
    };

    for (let i = 0; i < visible.length; i++) {
        const ch = visible[i];
        if (ch === '\n') {
            lineIdx++;
            continue;
        }
        if (quote != null) {
            prelude += ch;
            if (ch === quote) quote = null;
            continue;
        }
        if (ch === '"' || ch === "'") {
            quote = ch;
            prelude += ch;
            continue;
        }
        if (ch === '(') {
            paren++;
            prelude += ch;
            continue;
        }
        if (ch === ')') {
            if (paren > 0) paren--;
            prelude += ch;
            continue;
        }
        if (paren > 0) {
            prelude += ch;
            continue;
        }
        if (ch === '{') {
            handlePrelude(prelude, preludeStartLine, true);
            prelude = '';
            preludeStartLine = baseLine + lineIdx;
            continue;
        }
        if (ch === '}') {
            const trimmed = prelude.trim();
            if (trimmed !== '' && !trimmed.startsWith('@')) handleDecl(trimmed, preludeStartLine);
            prelude = '';
            blocks.pop();
            preludeStartLine = baseLine + lineIdx;
            continue;
        }
        if (ch === ';') {
            handlePrelude(prelude, preludeStartLine, false);
            prelude = '';
            preludeStartLine = baseLine + lineIdx;
            continue;
        }
        if (prelude.trim() === '' && !/\s/.test(ch)) preludeStartLine = baseLine + lineIdx;
        prelude += ch;
    }

    // 深度选择器（注释已剥离）
    for (const m of visible.matchAll(/::v-deep|\/deep\/|>>>/g)) {
        const line = baseLine + (lineAtOffset(buildLineStarts(visible), m.index) - 1);
        collector.add('deep-selector', line, '不支持深度选择器，改用 custom-class / 非 scoped 页面样式');
    }

    return { textDecls };
}

/* ============================ 脚本扫描 ============================ */

/** 状态机剥离 JS 注释（可选连字符串内容一起抹掉，保留换行以保持行号） */
function stripJs(code, keepStrings) {
    let out = '';
    let i = 0;
    const n = code.length;
    while (i < n) {
        const c = code[i];
        const next = code[i + 1];
        if (c === '/' && next === '/') {
            while (i < n && code[i] !== '\n') i++;
            continue;
        }
        if (c === '/' && next === '*') {
            i += 2;
            while (i < n && !(code[i] === '*' && code[i + 1] === '/')) {
                if (code[i] === '\n') out += '\n';
                i++;
            }
            i += 2;
            continue;
        }
        if (c === '"' || c === "'" || c === '`') {
            const q = c;
            if (keepStrings) out += c;
            i++;
            while (i < n && code[i] !== q) {
                if (code[i] === '\\' && i + 1 < n) {
                    if (keepStrings) out += code[i] + code[i + 1];
                    i += 2;
                    continue;
                }
                if (code[i] === '\n') out += '\n';
                else if (keepStrings) out += code[i];
                i++;
            }
            if (i < n) {
                if (keepStrings) out += q;
                i++;
            }
            continue;
        }
        out += c;
        i++;
    }
    return out;
}

function analyzeScript(scriptSec, collector, file) {
    const { content, baseLine } = scriptSec;
    const lineOfIn = (startsOf, offset) => baseLine + (lineAtOffset(startsOf, offset) - 1);

    // 注释/字符串剥离会缩短文本，行号必须基于剥离后的文本重新计算（新行数不变）
    const noStrings = stripJs(content, false);
    const noStringsStarts = buildLineStarts(noStrings);
    for (const m of noStrings.matchAll(/\$refs\b|\bdocument\s*\.|\bwindow\s*\./g)) {
        collector.add('dom-api', lineOfIn(noStringsStarts, m.index), `uni-app x 不支持 DOM / 实例查询 API（${m[0].trim()}）`);
    }
    for (const m of noStrings.matchAll(/(?<![=!<>])=(?![=>])\s*undefined\b/g)) {
        collector.add('undefined-literal', lineOfIn(noStringsStarts, m.index), '空值用 null 或空串，不写 = undefined');
    }
}

/* ============================ 单文件分析 ============================ */

function analyzeFile(file) {
    const src = fs.readFileSync(file, 'utf8');
    const starts = buildLineStarts(src);
    const collector = createCollector(file);

    // ① 旧条件编译宏（任意注释处）
    for (const m of src.matchAll(/#if(?:n)?def\b[^\n]*?\b(APP-PLUS|APP-NVUE)\b/g)) {
        const line = lineAtOffset(starts, m.index);
        collector.add('bad-ifdef-macro', line, `禁止使用旧宏 ${m[1]}（非 App 写 #ifndef APP）`);
    }

    // ② 模板
    const tplMacroRe = /<!--\s*#(ifdef|ifndef|endif)\b([^>]*?)-->/g;
    const templateInfos = [];
    for (const sec of findSections(src, starts, 'template')) {
        const tpl = preprocessMarkupSection(sec.content, sec.baseLine, tplMacroRe, { inComment: false, openMark: '<!--', closeMark: '-->' });
        const info = analyzeTemplate(tpl, collector, file);
        templateInfos.push(info);
    }

    // ③ 样式
    const styleMacroRe = /\/\*\s*#(ifdef|ifndef|endif)\b([\s\S]*?)\*\//g;
    const allTextDecls = [];
    for (const sec of findSections(src, starts, 'style')) {
        const styleSec = preprocessMarkupSection(sec.content, sec.baseLine, styleMacroRe, { inComment: false, openMark: '/*', closeMark: '*/' });
        const info = analyzeStyle(styleSec, collector, file);
        allTextDecls.push(...info.textDecls);
    }

    // ④ 样式类文字属性归属判定（<text> 用类不报；只用于非 <text> 节点报 warn）
    const usage = templateInfos.reduce((acc, info) => {
        acc.text.push(...info.classUsage.text);
        acc.nonText.push(...info.classUsage.nonText);
        return acc;
    }, { text: [], nonText: [] });
    const textUsage = usage.text.join(' ');
    const nonTextUsage = usage.nonText.join(' ');
    for (const decl of allTextDecls) {
        const re = new RegExp(`(?<![\\w-])${escapeRe(decl.className)}(?![\\w-])`);
        if (re.test(textUsage)) continue;
        if (re.test(nonTextUsage)) {
            collector.add('view-text-style', decl.line, `文字属性 ${decl.prop} 写在 .${decl.className} 上且该类用于非 <text> 节点，App 端不生效`);
        }
    }

    // ⑤ 脚本
    for (const sec of findSections(src, starts, 'script')) {
        analyzeScript(sec, collector, file);
    }

    return collector.list;
}

/* ================================ main ================================ */

function main() {
    const opts = parseArgs(process.argv.slice(2));
    const cwd = process.cwd();
    const { files, envErrors } = collectFiles(opts.paths, cwd);
    const issues = [];
    for (const file of files) {
        issues.push(...analyzeFile(file));
    }
    const errors = [];
    const warns = [];
    for (const it of issues) {
        if (it.level === 'error') errors.push(it);
        else warns.push(it);
    }
    for (const msg of envErrors) {
        errors.push({ rule: 'env', level: 'error', file: '', line: 0, message: msg });
    }

    if (opts.json) {
        console.log(JSON.stringify({ files: files.length, errors, warns }, null, 2));
    } else {
        console.log(`[verify-x-rules] 扫描 ${files.length} 个 .uvue 文件`);
        if (errors.length > 0) {
            console.log(`\nerror ${errors.length}：`);
            for (const it of errors) console.log(`  ${it.file}${it.line > 0 ? ':' + it.line : ''}  [${it.rule}] ${it.message}`);
        }
        if (warns.length > 0) {
            console.log(`\nwarn ${warns.length}：`);
            for (const it of warns) console.log(`  ${it.file}${it.line > 0 ? ':' + it.line : ''}  [${it.rule}] ${it.message}`);
        }
        console.log(`\n[verify-x-rules] error ${errors.length} / warn ${warns.length}`);
    }
    process.exit(errors.length > 0 ? 1 : 0);
}

main();
