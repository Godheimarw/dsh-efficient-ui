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
    { id: 'workspace-badge' },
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
