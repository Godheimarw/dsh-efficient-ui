/**
 * 高效UI插件 —— 新会话选项展开模块。
 *
 * 在新会话首页把工作区、模式和模型选择全部展开成紧凑胶囊，放在输入框正上方，
 * 替换原本的工作区/模式下拉菜单。三行的显隐由设置页的独立开关控制。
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
/* 探测隐藏的模式菜单时，绝不把它显示出来。 */
html[data-wxp-probe] [role="menu"]{display:none!important}
html[data-wxp-model-probe] [role="menu"],
html[data-wxp-model-probe] [role="searchbox"],
html[data-wxp-model-probe] [role="group"][class*="_menu"]{display:none!important}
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

  const wxpWait = (ms) => new Promise(resolve => setTimeout(resolve, ms))

  function wxpPresetTrigger() {
    return document.querySelector('[data-phase="hero"] [data-slot="conversation.hero.agentPreset"] button[aria-haspopup="menu"]')
  }

  function wxpPresetMenuItems() {
    for (const menu of document.querySelectorAll('[role="menu"]')) {
      const items = Array.from(menu.querySelectorAll('[role="menuitem"]'))
      if (items.some(item => item.querySelector('[class*="_itemName"]'))) return items
    }
    return []
  }

  function wxpReadPresetOptions(items) {
    return items.map((item) => {
      const nameEl = item.querySelector('[class*="_itemName"]')
      const descEl = item.querySelector('[class*="_itemDesc"]')
      const selected = String(item.className).includes('selected') || !!item.querySelector('svg')
      return {
        name: (nameEl?.textContent ?? item.textContent ?? '').trim(),
        desc: (descEl?.textContent ?? '').trim(),
        selected,
      }
    })
  }

  let wxpPresetQueue = Promise.resolve()

  /** 串行执行宿主模式菜单操作；菜单打开期间用属性隐藏，避免闪一下下拉。 */
  function wxpWithPresetMenu(task) {
    const serialize = (fn) => {
      const run = wxpPresetQueue.then(fn, fn)
      wxpPresetQueue = run.catch(() => {})
      return run
    }
    return serialize(async () => {
      const trigger = wxpPresetTrigger()
      if (!trigger) return { ok: false, reason: 'no-trigger' }
      document.documentElement.setAttribute('data-wxp-probe', '')
      const shouldOpen = trigger.getAttribute('aria-expanded') !== 'true'
      try {
        if (shouldOpen) trigger.click()
        let items = []
        for (let i = 0; i < 40 && items.length === 0; i++) {
          await wxpWait(16)
          items = wxpPresetMenuItems()
        }
        if (items.length === 0) return { ok: false, reason: 'no-items' }
        return await task(items)
      } finally {
        const currentTrigger = wxpPresetTrigger()
        if (currentTrigger && currentTrigger.getAttribute('aria-expanded') === 'true') currentTrigger.click()
        await wxpWait(30)
        document.documentElement.removeAttribute('data-wxp-probe')
      }
    }).catch((reason) => ({ ok: false, reason: reason instanceof Error ? reason.message : String(reason) }))
  }

  function wxpProbePresets() {
    return wxpWithPresetMenu(async (items) => ({ ok: true, options: wxpReadPresetOptions(items) }))
  }

  function wxpChoosePreset(index) {
    return wxpWithPresetMenu(async (items) => {
      const item = items[index]
      if (!item) return { ok: false, reason: 'missing-item' }
      item.click()
      await wxpWait(80)
      return { ok: true }
    })
  }


  /** 模型触发按钮：沿用宿主 composer 的选择模型入口。 */
  function wxpModelTrigger() {
    return document.querySelector('[data-phase="hero"] button[aria-haspopup="menu"][aria-label*="选择模型"]')
      ?? document.querySelector('[data-phase="hero"] button[aria-haspopup="menu"][aria-label*="Model"]')
      ?? null
  }

  /** 根菜单里包含 data-model-id 的那一项就是「模型」子菜单入口。 */
  function wxpModelRootCell() {
    for (const menu of document.querySelectorAll('[role="menu"]')) {
      const cell = Array.from(menu.querySelectorAll('[role="menuitem"]'))
        .find(item => item.querySelector('[data-model-id]'))
      if (cell) return cell
    }
    return null
  }

  /** 模型子菜单的选项；el 仅用于同一浏览器任务内点击，不进入 React 状态。 */
  function wxpModelOptions() {
    for (const menu of document.querySelectorAll('[role="menu"]')) {
      const radios = Array.from(menu.querySelectorAll('[role="menuitemradio"]'))
      if (radios.length === 0) continue
      return radios.map((radio) => {
        const idEl = radio.querySelector('[data-model-id]')
        const providerEl = radio.querySelector('[data-provider-id]')
        const group = radio.closest('[role="group"]')
        const heading = group?.querySelector('[data-menu-group-heading]')
        return {
          name: (radio.getAttribute('title') || radio.textContent || '').trim(),
          providerId: (providerEl?.getAttribute('data-provider-id') ?? idEl?.getAttribute('data-provider-id') ?? ''),
          modelId: (idEl?.getAttribute('data-model-id') ?? ''),
          group: (heading?.textContent ?? '').trim(),
          selected: radio.getAttribute('aria-checked') === 'true',
          el: radio,
        }
      })
    }
    return []
  }

  /** 与模式探测共用队列，避免两个浮层同时打开互相干扰。 */

  /** 串行执行宿主模型菜单操作；探测期间隐藏浮层，避免闪烁。 */
  function wxpWithModelMenu(task) {
    const serialize = (fn) => {
      const run = wxpPresetQueue.then(fn, fn)
      wxpPresetQueue = run.catch(() => {})
      return run
    }
    return serialize(async () => {
      const trigger = wxpModelTrigger()
      if (!trigger) return { ok: false, reason: 'no-trigger' }
      document.documentElement.setAttribute('data-wxp-model-probe', '')
      const shouldOpen = trigger.getAttribute('aria-expanded') !== 'true'
      try {
        if (shouldOpen) trigger.click()
        let cell = null
        for (let i = 0; i < 40 && cell === null; i++) {
          await wxpWait(16)
          cell = wxpModelRootCell()
        }
        if (!cell) return { ok: false, reason: 'no-model-cell' }
        cell.click()
        let options = []
        for (let i = 0; i < 40 && options.length === 0; i++) {
          await wxpWait(16)
          options = wxpModelOptions()
        }
        if (options.length === 0) return { ok: false, reason: 'no-options' }
        return await task(options)
      } finally {
        const current = wxpModelTrigger()
        if (current && current.getAttribute('aria-expanded') === 'true') current.click()
        await wxpWait(30)
        document.documentElement.removeAttribute('data-wxp-model-probe')
      }
    }).catch((reason) => ({ ok: false, reason: reason instanceof Error ? reason.message : String(reason) }))
  }

  function wxpProbeModels() {
    return wxpWithModelMenu(async (options) => ({
      ok: true,
      options: options.map(({ name, providerId, modelId, group, selected }) => ({ name, providerId, modelId, group, selected })),
    }))
  }

  function wxpChooseModel(providerId, modelId) {
    return wxpWithModelMenu(async (options) => {
      const target = options.find(o => o.providerId === providerId && o.modelId === modelId)
      if (!target) return { ok: false, reason: 'missing-option' }
      target.el.click()
      await wxpWait(120)
      return { ok: true }
    })
  }

  function HeroOptionsSeat(props) {
    const { useWorkspaces, selectedId, onPick, heroApi } = props
    const tt = typeof props.t === 'function' ? props.t : t
    const snapshot = useWorkspaces((state) => state)
    const [target, setTarget] = React.useState(null)
    const [busy, setBusy] = React.useState(false)
    const [error, setError] = React.useState(null)
    const [modes, setModes] = React.useState([])
    const [modeBusy, setModeBusy] = React.useState(false)
    const [modeError, setModeError] = React.useState(null)
    const [models, setModels] = React.useState([])
    const [modelBusy, setModelBusy] = React.useState(false)
    const [modelLoading, setModelLoading] = React.useState(true)
    const [modelError, setModelError] = React.useState(null)
    const [flags, setFlags] = React.useState(() => heroStore ? heroStore.getSnapshot() : {})
    const aliveRef = React.useRef(true)
    const hostRef = React.useRef(null)

    React.useEffect(() => {
      const sync = () => setTarget((current) => {
        const next = wxpFindHeroHost(document)
        return next === current ? current : next
      })
      sync()
      const observer = new MutationObserver(sync)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-phase'],
      })
      return () => observer.disconnect()
    }, [])

    React.useLayoutEffect(() => {
      if (!target) return undefined
      target.setAttribute('data-wxp-expanded', '')
      return () => { target.removeAttribute('data-wxp-expanded') }
    }, [target])

    // 宿主的 composer 插槽经 display:contents 包装，flex order 无法把它放到输入框前面；
    // 直接把本插件的节点插到 composer bar 之前。
    React.useLayoutEffect(() => {
      if (!target) return
      const host = hostRef.current
      if (!host || host.parentElement !== target) return
      const bar = Array.from(target.children)
        .find(el => el.getAttribute('data-slot') === 'conversation.composer.bar')
      if (bar && host.nextElementSibling !== bar) target.insertBefore(host, bar)
    })

    React.useEffect(() => () => {
      aliveRef.current = false
    }, [])

    const refreshModes = React.useCallback((attempt = 0) => {
      Promise.resolve(wxpProbePresets()).then((result) => {
        if (!aliveRef.current) return
        if (result && result.ok && result.options.length > 0) {
          setModes(result.options)
          setModeError(null)
          return
        }
        if (attempt < 8) {
          setTimeout(() => {
            if (aliveRef.current) refreshModes(attempt + 1)
          }, 350)
        }
      })
    }, [])

    React.useEffect(() => {
      refreshModes(0)
    }, [refreshModes, selectedId])

    React.useEffect(() => {
      if (!heroStore) return undefined
      return heroStore.subscribe(() => setFlags(heroStore.getSnapshot()))
    }, [])

    const refreshModels = React.useCallback((attempt = 0) => {
      Promise.resolve(wxpProbeModels()).then((result) => {
        if (!aliveRef.current) return
        if (result && result.ok && result.options.length > 0) {
          setModels(result.options)
          setModelError(null)
          setModelLoading(false)
          return
        }
        if (attempt < 8) {
          setTimeout(() => { if (aliveRef.current) refreshModels(attempt + 1) }, 350)
        } else {
          setModelLoading(false)
        }
      })
    }, [])

    React.useEffect(() => { refreshModels(0) }, [refreshModels])

    const chooseMode = (index) => {
      if (modeBusy) return
      setModeBusy(true)
      setModeError(null)
      Promise.resolve(wxpChoosePreset(index)).then((result) => {
        if (!aliveRef.current) return
        if (result && result.ok) {
          setModes(previous => previous.map((option, i) => ({
            ...option,
            selected: i === index,
          })))
          setTimeout(() => { if (aliveRef.current) refreshModes(0) }, 400)
        } else {
          setModeError(tt('heroOptions.modeFailed'))
        }
      }).finally(() => {
        if (aliveRef.current) setModeBusy(false)
      })
    }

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

    // 新建项目通过宿主的目录选择与工作区控制器完成。
    const createWorkspace = () => {
      if (busy) return
      setBusy(true)
      setError(null)
      Promise.resolve()
        .then(() => heroApi.pickDirectory())
        .then((path) => {
          if (!path) return undefined
          return heroApi.createWorkspace({ path })
        })
        .then((workspace) => {
          if (workspace && workspace.workspaceId) onPick(workspace.workspaceId)
        })
        .catch((reason) => {
          if (aliveRef.current) {
            setError(tt('heroOptions.createFailed', { detail: reason instanceof Error ? reason.message : String(reason) }))
          }
        })
        .finally(() => { if (aliveRef.current) setBusy(false) })
    }


    const chooseModel = (option) => {
      if (modelBusy) return
      setModelBusy(true)
      setModelError(null)
      Promise.resolve(wxpChooseModel(option.providerId, option.modelId)).then((result) => {
        if (!aliveRef.current) return
        if (result && result.ok) {
          setModels(previous => previous.map(o => ({
            ...o,
            selected: o.providerId === option.providerId && o.modelId === option.modelId,
          })))
          setTimeout(() => { if (aliveRef.current) refreshModels(0) }, 400)
        } else {
          setModelError(tt('heroOptions.modelFailed'))
        }
      }).finally(() => { if (aliveRef.current) setModelBusy(false) })
    }

    const showWorkspace = flags.heroWorkspace !== false
    const showMode = flags.heroMode !== false
    const showModel = flags.heroModel !== false
    const state = snapshot.state
    const loading = items.length === 0 && state === 'loading'
    const failed = items.length === 0 && state === 'error'
    const modelNameCounts = new Map()
    for (const option of models) modelNameCounts.set(option.name, (modelNameCounts.get(option.name) ?? 0) + 1)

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
                    disabled: busy,
                    title: row.path,
                    onClick: () => {
                      if (busy) return
                      setError(null)
                      onPick(row.id)
                    },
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
                  disabled: busy,
                  title: tt('heroOptions.create'),
                  'aria-label': tt('heroOptions.create'),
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
              modes.map((option, index) => h('li', { key: index, className: 'wxp-item' },
                h('button', {
                  type: 'button',
                  className: 'wxp-chip wxp-mode',
                  'aria-pressed': option.selected ? 'true' : 'false',
                  disabled: modeBusy,
                  title: option.desc || option.name,
                  onClick: () => chooseMode(index),
                },
                  h('span', { className: 'wxp-name' }, option.name),
                ),
              )),
            ),
            h('ul', { className: 'wxp-list' + (showModel ? '' : ' wxp-collapsed'), role: 'group', 'aria-label': tt('heroOptions.modelAria') },
              h('li', { className: 'wxp-label-item', 'aria-hidden': true },
                h('span', { className: 'wxp-label' }, tt('heroOptions.model')),
              ),
              models.map((option) => {
                const duplicate = (modelNameCounts.get(option.name) ?? 0) > 1
                const suffix = duplicate ? (option.group || option.providerId) : ''
                const selected = !!option.selected
                return h('li', { key: option.providerId + '/' + option.modelId, className: 'wxp-item' },
                  h('button', {
                    type: 'button',
                    className: 'wxp-chip wxp-model',
                    'data-provider-id': option.providerId,
                    'data-model-id': option.modelId,
                    'aria-pressed': selected ? 'true' : 'false',
                    disabled: modelBusy,
                    title: option.name + (suffix ? ' · ' + suffix : ''),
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
          ),
        ),
      ),
      target,
    )
  }

  return {
    name: 'dsh-efficient-ui/hero-options',
    inject: ['slots', 'locale', 'uiWorkspace', 'workspaces'],
    apply(ctx) {
      const heroApi = {
        pickDirectory: () => ctx.uiWorkspace.pickDirectory(),
        createWorkspace: (input) => ctx.workspaces.create(input),
      }
      const Seat = (props) => h(HeroOptionsSeat, { ...props, heroApi })
      ctx.slots.inject('conversation.hero.workspace', () => ctx.slots.register({
        name: 'conversation.hero.workspace',
        id: 'dsh-efficient-ui-hero-options',
        priority: -1000,
        locale: EFFICIENT_UI_NS,
      }, Seat))
    },
  }
}
