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
