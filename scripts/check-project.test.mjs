import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const script = fileURLToPath(new URL('./check-project.mjs', import.meta.url))
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' })
const ref = 'abcd'.repeat(10)
const blob = `https://github.com/poryatlas/poryatlas/blob/${ref}`

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'check-project-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  function write(file, data) {
    const path = join(root, file)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, data)
  }
  write('README.md', '[简体中文](README.zh-CN.md)')
  write('README.zh-CN.md', '<a href="./README.md">English</a>')
  return { write, check: (...args) => run(root, ...args) }
}

test('默认只认简体中文副本，旧入口需显式指定', t => {
  const { write, check } = fixture(t)
  write('README.en.md', '[中文](README.md)')
  assert.equal(check().status, 0)
  write('README.md', '[English](README.en.md)')
  const result = check()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /README\.zh-CN\.md 的语言链接/)
  assert.equal(check('--translation', 'README.en.md').status, 0)
})

test('项目可以保留自有视觉，默认只检查链接', t => {
  const { write, check } = fixture(t)
  write('brand.svg', '<svg viewBox="0 0 400 100"><path fill="purple"/></svg>')
  write('README.md', '[简体中文](README.zh-CN.md) ![Logo](brand.svg)')
  assert.equal(check().status, 0)
  assert.equal(check('--icon', 'brand.svg').status, 1)
})

test('新项目逐一检查七份文件，代码块中也不能残留模板', t => {
  const { write, check } = fixture(t)
  assert.equal(check().status, 0)
  const required = ['CONTRIBUTING.md', 'SECURITY.md', '.github/PULL_REQUEST_TEMPLATE.md', 'docs/DESIGN.md', 'docs/ROADMAP.md']
  const missing = check('--docs')
  assert.equal(missing.status, 1)
  for (const name of required) {
    assert.ok(missing.stderr.includes(name))
    write(name, '# Test')
  }
  assert.equal(check('--docs').status, 0)
  write('SECURITY.md', ' \t \n')
  write('docs/DESIGN.md', '# 设计\n~~~sh\n{{运行命令}}\n~~~')
  write('docs/ROADMAP.md', '[设计](DESIGN.md) [丢失](missing.md)')
  const result = check('--docs')
  assert.equal(result.status, 1)
  assert.match(result.stderr, /SECURITY\.md 缺少正文/)
  assert.match(result.stderr, /DESIGN\.md .*占位符/)
  assert.match(result.stderr, /ROADMAP\.md .*路径 missing\.md/)
  assert.doesNotMatch(result.stderr, /路径 DESIGN\.md/)
})

test('既有项目可以指定设计文档，代码示例中的配置变量原样保留', t => {
  const { write, check } = fixture(t)
  write('README.md', '[简体中文](README.zh-CN.md)\n~~~yaml\nproxy: "{{proxy_url}}"\n~~~')
  for (const file of ['CONTRIBUTING.md', 'SECURITY.md', '.github/PULL_REQUEST_TEMPLATE.md', 'docs/PRD.md', 'ROADMAP.md']) {
    write(file, '# Demo')
  }
  assert.equal(check('--docs', '--design', 'docs/PRD.md').status, 0)
  assert.equal(check('--docs', '--design', 'README.md').status, 1)
  assert.equal(check('--design', 'README.md').status, 2)
})

test('自定义入口按文档位置解析，忽略注释、示例和外网，检查断链和语言互链', t => {
  const { write, check } = fixture(t)
  const args = ['--primary', 'guide/start.md', '--translation', '中文.md']
  write('guide/start.md', [
    '[中文](../%E4%B8%AD%E6%96%87.md?raw=1#标题)', '[链接](https://example.invalid/)',
    '[本页](#Title) <!-- [忽略](absent) -->', '~~~yaml', 'key: "{{route}}"', '[忽略](absent)', '~~~',
  ].join('\n'))
  write('中文.md', '[English](guide/start.md)')
  assert.equal(check(...args).status, 0)
  write('中文.md', '<!-- [English](guide/start.md) --> {{项目名}} [越界](../) [缺失](missing.md)')
  const result = check(...args)
  assert.equal(result.status, 1)
  for (const issue of ['占位符', '语言链接', '../', 'missing.md']) assert.ok(result.stderr.includes(issue), result.stderr)
})

test('检查实际展示的图标宽度和 SVG 引用，识别素材记录中的固定图录链接', t => {
  const { write, check } = fixture(t)
  const args = ['--icon', 'icon.svg', '--width', '72', '--source-ref', ref]
  const img = '<img width="72" src="./icon.svg">'
  write('README.md', '[中文](README.zh-CN.md) ' + img)
  write('README.zh-CN.md', '[English](README.md) ' + img)
  write('icon.svg', '<svg><path fill="url(#color)"/></svg>')
  for (const file of ['ARTWORK.md', 'ARTWORK.zh-CN.md']) {
    write('docs/credits.md', `[来源](${blob}/docs/${file}#project)`)
    assert.equal(check(...args).status, 0)
  }
  write('icon.svg', '<svg><image href="https://example.invalid/"/></svg>')
  write('README.md', '[中文](README.zh-CN.md) ' + img.replace('72', '52'))
  write('README.zh-CN.md', '[English](README.md) [图标](icon.svg)')
  write('docs/credits.md', `[其他](${blob}/README.md)`)
  const result = check(...args)
  assert.equal(result.status, 1)
  for (const issue of ['自包含', 'width="72"', '未展示图标', '图录链接']) assert.ok(result.stderr.includes(issue), result.stderr)
})

test('Markdown 图片允许省略宽度，PNG 文件头须为正方形', t => {
  const { write, check } = fixture(t)
  write('README.md', '[简体中文](README.zh-CN.md) ![Icon](icon.png)')
  write('README.zh-CN.md', '[English](README.md) ![图标](icon.png)')
  const header = Buffer.alloc(33)
  header.write('89504e470d0a1a0a0000000d49484452', 'hex')
  header.writeUInt32BE(512, 16)
  header.writeUInt32BE(512, 20)
  write('icon.png', header)
  assert.equal(check('--icon', 'icon.png').status, 0)
  header.writeUInt32BE(256, 20)
  write('icon.png', header)
  assert.match(check('--icon', 'icon.png').stderr, /正方形 PNG/)
})

test('命令帮助与参数错误使用不同的退出码', () => {
  assert.equal(run('--help').status, 0)
  for (const args of [[], ['.', '--width', '72'], ['.', '--source-ref', 'main'], ['.', '--icon', '../icon.svg']]) {
    const result = run(...args)
    assert.equal(result.status, 2)
    assert.match(result.stderr, /用法/)
  }
})
