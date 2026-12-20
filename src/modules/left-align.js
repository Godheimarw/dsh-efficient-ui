/* dsh-left-chat client extracted into a toggleable module */
function createLeftAlignModule(require, t) {

    const React = require('react')
    const ACTIVE = ':is([data-phase="active"], [data-content-phase="active"])'

    /**
     * 自检开关：把「输入框卡片 vs 消息列」的实测偏差写进窗口标题，
     * 方便在没有 devtools 的桌面端里核对，不用截图。验收通过后置 false。
     */
    const DEBUG = false

    /** 读取内容宽偏好（--dsh-chat-content-width / codex-ui --dcu-chat-content-width） */
    function readContentWidth(start, fallback) {
      let w = 0
      for (let n = start; n && !w; n = n.parentElement) {
        const cs = getComputedStyle(n)
        w =
          parseFloat(cs.getPropertyValue('--dsh-chat-content-width')) ||
          parseFloat(cs.getPropertyValue('--dcu-chat-content-width')) || 0
      }
      return w || fallback || 640
    }

    /**
     * 镜像留白：列左缘到分割线的距离 = 左侧栏内容右缘到分割线的窄间距。
     * - 云母悬浮（data-dsh-glass-float）：侧栏卡片右缘 → 分割线（约 12px）；
     * - 平铺卡片（compat / 默认）：侧栏内容（会话行 / scrollRegion）右缘 → 分割线（约 8px）。
     * 侧栏收起 / 抽屉模式量不到有效间距时退回宿主 40px 内边距。
     */
    function measureSidebarGap(paneLeft, hostPad) {
      let gap = hostPad
      const sidebarCol = document.querySelector('[class*="_sidebarCol"]')
      if (sidebarCol) {
        const sr = sidebarCol.getBoundingClientRect()
        if (sr.width > 0 && sr.height > 0) {
          let edge = sr.right
          if (!document.documentElement.hasAttribute('data-dsh-glass-float')) {
            const row =
              sidebarCol.querySelector('[data-row-key]') ||
              sidebarCol.querySelector('[class*="scrollRegion"]')
            if (row) {
              const rr = row.getBoundingClientRect()
              if (rr.width > 0 && rr.height > 0 && rr.right <= sr.right + 1) edge = rr.right
            }
          }
          const narrow = paneLeft - edge
          if (narrow >= 0 && narrow <= 64) gap = narrow
        }
      }
      return gap
    }

    /**
     * 计算会话列的目标矩形 [left, right]：
     *   左缘 = 窗格左缘 + 镜像窄间距
     *   宽度 = min(用户内容宽, 窗格右侧可用宽度 - 右安全间距)
     * 右侧栏打开把中间列压窄时（宿主原本会把列压到比内容宽小很多、还在右边留一大块
     * 空白），这里让列向窗格两侧填满到小间距，右侧栏拖动变宽时列保持撑满、右侧留白
     * 只有镜像间距大小；用户把列宽拖到内容宽上限后才留出右侧剩余空间。
     */
    function columnGeometry(pane, contentW, hostPad) {
      const paneRect = pane.getBoundingClientRect()
      const paneLeft = paneRect.left
      const gap = measureSidebarGap(paneLeft, hostPad)
      const left = paneLeft + gap
      // 滑块（滚动条）右侧不留白：滚动容器贴到右侧栏分割线。
      const marginRight = 0
      const curMr = parseFloat(pane.style.getPropertyValue('margin-right'))
      if (!(Number.isFinite(curMr) && Math.abs(curMr - marginRight) <= 0.1)) {
        lcSet(pane, 'margin-right', marginRight.toFixed(2) + 'px', 'important')
      }
      // 滑块（滚动条）左侧留出镜像窄间距大小的空白：
      // 滚动容器的 padding-right 就是内容与滚动条之间的间隙。
      const paddingRight = gap >= 0 && gap <= 24 ? gap : 8
      const curPr = parseFloat(pane.style.getPropertyValue('padding-right'))
      if (!(Number.isFinite(curPr) && Math.abs(curPr - paddingRight) <= 0.1)) {
        lcSet(pane, 'padding-right', paddingRight.toFixed(2) + 'px', 'important')
      }
      const center = pane.closest('[class*="_centerCol"]')
      const centerW = center ? center.getBoundingClientRect().width : (pane.clientWidth || paneRect.width)
      // 中央列里除滚动内容外的占位（滚动条 + margin-right + padding-right），保证列右缘不被滚动容器裁掉。
      const chrome = Math.max(0, centerW - ((pane.clientWidth || paneRect.width) - paddingRight))
      const rightLimit = paneLeft + centerW
      const rightMargin = Math.max(gap, chrome)
      const maxW = Math.max(120, rightLimit - rightMargin - left)
      // 右侧栏被用户主动拖窄后，中间空出来的空间让会话列一起变宽（左缘镜像间距不变、
      // 右缘仍与右侧栏只隔窄间距），不再把空白留在对话栏和右侧栏之间。
      // 仅在插件已接管右侧栏轨道且用户手工设过宽度时启用；默认自动贴列时列宽仍是
      // 用户内容宽（640px）。右侧栏关闭时也同样保持内容宽上限、右侧留白为左对齐形态。
      const panel = document.querySelector('[data-sidebar-right-panel]')
      const rbOpen =
        !!panel &&
        panel.getAttribute('data-sidebar-right-panel') === 'push' &&
        panel.hasAttribute('data-sidebar-right-open')
      const growWithRightbar = rbOpen && rbOverride && rbUserWidth != null
      const width = growWithRightbar ? maxW : Math.min(contentW, maxW)
      return { left, width, right: left + width, gap }
    }

    const css = `
${ACTIVE} [class*="_column"] {
  margin-left: 0 !important;
  margin-right: auto !important;
}
/* 把手：宿主按「列居中」算 left/right，列靠左后它停在窗口正中。
   水平位置改由插件写入的变量决定，跟列一起走。
   ⚠ 宿主在 2026-10 的升级里把标记属性从 [data-width-handle] 换成了
   button[data-dcu-width-handle]（连 class 都没了），两种都要兼容，
   否则选择器空转、把手停在中间（用户报的「新增会话时把手在中间」）。
   这两条不加 phase 前缀：hero 页根节点的 phase 属性跟 active 页不同。 */
[data-width-handle],
[data-dcu-width-handle] {
  z-index: 20 !important;
  pointer-events: auto !important;
  right: auto !important;
}
[data-width-handle="left"],
[data-dcu-width-handle="left"] {
  left: var(--lc-handle-left-left, 0px) !important;
}
/* 宿主活动页按「居中列两侧等宽」算列宽把手宽度，列靠左后左侧余量只有 40px，
   公式算成 0px，把手点不到。这里把宿主 10px 的 div 把手宽度钉死；hero 页
   codex-ui 的 32px button 把手只匹配 data-dcu-width-handle，不受影响。 */
[data-width-handle] {
  width: 10px !important;
  min-width: 10px !important;
}
[data-width-handle="right"],
[data-dcu-width-handle="right"] {
  left: var(--lc-handle-left-right, 0px) !important;
}
/* 镜像留白只有侧栏到分割线那条窄间距（约 12px）时，左把手会被挤窄，
   把 hero 页 32px 按钮把手的竖条指示条重新居中到变窄后的把手里。 */
[data-dcu-width-handle]::after {
  left: var(--lc-handle-pill-left, 14px) !important;
}
/* 会话滚动容器（scrollBody）宿主是 overflow:auto，垂直滚动条占掉 5px 后
   刚好把内容挤宽 5px，于是又冒出一条横向滚动条（底部那条细横条，还能左右拖）。
   改成 overflow-x:clip：一样不出横向滚动条，但**允许内容画到容器外**（配合
   overflow-clip-margin），状态栏比消息列宽、居中后要往左伸出去一点时才不会被切掉。
   不加 phase 前缀：hero 页的根节点 phase 属性跟 active 页不同，加了会在新建任务页漏掉。 */
[data-conversation-scroll] {
  overflow-x: clip !important;
  overflow-clip-margin: 240px !important;
  /* 滑块可选取/拖动范围比宿主默认 5px 多 3px：滚动条占位 8px，
     滑块视觉宽度保持 5px（左侧 3px 透明边框），多出来的 3px 只有命中区域。 */
  --dsh-scrollbar-width: 8px;
}
[data-conversation-scroll]::-webkit-scrollbar-thumb {
  border-left: 3px solid transparent !important;
}
/* 右侧栏打开时由插件接管三列轨道：默认把右侧栏左缘贴到会话列右侧只留镜像窄间距；
   用户拖右侧栏把手时由插件自己的拖拽逻辑改 --lc-rightbar-w（宿主把手会被捕获阻止，
   避免宿主宽度偏好和插件覆盖互相打架）。 */
html[data-lc-rb] [data-lc-frame] {
  grid-template-columns: var(--lc-frame-cols) !important;
}
html[data-lc-rb] [data-sidebar-right-panel][data-sidebar-right-open] {
  width: var(--lc-rightbar-w) !important;
}
html[data-lc-rb] [data-lc-frame] [data-side="rightbar"] {
  left: var(--lc-rb-left) !important;
}
/* 屏蔽右侧的轮次快速跳转导轨（功能移到上方「记录」页签）。
   保留布局尺寸（只是不可见/不可点），这样宿主内部仍渲染轮次按钮，记录页可以借它做精确跳转。 */
nav[aria-label="轮次导航"],
nav[aria-label="Turn navigation"] {
  display: flex !important; /* 覆盖宿主容器查询的 display:none，保住内部按钮渲染 */
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}
/* 「记录」页签视图 */
.lc-records {
  box-sizing: border-box;
  height: 100%;
  overflow-y: auto;
  padding: 18px 16px 160px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  color: var(--dsw-alias-label-primary, #e6e6e6);
  font-size: 13px;
}
.lc-records-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-size: 14px;
  font-weight: 600;
  padding: 0 2px 4px;
}
.lc-records-sub {
  font-weight: 400;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #999);
}
.lc-records-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  text-align: left;
  border: 1px solid var(--dsw-alias-border-l1, rgba(255,255,255,.1));
  background: var(--dsw-alias-bg-layer-1, rgba(255,255,255,.04));
  color: inherit;
  border-radius: 12px;
  padding: 11px 13px;
  cursor: pointer;
  font: inherit;
}
.lc-records-item:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover, rgba(255,255,255,.08));
}
.lc-records-item:disabled {
  opacity: .6;
  cursor: default;
}
.lc-records-round {
  flex: none;
  min-width: 52px;
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2, rgba(255,255,255,.08));
  color: var(--dsw-alias-label-secondary, #aaa);
  font-size: 12px;
  line-height: 20px;
  text-align: center;
  white-space: nowrap;
}
.lc-records-prompt {
  flex: 1;
  min-width: 0;
  white-space: pre-wrap;
  word-break: break-word;
  line-height: 1.55;
}
.lc-records-empty {
  color: var(--dsw-alias-label-secondary, #999);
  padding: 24px 2px;
}
.lc-records-err {
  color: var(--dsw-alias-state-error-primary, #f66);
  font-size: 12px;
  padding: 0 2px;
}
`

    const HERO = ':is([data-phase="hero"], [data-content-phase="hero"])'

    const isActive = () => !!document.querySelector(ACTIVE)
    /**
     * hero 页的判定不能只看 data-phase：实测过两种宿主版本，一种带
     * `data-phase="hero"`，另一种 hero 页仍是 `data-phase="active"`、只是渲染了
     * composerHero 容器。只认前者时第二种版本会整页静默退出（`sync()` 第一行 return）。
     */
    const isHero = () => !!document.querySelector(HERO) || !!document.querySelector('[class*="composerHero"]')

    /**
     * 新建任务页（hero）没有消息列，但输入框仍要落在「列本该在的位置」。
     * 列左缘 = 滚动区左缘 + 该区的左右内边距；列宽 = 内容宽 + 2*18px 内边距 + 2*1px 边框。
     *
     * 定位一律用 data 属性（[data-conversation-scroll] 等），**不要用 CSS 类名**：
     * 宿主的类名前缀是构建时哈希（Dc7zOa_ / an3WzG_ / …），升级一次就全变，
     * 曾经写死 `Dc7zOa_body` 导致这里返回 null、整个 hero 页对齐静默失效。
     */
    function heroBox() {
      const sb = document.querySelector('[data-conversation-scroll]')
      const card = document.querySelector('[data-composer-card]')
      if (!sb || !card) return null

      // 内容宽从卡片往上的第一个声明了该变量的祖先取（不假设它在哪一层）
      let contentW = 0
      for (let n = card; n && !contentW; n = n.parentElement) {
        const cs = getComputedStyle(n)
        contentW =
          parseFloat(cs.getPropertyValue('--dsh-chat-content-width')) ||
          parseFloat(cs.getPropertyValue('--dcu-chat-content-width')) || 0
      }
      if (!contentW) contentW = 640

      // 消息区的左右内边距（本版宿主是 40px）。按 padding 找而不是按类名找，
      // 但必须排除输入区自己那几层包装（它们也有 16/12/8px 的内边距，
      // 误取会让输入框比列左缘少偏 24px）。
      let pad = 0
      for (const el of sb.querySelectorAll('div')) {
        if (el.contains(card)) continue // 输入区自己的包装，跳过
        const p = parseFloat(getComputedStyle(el).paddingLeft)
        if (p >= 24 && el.getBoundingClientRect().width > 300) {
          pad = p
          break
        }
      }
      // hero 页没有消息列表，量不到就按宿主常量兜底
      if (!pad) pad = 40

      const geo = columnGeometry(sb, contentW, pad)
      return { left: geo.left, right: geo.right, width: geo.width }
    }

    /**
     * 承载消息、带 max-width 的那个限制宽度盒子。
     *
     * 用 `[class*="_column"]` 是安全的：宿主的类名是「哈希前缀 + 语义后缀」
     * （`xz4KEq_column` → `V4vHZW_column`），**只有前缀会随构建变，后缀是语义名**。
     * 千万别写全名（`Dc7zOa_body` 那种），那才是升级即碎的写法。
     */
    function findColumn() {
      const scroll = document.querySelector('[data-conversation-scroll]')
      if (!scroll) return null
      for (const el of scroll.querySelectorAll('div')) {
        const cls = el.className
        if (typeof cls !== 'string' || !cls.includes('_column')) continue
        const maxW = getComputedStyle(el).maxWidth
        if (maxW && maxW !== 'none') return el
      }
      return null
    }

    /** 列的 border box —— 屏幕上那块带背景的圆角面板 */
    function panelBox(el) {
      const r = el.getBoundingClientRect()
      return { left: r.left, right: r.right, width: r.width }
    }

    /**
     * 把手贴在列外侧，左右各留 24px 间隙。
     *
     * 两种标记属性都扫：宿主 2026-10 升级后改用 button[data-dcu-width-handle]，
     * 旧版是 [data-width-handle]，只认一种就会空转（把手停在窗口正中）。
     *
     * 落点不按「容器左缘 + 期望偏移」硬算 —— 两个把手的包含块基准不一样
     * （实测左把手按 CSS 变量移动时比右把手少走 16px，是内边距/边框差异），
     * 硬算会得到 8px/24px 这种不对称的间隙。改成：先量当前实际位置，
     * 再补「期望位置 - 当前位置」的差值到变量上。这样无论基准怎么变都一次收敛，
     * 而且天然幂等（已经是正确位置时差值为 0，不写任何东西）。
     */
    function syncHandles(box) {
      const nodes = document.querySelectorAll('[data-width-handle], [data-dcu-width-handle]')
      // 列宽把手不能盖住左右侧栏的分割把手：左把手撞到左侧栏把手时向右让位，
      // 保持在分割线右侧、列左缘左侧；右把手同理避开右侧栏把手。
      // 侧边栏「拖不动」就是因为左列宽把手（hero 下 32px 宽）压在了分割线
      // 右侧 12px 的区域上，用户拖到的是列宽把手而列宽已到下限，看起来没反应。
      const sbHandle = document.querySelector('[data-side="sidebar"]')
      const sbRect = sbHandle ? sbHandle.getBoundingClientRect() : null
      const sbRight = sbRect && sbRect.width > 0 && sbRect.height > 0 ? sbRect.right : null
      const rbHandle = document.querySelector('[data-side="rightbar"]')
      const rbRect = rbHandle ? rbHandle.getBoundingClientRect() : null
      const rbLeft = rbRect && rbRect.width > 0 && rbRect.height > 0 ? rbRect.left : null
      for (const h of nodes) {
        const ref = h.offsetParent || h.parentElement
        if (!ref) continue
        const rr = ref.getBoundingClientRect()
        if (rr.width < 120) continue
        const side = h.getAttribute('data-dcu-width-handle') || h.getAttribute('data-width-handle') || h.dataset.side
        let hr = h.getBoundingClientRect()
        if (hr.width <= 0) continue
        const naturalW = h.hasAttribute('data-dcu-width-handle') ? 32 : 10
        let width = naturalW
        // 镜像窄间距（约 8px）下两侧都没有「列外侧 24px」的走廊：左把手压窄到侧栏把手
        // 右侧，右把手压窄到右侧栏把手左侧，最宽 8px 且不互相覆盖。
        if (side === 'left' && sbRight != null) {
          const maxW = box.left - sbRight
          if (maxW > 0 && maxW < width) width = Math.max(8, maxW)
        } else if (side !== 'left' && rbLeft != null) {
          const maxW = rbLeft - box.right
          if (maxW > 0 && maxW < width) width = Math.max(8, maxW)
        }
        if (Math.abs(hr.width - width) > 0.5) {
          lcSet(h, 'width', width.toFixed(2) + 'px', 'important')
          lcSet(h, 'min-width', width.toFixed(2) + 'px', 'important')
          if (h.hasAttribute('data-dcu-width-handle')) {
            lcSet(h, '--lc-handle-pill-left', Math.max(0, (width - 3) / 2).toFixed(2) + 'px')
          }
          hr = h.getBoundingClientRect()
        }
        const prop = side === 'left' ? '--lc-handle-left-left' : '--lc-handle-left-right'
        const cur = parseFloat(ref.style.getPropertyValue(prop)) || 0
        let want = side === 'left' ? box.left - 24 - hr.width : box.right + 24
        if (side === 'left') {
          if (sbRight != null && want < sbRight) want = sbRight
        } else {
          if (rbLeft != null) {
            // 右侧栏打开时放到列右缘内侧（右缘 = 列右缘），把列到右侧栏之间的滑块和空白让出来。
            want = box.right - hr.width
          } else {
            const viewRight = document.documentElement.clientWidth || innerWidth
            if (want + hr.width > viewRight - 4) {
              want = Math.max(box.right + 4, viewRight - 4 - hr.width)
            }
          }
        }
        const delta = want - hr.left
        if (Math.abs(delta) < 0.5) continue
        lcSet(ref, prop, (cur + delta).toFixed(2) + 'px')
      }
    }

    /**
     * 把一个块钉到 [box.left, box.left + box.width] 这个区间。
     * 左偏移不猜父级结构：先归零 margin-left 量出自然基准点，再补差值。
     * 强制重排不会触发绘制，所以不会闪。
     */
    function pin(el, box) {
      lcSet(el, 'width', box.width.toFixed(2) + 'px', 'important')
      lcSet(el, 'max-width', 'none', 'important')
      lcSet(el, 'align-self', 'flex-start', 'important')
      lcSet(el, 'margin-right', '0px', 'important')
      lcSet(el, 'margin-left', '0px', 'important')
      const base = el.getBoundingClientRect().left
      lcSet(el, 
        'margin-left',
        (box.left - base).toFixed(2) + 'px',
        'important',
      )
    }

    /**
     * 让 el 保持自身宽度，只把水平中心对到列中心（dock 行：状态栏 / 暂无子任务 / 配额）。
     * 不写 width，避免把状态栏拉成整列宽。
     */
    function center(el, box) {
      // 用 max-content：空间够的时候按内容自然宽度铺开，不要把状态栏那行文字压出省略号；
      // 只有真的放不下才回落到容器宽度（max-width:100%）。
      lcSet(el, 'align-self', 'flex-start', 'important')
      lcSet(el, 'justify-content', 'center', 'important')
      lcSet(el, 'margin-right', '0px', 'important')
      lcSet(el, 'margin-left', '0px', 'important')
      lcSet(el, 'width', 'max-content', 'important')
      lcSet(el, 'max-width', '100%', 'important')
      const base = el.getBoundingClientRect()
      const want = box.left + box.width / 2 - base.width / 2
      lcSet(el, 
        'margin-left',
        (want - base.left).toFixed(2) + 'px',
        'important',
      )
    }

    /**
     * 状态栏那一行（`*_dock`，「轮数 / 费用明细 / token / 本会话 ¥ / 百分比」）。
     *
     * 两个坑，都踩过：
     *
     * ① 不能用 `center()` 那套 `width: max-content`：这行的子项是 `flex: 1 1 0` +
     *    `min-width: 0` + `text-overflow: ellipsis`，max-content 把收缩基准算成 0，
     *    容器严重偏窄 —— 窗口明明很宽，每一项还是被省略号截断。
     * ② 也不能「铺满父级 + 平移到底」：这行内容的自然宽度（约 1500px）**比消息列宽得多**，
     *    按列中心算出来的 translateX 是 -400 多像素，把整行推到视口左侧外面，
     *    而 transform 会撑大滚动溢出区 → 底下冒出一条横向滚动条，视觉上也不再居中。
     *
     * 所以：**宽高一律不动**（宿主 `align-items:center` + `max-width:100%` 自己会算），
     * 只用 transform 做水平居中，并且把位移**夹在父级内容盒之内**。
     *
     * ③ 居中基准必须是**消息列（= 输入框卡片）的中心**，不是会话窗格的中心。
     *    宿主原本把列和这一行都居中在窗格里，两个中心点重合，所以看着是齐的；
     *    列靠左以后这两个点就分开了（实测列中心 659、窗格中心 952），
     *    只跟窗格走的话状态栏会明显甩到输入框右边一大截。
     *
     * ④ 这一行比列还宽（实测 839px vs 列 678px），这是宿主本来的样子 ——
     *    所以「居中」之后它必然左右各伸出列 ~80px。这没问题，前提是别被裁掉：
     *    滚动容器那条 `overflow-x: hidden` 会从列左缘外侧切掉伸出部分，
     *    所以改成 `overflow-x: clip` + 足够的 `overflow-clip-margin`（见 CSS），
     *    允许它画到滚动区外面去。
     */
    function fitCenter(el, box) {
      for (const p of ['width', 'max-width', 'align-self', 'justify-content', 'margin-left', 'margin-right', 'flex', 'min-width']) {
        lcRemove(el, p)
      }
      for (const k of el.children) {
        for (const p of ['flex', 'min-width', 'width']) lcRemove(k, p)
      }
      lcSet(el, 'transform', 'none', 'important')
      const r = el.getBoundingClientRect()
      if (r.width <= 0) return
      const dx = box.left + box.width / 2 - (r.left + r.width / 2)
      if (Math.abs(dx) < 0.5) return
      lcSet(el, 'transform', 'translateX(' + dx.toFixed(2) + 'px)', 'important')
    }

    /**
     * 钉到列矩形，但允许元素自带左右 padding（如排队确认框 .v1kfCW_dock 有 8px 内缩）。
     * pad 是要外扩的量：最终盒宽 = 列宽 + 2*pad，左缘 = 列左缘 - pad。
     */
    function pinPadded(el, box, pad) {
      lcSet(el, 'align-self', 'flex-start', 'important')
      lcSet(el, 'margin-right', '0px', 'important')
      lcSet(el, 'margin-left', '0px', 'important')
      lcSet(el, 'max-width', 'none', 'important')
      lcSet(el, 
        'width',
        (box.width + pad * 2).toFixed(2) + 'px',
        'important',
      )
      const base = el.getBoundingClientRect().left
      lcSet(el, 
        'margin-left',
        (box.left - pad - base).toFixed(2) + 'px',
        'important',
      )
    }

    /**
     * 穿过 display:contents 包装，取出真正参与布局的第一层盒子。
     *
     * 插槽渲染器会给每个插件输出套一层 `<div data-plugin="..." style="display:contents">`，
     * 而左对齐插件自己的包装层也常用 display:contents。只扫直接子节点（或只认某个
     * 类名后缀）时，像 dsh-later 的待发送 dock（.ss-dock-root）这样「隔了两层 contents」
     * 的插件 UI 就完全匹配不到 —— 表现是输入框靠左了，dock 却还在窗格中间。
     *
     * 因此这里不认插件类名、不认层数：谁的 display 是 contents 就继续往里走，
     * 谁真正参与布局（有尺寸、非绝对/固定定位）就作为对齐目标返回。以后任何
     * 往 conversation.input.dock / composer 插槽里加东西的插件都自动适用。
     */
    function layoutBoxes(root) {
      const out = []
      const walk = (el) => {
        for (const child of el.children) {
          if (child.tagName === 'STYLE' || child.tagName === 'SCRIPT') continue
          const cs = getComputedStyle(child)
          if (cs.display === 'contents') {
            walk(child)
            continue
          }
          if (cs.display === 'none' || cs.visibility === 'hidden') continue
          if (cs.position === 'absolute' || cs.position === 'fixed') continue
          const r = child.getBoundingClientRect()
          if (r.width <= 0 || r.height <= 0) continue
          out.push(child)
        }
      }
      walk(root)
      return out
    }

    /**
     * composerStack 里挂在插槽上的整块面板（任务浮层 / 排队确认框 / 「暂无子任务」小字 /
     * 各插件自带的 dock —— 定时提醒、额度条、队列等）
     * 不归 .RlGAzG_root 管，宿主用「父级整宽 + margin auto」来居中，
     * 列靠左之后它们就跟着整宽容器居中 → 偏到右边。这里逐个按列矩形归位。
     */
    function syncStack(box) {
      const stack = document.querySelector('[class*="composerStack"]')
      if (!stack) return
      const composerCard = document.querySelector('[data-composer-card]')
      const root = composerCard ? findRoot(composerCard) : null

      // 排队确认框（发消息中继那条，类名后缀 `_dock`）：自带 8px 左右 padding
      // （--dsh-composer-dock-inset），需要外扩同样的量。
      //
      // 用「后缀匹配」而不是全名：宿主的类名是「哈希前缀 + 语义后缀」，
      // 只有前缀会随版本变，`_dock` 这个后缀是稳定的。
      //
      // 三处必须排除：
      //   ① 输入卡片及其内部（含输入卡片的那层 `*_input` 也有 12px 内边距，
      //      被误当面板加宽后，卡片里的工具栏行会撑开、两头甩出边框）；
      //   ② 状态栏那行（`*_dock`，它是 composer 根的直接子节点，必须保持自身宽度居中）；
      //   ③ 任务浮层等 dock 插槽内的节点（另有专门逻辑）。
      const slot = stack.querySelector('[data-slot="conversation.input.dock"]')
      for (const el of stack.querySelectorAll('[class*="_dock"]')) {
        if (composerCard && (el.contains(composerCard) || composerCard.contains(el))) continue
        if (root && root.contains(el)) continue
        if (slot && slot.contains(el)) continue
        const r = el.getBoundingClientRect()
        if (r.width <= 0 || r.height <= 0) continue
        const pl = parseFloat(getComputedStyle(el).paddingLeft) || 8
        pinPadded(el, box, pl)
      }

      // 会话插槽（conversation.input.dock 以及其它 conversation.* 插槽）：
      // 任务浮层（整块，跟列等宽）+ 小标签（自身宽度，只居中）+ 任意插件自带的
      // 输入框周边 UI（定时发送 dock、额度条、队列条……）。
      // 必须穿过 display:contents 包装（插槽渲染器给每个插件输出套一层，插件自己
      // 也常用 contents），否则插件 dock 永远轮不到处理 —— dsh-later 的
      // .ss-dock-root 就是这样停在窗格中间、和输入框错开的。
      // 不认插件类名：任何现在或将来的插件只要挂在 conversation.* 插槽上就自动适配。
      if (slot) {
        const scopes = [slot]
        for (const s of stack.querySelectorAll('[data-slot^="conversation."]')) {
          // hero 页的插槽（conversation.hero.brand.mark / workspace / agentPreset / options）
          // 属于新建任务页的标题行与工作区行，由宿主自己的 flex 流排布，不能按输入框
          // 周边 dock 那套「小标签居中」处理。conversation.hero.brand.mark 里的鲸鱼图标
          // 曾被 center() 写上 margin-left:136.5px，直接压在标题文字上。
          if (s.getAttribute('data-slot').startsWith('conversation.hero.')) continue
          if (!scopes.includes(s)) scopes.push(s)
        }
        for (const scope of scopes) {
          for (const el of layoutBoxes(scope)) {
            if (composerCard && (el === composerCard || el.contains(composerCard) || composerCard.contains(el))) continue
            if (root && (el === root || el.contains(root) || root.contains(el))) continue
            // hero 页的工作区行本身已经钉到列矩形，行内是宿主自己的 flex 流
            // （工作区 chip、模式选择器按顺序排开）。把模式选择器当独立小标签
            // 居中会把它从 chip 旁边甩到列中央，用户报「模式位置错误」。
            if (el.closest('[class*="heroWorkspaceRow"]')) continue
            // 大标题行（鲸鱼图标 + 标题文字 + 预览徽标）同样是宿主自己的 flex 流，
            // 里面的鲸鱼图标不能当独立小标签居中，否则会压到标题上。
            if (el.closest('[class*="headline"]')) continue
            const r = el.getBoundingClientRect()
            if (r.width <= 0 || r.height <= 0) continue
            if (r.width < box.width * 0.6) center(el, box)
            else pinPadded(el, box, 0)
          }
        }
      }
    }

    /**
     * 审批卡 / 问答卡 / 计划卡这类「整宽容器 + 内部卡片 max-width:内容宽 + 居中」的面板
     * （.j_8BDW_root 审批、.mAtvLq_* / .P2izSq_* 问答、.KuQXFq_* 计划）。
     * 它们挂在 composerStack 里，容器是整宽，卡片靠 margin auto 居中 → 列靠左后整体偏右。
     * 不拉伸卡片，只把容器的左右 padding 改成「让内容区恰好等于列矩形」。
     */
    function alignPanel(panel, box) {
      const r = panel.getBoundingClientRect()
      if (r.width < 120) return
      // 面板的第一个子元素如果就是消息列，说明这不是面板、而是列的外壳，
      // 动它会改列宽（进而反喂给列宽逻辑，无限膨胀）。直接不处理。
      const col = findColumn()
      // 先放开卡片自身被 max-width:--dsh-chat-content-width 卡住的宽度（比列窄 38px）。
      // 卡片是 content-box 时边框会额外占宽（审批卡有 1px 边框），扣掉才是列宽。
      for (const card of panel.children) {
        if (col && (card === col || card.contains(col))) continue
        const cs = getComputedStyle(card)
        if (card.getBoundingClientRect().width < 120) continue
        const bx = (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.borderRightWidth) || 0)
        lcSet(card, 'max-width', (box.width - bx).toFixed(2) + 'px', 'important')
      }
      const left = box.left - r.left
      const right = r.right - box.right
      // 容器比列宽、左右都要收：靠 padding 收是最稳的（不动物理宽度、不触发重排抖动）。
      if (left >= 0 && right >= 0) {
        lcSet(panel, 'padding-left', left.toFixed(2) + 'px', 'important')
        lcSet(panel, 'padding-right', right.toFixed(2) + 'px', 'important')
        return
      }
      // 覆盖层里的面板（`*_overlayLayer` 全窗口绝对定位）可能一侧比列还窄，
      // padding 收不出来（CSS 不支持负 padding）。这种情况直接按列矩形钉宽度。
      pin(panel, box)
    }

    /**
     * 面板的扫描范围不能只取 composerStack：审批卡（.j_8BDW_root）是
     * composerStack 的**兄弟节点**，直接挂在 composerSeat 里，往 stack 里找永远找不到。
     * 所以从输入框卡片往上找到 composerSeat，以它为范围。
     */
    function panelScope() {
      const card = document.querySelector('[data-composer-card]')
      const seat = card ? card.closest('[class*="composerSeat"]') : null
      return seat || document.querySelector('[class*="composerStack"]')
    }

    /**
     * 面板要扫的范围不止 composerSeat。
     *
     * 审批卡的挂载点是 `renderSlotChain("conversation.composer", …, { overlay: true })`：
     * 有些版本的宿主把它渲染在**覆盖层**里（`*_overlayLayer`，全窗口绝对定位），
     * 而不是 composerSeat 内部。只扫 composerSeat 时审批卡永远轮不到处理，
     * 于是它的 `*_root` 是全窗口宽、卡片靠 `margin:auto` 居中 —— 表现为
     * 「消息列已经靠左了，审批卡还偏在右边、还比列宽」（用户 2026-10-25 报的）。
     *
     * 所以把「seats + 覆盖层 + 会话滚动体」都作为扫描范围，靠几何特征筛选，
     * 不依赖类名后缀（类名哈希随版本变）。
     */
    function panelScopes() {
      const out = []
      const add = (el) => {
        if (el && !out.includes(el)) out.push(el)
      }
      const card = document.querySelector('[data-composer-card]')
      const seat = card ? card.closest('[class*="composerSeat"]') : null
      add(seat || document.querySelector('[class*="composerStack"]'))
      for (const el of document.querySelectorAll(
        '[class*="overlayLayer"], [class*="scrollBody"], [data-conversation-region="composer"]',
      )) {
        add(el)
      }
      return out
    }

    /** 在 composerSeat / 覆盖层里找「自带卡片、且卡片受 --dsh-chat-content-width 限制」的面板 */
    function syncPanels(box) {
      const composerCard = document.querySelector('[data-composer-card]')
      if (!composerCard) return
      const col = findColumn()
      for (const stack of panelScopes()) {
        // 不按类名找（类名哈希随版本变），按几何特征找：
        // 面板宽度明显大于它唯一那张卡片的 max-width，说明卡片是靠 margin auto 居中的
        for (const el of stack.querySelectorAll('div,section')) {
          // 输入区自己的包装层（含输入卡片的那几层）不参与，否则会把卡片又挤歪
          if (el.contains(composerCard) || composerCard.contains(el)) continue
          // 消息列自己（含它内部的块）不归这里管。
          // ⚠️ 必须同时排除「消息列的祖先包装层」：它的 firstElementChild 就是列本身，
          //    一旦被当面板处理，alignPanel 会把 max-width 写到**列**上 → 列变宽 →
          //    下一帧又按新列宽写一次 → 每帧 +250px 无限膨胀（实测 640→2260 的雪崩）。
          if (col && (el === col || el.contains(col) || col.contains(el))) continue
          const card = el.firstElementChild
          if (!card) continue
          const mw = parseFloat(getComputedStyle(card).maxWidth)
          if (!mw || Number.isNaN(mw)) continue
          const r = el.getBoundingClientRect()
          if (r.width < mw + 20) continue // 面板本身就被卡住了，不需要处理
          alignPanel(el, box)
        }
      }
    }

    /**
     * 新建任务页的大标题 + 建议卡片块（.Hqq-bq_root）与工作区行（.Dc7zOa_heroWorkspaceRow）。
     * 宿主把这两块在 composerHero 里居中，列靠左后它们还停在窗口正中。
     * 做法：宽度放到列宽、改成 flex-start、再用 margin-left 把左缘挪到列左缘。
     */
    function syncHeroBlock(box) {
      const hero = document.querySelector('[class*="composerHero"]')
      if (!hero) return
      const card = document.querySelector('[data-composer-card]')
      const full = box.width.toFixed(2) + 'px'
      // 清理旧版插件给 hero 内部 flex 容器写过的 flex-start（它会把大标题从宿主的
      // 列内居中位置压到列左缘）。全新加载时这些属性不存在，这里只做热更新兜底。
      for (const el of hero.querySelectorAll('[style]')) {
        if (card && (el === card || el.contains(card) || card.contains(el))) continue
        for (const prop of ['justify-content', 'align-items']) {
          if (el.style.getPropertyPriority(prop) === 'important' && el.style.getPropertyValue(prop) === 'flex-start') {
            lcRemove(el, prop)
          }
        }
      }
      // 清理旧版 syncStack 给工作区行里的模式选择器写过的居中覆盖。
      const wsRow = hero.querySelector('[class*="heroWorkspaceRow"]')
      if (wsRow) {
        for (const el of wsRow.querySelectorAll('[style]')) {
          // 只认旧版 center() 留下的签名（width:max-content + !important），不碰其它插件。
          if (el.style.getPropertyValue('width') !== 'max-content' || el.style.getPropertyPriority('width') !== 'important') continue
          for (const prop of ['align-self', 'justify-content', 'margin-right', 'margin-left', 'width', 'max-width']) {
            if (el.style.getPropertyPriority(prop) === 'important') lcRemove(el, prop)
          }
        }
      }
      // 清理旧版 syncStack 把 hero 标题行里的鲸鱼图标（conversation.hero.brand.mark）
      // 当成独立小标签居中留下的内联样式：width:max-content + margin-left 会把鲸鱼
      // 推到标题文字上。全新加载时这些属性不存在，这里只做热更新兜底。
      for (const el of hero.querySelectorAll('[class*="headline"] svg, [data-slot="conversation.hero.brand.mark"] svg')) {
        if (el.style.getPropertyValue('width') !== 'max-content' || el.style.getPropertyPriority('width') !== 'important') continue
        for (const prop of ['align-self', 'justify-content', 'margin-right', 'margin-left', 'width', 'max-width']) {
          if (el.style.getPropertyPriority(prop) === 'important') lcRemove(el, prop)
        }
      }
      for (const block of hero.children) {
        const r = block.getBoundingClientRect()
        if (r.width < 200 || r.height < 24) continue
        lcSet(block, 'align-self', 'flex-start', 'important')
        lcSet(block, 'max-width', full, 'important')
        lcSet(block, 'width', full, 'important')
        lcSet(block, 'padding-left', '0px', 'important')
        lcSet(block, 'padding-right', '0px', 'important')
        // 先把 margin 归零再量，否则每帧都在「当前已偏移的位置」上再叠一次，来回摆
        lcSet(block, 'margin-left', '0px', 'important')
        const base = block.getBoundingClientRect().left
        lcSet(block, 'margin-left', (box.left - base).toFixed(2) + 'px', 'important')
      }

      // 大标题保持宿主自己的居中：列矩形（外层块）已经钉到列上，内部居中
      // 就是「在对话框内居中」。旧版把内部 flex 改成 flex-start，标题被推到
      // 列左缘、在 640 宽的列里只占左半边，用户报「抬头标题位置错误」。
    }

    /**
     * 右侧轮次滑块栏。
     *
     * 宿主本来把它贴在会话窗格右缘（`right:12px`），这是对的，**不要动它**。
     * 早先这里有一段「把滑块挪到列右缘」的 hack，写死了 `.xpvNua_frame`：
     * 宿主升级后类名变 `SNx2jG_frame`，hack 变成空转；而它当年生效时反而把
     * 滑块从右缘拖到了列边上，用户报「滑块栏会到左侧」。
     * 但宿主是靠「`position:absolute; right:12px` + 相对最近的定位祖先」实现的，
     * 一旦它的定位祖先把宽度收窄（切会话、折叠侧栏、hero→active 重建、窗口变化），
     * 滑块就会跟着那个窄盒子跑到左边去 —— 用户报的「有时候会跑到左边」。
     *
     * 真正的成因（2026-10-25 定位）：宿主那一层 `_slot` 是
     *   `position:absolute; top:0; left:0; right:0; height:0; container-type:inline-size`
     * 加一条 `position:sticky` 覆盖。`left/right:0` 对 sticky 元素只是**偏移**、
     * 不产生尺寸，所以它的宽度完全来自父级布局。父级一旦把它们放进
     * `display:flex; flex-direction:column` 且 `align-items` 不是 stretch（例如切会话、
     * hero→active 重建、折叠侧栏、窗口尺寸变化后的重排），slot 就按内容收缩成 0 宽；
     * 而 `_frame` 是 `right:12px` 的绝对定位 —— 相对 0 宽的 slot 算出来就跑到了窗格左侧。
     *
     * 所以这里做两件事，缺一不可：
     *   ① 把 slot 钉成会话窗格满宽（stretch + 明确 width），从根上消除「收缩成 0」；
     *   ② 滑块自身再用 left 显式钉到「窗格右缘内侧 12px」，双保险（宿主改版/我们算错
     *      宽度时也只是偏移 12px，不会飞到左边）。
     * 竖直方向完全交给宿主（`top:calc(--turn-rail-band/2)` + `translateY(-50%)`）。
     */
    function findRail() {
      // aria-label 是语义属性（`chat.turnNavigation.label`），不会随构建哈希变化
      for (const nav of document.querySelectorAll('nav[aria-label]')) {
        if (nav.querySelector('[class*="_mark"]')) return nav
      }
      // 兜底：靠「有 mark 按钮 + 绝对定位」找
      for (const nav of document.querySelectorAll('nav')) {
        if (nav.querySelector('button[data-index]')) return nav
      }
      return null
    }

    /** 会话窗格（同时包含消息滚动区与滑块栏的那一层） */
    function conversationFrame(rail) {
      const scroll = document.querySelector('[data-conversation-scroll]')
      if (!scroll) return null
      for (let n = rail.parentElement, i = 0; n && i < 8; i++, n = n.parentElement) {
        if (n.contains(scroll) && n.contains(rail)) return n
      }
      return null
    }

    let railPinnedEl = null

    function syncRail() {
      const rail = findRail()
      if (!rail) return

      const frame = conversationFrame(rail)
      if (!frame) return

      if (railPinnedEl && railPinnedEl !== rail) railPinnedEl = null

      const f = frame.getBoundingClientRect()
      
      // 已经进入 fixed 兜底：每帧（含窗口缩放）都按当前窗格右缘重算，保持贴右。
      if (railPinnedEl === rail) {
        const rb = rail.getBoundingClientRect()
        const h = rb.height || 0
        const fs = getComputedStyle(frame)
        const vh =
          parseFloat(fs.getPropertyValue('--dsh-conversation-viewport-height')) || innerHeight
        const ch = parseFloat(fs.getPropertyValue('--dsh-composer-height')) || 152
        const band = vh - ch
        lcSet(rail, 'position', 'fixed', 'important')
        lcSet(rail, 'transform', 'none', 'important')
        lcSet(rail, 'right', 'auto', 'important')
        lcSet(rail, 'left', Math.round(f.right - 12 - rb.width) + 'px', 'important')
        lcSet(rail, 'top', Math.round(f.top + band / 2 - h / 2) + 'px', 'important')
        return
      }

      const w = rail.getBoundingClientRect().width || 28

      // 1) 把定位祖先（宿主的 `_slot`）钉回会话窗格满宽。
      //    它自己写的是 `left:0;right:0` + `position:sticky`，而 sticky 元素上的
      //    left/right 只是偏移、不产生尺寸，宽度完全来自父级布局（父级是 flex 列且
      //    align-items 非 stretch 时就按内容收缩 —— slot 里全是绝对定位子节点，于是收缩成 0）。
      //    slot 一旦变窄，`right:12px` 的滑块就贴到它左缘 = 用户看到的「跑到左边」。
      //    所以这里无条件把它撑成窗格满宽（height:0 / pointer-events:none 的宿主语义不动）。
      const anchor = rail.offsetParent
      const clampedToBody = !anchor || anchor === document.body || anchor === frame
      if (!clampedToBody) {
        const ar = anchor.getBoundingClientRect()
        if (ar.right < f.right - 1 || Math.abs(ar.width - f.width) > 1) {
          lcSet(anchor, 'align-self', 'stretch', 'important')
          lcSet(anchor, 'flex-shrink', '0', 'important')
          lcSet(anchor, 'box-sizing', 'border-box', 'important')
          lcSet(anchor, 'left', '0px', 'important')
          lcSet(anchor, 'right', 'auto', 'important')
          lcSet(anchor, 'width', f.width.toFixed(2) + 'px', 'important')
        }
      }

      // 2) 再用 left 把滑块显式钉到「窗格右缘内侧 12px」——宿主默认的视觉位置。
      //    竖直方向完全交给宿主（`top:calc(--turn-rail-band/2)` + `translateY(-50%)`）。
      const baseLeft = clampedToBody ? 0 : anchor.getBoundingClientRect().left
      const left = Math.round(f.right - 12 - w - baseLeft) + 'px'
      if (
        pos.getPropertyValue('left') !== left ||
        pos.getPropertyValue('right') !== 'auto' ||
        pos.getPropertyValue('position') === 'static'
      ) {
        lcSet(rail, 'position', 'absolute', 'important')
        lcSet(rail, 'right', 'auto', 'important')
        lcSet(rail, 'left', left, 'important')
      }

      // 3) 自愈兜底：万一祖先还是被别的规则压窄（宿主改版、容器查询、某层临时隐藏
      //    后重排），滑块会再次落到窗格左边。量一次实到位置，偏左超过 60px 就改用
      //    `position:fixed` 直接按视口坐标钉死 —— fixed 不理会任何祖先盒子的尺寸，
      //    是从根上不可能再「跟着窄盒子跑」的写法。竖直位置沿用实到值，视觉不跳。
      const rr = rail.getBoundingClientRect()
      if (rr.width > 0 && rr.right < f.right - 60) {
        railPinnedEl = rail
        const fs = getComputedStyle(frame)
        const vh =
          parseFloat(fs.getPropertyValue('--dsh-conversation-viewport-height')) || innerHeight
        const ch = parseFloat(fs.getPropertyValue('--dsh-composer-height')) || 152
        const band = vh - ch
        const h = rr.height || 0
        lcSet(rail, 'transform', 'none', 'important')
        lcSet(rail, 'position', 'fixed', 'important')
        lcSet(rail, 'right', 'auto', 'important')
        lcSet(rail, 'left', Math.round(f.right - 12 - rr.width) + 'px', 'important')
        lcSet(rail, 'top', Math.round(f.top + band / 2 - h / 2) + 'px', 'important')
      }
    }

    /** 输入条外壳：card < 若干包装 < .RlGAzG_root */
    function findRoot(card) {
      for (let n = card.parentElement, i = 0; n && i < 6; i++, n = n.parentElement) {
        const cls = typeof n.className === 'string' ? n.className : ''
        if (cls.includes('_root')) return n
      }
      return null
    }

    /** 临时诊断：轮次滑块栏当前落在哪（DEBUG 时写进标题） */
    function railDiag() {
      const marks = document.querySelector('[class*="_marks"]')
      if (!marks) return 'rail=none'
      const nav = marks.parentElement && marks.parentElement.parentElement
      if (!nav) return 'rail=nomark'
      const rb = nav.getBoundingClientRect()
      const cs = getComputedStyle(nav)
      const op = nav.offsetParent
      const or = op ? op.getBoundingClientRect() : null
      const opc = op ? (typeof op.className === 'string' ? op.className.split(' ')[0] : op.tagName) : 'null'
      return [
        'rail=' + Math.round(rb.left) + '-' + Math.round(rb.right),
        'oL=' + nav.offsetLeft + '/oW=' + nav.offsetWidth,
        'op=' + opc + '@' + (or ? Math.round(or.left) + '-' + Math.round(or.right) : 'na'),
        'L=' + cs.left + '/R=' + cs.right,
        'pos=' + cs.position,
        'dir=' + cs.direction,
        'vw=' + innerWidth,
      ].join(' ')
    }

    let baseTitle = null
    let lastMark = ''

    /** 自检：把偏差写进标题（DEBUG 关掉后什么都不做） */
    function mark(card, box) {
      if (!DEBUG) return
      const r = card.getBoundingClientRect()
      const dLeft = r.left - box.left
      const dRight = r.right - box.right
      const text =
        '· LC ' +
        dLeft.toFixed(1) +
        '/' +
        dRight.toFixed(1) +
        '/' +
        Math.round(box.width) +
        ' ' +
        railDiag()
      if (text === lastMark) return
      lastMark = text
      if (baseTitle === null) baseTitle = document.title
      const base = document.title === baseTitle ? baseTitle : document.title.replace(/\s*· LC .*$/, '')
      baseTitle = base
      document.title = base + ' ' + text
    }

    /**
     * 把消息列本体左移到窗口中线镜像位（见 mirrorLeft）。
     *
     * 与 `pin()` 同一套「先归零量自然位、再补差值」的写法：列的 margin-left 先按 CSS
     * 规则归零（`margin-left:0; margin-right:auto`）量出自然左缘，再写位移。写成内联
     * `!important` 才能压过样式表里那条 `margin-left: 0 !important`；宽度、padding 一概
     * 不碰，所以不会反喂给宿主算列宽的逻辑（那个 bug 曾让列从 640 膨胀到 2260）。
     */
    function alignColumn(col) {
      const cur = parseFloat(col.style.getPropertyValue('margin-left')) || 0
      const r = col.getBoundingClientRect()
      if (r.width < 120) return null
      // 自然左缘 = 当前左缘 - 我们已写入的位移。这样不用「归零再量」，
      // 省掉一次强制重排（列在 500ms 兜底轮询里每轮都会走到这里）。
      const natural = r.left - cur
      const pane = document.querySelector('[data-conversation-scroll]')
      if (!pane) return panelBox(col)
      const paneLeft = pane.getBoundingClientRect().left
      const pad = Math.max(0, natural - paneLeft)
      const contentW = readContentWidth(col, 640)
      const geo = columnGeometry(pane, contentW, pad)
      // 宽度写显式 px：右侧栏打开把中间列压窄时，宿主会把列宽算得远小于内容宽
      // 并在列右侧留出一大块空白；我们让列填满到镜像小间距，右侧栏拖动时列保持撑满。
      const curW = parseFloat(col.style.getPropertyValue('width')) || 0
      if (Math.abs(curW - geo.width) >= 0.5) {
        // 同步写 max-width 为具体像素值（不能写 none —— findColumn() 靠 maxWidth != none 认列；
        // 也不能留宿主的 640px 上限 —— 右侧栏拖窄时列要能长到 788px 填满中间空白）。
        lcSet(col, 'width', geo.width.toFixed(2) + 'px', 'important')
        lcSet(col, 'max-width', geo.width.toFixed(2) + 'px', 'important')
      }
      const shift = geo.left - natural
      if (Math.abs(shift - cur) >= 0.5) {
        lcSet(col, 'margin-left', shift.toFixed(2) + 'px', 'important')
      }
      return { left: geo.left, right: geo.right, width: geo.width }
    }

    /** 清理不在本次目标集合里的顶栏内联覆盖（切回 hero / 切换会话时恢复宿主样式）。 */
    function clearHeaders(keep) {
      for (const h of document.querySelectorAll('header[data-lc-header]')) {
        if (keep && keep.includes(h)) continue
        for (const p of ['width', 'max-width', 'margin-left', 'margin-right', 'align-self']) {
          lcRemove(h, p)
        }
        delete h.dataset.lcHeader
      }
    }

    /**
     * 会话顶栏（codex-ui 云母/平铺模式下的 header）钉到列矩形，与消息列/输入框左右缘一致。
     * 只跳过空白顶栏（headerBlank）；其余顶栏统一按 box 对齐，避免右侧栏打开、
     * 中央轨道被压到接近列宽时 header 撑满整个中央轨道而比列宽出一圈。
     */
    function syncHeader(box) {
      const headers = []
      for (const root of document.querySelectorAll('[data-phase="active"], [data-content-phase="active"]')) {
        for (const slot of root.querySelectorAll('[data-slot="conversation.header"]')) {
          if (slot.parentElement !== root) continue
          const h = [...slot.children].find((c) => c.tagName === 'HEADER')
          if (!h || headers.includes(h)) continue
          if (/headerBlank/.test(typeof h.className === 'string' ? h.className : '')) continue
          headers.push(h)
        }
      }
      clearHeaders(headers)
      for (const h of headers) {
        if (h.getBoundingClientRect().width <= 0) continue
        lcSet(h, 'width', box.width.toFixed(2) + 'px', 'important')
        lcSet(h, 'max-width', box.width.toFixed(2) + 'px', 'important')
        lcSet(h, 'align-self', 'flex-start', 'important')
        lcSet(h, 'margin-right', '0px', 'important')
        lcSet(h, 'margin-left', '0px', 'important')
        const base = h.getBoundingClientRect().left
        lcSet(h, 'margin-left', (box.left - base).toFixed(2) + 'px', 'important')
        h.dataset.lcHeader = '1'
      }
    }

    /** 清理已经不在 active 会话里的“回到底部”插槽覆盖。 */
    function clearToBottom() {
      for (const s of document.querySelectorAll('[data-lc-to-bottom]')) {
        lcRemove(s, 'padding-right')
        delete s.dataset.lcToBottom
      }
    }

    /**
     * “回到底部”按钮（`*_toBottomSlot`，flex-end + padding-right 按宿主居中列算）。
     * 列左移后按钮仍留在宿主居中列的右缘（实测列右缘 959.5、按钮 1062–1096），
     * 改为让按钮右缘跟列右缘对齐（宿主原本就是列右缘，只是公式按居中列算的）。
     */
    function syncToBottom(box) {
      const slots = [...document.querySelectorAll('[class*="_toBottomSlot"]')]
      const keep = []
      for (const slot of slots) {
        const r = slot.getBoundingClientRect()
        if (r.width <= 0) continue
        keep.push(slot)
        lcSet(slot, 'padding-right', Math.max(0, r.right - box.right).toFixed(2) + 'px', 'important')
        slot.dataset.lcToBottom = '1'
      }
      for (const s of document.querySelectorAll('[data-lc-to-bottom]')) {
        if (keep.includes(s)) continue
        lcRemove(s, 'padding-right')
        delete s.dataset.lcToBottom
      }
    }

    let rbOverride = false

    function clearRightbar() {
      if (!rbOverride) return
      rbOverride = false
      document.documentElement.removeAttribute('data-lc-rb')
      lcRemove(document.documentElement, '--lc-frame-cols')
      lcRemove(document.documentElement, '--lc-rightbar-w')
      lcRemove(document.documentElement, '--lc-rb-left')
    }

    /** 读取布局记忆里保存的右侧栏宽度（用户拖出来的位置），下次打开时恢复。 */
    function readRightbarWidthPreference() {
      try {
        if (typeof localStorage === 'undefined') return null
        const raw = localStorage.getItem('dsh.layout-memory.v1')
        if (raw === null || raw === '') return null
        const data = JSON.parse(raw)
        const w = data && data.rightbarWidth
        return typeof w === 'number' && Number.isFinite(w) && w >= 300 ? w : null
      } catch (error) {
        return null
      }
    }

    let rbUserWidth = readRightbarWidthPreference() // 用户拖动右侧栏把手后的宽度（null = 默认自动贴到会话列右侧）
    let rbDrag = null

    /**
     * 右侧栏打开时接管三列轨道：
     *   默认（rbUserWidth == null）：右侧栏左缘贴到会话列右缘 + 镜像窄间距，
     *      center = gap + contentW + max(gap, chrome)，右侧栏 = 剩余宽度（至少 300px）。
     *   用户拖动右侧栏把手后：用 rbUserWidth，列宽按剩余空间自适应（不会溢出窗格）。
     * 拖拽由插件自己的 onRightbarDown/Move/Up 处理，所以 Resize 可缩可放。
     */
    function syncRightbar() {
      const rbCol = document.querySelector('[data-rightbar-col]')
      const panel = document.querySelector('[data-sidebar-right-panel]')
      const scroll = document.querySelector('[data-conversation-scroll]')
      if (!rbCol || !panel || !scroll || !rbCol.parentElement) {
        clearRightbar()
        return
      }
      const pushOpen =
        panel.getAttribute('data-sidebar-right-panel') === 'push' &&
        panel.hasAttribute('data-sidebar-right-open')
      if (!pushOpen) {
        clearRightbar()
        return
      }
      if (panel.hasAttribute('data-sidebar-right-opening')) return
      const frame = rbCol.parentElement
      const vw = document.documentElement.clientWidth || innerWidth
      const paneRect = scroll.getBoundingClientRect()
      const paneLeft = paneRect.left
      const center = paneRect && scroll.closest('[class*="_centerCol"]')
      const centerW = center ? center.getBoundingClientRect().width : paneRect.width
      const chrome = Math.max(0, centerW - (scroll.clientWidth || paneRect.width))
      const hostPad = 40
      const gap = measureSidebarGap(paneLeft, hostPad)
      const rightMargin = Math.max(gap, chrome)
      const card = document.querySelector('[data-composer-card]')
      const col = findColumn()
      const contentW = readContentWidth(col || card, 640)
      const frameLeft = frame.getBoundingClientRect().left
      // 左侧轨道必须跟随宿主当前的侧栏宽度，不能拿 paneLeft 反推：
      // 本模块覆盖了 grid-template-columns，paneLeft 量到的其实是上一次
      // 写进 --lc-frame-cols 的旧值，拖动左侧栏时会把轨道锁死在原地。
      // 宿主自己的内联样式始终是最新值（拖动时每帧更新）。
      const hostCols = frame.style.getPropertyValue('grid-template-columns')
      const hostFirst = /^\s*([0-9.]+)px\b/.exec(hostCols)
      const sideW = hostFirst ? parseFloat(hostFirst[1]) : Math.max(0, paneLeft - frameLeft)
      const minRb = 300
      const minCol = 240
      let want
      if (rbUserWidth == null) {
        const avail = Math.max(0, vw - sideW)
        const maxContent = Math.max(minCol, avail - minRb - gap - rightMargin)
        const C = Math.min(contentW, maxContent)
        const centerTarget = gap + C + rightMargin
        want = Math.max(minRb, avail - centerTarget)
      } else {
        const maxWant = Math.max(minRb, vw - sideW - gap - minCol - rightMargin)
        want = Math.min(Math.max(minRb, rbUserWidth), maxWant)
      }
      const firstTrack = sideW.toFixed(2) + 'px'
      frame.dataset.lcFrame = '1'
      rbOverride = true
      const html = document.documentElement
      lcSet(html, '--lc-frame-cols', firstTrack + ' minmax(0px, 1fr) ' + want.toFixed(2) + 'px')
      lcSet(html, '--lc-rightbar-w', want.toFixed(2) + 'px')
      // 右侧栏把手是 8px 宽、以分割线为中心（transform: translateX(-50%)）。
      // 滚动条现在贴着分割线，若把手仍居中会盖住滑块；向右平移半个把手宽度，
      // 让把手完全落在右侧栏一侧，滑块和把手互不重叠。
      const handleShift = 4
      lcSet(html, '--lc-rb-left', (vw - want + handleShift).toFixed(2) + 'px')
      html.setAttribute('data-lc-rb', '1')
    }

    /** 把输入框卡片、dock 行、提示条钉到列的矩形上 */
    function sync() {
      syncRecordsTab()
      const card = document.querySelector('[data-composer-card]')
      if (!card) return

      // 新建任务页：没有消息列，按「列本该在的位置」算一个矩形，输入框照样靠左
      if (!isActive()) {
        clearHeaders()
        clearToBottom()
        if (!isHero()) {
          clearRightbar()
          return
        }
        const hb = heroBox()
        if (!hb || hb.width < 120) return
        pin(card, hb)
        const heroRoot = findRoot(card)
        if (heroRoot) {
          for (const child of heroRoot.children) {
            const cls = typeof child.className === 'string' ? child.className : ''
            if (cls.includes('_notice')) pin(child, hb)
            else if (cls.includes('_dock')) fitCenter(child, hb)
          }
        }
        syncRightbar(hb)
        syncStack(hb)
        syncPanels(hb)
        syncHeroBlock(hb)
        syncHandles(hb)
        mark(card, hb)
        return
      }

      const col = findColumn()
      if (!col) return

      const box = alignColumn(col)
      if (!box || box.width < 120) return

      pin(card, box)

      const root = findRoot(card)
      if (root) {
        for (const child of root.children) {
          const cls = typeof child.className === 'string' ? child.className : ''
          if (cls.includes('_notice')) pin(child, box)
          // 状态栏 / 配额这类 dock 行：宽高不动，只在父级内容盒内做水平居中（见 fitCenter）
          else if (cls.includes('_dock')) fitCenter(child, box)
        }
      }

      syncHeader(box)
      syncToBottom(box)
      syncRightbar(box)
      syncStack(box)
      syncPanels(box)
      // 轮次导轨已屏蔽（功能迁入「记录」页签），不再同步它的位置。
      syncHandles(box)
      mark(card, box)
    }

    let queued = false
    let disposed = false
    function run() {
      if (!queued || disposed) return
      queued = false
      try {
        sync()
      } catch {}
    }
    /**
     * rAF 在窗口最小化/后台标签页时会被挂起，光靠它会出现「列已经变了、卡片还停在旧位置」。
     * 所以同时挂一个定时兜底，谁先到算谁的。
     */
    function schedule() {
      if (queued || disposed) return
      queued = true
      requestAnimationFrame(run)
      setTimeout(run, 60)
    }

    /**
     * 拖动把手时每帧改 --dsh-chat-user-width，这里同步跟一帧。
     * 只在整个指针按下且命中宽度把手时才触发：无差别挂在 pointermove 上会让
     * 每次普通鼠标移动都跑一遍整套强制布局（历史实测占主线程采样 38%）。
     */
    let dragActive = false
    function onPointerDown(e) {
      const t = e && e.target
      const widthHandle = !!(t && t.closest && t.closest('[data-width-handle], [data-dcu-width-handle]'))
      const sidebarHandle = !!(t && t.closest && t.closest('[data-side="sidebar"]'))
      // 右侧栏未打开时宿主自己控制轨道，不必在拖左侧栏时每帧同步。
      dragActive = widthHandle || (sidebarHandle && rbOverride)
    }
    function onPointerUp() {
      dragActive = false
    }
    function onPointerMove(e) {
      if (e && !e.buttons) {
        dragActive = false
        return
      }
      if (dragActive) schedule()
    }

    /** 右侧栏把手：插件接管拖拽，避免宿主 setRightbar 偏好与插件的宽度覆盖互相打架。 */
    function onRightbarDown(e) {
      if (!rbOverride || !e || e.button !== 0) return
      const t = e.target
      if (!t || !t.closest || !t.closest('[data-side="rightbar"]')) return
      const rbCol = document.querySelector('[data-rightbar-col]')
      if (!rbCol) return
      e.preventDefault()
      e.stopPropagation()
      rbDrag = { origin: e.clientX, base: rbCol.getBoundingClientRect().width }
      window.addEventListener('pointermove', onRightbarMove, { passive: false })
      window.addEventListener('pointerup', onRightbarUp, true)
      window.addEventListener('pointercancel', onRightbarUp, true)
    }
    function onRightbarMove(e) {
      if (!rbDrag) return
      if (e.buttons === 0) {
        onRightbarUp(e)
        return
      }
      e.preventDefault()
      const dx = e.clientX - rbDrag.origin
      rbUserWidth = rbDrag.base - dx
      schedule()
    }
    function onRightbarUp() {
      if (!rbDrag) return
      rbDrag = null
      window.removeEventListener('pointermove', onRightbarMove)
      window.removeEventListener('pointerup', onRightbarUp, true)
      window.removeEventListener('pointercancel', onRightbarUp, true)
      schedule()
    }

    // 只记录本模块自己改过的行内样式属性；不再全局改写 CSSStyleDeclaration，
    // 避免模块重载/卸载时把宿主后来写入的属性（例如模型选择器的锚点变量）一起恢复掉。
    const tracked = new Map()
    const snapshotOf = (el, prop) => el.style.getPropertyValue(prop) + '|' + el.style.getPropertyPriority(prop)
    const remember = (el, prop) => {
      if (!el || !el.style) return null
      let map = tracked.get(el)
      if (!map) { map = new Map(); tracked.set(el, map) }
      let entry = map.get(prop)
      if (!entry) {
        entry = { value: el.style.getPropertyValue(prop), priority: el.style.getPropertyPriority(prop), last: null }
        map.set(prop, entry)
      }
      return entry
    }
    const lcSet = (el, prop, value, priority) => {
      const entry = remember(el, prop)
      if (!entry) return
      el.style.setProperty(prop, value, priority)
      entry.last = snapshotOf(el, prop)
    }
    const lcRemove = (el, prop) => {
      const entry = remember(el, prop)
      if (!entry) return
      el.style.removeProperty(prop)
      entry.last = snapshotOf(el, prop)
    }
    const restoreTracked = () => {
      for (const [el, map] of tracked) {
        for (const [prop, entry] of map) {
          if (entry.last === null) continue
          if (snapshotOf(el, prop) !== entry.last) continue
          if (entry.value === '') el.style.removeProperty(prop)
          else el.style.setProperty(prop, entry.value, entry.priority)
        }
      }
      tracked.clear()
    }

    function mount() {
      disposed = false
      const style = document.createElement('style')
      style.dataset.plugin = 'dsh-left-chat'
      style.textContent = css
      document.head.appendChild(style)

      const ro = new ResizeObserver(schedule)
      const seen = new WeakSet()

      // 左侧栏拖动时宿主只更新 frame 的内联 grid-template-columns（React 状态），
      // 监听该属性变化，把新的侧栏宽度同步进 --lc-frame-cols，分割线才会跟着走。
      let frameObserver = null
      let observedFrame = null
      const observeFrame = () => {
        const frame = document.querySelector('[data-lc-frame]')
        if (frame === observedFrame) return
        if (frameObserver) frameObserver.disconnect()
        observedFrame = frame || null
        if (!frame) return
        frameObserver = new MutationObserver(() => { if (rbOverride) schedule() })
        frameObserver.observe(frame, { attributes: true, attributeFilter: ['style'] })
      }

      function observeAll() {
        observeFrame()
        const col = findColumn()
        const card = document.querySelector('[data-composer-card]')
        const root = card ? findRoot(card) : null
        for (const el of [col, card, root]) {
          if (el && !seen.has(el)) {
            seen.add(el)
            ro.observe(el)
          }
        }
        schedule()
      }

      // 切会话、hero -> active、折叠面板都会重建子树，靠这个兜住
      const mo = new MutationObserver(observeAll)
      mo.observe(document.body, { childList: true, subtree: true })

      // 拖把手时宿主只改 CSS 变量，列的 ResizeObserver 会触发，但首帧仍有延迟，
      // 这里再补一个 pointermove 兜底，让把手一帧不落地跟着走。
      window.addEventListener('resize', schedule, { passive: true })
      document.addEventListener('pointerdown', onRightbarDown, { capture: true, passive: false })
      document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true })
      document.addEventListener('pointerup', onPointerUp, { capture: true, passive: true })
      document.addEventListener('pointercancel', onPointerUp, { capture: true, passive: true })
      document.addEventListener('pointermove', onPointerMove, { passive: true })
      const onDocClick = () => { setTimeout(syncRecordsTab, 0) }
      document.addEventListener('click', onDocClick, true)
      // 兜底轮询：宿主改宽度变量时不一定有事件可捕捉；只在宽度变量真的变了才同步，
      // 静止时不做 querySelectorAll / getBoundingClientRect，完全不产生布局开销。
      const widthSig = () => {
        const root = document.querySelector('[data-phase]') || document.querySelector('[data-content-phase]')
        const content = document.querySelector('[data-conversation-content]')
        const frame = document.querySelector('[data-lc-frame]')
        return [
          root ? root.style.getPropertyValue('--dsh-chat-user-width') : '',
          root ? root.style.getPropertyValue('--dcu-hero-chat-width') : '',
          root ? root.style.getPropertyValue('--dcu-chat-content-width') : '',
          content ? content.style.getPropertyValue('--dsh-chat-user-width') : '',
          content ? content.style.getPropertyValue('--dsh-chat-content-width') : '',
          (() => {
            const rb = document.querySelector('[data-sidebar-right-panel]')
            return rb ? (rb.getAttribute('data-sidebar-right-open') || '') + '|' + (rb.getAttribute('data-sidebar-right-panel') || '') : ''
          })(),
          frame ? frame.style.getPropertyValue('grid-template-columns') : '',
        ].join('|')
      }
      let lastWidth = widthSig()
      const timer = setInterval(() => {
        const w = widthSig()
        if (w !== lastWidth) {
          lastWidth = w
          schedule()
        }
      }, 500)
      observeAll()
      const bootTimers = [300, 900, 2000].map((d) => setTimeout(schedule, d))

      return () => {
        disposed = true
        for (const t of bootTimers) clearTimeout(t)
        mo.disconnect()
        ro.disconnect()
        if (frameObserver) frameObserver.disconnect()
        clearInterval(timer)
        window.removeEventListener('resize', schedule)
        document.removeEventListener('pointerdown', onRightbarDown, true)
        document.removeEventListener('pointerdown', onPointerDown, true)
        document.removeEventListener('pointerup', onPointerUp, true)
        document.removeEventListener('pointercancel', onPointerUp, true)
        document.removeEventListener('pointermove', onPointerMove)
        document.removeEventListener('click', onDocClick, true)
        // 先恢复被本模块改过的行内样式，再撤掉其它 DOM 标记。
        restoreTracked()
        clearRightbar()
        for (const el of document.querySelectorAll('[data-lc-header], [data-lc-to-bottom], [data-lc-frame]')) {
          delete el.dataset.lcHeader
          delete el.dataset.lcToBottom
          delete el.dataset.lcFrame
        }
        for (const el of document.querySelectorAll('[data-lc-records-tab]')) el.remove()
        for (const el of document.querySelectorAll('[data-conversation-tabs]')) {
          delete el.dataset.lcTabBase
          delete el.dataset.lcTabActive
        }
        style.remove()
        if (lastMark) document.title = baseTitle ?? document.title
      }
    }

    /** 把「记录」页签插到宿主页签行「编队」后面并同步激活态（宿主只渲染前 4 个页签）。 */
    function syncRecordsTab() {
      if (disposed) return
      const recordsLabel = t('records.tab')
      const recordsLabels = [recordsLabel, '记录', 'Records']
      const tabsEl = document.querySelector('[data-conversation-tabs]')
      if (!tabsEl) return
      const hostTabs = [...tabsEl.querySelectorAll('button[role="tab"]')].filter(b => !b.hasAttribute('data-lc-records-tab'))
      if (hostTabs.length === 0) return
      // 宿主自己把「记录」视图渲染成真实页签时（会话区够宽、可见页签数 >= 5），
      // 不再注入额外按钮，避免出现两个「记录」页签。
      const hostRecordsTab = hostTabs.find(b => recordsLabels.includes((b.textContent || '').trim()))
      if (hostRecordsTab) {
        const injected = tabsEl.querySelector('button[data-lc-records-tab]')
        if (injected) injected.remove()
        return
      }
      const activeHost = hostTabs.find(b => b.getAttribute('aria-selected') === 'true')
      const inactiveHost = hostTabs.find(b => b.getAttribute('aria-selected') !== 'true') || hostTabs[0]
      const baseClass = inactiveHost.className
      if (!tabsEl.dataset.lcTabBase) tabsEl.dataset.lcTabBase = baseClass
      if (activeHost && !tabsEl.dataset.lcTabActive) tabsEl.dataset.lcTabActive = activeHost.className
      let activeClass = tabsEl.dataset.lcTabActive
      if (!activeClass) {
        const token = (baseClass.split(/\s+/).find(t => t.includes('_tab')) || '')
        const prefix = token.split('_')[0]
        activeClass = prefix ? baseClass + ' ' + prefix + '_tabActive' : baseClass
        tabsEl.dataset.lcTabActive = activeClass
      }
      const labelSample = activeHost?.querySelector('span') || inactiveHost.querySelector('span')
      const labelClass = labelSample ? labelSample.className : ''
      const isActive = !!document.querySelector('.lc-records') || !activeHost
      let btn = tabsEl.querySelector('button[data-lc-records-tab]')
      if (!btn) {
        btn = document.createElement('button')
        btn.type = 'button'
        btn.setAttribute('role', 'tab')
        btn.setAttribute('data-lc-records-tab', '1')
        const span = document.createElement('span')
        if (labelClass) span.className = labelClass
        span.textContent = recordsLabel
        btn.appendChild(span)
        btn.addEventListener('click', (e) => {
          e.preventDefault()
          e.stopPropagation()
          selectRecordsView()
        })
      }
      if (labelClass && btn.firstElementChild && btn.firstElementChild.className !== labelClass) {
        btn.firstElementChild.className = labelClass
      }
      if (btn.firstElementChild && btn.firstElementChild.textContent !== recordsLabel) {
        btn.firstElementChild.textContent = recordsLabel
      }
      btn.className = isActive ? activeClass : baseClass
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false')
      const last = hostTabs[hostTabs.length - 1]
      if (last && last.nextSibling !== btn) last.insertAdjacentElement('afterend', btn)
    }

    /** 点击注入的「记录」页签：打开宿主「更多会话视图」菜单并点其中的「记录」项。 */
    function selectRecordsView() {
      if (disposed) return
      const menuBtn = document.querySelector('button.wSkVaW_viewsMore, button[aria-label="更多会话视图"], button[aria-label="More conversation views"]')
      if (!menuBtn) return
      menuBtn.click()
      const start = performance.now()
      const recordsLabels = [t('records.tab'), '记录', 'Records']
      const tick = () => {
        if (disposed) return
        const menus = [...document.querySelectorAll('[role="menu"]')]
        for (const menu of menus) {
          const item = [...menu.querySelectorAll('button, [role="menuitem"], [role="menuitemradio"]')]
            .find(e => !e.hasAttribute('data-lc-records-tab') && recordsLabels.includes((e.textContent || '').trim()))
          if (item) { item.click(); setTimeout(syncRecordsTab, 30); return }
        }
        if (performance.now() - start < 1500) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }

    /** 「记录」页签：按轮次列出每轮提示词，点击快速跳转到对应轮次。 */
    function createRecordsView(ctx) {
      const h = React.createElement
      function useFace(face) {
        const subscribe = React.useCallback((cb) => {
          if (!face) return () => {}
          try { return face.subscribe(cb) } catch { return () => {} }
        }, [face])
        const getSnapshot = React.useCallback(() => {
          if (!face) return undefined
          try { return face.getSnapshot() } catch { return undefined }
        }, [face])
        return React.useSyncExternalStore(subscribe, getSnapshot)
      }
      return function RecordsView(props) {
        const sessionId = props && props.sessionId
        const session = React.useMemo(() => {
          if (!sessionId) return undefined
          try { return ctx.sessions.binding(sessionId)?.session } catch { return undefined }
        }, [sessionId])
        const outlineFace = React.useMemo(() => {
          try { return session && session.projections ? session.projections.faceOf('turnOutline') : null } catch { return null }
        }, [session])
        const outline = useFace(outlineFace)
        const chatFace = React.useMemo(() => {
          if (!sessionId) return null
          try { return ctx.uiConversation.binding(sessionId).target('chat') } catch { return null }
        }, [sessionId])
        const chatSnap = useFace(chatFace)
        const turns = Array.isArray(outline) ? outline : []
        const oldestSeq = turns.length ? turns[0].seq : null
        const [loadingFull, setLoadingFull] = React.useState(false)
        const [busyTurn, setBusyTurn] = React.useState(null)
        const [error, setError] = React.useState(null)
        // 打开记录页时后台把历史加载完整，拿到每轮完整提示词（未加载完先显示 turnOutline 的预览）
        React.useEffect(() => {
          if (!session || oldestSeq == null) return
          let alive = true
          let hasMore = false
          try { hasMore = !!session.getSnapshot().hasMore } catch {}
          if (!hasMore) return
          setLoadingFull(true)
          let promise
          try { promise = session.loadThrough(oldestSeq) } catch { promise = Promise.resolve() }
          Promise.resolve(promise).catch(() => {}).finally(() => { if (alive) setLoadingFull(false) })
          return () => { alive = false }
        }, [session, oldestSeq])
        const prompts = React.useMemo(() => {
          const map = new Map()
          if (!chatSnap || !chatSnap.nodes || !chatSnap.locations) return map
          for (const t of turns) {
            let keys = []
            try { keys = chatSnap.locations.getTurn(t.turn) || [] } catch {}
            for (const key of keys) {
              let node
              try { node = chatSnap.nodes.get(key) } catch {}
              if (!node || node.kind !== 'user' || !node.data) continue
              const content = node.data.content
              if (!Array.isArray(content)) continue
              const text = content
                .filter(b => b && b.type === 'text' && typeof b.text === 'string')
                .map(b => b.text)
                .join('\n')
                .trim()
              if (text) { map.set(t.turn, text); break }
            }
          }
          return map
        }, [chatSnap, turns])
        const jump = React.useCallback(async (entry) => {
          if (busyTurn !== null) return
          setBusyTurn(entry.turn)
          setError(null)
          try {
            // 切回「对话」页签
            const tabButtons = [...document.querySelectorAll('[data-conversation-tabs] button[role="tab"]')]
            const chatTab = tabButtons.find(b => {
              if (b.hasAttribute('data-lc-records-tab')) return false
              const label = (b.textContent || '').trim()
              return label === '对话' || label === 'Chat'
            }) || tabButtons.find(b => !b.hasAttribute('data-lc-records-tab')) || tabButtons[0]
            if (chatTab) chatTab.click()
            // 借宿主隐藏的轮次导轨按钮跳转：它自带未加载历史的分页加载 + 滚动落点校正。
            const idx = turns.findIndex(t => t.turn === entry.turn)
            const start = performance.now()
            let mark = null
            while (performance.now() - start < 4500) {
              const nav = document.querySelector('nav[aria-label="轮次导航"], nav[aria-label="Turn navigation"]')
              if (nav && idx >= 0) {
                mark = nav.querySelector('button[data-index="' + idx + '"]')
                if (!mark) {
                  const scroller = nav.querySelector('[class*="_scroller"]') || nav.firstElementChild
                  if (scroller) {
                    const targetTop = Math.max(0, idx * 10 - 25)
                    if (Math.abs(scroller.scrollTop - targetTop) > 1 || idx * 10 > scroller.clientHeight) {
                      scroller.scrollTop = targetTop
                      scroller.dispatchEvent(new Event('scroll', { bubbles: true }))
                    }
                  }
                } else break
              }
              await new Promise(r => setTimeout(r, 60))
            }
            if (mark) {
              mark.click()
              return
            }
            // 兜底：导轨按钮不可用时自己 loadThrough 后滚动到该轮 DOM
            if (session && typeof entry.seq === 'number') { try { await session.loadThrough(entry.seq) } catch {} }
            await new Promise(r => setTimeout(r, 250))
            const anchor = [...document.querySelectorAll('[data-chat-turn="' + entry.turn + '"]')]
              .find(el => el.getAttribute('data-chat-flow-kind') === 'user')
              || document.querySelector('[data-chat-turn="' + entry.turn + '"]')
            if (anchor) anchor.scrollIntoView({ behavior: 'auto', block: 'start' })
            else setError({ key: 'records.errorNotLocated', params: { turn: entry.turn } })
          } catch (e) {
            setError({ key: 'records.errorJump', params: { detail: e && e.message ? e.message : String(e) } })
          } finally {
            setBusyTurn(null)
          }
        }, [busyTurn, session, sessionId, turns])
        return h('div', { className: 'lc-records', 'data-lc-records': '' },
          h('div', { className: 'lc-records-head' },
            h('span', null, t('records.count', { count: turns.length })),
            loadingFull ? h('span', { className: 'lc-records-sub' }, t('records.loading')) : null,
          ),
          error ? h('div', { className: 'lc-records-err' }, t(error.key, error.params)) : null,
          turns.length === 0
            ? h('div', { className: 'lc-records-empty' }, t('records.empty'))
            : turns.map(turn => {
              const prompt = prompts.get(turn.turn) || turn.prompt || t('records.noPrompt')
              return h('button', {
                key: turn.turn,
                type: 'button',
                className: 'lc-records-item',
                disabled: busyTurn !== null,
                title: t('records.jumpTo', { turn: turn.turn }),
                onClick: () => { void jump(turn) },
              },
                h('span', { className: 'lc-records-round' }, t('records.turn', { turn: turn.turn })),
                h('span', { className: 'lc-records-prompt' }, prompt),
              )
            }),
        )
      }
    }

    return {
      inject: ['slots', 'sessions', 'uiConversation', 'locale'],
      apply(ctx) {
        ctx.effect(mount)
        ctx.effect(() => {
          if (!ctx.locale || typeof ctx.locale.subscribe !== 'function') return
          return ctx.locale.subscribe(() => { schedule() })
        }, 'left-align: locale sync')
        try {
          if (ctx.slots && typeof ctx.slots.inject === 'function') {
            const RecordsView = createRecordsView(ctx)
            ctx.slots.inject('conversation.view', () => ctx.slots.register({
              name: 'conversation.view',
              id: 'lc-records',
              order: 40,
              label: () => t('records.tab'),
              locale: EFFICIENT_UI_NS,
            }, RecordsView))
          }
        } catch (err) {
          console.error('[dsh-left-chat] register 记录 view failed', err)
        }
      },
    }
}
