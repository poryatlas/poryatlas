import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'

const svg = '<svg viewBox="0 0 256 256"><title>Sample · Example</title></svg>'
const activity = site => `<a href="${site}activity/"><picture>
    <source media="(max-width: 570px)" srcset="${site}activity-small.svg">
    <source media="(prefers-color-scheme: dark)" srcset="${site}activity-dark.svg">
    <img src="${site}activity-light.svg" width="100%" alt="Commit history">
  </picture></a>`
const page = (other, key = 'sample-2') => `
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/night.png">
    <img src="assets/day.png">
  </picture>
  <p>
    <a href="https://github.com/poryatlas/sample"><img width="52" height="52" src="assets/${key}.svg" alt="Sample"></a>
    <strong><a href="https://github.com/poryatlas/sample">Sample</a></strong>
  </p>
  ${activity('https://poryatlas.github.io/' + (other === 'README.md' ? 'zh-CN/' : ''))}
  [Switch language](./${other})
`

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'pory-profile-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  function write(file, data) {
    const path = join(root, file)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, data)
  }
  const script = join(root, 'scripts/check-profile.mjs')
  mkdirSync(dirname(script))
  for (const file of ['check-profile.mjs', 'markdown.mjs']) {
    copyFileSync(new URL(file, import.meta.url), join(root, 'scripts', file))
  }
  write('README.md', page('README.zh-CN.md'))
  write('README.zh-CN.md', page('README.md'))
  write('AGENTS.md', '[Guide](docs/templates/Guide.md)')
  write('docs/templates/Guide.md', '[Home](../../README.md)')
  for (const dir of ['assets', 'assets/icons/detail', 'assets/icons/micro']) write(`${dir}/sample-2.svg`, svg)
  // 仅模拟被检查的 3 × 1 PNG 文件头。
  const header = Buffer.from('89504e470d0a1a0a0000000d494844520000000300000001', 'hex')
  for (const file of ['day', 'night', 'banners/sample-2']) write(`assets/${file}.png`, header)
  return { write, root, run: () => spawnSync(process.execPath, [script], { encoding: 'utf8' }) }
}

test('按文档位置解析链接，跳过注释、行内代码和内嵌命令的模板', t => {
  const { write, run } = fixture(t)
  write('docs/A B.md', '# Guide')
  write('docs/templates/Guide.md', [
    '[本地链接](<../A B.md> "Guide") [主页](../../README.md?plain=1#sample)',
    '[文档]: ../A%20B.md',
    '[![图标](../../assets/sample-2.svg)](../../README.md)',
    '<source srcset="../../assets/day.png 1x, ../../assets/night.png 2x">',
    '<a href="https://example.invalid/"><img src="../../assets/day.png"></a>',
    '<!-- [注释](absent) --> `[示例](absent)`',
    '````markdown', '```sh', 'echo ok', '```', '[模板](absent)', '````',
    '~~~html', '<img src="absent">', '~~~',
  ].join('\n'))
  const result = run()
  assert.equal(result.status, 0, result.stderr)
})

test('文档与维护入口中的断链、无效编码及越界路径都会报告', t => {
  const { write, run } = fixture(t)
  write('AGENTS.md', '[缺失](missing.md)')
  write('docs/templates/Guide.md', [
    '[错误位置](README.md)', '[编码](%ZZ)', '[引用]: ../ref.md',
    '<a href="../link.md"><img src="pic.svg"></a>',
    '<source srcset="../../assets/day.png 1x, night.png 2x">',
    '[越界](../../../)',
  ].join('\n'))
  const result = run()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /AGENTS\.md .*missing\.md/)
  for (const url of ['README.md', '%ZZ', '../ref.md', '../link.md', 'pic.svg', 'night.png', '../../../']) {
    assert.ok(result.stderr.includes(`路径 ${url}\n`), result.stderr)
  }
})

test('三档 SVG 都要核对展示名、画面描述、画布和外部引用', t => {
  const { write, run } = fixture(t)
  write('assets/sample-2.svg', svg.replace('Example', '   '))
  write('assets/icons/detail/sample-2.svg', svg.replace('Sample', 'Other').replace('256', '64'))
  write('assets/icons/micro/sample-2.svg', '<svg viewBox="0 0 256 256"><image href="icon.png"/></svg>')
  const result = run()
  assert.equal(result.status, 1)
  for (const dir of ['assets', 'assets/icons/detail', 'assets/icons/micro']) {
    assert.ok(result.stderr.includes(`${dir}/sample-2.svg 的标题`), result.stderr)
  }
  assert.match(result.stderr, /detail\/sample-2\.svg 的 viewBox/)
  assert.match(result.stderr, /micro\/sample-2\.svg 应为自包含图标/)
})

test('英文主页与简体中文页必须互链，旧入口不能代替中文页', t => {
  const { write, run } = fixture(t)
  write('README.en.md', page('README.md'))
  write('README.md', page('README.en.md'))
  write('README.zh-CN.md', page('README.en.md'))
  const result = run()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /README\.md 缺少指向 README\.zh-CN\.md 的语言切换链接/)
  assert.match(result.stderr, /README\.zh-CN\.md 缺少指向 README\.md 的语言切换链接/)
})

