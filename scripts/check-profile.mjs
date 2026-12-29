// 从任意目录运行 node <主页目录>/scripts/check-profile.mjs。只检查本地文件和链接写法。
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseMarkdown } from './markdown.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const errors = new Set()
const icons = new Map()
const read = file => readFileSync(resolve(root, file))
const attr = (tag, key) => tag.match(new RegExp(`\\s${key}\\s*=\\s*(["'])(.*?)\\1`, 'i'))?.[2] ?? ''

function checkLocal(file, url) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(url)) return
  try {
    const path = realpathSync(resolve(root, dirname(file), decodeURIComponent(url.split(/[?#]/)[0])))
    if (path === root || path.startsWith(root + sep)) return
  } catch { /* 文件不存在或 URL 编码无效 */ }
  errors.add(`${file} 找不到仓库内的路径 ${url}`)
}

function checkMarkdown(file) {
  let source
  try { source = read(file).toString() } catch { errors.add(`无法读取 ${file}`); source = '' }
  const page = parseMarkdown(source)
  for (const url of page.urls) checkLocal(file, url)
  return page
}

function checkDocs(dir) {
  let entries
  try { entries = readdirSync(resolve(root, dir), { withFileTypes: true }) }
  catch { errors.add(`无法读取目录 ${dir}`); return }
  for (const entry of entries) {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) checkDocs(file)
    else if (/\.md$/i.test(file)) checkMarkdown(file)
  }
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
  svg = svg.replace(/<!--[\s\S]*?-->/g, '')
  const tag = svg.match(/(<svg\b[^>]*>)[\s\S]+<\/svg>/)?.[1]
  if (!tag) errors.add(`${file} 缺少完整的 SVG 根元素`)
  else if (!/\sviewBox\s*=\s*(["'])\s*0\s+0\s+256\s+256\s*\1/.test(tag)) errors.add(`${file} 的 viewBox 应为 0 0 256 256`)
  const title = svg.match(/<title\b[^>]*>([^<]+)<\/title>/)?.[1].trim()
  if (title?.match(/^(.+?)\s+·\s+\S/s)?.[1] !== name) errors.add(`${file} 的标题应为“${name} · 画面描述”`)
  const refs = /(?:\b(?:href|src)\s*=\s*["']|url\(\s*["']?)([^"')\s]+)/gi
  if (/@import\b|<script\b|\son\w+\s*=/i.test(svg) || [...svg.matchAll(refs)].some(m => !/^(#|data:)/i.test(m[1]))) {
    errors.add(`${file} 应为自包含图标，请移除脚本和外部引用`)
  }
}

function checkActivity(file, text) {
  const site = 'https://poryatlas.github.io/' + (file === 'README.md' ? '' : 'zh-CN/')
  const charts = [...text.matchAll(/(<a\b[^>]*>)\s*<picture\b[^>]*>([\s\S]*?)<\/picture>\s*<\/a>/gi)]
    .filter(([, link]) => attr(link, 'href') === site + 'activity/')
  if (charts.length !== 1) return errors.add(`${file} 应有一幅链接到 ${site}activity/ 的项目动态图`)
  const picture = charts[0][2]
  const img = picture.match(/<img\b[^>]*>/i)?.[0] ?? ''
  if (attr(img, 'src') !== site + 'activity-light.svg' || attr(img, 'width') !== '100%' || !attr(img, 'alt').trim()) {
    errors.add(`${file} 项目动态图应提供全宽日景和替代文字`)
  }
  // GitHub 会改写深色条件。先按宽度选取自适应配色的窄屏图，再为宽屏选择主题。
  const sources = picture.match(/<source\b[^>]*>/gi) ?? []
  const variants = [['(max-width: 570px)', 'small'], ['(prefers-color-scheme: dark)', 'dark']]
  if (sources.length !== variants.length || variants.some(([media, key], i) =>
    attr(sources[i], 'media') !== media || attr(sources[i], 'srcset') !== site + 'activity-' + key + '.svg')) {
    errors.add(`${file} 项目动态图的主题、尺寸、语言或图片顺序有误`)
  }
}

// 只解析主页约定的 HTML 项目段落。忽略示例和注释，允许更改简介、语言标签和属性顺序。
function checkPage(file, other) {
  const { text, urls } = checkMarkdown(file)
  checkActivity(file, text)
  if (!urls.includes(other)) errors.add(`${file} 缺少指向 ${other} 的语言切换链接`)
  const hero = text.match(/<picture\b[^>]*>[\s\S]*?<\/picture>/i)?.[0] ?? ''
  const dark = [...hero.matchAll(/<source\b[^>]*>/gi)].find(m => /prefers-color-scheme:\s*dark/i.test(m[0]))
  const day = hero.match(/<img\b[^>]*>/i)?.[0]
  if (attr(day ?? '', 'src').replace(/^\.\//, '') !== 'assets/day.png' ||
      attr(dark?.[0] ?? '', 'srcset').replace(/^\.\//, '') !== 'assets/night.png') errors.add(`${file} 缺少日景或月夜横幅`)

  const rows = []
  const usedIcons = new Set()
  for (const [p] of text.matchAll(/<p\b[^>]*>[\s\S]*?<\/p>/gi)) {
    if (hero && p.includes(hero)) continue
    if (!/<img\b/i.test(p) && !/<strong>\s*<a\b/i.test(p)) continue
    const [, link = '', body = ''] = p.match(/(<a\b[^>]*>)\s*([\s\S]*?)\s*<\/a>/i) ?? []
    const [, heading = '', label = ''] = p.match(/<strong>\s*(<a\b[^>]*>)([^<]+)<\/a>/i) ?? []
    const name = label.trim(), url = attr(heading, 'href')
    const where = `${file} 第 ${rows.length + 1} 项 ${name}`
    // 项目可以在同一个链接中提供一张深色图，始终检查回退 img。
    const picture = body.match(/^<picture\b[^>]*>\s*(<source\b[^>]*>)\s*(<img\b[^>]*>)\s*<\/picture>$/i)
    const img = picture?.[2] ?? body.match(/^<img\b[^>]*>$/i)?.[0] ?? ''
    const icon = attr(img, 'src').replace(/^\.\//, '')
    const darkIcon = picture ? attr(picture[1], 'srcset').replace(/^\.\//, '') : ''
    if (/<picture\b/i.test(p) && (!picture || attr(picture[1], 'media') !== '(prefers-color-scheme: dark)' || !darkIcon)) {
      errors.add(`${where} 应在回退图标前提供一个深色图标和对应的媒体条件`)
    }
    if (!name || attr(img, 'alt') !== name) errors.add(`${where} 的图标 alt 与项目名不符`)
    if (!/^https:\/\/github\.com\/[\w-]+\/[\w.-]+\/?$/.test(url) || attr(link, 'href') !== url) {
      errors.add(`${where} 的图标与标题应链接到同一个 GitHub 仓库，注意大小写`)
    }
    if (attr(img, 'width') !== '52' || attr(img, 'height') !== '52') errors.add(`${where} 的图标应为 52 × 52`)
    for (const path of darkIcon ? [icon, darkIcon] : [icon]) {
      if (!/^assets\/[a-z0-9]+(?:-[a-z0-9]+)*\.svg$/.test(path)) errors.add(`${where} 应引用 assets/<key>.svg，短名用小写字母、数字和连字符`)
      else icons.set(path, name)
      if (usedIcons.has(path)) errors.add(`${where} 的图标重复`)
      usedIcons.add(path)
    }
    if (rows.some(row => row.url === url)) errors.add(`${where} 的仓库重复`)
    rows.push({ name, url, icon, darkIcon })
  }
  if (!rows.length) errors.add(`${file} 未找到项目段落`)
  return rows
}

checkMarkdown('AGENTS.md')
checkDocs('docs')
const en = checkPage('README.md', 'README.zh-CN.md')
const zh = checkPage('README.zh-CN.md', 'README.md')
for (let i = 0; i < Math.max(zh.length, en.length); i++) {
  if (JSON.stringify(zh[i]) !== JSON.stringify(en[i])) errors.add(`中英文第 ${i + 1} 项的名称、仓库、图标或顺序不一致`)
}
const banners = ['assets/day.png', 'assets/night.png']
let variants = icons.size - en.length
for (const [icon, name] of icons) {
  checkIcon(icon, name)
  const key = basename(icon, '.svg')
  for (const size of ['detail', 'micro']) {
    const file = `assets/icons/${size}/${key}.svg`
    if (!existsSync(resolve(root, file))) continue
    checkIcon(file, name)
    variants++
  }
  const banner = `assets/banners/${key}.png`
  if (existsSync(resolve(root, banner))) banners.push(banner)
}
for (const file of banners) checkPNG(file)
if (errors.size) {
  for (const message of errors) console.error(`✗ ${message}`)
  process.exitCode = 1
} else console.log(`检查通过，双语主页共 ${en.length} 个项目。已核对 ${en.length} 枚标准图标、${variants} 枚可选图标、${banners.length} 张横幅及维护文档相对路径。`)
