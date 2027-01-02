/**
 * 高效UI插件 —— 浏览器侧入口（由 build.mjs 从 src/ 生成，请勿直接修改本文件）。
 * 功能模块：会话左对齐 / 布局记忆 / 新会话右侧栏记忆 / 最近会话。
 */
window.__ModuleLoader__.load({
  id: 'dsh-efficient-ui',
  factory(require) {
    const React = require('react')

/**
 * 高效UI插件 —— 界面文案字典与语言接入。
 *
 * 字典注册到宿主的 Client locale 服务（ctx.locale），跟随
 * 「设置 → 通用 → 语言」实时切换；当前提供简体中文与英文两套。
 * 键名与英文文案同时供设置页、记录页签、最近会话浮层使用。
 */
const EFFICIENT_UI_NS = 'dsh-efficient-ui'

const EFFICIENT_UI_MESSAGES = {
  zh: {
    'settings.label': '高效UI',
    'settings.title': '高效UI插件',
    'settings.subtitle': '按需开启以下功能，更改即时生效并保存在本机浏览器。',
    'feature.left-align.title': '会话左对齐',
    'feature.left-align.description': '把会话列和输入框改为左对齐并共享同一内容矩形，同时提供「记录」页签；隐藏右上角环境面板，把环境信息移到会话顶栏右下方。',
    'feature.left-split-glow.title': '分割线悬停发光',
    'feature.left-split-glow.description': '鼠标移到左右分割线时让分割线发亮；关闭后不再发亮，仍可正常拖动。',
    'feature.layout-memory.title': '布局记忆',
    'feature.layout-memory.description': '记住左侧栏宽度与折叠状态、右侧面板宽度和底部面板高度，刷新后自动恢复。',
    'feature.rightbar-remember.title': '新会话右侧栏记忆',
    'feature.rightbar-remember.description': '记住你上次手动展开或折叠右侧栏的状态，新建会话时沿用；已有会话的展开状态不受影响。',
    'feature.session-recent.title': '最近会话',
    'feature.session-recent.description': '会话列表按最后活动时间排序，并在侧栏顶部显示正在进行和刚结束的会话。',
    'feature.hero-options.title': '新会话选项展开',
    'feature.hero-options.description': '在新会话页把全部工作区和模式直接展开在输入框上方，点击胶囊即可切换，不再需要打开下拉菜单。',
    'feature.heroWorkspace.title': '工作区胶囊行',
    'feature.heroWorkspace.description': '在新会话页显示工作区选择行；关闭后隐藏该行，不影响其它选项。',
    'feature.heroMode.title': '模式胶囊行',
    'feature.heroMode.description': '在新会话页显示模式选择行；关闭后隐藏该行，不影响其它选项。',
    'feature.heroModel.title': '模型胶囊行',
    'feature.heroModel.description': '在新会话页显示模型选择行；关闭后隐藏该行，不影响其它选项。',
    'feature.title-expand.title': '会话标题完整显示',
    'feature.title-expand.description': '标题栏不再固定截断宽度，空间够时显示完整名称；确实放不下才省略。悬停或点击标题可查看完整文本。',
    'header.environment': '环境',
    'header.workspace': '工作区',
    'header.mainFolder': '主目录',
    'header.host': '执行主机',
    'header.editWorkspace': '编辑工作区',
    'header.fullTitle': '完整标题',
    'heroOptions.workspaces': '工作区',
    'heroOptions.mode': '模式',
    'heroOptions.model': '模型',
    'heroOptions.loading': '正在加载工作区…',
    'heroOptions.loadFailed': '加载工作区失败',
    'heroOptions.create': '新建项目',
    'heroOptions.createFailed': '新建项目失败：{detail}',
    'heroOptions.modeFailed': '切换模式失败，请重试',
    'heroOptions.modelLoading': '正在读取模型…',
    'heroOptions.modelEmpty': '暂无可用模型',
    'heroOptions.modelFailed': '切换模型失败，请重试',
    'heroOptions.defaultName': '默认工作区',
    'heroOptions.sectionAria': '新会话选项',
    'heroOptions.workspacesAria': '选择新会话的工作区',
    'heroOptions.modeAria': '选择新会话的模式',
    'heroOptions.modelAria': '选择新会话的模型',
    'error.storageWriteFailed': '无法写入本地存储，本次更改仅在当前页面生效，刷新后可能恢复原状。',
    'error.moduleStartFailed': '功能模块启动失败，请刷新页面后重试。',
    'error.moduleStartFailedDetail': '功能模块启动失败：{detail}',
    'records.tab': '记录',
    'records.count': '共 {count} 轮',
    'records.loading': '正在加载完整记录…',
    'records.empty': '暂无记录',
    'records.noPrompt': '（无提示词预览）',
    'records.jumpTo': '跳转到第 {turn} 轮',
    'records.turn': '第 {turn} 轮',
    'records.errorNotLocated': '未定位到第 {turn} 轮内容，请重试',
    'records.errorJump': '跳转失败：{detail}',
    'recency.active': '进行中',
    'recency.done': '已完成',
    'recency.justNow': '刚刚',
    'recency.minutes': '{n} 分',
    'recency.hours': '{n} 时',
    'recency.days': '{n} 天',
    'recency.pending.approval': '待确认',
    'recency.pending.planReview': '待审计划',
    'recency.pending.question': '待回答',
    'recency.pending.waiting': '等待',
    'recency.doneTitle': '{title} · 已结束，点击查看并清除',
  },
  en: {
    'settings.label': 'Efficient UI',
    'settings.title': 'Efficient UI plugin',
    'settings.subtitle': 'Turn features on or off as needed. Changes take effect immediately and are saved in this browser.',
    'feature.left-align.title': 'Left-aligned chat',
    'feature.left-align.description': 'Left-aligns the conversation column and composer within a shared content area, adds a Records tab, hides the top-right environment panel, and moves its information below the session header.',
    'feature.left-split-glow.title': 'Divider hover glow',
    'feature.left-split-glow.description': 'Glows the divider line when hovering over the left or right splitter. Turning it off hides the glow; dragging still works.',
    'feature.layout-memory.title': 'Layout memory',
    'feature.layout-memory.description': 'Remembers the left sidebar width and collapsed state, the right panel width, and the bottom panel height, and restores them after reload.',
    'feature.rightbar-remember.title': 'New-session right sidebar memory',
    'feature.rightbar-remember.description': 'Remembers your last manual expand/collapse of the right sidebar and applies it to new sessions; existing sessions keep their own state.',
    'feature.session-recent.title': 'Recent sessions',
    'feature.session-recent.description': 'Sorts the session list by last activity and shows running and recently finished sessions at the top of the sidebar.',
    'feature.hero-options.title': 'Expand new-session options',
    'feature.hero-options.description': 'Shows every workspace and mode inline above the composer on the new-session page so you can switch with one click instead of opening dropdowns.',
    'feature.heroWorkspace.title': 'Workspace capsule row',
    'feature.heroWorkspace.description': 'Show the workspace row on the new-session page. Turning it off hides only this row.',
    'feature.heroMode.title': 'Mode capsule row',
    'feature.heroMode.description': 'Show the mode row on the new-session page. Turning it off hides only this row.',
    'feature.heroModel.title': 'Model capsule row',
    'feature.heroModel.description': 'Show the model row on the new-session page. Turning it off hides only this row.',
    'feature.title-expand.title': 'Full session title',
    'feature.title-expand.description': 'Removes the fixed truncation width so the full title shows when space allows; an ellipsis appears only when it truly does not fit. Hover or click the title to read all of it.',
    'header.environment': 'Environment',
    'header.workspace': 'Workspace',
    'header.mainFolder': 'Main folder',
    'header.host': 'Host',
    'header.editWorkspace': 'Edit workspace',
    'header.fullTitle': 'Full title',
    'heroOptions.workspaces': 'Workspaces',
    'heroOptions.mode': 'Mode',
    'heroOptions.model': 'Model',
    'heroOptions.loading': 'Loading workspaces…',
    'heroOptions.loadFailed': 'Could not load workspaces',
    'heroOptions.create': 'New project',
    'heroOptions.createFailed': 'Could not create the project: {detail}',
    'heroOptions.modeFailed': 'Could not switch mode. Try again.',
    'heroOptions.modelLoading': 'Loading models…',
    'heroOptions.modelEmpty': 'No models available',
    'heroOptions.modelFailed': 'Could not switch model. Try again.',
    'heroOptions.defaultName': 'Default workspace',
    'heroOptions.sectionAria': 'New session options',
    'heroOptions.workspacesAria': 'Workspace for the new session',
    'heroOptions.modeAria': 'Mode for the new session',
    'heroOptions.modelAria': 'Model for the new session',
    'error.storageWriteFailed': 'Could not write to local storage. This change applies to the current page only and may be lost after reload.',
    'error.moduleStartFailed': 'Failed to start the feature module. Reload the page and try again.',
    'error.moduleStartFailedDetail': 'Failed to start the feature module: {detail}',
    'records.tab': 'Records',
    'records.count': 'Turns: {count}',
    'records.loading': 'Loading full history…',
    'records.empty': 'No records yet',
    'records.noPrompt': '(No prompt preview)',
    'records.jumpTo': 'Jump to turn {turn}',
    'records.turn': 'Turn {turn}',
    'records.errorNotLocated': 'Could not locate the content of turn {turn}. Try again.',
    'records.errorJump': 'Jump failed: {detail}',
    'recency.active': 'Active',
    'recency.done': 'Done',
    'recency.justNow': 'just now',
    'recency.minutes': '{n}m',
    'recency.hours': '{n}h',
    'recency.days': '{n}d',
    'recency.pending.approval': 'Approval',
    'recency.pending.planReview': 'Plan review',
    'recency.pending.question': 'Question',
    'recency.pending.waiting': 'Waiting',
    'recency.doneTitle': '{title} · Finished — click to view and clear',
  },
}

/**
 * 注册字典并返回翻译函数。宿主没有 locale 服务时按文档语言做静态回退。
 * @param ctx - Client 插件上下文。
 * @returns {(key: string, params?: Record<string, unknown>) => string}
 */
function registerEfficientUILocale(ctx) {
  if (ctx && ctx.locale && typeof ctx.locale.register === 'function' && typeof ctx.locale.bind === 'function') {
    ctx.effect(() => ctx.locale.register(EFFICIENT_UI_NS, EFFICIENT_UI_MESSAGES), 'dsh-efficient-ui: locale dictionaries')
    return ctx.locale.bind(EFFICIENT_UI_NS)
  }
  const format = (template, params) => {
    if (!params) return template
    return template.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))
  }
  return (key, params) => {
    const lang = String(
      (typeof document !== 'undefined' && document.documentElement.lang) ||
      (typeof navigator !== 'undefined' && navigator.language) || 'en'
    ).toLowerCase()
    const dict = lang.startsWith('zh') ? EFFICIENT_UI_MESSAGES.zh : EFFICIENT_UI_MESSAGES.en
    const template = dict[key] !== undefined ? dict[key] : (EFFICIENT_UI_MESSAGES.en[key] !== undefined ? EFFICIENT_UI_MESSAGES.en[key] : key)
    return format(template, params)
  }
}

/**
 * 高效UI插件 —— 功能开关存储。
 *
 * 开关状态保存在浏览器 localStorage 中（键：dsh-efficient-ui.settings.v1），
 * 默认全部开启；数据损坏、缺字段或读取失败时都回退为开启。
 * 同一浏览器的其它标签页通过 storage 事件自动同步。
 * 快照里另外带 `_storageError` 与 `_errors`（运行时模块错误），供设置页提示。
 */
function createEfficientUIStore() {
  const KEY = 'dsh-efficient-ui.settings.v1'

  const FEATURES = [
    { id: 'left-align' },
    { id: 'left-split-glow' },
    { id: 'layout-memory' },
    { id: 'rightbar-remember' },
    { id: 'session-recent' },
    { id: 'hero-options' },
    { id: 'heroWorkspace' },
    { id: 'heroMode' },
    { id: 'heroModel' },
    { id: 'title-expand' },
  ]

  function defaults() {
    const value = {}
    for (const feature of FEATURES) value[feature.id] = true
    return value
  }

  function load() {
    const next = defaults()
    try {
      if (typeof localStorage === 'undefined') return next
      const raw = localStorage.getItem(KEY)
      if (raw === null || raw === '') return next
      const parsed = JSON.parse(raw)
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return next
      for (const feature of FEATURES) {
        if (typeof parsed[feature.id] === 'boolean') next[feature.id] = parsed[feature.id]
      }
    } catch (_) {
      // 坏数据或隐私模式下按默认值（全部开启）处理。
    }
    return next
  }

  let state = load()
  let storageError = null
  let errors = {}
  let snapshot = { ...state, _storageError: storageError, _errors: errors }
  const listeners = new Set()

  function publish() {
    snapshot = { ...state, _storageError: storageError, _errors: { ...errors } }
    for (const listener of [...listeners]) {
      try { listener() } catch (error) { console.warn('[dsh-efficient-ui] 开关监听器出错', error) }
    }
  }

  function save() {
    try {
      if (typeof localStorage === 'undefined') return true
      localStorage.setItem(KEY, JSON.stringify(state))
      storageError = null
      return true
    } catch (error) {
      // 只存文案键，由设置页按当前宿主语言翻译。
      storageError = 'error.storageWriteFailed'
      console.warn('[dsh-efficient-ui] 开关状态写入失败。', error)
      return false
    }
  }

  function subscribe(listener) {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }

  function set(id, value) {
    if (!(id in state)) return false
    const next = value === true
    if (state[id] === next) return true
    state = { ...state, [id]: next }
    const saved = save()
    publish()
    return saved
  }

  function setModuleError(id, message) {
    // message 可以是文案键字符串、{ key, detail } 对象或 null。
    const next = message === null || message === undefined
      ? null
      : (typeof message === 'string' ? { key: message } : message)
    const prev = errors[id] ?? null
    if (prev && next && prev.key === next.key && prev.detail === next.detail) return
    if (!prev && !next) return
    const copy = { ...errors }
    if (next === null) delete copy[id]
    else copy[id] = next
    errors = copy
    publish()
  }

  function isEnabled(id) {
    return state[id] !== false
  }

  function handleStorage(event) {
    if (event.key !== null && event.key !== KEY) return
    state = load()
    storageError = null
    publish()
  }

  if (typeof window !== 'undefined') window.addEventListener('storage', handleStorage)

  function dispose() {
    listeners.clear()
    if (typeof window !== 'undefined') window.removeEventListener('storage', handleStorage)
  }

  return {
    KEY,
    FEATURES,
    getSnapshot: () => snapshot,
    subscribe,
    set,
    setModuleError,
    isEnabled,
    dispose,
  }
}

/* dsh-efficient-ui —— 会话环境徽标（随「会话左对齐」启用）
 *
 * DSH 0.4.0 在会话右上角新增了「环境」面板（工作区、主目录、执行主机与活动列表）。
 * 该面板在会话左对齐布局下会错位并遮挡正文，因此左对齐开启时：
 *   1. 由 left-align 的 CSS 隐藏面板与头部开关；
 *   2. 本模块把环境信息（工作区名与编辑入口、主目录、执行主机）渲染到
 *      会话顶栏右下方——原来「会话工作区标签」的位置。
 * 关闭会话左对齐时本模块随模块卸载，原生面板恢复显示。
 */
function registerEnvironmentBadge(ctx, require, t) {
  const React = require('react')
  const h = React.createElement

  function resolveEnvironment(sessionId, wsState, sessionState) {
    if (!sessionId) return { workspaceId: '', title: '', workspacePath: '', cwd: '' }
    const items = (wsState && wsState.items) || []
    const rows = (sessionState && sessionState.byId) || {}
    const sessionRow = rows[sessionId]
    const cwd = sessionRow && typeof sessionRow.cwd === 'string' ? sessionRow.cwd : ''
    const seen = new Set()
    let cursor = sessionId
    while (cursor && !seen.has(cursor)) {
      seen.add(cursor)
      const byMembership = items.find((ws) => (ws.sessionIds || []).includes(cursor))
      if (byMembership) {
        return {
          workspaceId: byMembership.workspaceId || '',
          title: byMembership.title || byMembership.workspaceId || '',
          workspacePath: typeof byMembership.path === 'string' ? byMembership.path : '',
          cwd,
        }
      }
      const row = rows[cursor]
      if (row && typeof row.cwd === 'string' && row.cwd) {
        const byPath = items.find((ws) => typeof ws.path === 'string' && ws.path && row.cwd.indexOf(ws.path) === 0)
        if (byPath) {
          return {
            workspaceId: byPath.workspaceId || '',
            title: byPath.title || byPath.workspaceId || '',
            workspacePath: typeof byPath.path === 'string' ? byPath.path : '',
            cwd,
          }
        }
      }
      cursor = row && row.parentId ? row.parentId : undefined
    }
    return { workspaceId: '', title: '', workspacePath: '', cwd }
  }

  /** 把路径拆成名称与父目录，与宿主环境面板主目录行一致（名称 + 父目录）。 */
  function folderOf(path) {
    if (!path) return null
    const shown = String(path)
    const trimmed = shown.replace(/[/\\]+$/, '')
    if (trimmed === '') return { shown, name: shown, parent: '' }
    const cut = Math.max(trimmed.lastIndexOf('/'), trimmed.lastIndexOf('\\')) + 1
    const dir = trimmed.slice(0, cut)
    const name = trimmed.slice(cut)
    const parent = /^(?:[/\\]|[A-Za-z]:[/\\])$/.test(dir) ? dir : dir.replace(/[/\\]+$/, '')
    return { shown, name, parent }
  }

  /** 插槽不总会透传 sessionId，用头部现有按钮的 id 兜底取当前会话。 */
  function findSessionIdInDom() {
    const button = document.querySelector('[data-session-panel-toggle]')
    if (!button) return ''
    const id = button.id || ''
    const prefix = 'dsh-session-panel-toggle-'
    return id.startsWith(prefix) ? id.slice(prefix.length) : ''
  }

  function editIcon() {
    return h('svg', {
      width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none',
      stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round',
      'aria-hidden': true,
    },
      h('path', { key: 'a', d: 'M2.5 4h6M11 4h2.5' }),
      h('circle', { key: 'b', cx: 9.5, cy: 4, r: 1.5 }),
      h('path', { key: 'c', d: 'M2.5 8h2.5M7 8h6.5' }),
      h('circle', { key: 'd', cx: 6, cy: 8, r: 1.5 }),
      h('path', { key: 'e', d: 'M2.5 12h6M11 12h2.5' }),
      h('circle', { key: 'f', cx: 9.5, cy: 12, r: 1.5 }),
    )
  }

  function folderIcon() {
    return h('svg', {
      width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none',
      stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round',
      'aria-hidden': true,
    },
      h('path', { key: 'a', d: 'M1.8 3.6h4.1l1.3 1.5h7v7.3a1 1 0 0 1-1 1H2.8a1 1 0 0 1-1-1z' }),
    )
  }

  function EditButtonView({ workspaceId, onEdit, label }) {
    return h('button', {
      type: 'button',
      className: 'eu-env-edit',
      title: label,
      'aria-label': label,
      'data-eu-environment-edit': workspaceId,
      onClick: (event) => {
        if (event && typeof event.stopPropagation === 'function') event.stopPropagation()
        onEdit(workspaceId)
      },
    }, editIcon())
  }

  /** 仅在有权限钩子时调用钩子；无钩子时直接显示（宿主仍会在对话框侧校验权限）。 */
  function AccessEditButton({ workspaceId, useAccess, onEdit, label }) {
    const allowed = useAccess(workspaceId, 'workspace/rename')
    if (!allowed) return null
    return h(EditButtonView, { workspaceId, onEdit, label })
  }

  function FolderContent({ folder, label }) {
    return h(React.Fragment, null,
      h('span', { key: 'icon', className: 'eu-env-icon' }, folderIcon()),
      h('span', { key: 'name', className: 'eu-env-folder-name' },
        h('span', { key: 'label', className: 'eu-env-label' }, label + '：'),
        h('span', { key: 'value', className: 'eu-env-value' }, folder.name),
      ),
      folder.parent
        ? h('span', { key: 'parent', className: 'eu-env-folder-parent' }, folder.parent)
        : null,
    )
  }

  function PlainFolderSegment({ folder, path, label }) {
    return h('span', {
      className: 'eu-env-folder',
      title: label + '：' + path,
      'data-eu-main-folder': path,
    }, h(FolderContent, { folder, label }))
  }

  /** 带目录右键菜单的主目录段：与原生主目录行一样可打开目录操作菜单。 */
  function MenuFolderSegment({ folder, path, label, sessionId, useContextMenu }) {
    const menu = useContextMenu()
    const trigger = menu && typeof menu.getTriggerProps === 'function'
      ? menu.getTriggerProps({ kind: 'directory', value: { sessionId, path } })
      : null
    const base = {
      className: 'eu-env-folder',
      title: label + '：' + path,
      'data-eu-main-folder': path,
    }
    return h('span', trigger ? { ...trigger, ...base } : base, h(FolderContent, { folder, label }))
  }

  function EnvironmentBadgeView({ env, host, workingDirectory, ctx, t, sessionId, useAccess, useContextMenu }) {
    const hostId = host && typeof host.id === 'string' ? host.id : ''
    const hostCwd = host && typeof host.cwd === 'string' ? host.cwd : ''
    const mainPath = env.cwd || workingDirectory || env.workspacePath || hostCwd
    const folder = folderOf(mainPath)
    if (!env.title && !folder && !hostId) return null
    const lines = []
    if (env.title) lines.push(t('header.workspace') + '：' + env.title)
    if (folder) lines.push(t('header.mainFolder') + '：' + folder.shown)
    if (hostId) lines.push(t('header.host') + '：' + hostId)
    if (hostCwd && (!folder || hostCwd !== folder.shown)) lines.push(hostCwd)
    const tip = lines.join('\n')
    const children = []
    if (env.title) {
      children.push(h('span', { key: 'ws', className: 'eu-env-text eu-env-workspace' },
        h('span', { key: 'label', className: 'eu-env-label' }, t('header.workspace') + '：'),
        h('span', { key: 'value', className: 'eu-env-value' }, env.title),
      ))
    }
    if (env.workspaceId) {
      const onEdit = (workspaceId) => {
        try {
          const ui = ctx && typeof ctx.get === 'function' ? ctx.get('uiWorkspace') : null
          if (ui && typeof ui.editProject === 'function') ui.editProject(workspaceId)
        } catch (error) {
          console.error('[dsh-efficient-ui] 打开编辑工作区失败', error)
        }
      }
      const editLabel = t('header.editWorkspace')
      const edit = typeof useAccess === 'function'
        ? h(AccessEditButton, { key: 'edit', workspaceId: env.workspaceId, useAccess, onEdit, label: editLabel })
        : h(EditButtonView, { key: 'edit', workspaceId: env.workspaceId, onEdit, label: editLabel })
      children.push(edit)
    }
    if (folder) {
      if (children.length > 0) children.push(h('span', { key: 'sep1', className: 'eu-env-sep eu-env-sep-folder', 'aria-hidden': true }, '·'))
      const FolderSegment = typeof useContextMenu === 'function' ? MenuFolderSegment : PlainFolderSegment
      children.push(h(FolderSegment, {
        key: 'folder',
        folder,
        path: folder.shown,
        label: t('header.mainFolder'),
        sessionId,
        useContextMenu,
      }))
    }
    if (hostId) {
      if (children.length > 0) children.push(h('span', { key: 'sep2', className: 'eu-env-sep eu-env-sep-host', 'aria-hidden': true }, '·'))
      children.push(h('span', { key: 'host', className: 'eu-env-text eu-env-host' },
        h('span', { key: 'label', className: 'eu-env-label' }, t('header.host') + '：'),
        h('span', { key: 'value', className: 'eu-env-value' }, hostId),
      ))
    }
    const display = [env.title, hostId].filter(Boolean).join(' · ') || (folder ? folder.name : '')
    return h('span', {
      className: 'eu-env-badge',
      title: tip,
      'data-eu-environment': display,
      'data-eu-main-folder': folder ? folder.shown : undefined,
    }, children)
  }

  function HostEnvironmentBadge({ env, ctx, t, sessionId, useProjection, useAccess, useContextMenu }) {
    const selection = useProjection('workingDirectoryHost')
    const projected = useProjection('workingDirectory')
    const host = selection && typeof selection === 'object' ? selection : null
    const workingDirectory = typeof projected === 'string' ? projected : ''
    return h(EnvironmentBadgeView, { env, host, workingDirectory, ctx, t, sessionId, useAccess, useContextMenu })
  }

  function EnvironmentBadge(props) {
    const services = props.services
    const ctx = props.ctx
    const workspaces = React.useSyncExternalStore(services.workspaces.subscribe, services.workspaces.getSnapshot)
    const sessions = React.useSyncExternalStore(services.sessions.subscribe, services.sessions.getSnapshot)
    const sessionId = props.sessionId || findSessionIdInDom()
    const env = resolveEnvironment(sessionId, workspaces, sessions)
    const useAccess = props.useWorkspaceAccess
    const useContextMenu = props.useContextMenu
    if (typeof props.useProjection === 'function') {
      return h(HostEnvironmentBadge, { env, ctx, t, sessionId, useProjection: props.useProjection, useAccess, useContextMenu })
    }
    return h(EnvironmentBadgeView, { env, host: null, workingDirectory: '', ctx, t, sessionId, useAccess, useContextMenu })
  }

  ctx.inject(['workspaces', 'sessions'], (scope) => {
    const services = {
      workspaces: {
        subscribe: (listener) => scope.workspaces.list.subscribe(listener),
        getSnapshot: () => scope.workspaces.list.getSnapshot(),
      },
      sessions: {
        subscribe: (listener) => scope.sessions.list.subscribe(listener),
        getSnapshot: () => scope.sessions.list.getSnapshot(),
      },
    }
    const Component = (props) => h(EnvironmentBadge, { ...props, services, ctx: scope })
    scope.slots.inject('conversation.session.header.utilities', () => scope.slots.register({
      name: 'conversation.session.header.utilities',
      id: 'dsh-efficient-ui-environment-badge',
      order: 200,
      locale: EFFICIENT_UI_NS,
    }, Component))
  })
}

/* dsh-left-chat client extracted into a toggleable module */
function createLeftAlignModule(require, t, store) {

    const React = require('react')
    const ACTIVE = ':is([data-phase="active"], [data-content-phase="active"])'

    /**
     * 自检开关：把「输入框卡片 vs 消息列」的实测偏差写进窗口标题，
     * 方便在没有 devtools 的桌面端里核对，不用截图。验收通过后置 false。
     */
    const DEBUG = false

    /** 读取内容宽偏好（--dsh-chat-content-width / codex-ui --dcu-chat-content-width） */
    function readContentWidth(start, fallback) {
      let w = 0
      for (let n = start; n && !w; n = n.parentElement) {
        const cs = getComputedStyle(n)
        w =
          parseFloat(cs.getPropertyValue('--dsh-chat-content-width')) ||
          parseFloat(cs.getPropertyValue('--dcu-chat-content-width')) || 0
      }
      return w || fallback || 640
    }

    /**
     * 镜像留白：列左缘到分割线的距离 = 左侧栏内容右缘到分割线的窄间距。
     * - 云母悬浮（data-dsh-glass-float）：侧栏卡片右缘 → 分割线（约 12px）；
     * - 平铺卡片（compat / 默认）：侧栏内容（会话行 / scrollRegion）右缘 → 分割线（约 8px）。
     * 侧栏收起 / 抽屉模式量不到有效间距时退回宿主 40px 内边距。
     */
    function measureSidebarGap(paneLeft, hostPad) {
      let gap = hostPad
      const sidebarCol = document.querySelector('[class*="_sidebarCol"]')
      if (sidebarCol) {
        const sr = sidebarCol.getBoundingClientRect()
        if (sr.width > 0 && sr.height > 0) {
          let edge = sr.right
          if (!document.documentElement.hasAttribute('data-dsh-glass-float')) {
            const row =
              sidebarCol.querySelector('[data-row-key]') ||
              sidebarCol.querySelector('[class*="scrollRegion"]')
            if (row) {
              const rr = row.getBoundingClientRect()
              if (rr.width > 0 && rr.height > 0 && rr.right <= sr.right + 1) edge = rr.right
            }
          }
          const narrow = paneLeft - edge
          if (narrow >= 0 && narrow <= 64) gap = narrow
        }
      }
      return gap
    }

    /**
     * 计算会话列的目标矩形 [left, right]：
     *   左缘 = 窗格左缘 + 镜像窄间距
     *   宽度 = min(用户内容宽, 窗格右侧可用宽度 - 右安全间距)
     * 右侧栏打开把中间列压窄时（宿主原本会把列压到比内容宽小很多、还在右边留一大块
     * 空白），这里让列向窗格两侧填满到小间距，右侧栏拖动变宽时列保持撑满、右侧留白
     * 只有镜像间距大小；用户把列宽拖到内容宽上限后才留出右侧剩余空间。
     */
    function columnGeometry(pane, contentW, hostPad) {
      const paneRect = pane.getBoundingClientRect()
      const paneLeft = paneRect.left
      const gap = measureSidebarGap(paneLeft, hostPad)
      const left = paneLeft + gap
      // 滑块（滚动条）右侧不留白：滚动容器贴到右侧栏分割线。
      const marginRight = 0
      const curMr = parseFloat(pane.style.getPropertyValue('margin-right'))
      if (!(Number.isFinite(curMr) && Math.abs(curMr - marginRight) <= 0.1)) {
        lcSet(pane, 'margin-right', marginRight.toFixed(2) + 'px', 'important')
      }
      // 滑块（滚动条）左侧留出镜像窄间距大小的空白：
      // 滚动容器的 padding-right 就是内容与滚动条之间的间隙。
      const paddingRight = gap >= 0 && gap <= 24 ? gap : 8
      const curPr = parseFloat(pane.style.getPropertyValue('padding-right'))
      if (!(Number.isFinite(curPr) && Math.abs(curPr - paddingRight) <= 0.1)) {
        lcSet(pane, 'padding-right', paddingRight.toFixed(2) + 'px', 'important')
      }
      const center = pane.closest('[class*="_centerCol"]')
      const centerW = center ? center.getBoundingClientRect().width : (pane.clientWidth || paneRect.width)
      // 中央列里除滚动内容外的占位（滚动条 + margin-right + padding-right），保证列右缘不被滚动容器裁掉。
      const chrome = Math.max(0, centerW - ((pane.clientWidth || paneRect.width) - paddingRight))
      const rightLimit = paneLeft + centerW
      const rightMargin = Math.max(gap, chrome)
      const maxW = Math.max(120, rightLimit - rightMargin - left)
      // 三分状态：会话框占满中间轨道（左缘镜像侧栏间距，右缘只留窄间距），
      // 左右两条分栏滑杆分别调整左/右侧栏宽度。
      const width = maxW
      return { left, width, right: left + width, gap }
    }

    const css = `
${ACTIVE} [class*="_column"] {
  margin-left: 0 !important;
  margin-right: auto !important;
}
/* DSH 0.4.0 会话右上角「环境」面板：左对齐布局下会错位并遮挡正文。
   开启左对齐时隐藏该面板与头部开关，环境信息改由顶栏右下方的徽标展示。 */
[data-session-panel],
[data-session-panel-toggle] {
  display: none !important;
}
/* 面板隐藏后不再为它让出正文右侧留白。 */
[data-conversation-content][data-session-panel-reserve] {
  --dsh-chat-end-reserve: 0px !important;
}
/* 环境徽标（原「会话工作区标签」位置，位于会话顶栏右下方）：
   工作区名 + 编辑入口 · 主目录（名称 + 父目录） · 执行主机。
   水平右对齐到会话顶栏右缘（左对齐下即会话列右缘）；
   垂直方向与下方「对话 / 轨迹 / 记录」页签行居中：
   页签行顶部距 titleRow 底部 10px，16px 文字行中心在其上 8px，
   徽标高 24px，因此 top 偏移 18 - 12 = 6px。 */
header [class*="_titleRow"] { position: relative !important; }
.eu-env-badge{
  position:absolute;right:0;left:auto;top:100%;margin-top:6px;z-index:3;
  display:inline-flex;align-items:center;gap:4px;
  box-sizing:border-box;max-width:min(560px,100%);min-height:24px;
  padding:2px 6px 2px 8px;border-radius:var(--dsw-radius-sm,6px);
  background:var(--dsw-alias-bg-layer-2,rgba(255,255,255,.06));
  color:var(--dsw-alias-label-secondary,#aaa);
  font-size:12px;line-height:18px;font-weight:400;
  white-space:nowrap;overflow:hidden;
  user-select:text;
}
.eu-env-text{
  min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
}
.eu-env-label{flex:none;}
.eu-env-value{min-width:0;overflow:hidden;text-overflow:ellipsis;}
.eu-env-sep{flex:none;color:var(--dsw-alias-label-tertiary,#777);}
.eu-env-folder{
  display:inline-flex;align-items:center;gap:3px;min-width:0;flex:0 1 auto;
  overflow:hidden;border-radius:var(--dsw-radius-sm,6px);
}
.eu-env-folder:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d8dff));outline-offset:1px;}
.eu-env-icon{flex:none;display:inline-flex;align-items:center;}
.eu-env-folder-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.eu-env-folder-parent{
  flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  color:var(--dsw-alias-label-tertiary,#888);
}
.eu-env-folder-parent::before{content:"·" / "";padding:0 4px;}
.eu-env-edit{
  flex:none;display:inline-flex;align-items:center;justify-content:center;
  width:20px;height:20px;padding:0;border:0;border-radius:var(--dsw-radius-sm,6px);
  background:transparent;color:inherit;cursor:pointer;
}
.eu-env-edit:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(255,255,255,.08));color:var(--dsw-alias-label-primary,#eee);}
.eu-env-edit:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4d8dff));outline-offset:1px;}
/* 会话框变窄时逐级收缩环境徽标，避免盖住标题或越出会话框：
   titleRow 是宿主的内联尺寸容器，这里按其宽度响应（不依赖窗口宽度）。 */
@container (max-width: 640px){
  .eu-env-host,.eu-env-sep-host{ display:none; }
}
@container (max-width: 540px){
  .eu-env-folder-parent{ display:none; }
}
@container (max-width: 460px){
  .eu-env-label{ display:none; }
}
@container (max-width: 360px){
  .eu-env-badge{ display:none; }
}
/* 原版列宽手柄全部屏蔽；左右侧栏仍用宿主原来的分割线拖动。 */
[data-width-handle],
[data-dcu-width-handle] {
  display: none !important;
}
/* 分割线仍用宿主原生把手；只加宽命中区（覆盖视觉边框线），不做光标变化。
   鼠标移到边界上时，只让相邻区域之间那条分割线本身发亮；不整框高亮、不新增自定义滑杆。
   左侧把手保持 36px 居中（不遮左栏滚动条）；
   右侧把手只向右侧栏内侧延伸 10px（x=860..870），避开对话区滚动条（x=852..860），
   也不遮挡右侧栏 x≈875 起的标签按钮。 */
[data-side="sidebar"] {
  width: 36px !important;
  min-width: 36px !important;
  margin-left: -18px !important;
  cursor: default !important;
}
[data-side="rightbar"] {
  width: 10px !important;
  min-width: 10px !important;
  margin-left: 0 !important;
  cursor: default !important;
}
[data-side="sidebar"]::after,
[data-side="rightbar"]::after {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 2px;
  transform: translateX(-50%);
  background: transparent;
  border-radius: 1px;
  pointer-events: none;
  transition: background-color .15s ease, box-shadow .15s ease;
}
/* 右侧把手左缘即实际分割线（x=860），发光线贴左缘居中，不随把手收窄而右移 */
[data-side="rightbar"]::after {
  left: 0;
}
html:not([data-lc-split-glow="off"]) [data-side="sidebar"]:hover::after,
html:not([data-lc-split-glow="off"]) [data-side="rightbar"]:hover::after {
  background: rgba(115, 175, 255, .95);
  box-shadow: 0 0 10px rgba(80, 145, 255, .8), 0 0 20px rgba(80, 145, 255, .35);
}
/* 会话滚动容器（scrollBody）宿主是 overflow:auto，垂直滚动条占掉 5px 后
   刚好把内容挤宽 5px，于是又冒出一条横向滚动条（底部那条细横条，还能左右拖）。
   改成 overflow-x:clip：一样不出横向滚动条，但**允许内容画到容器外**（配合
   overflow-clip-margin），状态栏比消息列宽、居中后要往左伸出去一点时才不会被切掉。
   不加 phase 前缀：hero 页的根节点 phase 属性跟 active 页不同，加了会在新建任务页漏掉。 */
[data-conversation-scroll] {
  overflow-x: clip !important;
  overflow-clip-margin: 240px !important;
  /* 滑块可选取/拖动范围比宿主默认 5px 多 3px：滚动条占位 8px，
     滑块视觉宽度保持 5px（左侧 3px 透明边框），多出来的 3px 只有命中区域。 */
  --dsh-scrollbar-width: 8px;
}
[data-conversation-scroll]::-webkit-scrollbar-thumb {
  border-left: 3px solid transparent !important;
}
/* 屏蔽右侧的轮次快速跳转导轨（功能移到上方「记录」页签）。
   保留布局尺寸（只是不可见/不可点），这样宿主内部仍渲染轮次按钮，记录页可以借它做精确跳转。 */
nav[aria-label="轮次导航"],
nav[aria-label="Turn navigation"] {
  display: flex !important; /* 覆盖宿主容器查询的 display:none，保住内部按钮渲染 */
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}
/* 「记录」页签视图 */
.lc-records {
  box-sizing: border-box;
  height: 100%;
  overflow-y: auto;
  padding: 18px 16px 160px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--dsw-alias-label-primary, #e6e6e6);
  font-size: 13px;
}
.lc-records-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 14px;
  font-weight: 600;
  padding: 0 2px 4px;
}
.lc-records-sub {
  font-weight: 400;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #999);
}
.lc-records-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  text-align: left;
  border: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,.1));
  background: var(--dsw-alias-bg-layer-1, rgba(255,255,255,.04));
  color: inherit;
  border-radius: 12px;
  padding: 11px 13px;
  cursor: pointer;
  font: inherit;
}
.lc-records-item:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(255,255,255,.08));
}
.lc-records-item:disabled {
  opacity: .6;
  cursor: default;
}
.lc-records-round {
  flex: none;
  min-width: 52px;
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2, rgba(255,255,255,.08));
  color: var(--dsw-alias-label-secondary, #aaa);
  font-size: 12px;
  line-height: 20px;
  text-align: center;
  white-space: nowrap;
}
.lc-records-prompt {
  flex: 1;
  min-width: 0;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.55;
}
.lc-records-empty {
  color: var(--dsw-alias-label-secondary, #999);
  padding: 24px 2px;
}
.lc-records-err {
  color: var(--dsw-alias-state-error-primary, #f66);
  font-size: 12px;
  padding: 0 2px;
}
`

    const HERO = ':is([data-phase="hero"], [data-content-phase="hero"])'

    const isActive = () => !!document.querySelector(ACTIVE)
    /**
     * hero 页的判定不能只看 data-phase：实测过两种宿主版本，一种带
     * `data-phase="hero"`，另一种 hero 页仍是 `data-phase="active"`、只是渲染了
     * composerHero 容器。只认前者时第二种版本会整页静默退出（`sync()` 第一行 return）。
     */
    const isHero = () => !!document.querySelector(HERO) || !!document.querySelector('[class*="composerHero"]')

    /**
     * 新建任务页（hero）没有消息列，但输入框仍要落在「列本该在的位置」。
     * 列左缘 = 滚动区左缘 + 该区的左右内边距；列宽 = 内容宽 + 2*18px 内边距 + 2*1px 边框。
     *
     * 定位一律用 data 属性（[data-conversation-scroll] 等），**不要用 CSS 类名**：
     * 宿主的类名前缀是构建时哈希（Dc7zOa_ / an3WzG_ / …），升级一次就全变，
     * 曾经写死 `Dc7zOa_body` 导致这里返回 null、整个 hero 页对齐静默失效。
     */
    function heroBox() {
      const sb = document.querySelector('[data-conversation-scroll]')
      const card = document.querySelector('[data-composer-card]')
      if (!sb || !card) return null

      // 内容宽从卡片往上的第一个声明了该变量的祖先取（不假设它在哪一层）
      let contentW = 0
      for (let n = card; n && !contentW; n = n.parentElement) {
        const cs = getComputedStyle(n)
        contentW =
          parseFloat(cs.getPropertyValue('--dsh-chat-content-width')) ||
          parseFloat(cs.getPropertyValue('--dcu-chat-content-width')) || 0
      }
      if (!contentW) contentW = 640

      // 消息区的左右内边距（本版宿主是 40px）。按 padding 找而不是按类名找，
      // 但必须排除输入区自己那几层包装（它们也有 16/12/8px 的内边距，
      // 误取会让输入框比列左缘少偏 24px）。
      let pad = 0
      for (const el of sb.querySelectorAll('div')) {
        if (el.contains(card)) continue // 输入区自己的包装，跳过
        const p = parseFloat(getComputedStyle(el).paddingLeft)
        if (p >= 24 && el.getBoundingClientRect().width > 300) {
          pad = p
          break
        }
      }
      // hero 页没有消息列表，量不到就按宿主常量兜底
      if (!pad) pad = 40

      const geo = columnGeometry(sb, contentW, pad)
      return { left: geo.left, right: geo.right, width: geo.width }
    }

    /**
     * 承载消息、带 max-width 的那个限制宽度盒子。
     *
     * 用 `[class*="_column"]` 是安全的：宿主的类名是「哈希前缀 + 语义后缀」
     * （`xz4KEq_column` → `V4vHZW_column`），**只有前缀会随构建变，后缀是语义名**。
     * 千万别写全名（`Dc7zOa_body` 那种），那才是升级即碎的写法。
     */
    function findColumn() {
      const scroll = document.querySelector('[data-conversation-scroll]')
      if (!scroll) return null
      for (const el of scroll.querySelectorAll('div')) {
        const cls = el.className
        if (typeof cls !== 'string' || !cls.includes('_column')) continue
        const maxW = getComputedStyle(el).maxWidth
        if (maxW && maxW !== 'none') return el
      }
      return null
    }

    /** 列的 border box —— 屏幕上那块带背景的圆角面板 */
    function panelBox(el) {
      const r = el.getBoundingClientRect()
      return { left: r.left, right: r.right, width: r.width }
    }

    /**
     * 把一个块钉到 [box.left, box.left + box.width] 这个区间。
     * 左偏移不猜父级结构：先归零 margin-left 量出自然基准点，再补差值。
     * 强制重排不会触发绘制，所以不会闪。
     */
    function pin(el, box) {
      lcSet(el, 'width', box.width.toFixed(2) + 'px', 'important')
      lcSet(el, 'max-width', 'none', 'important')
      lcSet(el, 'align-self', 'flex-start', 'important')
      lcSet(el, 'margin-right', '0px', 'important')
      lcSet(el, 'margin-left', '0px', 'important')
      const base = el.getBoundingClientRect().left
      lcSet(el, 
        'margin-left',
        (box.left - base).toFixed(2) + 'px',
        'important',
      )
    }

    /**
     * 让 el 保持自身宽度，只把水平中心对到列中心（dock 行：状态栏 / 暂无子任务 / 配额）。
     * 不写 width，避免把状态栏拉成整列宽。
     */
    function center(el, box) {
      // 用 max-content：空间够的时候按内容自然宽度铺开，不要把状态栏那行文字压出省略号；
      // 只有真的放不下才回落到容器宽度（max-width:100%）。
      lcSet(el, 'align-self', 'flex-start', 'important')
      lcSet(el, 'justify-content', 'center', 'important')
      lcSet(el, 'margin-right', '0px', 'important')
      lcSet(el, 'margin-left', '0px', 'important')
      lcSet(el, 'width', 'max-content', 'important')
      lcSet(el, 'max-width', '100%', 'important')
      const base = el.getBoundingClientRect()
      const want = box.left + box.width / 2 - base.width / 2
      lcSet(el, 
        'margin-left',
        (want - base.left).toFixed(2) + 'px',
        'important',
      )
    }

    /**
     * 状态栏那一行（`*_dock`，「轮数 / 费用明细 / token / 本会话 ¥ / 百分比」）。
     *
     * 两个坑，都踩过：
     *
     * ① 不能用 `center()` 那套 `width: max-content`：这行的子项是 `flex: 1 1 0` +
     *    `min-width: 0` + `text-overflow: ellipsis`，max-content 把收缩基准算成 0，
     *    容器严重偏窄 —— 窗口明明很宽，每一项还是被省略号截断。
     * ② 也不能「铺满父级 + 平移到底」：这行内容的自然宽度（约 1500px）**比消息列宽得多**，
     *    按列中心算出来的 translateX 是 -400 多像素，把整行推到视口左侧外面，
     *    而 transform 会撑大滚动溢出区 → 底下冒出一条横向滚动条，视觉上也不再居中。
     *
     * 所以：**宽高一律不动**（宿主 `align-items:center` + `max-width:100%` 自己会算），
     * 只用 transform 做水平居中，并且把位移**夹在父级内容盒之内**。
     *
     * ③ 居中基准必须是**消息列（= 输入框卡片）的中心**，不是会话窗格的中心。
     *    宿主原本把列和这一行都居中在窗格里，两个中心点重合，所以看着是齐的；
     *    列靠左以后这两个点就分开了（实测列中心 659、窗格中心 952），
     *    只跟窗格走的话状态栏会明显甩到输入框右边一大截。
     *
     * ④ 这一行比列还宽（实测 839px vs 列 678px），这是宿主本来的样子 ——
     *    所以「居中」之后它必然左右各伸出列 ~80px。这没问题，前提是别被裁掉：
     *    滚动容器那条 `overflow-x: hidden` 会从列左缘外侧切掉伸出部分，
     *    所以改成 `overflow-x: clip` + 足够的 `overflow-clip-margin`（见 CSS），
     *    允许它画到滚动区外面去。
     */
    function fitCenter(el, box) {
      for (const p of ['width', 'max-width', 'align-self', 'justify-content', 'margin-left', 'margin-right', 'flex', 'min-width']) {
        lcRemove(el, p)
      }
      for (const k of el.children) {
        for (const p of ['flex', 'min-width', 'width']) lcRemove(k, p)
      }
      lcSet(el, 'transform', 'none', 'important')
      const r = el.getBoundingClientRect()
      if (r.width <= 0) return
      const dx = box.left + box.width / 2 - (r.left + r.width / 2)
      if (Math.abs(dx) < 0.5) return
      lcSet(el, 'transform', 'translateX(' + dx.toFixed(2) + 'px)', 'important')
    }

    /**
     * 钉到列矩形，但允许元素自带左右 padding（如排队确认框 .v1kfCW_dock 有 8px 内缩）。
     * pad 是要外扩的量：最终盒宽 = 列宽 + 2*pad，左缘 = 列左缘 - pad。
     */
    function pinPadded(el, box, pad) {
      lcSet(el, 'align-self', 'flex-start', 'important')
      lcSet(el, 'margin-right', '0px', 'important')
      lcSet(el, 'margin-left', '0px', 'important')
      lcSet(el, 'max-width', 'none', 'important')
      lcSet(el, 
        'width',
        (box.width + pad * 2).toFixed(2) + 'px',
        'important',
      )
      const base = el.getBoundingClientRect().left
      lcSet(el, 
        'margin-left',
        (box.left - pad - base).toFixed(2) + 'px',
        'important',
      )
    }

    /**
     * 穿过 display:contents 包装，取出真正参与布局的第一层盒子。
     *
     * 插槽渲染器会给每个插件输出套一层 `<div data-plugin="..." style="display:contents">`，
     * 而左对齐插件自己的包装层也常用 display:contents。只扫直接子节点（或只认某个
     * 类名后缀）时，像 dsh-later 的待发送 dock（.ss-dock-root）这样「隔了两层 contents」
     * 的插件 UI 就完全匹配不到 —— 表现是输入框靠左了，dock 却还在窗格中间。
     *
     * 因此这里不认插件类名、不认层数：谁的 display 是 contents 就继续往里走，
     * 谁真正参与布局（有尺寸、非绝对/固定定位）就作为对齐目标返回。以后任何
     * 往 conversation.input.dock / composer 插槽里加东西的插件都自动适用。
     */
    function layoutBoxes(root) {
      const out = []
      const walk = (el) => {
        for (const child of el.children) {
          if (child.tagName === 'STYLE' || child.tagName === 'SCRIPT') continue
          const cs = getComputedStyle(child)
          if (cs.display === 'contents') {
            walk(child)
            continue
          }
          if (cs.display === 'none' || cs.visibility === 'hidden') continue
          if (cs.position === 'absolute' || cs.position === 'fixed') continue
          const r = child.getBoundingClientRect()
          if (r.width <= 0 || r.height <= 0) continue
          out.push(child)
        }
      }
      walk(root)
      return out
    }

    /**
     * composerStack 里挂在插槽上的整块面板（任务浮层 / 排队确认框 / 「暂无子任务」小字 /
     * 各插件自带的 dock —— 定时提醒、额度条、队列等）
     * 不归 .RlGAzG_root 管，宿主用「父级整宽 + margin auto」来居中，
     * 列靠左之后它们就跟着整宽容器居中 → 偏到右边。这里逐个按列矩形归位。
     */
    function syncStack(box) {
      const stack = document.querySelector('[class*="composerStack"]')
      if (!stack) return
      const composerCard = document.querySelector('[data-composer-card]')
      const root = composerCard ? findRoot(composerCard) : null

      // 排队确认框（发消息中继那条，类名后缀 `_dock`）：自带 8px 左右 padding
      // （--dsh-composer-dock-inset），需要外扩同样的量。
      //
      // 用「后缀匹配」而不是全名：宿主的类名是「哈希前缀 + 语义后缀」，
      // 只有前缀会随版本变，`_dock` 这个后缀是稳定的。
      //
      // 三处必须排除：
      //   ① 输入卡片及其内部（含输入卡片的那层 `*_input` 也有 12px 内边距，
      //      被误当面板加宽后，卡片里的工具栏行会撑开、两头甩出边框）；
      //   ② 状态栏那行（`*_dock`，它是 composer 根的直接子节点，必须保持自身宽度居中）；
      //   ③ 任务浮层等 dock 插槽内的节点（另有专门逻辑）。
      const slot = stack.querySelector('[data-slot="conversation.input.dock"]')
      for (const el of stack.querySelectorAll('[class*="_dock"]')) {
        if (composerCard && (el.contains(composerCard) || composerCard.contains(el))) continue
        if (root && root.contains(el)) continue
        if (slot && slot.contains(el)) continue
        const r = el.getBoundingClientRect()
        if (r.width <= 0 || r.height <= 0) continue
        const pl = parseFloat(getComputedStyle(el).paddingLeft) || 8
        pinPadded(el, box, pl)
      }

      // 会话插槽（conversation.input.dock 以及其它 conversation.* 插槽）：
      // 任务浮层（整块，跟列等宽）+ 小标签（自身宽度，只居中）+ 任意插件自带的
      // 输入框周边 UI（定时发送 dock、额度条、队列条……）。
      // 必须穿过 display:contents 包装（插槽渲染器给每个插件输出套一层，插件自己
      // 也常用 contents），否则插件 dock 永远轮不到处理 —— dsh-later 的
      // .ss-dock-root 就是这样停在窗格中间、和输入框错开的。
      // 不认插件类名：任何现在或将来的插件只要挂在 conversation.* 插槽上就自动适配。
      if (slot) {
        const scopes = [slot]
        for (const s of stack.querySelectorAll('[data-slot^="conversation."]')) {
          // hero 页的插槽（conversation.hero.brand.mark / workspace / agentPreset / options）
          // 属于新建任务页的标题行与工作区行，由宿主自己的 flex 流排布，不能按输入框
          // 周边 dock 那套「小标签居中」处理。conversation.hero.brand.mark 里的鲸鱼图标
          // 曾被 center() 写上 margin-left:136.5px，直接压在标题文字上。
          if (s.getAttribute('data-slot').startsWith('conversation.hero.')) continue
          if (!scopes.includes(s)) scopes.push(s)
        }
        for (const scope of scopes) {
          for (const el of layoutBoxes(scope)) {
            if (composerCard && (el === composerCard || el.contains(composerCard) || composerCard.contains(el))) continue
            if (root && (el === root || el.contains(root) || root.contains(el))) continue
            // hero 页的工作区行本身已经钉到列矩形，行内是宿主自己的 flex 流
            // （工作区 chip、模式选择器按顺序排开）。把模式选择器当独立小标签
            // 居中会把它从 chip 旁边甩到列中央，用户报「模式位置错误」。
            if (el.closest('[class*="heroWorkspaceRow"]')) continue
            // 大标题行（鲸鱼图标 + 标题文字 + 预览徽标）同样是宿主自己的 flex 流，
            // 里面的鲸鱼图标不能当独立小标签居中，否则会压到标题上。
            if (el.closest('[class*="headline"]')) continue
            const r = el.getBoundingClientRect()
            if (r.width <= 0 || r.height <= 0) continue
            // dsh-later 待发送 dock 的宽度受 --dsh-composer-card-max-width 限制，
            // 在宽视口下初始宽度可能小于列宽的 60%，但它是整宽面板，必须按列宽拉伸；
            // 否则会被当成小标签走 center()，inline width 缩成 max-content 并居中。
            const wideDock = el.matches('.ss-dock-root, [data-ss-dock]')
            if (!wideDock && r.width < box.width * 0.6) center(el, box)
            else pinPadded(el, box, 0)
          }
        }
      }
    }

    /**
     * 审批卡 / 问答卡 / 计划卡这类「整宽容器 + 内部卡片 max-width:内容宽 + 居中」的面板
     * （.j_8BDW_root 审批、.mAtvLq_* / .P2izSq_* 问答、.KuQXFq_* 计划）。
     * 它们挂在 composerStack 里，容器是整宽，卡片靠 margin auto 居中 → 列靠左后整体偏右。
     * 不拉伸卡片，只把容器的左右 padding 改成「让内容区恰好等于列矩形」。
     */
    function alignPanel(panel, box) {
      const r = panel.getBoundingClientRect()
      if (r.width < 120) return
      // 面板的第一个子元素如果就是消息列，说明这不是面板、而是列的外壳，
      // 动它会改列宽（进而反喂给列宽逻辑，无限膨胀）。直接不处理。
      const col = findColumn()
      // 先放开卡片自身被 max-width:--dsh-chat-content-width 卡住的宽度（比列窄 38px）。
      // 卡片是 content-box 时边框会额外占宽（审批卡有 1px 边框），扣掉才是列宽。
      for (const card of panel.children) {
        if (col && (card === col || card.contains(col))) continue
        const cs = getComputedStyle(card)
        if (card.getBoundingClientRect().width < 120) continue
        const bx = (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.borderRightWidth) || 0)
        lcSet(card, 'max-width', (box.width - bx).toFixed(2) + 'px', 'important')
      }
      const left = box.left - r.left
      const right = r.right - box.right
      // 容器比列宽、左右都要收：靠 padding 收是最稳的（不动物理宽度、不触发重排抖动）。
      if (left >= 0 && right >= 0) {
        lcSet(panel, 'padding-left', left.toFixed(2) + 'px', 'important')
        lcSet(panel, 'padding-right', right.toFixed(2) + 'px', 'important')
        return
      }
      // 覆盖层里的面板（`*_overlayLayer` 全窗口绝对定位）可能一侧比列还窄，
      // padding 收不出来（CSS 不支持负 padding）。这种情况直接按列矩形钉宽度。
      pin(panel, box)
    }

    /**
     * 面板的扫描范围不能只取 composerStack：审批卡（.j_8BDW_root）是
     * composerStack 的**兄弟节点**，直接挂在 composerSeat 里，往 stack 里找永远找不到。
     * 所以从输入框卡片往上找到 composerSeat，以它为范围。
     */
    function panelScope() {
      const card = document.querySelector('[data-composer-card]')
      const seat = card ? card.closest('[class*="composerSeat"]') : null
      return seat || document.querySelector('[class*="composerStack"]')
    }

    /**
     * 面板要扫的范围不止 composerSeat。
     *
     * 审批卡的挂载点是 `renderSlotChain("conversation.composer", …, { overlay: true })`：
     * 有些版本的宿主把它渲染在**覆盖层**里（`*_overlayLayer`，全窗口绝对定位），
     * 而不是 composerSeat 内部。只扫 composerSeat 时审批卡永远轮不到处理，
     * 于是它的 `*_root` 是全窗口宽、卡片靠 `margin:auto` 居中 —— 表现为
     * 「消息列已经靠左了，审批卡还偏在右边、还比列宽」（用户 2026-10-25 报的）。
     *
     * 所以把「seats + 覆盖层 + 会话滚动体」都作为扫描范围，靠几何特征筛选，
     * 不依赖类名后缀（类名哈希随版本变）。
     */
    function panelScopes() {
      const out = []
      const add = (el) => {
        if (el && !out.includes(el)) out.push(el)
      }
      const card = document.querySelector('[data-composer-card]')
      const seat = card ? card.closest('[class*="composerSeat"]') : null
      add(seat || document.querySelector('[class*="composerStack"]'))
      for (const el of document.querySelectorAll(
        '[class*="overlayLayer"], [class*="scrollBody"], [data-conversation-region="composer"]',
      )) {
        add(el)
      }
      return out
    }

    /** 在 composerSeat / 覆盖层里找「自带卡片、且卡片受 --dsh-chat-content-width 限制」的面板 */
    function syncPanels(box) {
      const composerCard = document.querySelector('[data-composer-card]')
      if (!composerCard) return
      const col = findColumn()
      for (const stack of panelScopes()) {
        // 不按类名找（类名哈希随版本变），按几何特征找：
        // 面板宽度明显大于它唯一那张卡片的 max-width，说明卡片是靠 margin auto 居中的
        for (const el of stack.querySelectorAll('div,section')) {
          // 输入区自己的包装层（含输入卡片的那几层）不参与，否则会把卡片又挤歪
          if (el.contains(composerCard) || composerCard.contains(el)) continue
          // 消息列自己（含它内部的块）不归这里管。
          // ⚠️ 必须同时排除「消息列的祖先包装层」：它的 firstElementChild 就是列本身，
          //    一旦被当面板处理，alignPanel 会把 max-width 写到**列**上 → 列变宽 →
          //    下一帧又按新列宽写一次 → 每帧 +250px 无限膨胀（实测 640→2260 的雪崩）。
          if (col && (el === col || el.contains(col) || col.contains(el))) continue
          const card = el.firstElementChild
          if (!card) continue
          const mw = parseFloat(getComputedStyle(card).maxWidth)
          if (!mw || Number.isNaN(mw)) continue
          const r = el.getBoundingClientRect()
          if (r.width < mw + 20) continue // 面板本身就被卡住了，不需要处理
          alignPanel(el, box)
        }
      }
    }

    /**
     * 新建任务页的大标题 + 建议卡片块（.Hqq-bq_root）与工作区行（.Dc7zOa_heroWorkspaceRow）。
     * 宿主把这两块在 composerHero 里居中，列靠左后它们还停在窗口正中。
     * 做法：宽度放到列宽、改成 flex-start、再用 margin-left 把左缘挪到列左缘。
     */
    function syncHeroBlock(box) {
      const hero = document.querySelector('[class*="composerHero"]')
      if (!hero) return
      const card = document.querySelector('[data-composer-card]')
      const full = box.width.toFixed(2) + 'px'
      // 清理旧版插件给 hero 内部 flex 容器写过的 flex-start（它会把大标题从宿主的
      // 列内居中位置压到列左缘）。全新加载时这些属性不存在，这里只做热更新兜底。
      for (const el of hero.querySelectorAll('[style]')) {
        if (card && (el === card || el.contains(card) || card.contains(el))) continue
        for (const prop of ['justify-content', 'align-items']) {
          if (el.style.getPropertyPriority(prop) === 'important' && el.style.getPropertyValue(prop) === 'flex-start') {
            lcRemove(el, prop)
          }
        }
      }
      // 清理旧版 syncStack 给工作区行里的模式选择器写过的居中覆盖。
      const wsRow = hero.querySelector('[class*="heroWorkspaceRow"]')
      if (wsRow) {
        for (const el of wsRow.querySelectorAll('[style]')) {
          // 只认旧版 center() 留下的签名（width:max-content + !important），不碰其它插件。
          if (el.style.getPropertyValue('width') !== 'max-content' || el.style.getPropertyPriority('width') !== 'important') continue
          for (const prop of ['align-self', 'justify-content', 'margin-right', 'margin-left', 'width', 'max-width']) {
            if (el.style.getPropertyPriority(prop) === 'important') lcRemove(el, prop)
          }
        }
      }
      // 清理旧版 syncStack 把 hero 标题行里的鲸鱼图标（conversation.hero.brand.mark）
      // 当成独立小标签居中留下的内联样式：width:max-content + margin-left 会把鲸鱼
      // 推到标题文字上。全新加载时这些属性不存在，这里只做热更新兜底。
      for (const el of hero.querySelectorAll('[class*="headline"] svg, [data-slot="conversation.hero.brand.mark"] svg')) {
        if (el.style.getPropertyValue('width') !== 'max-content' || el.style.getPropertyPriority('width') !== 'important') continue
        for (const prop of ['align-self', 'justify-content', 'margin-right', 'margin-left', 'width', 'max-width']) {
          if (el.style.getPropertyPriority(prop) === 'important') lcRemove(el, prop)
        }
      }
      for (const block of hero.children) {
        const r = block.getBoundingClientRect()
        if (r.width < 200 || r.height < 24) continue
        lcSet(block, 'align-self', 'flex-start', 'important')
        lcSet(block, 'max-width', full, 'important')
        lcSet(block, 'width', full, 'important')
        lcSet(block, 'padding-left', '0px', 'important')
        lcSet(block, 'padding-right', '0px', 'important')
        // 先把 margin 归零再量，否则每帧都在「当前已偏移的位置」上再叠一次，来回摆
        lcSet(block, 'margin-left', '0px', 'important')
        const base = block.getBoundingClientRect().left
        lcSet(block, 'margin-left', (box.left - base).toFixed(2) + 'px', 'important')
      }

      // 大标题保持宿主自己的居中：列矩形（外层块）已经钉到列上，内部居中
      // 就是「在对话框内居中」。旧版把内部 flex 改成 flex-start，标题被推到
      // 列左缘、在 640 宽的列里只占左半边，用户报「抬头标题位置错误」。
    }

    /**
     * 右侧轮次滑块栏。
     *
     * 宿主本来把它贴在会话窗格右缘（`right:12px`），这是对的，**不要动它**。
     * 早先这里有一段「把滑块挪到列右缘」的 hack，写死了 `.xpvNua_frame`：
     * 宿主升级后类名变 `SNx2jG_frame`，hack 变成空转；而它当年生效时反而把
     * 滑块从右缘拖到了列边上，用户报「滑块栏会到左侧」。
     * 但宿主是靠「`position:absolute; right:12px` + 相对最近的定位祖先」实现的，
     * 一旦它的定位祖先把宽度收窄（切会话、折叠侧栏、hero→active 重建、窗口变化），
     * 滑块就会跟着那个窄盒子跑到左边去 —— 用户报的「有时候会跑到左边」。
     *
     * 真正的成因（2026-10-25 定位）：宿主那一层 `_slot` 是
     *   `position:absolute; top:0; left:0; right:0; height:0; container-type:inline-size`
     * 加一条 `position:sticky` 覆盖。`left/right:0` 对 sticky 元素只是**偏移**、
     * 不产生尺寸，所以它的宽度完全来自父级布局。父级一旦把它们放进
     * `display:flex; flex-direction:column` 且 `align-items` 不是 stretch（例如切会话、
     * hero→active 重建、折叠侧栏、窗口尺寸变化后的重排），slot 就按内容收缩成 0 宽；
     * 而 `_frame` 是 `right:12px` 的绝对定位 —— 相对 0 宽的 slot 算出来就跑到了窗格左侧。
     *
     * 所以这里做两件事，缺一不可：
     *   ① 把 slot 钉成会话窗格满宽（stretch + 明确 width），从根上消除「收缩成 0」；
     *   ② 滑块自身再用 left 显式钉到「窗格右缘内侧 12px」，双保险（宿主改版/我们算错
     *      宽度时也只是偏移 12px，不会飞到左边）。
     * 竖直方向完全交给宿主（`top:calc(--turn-rail-band/2)` + `translateY(-50%)`）。
     */
    function findRail() {
      // aria-label 是语义属性（`chat.turnNavigation.label`），不会随构建哈希变化
      for (const nav of document.querySelectorAll('nav[aria-label]')) {
        if (nav.querySelector('[class*="_mark"]')) return nav
      }
      // 兜底：靠「有 mark 按钮 + 绝对定位」找
      for (const nav of document.querySelectorAll('nav')) {
        if (nav.querySelector('button[data-index]')) return nav
      }
      return null
    }

    /** 会话窗格（同时包含消息滚动区与滑块栏的那一层） */
    function conversationFrame(rail) {
      const scroll = document.querySelector('[data-conversation-scroll]')
      if (!scroll) return null
      for (let n = rail.parentElement, i = 0; n && i < 8; i++, n = n.parentElement) {
        if (n.contains(scroll) && n.contains(rail)) return n
      }
      return null
    }

    let railPinnedEl = null

    function syncRail() {
      const rail = findRail()
      if (!rail) return

      const frame = conversationFrame(rail)
      if (!frame) return

      if (railPinnedEl && railPinnedEl !== rail) railPinnedEl = null

      const f = frame.getBoundingClientRect()
      
      // 已经进入 fixed 兜底：每帧（含窗口缩放）都按当前窗格右缘重算，保持贴右。
      if (railPinnedEl === rail) {
        const rb = rail.getBoundingClientRect()
        const h = rb.height || 0
        const fs = getComputedStyle(frame)
        const vh =
          parseFloat(fs.getPropertyValue('--dsh-conversation-viewport-height')) || innerHeight
        const ch = parseFloat(fs.getPropertyValue('--dsh-composer-height')) || 152
        const band = vh - ch
        lcSet(rail, 'position', 'fixed', 'important')
        lcSet(rail, 'transform', 'none', 'important')
        lcSet(rail, 'right', 'auto', 'important')
        lcSet(rail, 'left', Math.round(f.right - 12 - rb.width) + 'px', 'important')
        lcSet(rail, 'top', Math.round(f.top + band / 2 - h / 2) + 'px', 'important')
        return
      }

      const w = rail.getBoundingClientRect().width || 28

      // 1) 把定位祖先（宿主的 `_slot`）钉回会话窗格满宽。
      //    它自己写的是 `left:0;right:0` + `position:sticky`，而 sticky 元素上的
      //    left/right 只是偏移、不产生尺寸，宽度完全来自父级布局（父级是 flex 列且
      //    align-items 非 stretch 时就按内容收缩 —— slot 里全是绝对定位子节点，于是收缩成 0）。
      //    slot 一旦变窄，`right:12px` 的滑块就贴到它左缘 = 用户看到的「跑到左边」。
      //    所以这里无条件把它撑成窗格满宽（height:0 / pointer-events:none 的宿主语义不动）。
      const anchor = rail.offsetParent
      const clampedToBody = !anchor || anchor === document.body || anchor === frame
      if (!clampedToBody) {
        const ar = anchor.getBoundingClientRect()
        if (ar.right < f.right - 1 || Math.abs(ar.width - f.width) > 1) {
          lcSet(anchor, 'align-self', 'stretch', 'important')
          lcSet(anchor, 'flex-shrink', '0', 'important')
          lcSet(anchor, 'box-sizing', 'border-box', 'important')
          lcSet(anchor, 'left', '0px', 'important')
          lcSet(anchor, 'right', 'auto', 'important')
          lcSet(anchor, 'width', f.width.toFixed(2) + 'px', 'important')
        }
      }

      // 2) 再用 left 把滑块显式钉到「窗格右缘内侧 12px」——宿主默认的视觉位置。
      //    竖直方向完全交给宿主（`top:calc(--turn-rail-band/2)` + `translateY(-50%)`）。
      const baseLeft = clampedToBody ? 0 : anchor.getBoundingClientRect().left
      const left = Math.round(f.right - 12 - w - baseLeft) + 'px'
      if (
        pos.getPropertyValue('left') !== left ||
        pos.getPropertyValue('right') !== 'auto' ||
        pos.getPropertyValue('position') === 'static'
      ) {
        lcSet(rail, 'position', 'absolute', 'important')
        lcSet(rail, 'right', 'auto', 'important')
        lcSet(rail, 'left', left, 'important')
      }

      // 3) 自愈兜底：万一祖先还是被别的规则压窄（宿主改版、容器查询、某层临时隐藏
      //    后重排），滑块会再次落到窗格左边。量一次实到位置，偏左超过 60px 就改用
      //    `position:fixed` 直接按视口坐标钉死 —— fixed 不理会任何祖先盒子的尺寸，
      //    是从根上不可能再「跟着窄盒子跑」的写法。竖直位置沿用实到值，视觉不跳。
      const rr = rail.getBoundingClientRect()
      if (rr.width > 0 && rr.right < f.right - 60) {
        railPinnedEl = rail
        const fs = getComputedStyle(frame)
        const vh =
          parseFloat(fs.getPropertyValue('--dsh-conversation-viewport-height')) || innerHeight
        const ch = parseFloat(fs.getPropertyValue('--dsh-composer-height')) || 152
        const band = vh - ch
        const h = rr.height || 0
        lcSet(rail, 'transform', 'none', 'important')
        lcSet(rail, 'position', 'fixed', 'important')
        lcSet(rail, 'right', 'auto', 'important')
        lcSet(rail, 'left', Math.round(f.right - 12 - rr.width) + 'px', 'important')
        lcSet(rail, 'top', Math.round(f.top + band / 2 - h / 2) + 'px', 'important')
      }
    }

    /** 输入条外壳：card < 若干包装 < .RlGAzG_root */
    function findRoot(card) {
      for (let n = card.parentElement, i = 0; n && i < 6; i++, n = n.parentElement) {
        const cls = typeof n.className === 'string' ? n.className : ''
        if (cls.includes('_root')) return n
      }
      return null
    }

    /** 临时诊断：轮次滑块栏当前落在哪（DEBUG 时写进标题） */
    function railDiag() {
      const marks = document.querySelector('[class*="_marks"]')
      if (!marks) return 'rail=none'
      const nav = marks.parentElement && marks.parentElement.parentElement
      if (!nav) return 'rail=nomark'
      const rb = nav.getBoundingClientRect()
      const cs = getComputedStyle(nav)
      const op = nav.offsetParent
      const or = op ? op.getBoundingClientRect() : null
      const opc = op ? (typeof op.className === 'string' ? op.className.split(' ')[0] : op.tagName) : 'null'
      return [
        'rail=' + Math.round(rb.left) + '-' + Math.round(rb.right),
        'oL=' + nav.offsetLeft + '/oW=' + nav.offsetWidth,
        'op=' + opc + '@' + (or ? Math.round(or.left) + '-' + Math.round(or.right) : 'na'),
        'L=' + cs.left + '/R=' + cs.right,
        'pos=' + cs.position,
        'dir=' + cs.direction,
        'vw=' + innerWidth,
      ].join(' ')
    }

    let baseTitle = null
    let lastMark = ''

    /** 自检：把偏差写进标题（DEBUG 关掉后什么都不做） */
    function mark(card, box) {
      if (!DEBUG) return
      const r = card.getBoundingClientRect()
      const dLeft = r.left - box.left
      const dRight = r.right - box.right
      const text =
        '· LC ' +
        dLeft.toFixed(1) +
        '/' +
        dRight.toFixed(1) +
        '/' +
        Math.round(box.width) +
        ' ' +
        railDiag()
      if (text === lastMark) return
      lastMark = text
      if (baseTitle === null) baseTitle = document.title
      const base = document.title === baseTitle ? baseTitle : document.title.replace(/\s*· LC .*$/, '')
      baseTitle = base
      document.title = base + ' ' + text
    }

    /**
     * 把消息列本体左移到窗口中线镜像位（见 mirrorLeft）。
     *
     * 与 `pin()` 同一套「先归零量自然位、再补差值」的写法：列的 margin-left 先按 CSS
     * 规则归零（`margin-left:0; margin-right:auto`）量出自然左缘，再写位移。写成内联
     * `!important` 才能压过样式表里那条 `margin-left: 0 !important`；宽度、padding 一概
     * 不碰，所以不会反喂给宿主算列宽的逻辑（那个 bug 曾让列从 640 膨胀到 2260）。
     */
    function alignColumn(col) {
      const cur = parseFloat(col.style.getPropertyValue('margin-left')) || 0
      const r = col.getBoundingClientRect()
      if (r.width < 120) return null
      // 自然左缘 = 当前左缘 - 我们已写入的位移。这样不用「归零再量」，
      // 省掉一次强制重排（列在 500ms 兜底轮询里每轮都会走到这里）。
      const natural = r.left - cur
      const pane = document.querySelector('[data-conversation-scroll]')
      if (!pane) return panelBox(col)
      const paneLeft = pane.getBoundingClientRect().left
      const pad = Math.max(0, natural - paneLeft)
      const contentW = readContentWidth(col, 640)
      const geo = columnGeometry(pane, contentW, pad)
      // 宽度写显式 px：右侧栏打开把中间列压窄时，宿主会把列宽算得远小于内容宽
      // 并在列右侧留出一大块空白；我们让列填满到镜像小间距，右侧栏拖动时列保持撑满。
      const curW = parseFloat(col.style.getPropertyValue('width')) || 0
      if (Math.abs(curW - geo.width) >= 0.5) {
        // 同步写 max-width 为具体像素值（不能写 none —— findColumn() 靠 maxWidth != none 认列；
        // 也不能留宿主的 640px 上限 —— 右侧栏拖窄时列要能长到 788px 填满中间空白）。
        lcSet(col, 'width', geo.width.toFixed(2) + 'px', 'important')
        lcSet(col, 'max-width', geo.width.toFixed(2) + 'px', 'important')
      }
      const shift = geo.left - natural
      if (Math.abs(shift - cur) >= 0.5) {
        lcSet(col, 'margin-left', shift.toFixed(2) + 'px', 'important')
      }
      return { left: geo.left, right: geo.right, width: geo.width }
    }

    /** 清理不在本次目标集合里的顶栏内联覆盖（切回 hero / 切换会话时恢复宿主样式）。 */
    function clearHeaders(keep) {
      for (const h of document.querySelectorAll('header[data-lc-header]')) {
        if (keep && keep.includes(h)) continue
        for (const p of ['width', 'max-width', 'margin-left', 'margin-right', 'align-self']) {
          lcRemove(h, p)
        }
        delete h.dataset.lcHeader
      }
    }

    /**
     * 会话顶栏（codex-ui 云母/平铺模式下的 header）钉到列矩形，与消息列/输入框左右缘一致。
     * 只跳过空白顶栏（headerBlank）；其余顶栏统一按 box 对齐，避免右侧栏打开、
     * 中央轨道被压到接近列宽时 header 撑满整个中央轨道而比列宽出一圈。
     */
    function syncHeader(box) {
      const headers = []
      for (const root of document.querySelectorAll('[data-phase="active"], [data-content-phase="active"]')) {
        for (const slot of root.querySelectorAll('[data-slot="conversation.header"]')) {
          if (slot.parentElement !== root) continue
          const h = [...slot.children].find((c) => c.tagName === 'HEADER')
          if (!h || headers.includes(h)) continue
          if (/headerBlank/.test(typeof h.className === 'string' ? h.className : '')) continue
          headers.push(h)
        }
      }
      clearHeaders(headers)
      for (const h of headers) {
        if (h.getBoundingClientRect().width <= 0) continue
        lcSet(h, 'width', box.width.toFixed(2) + 'px', 'important')
        lcSet(h, 'max-width', box.width.toFixed(2) + 'px', 'important')
        lcSet(h, 'align-self', 'flex-start', 'important')
        lcSet(h, 'margin-right', '0px', 'important')
        lcSet(h, 'margin-left', '0px', 'important')
        const base = h.getBoundingClientRect().left
        lcSet(h, 'margin-left', (box.left - base).toFixed(2) + 'px', 'important')
        h.dataset.lcHeader = '1'
      }
    }

    /** 清理已经不在 active 会话里的“回到底部”插槽覆盖。 */
    function clearToBottom() {
      for (const s of document.querySelectorAll('[data-lc-to-bottom]')) {
        lcRemove(s, 'padding-right')
        delete s.dataset.lcToBottom
      }
    }

    /**
     * “回到底部”按钮（`*_toBottomSlot`，flex-end + padding-right 按宿主居中列算）。
     * 列左移后按钮仍留在宿主居中列的右缘（实测列右缘 959.5、按钮 1062–1096），
     * 改为让按钮右缘跟列右缘对齐（宿主原本就是列右缘，只是公式按居中列算的）。
     */
    function syncToBottom(box) {
      const slots = [...document.querySelectorAll('[class*="_toBottomSlot"]')]
      const keep = []
      for (const slot of slots) {
        const r = slot.getBoundingClientRect()
        if (r.width <= 0) continue
        keep.push(slot)
        lcSet(slot, 'padding-right', Math.max(0, r.right - box.right).toFixed(2) + 'px', 'important')
        slot.dataset.lcToBottom = '1'
      }
      for (const s of document.querySelectorAll('[data-lc-to-bottom]')) {
        if (keep.includes(s)) continue
        lcRemove(s, 'padding-right')
        delete s.dataset.lcToBottom
      }
    }

    /** 把输入框卡片、dock 行、提示条钉到列的矩形上 */
    function sync() {
      syncRecordsTab()
      const card = document.querySelector('[data-composer-card]')
      if (!card) return

      // 新建任务页：没有消息列，按「列本该在的位置」算一个矩形，输入框照样靠左
      if (!isActive()) {
        clearHeaders()
        clearToBottom()
        if (!isHero()) {
          return
        }
        const hb = heroBox()
        if (!hb || hb.width < 120) return
        pin(card, hb)
        const heroRoot = findRoot(card)
        if (heroRoot) {
          for (const child of heroRoot.children) {
            const cls = typeof child.className === 'string' ? child.className : ''
            if (cls.includes('_notice')) pin(child, hb)
            else if (cls.includes('_dock')) fitCenter(child, hb)
          }
        }
        syncStack(hb)
        syncPanels(hb)
        syncHeroBlock(hb)
        mark(card, hb)
        return
      }

      const col = findColumn()
      if (!col) return

      const box = alignColumn(col)
      if (!box || box.width < 120) return

      pin(card, box)

      const root = findRoot(card)
      if (root) {
        for (const child of root.children) {
          const cls = typeof child.className === 'string' ? child.className : ''
          if (cls.includes('_notice')) pin(child, box)
          // 状态栏 / 配额这类 dock 行：宽高不动，只在父级内容盒内做水平居中（见 fitCenter）
          else if (cls.includes('_dock')) fitCenter(child, box)
        }
      }

      syncHeader(box)
      syncToBottom(box)
      syncStack(box)
      syncPanels(box)
      // 轮次导轨已屏蔽（功能迁入「记录」页签），不再同步它的位置。
      mark(card, box)
    }

    let queued = false
    let disposed = false
    function run() {
      if (!queued || disposed) return
      queued = false
      try {
        sync()
      } catch {}
    }
    /**
     * rAF 在窗口最小化/后台标签页时会被挂起，光靠它会出现「列已经变了、卡片还停在旧位置」。
     * 所以同时挂一个定时兜底，谁先到算谁的。
     */
    function schedule() {
      if (queued || disposed) return
      queued = true
      requestAnimationFrame(run)
      setTimeout(run, 60)
    }

    // 只记录本模块自己改过的行内样式属性；不再全局改写 CSSStyleDeclaration，
    // 避免模块重载/卸载时把宿主后来写入的属性（例如模型选择器的锚点变量）一起恢复掉。
    const tracked = new Map()
    const snapshotOf = (el, prop) => el.style.getPropertyValue(prop) + '|' + el.style.getPropertyPriority(prop)
    const remember = (el, prop) => {
      if (!el || !el.style) return null
      let map = tracked.get(el)
      if (!map) { map = new Map(); tracked.set(el, map) }
      let entry = map.get(prop)
      if (!entry) {
        entry = { value: el.style.getPropertyValue(prop), priority: el.style.getPropertyPriority(prop), last: null }
        map.set(prop, entry)
      }
      return entry
    }
    const lcSet = (el, prop, value, priority) => {
      const entry = remember(el, prop)
      if (!entry) return
      el.style.setProperty(prop, value, priority)
      entry.last = snapshotOf(el, prop)
    }
    const lcRemove = (el, prop) => {
      const entry = remember(el, prop)
      if (!entry) return
      el.style.removeProperty(prop)
      entry.last = snapshotOf(el, prop)
    }
    const restoreTracked = () => {
      for (const [el, map] of tracked) {
        for (const [prop, entry] of map) {
          if (entry.last === null) continue
          if (snapshotOf(el, prop) !== entry.last) continue
          if (entry.value === '') el.style.removeProperty(prop)
          else el.style.setProperty(prop, entry.value, entry.priority)
        }
      }
      tracked.clear()
    }

    function mount(ctx) {
      disposed = false
      const style = document.createElement('style')
      style.dataset.plugin = 'dsh-left-chat'
      style.textContent = css
      document.head.appendChild(style)

      const ro = new ResizeObserver(schedule)
      const seen = new WeakSet()

      function observeAll() {
        const col = findColumn()
        const card = document.querySelector('[data-composer-card]')
        const root = card ? findRoot(card) : null
        for (const el of [col, card, root]) {
          if (el && !seen.has(el)) {
            seen.add(el)
            ro.observe(el)
          }
        }
        schedule()
      }

      // 切会话、hero -> active、折叠面板都会重建子树，靠这个兜住
      const mo = new MutationObserver(observeAll)
      mo.observe(document.body, { childList: true, subtree: true })

      window.addEventListener('resize', schedule, { passive: true })

      const onDocClick = () => { setTimeout(syncRecordsTab, 0) }
      document.addEventListener('click', onDocClick, true)
      // 兜底轮询：宿主改宽度变量时不一定有事件可捕捉；只在宽度变量真的变了才同步，
      // 静止时不做 querySelectorAll / getBoundingClientRect，完全不产生布局开销。
      const widthSig = () => {
        const root = document.querySelector('[data-phase]') || document.querySelector('[data-content-phase]')
        const content = document.querySelector('[data-conversation-content]')
        return [
          root ? root.style.getPropertyValue('--dsh-chat-user-width') : '',
          root ? root.style.getPropertyValue('--dcu-hero-chat-width') : '',
          root ? root.style.getPropertyValue('--dcu-chat-content-width') : '',
          content ? content.style.getPropertyValue('--dsh-chat-user-width') : '',
          content ? content.style.getPropertyValue('--dsh-chat-content-width') : '',
          (() => {
            const rb = document.querySelector('[data-sidebar-right-panel]')
            return rb ? (rb.getAttribute('data-sidebar-right-open') || '') + '|' + (rb.getAttribute('data-sidebar-right-panel') || '') : ''
          })(),
        ].join('|')
      }
      let lastWidth = widthSig()
      const timer = setInterval(() => {
        const w = widthSig()
        if (w !== lastWidth) {
          lastWidth = w
          schedule()
        }
      }, 500)
      observeAll()
      const bootTimers = [300, 900, 2000].map((d) => setTimeout(schedule, d))

      return () => {
        disposed = true
        for (const t of bootTimers) clearTimeout(t)
        mo.disconnect()
        ro.disconnect()
        clearInterval(timer)
        window.removeEventListener('resize', schedule)
        document.removeEventListener('click', onDocClick, true)
        // 先恢复被本模块改过的行内样式，再撤掉其它 DOM 标记。
        restoreTracked()
        for (const el of document.querySelectorAll('[data-lc-header], [data-lc-to-bottom], [data-lc-frame]')) {
          delete el.dataset.lcHeader
          delete el.dataset.lcToBottom
          delete el.dataset.lcFrame
        }
        for (const el of document.querySelectorAll('[data-lc-records-tab]')) el.remove()
        for (const el of document.querySelectorAll('[data-conversation-tabs]')) {
          delete el.dataset.lcTabBase
          delete el.dataset.lcTabActive
        }
        style.remove()
        if (lastMark) document.title = baseTitle ?? document.title
      }
    }

    /** 把「记录」页签插到宿主页签行「编队」后面并同步激活态（宿主只渲染前 4 个页签）。 */
    function syncRecordsTab() {
      if (disposed) return
      const recordsLabel = t('records.tab')
      const recordsLabels = [recordsLabel, '记录', 'Records']
      const tabsEl = document.querySelector('[data-conversation-tabs]')
      if (!tabsEl) return
      const hostTabs = [...tabsEl.querySelectorAll('button[role="tab"]')].filter(b => !b.hasAttribute('data-lc-records-tab'))
      if (hostTabs.length === 0) return
      // 宿主自己把「记录」视图渲染成真实页签时（会话区够宽、可见页签数 >= 5），
      // 不再注入额外按钮，避免出现两个「记录」页签。
      const hostRecordsTab = hostTabs.find(b => recordsLabels.includes((b.textContent || '').trim()))
      if (hostRecordsTab) {
        const injected = tabsEl.querySelector('button[data-lc-records-tab]')
        if (injected) injected.remove()
        return
      }
      const activeHost = hostTabs.find(b => b.getAttribute('aria-selected') === 'true')
      const inactiveHost = hostTabs.find(b => b.getAttribute('aria-selected') !== 'true') || hostTabs[0]
      const baseClass = inactiveHost.className
      if (!tabsEl.dataset.lcTabBase) tabsEl.dataset.lcTabBase = baseClass
      if (activeHost && !tabsEl.dataset.lcTabActive) tabsEl.dataset.lcTabActive = activeHost.className
      let activeClass = tabsEl.dataset.lcTabActive
      if (!activeClass) {
        const token = (baseClass.split(/\s+/).find(t => t.includes('_tab')) || '')
        const prefix = token.split('_')[0]
        activeClass = prefix ? baseClass + ' ' + prefix + '_tabActive' : baseClass
        tabsEl.dataset.lcTabActive = activeClass
      }
      const labelSample = activeHost?.querySelector('span') || inactiveHost.querySelector('span')
      const labelClass = labelSample ? labelSample.className : ''
      const isActive = !!document.querySelector('.lc-records') || !activeHost
      let btn = tabsEl.querySelector('button[data-lc-records-tab]')
      if (!btn) {
        btn = document.createElement('button')
        btn.type = 'button'
        btn.setAttribute('role', 'tab')
        btn.setAttribute('data-lc-records-tab', '1')
        const span = document.createElement('span')
        if (labelClass) span.className = labelClass
        span.textContent = recordsLabel
        btn.appendChild(span)
        btn.addEventListener('click', (e) => {
          e.preventDefault()
          e.stopPropagation()
          selectRecordsView()
        })
      }
      if (labelClass && btn.firstElementChild && btn.firstElementChild.className !== labelClass) {
        btn.firstElementChild.className = labelClass
      }
      if (btn.firstElementChild && btn.firstElementChild.textContent !== recordsLabel) {
        btn.firstElementChild.textContent = recordsLabel
      }
      btn.className = isActive ? activeClass : baseClass
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false')
      const last = hostTabs[hostTabs.length - 1]
      if (last && last.nextSibling !== btn) last.insertAdjacentElement('afterend', btn)
    }

    /** 点击注入的「记录」页签：打开宿主「更多会话视图」菜单并点其中的「记录」项。 */
    function selectRecordsView() {
      if (disposed) return
      const menuBtn = document.querySelector('button.wSkVaW_viewsMore, button[aria-label="更多会话视图"], button[aria-label="More conversation views"]')
      if (!menuBtn) return
      menuBtn.click()
      const start = performance.now()
      const recordsLabels = [t('records.tab'), '记录', 'Records']
      const tick = () => {
        if (disposed) return
        const menus = [...document.querySelectorAll('[role="menu"]')]
        for (const menu of menus) {
          const item = [...menu.querySelectorAll('button, [role="menuitem"], [role="menuitemradio"]')]
            .find(e => !e.hasAttribute('data-lc-records-tab') && recordsLabels.includes((e.textContent || '').trim()))
          if (item) { item.click(); setTimeout(syncRecordsTab, 30); return }
        }
        if (performance.now() - start < 1500) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }

    /** 「记录」页签：按轮次列出每轮提示词，点击快速跳转到对应轮次。 */
    function createRecordsView(ctx) {
      const h = React.createElement
      function useFace(face) {
        const subscribe = React.useCallback((cb) => {
          if (!face) return () => {}
          try { return face.subscribe(cb) } catch { return () => {} }
        }, [face])
        const getSnapshot = React.useCallback(() => {
          if (!face) return undefined
          try { return face.getSnapshot() } catch { return undefined }
        }, [face])
        return React.useSyncExternalStore(subscribe, getSnapshot)
      }
      return function RecordsView(props) {
        const sessionId = props && props.sessionId
        const session = React.useMemo(() => {
          if (!sessionId) return undefined
          try { return ctx.sessions.binding(sessionId)?.session } catch { return undefined }
        }, [sessionId])
        const outlineFace = React.useMemo(() => {
          try { return session && session.projections ? session.projections.faceOf('turnOutline') : null } catch { return null }
        }, [session])
        const outline = useFace(outlineFace)
        const chatFace = React.useMemo(() => {
          if (!sessionId) return null
          try { return ctx.uiConversation.binding(sessionId).target('chat') } catch { return null }
        }, [sessionId])
        const chatSnap = useFace(chatFace)
        const turns = Array.isArray(outline) ? outline : []
        const oldestSeq = turns.length ? turns[0].seq : null
        const [loadingFull, setLoadingFull] = React.useState(false)
        const [busyTurn, setBusyTurn] = React.useState(null)
        const [error, setError] = React.useState(null)
        // 打开记录页时后台把历史加载完整，拿到每轮完整提示词（未加载完先显示 turnOutline 的预览）
        React.useEffect(() => {
          if (!session || oldestSeq == null) return
          let alive = true
          let hasMore = false
          try { hasMore = !!session.getSnapshot().hasMore } catch {}
          if (!hasMore) return
          setLoadingFull(true)
          let promise
          try { promise = session.loadThrough(oldestSeq) } catch { promise = Promise.resolve() }
          Promise.resolve(promise).catch(() => {}).finally(() => { if (alive) setLoadingFull(false) })
          return () => { alive = false }
        }, [session, oldestSeq])
        const prompts = React.useMemo(() => {
          const map = new Map()
          if (!chatSnap || !chatSnap.nodes || !chatSnap.locations) return map
          for (const t of turns) {
            let keys = []
            try { keys = chatSnap.locations.getTurn(t.turn) || [] } catch {}
            for (const key of keys) {
              let node
              try { node = chatSnap.nodes.get(key) } catch {}
              if (!node || node.kind !== 'user' || !node.data) continue
              const content = node.data.content
              if (!Array.isArray(content)) continue
              const text = content
                .filter(b => b && b.type === 'text' && typeof b.text === 'string')
                .map(b => b.text)
                .join('\n')
                .trim()
              if (text) { map.set(t.turn, text); break }
            }
          }
          return map
        }, [chatSnap, turns])
        const jump = React.useCallback(async (entry) => {
          if (busyTurn !== null) return
          setBusyTurn(entry.turn)
          setError(null)
          try {
            // 切回「对话」页签
            const tabButtons = [...document.querySelectorAll('[data-conversation-tabs] button[role="tab"]')]
            const chatTab = tabButtons.find(b => {
              if (b.hasAttribute('data-lc-records-tab')) return false
              const label = (b.textContent || '').trim()
              return label === '对话' || label === 'Chat'
            }) || tabButtons.find(b => !b.hasAttribute('data-lc-records-tab')) || tabButtons[0]
            if (chatTab) chatTab.click()
            // 借宿主隐藏的轮次导轨按钮跳转：它自带未加载历史的分页加载 + 滚动落点校正。
            const idx = turns.findIndex(t => t.turn === entry.turn)
            const start = performance.now()
            let mark = null
            while (performance.now() - start < 4500) {
              const nav = document.querySelector('nav[aria-label="轮次导航"], nav[aria-label="Turn navigation"]')
              if (nav && idx >= 0) {
                mark = nav.querySelector('button[data-index="' + idx + '"]')
                if (!mark) {
                  const scroller = nav.querySelector('[class*="_scroller"]') || nav.firstElementChild
                  if (scroller) {
                    const targetTop = Math.max(0, idx * 10 - 25)
                    if (Math.abs(scroller.scrollTop - targetTop) > 1 || idx * 10 > scroller.clientHeight) {
                      scroller.scrollTop = targetTop
                      scroller.dispatchEvent(new Event('scroll', { bubbles: true }))
                    }
                  }
                } else break
              }
              await new Promise(r => setTimeout(r, 60))
            }
            if (mark) {
              mark.click()
              return
            }
            // 兜底：导轨按钮不可用时自己 loadThrough 后滚动到该轮 DOM
            if (session && typeof entry.seq === 'number') { try { await session.loadThrough(entry.seq) } catch {} }
            await new Promise(r => setTimeout(r, 250))
            const anchor = [...document.querySelectorAll('[data-chat-turn="' + entry.turn + '"]')]
              .find(el => el.getAttribute('data-chat-flow-kind') === 'user')
              || document.querySelector('[data-chat-turn="' + entry.turn + '"]')
            if (anchor) anchor.scrollIntoView({ behavior: 'auto', block: 'start' })
            else setError({ key: 'records.errorNotLocated', params: { turn: entry.turn } })
          } catch (e) {
            setError({ key: 'records.errorJump', params: { detail: e && e.message ? e.message : String(e) } })
          } finally {
            setBusyTurn(null)
          }
        }, [busyTurn, session, sessionId, turns])
        return h('div', { className: 'lc-records', 'data-lc-records': '' },
          h('div', { className: 'lc-records-head' },
            h('span', null, t('records.count', { count: turns.length })),
            loadingFull ? h('span', { className: 'lc-records-sub' }, t('records.loading')) : null,
          ),
          error ? h('div', { className: 'lc-records-err' }, t(error.key, error.params)) : null,
          turns.length === 0
            ? h('div', { className: 'lc-records-empty' }, t('records.empty'))
            : turns.map(turn => {
              const prompt = prompts.get(turn.turn) || turn.prompt || t('records.noPrompt')
              return h('button', {
                key: turn.turn,
                type: 'button',
                className: 'lc-records-item',
                disabled: busyTurn !== null,
                title: t('records.jumpTo', { turn: turn.turn }),
                onClick: () => { void jump(turn) },
              },
                h('span', { className: 'lc-records-round' }, t('records.turn', { turn: turn.turn })),
                h('span', { className: 'lc-records-prompt' }, prompt),
              )
            }),
        )
      }
    }

    return {
      inject: ['slots', 'sessions', 'uiConversation', 'locale'],
      apply(ctx) {
        ctx.effect(() => {
          const root = document.documentElement
          const syncGlow = () => {
            const enabled = !store || typeof store.isEnabled !== 'function' || store.isEnabled('left-split-glow')
            if (enabled) root.removeAttribute('data-lc-split-glow')
            else root.setAttribute('data-lc-split-glow', 'off')
          }
          syncGlow()
          const unsub = store && typeof store.subscribe === 'function' ? store.subscribe(syncGlow) : null
          return () => {
            if (unsub) unsub()
            root.removeAttribute('data-lc-split-glow')
          }
        }, 'left-align: split glow option')
        ctx.effect(() => mount(ctx))
        ctx.effect(() => {
          if (!ctx.locale || typeof ctx.locale.subscribe !== 'function') return
          return ctx.locale.subscribe(() => { schedule() })
        }, 'left-align: locale sync')
        try {
          if (ctx.slots && typeof ctx.slots.inject === 'function') {
            const RecordsView = createRecordsView(ctx)
            ctx.slots.inject('conversation.view', () => ctx.slots.register({
              name: 'conversation.view',
              id: 'lc-records',
              order: 40,
              label: () => t('records.tab'),
              locale: EFFICIENT_UI_NS,
            }, RecordsView))
          }
        } catch (err) {
          console.error('[dsh-left-chat] register 记录 view failed', err)
        }
        try {
          registerEnvironmentBadge(ctx, require, t)
        } catch (err) {
          console.error('[dsh-efficient-ui] register environment badge failed', err)
        }
      },
    }
}

/* dsh-layout-memory client extracted into a toggleable module */
function createLayoutMemoryModule(require) {

    /** 存储键。全局一份（布局是全局偏好，不随会话）。 */
    const KEY = 'dsh.layout-memory.v1'
    /** 拖拽期间写盘合并窗口。 */
    const WRITE_DEBOUNCE_MS = 250
    /** 等 root 注册表出现的上限；layout 在 ctx.effect 里注册，理论上早于我们。 */
    const BOOT_POLL_MS = 4000

    /** 与宿主一致的边界，只用于读回时的自检。 */
    const SIDEBAR_MIN = 264
    const SIDEBAR_MAX = 420
    const SIDEBAR_DEFAULT = 280
    const RIGHTBAR_MIN = 300
    const BOTTOM_MIN = 80

    const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
    const isNum = (v) => typeof v === 'number' && Number.isFinite(v)
    /** 右侧栏宽度是否有效（store 与 DOM 回退共用同一门槛）。 */
    const validRightbarWidth = (v) => isNum(v) && v >= RIGHTBAR_MIN

    /** 读取存档；任何异常都退化成空对象，绝不让布局崩在坏数据上。 */
    function readSaved() {
      try {
        if (typeof localStorage === 'undefined') return {}
        const raw = localStorage.getItem(KEY)
        if (raw === null || raw === '') return {}
        const data = JSON.parse(raw)
        return data !== null && typeof data === 'object' ? data : {}
      } catch (_) {
        return {}
      }
    }

    function writeSaved(value) {
      try {
        if (typeof localStorage === 'undefined') return
        localStorage.setItem(KEY, JSON.stringify(value))
      } catch (error) {
        console.warn('[layout-memory] 布局写入失败，当前布局仍可在内存中使用。', error)
      }
    }

    /**
     * 拿 ui-layout 的活动 store 实例。
     * @returns {{actions: object, getSnapshot: Function, subscribe: Function}|undefined}
     */
    function layoutInstance(ctx) {
      let entry
      try {
        entry = ctx.slots.entries('root')[0]
      } catch (_) {
        return undefined
      }
      const handle = entry && entry.store
      if (handle === undefined || typeof handle.create !== 'function') return undefined
      try {
        return handle.create()
      } catch (_) {
        return undefined
      }
    }

    return {
      inject: ['slots'],

      apply(ctx) {
        let instance
        let started = false
        let unmounted = false
        let timer
        let lastWritten = ''

        /** 底部行高度由占用方决定；没有占用方时高度为 0。 */
        const bottomHeight = { value: null }

        /**
         * 用户最后一次「展开状态」下的左栏宽度。
         *
         * 宿主的折叠会把 sidebar 写成 0，展开时又固定回 280 —— 也就是说折叠一次
         * 用户的拖拽宽度就没了。用户要的是「记住宽度和折叠状态」，所以这里单独
         * 记住展开宽度，并在【展开】时再把它写回去。
         */
        let lastExpandedWidth = SIDEBAR_DEFAULT

        /** 用户最后一次看到的右侧栏宽度；右侧栏关闭时保留它，避免被宿主默认值覆盖。 */
        let lastRightbarWidth = null

        /** 防止我们自己写回宽度时触发订阅、订阅又写回的回环。 */
        let restoringWidth = false

        /**
         * 用户最后一次「展开状态」下的折叠偏好（true = 收起）。
         *
         * ⚠ 只在视口 ≥ 1024px 时更新：宿主有 SIDEBAR_AUTO_COLLAPSE=1024，
         * 窄窗口下侧栏本来就会被自动折成 56px 轨道（sidebar 写成 0 / narrowExpanded=false）。
         * 那不是用户的选择。若把它存下来，之后在正常宽度打开就会把侧栏恢复成
         * 收起状态 —— 用户看到的是「侧栏没了、拖拽把手也消失了」。
         */
        let lastCollapsed = false

        /**
         * 上一次观察到的侧栏状态，用来分辨「宿主展开」和「用户拖拽」。
         *
         * ⚠ 只存原始值，不存 layoutInfo 对象引用：宿主在 draft 上原地改
         * layoutInfo，任何持有的引用都会跟着变，比较结果恒为相等。
         */
        let prev = null

        /**
         * 每来一次 store 变更就记下「用户拖出来的宽度」。
         *
         * 必须在变更发生的当帧记，不能等 flush —— 用户可能先拖宽再立刻折叠，
         * 那时 snapshot() 看到的已经是被折叠写成的 0。
         *
         * 关键区分：宿主 toggleSidebar 展开时总是写死 280。若把它当成用户偏好，
         * 用户拖到 360 后折叠再展开就会永久退化成 280。所以「从 0 跳到恰好 280」
         * 判定为宿主展开，不当作用户宽度。
         * @param state - 最新 layoutInfo。
         */
        function capture(state) {
          const narrow = state.viewportWidth < 1024
          const wasCollapsed = prev !== null && prev.sidebar === 0
          // 视口低于宿主自动折叠阈值时，折叠是宿主行为而非用户选择：整段跳过。
          // 否则窄窗口下拖一次窗口，就会把「收起」永久写进偏好。
          if (!narrow) {
            const isHostExpand = wasCollapsed && state.sidebar === SIDEBAR_DEFAULT
            if (state.sidebar > 0 && !isHostExpand) lastExpandedWidth = state.sidebar
            lastCollapsed = state.sidebar === 0
          }
          // 快照原始值（见上面的 ⚠）。
          prev = { sidebar: state.sidebar, viewportWidth: state.viewportWidth, narrowExpanded: state.narrowExpanded }
          // 右侧栏宽度也在变更当帧记下：拖动和 openRightbar 都会更新 store 的
          // layoutInfo.rightbar，这是权威值，不受展开过渡动画影响。
          if (validRightbarWidth(state.rightbar)) {
            lastRightbarWidth = Math.round(state.rightbar)
          }
        }

        /** 当前快照 → 要持久化的那份数据。 */
        function snapshot() {
          const state = instance.getSnapshot().layoutInfo
          let rightbarWidth = lastRightbarWidth
          // 优先用 ui-layout store 的权威宽度：拖动与 openRightbar 都会更新它，
          // 与 DOM 最终宽度一致。不能用展开动画中的 DOM 宽度：宿主展开右侧栏时
          // 宽度从 0 过渡到目标值，250ms 写盘防抖恰好落在动画中途，把过渡值
          // 存进存档后，下次恢复会覆盖宿主宽度，表现为「不记忆右侧栏位置」。
          if (validRightbarWidth(state.rightbar)) {
            rightbarWidth = Math.round(state.rightbar)
            lastRightbarWidth = rightbarWidth
          } else {
            // 仅当 store 没有有效宽度时才回退到 DOM，并严格排除隐藏面板与动画中的瞬态值：
            // 页面可能同时挂载多个 [data-sidebar-right-panel]（旧会话面板宽度为 0），
            // 且展开期间面板带 data-sidebar-right-opening，必须等它移除后再测。
            try {
              const panels = document.querySelectorAll('[data-sidebar-right-panel]')
              for (const panel of panels) {
                if (panel.getAttribute('data-sidebar-right-panel') !== 'push') continue
                if (!(panel.getBoundingClientRect().width > 0)) continue
                if (!panel.hasAttribute('data-sidebar-right-open')) continue
                if (panel.hasAttribute('data-sidebar-right-opening')) continue
                const col = panel.querySelector('[data-rightbar-col]') || document.querySelector('[data-rightbar-col]')
                if (col === null) continue
                const width = Math.round(col.getBoundingClientRect().width)
                if (validRightbarWidth(width)) {
                  lastRightbarWidth = width
                  rightbarWidth = width
                  break
                }
              }
            } catch (_) {
              /* 读取 DOM 宽度失败时退回上一次记录 */
            }
          }
          return {
            sidebarWidth: lastExpandedWidth,
            sidebarCollapsed: lastCollapsed,
            rightbarWidth: rightbarWidth,
            bottomHeight: bottomHeight.value,
          }
        }

        function flush() {
          timer = undefined
          if (instance === undefined) return
          const next = snapshot()
          const encoded = JSON.stringify(next)
          if (encoded === lastWritten) return
          lastWritten = encoded
          writeSaved(next)
        }

        function schedule() {
          if (timer !== undefined) return
          timer = window.setTimeout(flush, WRITE_DEBOUNCE_MS)
        }

        /**
         * 展开后把记住的宽度写回去（宿主展开时总是 280）。
         * @param state - 最新 layoutInfo。
         */
        function keepExpandedWidth(state) {
          if (restoringWidth) return
          const narrow = state.viewportWidth < 1024
          const expanded = narrow ? state.narrowExpanded : state.sidebar > 0
          if (!expanded) return
          if (!isNum(lastExpandedWidth) || lastExpandedWidth <= 0) return
          if (state.sidebar === lastExpandedWidth) return
          restoringWidth = true
          try {
            instance.actions.setSidebar(lastExpandedWidth)
          } finally {
            restoringWidth = false
          }
        }

        function bottomRow() {
          return typeof document === 'undefined' ? null : document.querySelector('[data-shell-bottom]')
        }

        /** 是否有占用方真的渲染了内容。 */
        function bottomOccupied(row) {
          return row !== null && row.children.length > 0 && row.getBoundingClientRect().height > 0
        }

        function applyBottom(row, px) {
          if (row === null || !isNum(px) || px < BOTTOM_MIN) return
          // 读回的数值也要有上界，避免坏数据把面板撑出屏幕。
          const bounded = Math.min(px, Math.round(window.innerHeight * 0.7))
          // 宿主 bottomRow 是 grid 的 auto 行：显式高度即可约束它。
          row.style.height = bounded + 'px'
          row.style.overflow = 'auto'
        }

        function installBottomHandle(row) {
          if (row === null || row.dataset.lmHandle === 'on') return
          row.dataset.lmHandle = 'on'
          row.style.position = row.style.position || 'relative'

          const bar = document.createElement('div')
          bar.setAttribute('data-lm-bottom-handle', '')
          bar.style.cssText =
            'position:absolute;left:0;right:0;top:0;height:6px;cursor:row-resize;' +
            'touch-action:none;z-index:5;background:transparent'
          bar.addEventListener('pointerenter', () => {
            bar.style.background = 'var(--dsw-alias-border-l2, rgba(128,128,128,.35))'
          })
          bar.addEventListener('pointerleave', () => {
            if (bar.dataset.dragging === undefined) bar.style.background = 'transparent'
          })

          let originY = 0
          let originH = 0
          let pointerId = null

          const end = () => {
            if (pointerId === null) return
            if (bar.hasPointerCapture(pointerId)) bar.releasePointerCapture(pointerId)
            pointerId = null
            delete bar.dataset.dragging
            bar.style.background = 'transparent'
            schedule()
          }

          bar.addEventListener('pointerdown', (event) => {
            if (event.button !== 0) return
            event.preventDefault()
            pointerId = event.pointerId
            bar.setPointerCapture(pointerId)
            bar.dataset.dragging = 'on'
            originY = event.clientY
            originH = row.getBoundingClientRect().height
          })

          bar.addEventListener('pointermove', (event) => {
            if (pointerId === null || event.pointerId !== pointerId) return
            // 向上拖 = 变高
            const next = clamp(originH + (originY - event.clientY), BOTTOM_MIN, window.innerHeight * 0.7)
            row.style.height = next + 'px'
            bottomHeight.value = Math.round(next)
            schedule()
          })

          bar.addEventListener('pointerup', end)
          bar.addEventListener('pointercancel', end)
          bar.addEventListener('lostpointercapture', end)

          row.appendChild(bar)
        }

        /**
         * 同步恢复：必须在首帧之前跑完，否则会先出现一帧 280px 再跳。
         */
        function restore(saved) {
          // 左栏：先写宽度，再按需要折叠（折叠只能靠 toggleSidebar）。
          if (isNum(saved.sidebarWidth) && saved.sidebarWidth > 0) {
            instance.actions.setSidebar(clamp(saved.sidebarWidth, SIDEBAR_MIN, SIDEBAR_MAX))
          }

          if (saved.sidebarCollapsed === true) {
            const now = instance.getSnapshot().layoutInfo
            // 窄视口下宿主本来就自动收起，不需要也不应该再 toggle。
            if (now.viewportWidth >= 1024 && now.sidebar !== 0) {
              instance.actions.toggleSidebar()
            }
          }

          // 右栏：宿主已把宽度持久化到 dsh.layout.widths 并在启动时恢复到
          // layoutInfo.rightbar。此时不能再调用 setRightbar 覆盖宿主的值，
          // 否则旧版存档里记下的展开动画过渡宽度会一直生效。
          const hostRightbar = instance.getSnapshot().layoutInfo.rightbar
          if (validRightbarWidth(hostRightbar)) {
            lastRightbarWidth = Math.round(hostRightbar)
          } else if (isNum(saved.rightbarWidth) && saved.rightbarWidth >= RIGHTBAR_MIN) {
            // 宿主未恢复宽度时才用存档兜底（带上界，防止坏数据撑爆布局）。
            const boundedRight = Math.min(saved.rightbarWidth, Math.round(window.innerWidth * 0.7))
            lastRightbarWidth = boundedRight
            instance.actions.setRightbar(boundedRight)
          }

          // 底部：等 DOM 就绪后再套用（占用方可能晚一帧挂载）。
          if (isNum(saved.bottomHeight) && saved.bottomHeight >= BOTTOM_MIN) {
            const boundedBottom = Math.min(saved.bottomHeight, Math.round(window.innerHeight * 0.7))
            bottomHeight.value = boundedBottom
            let tries = 0
            const applyLater = () => {
              if (unmounted) return
              const row = bottomRow()
              if (bottomOccupied(row)) {
                applyBottom(row, boundedBottom)
                installBottomHandle(row)
                return
              }
              if (++tries > 120) return
              window.requestAnimationFrame(applyLater)
            }
            window.requestAnimationFrame(applyLater)
          }
        }

        /** 启动：拿实例 → 恢复 → 订阅。 */
        function start(candidate) {
          if (started) return
          started = true
          instance = candidate

          const saved = readSaved()
          // 恢复展开宽度之前，先把它记成「用户偏好」，否则 restore 会把 280 当默认。
          if (isNum(saved.sidebarWidth) && saved.sidebarWidth > 0) {
            lastExpandedWidth = clamp(saved.sidebarWidth, SIDEBAR_MIN, SIDEBAR_MAX)
          }
          try {
            restore(saved)
          } catch (error) {
            console.warn('[layout-memory] 恢复布局失败，改用宿主默认值。', error)
          }

          // 恢复之后先固定基线：否则第一次变更时 prev 还是 null，
          // 「宿主展开」会被误判成「用户拖拽」，把 280 当成偏好覆盖掉真宽度。
          {
            const baseline = instance.getSnapshot().layoutInfo
            prev = { sidebar: baseline.sidebar, viewportWidth: baseline.viewportWidth, narrowExpanded: baseline.narrowExpanded }
            if (baseline.viewportWidth >= 1024) lastCollapsed = baseline.sidebar === 0
          }

          lastWritten = JSON.stringify(snapshot())
          const unsubscribe = instance.subscribe(() => {
            const state = instance.getSnapshot().layoutInfo
            // 先按变更当帧记宽度，再考虑回写：顺序反了会把 0 当成偏好。
            try {
              capture(state)
              // 宿主展开时总把侧栏写成 280：这里把用户宽度写回去，再照常落盘。
              keepExpandedWidth(state)
            } catch (error) {
              console.warn('[layout-memory] 宽度回写失败。', error)
            }
            schedule()
          })

          // 底部行可能晚于 store 挂载，占用方也可能随时挂上 / 卸载：
          // 用 MutationObserver 跟进，而不是轮询有限帧数（轮询会永久放弃）。
          ctx.effect(() => {
            let disposed = false
            let observer

            const attach = () => {
              if (disposed) return
              const row = bottomRow()
              if (!bottomOccupied(row)) return
              // 有内容才接管：没有占用方时这一行高度是 0，不该画分割线。
              installBottomHandle(row)
              // 已记住的高度优先套用：刷新后占用方可能晚于首帧挂载，
              // 只测一次现值会把默认高度当偏好，用户的高度就丢了。
              if (isNum(bottomHeight.value) && bottomHeight.value >= BOTTOM_MIN) {
                applyBottom(row, bottomHeight.value)
                return
              }
              const measured = Math.round(row.getBoundingClientRect().height)
              if (measured >= BOTTOM_MIN) {
                bottomHeight.value = measured
                schedule()
              }
            }

            attach()
            if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
              observer = new MutationObserver(attach)
              observer.observe(document.body, { childList: true, subtree: true })
            }
            return () => {
              disposed = true
              if (observer !== undefined) observer.disconnect()
              // 关闭功能时撤掉分割线，并把宿主底部行恢复成未接管前的样式。
              for (const handle of document.querySelectorAll('[data-lm-bottom-handle]')) handle.remove()
              for (const row of document.querySelectorAll('[data-shell-bottom]')) {
                delete row.dataset.lmHandle
                row.style.removeProperty('height')
                row.style.removeProperty('overflow')
              }
            }
          }, 'layout-memory: bottom row observer')

          // 右侧栏宽度由 left-align 模块通过 html 上的 CSS 变量控制，拖拽时不会触发
          // layout store 变更；这里观察 html 的 style / data-lc-rb 与窗口尺寸，及时落盘。
          ctx.effect(() => {
            let observer
            if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
              observer = new MutationObserver(schedule)
              observer.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'data-lc-rb'] })
            }
            window.addEventListener('resize', schedule)
            return () => {
              if (observer !== undefined) observer.disconnect()
              window.removeEventListener('resize', schedule)
            }
          }, 'layout-memory: rightbar width observer')

          // 卸载 / 关页前把未落盘的那次写掉。
          window.addEventListener('beforeunload', flush)
          ctx.effect(() => () => {
            window.removeEventListener('beforeunload', flush)
            if (timer !== undefined) window.clearTimeout(timer)
            flush()
            try { unsubscribe() } catch (_) { /* ignore */ }
          }, 'layout-memory: persist on unload')
        }

        // ui-layout 在 ctx.effect 里注册 root；通常我们更晚激活，但不要赌这一点。
        let waited = 0
        let bootTimer
        const boot = () => {
          const candidate = layoutInstance(ctx)
          if (candidate !== undefined) {
            start(candidate)
            return
          }
          waited += 50
          if (waited >= BOOT_POLL_MS) {
            console.warn('[layout-memory] 未找到 ui-layout 的 root store，布局记忆未启用。')
            return
          }
          bootTimer = window.setTimeout(boot, 50)
        }
        ctx.effect(() => () => {
          unmounted = true
          if (bootTimer !== undefined) window.clearTimeout(bootTimer)
        }, 'layout-memory: boot timer')
        boot()

        // 手动出口：清空记忆 / 立即保存 / 看当前存档。
        const manual = {
          save: () => {
            flush()
            return snapshot()
          },
          clear: () => {
            try {
              localStorage.removeItem(KEY)
            } catch (_) {
              /* ignore */
            }
            lastWritten = ''
            return 'cleared'
          },
          peek: () => readSaved(),
        }
        window.__dshLayoutMemory = manual
        ctx.effect(() => () => {
          if (window.__dshLayoutMemory === manual) delete window.__dshLayoutMemory
        }, 'layout-memory: manual handle')
      },
    }
}