test('项目动态图检查语言入口、窄屏主题优先级和回退图片', t => {
  const { write, run } = fixture(t)
  const en = page('README.zh-CN.md'), zh = page('README.md')
  write('README.zh-CN.md', zh.replace('zh-CN/activity/', 'activity/'))
  write('README.md', en.replace(/(<source media="\(max-width: 570px\)".*>)\s*(<source .*?>)/, '$2\n$1'))
  const result = run()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /README\.zh-CN\.md .*zh-CN\/activity\//)
  assert.match(result.stderr, /README\.md .*图片顺序/)
  write('README.md', en.replace('alt="Commit history"', 'alt=""'))
  write('README.zh-CN.md', zh.replace('zh-CN/activity-dark.svg', 'activity-dark.svg'))
  const fallback = run()
  assert.equal(fallback.status, 1)
  assert.match(fallback.stderr, /README\.md .*替代文字/)
  assert.match(fallback.stderr, /README\.zh-CN\.md .*图片顺序/)
})

test('只有标准图标也能收录，未提供的可选素材不计入检查结果', t => {
  const { root, write, run } = fixture(t)
  rmSync(join(root, 'assets/icons'), { recursive: true })
  rmSync(join(root, 'assets/banners'), { recursive: true })
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /1 枚标准图标、0 枚可选图标、2 张横幅/)
  write('assets/icons/micro/sample-2.svg', svg)
  const micro = run()
  assert.equal(micro.status, 0, micro.stderr)
  assert.match(micro.stdout, /1 枚可选图标、2 张横幅/)
})

test('有其他画稿时仍要求标准图标与日夜横幅，提供的项目横幅也要检查', t => {
  const { root, write, run } = fixture(t)
  rmSync(join(root, 'assets/sample-2.svg'))
  rmSync(join(root, 'assets/night.png'))
  write('assets/banners/sample-2.png', 'bad')
  const result = run()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /无法读取 assets\/sample-2\.svg/)
  assert.match(result.stderr, /assets\/night\.png 缺失/)
  assert.match(result.stderr, /assets\/banners\/sample-2\.png 缺失或 PNG 文件头无效/)
})

test('两种语言的项目短名必须合规且一致，标准图标固定显示为 52 px', t => {
  const { write, run } = fixture(t)
  write('README.zh-CN.md', page('README.md', 'Sample_v2').replace('width="52"', 'width="72"'))
  const result = run()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /README\.zh-CN\.md .*短名/)
  assert.match(result.stderr, /README\.zh-CN\.md .*52 × 52/)
  assert.match(result.stderr, /中英文第 1 项/)
})

function themedPage(other) {
  return page(other).replace(/<img width="52"[^>]*>/, img =>
    '<picture><source media="(prefers-color-scheme: dark)" srcset="assets/sample-night.svg">' + img + '</picture>')
}

test('深浅圆章属于同一项目，六个项目都应计入并检查', t => {
  const { write, run } = fixture(t)
  write('assets/sample-night.svg', svg)
  const extra = Array.from({ length: 5 }, (_, i) => {
    write(`assets/tool-${i}.svg`, svg.replace('Sample', 'Tool ' + i))
    const url = 'https://github.com/poryatlas/tool-' + i
    return `<p><a href="${url}"><img src="assets/tool-${i}.svg" alt="Tool ${i}" width="52" height="52"></a>
      <strong><a href="${url}">Tool ${i}</a></strong></p>`
  }).join('\n')
  write('README.md', themedPage('README.zh-CN.md') + extra)
  write('README.zh-CN.md', themedPage('README.md') + extra)
  const result = run()
  assert.equal(result.status, 0, result.stderr)
  assert.match(result.stdout, /6 个项目.*6 枚标准图标、3 枚可选图标/)
  // 移动带 picture 的项目，其他五项仍保持原有顺序。
  write('README.zh-CN.md', themedPage('README.md').replace('<p>', extra + '\n  <p>'))
  const moved = run()
  assert.equal(moved.status, 1)
  assert.match(moved.stderr, /中英文第 1 项.*顺序不一致/)
  write('README.zh-CN.md', themedPage('README.md') + extra)
  write('assets/sample-night.svg', svg.replace('Sample', 'Other'))
  assert.match(run().stderr, /sample-night\.svg 的标题/)
})

test('带 picture 的条目仍检查链接、尺寸、替代文字和深色条件', t => {
  const { write, run } = fixture(t)
  const en = themedPage('README.zh-CN.md')
  write('README.md', en.replace('width="52"', 'width="31"').replace('alt="Sample"', 'alt="Other"')
    .replace('sample"><picture>', 'other"><picture>'))
  write('README.zh-CN.md', themedPage('README.md').replace('dark)" srcset="assets/sample', 'light)" srcset="assets/sample'))
  const result = run()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /52 × 52/)
  assert.match(result.stderr, /图标 alt/)
  assert.match(result.stderr, /图标与标题/)
  assert.match(result.stderr, /深色图标/)
  assert.match(result.stderr, /无法读取 assets\/sample-night.svg/)
})

test('深色图不能与回退图重复，两个语言版本应使用相同图源', t => {
  const { write, run } = fixture(t)
  write('assets/sample-night.svg', svg)
  write('README.md', themedPage('README.zh-CN.md'))
  const zh = themedPage('README.md')
  write('README.zh-CN.md', zh.replace('sample-night.svg', 'sample-2.svg'))
  const result = run()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /图标重复/)
  assert.match(result.stderr, /中英文第 1 项/)
  write('README.zh-CN.md', zh.replace(/<source [^>]*sample-night.svg">/, ''))
  assert.match(run().stderr, /深色图标/)
})
