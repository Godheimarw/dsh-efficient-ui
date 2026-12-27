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