/**
 * 高效UI插件 —— 新会话右侧栏初始展开状态记忆。
 *
 * 偏好只由用户主动展开/折叠右侧栏写入（localStorage 键 dsh.sidebar-right.remember-expanded），
 * 新会话还没有按会话存档时按该偏好合成初始布局；已有会话仍读各自的存档，不受影响。
 */
function createRightbarRememberModule(require) {
  const PREF_KEY = 'dsh.sidebar-right.remember-expanded'
  const LAYOUT_PREFIX = 'dsh.sidebar-right.v1.'

  function readPref(storage) {
    try {
      const raw = storage.getItem(PREF_KEY)
      return raw === 'true' ? true : raw === 'false' ? false : undefined
    } catch (_) { return undefined }
  }

  function writePref(storage, expanded) {
    try { storage.setItem(PREF_KEY, expanded ? 'true' : 'false') } catch (_) { /* 忽略写入失败 */ }
  }

  /** 生成一份符合 dockkit 校验的最小存档；若本机已有 guide 页模板则一并带上，展开即可直接看到开始页。 */
  function buildSnapshot(storage, origGetItem, expanded) {
    let sampleTab
    try {
      for (let i = 0; i < storage.length; i += 1) {
        const key = storage.key(i)
        if (key === null || key.indexOf(LAYOUT_PREFIX) !== 0) continue
        const sessionId = key.slice(LAYOUT_PREFIX.length)
        if (!sessionId) continue
        const raw = origGetItem.call(storage, key)
        if (!raw) continue
        const saved = JSON.parse(raw)
        const layout = saved && saved.bySession && saved.bySession[sessionId] && saved.bySession[sessionId].layout
        if (!layout || !layout.tabs) continue
        const guide = Object.values(layout.tabs).find(tab => tab && tab.kind === 'guide')
        if (guide) {
          sampleTab = { id: 'tab1', kind: guide.kind, contentId: guide.contentId || 'sidebar://guide', title: guide.title || '' }
          break
        }
      }
    } catch (_) { /* 模板缺失时使用空 pane */ }

    const hasTab = sampleTab !== undefined
    const tabs = hasTab ? { tab1: sampleTab } : {}
    const pane = { kind: 'pane', id: 'pane1', host: 'dock', tabs: hasTab ? ['tab1'] : [] }
    if (hasTab) pane.activeTabId = 'tab1'
    return JSON.stringify({
      bySession: {
        __SIDEBAR_SESSION__: {
          layout: {
            nodes: { pane1: pane },
            tabs: tabs,
            rootId: 'pane1',
            floats: [],
            activePaneId: 'pane1',
            expanded: Boolean(expanded),
            mode: 'push'
          },
          minted: hasTab ? 1 : 0
        }
      }
    })
  }

  return {
    inject: ['sidebarRight'],
    apply(ctx) {
      const storage = window.localStorage
      if (!storage || !window.Storage) return

      // 1. 只在按会话存档不存在时补初始布局；一旦真实存档写入就不再介入。
      ctx.effect(() => {
        const proto = window.Storage.prototype
        const origGetItem = proto.getItem
        const wrappedGetItem = function (key) {
          const raw = origGetItem.call(this, key)
          if (this !== storage || raw !== null || typeof key !== 'string') return raw
          if (key.indexOf(LAYOUT_PREFIX) !== 0 || key.length === LAYOUT_PREFIX.length) return raw
          const pref = readPref(storage)
          if (pref === undefined) return raw
          try {
            const tpl = JSON.parse(buildSnapshot(storage, origGetItem, pref))
            const sid = key.slice(LAYOUT_PREFIX.length)
            return JSON.stringify({ bySession: { [sid]: tpl.bySession.__SIDEBAR_SESSION__ } })
          } catch (_) { return raw }
        }
        proto.getItem = wrappedGetItem
        return () => {
          try { if (proto.getItem === wrappedGetItem) proto.getItem = origGetItem } catch (_) { /* 忽略还原失败 */ }
        }
      }, 'rightbar-remember: initial layout hook')

      // 2. 记录用户点击头部展开/收起按钮的选择。
      ctx.effect(() => {
        const onClick = (event) => {
          const target = event.target
          if (!target || typeof target.closest !== 'function') return
          if (target.closest('[data-sidebar-right-expand]')) writePref(storage, true)
          else if (target.closest('[data-sidebar-right-toggle]')) writePref(storage, false)
        }
        document.addEventListener('click', onClick, true)
        return () => document.removeEventListener('click', onClick, true)
      }, 'rightbar-remember: button listener')

      // 3. 记录快捷键 / 服务调用触发的 toggleExpanded 结果（窄屏自动折叠不会走到这里）。
      ctx.effect(() => {
        const sidebar = ctx.sidebarRight
        if (!sidebar || typeof sidebar.toggleExpanded !== 'function') return
        const hadOwn = Object.prototype.hasOwnProperty.call(sidebar, 'toggleExpanded')
        const origDesc = hadOwn ? Object.getOwnPropertyDescriptor(sidebar, 'toggleExpanded') : undefined
        const origToggle = sidebar.toggleExpanded
        try {
          sidebar.toggleExpanded = function (...args) {
            const result = origToggle.apply(this, args)
            try { writePref(storage, Boolean(sidebar.isExpanded())) } catch (_) { /* 忽略 */ }
            return result
          }
        } catch (_) { return }
        return () => {
          try {
            if (hadOwn && origDesc) Object.defineProperty(sidebar, 'toggleExpanded', origDesc)
            else { sidebar.toggleExpanded = origToggle; delete sidebar.toggleExpanded }
          } catch (_) { /* 忽略 */ }
        }
      }, 'rightbar-remember: toggleExpanded hook')
    },
  }
}

