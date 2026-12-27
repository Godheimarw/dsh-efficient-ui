/**
 * 把 src/ 下的源码拼成单文件 client.js（浏览器侧只能加载一个注册入口）。
 * 用法：node build.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const read = (p) => readFileSync(join(here, p), 'utf8')

const parts = [
  read('src/i18n.js'),
  read('src/store.js'),
  read('src/modules/environment-badge.js'),
  read('src/modules/left-align.js'),
  read('src/modules/layout-memory.js'),
  read('src/modules/rightbar-remember.js'),
  read('src/modules/session-recency.js'),
  read('src/modules/hero-options.js'),
  read('src/modules/title-expand.js'),
  read('src/settings.js'),
  read('src/main.js'),
]

const output = `/**
 * 高效UI插件 —— 浏览器侧入口（由 build.mjs 从 src/ 生成，请勿直接修改本文件）。
 * 功能模块：会话左对齐 / 布局记忆 / 新会话右侧栏记忆 / 最近会话。
 */
window.__ModuleLoader__.load({
  id: 'dsh-efficient-ui',
  factory(require) {
    const React = require('react')

${parts.map((p) => p.trimEnd()).join('\n\n')}

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        applyEfficientUI(ctx, require)
      },
    }
  },
})
`

writeFileSync(join(here, 'client.js'), output, 'utf8')
console.log('client.js 已生成，共', output.length, '字符')
