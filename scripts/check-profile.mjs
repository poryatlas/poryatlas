// 从任意目录运行 node <主页目录>/scripts/check-profile.mjs。只检查本地文件和链接写法。
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const errors = new Set()
const icons = new Map()
const read = file => readFileSync(resolve(root, file))
const attr = (tag, key) => tag.match(new RegExp(`\\s${key}\\s*=\\s*(["'])(.*?)\\1`, 'i'))?.[2] ?? ''

function checkLocal(file, url) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(url)) return
  try {
    const path = resolve(root, decodeURIComponent(url.split(/[?#]/)[0]))
    if ((path === root || path.startsWith(root + sep)) && existsSync(path)) return
  } catch { /* 无效的 URL 编码 */ }
  errors.add(`${file} 找不到仓库内的路径 ${url}`)
}

function checkPNG(file) {
  try {
    const data = read(file)
    if (data.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
        data.toString('ascii', 12, 16) !== 'IHDR') throw new Error()
    const w = data.readUInt32BE(16), h = data.readUInt32BE(20)
    if (!h || w !== h * 3) errors.add(`${file} 应为 3:1，当前为 ${w} × ${h}`)
  } catch { errors.add(`${file} 缺失或 PNG 文件头无效`) }
}

function checkIcon(file, name) {
  let svg
  try { svg = read(file).toString() } catch { return errors.add(`无法读取 ${file}`) }
  if (!/<svg\b[^>]*>[\s\S]+<\/svg>/i.test(svg)) errors.add(`${file} 缺少完整的 SVG 根元素`)
  const title = svg.match(/<title\b[^>]*>([^<]+)<\/title>/i)?.[1]
  if (title?.includes('·') && title.split('·')[0].trim() !== name) errors.add(`${file} 的标题与 ${name} 不符`)
  const refs = /(?:\b(?:href|src)\s*=\s*["']|url\(\s*["']?)([^"')\s]+)/gi
  if (/@import\b|<script\b/i.test(svg) || [...svg.matchAll(refs)].some(m => !/^(#|data:)/i.test(m[1]))) {
    errors.add(`${file} 应为自包含图标，请移除脚本和外部引用`)
  }
}

// 只解析主页约定的 HTML 项目段落。忽略示例和注释，允许更改简介、语言标签和属性顺序。
function checkPage(file, other) {
  let text
  try { text = read(file).toString() } catch { errors.add(`无法读取 ${file}`); return [] }
  text = text.replace(/^(?:```|~~~)[^\n]*\n[\s\S]*?^(?:```|~~~).*?$|<!--[\s\S]*?-->|`[^`\n]*`/gm, '')
  const urls = [...text.matchAll(/\s(?:src|srcset|href)\s*=\s*["']([^"']+)["']|\]\(<?([^\s)>]+)|^\s*\[[^\]]+\]:\s*<?([^\s>]+)/gim)]
    .map(m => (m[1] || m[2] || m[3]).replace(/^\.\//, ''))
  for (const url of urls) checkLocal(file, url)
  if (!urls.includes(other)) errors.add(`${file} 缺少指向 ${other} 的语言切换链接`)
  const hero = text.match(/<picture\b[^>]*>[\s\S]*?<\/picture>/i)?.[0] ?? ''
  const dark = [...hero.matchAll(/<source\b[^>]*>/gi)].find(m => /prefers-color-scheme:\s*dark/i.test(m[0]))
  const day = hero.match(/<img\b[^>]*>/i)?.[0]
  if (attr(day ?? '', 'src').replace(/^\.\//, '') !== 'assets/day.png' ||
      attr(dark?.[0] ?? '', 'srcset').replace(/^\.\//, '') !== 'assets/night.png') errors.add(`${file} 缺少日景或月夜横幅`)

  const rows = []
  for (const [p] of text.matchAll(/<p\b[^>]*>[\s\S]*?<\/p>/gi)) {
    if (/<picture\b/i.test(p)) continue
    if (!/<img\b/i.test(p) && !/<strong>\s*<a\b/i.test(p)) continue
    const [, link = '', img = ''] = p.match(/(<a\b[^>]*>)\s*(<img\b[^>]*>)\s*<\/a>/i) ?? []
    const [, heading = '', label = ''] = p.match(/<strong>\s*(<a\b[^>]*>)([^<]+)<\/a>/i) ?? []
    const name = label.trim(), url = attr(heading, 'href')
    const icon = attr(img, 'src').replace(/^\.\//, '')
    const where = `${file} 第 ${rows.length + 1} 项 ${name}`
    if (!name || attr(img, 'alt') !== name) errors.add(`${where} 的图标 alt 与项目名不符`)
    if (!/^https:\/\/github\.com\/[\w-]+\/[\w.-]+\/?$/.test(url) || attr(link, 'href') !== url) {
      errors.add(`${where} 的图标与标题应链接到同一个 GitHub 仓库，注意大小写`)
    }
    if (attr(img, 'width') !== '52' || attr(img, 'height') !== '52') errors.add(`${where} 的图标应为 52 × 52`)
    if (!/^assets\/[\w.-]+\.svg$/.test(icon)) errors.add(`${where} 应引用 assets/<key>.svg`)
    else icons.set(icon, name)
    if (rows.some(row => row.icon === icon || row.url === url)) errors.add(`${where} 的图标或仓库重复`)
    rows.push({ name, url, icon })
  }
  if (!rows.length) errors.add(`${file} 未找到项目段落`)
  return rows
}

const zh = checkPage('README.md', 'README.en.md')
const en = checkPage('README.en.md', 'README.md')
for (let i = 0; i < Math.max(zh.length, en.length); i++) {
  if (JSON.stringify(zh[i]) !== JSON.stringify(en[i])) errors.add(`中英文第 ${i + 1} 项的名称、仓库、图标或顺序不一致`)
}
checkPNG('assets/day.png')
checkPNG('assets/night.png')
for (const [icon, name] of icons) {
  checkIcon(icon, name)
  checkPNG(icon.replace('assets/', 'assets/banners/').replace(/\.svg$/, '.png'))
}
if (errors.size) {
  for (const message of errors) console.error(`✗ ${message}`)
  process.exitCode = 1
} else console.log(`检查通过，两个语言版本共用 ${zh.length} 个项目、${icons.size} 枚图标与 ${icons.size + 2} 张横幅。`)