/* dsh-session-recency client extracted into a toggleable module */
function createSessionRecencyModule(require, t) {

    const React = require('react');
    const h = React.createElement;

    const PIN_INTERVAL_MS = 3000;
    const TICK_MS = 30000;
    const MEASURE_MS = 800;
    const MAX_ROWS = 50;
    /** Finished rows share the same list, so they get their own (smaller) cap. */
    const MAX_DONE_ROWS = 20;

    /** Header strip above the rows. */
    const HEAD_H = 30;
    /** One active-session row. */
    const ROW_H = 30;
    const PAD_BOTTOM = 4;
    /** Below this there is not enough vertical room to be worth a strip. */
    const MIN_HEIGHT = 60;
    /** Below this the left-over width cannot hold a readable row. */
    const MIN_WIDTH = 72;
    /** Keeps the strip off the column's outer edge. */
    const GUTTER = 4;
    /** Breathing room between the last row label and the strip. */
    const LABEL_GAP = 5;
    /** The sidebar is only worth splitting at this width or wider. */
    const MIN_COLUMN_WIDTH = 180;
    /** Used for the strip's left edge when no label could be measured. */
    const FALLBACK_LABEL_SHARE = 0.34;
    /** Below this the header keeps only the dots and their counts. */
    const NARROW_WIDTH = 115;

    /** Below this the row timestamps are dropped as well. */
    const TIGHT_WIDTH = 92;
    /** Horizontal inset of the header halves, so neither hugs the strip edge. */
    const HEAD_PAD = 6;
    /** Where "finished but not opened yet" rows are remembered across reloads. */
    const COMPLETED_KEY = 'dsh-session-recency.completed.v1';
    /** How long a finished session keeps its row before it ages out. */
    const COMPLETED_TTL = 6 * 3600 * 1000;

    /** Marks the sidebar column while the strip is mounted. */
    const SPLIT_ATTR = 'data-dsr-split';

    const CSS = `
.dsr-dock{position:fixed;z-index:20;box-sizing:border-box;display:flex;flex-direction:column;padding:0 2px 4px 0;border-left:.5px solid var(--dsw-alias-border-l2,rgba(128,128,128,.18));border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-layer-1,#0d0d0d);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#0d0d0d) 94%,transparent);-webkit-backdrop-filter:blur(var(--dsh-glass-blur,12px));backdrop-filter:blur(var(--dsh-glass-blur,12px));overflow:hidden;pointer-events:auto;font-size:12px;line-height:16px;color:var(--dsw-alias-label-primary)}
.dsr-head{flex:none;height:${HEAD_H}px;display:flex;align-items:center;gap:0;min-width:0;padding:0 ${HEAD_PAD}px;color:var(--dsw-alias-label-tertiary);font-size:10px;font-weight:500}
.dsr-half{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:2px;overflow:hidden}
.dsr-half[data-side=done]{justify-content:flex-end}
.dsr-half + .dsr-half{padding-left:2px}
.dsr-half-label{flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsr-dock[data-narrow=true] .dsr-half-label{display:none}
.dsr-pulse,.dsr-fixed{flex:none;width:6px;height:6px;border-radius:50%}
.dsr-pulse{background:var(--dsw-alias-state-business-primary,#3b82f6);animation:dsr-pulse 1.5s ease-in-out infinite}
.dsr-half[data-idle=true] .dsr-pulse{animation:none;opacity:.45}
.dsr-fixed{background:#eab308}
@keyframes dsr-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.75)}}
.dsr-pill{flex:none;display:inline-flex;align-items:center;gap:3px;min-width:0}
.dsr-count{flex:none;min-width:8px;padding:0 1px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);font-size:10px;line-height:14px;text-align:center;font-variant-numeric:tabular-nums}
.dsr-list{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:1px;padding-right:1px;scrollbar-width:thin;scrollbar-color:var(--dsw-alias-border-l3,rgba(128,128,128,.4)) transparent;overscroll-behavior:contain}
.dsr-list::-webkit-scrollbar{width:6px}
.dsr-list::-webkit-scrollbar-track{background:transparent}
.dsr-list::-webkit-scrollbar-thumb{background:var(--dsw-alias-border-l3,rgba(128,128,128,.4));border-radius:3px}
.dsr-list::-webkit-scrollbar-thumb:hover{background:var(--dsw-alias-label-tertiary,rgba(128,128,128,.6))}
.dsr-row{flex:none;display:flex;align-items:center;gap:5px;width:100%;height:${ROW_H}px;margin:0;padding:0 4px;box-sizing:border-box;border:0;border-radius:var(--dsw-radius-sm,6px);background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;overflow:hidden}
.dsr-row:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsr-row:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#3b82f6);outline-offset:-2px}
.dsr-dot{flex:none;width:6px;height:6px;box-sizing:border-box;border-radius:50%;font-size:0;line-height:0;color:transparent}
.dsr-row[data-kind=active] .dsr-dot{background:var(--dsw-alias-state-business-primary,#3b82f6);animation:dsr-pulse 1.5s ease-in-out infinite}
.dsr-row[data-kind=pending] .dsr-dot{background:var(--dsw-alias-state-warn-primary,#f97316);box-shadow:0 0 0 1.5px rgba(249,115,22,.25)}
.dsr-row[data-kind=done] .dsr-dot{background:#eab308}
.dsr-row[data-kind=done] .dsr-name{color:var(--dsw-alias-label-secondary)}
.dsr-sep{flex:none;height:1px;margin:2px 1px;background:var(--dsw-alias-border-l3,rgba(128,128,128,.4));opacity:.45}
.dsr-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsr-meta{flex:none;font-size:10px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}
.dsr-dock[data-tight="true"] .dsr-meta{display:none}
/* The original rows keep every metric they have: position, size, icons, type,
   spacing. Only the two shell decorations that would sit underneath the strip
   are dropped, and the strip is measured to start past the widest row label so
   nothing else is ever covered. */
[${SPLIT_ATTR}="1"] .dcu-sb-shortcut,
[${SPLIT_ATTR}="1"] .dcu-sb-chevron{
  display:none !important;
}
/* The expanded More menu drops below the strip, so it keeps the full column. */
`;

    const COLUMN_SELECTORS = ['[class*="sidebarCol"]'];

    /** Row blocks that new-session / plugins / more live in. */
    const LIST_SELECTORS = [
      'nav[data-dcu-sb-root]',
      '[data-dcu-sb-root]',
      'nav[class*="panelList"]',
      '[class*="panelList"]',
    ];

    /** New-session row, used as the top edge of the split block when present. */
    const NEW_SESSION_SELECTORS = [
      '.dcu-sb-new-session-section button',
      // @michengai/dsh-codex-ui HOC takeover moves the row out of the nav and
      // into the shell's [data-slot="sidebar.session.action"] outlet, with a
      // hyphenated class instead of the shell's "newSession". Without this the
      // dock falls back to the nav top (the Plugins row) and sits too low.
      '.dcu-sb-new-session-row',
      '[data-slot="sidebar.session.action"] button',
      'button[class*="newSession"]',
    ];

    /** Expanded-menu content that must not affect the split block height. */
    const ACCORDION_SELECTOR = '.dcu-sb-accordion';

    /** First element of the group that is actually laid out. */
    function firstLaidOut(selectors) {
      if (typeof document === 'undefined') return null;
      for (let i = 0; i < selectors.length; i += 1) {
        let found = null;
        try {
          found = document.querySelectorAll(selectors[i]);
        } catch (error) {
          found = null;
        }
        if (!found) continue;
        for (let j = 0; j < found.length; j += 1) {
          const el = found[j];
          if (el.getClientRects().length === 0) continue;
          const rect = el.getBoundingClientRect();
          if (rect.height <= 0 || rect.width <= 0) continue;
          return { el: el, rect: rect };
        }
      }
      return null;
    }

    function firstMatch(selectors) {
      if (typeof document === 'undefined') return null;
      for (let i = 0; i < selectors.length; i += 1) {
        try {
          const el = document.querySelector(selectors[i]);
          if (el) return el;
        } catch (error) {
          // ignore invalid selector and keep looking
        }
      }
      return null;
    }

    /**
     * codex-ui draws its own sidebar with dcu-* classes; the native DSH sidebar
     * has none. Its New Session row is left-aligned, so the strip can start at
     * the top row (as it did before the native-only alignment fix). The native
     * sidebar centers that label, so there the strip must start at the panel
     * list instead.
     */
    function isCodexSidebar() {
      return !!firstMatch([
        'nav[data-dcu-sb-root]',
        '[data-dcu-sb-root]',
        '[data-dcu-sidebar-active]',
        '.dcu-sb-row',
      ]);
    }

    /**
     * Bottom of the top row block: the last row button that is not inside the
     * More menu's accordion. The accordion grows when More is expanded, and the
     * strip should stay anchored to the rows rather than stretch with it.
     */
    function blockBottom(block, top) {
      let best = null;
      let buttons = [];
      try {
        buttons = block.el.querySelectorAll('button');
      } catch (error) {
        buttons = [];
      }
      for (let i = 0; i < buttons.length; i += 1) {
        const el = buttons[i];
        if (el.closest(ACCORDION_SELECTOR)) continue;
        if (el.getClientRects().length === 0) continue;
        const rect = el.getBoundingClientRect();
        if (rect.height <= 0) continue;
        if (best === null || rect.bottom > best) best = rect.bottom;
      }
      if (best === null) return block.rect.bottom;
      return Math.max(top, best + 2);
    }

    /**
     * True when el (or an ancestor up to root) is currently invisible to the
     * user: aria-hidden, display:none, visibility:hidden or opacity:0. The
     * native sidebar keeps its New Session shortcut and the panel unpin action
     * in the DOM at opacity 0 (they only fade in on hover), so counting them
     * would push the dock off the column or leave a dead gap beside it.
     */
    function hiddenElement(el, root) {
      let node = el;
      while (node) {
        if (node.getAttribute && node.getAttribute('aria-hidden') === 'true') return true;
        try {
          const style = window.getComputedStyle(node);
          if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return true;
          if (style.opacity !== '' && Number(style.opacity) === 0) return true;
        } catch (error) {
          // Detached node or no layout engine: keep measuring it.
        }
        if (node === root) break;
        node = node.parentElement;
      }
      return false;
    }

    function hiddenText(node, root) {
      return hiddenElement(node.parentElement, root);
    }

    /**
     * Right edge of the visible text inside el, or null when el has no text.
     * Walking text nodes (rather than the element box) keeps SVG icons and
     * other non-label controls from inflating the measured label edge.
     */
    function textRight(el) {
      let edge = null;
      if (!el) return edge;
      try {
        if (typeof document.createTreeWalker === 'function') {
          const walker = document.createTreeWalker(el, 4 /* NodeFilter.SHOW_TEXT */);
          let node = walker.nextNode();
          while (node) {
            if (node.nodeValue && node.nodeValue.trim() !== '' && !hiddenText(node, el)) {
              const range = document.createRange();
              range.selectNodeContents(node);
              const rects = range.getClientRects();
              for (let j = 0; j < rects.length; j += 1) {
                if (rects[j].width <= 0) continue;
                if (edge === null || rects[j].right > edge) edge = rects[j].right;
              }
            }
            node = walker.nextNode();
          }
        } else {
          const range = document.createRange();
          range.selectNodeContents(el);
          const rects = range.getClientRects();
          for (let j = 0; j < rects.length; j += 1) {
            if (rects[j].width <= 0) continue;
            if (edge === null || rects[j].right > edge) edge = rects[j].right;
          }
        }
      } catch (error) {
        edge = null;
      }
      return edge;
    }

    /**
     * Right edge of the widest row label in the block, in viewport pixels.
     * The rows themselves must never move, so the strip starts past whatever
     * text they already occupy instead of shortening them to make room.
     */
    function labelRight(block, extra) {
      let best = null;
      if (extra) best = textRight(extra);
      let rows = [];
      try {
        rows = block.el.querySelectorAll('.dcu-sb-row, button');
      } catch (error) {
        rows = [];
      }
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        if (row.closest(ACCORDION_SELECTOR)) continue;
        if (row.getClientRects().length === 0) continue;
        const rowRect = row.getBoundingClientRect();
        if (rowRect.height <= 0) continue;
        // Icon-only controls (e.g. the native sidebar's pin/unpin button) are
        // not labels; skip them here and keep them clear via controlLeft().
        if ((row.textContent || '').trim() === '') continue;
        const label = row.querySelector('.dcu-sb-title') || row;
        const edge = textRight(label);
        if (edge === null) continue;
        if (best === null || edge > best) best = edge;
      }
      return best;
    }

    /**
     * Left edge of standalone icon-only controls inside the block (the native
     * sidebar's pin/unpin button). They must stay clickable beside the strip;
     * codex-ui's row decorations (inside .dcu-sb-row) are hidden by scoped CSS.
     */
    function controlLeft(block) {
      let best = null;
      let buttons = [];
      try {
        buttons = block.el.querySelectorAll('button');
      } catch (error) {
        buttons = [];
      }
      for (let i = 0; i < buttons.length; i += 1) {
        const el = buttons[i];
        if (el.closest(ACCORDION_SELECTOR)) continue;
        if (el.closest('.dcu-sb-row')) continue;
        if ((el.textContent || '').trim() !== '') continue;
        if (el.getClientRects().length === 0) continue;
        // Hover-only controls (the native unpin action) are not laid out as
        // part of the resting sidebar; let the strip align with the rows.
        if (hiddenElement(el, block.el)) continue;
        const rect = el.getBoundingClientRect();
        if (rect.height <= 0 || rect.width <= 0) continue;
        if (best === null || rect.left < best) best = rect.left;
      }
      return best;
    }

    /** Right edge of the widest visible row in the block, in viewport pixels. */
    function rowRight(block) {
      let best = null;
      let rows = [];
      try {
        rows = block.el.querySelectorAll('.dcu-sb-row, button');
      } catch (error) {
        rows = [];
      }
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        if (row.closest(ACCORDION_SELECTOR)) continue;
        if (row.getClientRects().length === 0) continue;
        const rect = row.getBoundingClientRect();
        if (rect.height <= 0 || rect.width <= 0) continue;
        if (best === null || rect.right > best) best = rect.right;
      }
      return best;
    }

    function sameBox(a, b) {
      if (a === b) return true;
      if (!a || !b) return false;
      return a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height;
    }

    /**
     * Viewport rect the dock should occupy: the space to the right of the widest
     * upper-sidebar row label, from the top of the New Session row to the bottom
     * of the row block (Plugins / More). Returns null whenever there is no room.
     *
     * Nothing here mutates the sidebar. The strip is the only thing that shrinks.
     */
    function readDock() {
      if (typeof document === 'undefined') return null;
      const column = firstMatch(COLUMN_SELECTORS);
      if (!column) return null;
      // Collapsed rail: 56px wide, nothing to split.
      if (column.closest('[data-sidebar-collapsed]')) return null;
      // Drawer mode floats the whole column above the overlay layer, so a dock
      // here would sit behind it; the drawer is transient anyway.
      if (column.closest('[data-sidebar-drawer]')) return null;

      const block = firstLaidOut(LIST_SELECTORS);
      if (!block) return null;

      const colRect = column.getBoundingClientRect();
      const listRect = block.rect;
      if (colRect.width < MIN_COLUMN_WIDTH || listRect.height <= 0) return null;

      const newRow = firstLaidOut(NEW_SESSION_SELECTORS);
      const newRect = newRow ? newRow.rect : null;
      const fallback = colRect.left + colRect.width * FALLBACK_LABEL_SHARE;

      // The strip starts past the text the rows already show. The rows keep their
      // own width, so a narrow column yields a narrow strip, not narrower buttons.
      const panelEdge = labelRight(block, null);

      // Line the strip's right edge up with the rows and the Tasks/Channels tabs
      // instead of the column's painted edge; GUTTER only clamps a runaway rect.
      const rowsEdge = rowRight(block);
      const aligned = Math.round(rowsEdge === null ? block.rect.right : rowsEdge);
      let right = Math.min(aligned, Math.round(colRect.right - GUTTER));
      const controls = controlLeft(block);
      if (controls !== null) right = Math.min(right, Math.round(controls - LABEL_GAP));

      // Two vertical spans are possible, in order of preference:
      // 1. Only the panel block: top aligns with the first panel row (Plugins)
      //    and left starts past the widest panel label. The native sidebar
      //    centers the New Session label, so keeping its row would push the
      //    strip right and cover its text.
      // 2. From the New Session row down through the panel block: codex-ui's
      //    New Session row is left-aligned, so the strip keeps its original
      //    top alignment there. Native uses this only as a fallback when the
      //    panel block alone is too short to hold the strip.
      const panelSpan = {
        top: Math.round(listRect.top),
        left: Math.round((panelEdge === null ? fallback : panelEdge) + LABEL_GAP),
      };
      let fullSpan = null;
      if (newRect && newRect.top < listRect.top) {
        // The native sidebar centers the New Session label, so it can reach
        // farther right than every left-aligned panel label; measure it too.
        const newLabel = newRow.el.querySelector('.dcu-sb-title') || newRow.el;
        const newEdge = textRight(newLabel);
        const measured = newEdge === null
          ? panelEdge
          : (panelEdge === null ? newEdge : Math.max(panelEdge, newEdge));
        fullSpan = {
          top: Math.round(newRect.top),
          left: Math.round((measured === null ? fallback : measured) + LABEL_GAP),
        };
      }
      const spans = isCodexSidebar()
        ? (fullSpan ? [fullSpan, panelSpan] : [panelSpan])
        : (fullSpan ? [panelSpan, fullSpan] : [panelSpan]);

      for (let i = 0; i < spans.length; i += 1) {
        const span = spans[i];
        const bottom = blockBottom(block, span.top);
        const height = Math.round(bottom - span.top);
        if (height < MIN_HEIGHT) continue;
        const width = right - span.left;
        if (width < MIN_WIDTH) continue;
        return {
          left: span.left,
          top: span.top,
          width: width,
          height: height,
          column: column,
          narrow: width < NARROW_WIDTH,
          tight: width < TIGHT_WIDTH,
        };
      }
      return null;
    }

    /** Mark the column while the strip is mounted, so the scoped CSS applies. */
    function applySplit(column) {
      if (!column) return;
      try {
        column.setAttribute(SPLIT_ATTR, '1');
      } catch (error) {
        // A detached column is fine; the next measure retries.
      }
    }

    function clearSplit(column) {
      if (!column) return;
      try {
        column.removeAttribute(SPLIT_ATTR);
        // Leftovers from older builds that shrank the rows.
        column.removeAttribute('data-dsr-compact');
        column.removeAttribute('data-dsr-tight');
        column.style.removeProperty('--dsr-row-inset');
        column.style.removeProperty('--dsr-left-reclaim');
      } catch (error) {
        // Detached column: nothing left to restore.
      }
    }

    function relative(ts, now) {
      if (!ts || !Number.isFinite(ts)) return '';
      const delta = Math.max(0, now - ts);
      if (delta < 45000) return t('recency.justNow');
      if (delta < 3600000) return t('recency.minutes', { n: Math.floor(delta / 60000) });
      if (delta < 86400000) return t('recency.hours', { n: Math.floor(delta / 3600000) });
      return t('recency.days', { n: Math.floor(delta / 86400000) });
    }

    function pendingLabel(kind) {
      if (kind === 'approval') return t('recency.pending.approval');
      if (kind === 'plan-review') return t('recency.pending.planReview');
      if (kind === 'question') return t('recency.pending.question');
      return t('recency.pending.waiting');
    }

    /* ---- finished-but-unread bookkeeping ------------------------------- */

    function readCompleted() {
      try {
        const raw = window.localStorage.getItem(COMPLETED_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return {};
        return parsed;
      } catch (error) {
        return {};
      }
    }

    function writeCompleted(map) {
      try {
        window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(map));
      } catch (error) {
        // Private mode or a full quota: the dock still works for this page life.
      }
    }

    function ActiveSessionsDock(props) {
      const openSession = props.openSession;
      const boxRef = React.useRef(null);
      const columnRef = React.useRef(null);
      const prevActiveRef = React.useRef(null);
      const completedRef = React.useRef(null);
      const [box, setBox] = React.useState(null);
      const [now, setNow] = React.useState(function () { return Date.now(); });
      const [completed, setCompleted] = React.useState(readCompleted);
      const useLayoutEffect = React.useLayoutEffect || React.useEffect;

      if (completedRef.current === null) completedRef.current = completed;

      // Root-scope slots receive the global standard props (useSessions /
      // useSessionStatus). Select the whole snapshot so the identity stays
      // stable; the derived list is computed below instead.
      const listState = typeof props.useSessions === 'function'
        ? props.useSessions(function (state) { return state; })
        : undefined;
      const statusMap = typeof props.useSessionStatus === 'function'
        ? props.useSessionStatus(function (statuses) { return statuses; })
        : undefined;

      const active = React.useMemo(function () {
        const byId = (listState && listState.byId) || {};
        const lookup = typeof statusMap?.get === 'function'
          ? function (id) { return statusMap.get(id); }
          : function (id) { return statusMap ? statusMap[id] : undefined; };
        const out = [];
        Object.keys(byId).forEach(function (id) {
          const session = byId[id];
          if (!session || session.blank) return;
          if (session.origin === 'subagent') return;
          const status = lookup(id);
          const running = (status && status.running !== undefined ? status.running : session.running) === true;
          const pending = status ? status.pendingInteraction : undefined;
          if (!running && !pending) return;
          out.push({
            id: id,
            title: session.displayTitle || session.title || id.slice(0, 8),
            updatedAt: session.updatedAt || 0,
            running: running,
            pending: pending ? (pending.kind || true) : null,
          });
        });
        out.sort(function (a, b) { return b.updatedAt - a.updatedAt; });
        return out.slice(0, MAX_ROWS);
      }, [listState, statusMap]);

      // A session that was running and is not any more becomes "finished but not
      // opened yet": it keeps a row until it is clicked (or ages out, or starts
      // running again). This has to observe the transition, because once the
      // status is gone there is nothing left on the summary that says "it just
      // stopped".
      React.useEffect(function () {
        const now0 = Date.now();
        const live = {};
        active.forEach(function (row) { live[row.id] = row; });
        const previous = prevActiveRef.current;
        prevActiveRef.current = live;

        const store = completedRef.current || {};
        const next = {};
        Object.keys(store).forEach(function (id) {
          const record = store[id];
          if (!record) return;
          if (live[id]) return;
          if (now0 - (record.at || 0) > COMPLETED_TTL) return;
          next[id] = record;
        });
        if (previous) {
          Object.keys(previous).forEach(function (id) {
            if (live[id] || next[id]) return;
            const gone = previous[id];
            next[id] = {
              at: now0,
              title: gone.title,
              updatedAt: gone.updatedAt || now0,
            };
          });
        }
        let changed = Object.keys(next).length !== Object.keys(store).length;
        if (!changed) {
          const keys = Object.keys(next);
          for (let i = 0; i < keys.length; i += 1) {
            if (!store[keys[i]]) { changed = true; break; }
          }
        }
        if (!changed) return;
        completedRef.current = next;
        writeCompleted(next);
        setCompleted(next);
      }, [active]);

      const done = React.useMemo(function () {
        const store = completed || {};
        const out = [];
        Object.keys(store).forEach(function (id) {
          const record = store[id];
          if (!record) return;
          out.push({
            id: id,
            title: record.title || id.slice(0, 8),
            updatedAt: record.updatedAt || record.at || 0,
            at: record.at || 0,
          });
        });
        out.sort(function (a, b) { return b.at - a.at; });
        return out.slice(0, MAX_DONE_ROWS);
      }, [completed]);

      const total = active.length + done.length;

      React.useEffect(function () {
        if (total === 0) return undefined;
        const timer = setInterval(function () { setNow(Date.now()); }, TICK_MS);
        return function () { clearInterval(timer); };
      }, [total]);

      // Follow the column geometry: initial measure, sidebar drags (resize),
      // drawer toggles, and shell re-layouts after a collapse animation. The
      // split marker is (re)applied on every measure so it survives a column
      // remount and is always paired with the strip that justifies it.
      useLayoutEffect(function () {
        if (total === 0) return undefined;
        const commit = function (next) {
          const previous = columnRef.current;
          if (next) {
            applySplit(next.column);
            columnRef.current = next.column;
            if (previous && previous !== next.column) clearSplit(previous);
          } else if (previous) {
            clearSplit(previous);
            columnRef.current = null;
          }
          if (sameBox(boxRef.current, next)) return;
          boxRef.current = next;
          setBox(next);
        };
        const measure = function () { commit(readDock()); };
        measure();
        const timer = setInterval(measure, MEASURE_MS);
        window.addEventListener('resize', measure);
        return function () {
          clearInterval(timer);
          window.removeEventListener('resize', measure);
          clearSplit(columnRef.current);
          columnRef.current = null;
          boxRef.current = null;
        };
      }, [total]);

      if (total === 0) return null;
      if (!box) return null;

      const open = function (id) {
        try {
          if (typeof openSession === 'function') openSession(id);
        } catch (error) {
          console.error('[dsh-session-recency] openSession failed', error);
        }
      };

      // Clicking a finished row is the acknowledgement: drop it from the store
      // so it stops counting toward the yellow badge.
      const dismiss = function (id) {
        const store = completedRef.current || {};
        if (!store[id]) return;
        const next = Object.assign({}, store);
        delete next[id];
        completedRef.current = next;
        writeCompleted(next);
        setCompleted(next);
      };

      const half = function (side, dotClass, label, count, idle) {
        return h('span', {
          key: side,
          className: 'dsr-half',
          'data-side': side,
          'data-idle': idle ? 'true' : 'false',
        },
          h('span', { key: 'label', className: 'dsr-half-label' }, label),
          h('span', { key: 'pill', className: 'dsr-pill' },
            h('span', { key: 'dot', className: dotClass, 'aria-hidden': 'true' }),
            h('span', { key: 'n', className: 'dsr-count' }, String(count)),
          ),
        );
      };

      // <header>, not <div>: neighbouring plugins scan `div,section` inside the
      // overlay layer for centred panels and would restyle a div here.
      const head = h('header', { key: 'head', className: 'dsr-head' },
        half('active', 'dsr-pulse', t('recency.active'), active.length, active.length === 0),
        half('done', 'dsr-fixed', t('recency.done'), done.length, false),
      );

      const items = [];
      // 已完成会话优先显示在上面：有已完成条目时先渲染它们，再渲染进行中会话。
      // 没有已完成条目时保持原样，只显示进行中会话。
      done.forEach(function (row) {
        items.push(h('button', {
          key: 'd-' + row.id,
          type: 'button',
          className: 'dsr-row',
          'data-kind': 'done',
          'data-session-id': row.id,
          title: t('recency.doneTitle', { title: row.title }),
          onClick: function () { open(row.id); dismiss(row.id); },
        },
          h('span', { key: 'dot', className: 'dsr-dot', 'aria-hidden': 'true' }),
          h('span', { key: 'name', className: 'dsr-name' }, row.title),
          h('span', { key: 'meta', className: 'dsr-meta' }, relative(row.updatedAt, now)),
        ));
      });

      if (active.length > 0 && done.length > 0) {
        items.push(h('div', { key: 'sep', className: 'dsr-sep', 'aria-hidden': 'true' }));
      }

      active.forEach(function (row) {
        items.push(h('button', {
          key: 'a-' + row.id,
          type: 'button',
          className: 'dsr-row',
          'data-kind': row.pending ? 'pending' : 'active',
          'data-session-id': row.id,
          title: row.title + (row.pending ? ' · ' + pendingLabel(row.pending) : ''),
          onClick: function () { open(row.id); },
        },
          h('span', { key: 'dot', className: 'dsr-dot', 'aria-hidden': 'true' }),
          h('span', { key: 'name', className: 'dsr-name' }, row.title),
          h('span', { key: 'meta', className: 'dsr-meta' },
            row.pending ? pendingLabel(row.pending) : relative(row.updatedAt, now)),
        ));
      });

      return h('div', {
        className: 'dsr-dock',
        'data-testid': 'dsh-session-recency-panel',
        'data-count': String(active.length),
        'data-done': String(done.length),
        'data-narrow': box.narrow ? 'true' : 'false',
        'data-tight': box.tight ? 'true' : 'false',
        style: {
          left: box.left + 'px',
          top: box.top + 'px',
          width: box.width + 'px',
          height: box.height + 'px',
        },
      },
        h('style', { key: 'css' }, CSS),
        head,
        h('div', { key: 'list', className: 'dsr-list' }, items),
      );
    }

    return {
      inject: ['slots'],

      apply(ctx) {
        // Keep the workspace view on recency ordering. `setOrderBy` bails out
        // immediately when the mode already matches, so re-pinning is cheap.
        ctx.inject(['uiWorkspace'], function (scope) {
          scope.effect(function () {
            const view = (function () {
              try {
                const workspace = scope.get('uiWorkspace');
                return workspace && workspace.view;
              } catch (error) {
                return undefined;
              }
            })();
            // 记住用户原本的手动排序：本模块会把排序钉到「按最近更新」，
            // 关闭开关时把手动顺序恢复回去。
            let savedManual = null;
            try {
              if (typeof localStorage !== 'undefined') {
                const raw = localStorage.getItem('dsh.workspace.view.v5');
                if (raw !== null) {
                  const data = JSON.parse(raw);
                  if (data && data.orderBy === 'manual') {
                    savedManual = {
                      orders: data.sessionOrderByAccount && typeof data.sessionOrderByAccount === 'object'
                        ? data.sessionOrderByAccount
                        : {},
                    };
                  }
                }
              }
            } catch (error) {
              savedManual = null;
            }

            const pin = function () {
              try {
                const workspace = scope.get('uiWorkspace');
                const target = workspace && workspace.view;
                if (target && typeof target.setOrderBy === 'function') {
                  target.setOrderBy('updated', undefined);
                }
              } catch (error) {
                // The workspace view may not be constructed yet; the next tick retries.
              }
            };
            pin();
            const timer = setInterval(pin, PIN_INTERVAL_MS);
            return function () {
              clearInterval(timer);
              if (savedManual === null) return;
              try {
                const workspace = scope.get('uiWorkspace');
                const target = workspace && workspace.view;
                if (!target || typeof target.setOrderBy !== 'function') return;
                const raw = localStorage.getItem('dsh.workspace.view.v5');
                const data = raw === null ? null : JSON.parse(raw);
                // 只有当前仍是本模块钉住的 updated 模式才恢复，避免覆盖用户后来的选择。
                if (data && data.orderBy === 'updated') {
                  target.setOrderBy('manual', savedManual.orders);
                }
              } catch (error) {
                // Restoring the previous ordering is best effort.
              }
            };
          });
        });

        const openSession = function (id) {
          try {
            const workspace = ctx.get('uiWorkspace');
            if (workspace && typeof workspace.openSession === 'function') {
              workspace.openSession(id);
            }
          } catch (error) {
            console.error('[dsh-session-recency] openSession failed', error);
          }
        };

        ctx.slots.inject('shell.overlay', function () {
          return ctx.slots.register({
            name: 'shell.overlay',
            id: 'dsh-session-recency.panel',
            order: 20,
            locale: EFFICIENT_UI_NS,
          }, function (kit) {
            return h(ActiveSessionsDock, Object.assign({}, kit, { openSession: openSession }));
          });
        });
      },
    };
}

