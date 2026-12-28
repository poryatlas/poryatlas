// 离线检查单个项目工作树，不要求项目安装任何依赖。
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { dirname, isAbsolute, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'
import { parseMarkdown } from './markdown.mjs'

const usage = `用法：node scripts/check-project.mjs <目录> [--docs [--design 文件]] [--primary 文件] [--translation 文件]
             [--icon 相对路径 [--width 像素]] [--source-ref 40位提交]
默认检查英文 README.md 与简体中文 README.zh-CN.md。文件参数相对于项目根目录。
图标和素材来源检查仅在指定相应参数时启用。
--docs        核对七份文档，默认检查 docs/DESIGN.md 和根目录或 docs 下的 ROADMAP.md
--design      为 --docs 指定项目实际采用的设计说明路径
--icon        检查两份 README 展示的 SVG 或 PNG 图标
--width       核对对应 HTML img 标签的 width
--source-ref  在 README、docs/DESIGN.md 或 docs/credits.md 中查找固定提交的原稿或图录链接`

function argumentsForCheck() {
  const string = { type: 'string' }
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    help: { type: 'boolean' }, docs: { type: 'boolean' }, design: string,
    primary: string, translation: string, icon: string, width: string, 'source-ref': string,
  } })
  if (values.help) { console.log(usage); process.exit(0) }
  if (positionals.length !== 1 || !positionals[0]) throw Error('请指定一个项目目录')
  if (values.width !== undefined && (!values.icon || !/^[1-9]\d*$/.test(values.width))) {
    throw Error('--width 需要正整数像素值和 --icon')
  }
  if (values.design !== undefined && !values.docs) throw Error('--design 需配合 --docs 使用')
  const ref = values['source-ref']?.toLowerCase()
  if (ref !== undefined && !/^[a-f\d]{40}$/i.test(ref)) throw Error('--source-ref 需要 40 位十六进制提交号')
  const root = realpathSync(positionals[0])
  if (!statSync(root).isDirectory()) throw Error('项目路径应为目录')
  for (const file of [values.primary, values.translation, values.icon, values.design]) {
    if (file !== undefined && (!file || isAbsolute(file) || !resolve(root, file).startsWith(root + sep))) {
      throw Error(`请使用项目内的相对路径 ${file}`)
    }
  }
  const primary = values.primary ?? 'README.md'
  const translation = values.translation ?? 'README.zh-CN.md'
  if (resolve(root, primary) === resolve(root, translation)) throw Error('两种语言应使用不同文件')
  return { root, primary, translation, ref, icon: values.icon, width: values.width, docs: values.docs, design: values.design ?? 'docs/DESIGN.md' }
}

let options
try { options = argumentsForCheck() } catch (error) {
  console.error(error.message, '\n' + usage)
  process.exit(2)
}
const { root, primary, translation, ref, icon, width, docs, design } = options
const errors = new Set()

function local(path) {
  try {
    const real = realpathSync(path)
    return real === root || real.startsWith(root + sep)
  } catch { return false }
}

function read(file) {
  const path = resolve(root, file)
  try {
    if (local(path) && statSync(path).isFile()) return readFileSync(path)
  } catch { /* 不可读的文件与缺失文件一并报告 */ }
  errors.add(`无法读取项目内的文件 ${file}`)
}

