import { lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'

const usage = '用法：node scripts/init-project.mjs <项目目录>'
const templates = [
  'README.md', 'README.zh-CN.md', 'CONTRIBUTING.md', 'SECURITY.md',
  'docs/DESIGN.md', 'docs/ROADMAP.md', '.github/PULL_REQUEST_TEMPLATE.md',
]

function generate(root) {
  // 与手工复制共用同一份正文，模板说明留在主页仓库。
  const files = templates.map(name => {
    const source = new URL('../docs/templates/' + name.replace(/^\.github\//, ''), import.meta.url)
    const template = readFileSync(source, 'utf8').replaceAll('\r\n', '\n')
    const block = template.match(/^````markdown\n([\s\S]+?\n)^````$/m)
    if (!block) throw Error('缺少可复制的代码块 ' + name)
    return { path: resolve(root, name), body: block[1] }
  })

  // 先检查全部目标，再独占创建。拒绝通过 docs 或 .github 链接写到别处。
  const dirs = [root, resolve(root, 'docs'), resolve(root, '.github')]
  const stat = path => lstatSync(path, { throwIfNoEntry: false })
  for (const dir of dirs) {
    const entry = stat(dir)
    if (entry && !entry.isDirectory()) throw Error('需要实际目录 ' + dir)
  }
  for (const { path } of files) {
    if (stat(path)) throw Error('目标已存在，未写入文件 ' + path)
  }
  for (const dir of dirs) mkdirSync(dir, { recursive: true })
  for (const { path, body } of files) writeFileSync(path, body, { flag: 'wx' })
  console.log(`已在 ${root} 生成 ${files.length} 份文档草稿。请替换 {{…}}，再运行 check-project.mjs 的 --docs 检查。`)
}

try {
  const { positionals, values } = parseArgs({ allowPositionals: true, options: {
    help: { type: 'boolean' },
  } })
  if (values.help) console.log(usage)
  else if (positionals.length !== 1 || !positionals[0]) throw Error(usage)
  else generate(resolve(positionals[0]))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
