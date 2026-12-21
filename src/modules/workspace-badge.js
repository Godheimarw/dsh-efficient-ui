/* dsh-efficient-ui —— 当前会话工作区标签模块
 *
 * 在会话头部页签行的右侧空白处靠右显示当前会话所属工作区。
 * 工作区信息来自 Client 的 workspace / session 快照：先按 sessionIds 反查，
 * 子会话沿 parentId 上溯，最后再用 cwd 与工作区路径前缀兜底。
 */
function createWorkspaceBadgeModule(require, t) {
  const React = require('react')
  const h = React.createElement

  const CSS = `
/* titleRow 带 inline-size containment，可作为本标签的绝对定位参照。 */
header [class*="_titleRow"] { position: relative !important; }
.eu-ws-badge{
  position:absolute;right:0;top:100%;margin-top:10px;z-index:3;
  box-sizing:border-box;max-width:min(360px,55vw);
  padding:2px 8px;border-radius:var(--dsw-radius-sm,6px);
  background:var(--dsw-alias-bg-layer-2,rgba(255,255,255,.06));
  color:var(--dsw-alias-label-secondary,#aaa);
  font-size:12px;line-height:18px;font-weight:400;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  user-select:text;
}
@container (max-width: 420px){ .eu-ws-badge{ display:none; } }
`

  function resolveTitle(sessionId, wsState, sessionState) {
    if (!sessionId) return ''
    const items = (wsState && wsState.items) || []
    const rows = (sessionState && sessionState.byId) || {}
    const seen = new Set()
    let cursor = sessionId
    while (cursor && !seen.has(cursor)) {
      seen.add(cursor)
      const byMembership = items.find((ws) => (ws.sessionIds || []).includes(cursor))
      if (byMembership) return byMembership.title || byMembership.workspaceId || ''
      const row = rows[cursor]
      if (row && typeof row.cwd === 'string' && row.cwd) {
        const byPath = items.find((ws) => typeof ws.path === 'string' && ws.path && row.cwd.indexOf(ws.path) === 0)
        if (byPath) return byPath.title || byPath.workspaceId || ''
      }
      cursor = row && row.parentId ? row.parentId : undefined
    }
    return ''
  }

  function Badge(props) {
    const services = props.services
    if (!services) return null
    const workspaces = React.useSyncExternalStore(services.workspaces.subscribe, services.workspaces.getSnapshot)
    const sessions = React.useSyncExternalStore(services.sessions.subscribe, services.sessions.getSnapshot)
    const sessionId = props.sessionId || findSessionIdInDom()
    const title = resolveTitle(sessionId, workspaces, sessions)
    if (!title) return null
    const label = t('header.workspace')
    return h('span', {
      className: 'eu-ws-badge',
      title: label + '：' + title,
      'data-eu-workspace': title,
    }, label + '：' + title)
  }

  /** 插槽不总会透传 sessionId，用头部现有按钮的 id 兜底取当前会话。 */
  function findSessionIdInDom() {
    const button = document.querySelector('[data-session-panel-toggle]')
    if (!button) return ''
    const id = button.id || ''
    const prefix = 'dsh-session-panel-toggle-'
    return id.startsWith(prefix) ? id.slice(prefix.length) : ''
  }

  return {
    inject: ['slots', 'workspaces', 'sessions'],
    apply(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style')
        style.id = 'dsh-eu-workspace-badge'
        style.textContent = CSS
        document.head.appendChild(style)
        return () => { style.remove() }
      }, 'dsh-efficient-ui: workspace badge styles')

      const services = {
        workspaces: {
          subscribe: (listener) => ctx.workspaces.list.subscribe(listener),
          getSnapshot: () => ctx.workspaces.list.getSnapshot(),
        },
        sessions: {
          subscribe: (listener) => ctx.sessions.list.subscribe(listener),
          getSnapshot: () => ctx.sessions.list.getSnapshot(),
        },
      }
      const Component = (props) => {
        return h(Badge, { ...props, services })
      }
      ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
        name: 'conversation.session.header.utilities',
        id: 'dsh-efficient-ui-workspace-badge',
        order: 200,
        locale: EFFICIENT_UI_NS,
      }, Component))
    },
  }
}
