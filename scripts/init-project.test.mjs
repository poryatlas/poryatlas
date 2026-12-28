import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

function project(t) {
  const root = mkdtempSync(join(tmpdir(), 'pory-docs-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const run = (script, ...args) => spawnSync(process.execPath, [
    fileURLToPath(new URL(script, import.meta.url)), root, ...args,
  ], { encoding: 'utf8' })
  return { root, run }
}

test('默认生成英文主页、简体中文副本和五份英文维护文档', t => {
  const { root, run } = project(t)
  const result = run('init-project.mjs')
  assert.equal(result.status, 0, result.stderr)
  assert.ok(!readdirSync(root).includes('README.en.md'))
  const draft = run('check-project.mjs', '--docs')
  assert.equal(draft.status, 1)
  assert.match(draft.stderr, /占位符/)
  assert.doesNotMatch(draft.stderr, /无法读取|找不到项目内|语言链接/)
  const files = ['README.md', 'README.zh-CN.md', 'CONTRIBUTING.md',
    'SECURITY.md', '.github/PULL_REQUEST_TEMPLATE.md', 'docs/DESIGN.md', 'docs/ROADMAP.md']
  for (const file of files) {
    const path = join(root, file)
    const body = readFileSync(path, 'utf8')
    assert.doesNotMatch(body, /````markdown/)
    if (file === 'README.md') {
      assert.match(body, /English.*\[简体中文\]\(README\.zh-CN\.md\)/)
      assert.match(body, /^## [A-Za-z]/m)
    } else if (file === 'README.zh-CN.md') {
      assert.match(body, /\[English\]\(README\.md\).*简体中文/)
      assert.match(body, /^## \p{Script=Han}/mu)
    } else {
      assert.match(body, /^##? [A-Za-z]/m, file)
      assert.doesNotMatch(body, /^##? .*\p{Script=Han}/mu, file)
    }
    writeFileSync(path, body.replace(/\{\{[^{}\n]+\}\}/g, 'demo'))
  }
  const complete = run('check-project.mjs', '--docs')
  assert.equal(complete.status, 0, complete.stderr)
})

test('最后一份文件有冲突时保留原文件，且不写入其他文档', t => {
  const { root, run } = project(t)
  mkdirSync(join(root, '.github'))
  const file = join(root, '.github/PULL_REQUEST_TEMPLATE.md')
  writeFileSync(file, 'original')
  assert.equal(run('init-project.mjs').status, 1)
  assert.deepEqual(readdirSync(root), ['.github'])
  assert.equal(readFileSync(file, 'utf8'), 'original')
})
