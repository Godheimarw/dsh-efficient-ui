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
