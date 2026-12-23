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