/**
 * 高效UI插件 —— 新会话选项展开模块。
 *
 * 在新会话首页把工作区、模式和模型选择全部展开成紧凑胶囊，放在输入框正上方，
 * 替换原本的工作区/模式下拉菜单。三行的显隐由设置页的独立开关控制。
 * 模式与模型直接通过宿主服务读写，不再打开隐藏菜单探测，避免抢走输入框焦点；
 * 重新选择工作区时把当前模式和模型带到目标工作区的空白会话，避免选项跳变。
 * 模块卸载（关闭开关）时移除 portal 与样式，宿主原生下拉恢复。
 */
function createHeroOptionsModule(require, t, heroStore) {
  const React = require('react')
  const ReactDOM = require('react-dom')
  const h = React.createElement

  const WXP_CSS = `
.wxp-host{display:flex;flex-direction:column;width:100%;min-width:0;box-sizing:border-box}
.wxp-section{display:flex;flex-direction:column;gap:4px;width:100%;min-width:0;box-sizing:border-box;margin:0 0 8px;padding:0 4px 0 16px;color:var(--dsw-alias-label-primary);font:12px/18px var(--dsw-font-family,var(--ds-font-family-ui,sans-serif))}
.wxp-list{display:flex;flex-wrap:wrap;align-items:center;gap:4px;min-width:0;margin:0;padding:0;list-style:none}
.wxp-label-item{display:flex;align-items:center;height:28px;flex:none;margin-right:2px}
.wxp-label{font-size:12px;line-height:18px;font-weight:500;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.wxp-item{display:contents}
.wxp-chip{appearance:none;display:inline-flex;align-items:center;gap:4px;max-width:100%;min-height:28px;padding:4px 7px;border:1px solid color-mix(in srgb,var(--dsw-alias-label-primary) 12%,transparent);border-radius:9px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;line-height:18px;text-align:left;white-space:nowrap;cursor:pointer;transition:background-color 120ms,border-color 120ms;box-sizing:border-box}
.wxp-chip:hover:not(:disabled),.wxp-chip[aria-pressed="true"]{background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent)}
.wxp-chip[aria-pressed="true"]{font-weight:500;background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d6bfe) 12%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#4d6bfe) 38%,transparent)}
.wxp-chip:focus-visible,.wxp-plus:focus-visible{outline:2px solid var(--dsw-alias-label-primary);outline-offset:2px}
.wxp-chip:disabled,.wxp-plus:disabled{opacity:.55;cursor:default}
.wxp-chip svg{flex:none;width:13px;height:13px;color:var(--dsw-alias-label-secondary)}
.wxp-name{min-width:0;overflow:hidden;text-overflow:ellipsis}
.wxp-suffix{flex:none;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));font-size:11px}
.wxp-chip svg.wxp-check{color:var(--dsw-alias-brand-primary,var(--dsw-alias-label-primary));margin-left:1px}
.wxp-plus{appearance:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:1px dashed color-mix(in srgb,var(--dsw-alias-label-primary) 14%,transparent);border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;box-sizing:border-box}
.wxp-plus:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-label-primary) 24%,transparent);color:var(--dsw-alias-label-primary)}
.wxp-plus svg{flex:none;width:13px;height:13px}
.wxp-status{padding:2px 0;color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary))}
.wxp-error{margin:0;color:var(--dsw-alias-state-error-primary,#d94838);font-size:12px;line-height:18px;word-break:break-word}
.wxp-spin{box-sizing:border-box;width:12px;height:12px;flex:none;border-radius:50%;border:1.5px solid color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent);border-top-color:var(--dsw-alias-label-primary);animation:wxp-spin .8s linear infinite}
@keyframes wxp-spin{to{transform:rotate(360deg)}}
.wxp-list[hidden]{display:none!important}
.wxp-list.wxp-collapsed > .wxp-item{display:none!important}
@media(prefers-reduced-motion:reduce){.wxp-chip{transition:none}.wxp-spin{animation-duration:2.4s}}
/* 内联选项接管后隐藏宿主原有下拉入口与整行，但保留组件挂载以复用其选择逻辑。 */
[data-wxp-expanded] > [class*="_heroWorkspaceRow"]{display:none!important}
[data-wxp-expanded] [data-slot="conversation.hero.workspace"],
[data-wxp-expanded] [data-slot="conversation.hero.agentPreset"]{display:none!important}
`

  function wxpGlyph(id, cls) {
    return h('svg', { viewBox: '0 0 16 16', width: 13, height: 13, className: cls, 'aria-hidden': true },
      h('use', { href: '#dsw-icon-' + id }),
    )
  }

  function wxpFindHeroHost(doc) {
    const phaseOwner = doc.querySelector('[data-phase]')
    if (phaseOwner && phaseOwner.getAttribute('data-phase') !== 'hero') return null
    return doc.querySelector('[data-phase="hero"] [class*="composerHero"]')
      ?? doc.querySelector('[data-phase="hero"] [class*="composerStack"]')
      ?? null
  }

  /** 同名工作区用最短的唯一尾部路径段区分。 */
  function wxpDistinguishingSuffixes(rows) {
    const map = new Map()
    const split = (path) => path.split(/([\\/])/)
    const suffixOf = (parts, count) => parts.slice(-(2 * count - 1)).join('')
    for (const row of rows) {
      const peers = rows.filter((other) => other.id !== row.id && other.label === row.label)
      if (peers.length === 0) continue
      const parts = split(row.path)
      let count = 1
      while (2 * count - 1 < parts.length) {
        const own = suffixOf(parts, count)
        if (own !== '' && !peers.some((peer) => suffixOf(split(peer.path), count) === own)) break
        count += 1
      }
      map.set(row.id, suffixOf(parts, count))
    }
    return map
  }

  function wxpDomSessionId() {
    if (typeof document === 'undefined') return undefined
    const el = document.querySelector('[data-conversation-session]')
    const id = el && el.getAttribute('data-conversation-session')
    return typeof id === 'string' && id !== '' ? id : undefined
  }

  function wxpMainViewSessionId(sessions) {
    try {
      const state = sessions.list.getSnapshot()
      const ids = state.ids ?? Object.keys(state.byId)
      for (const id of ids) {
        const summary = state.byId[id]
        if (summary && (summary.retainedBy?.mainView ?? 0) > 0) return id
      }
    } catch (_) { /* ignore */ }
    return undefined
  }

  function wxpSameSelection(a, b) {
    if (a === b) return true
    if (!a || !b) return false
    return a.provider === b.provider && a.model === b.model
      && (a.reasoningEffort ?? undefined) === (b.reasoningEffort ?? undefined)
  }

  const WXP_EMPTY_MODEL_STATE = {
    current: null, groups: [], status: 'idle', pending: null, error: null,
  }

  const WXP_BUILTIN_PRESET_NAME_KEYS = {
    standard: 'presetStandardName',
    chat: 'presetChatName',
    ptc: 'presetPtcName',
    minimal: 'presetMinimalName',
    cordis: 'presetCordisName',
  }
  const WXP_BUILTIN_PRESET_DESC_KEYS = {
    standard: 'presetStandardDescription',
    chat: 'presetChatDescription',
    ptc: 'presetPtcDescription',
    minimal: 'presetMinimalDescription',
    cordis: 'presetCordisDescription',
  }

  /**
   * 通过宿主服务读写模式/模型，并在切换工作区时把当前选择带到目标空白会话。
   * 状态放在 React 组件之外，避免组件随会话切换重建时丢失待办。
   */
  function createHeroOptionsBridge(ctx) {
    const sessions = ctx.sessions
    const workspaces = ctx.workspaces
    const remote = ctx.remote
    const listeners = new Set()
    let pending = null
    let pendingTimer = null
    let stagedPreset
    let stagedModel
    let cachedPresetOptions = null
    let presetLoad = null

    let presetT
    try {
      presetT = ctx.locale && typeof ctx.locale.bind === 'function'
        ? ctx.locale.bind('settings.agentPreset')
        : undefined
    } catch (_) { presetT = undefined }

    const notify = () => {
      for (const listener of [...listeners]) {
        try { listener() } catch (error) { console.warn('[dsh-efficient-ui] 切换状态监听器出错', error) }
      }
    }

    const modelDirectories = () => {
      try {
        return typeof ctx.get === 'function' ? ctx.get('modelDirectories') : ctx.modelDirectories
      } catch (_) { return undefined }
    }

    const modelDirectory = (sessionId) => {
      if (sessionId === undefined) return undefined
      const directories = modelDirectories()
      if (!directories || typeof directories.directoryFor !== 'function') return undefined
      try { return directories.directoryFor(sessionId) } catch (_) { return undefined }
    }

    const translatePreset = (key) => {
      if (typeof presetT !== 'function') return undefined
      try {
        const value = presetT(key)
        return typeof value === 'string' && value !== '' && value !== key ? value : undefined
      } catch (_) { return undefined }
    }

    const listPresets = async () => {
      if (cachedPresetOptions !== null) return cachedPresetOptions
      if (presetLoad !== null) return presetLoad
      presetLoad = (async () => {
        try {
          if (!remote || !remote.agentPresets || typeof remote.agentPresets.list !== 'function') return []
          const result = await remote.agentPresets.list()
          if (!result || !result.ok) return []
          const presets = result.value && Array.isArray(result.value.presets) ? result.value.presets : []
          const options = presets
            .filter(preset => preset && preset.broken === undefined)
            .map((preset) => {
              const builtIn = preset.name === undefined || preset.name === ''
              const name = builtIn
                ? (translatePreset(WXP_BUILTIN_PRESET_NAME_KEYS[preset.id]) ?? preset.id)
                : preset.name
              const description = builtIn
                ? (translatePreset(WXP_BUILTIN_PRESET_DESC_KEYS[preset.id]) ?? preset.description ?? '')
                : (preset.description ?? '')
              return {
                id: preset.id,
                name,
                description,
                isDefault: preset.isDefault === true,
              }
            })
          if (options.length > 0) cachedPresetOptions = options
          return options
        } catch (_) { return [] }
      })().finally(() => { presetLoad = null })
      return presetLoad
    }

    const readPresetId = async (sessionId) => {
      if (sessionId === undefined) return stagedPreset
      // A reused blank Session may still carry an older recorded projection while
      // the Host has already recomposed its Agent under the default preset, so
      // ask the live composition first and keep the projection as the fallback.
      try {
        if (remote && remote.agentPresets && typeof remote.agentPresets.composed === 'function') {
          const result = await remote.agentPresets.composed(sessionId)
          if (result && result.ok && typeof result.value === 'string' && result.value !== '') return result.value
        }
      } catch (_) { /* fall through to projection */ }
      const state = sessions.list.getSnapshot()
      const projected = state.byId[sessionId]?.projectionValues?.agentPreset
      if (typeof projected === 'string' && projected !== '') return projected
      const presets = await listPresets()
      const fallback = presets.find(preset => preset.isDefault) ?? presets[0]
      return fallback ? fallback.id : undefined
    }

    const readModelSelection = (sessionId) => {
      if (sessionId === undefined) return stagedModel
      const directory = modelDirectory(sessionId)
      if (directory) {
        try {
          const current = directory.store.getSnapshot().current
          if (current) {
            return {
              provider: current.provider,
              model: current.model,
              ...(current.reasoningEffort === undefined ? {} : { reasoningEffort: current.reasoningEffort }),
            }
          }
        } catch (_) { /* fall through */ }
      }
      const state = sessions.list.getSnapshot()
      const projection = state.byId[sessionId]?.projectionValues?.modelSelection
      const selected = projection ? (projection.next ?? projection.lastUsed) : undefined
      if (!selected) return undefined
      return {
        provider: selected.provider,
        model: selected.model,
        ...(selected.reasoningEffort === undefined ? {} : { reasoningEffort: selected.reasoningEffort }),
      }
    }

    const findWorkspace = (workspaceId) => {
      const state = workspaces.list.getSnapshot()
      return (state.items ?? []).find(item => item.workspaceId === workspaceId)
    }

    const findReusableBlank = (workspaceId) => {
      const workspace = findWorkspace(workspaceId)
      if (!workspace) return undefined
      const workspaceState = workspaces.list.getSnapshot()
      const archived = workspaceState.archivedSessionIds ?? []
      const state = sessions.list.getSnapshot()
      const ids = state.ids ?? Object.keys(state.byId)
      for (const id of ids) {
        const summary = state.byId[id]
        if (!summary || summary.blank !== true) continue
        if (summary.cwd !== workspace.path) continue
        if (!workspace.sessionIds.includes(id)) continue
        if (archived.includes(id)) continue
        return id
      }
      return undefined
    }

    const findLandedTarget = (entry) => {
      const workspace = findWorkspace(entry.workspaceId)
      const state = sessions.list.getSnapshot()
      const ids = state.ids ?? Object.keys(state.byId)
      for (const id of ids) {
        if (id === entry.fromSessionId) continue
        const summary = state.byId[id]
        if (!summary || summary.blank !== true) continue
        if ((summary.retainedBy?.mainView ?? 0) <= 0) continue
        if (workspace && summary.cwd !== workspace.path) continue
        return id
      }
      const domId = wxpDomSessionId()
      if (domId === undefined || domId === entry.fromSessionId) return undefined
      const phaseOwner = document.querySelector('[data-phase]')
      if (!phaseOwner || phaseOwner.getAttribute('data-phase') !== 'hero') return undefined
      const summary = state.byId[domId]
      if (summary && summary.blank !== true) return undefined
      if (workspace && summary && summary.cwd !== workspace.path) return undefined
      return domId
    }

    const applySelections = async (sessionId, selections, options = {}) => {
      let ok = true
      if (selections.presetId) {
        try {
          const current = await readPresetId(sessionId)
          if (current !== selections.presetId) {
            const result = await remote.agentPresets.select(sessionId, selections.presetId)
            if (!result || !result.ok) {
              ok = false
              console.warn('[dsh-efficient-ui] 恢复模式失败', result && result.error)
            }
          }
        } catch (error) {
          ok = false
          console.warn('[dsh-efficient-ui] 恢复模式失败', error)
        }
      }
      if (selections.model && options.skipModel !== true) {
        try {
          const current = readModelSelection(sessionId)
          if (!wxpSameSelection(current, selections.model)) {
            const result = await remote.session.selectModel({ sessionId, ...selections.model })
            if (!result || !result.ok) {
              ok = false
              console.warn('[dsh-efficient-ui] 恢复模型失败', result && result.error)
            }
          }
        } catch (error) {
          ok = false
          console.warn('[dsh-efficient-ui] 恢复模型失败', error)
        }
      }
      return ok
    }

    const captureSelections = async (sessionId) => {
      if (sessionId === undefined) {
        return { presetId: stagedPreset, model: stagedModel }
      }
      const state = sessions.list.getSnapshot()
      const summary = state.byId[sessionId]
      let presetId = typeof summary?.projectionValues?.agentPreset === 'string'
        ? summary.projectionValues.agentPreset
        : undefined
      if (presetId === undefined) presetId = await readPresetId(sessionId)
      const model = readModelSelection(sessionId)
      return { presetId, model }
    }

    const checkPending = () => {
      const entry = pending
      if (!entry || entry.resolved) return
      const targetId = findLandedTarget(entry)
      if (targetId === undefined) return
      entry.resolved = true
      Promise.resolve(entry.capture)
        .then(async (selections) => {
          if (!selections || (!selections.presetId && !selections.model)) return
          // The Host recomposes a reused blank under the default preset, so the
          // preset always lands after the target becomes current. The model is
          // durable across reuse and was already written when the blank existed.
          await applySelections(targetId, selections, {
            skipModel: entry.preAppliedModel && entry.targetBlankId === targetId,
          })
        })
        .catch((error) => { console.warn('[dsh-efficient-ui] 切换工作区后恢复选项失败', error) })
        .finally(() => {
          if (pending === entry) {
            pending = null
            if (pendingTimer !== null) { clearTimeout(pendingTimer); pendingTimer = null }
            notify()
          }
        })
    }

    const prepareWorkspaceSwitch = async (workspaceId, fromSessionId, hint = {}) => {
      if (pendingTimer !== null) { clearTimeout(pendingTimer); pendingTimer = null }
      const from = fromSessionId ?? wxpDomSessionId() ?? wxpMainViewSessionId(sessions)
      const capture = captureSelections(from)
      const targetBlankId = findReusableBlank(workspaceId)
      const entry = {
        workspaceId,
        fromSessionId: from,
        capture,
        targetBlankId,
        preAppliedModel: false,
        resolved: false,
        hint: {
          ...(typeof hint.presetId === 'string' ? { presetId: hint.presetId } : {}),
          ...(hint.model ? { model: hint.model } : {}),
        },
      }
      pending = entry
      pendingTimer = setTimeout(() => {
        if (pending === entry) {
          pending = null
          pendingTimer = null
          notify()
        }
      }, 15000)
      notify()
      // 目标工作区已有可复用的空白会话时，先写入选择再切换，界面不会闪回默认值。
      if (targetBlankId !== undefined && targetBlankId !== from) {
        try {
          const selections = await capture
          if (selections && selections.model) {
            // Only the model survives reuse; the preset is applied after landing.
            entry.preAppliedModel = await applySelections(targetBlankId, { model: selections.model })
          }
        } catch (error) {
          console.warn('[dsh-efficient-ui] 预置工作区选项失败', error)
        }
      }
    }

    const selectPreset = async (sessionId, id) => {
      if (sessionId === undefined) {
        stagedPreset = id
        notify()
        return { ok: true }
      }
      try {
        const result = await remote.agentPresets.select(sessionId, id)
        return result && result.ok ? { ok: true } : { ok: false, reason: result && result.error && result.error.message }
      } catch (error) {
        return { ok: false, reason: error instanceof Error ? error.message : String(error) }
      }
    }

    const selectModel = async (sessionId, selection) => {
      if (sessionId === undefined) {
        stagedModel = selection
        notify()
        return { ok: true }
      }
      const directory = modelDirectory(sessionId)
      if (directory) {
        try { return await directory.select(selection) } catch (error) {
          return { ok: false, error: { message: error instanceof Error ? error.message : String(error) } }
        }
      }
      try {
        const result = await remote.session.selectModel({ sessionId, ...selection })
        return result
      } catch (error) {
        return { ok: false, error: { message: error instanceof Error ? error.message : String(error) } }
      }
    }

    const subscribePending = (listener) => {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    }

    const dispose = () => {
      if (pendingTimer !== null) { clearTimeout(pendingTimer); pendingTimer = null }
      pending = null
      listeners.clear()
    }

    return {
      sessions,
      workspaces,
      modelDirectory,
      listPresets,
      cachedPresets: () => cachedPresetOptions ?? [],
      readPresetId,
      selectPreset,
      selectModel,
      prepareWorkspaceSwitch,
      checkPending,
      subscribePending,
      isSwitching: () => pending !== null,
      pendingHint: () => pending ? pending.hint : undefined,
      stagedPresetId: () => stagedPreset,
      dispose,
    }
  }

  function HeroOptionsSeat(props) {
    const { useWorkspaces, selectedId, onPick, heroApi, bridge } = props
    const tt = typeof props.t === 'function' ? props.t : t
    const snapshot = useWorkspaces((state) => state)
    const [target, setTarget] = React.useState(null)
    const [busy, setBusy] = React.useState(false)
    const [switching, setSwitching] = React.useState(() => bridge.isSwitching())
    const [error, setError] = React.useState(null)
    const [sessionId, setSessionId] = React.useState(() => wxpDomSessionId() ?? wxpMainViewSessionId(bridge.sessions))
    const [modes, setModes] = React.useState(() => bridge.cachedPresets())
    const [selectedPreset, setSelectedPreset] = React.useState(() => {
      const hint = bridge.pendingHint()
      return hint && hint.presetId !== undefined ? hint.presetId : undefined
    })
    const [modeBusy, setModeBusy] = React.useState(false)
    const [modeError, setModeError] = React.useState(null)
    const [directory, setDirectory] = React.useState(() => bridge.modelDirectory(sessionId))
    const [modelSnapshot, setModelSnapshot] = React.useState(() => {
      const initial = bridge.modelDirectory(sessionId)
      return initial ? initial.store.getSnapshot() : WXP_EMPTY_MODEL_STATE
    })
    const [optimisticModel, setOptimisticModel] = React.useState(() => {
      const hint = bridge.pendingHint()
      return hint && hint.model ? hint.model : null
    })
    const [modelBusy, setModelBusy] = React.useState(false)
    const [modelError, setModelError] = React.useState(null)
    const [flags, setFlags] = React.useState(() => heroStore ? heroStore.getSnapshot() : {})
    const aliveRef = React.useRef(true)
    const hostRef = React.useRef(null)

    const sessionsSnapshot = React.useSyncExternalStore(
      React.useCallback((listener) => bridge.sessions.list.subscribe(listener), [bridge]),
      () => bridge.sessions.list.getSnapshot(),
    )

    React.useEffect(() => {
      const sync = () => {
        setTarget((current) => {
          const next = wxpFindHeroHost(document)
          return next === current ? current : next
        })
        setSessionId((current) => {
          const next = wxpDomSessionId() ?? wxpMainViewSessionId(bridge.sessions)
          return next === current ? current : next
        })
      }
      sync()
      const observer = new MutationObserver(sync)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-phase', 'data-conversation-session'],
      })
      const stop = bridge.sessions.list.subscribe(sync)
      return () => {
        observer.disconnect()
        stop()
      }
    }, [bridge])

    React.useLayoutEffect(() => {
      if (!target) return undefined
      target.setAttribute('data-wxp-expanded', '')
      return () => { target.removeAttribute('data-wxp-expanded') }
    }, [target])

    // 宿主的 composer 插槽经 display:contents 包装，flex order 无法把它放到输入框前面；
    // 直接把本插件的节点插到 dock 插槽之前（没有 dock 时退回 composer bar 之前）。
    // dsh-later 的待发送 dock 用负边距贴住输入卡片，若选项区排在 dock 之后，
    // 负边距会压到选项区上并裁掉工作区胶囊顶部，所以必须先于 dock 插槽。
    React.useLayoutEffect(() => {
      if (!target) return
      const host = hostRef.current
      if (!host || host.parentElement !== target) return
      const anchor = Array.from(target.children)
        .find(el => {
          const slot = el.getAttribute('data-slot')
          return slot === 'conversation.input.dock' || slot === 'conversation.composer.bar'
        })
      if (anchor && host.nextElementSibling !== anchor) target.insertBefore(host, anchor)
    })

    React.useEffect(() => () => {
      aliveRef.current = false
    }, [])

    React.useEffect(() => {
      const update = () => setSwitching(bridge.isSwitching())
      update()
      return bridge.subscribePending(update)
    }, [bridge])

    React.useEffect(() => {
      const hint = bridge.pendingHint()
      if (!hint) return
      if (hint.presetId !== undefined) setSelectedPreset(hint.presetId)
      if (hint.model) setOptimisticModel(hint.model)
    }, [bridge, switching])

    React.useEffect(() => {
      if (!heroStore) return undefined
      return heroStore.subscribe(() => setFlags(heroStore.getSnapshot()))
    }, [])

    React.useEffect(() => {
      let cancelled = false
      Promise.resolve(bridge.listPresets()).then((options) => {
        if (cancelled || !aliveRef.current) return
        setModes(options)
      })
      return () => { cancelled = true }
    }, [bridge])

    const projectedPreset = sessionId === undefined
      ? undefined
      : sessionsSnapshot.byId[sessionId]?.projectionValues?.agentPreset

    React.useEffect(() => {
      const hint = bridge.pendingHint()
      if (switching && hint && hint.presetId !== undefined) {
        setSelectedPreset(hint.presetId)
        return undefined
      }
      if (typeof projectedPreset === 'string' && projectedPreset !== '') {
        setSelectedPreset(projectedPreset)
        return undefined
      }
      if (sessionId === undefined) {
        const staged = bridge.stagedPresetId()
        if (staged !== undefined) setSelectedPreset(staged)
        return undefined
      }
      let cancelled = false
      Promise.resolve(bridge.readPresetId(sessionId)).then((id) => {
        if (!cancelled && aliveRef.current && id !== undefined) setSelectedPreset(id)
      })
      return () => { cancelled = true }
    }, [bridge, sessionId, projectedPreset, switching])

    React.useEffect(() => {
      setOptimisticModel(null)
      if (!sessionId) {
        setDirectory(undefined)
        setModelSnapshot(WXP_EMPTY_MODEL_STATE)
        return undefined
      }
      const next = bridge.modelDirectory(sessionId)
      setDirectory(next)
      if (!next) {
        setModelSnapshot(WXP_EMPTY_MODEL_STATE)
        return undefined
      }
      const update = () => setModelSnapshot(next.store.getSnapshot())
      update()
      const stop = next.store.subscribe(update)
      try { Promise.resolve(next.load()).catch(() => {}) } catch (_) { /* 错误通过 store 暴露 */ }
      return stop
    }, [bridge, sessionId])

    React.useEffect(() => {
      if (!optimisticModel) return undefined
      if (wxpSameSelection(modelSnapshot.current, optimisticModel)) {
        setOptimisticModel(null)
        return undefined
      }
      const timer = setTimeout(() => { if (aliveRef.current) setOptimisticModel(null) }, 2000)
      return () => clearTimeout(timer)
    }, [optimisticModel, modelSnapshot.current])

    if (!target) return null

    const items = snapshot.items ?? []
    const defaultName = tt('heroOptions.defaultName')
    const rows = items.map((workspace) => {
      const title = typeof workspace.title === 'string' ? workspace.title.trim() : ''
      return {
        id: workspace.workspaceId,
        label: title === '' ? (workspace.path || workspace.workspaceId) : (title === 'default-workspace' ? defaultName : title),
        path: workspace.path || '',
      }
    })
    const suffixes = wxpDistinguishingSuffixes(rows)

    const keepFocus = (event) => {
      if (event.button === 0) event.preventDefault()
    }

    const startSwitch = (workspaceId) => {
      if (busy || switching) return
      if (workspaceId === selectedId) return
      setError(null)
      const fromSessionId = sessionId ?? wxpDomSessionId()
      const hint = {
        ...(selectedPreset !== undefined ? { presetId: selectedPreset } : {}),
        ...(optimisticModel ?? modelSnapshot.current
          ? { model: optimisticModel ?? modelSnapshot.current }
          : {}),
      }
      setBusy(true)
      Promise.resolve(bridge.prepareWorkspaceSwitch(workspaceId, fromSessionId, hint))
        .catch((reason) => {
          console.warn('[dsh-efficient-ui] 准备切换工作区失败', reason)
        })
        .finally(() => {
          if (aliveRef.current) setBusy(false)
          onPick(workspaceId)
        })
    }

    // 新建项目通过宿主的目录选择与工作区控制器完成。
    const createWorkspace = () => {
      if (busy || switching) return
      setBusy(true)
      setError(null)
      Promise.resolve()
        .then(() => heroApi.pickDirectory())
        .then((path) => {
          if (!path) return undefined
          return heroApi.createWorkspace({ path })
        })
        .then((workspace) => {
          if (!workspace || !workspace.workspaceId) return undefined
          const fromSessionId = sessionId ?? wxpDomSessionId()
          const hint = {
            ...(selectedPreset !== undefined ? { presetId: selectedPreset } : {}),
            ...(optimisticModel ?? modelSnapshot.current
              ? { model: optimisticModel ?? modelSnapshot.current }
              : {}),
          }
          return Promise.resolve(bridge.prepareWorkspaceSwitch(workspace.workspaceId, fromSessionId, hint))
            .catch((reason) => console.warn('[dsh-efficient-ui] 准备切换工作区失败', reason))
            .then(() => { onPick(workspace.workspaceId) })
        })
        .catch((reason) => {
          if (aliveRef.current) {
            setError(tt('heroOptions.createFailed', { detail: reason instanceof Error ? reason.message : String(reason) }))
          }
        })
        .finally(() => { if (aliveRef.current) setBusy(false) })
    }

    const chooseMode = (id) => {
      if (modeBusy || switching) return
      setModeBusy(true)
      setModeError(null)
      Promise.resolve(bridge.selectPreset(sessionId, id)).then((result) => {
        if (!aliveRef.current) return
        if (result && result.ok) {
          setSelectedPreset(id)
        } else {
          setModeError(tt('heroOptions.modeFailed'))
        }
      }).finally(() => {
        if (aliveRef.current) setModeBusy(false)
      })
    }

    const models = []
    for (const group of modelSnapshot.groups ?? []) {
      for (const model of group.models ?? []) {
        models.push({
          providerId: group.id,
          modelId: model.id,
          name: model.name,
          group: group.name ?? group.id,
          reasoning: model.reasoning,
        })
      }
    }
    const modelNameCounts = new Map()
    for (const option of models) modelNameCounts.set(option.name, (modelNameCounts.get(option.name) ?? 0) + 1)
    const selectedModel = optimisticModel ?? modelSnapshot.current
    const modelLoading = (modelSnapshot.status === 'idle' || modelSnapshot.status === 'loading') && models.length === 0

    const chooseModel = (option) => {
      if (modelBusy || switching || sessionId === undefined) return
      const current = modelSnapshot.current
      const sameRoute = !!current && current.provider === option.providerId && current.model === option.modelId
      const reasoningEffort = sameRoute
        ? (current.reasoningEffort ?? option.reasoning?.defaultEffort)
        : option.reasoning?.defaultEffort
      const selection = {
        provider: option.providerId,
        model: option.modelId,
        ...(reasoningEffort === undefined ? {} : { reasoningEffort }),
      }
      setModelBusy(true)
      setModelError(null)
      Promise.resolve(bridge.selectModel(sessionId, selection)).then((result) => {
        if (!aliveRef.current) return
        if (result && result.ok) {
          setOptimisticModel(selection)
        } else {
          setModelError(tt('heroOptions.modelFailed'))
        }
      }).finally(() => {
        if (aliveRef.current) setModelBusy(false)
      })
    }

    const showWorkspace = flags.heroWorkspace !== false
    const showMode = flags.heroMode !== false
    const showModel = flags.heroModel !== false
    const state = snapshot.state
    const loading = items.length === 0 && state === 'loading'
    const failed = items.length === 0 && state === 'error'
    const locked = busy || switching || modeBusy || modelBusy

    return ReactDOM.createPortal(
      h(React.Fragment, null,
        h('style', { key: 'style' }, WXP_CSS),
        h('div', { key: 'host', className: 'wxp-host', ref: hostRef },
          h('section', {
            className: 'wxp-section',
            'aria-label': tt('heroOptions.sectionAria'),
            'data-dsh-workspace-expand': '',
          },
            h('ul', { className: 'wxp-list' + (showWorkspace ? '' : ' wxp-collapsed'), role: 'group', 'aria-label': tt('heroOptions.workspacesAria') },
              h('li', { className: 'wxp-label-item', 'aria-hidden': true },
                h('span', { className: 'wxp-label' }, tt('heroOptions.workspaces')),
              ),
              loading || failed ? null : rows.map((row) => {
                const selected = row.id === selectedId
                return h('li', { key: row.id, className: 'wxp-item' },
                  h('button', {
                    type: 'button',
                    className: 'wxp-chip',
                    'data-workspace-id': row.id,
                    'aria-pressed': selected ? 'true' : 'false',
                    disabled: locked,
                    title: row.path,
                    onMouseDown: keepFocus,
                    onClick: () => startSwitch(row.id),
                  },
                    wxpGlyph('folder-close-regular'),
                    h('span', { className: 'wxp-name' }, row.label),
                    suffixes.has(row.id)
                      ? h('span', { className: 'wxp-suffix' }, suffixes.get(row.id))
                      : null,
                    selected ? wxpGlyph('check-outline-regular', 'wxp-check') : null,
                  ),
                )
              }),
              h('li', { className: 'wxp-item' },
                h('button', {
                  type: 'button',
                  className: 'wxp-plus',
                  disabled: locked,
                  title: tt('heroOptions.create'),
                  'aria-label': tt('heroOptions.create'),
                  onMouseDown: keepFocus,
                  onClick: createWorkspace,
                },
                  busy ? h('span', { className: 'wxp-spin', 'aria-hidden': true }) : wxpGlyph('plus-outline-regular'),
                ),
              ),
            ),
            loading && showWorkspace
              ? h('p', { className: 'wxp-status', role: 'status' }, tt('heroOptions.loading'))
              : failed
                ? h('p', { className: 'wxp-status', role: 'status' }, tt('heroOptions.loadFailed'))
                : null,
            h('ul', { className: 'wxp-list' + (showMode ? '' : ' wxp-collapsed'), role: 'group', 'aria-label': tt('heroOptions.modeAria') },
              h('li', { className: 'wxp-label-item', 'aria-hidden': true },
                h('span', { className: 'wxp-label' }, tt('heroOptions.mode')),
              ),
              modes.map((option) => {
                const selected = option.id === selectedPreset
                return h('li', { key: option.id, className: 'wxp-item' },
                  h('button', {
                    type: 'button',
                    className: 'wxp-chip wxp-mode',
                    'aria-pressed': selected ? 'true' : 'false',
                    disabled: locked,
                    title: option.description || option.name,
                    onMouseDown: keepFocus,
                    onClick: () => chooseMode(option.id),
                  },
                    h('span', { className: 'wxp-name' }, option.name),
                  ),
                )
              }),
            ),
            h('ul', { className: 'wxp-list' + (showModel ? '' : ' wxp-collapsed'), role: 'group', 'aria-label': tt('heroOptions.modelAria') },
              h('li', { className: 'wxp-label-item', 'aria-hidden': true },
                h('span', { className: 'wxp-label' }, tt('heroOptions.model')),
              ),
              models.map((option) => {
                const duplicate = (modelNameCounts.get(option.name) ?? 0) > 1
                const suffix = duplicate ? (option.group || option.providerId) : ''
                const selected = !!selectedModel
                  && selectedModel.provider === option.providerId
                  && selectedModel.model === option.modelId
                return h('li', { key: option.providerId + '/' + option.modelId, className: 'wxp-item' },
                  h('button', {
                    type: 'button',
                    className: 'wxp-chip wxp-model',
                    'data-provider-id': option.providerId,
                    'data-model-id': option.modelId,
                    'aria-pressed': selected ? 'true' : 'false',
                    disabled: locked || sessionId === undefined,
                    title: option.name + (suffix ? ' · ' + suffix : ''),
                    onMouseDown: keepFocus,
                    onClick: () => chooseModel(option),
                  },
                    wxpGlyph('data-outline-regular'),
                    h('span', { className: 'wxp-name' }, option.name),
                    suffix ? h('span', { className: 'wxp-suffix' }, suffix) : null,
                    selected ? wxpGlyph('check-outline-regular', 'wxp-check') : null,
                  ),
                )
              }),
            ),
            modelLoading && showModel
              ? h('p', { className: 'wxp-status', role: 'status' }, tt('heroOptions.modelLoading'))
              : (!modelLoading && models.length === 0 && showModel)
                ? h('p', { className: 'wxp-status', role: 'status' }, tt('heroOptions.modelEmpty'))
                : null,

            error ? h('p', { className: 'wxp-error', role: 'alert' }, error) : null,
            modeError ? h('p', { className: 'wxp-error', role: 'alert' }, modeError) : null,
            modelError ? h('p', { className: 'wxp-error', role: 'alert' }, modelError) : null,
          ),
        ),
      ),
      target,
    )
  }

  return {
    name: 'dsh-efficient-ui/hero-options',
    inject: ['slots', 'locale', 'uiWorkspace', 'workspaces', 'sessions', 'remote', 'remote.agentPresets', 'remote.session'],
    apply(ctx) {
      const bridge = createHeroOptionsBridge(ctx)
      ctx.effect(() => {
        const stopSessions = ctx.sessions.list.subscribe(() => bridge.checkPending())
        const stopWorkspaces = ctx.workspaces.list.subscribe(() => bridge.checkPending())
        bridge.checkPending()
        return () => {
          stopSessions()
          stopWorkspaces()
          bridge.dispose()
        }
      }, 'dsh-efficient-ui: hero-options selection bridge')
      const heroApi = {
        pickDirectory: () => ctx.uiWorkspace.pickDirectory(),
        createWorkspace: (input) => ctx.workspaces.create(input),
      }
      const Seat = (props) => h(HeroOptionsSeat, { ...props, heroApi, bridge })
      ctx.slots.inject('conversation.hero.workspace', () => ctx.slots.register({
        name: 'conversation.hero.workspace',
        id: 'dsh-efficient-ui-hero-options',
        priority: -1000,
        locale: EFFICIENT_UI_NS,
      }, Seat))
    },
  }
}

