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
    { id: 'workspace-badge', plugin: { ...createWorkspaceBadgeModule(require, t), name: 'dsh-efficient-ui/workspace-badge' } },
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
