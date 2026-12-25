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