/* dsh-efficient-ui —— 会话标题完整显示模块
 *
 * 宿主把当前会话标题的 .crumb 固定为 220px，远处就会提前出现省略号。
 * 这里解除固定上限，让标题占满剩余宽度；只有真的放不下时才由宿主原有的
 * text-overflow:ellipsis 收尾。同时给标题补原生 title 提示，并在点击时
 * 弹出完整标题浮层（长标题可以逐字阅读，而不必拖动窗口）。
 */
function createTitleExpandModule(require, t) {
  const CSS = `
/* 宿主类名形如 hash_crumb：只认语义后缀，构建升级换哈希也不会失效。 */
header [class*="_crumb"] { max-width: none !important; min-width: 0 !important; }
header [class*="_crumbCurrent"].eu-title-truncated {
  cursor: pointer !important;
  text-decoration: underline dotted;
  text-underline-offset: 3px;
}
.eu-title-popup{
  position:fixed;z-index:2147483000;box-sizing:border-box;
  max-width:min(560px,calc(100vw - 24px));
  padding:8px 12px;border-radius:var(--dsw-radius-md,8px);
  border:0.5px solid var(--dsw-alias-border-l3,rgba(128,128,128,.4));
  background:var(--dsw-alias-bg-layer-3,#252525);
  color:var(--dsw-alias-label-primary,#eee);
  box-shadow:0 8px 24px rgba(0,0,0,.35);
  font-size:14px;line-height:1.5;white-space:normal;word-break:break-word;
}
`

  return {
    inject: ['sessions'],
    apply(ctx) {
      let popup = null
      let outsideHandler = null
      let escapeHandler = null

      function closePopup() {
        if (outsideHandler) {
          document.removeEventListener('pointerdown', outsideHandler)
          outsideHandler = null
        }
        if (escapeHandler) {
          document.removeEventListener('keydown', escapeHandler)
          escapeHandler = null
        }
        if (popup) {
          popup.remove()
          popup = null
        }
      }

      function openPopup(el) {
        closePopup()
        const text = (el.textContent || '').trim()
        if (!text) return
        popup = document.createElement('div')
        popup.className = 'eu-title-popup'
        popup.setAttribute('role', 'dialog')
        popup.setAttribute('aria-label', t('header.fullTitle'))
        popup.textContent = text
        document.body.appendChild(popup)
        const rect = el.getBoundingClientRect()
        const left = Math.max(8, Math.min(rect.left, window.innerWidth - popup.offsetWidth - 8))
        popup.style.left = left + 'px'
        popup.style.top = (rect.bottom + 8) + 'px'
        outsideHandler = (event) => {
          if (popup && popup.contains(event.target)) return
          if (event.target === el) return
          closePopup()
        }
        escapeHandler = (event) => { if (event.key === 'Escape') closePopup() }
        setTimeout(() => {
          document.addEventListener('pointerdown', outsideHandler)
          document.addEventListener('keydown', escapeHandler)
        }, 0)
      }

      function enhance() {
        const nodes = document.querySelectorAll('header [class*="_crumbCurrent"]')
        for (const el of nodes) {
          const text = (el.textContent || '').trim()
          if (text) el.setAttribute('title', text)
          // 只有真的被裁掉时才给出「可点开看全文」的视觉提示。
          const truncated = el.scrollWidth > el.clientWidth + 1
          el.classList.toggle('eu-title-truncated', truncated)
          if (el.getAttribute('data-eu-title-enhanced') === '1') continue
          el.setAttribute('data-eu-title-enhanced', '1')
          el.addEventListener('click', (event) => {
            event.preventDefault()
            event.stopPropagation()
            openPopup(el)
          })
        }
      }

      ctx.effect(() => {
        const style = document.createElement('style')
        style.id = 'dsh-eu-title-expand'
        style.textContent = CSS
        document.head.appendChild(style)
        const observer = typeof MutationObserver === 'undefined' ? null : new MutationObserver(enhance)
        if (observer) observer.observe(document.body, { childList: true, subtree: true })
        enhance()
        return () => {
          if (observer) observer.disconnect()
          closePopup()
          style.remove()
          for (const el of document.querySelectorAll('[data-eu-title-enhanced]')) {
            el.removeAttribute('data-eu-title-enhanced')
            el.classList.remove('eu-title-truncated')
          }
        }
      }, 'dsh-efficient-ui: title expand styles')

      ctx.effect(() => {
        if (!ctx.sessions || !ctx.sessions.list || typeof ctx.sessions.list.subscribe !== 'function') return
        return ctx.sessions.list.subscribe(enhance)
      }, 'dsh-efficient-ui: title expand session sync')
    },
  }
}