function target(file, url) {
  if (!url || /^(?:[a-z][a-z\d+.-]*:|\/\/|[?#])/i.test(url)) return
  try {
    const path = decodeURIComponent(url.split(/[?#]/)[0])
    if (!isAbsolute(path)) return resolve(root, dirname(file), path)
  } catch { /* 无效的 URL 编码 */ }
  errors.add(`${file} 的路径无效 ${url}`)
}

function checkDocument(file, other) {
  const source = read(file)?.toString()
  if (source === undefined) return []
  const { text, urls } = parseMarkdown(source)
  if (!text.trim()) errors.add(`${file} 缺少正文`)
  // 代码块只检查模板预留的整行命令，保留 YAML 等示例中的变量插值。
  const placeholder = /\{\{[^{}\n]+\}\}/.test(text) || (docs && /^[ \t]*\{\{[^{}\n]+\}\}[ \t]*\r?$/m.test(source))
  if (placeholder) errors.add(`${file} 仍有未替换的模板占位符`)
  const paths = urls.map(url => {
    const path = target(file, url)
    if (path && !local(path)) errors.add(`${file} 找不到项目内的路径 ${url}`)
    return path
  })
  if (!other) return urls
  if (!paths.includes(resolve(root, other))) errors.add(`${file} 缺少到 ${other} 的语言链接`)
  if (icon) {
    const path = resolve(root, icon)
    const images = [...text.matchAll(/<img\b[^>]*>/gi)].map(m => m[0])
      .filter(tag => target(file, tag.match(/\ssrc\s*=\s*["']([^"']+)["']/i)?.[1]) === path)
    const embedded = [...text.matchAll(/!\[[^\]\n]*\]\(\s*(?:<([^>]+)>|([^\s)]+))/g)]
      .some(m => target(file, m[1] ?? m[2]) === path)
    if (!images.length && !embedded) errors.add(`${file} 未展示图标 ${icon}`)
    if (width && (!images.length || images.some(tag => tag.match(/\swidth\s*=\s*["']([^"']+)["']/i)?.[1] !== width))) {
      errors.add(`${file} 请用 <img width="${width}"> 展示 ${icon}`)
    }
  }
  return urls
}

function checkIcon(file) {
  const data = read(file)
  if (!data) return
  if (/\.png$/i.test(file)) {
    if (data.length < 33 || data.toString('hex', 0, 16) !== '89504e470d0a1a0a0000000d49484452' ||
        !data.readUInt32BE(16) || data.readUInt32BE(16) !== data.readUInt32BE(20)) {
      errors.add(`${file} 应使用正方形 PNG，检查文件头和尺寸`)
    }
  } else if (/\.svg$/i.test(file)) {
    const svg = data.toString().replace(/<!--[\s\S]*?-->/g, '')
    const refs = /(?:\b(?:href|src)\s*=\s*["']|url\(\s*["']?)([^"')\s]+)/gi
    if (!/<svg\b[^>]*>[\s\S]+<\/svg>/.test(svg) || /@import\b|<script\b|\son\w+\s*=/i.test(svg) ||
        [...svg.matchAll(refs)].some(m => !/^(#|data:)/i.test(m[1]))) errors.add(`${file} 应使用无脚本、自包含的 SVG`)
  } else errors.add(`${file} 应为 SVG 或 PNG`)
}

const links = [...checkDocument(primary, translation), ...checkDocument(translation, primary)]
if (docs) {
  const roadmap = existsSync(resolve(root, 'ROADMAP.md')) ? 'ROADMAP.md' : 'docs/ROADMAP.md'
  const files = [design, 'CONTRIBUTING.md', 'SECURITY.md', '.github/PULL_REQUEST_TEMPLATE.md', roadmap]
  if (new Set([primary, translation, ...files].map(file => resolve(root, file))).size !== 7) {
    errors.add('七份文档需要不同的文件路径')
  }
  links.push(...checkDocument(design))
  for (const file of files.slice(1)) checkDocument(file)
}
if (icon) checkIcon(icon)
if (ref) {
  const sources = docs ? ['docs/credits.md'] : ['docs/credits.md', 'docs/DESIGN.md']
  for (const file of sources) {
    if (existsSync(resolve(root, file))) links.push(...parseMarkdown(read(file)?.toString() ?? '').urls)
  }
  const prefix = `https://github.com/poryatlas/poryatlas/blob/${ref}/`
  const artwork = /^(?:docs\/ARTWORK(?:\.zh-CN)?\.md|assets\/(?:icons\/(?:detail|micro)\/)?[\w-]+\.svg|assets\/banners\/[\w-]+\.png)(?:[?#]|$)/
  if (!links.some(url => url.startsWith(prefix) && artwork.test(url.slice(prefix.length)))) {
    errors.add(`缺少固定到 ${ref} 的 Pory Atlas 原稿或图录链接`)
  }
}
if (errors.size) {
  for (const error of errors) console.error(`✗ ${error}`)
  process.exitCode = 1
} else console.log(`检查通过，${primary} ↔ ${translation}${docs ? '，已核对七份文档' : ''}。`)
