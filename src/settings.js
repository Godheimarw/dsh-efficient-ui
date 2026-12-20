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