/**
 * 高效UI插件 —— 设置页面与导航图标。
 * 使用宿主主题 token，不依赖任何 Harness Client 包；页面以卡片列表展示每个功能开关。
 */
function createEfficientUISettings(React, store, t) {
  const h = React.createElement

  const CSS = `
.eu-page{display:flex;flex-direction:column;gap:20px;width:100%;min-width:0;box-sizing:border-box;padding:8px 0 24px;color:var(--dsw-alias-label-primary)}
.eu-head{display:flex;flex-direction:column;gap:4px;min-width:0}
.eu-title{margin:0;font-size:18px;line-height:28px;font-weight:500;color:var(--dsw-alias-label-primary)}
.eu-subtitle{margin:0;font-size:13px;line-height:22px;color:var(--dsw-alias-label-secondary)}
.eu-alert{margin:0;padding:10px 12px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-label-primary);font-size:12px;line-height:20px}
.eu-list{display:flex;flex-direction:column;gap:10px;min-width:0}
.eu-card{display:flex;align-items:center;gap:16px;min-width:0;box-sizing:border-box;padding:14px 16px;border:0.5px solid var(--dsw-alias-settings-card-stroke);border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-settings-card-fill)}
.eu-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.eu-card-title{margin:0;font-size:14px;line-height:22px;font-weight:500;color:var(--dsw-alias-label-primary)}
.eu-card-desc{margin:0;font-size:12px;line-height:20px;color:var(--dsw-alias-label-secondary)}
.eu-card-error{margin:4px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-error)}
.eu-switch{box-sizing:border-box;position:relative;flex:0 0 auto;width:36px;height:20px;padding:2px;border:0;border-radius:999px;corner-shape:round;background:var(--dsw-alias-border-l3);cursor:pointer}
.eu-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary)}
.eu-switch:disabled{cursor:default;opacity:.5}
.eu-switch:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.eu-switch-thumb{display:block;width:16px;height:16px;border-radius:50%;corner-shape:round;background:var(--dsw-alias-switch-thumb);transition:transform 120ms ease}
.eu-switch[aria-checked="true"] .eu-switch-thumb{background:var(--dsw-alias-label-primary-foreground);transform:translateX(16px)}
@media (prefers-reduced-motion:reduce){.eu-switch-thumb{transition:none}}
`

  function SettingsPage(props) {
    const tr = props && typeof props.t === 'function' ? props.t : t
    const state = React.useSyncExternalStore(store.subscribe, store.getSnapshot)
    const storageError = state._storageError
    const errors = state._errors || {}
    const errorText = (error) => {
      if (!error) return null
      if (typeof error === 'string') return tr(error)
      const detail = error.detail === undefined || error.detail === null ? undefined : String(error.detail)
      return tr(error.key, detail === undefined ? undefined : { detail })
    }
    return h('div', { className: 'eu-page', 'data-testid': 'dsh-efficient-ui-settings' },
      h('style', { key: 'css' }, CSS),
      h('header', { key: 'head', className: 'eu-head' },
        h('h2', { key: 'title', className: 'eu-title' }, tr('settings.title')),
        h('p', { key: 'subtitle', className: 'eu-subtitle' }, tr('settings.subtitle')),
      ),
      storageError
        ? h('p', { key: 'alert', role: 'alert', className: 'eu-alert' }, errorText(storageError))
        : null,
      h('div', { key: 'list', className: 'eu-list' },
        store.FEATURES.map((feature) => {
          const checked = state[feature.id] !== false
          const titleId = 'eu-title-' + feature.id
          const descId = 'eu-desc-' + feature.id
          const error = errorText(errors[feature.id])
          const title = tr('feature.' + feature.id + '.title')
          const description = tr('feature.' + feature.id + '.description')
          return h('section', { key: feature.id, className: 'eu-card', 'data-feature': feature.id },
            h('div', { key: 'text', className: 'eu-text' },
              h('h3', { key: 'title', id: titleId, className: 'eu-card-title' }, title),
              h('p', { key: 'desc', id: descId, className: 'eu-card-desc' }, description),
              error
                ? h('p', { key: 'error', role: 'alert', className: 'eu-card-error' }, error)
                : null,
            ),
            h('button', {
              key: 'switch',
              type: 'button',
              role: 'switch',
              className: 'eu-switch',
              'aria-checked': checked ? 'true' : 'false',
              'aria-labelledby': titleId,
              'aria-describedby': descId,
              'data-feature-switch': feature.id,
              onClick: () => { store.set(feature.id, !checked) },
            }, h('span', { key: 'thumb', className: 'eu-switch-thumb', 'aria-hidden': 'true' })),
          )
        }),
      ),
    )
  }

  function SettingsIcon(props) {
    const size = props && Number.isFinite(props.size) ? props.size : 16
    return h('svg', {
      width: size, height: size, viewBox: '0 0 16 16', fill: 'none',
      stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round',
      'aria-hidden': true,
    },
      h('path', { key: 'a', d: 'M2.5 4h6M11 4h2.5' }),
      h('circle', { key: 'b', cx: 9.5, cy: 4, r: 1.5 }),
      h('path', { key: 'c', d: 'M2.5 8h2.5M7 8h6.5' }),
      h('circle', { key: 'd', cx: 6, cy: 8, r: 1.5 }),
      h('path', { key: 'e', d: 'M2.5 12h6M11 12h2.5' }),
      h('circle', { key: 'f', cx: 9.5, cy: 12, r: 1.5 }),
    )
  }

  return { SettingsPage, SettingsIcon }
}

/**
 * 高效UI插件 —— Client 主入口。
 *
 * 各功能是一个独立的 Cordis 子插件（位于 src/modules），
 * 开关状态由 localStorage 保存；切换开关时即时挂载或卸载对应子插件。
 * 设置页面注册到宿主 settings.section 槽位。
 */
function applyEfficientUI(ctx, require) {
  const t = registerEfficientUILocale(ctx)
  const store = createEfficientUIStore()

  const MODULES = [
    { id: 'left-align', plugin: { ...createLeftAlignModule(require, t, store), name: 'dsh-efficient-ui/left-align' } },
    { id: 'layout-memory', plugin: { ...createLayoutMemoryModule(require), name: 'dsh-efficient-ui/layout-memory' } },
    { id: 'rightbar-remember', plugin: { ...createRightbarRememberModule(require), name: 'dsh-efficient-ui/rightbar-remember' } },
    { id: 'session-recent', plugin: { ...createSessionRecencyModule(require, t), name: 'dsh-efficient-ui/session-recent' } },
    { id: 'hero-options', plugin: { ...createHeroOptionsModule(require, t, store), name: 'dsh-efficient-ui/hero-options' } },
    { id: 'title-expand', plugin: { ...createTitleExpandModule(require, t), name: 'dsh-efficient-ui/title-expand' } },
  ]

  const fibers = new Map()

  function reportFailure(mod, fiber) {
    Promise.resolve(fiber).then(() => {
      if (fibers.get(mod.id) !== fiber) return
      // FiberState.FAILED === 3
      if (fiber.state === 3) store.setModuleError(mod.id, { key: 'error.moduleStartFailed' })
      else store.setModuleError(mod.id, null)
    }).catch((error) => {
      if (fibers.get(mod.id) === fiber) {
        store.setModuleError(mod.id, { key: 'error.moduleStartFailedDetail', detail: String(error?.message ?? error) })
      }
    })
  }

  function syncModules() {
    for (const mod of MODULES) {
      const enabled = store.isEnabled(mod.id)
      const fiber = fibers.get(mod.id)
      if (enabled && fiber === undefined) {
        try {
          const created = ctx.plugin(mod.plugin)
          fibers.set(mod.id, created)
          reportFailure(mod, created)
        } catch (error) {
          console.error('[dsh-efficient-ui] 启用模块失败：' + mod.id, error)
          store.setModuleError(mod.id, { key: 'error.moduleStartFailedDetail', detail: String(error?.message ?? error) })
        }
      } else if (!enabled && fiber !== undefined) {
        fibers.delete(mod.id)
        store.setModuleError(mod.id, null)
        try {
          const result = fiber.dispose()
          if (result && typeof result.catch === 'function') result.catch((error) => {
            console.warn('[dsh-efficient-ui] 停用模块出错：' + mod.id, error)
          })
        } catch (error) {
          console.warn('[dsh-efficient-ui] 停用模块出错：' + mod.id, error)
        }
      }
    }
  }

  ctx.effect(() => {
    const unsubscribe = store.subscribe(syncModules)
    syncModules()
    return () => {
      unsubscribe()
      for (const fiber of fibers.values()) {
        try { fiber.dispose() } catch (_) { /* ignore */ }
      }
      fibers.clear()
      store.dispose()
    }
  }, 'dsh-efficient-ui: feature modules')

  const { SettingsPage, SettingsIcon } = createEfficientUISettings(React, store, t)

  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'dsh-efficient-ui',
    order: 35,
    label: () => t('settings.label'),
    locale: EFFICIENT_UI_NS,
  }, SettingsPage))

  ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
    name: 'settings.section.icon',
    id: 'dsh-efficient-ui',
  }, SettingsIcon))
}

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        applyEfficientUI(ctx, require)
      },
    }
  },
})
