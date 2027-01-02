/* dsh-session-recency client extracted into a toggleable module */
function createSessionRecencyModule(require, t) {

    const React = require('react');
    const h = React.createElement;

    const PIN_INTERVAL_MS = 3000;
    const TICK_MS = 30000;
    const MEASURE_MS = 800;
    const MAX_ROWS = 50;
    /** Finished rows share the same list, so they get their own (smaller) cap. */
    const MAX_DONE_ROWS = 20;

    /** Header strip above the rows. */
    const HEAD_H = 30;
    /** One active-session row. */
    const ROW_H = 30;
    const PAD_BOTTOM = 4;
    /** Below this there is not enough vertical room to be worth a strip. */
    const MIN_HEIGHT = 60;
    /** Below this the left-over width cannot hold a readable row. */
    const MIN_WIDTH = 72;
    /** Keeps the strip off the column's outer edge. */
    const GUTTER = 4;
    /** Breathing room between the last row label and the strip. */
    const LABEL_GAP = 5;
    /** The sidebar is only worth splitting at this width or wider. */
    const MIN_COLUMN_WIDTH = 180;
    /** Used for the strip's left edge when no label could be measured. */
    const FALLBACK_LABEL_SHARE = 0.34;
    /** Below this the header keeps only the dots and their counts. */
    const NARROW_WIDTH = 115;

    /** Below this the row timestamps are dropped as well. */
    const TIGHT_WIDTH = 92;
    /** Horizontal inset of the header halves, so neither hugs the strip edge. */
    const HEAD_PAD = 6;
    /** Where "finished but not opened yet" rows are remembered across reloads. */
    const COMPLETED_KEY = 'dsh-session-recency.completed.v1';
    /** How long a finished session keeps its row before it ages out. */
    const COMPLETED_TTL = 6 * 3600 * 1000;

    /** Marks the sidebar column while the strip is mounted. */
    const SPLIT_ATTR = 'data-dsr-split';

    const CSS = `
.dsr-dock{position:fixed;z-index:20;box-sizing:border-box;display:flex;flex-direction:column;padding:0 2px 4px 0;border-left:.5px solid var(--dsw-alias-border-l2,rgba(128,128,128,.18));border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-layer-1,#0d0d0d);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#0d0d0d) 94%,transparent);-webkit-backdrop-filter:blur(var(--dsh-glass-blur,12px));backdrop-filter:blur(var(--dsh-glass-blur,12px));overflow:hidden;pointer-events:auto;font-size:12px;line-height:16px;color:var(--dsw-alias-label-primary)}
.dsr-head{flex:none;height:${HEAD_H}px;display:flex;align-items:center;gap:0;min-width:0;padding:0 ${HEAD_PAD}px;color:var(--dsw-alias-label-tertiary);font-size:10px;font-weight:500}
.dsr-half{flex:1 1 0;min-width:0;display:flex;align-items:center;gap:2px;overflow:hidden}
.dsr-half[data-side=done]{justify-content:flex-end}
.dsr-half + .dsr-half{padding-left:2px}
.dsr-half-label{flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsr-dock[data-narrow=true] .dsr-half-label{display:none}
.dsr-pulse,.dsr-fixed{flex:none;width:6px;height:6px;border-radius:50%}
.dsr-pulse{background:var(--dsw-alias-state-business-primary,#3b82f6);animation:dsr-pulse 1.5s ease-in-out infinite}
.dsr-half[data-idle=true] .dsr-pulse{animation:none;opacity:.45}
.dsr-fixed{background:#eab308}
@keyframes dsr-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.75)}}
.dsr-pill{flex:none;display:inline-flex;align-items:center;gap:3px;min-width:0}
.dsr-count{flex:none;min-width:8px;padding:0 1px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);font-size:10px;line-height:14px;text-align:center;font-variant-numeric:tabular-nums}
.dsr-list{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:1px;padding-right:1px;scrollbar-width:thin;scrollbar-color:var(--dsw-alias-border-l3,rgba(128,128,128,.4)) transparent;overscroll-behavior:contain}
.dsr-list::-webkit-scrollbar{width:6px}
.dsr-list::-webkit-scrollbar-track{background:transparent}
.dsr-list::-webkit-scrollbar-thumb{background:var(--dsw-alias-border-l3,rgba(128,128,128,.4));border-radius:3px}
.dsr-list::-webkit-scrollbar-thumb:hover{background:var(--dsw-alias-label-tertiary,rgba(128,128,128,.6))}
.dsr-row{flex:none;display:flex;align-items:center;gap:5px;width:100%;height:${ROW_H}px;margin:0;padding:0 4px;box-sizing:border-box;border:0;border-radius:var(--dsw-radius-sm,6px);background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;overflow:hidden}
.dsr-row:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsr-row:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#3b82f6);outline-offset:-2px}
.dsr-dot{flex:none;width:6px;height:6px;box-sizing:border-box;border-radius:50%;font-size:0;line-height:0;color:transparent}
.dsr-row[data-kind=active] .dsr-dot{background:var(--dsw-alias-state-business-primary,#3b82f6);animation:dsr-pulse 1.5s ease-in-out infinite}
.dsr-row[data-kind=pending] .dsr-dot{background:var(--dsw-alias-state-warn-primary,#f97316);box-shadow:0 0 0 1.5px rgba(249,115,22,.25)}
.dsr-row[data-kind=done] .dsr-dot{background:#eab308}
.dsr-row[data-kind=done] .dsr-name{color:var(--dsw-alias-label-secondary)}
.dsr-sep{flex:none;height:1px;margin:2px 1px;background:var(--dsw-alias-border-l3,rgba(128,128,128,.4));opacity:.45}
.dsr-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dsr-meta{flex:none;font-size:10px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}
.dsr-dock[data-tight="true"] .dsr-meta{display:none}
/* The original rows keep every metric they have: position, size, icons, type,
   spacing. Only the two shell decorations that would sit underneath the strip
   are dropped, and the strip is measured to start past the widest row label so
   nothing else is ever covered. */
[${SPLIT_ATTR}="1"] .dcu-sb-shortcut,
[${SPLIT_ATTR}="1"] .dcu-sb-chevron{
  display:none !important;
}
/* The expanded More menu drops below the strip, so it keeps the full column. */
`;

    const COLUMN_SELECTORS = ['[class*="sidebarCol"]'];

    /** Row blocks that new-session / plugins / more live in. */
    const LIST_SELECTORS = [
      'nav[data-dcu-sb-root]',
      '[data-dcu-sb-root]',
      'nav[class*="panelList"]',
      '[class*="panelList"]',
    ];

    /** New-session row, used as the top edge of the split block when present. */
    const NEW_SESSION_SELECTORS = [
      '.dcu-sb-new-session-section button',
      // @michengai/dsh-codex-ui HOC takeover moves the row out of the nav and
      // into the shell's [data-slot="sidebar.session.action"] outlet, with a
      // hyphenated class instead of the shell's "newSession". Without this the
      // dock falls back to the nav top (the Plugins row) and sits too low.
      '.dcu-sb-new-session-row',
      '[data-slot="sidebar.session.action"] button',
      'button[class*="newSession"]',
    ];

    /** Expanded-menu content that must not affect the split block height. */
    const ACCORDION_SELECTOR = '.dcu-sb-accordion';

    /** First element of the group that is actually laid out. */
    function firstLaidOut(selectors) {
      if (typeof document === 'undefined') return null;
      for (let i = 0; i < selectors.length; i += 1) {
        let found = null;
        try {
          found = document.querySelectorAll(selectors[i]);
        } catch (error) {
          found = null;
        }
        if (!found) continue;
        for (let j = 0; j < found.length; j += 1) {
          const el = found[j];
          if (el.getClientRects().length === 0) continue;
          const rect = el.getBoundingClientRect();
          if (rect.height <= 0 || rect.width <= 0) continue;
          return { el: el, rect: rect };
        }
      }
      return null;
    }

    function firstMatch(selectors) {
      if (typeof document === 'undefined') return null;
      for (let i = 0; i < selectors.length; i += 1) {
        try {
          const el = document.querySelector(selectors[i]);
          if (el) return el;
        } catch (error) {
          // ignore invalid selector and keep looking
        }
      }
      return null;
    }

    /**
     * codex-ui draws its own sidebar with dcu-* classes; the native DSH sidebar
     * has none. Its New Session row is left-aligned, so the strip can start at
     * the top row (as it did before the native-only alignment fix). The native
     * sidebar centers that label, so there the strip must start at the panel
     * list instead.
     */
    function isCodexSidebar() {
      return !!firstMatch([
        'nav[data-dcu-sb-root]',
        '[data-dcu-sb-root]',
        '[data-dcu-sidebar-active]',
        '.dcu-sb-row',
      ]);
    }

    /**
     * Bottom of the top row block: the last row button that is not inside the
     * More menu's accordion. The accordion grows when More is expanded, and the
     * strip should stay anchored to the rows rather than stretch with it.
     */
    function blockBottom(block, top) {
      let best = null;
      let buttons = [];
      try {
        buttons = block.el.querySelectorAll('button');
      } catch (error) {
        buttons = [];
      }
      for (let i = 0; i < buttons.length; i += 1) {
        const el = buttons[i];
        if (el.closest(ACCORDION_SELECTOR)) continue;
        if (el.getClientRects().length === 0) continue;
        const rect = el.getBoundingClientRect();
        if (rect.height <= 0) continue;
        if (best === null || rect.bottom > best) best = rect.bottom;
      }
      if (best === null) return block.rect.bottom;
      return Math.max(top, best + 2);
    }

    /**
     * True when el (or an ancestor up to root) is currently invisible to the
     * user: aria-hidden, display:none, visibility:hidden or opacity:0. The
     * native sidebar keeps its New Session shortcut and the panel unpin action
     * in the DOM at opacity 0 (they only fade in on hover), so counting them
     * would push the dock off the column or leave a dead gap beside it.
     */
    function hiddenElement(el, root) {
      let node = el;
      while (node) {
        if (node.getAttribute && node.getAttribute('aria-hidden') === 'true') return true;
        try {
          const style = window.getComputedStyle(node);
          if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return true;
          if (style.opacity !== '' && Number(style.opacity) === 0) return true;
        } catch (error) {
          // Detached node or no layout engine: keep measuring it.
        }
        if (node === root) break;
        node = node.parentElement;
      }
      return false;
    }

    function hiddenText(node, root) {
      return hiddenElement(node.parentElement, root);
    }

    /**
     * Right edge of the visible text inside el, or null when el has no text.
     * Walking text nodes (rather than the element box) keeps SVG icons and
     * other non-label controls from inflating the measured label edge.
     */
    function textRight(el) {
      let edge = null;
      if (!el) return edge;
      try {
        if (typeof document.createTreeWalker === 'function') {
          const walker = document.createTreeWalker(el, 4 /* NodeFilter.SHOW_TEXT */);
          let node = walker.nextNode();
          while (node) {
            if (node.nodeValue && node.nodeValue.trim() !== '' && !hiddenText(node, el)) {
              const range = document.createRange();
              range.selectNodeContents(node);
              const rects = range.getClientRects();
              for (let j = 0; j < rects.length; j += 1) {
                if (rects[j].width <= 0) continue;
                if (edge === null || rects[j].right > edge) edge = rects[j].right;
              }
            }
            node = walker.nextNode();
          }
        } else {
          const range = document.createRange();
          range.selectNodeContents(el);
          const rects = range.getClientRects();
          for (let j = 0; j < rects.length; j += 1) {
            if (rects[j].width <= 0) continue;
            if (edge === null || rects[j].right > edge) edge = rects[j].right;
          }
        }
      } catch (error) {
        edge = null;
      }
      return edge;
    }

    /**
     * Right edge of the widest row label in the block, in viewport pixels.
     * The rows themselves must never move, so the strip starts past whatever
     * text they already occupy instead of shortening them to make room.
     */
    function labelRight(block, extra) {
      let best = null;
      if (extra) best = textRight(extra);
      let rows = [];
      try {
        rows = block.el.querySelectorAll('.dcu-sb-row, button');
      } catch (error) {
        rows = [];
      }
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        if (row.closest(ACCORDION_SELECTOR)) continue;
        if (row.getClientRects().length === 0) continue;
        const rowRect = row.getBoundingClientRect();
        if (rowRect.height <= 0) continue;
        // Icon-only controls (e.g. the native sidebar's pin/unpin button) are
        // not labels; skip them here and keep them clear via controlLeft().
        if ((row.textContent || '').trim() === '') continue;
        const label = row.querySelector('.dcu-sb-title') || row;
        const edge = textRight(label);
        if (edge === null) continue;
        if (best === null || edge > best) best = edge;
      }
      return best;
    }

    /**
     * Left edge of standalone icon-only controls inside the block (the native
     * sidebar's pin/unpin button). They must stay clickable beside the strip;
     * codex-ui's row decorations (inside .dcu-sb-row) are hidden by scoped CSS.
     */
    function controlLeft(block) {
      let best = null;
      let buttons = [];
      try {
        buttons = block.el.querySelectorAll('button');
      } catch (error) {
        buttons = [];
      }
      for (let i = 0; i < buttons.length; i += 1) {
        const el = buttons[i];
        if (el.closest(ACCORDION_SELECTOR)) continue;
        if (el.closest('.dcu-sb-row')) continue;
        if ((el.textContent || '').trim() !== '') continue;
        if (el.getClientRects().length === 0) continue;
        // Hover-only controls (the native unpin action) are not laid out as
        // part of the resting sidebar; let the strip align with the rows.
        if (hiddenElement(el, block.el)) continue;
        const rect = el.getBoundingClientRect();
        if (rect.height <= 0 || rect.width <= 0) continue;
        if (best === null || rect.left < best) best = rect.left;
      }
      return best;
    }

    /** Right edge of the widest visible row in the block, in viewport pixels. */
    function rowRight(block) {
      let best = null;
      let rows = [];
      try {
        rows = block.el.querySelectorAll('.dcu-sb-row, button');
      } catch (error) {
        rows = [];
      }
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        if (row.closest(ACCORDION_SELECTOR)) continue;
        if (row.getClientRects().length === 0) continue;
        const rect = row.getBoundingClientRect();
        if (rect.height <= 0 || rect.width <= 0) continue;
        if (best === null || rect.right > best) best = rect.right;
      }
      return best;
    }

    function sameBox(a, b) {
      if (a === b) return true;
      if (!a || !b) return false;
      return a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height;
    }

    /**
     * Viewport rect the dock should occupy: the space to the right of the widest
     * upper-sidebar row label, from the top of the New Session row to the bottom
     * of the row block (Plugins / More). Returns null whenever there is no room.
     *
     * Nothing here mutates the sidebar. The strip is the only thing that shrinks.
     */
    function readDock() {
      if (typeof document === 'undefined') return null;
      const column = firstMatch(COLUMN_SELECTORS);
      if (!column) return null;
      // Collapsed rail: 56px wide, nothing to split.
      if (column.closest('[data-sidebar-collapsed]')) return null;
      // Drawer mode floats the whole column above the overlay layer, so a dock
      // here would sit behind it; the drawer is transient anyway.
      if (column.closest('[data-sidebar-drawer]')) return null;

      const block = firstLaidOut(LIST_SELECTORS);
      if (!block) return null;

      const colRect = column.getBoundingClientRect();
      const listRect = block.rect;
      if (colRect.width < MIN_COLUMN_WIDTH || listRect.height <= 0) return null;

      const newRow = firstLaidOut(NEW_SESSION_SELECTORS);
      const newRect = newRow ? newRow.rect : null;
      const fallback = colRect.left + colRect.width * FALLBACK_LABEL_SHARE;

      // The strip starts past the text the rows already show. The rows keep their
      // own width, so a narrow column yields a narrow strip, not narrower buttons.
      const panelEdge = labelRight(block, null);

      // Line the strip's right edge up with the rows and the Tasks/Channels tabs
      // instead of the column's painted edge; GUTTER only clamps a runaway rect.
      const rowsEdge = rowRight(block);
      const aligned = Math.round(rowsEdge === null ? block.rect.right : rowsEdge);
      let right = Math.min(aligned, Math.round(colRect.right - GUTTER));
      const controls = controlLeft(block);
      if (controls !== null) right = Math.min(right, Math.round(controls - LABEL_GAP));

      // Two vertical spans are possible, in order of preference:
      // 1. Only the panel block: top aligns with the first panel row (Plugins)
      //    and left starts past the widest panel label. The native sidebar
      //    centers the New Session label, so keeping its row would push the
      //    strip right and cover its text.
      // 2. From the New Session row down through the panel block: codex-ui's
      //    New Session row is left-aligned, so the strip keeps its original
      //    top alignment there. Native uses this only as a fallback when the
      //    panel block alone is too short to hold the strip.
      const panelSpan = {
        top: Math.round(listRect.top),
        left: Math.round((panelEdge === null ? fallback : panelEdge) + LABEL_GAP),
      };
      let fullSpan = null;
      if (newRect && newRect.top < listRect.top) {
        // The native sidebar centers the New Session label, so it can reach
        // farther right than every left-aligned panel label; measure it too.
        const newLabel = newRow.el.querySelector('.dcu-sb-title') || newRow.el;
        const newEdge = textRight(newLabel);
        const measured = newEdge === null
          ? panelEdge
          : (panelEdge === null ? newEdge : Math.max(panelEdge, newEdge));
        fullSpan = {
          top: Math.round(newRect.top),
          left: Math.round((measured === null ? fallback : measured) + LABEL_GAP),
        };
      }
      const spans = isCodexSidebar()
        ? (fullSpan ? [fullSpan, panelSpan] : [panelSpan])
        : (fullSpan ? [panelSpan, fullSpan] : [panelSpan]);

      for (let i = 0; i < spans.length; i += 1) {
        const span = spans[i];
        const bottom = blockBottom(block, span.top);
        const height = Math.round(bottom - span.top);
        if (height < MIN_HEIGHT) continue;
        const width = right - span.left;
        if (width < MIN_WIDTH) continue;
        return {
          left: span.left,
          top: span.top,
          width: width,
          height: height,
          column: column,
          narrow: width < NARROW_WIDTH,
          tight: width < TIGHT_WIDTH,
        };
      }
      return null;
    }

    /** Mark the column while the strip is mounted, so the scoped CSS applies. */
    function applySplit(column) {
      if (!column) return;
      try {
        column.setAttribute(SPLIT_ATTR, '1');
      } catch (error) {
        // A detached column is fine; the next measure retries.
      }
    }

    function clearSplit(column) {
      if (!column) return;
      try {
        column.removeAttribute(SPLIT_ATTR);
        // Leftovers from older builds that shrank the rows.
        column.removeAttribute('data-dsr-compact');
        column.removeAttribute('data-dsr-tight');
        column.style.removeProperty('--dsr-row-inset');
        column.style.removeProperty('--dsr-left-reclaim');
      } catch (error) {
        // Detached column: nothing left to restore.
      }
    }

    function relative(ts, now) {
      if (!ts || !Number.isFinite(ts)) return '';
      const delta = Math.max(0, now - ts);
      if (delta < 45000) return t('recency.justNow');
      if (delta < 3600000) return t('recency.minutes', { n: Math.floor(delta / 60000) });
      if (delta < 86400000) return t('recency.hours', { n: Math.floor(delta / 3600000) });
      return t('recency.days', { n: Math.floor(delta / 86400000) });
    }

    function pendingLabel(kind) {
      if (kind === 'approval') return t('recency.pending.approval');
      if (kind === 'plan-review') return t('recency.pending.planReview');
      if (kind === 'question') return t('recency.pending.question');
      return t('recency.pending.waiting');
    }

    /* ---- finished-but-unread bookkeeping ------------------------------- */

    function readCompleted() {
      try {
        const raw = window.localStorage.getItem(COMPLETED_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return {};
        return parsed;
      } catch (error) {
        return {};
      }
    }

    function writeCompleted(map) {
      try {
        window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(map));
      } catch (error) {
        // Private mode or a full quota: the dock still works for this page life.
      }
    }

    function ActiveSessionsDock(props) {
      const openSession = props.openSession;
      const boxRef = React.useRef(null);
      const columnRef = React.useRef(null);
      const prevActiveRef = React.useRef(null);
      const completedRef = React.useRef(null);
      const [box, setBox] = React.useState(null);
      const [now, setNow] = React.useState(function () { return Date.now(); });
      const [completed, setCompleted] = React.useState(readCompleted);
      const useLayoutEffect = React.useLayoutEffect || React.useEffect;

      if (completedRef.current === null) completedRef.current = completed;

      // Root-scope slots receive the global standard props (useSessions /
      // useSessionStatus). Select the whole snapshot so the identity stays
      // stable; the derived list is computed below instead.
      const listState = typeof props.useSessions === 'function'
        ? props.useSessions(function (state) { return state; })
        : undefined;
      const statusMap = typeof props.useSessionStatus === 'function'
        ? props.useSessionStatus(function (statuses) { return statuses; })
        : undefined;

      const active = React.useMemo(function () {
        const byId = (listState && listState.byId) || {};
        const lookup = typeof statusMap?.get === 'function'
          ? function (id) { return statusMap.get(id); }
          : function (id) { return statusMap ? statusMap[id] : undefined; };
        const out = [];
        Object.keys(byId).forEach(function (id) {
          const session = byId[id];
          if (!session || session.blank) return;
          if (session.origin === 'subagent') return;
          const status = lookup(id);
          const running = (status && status.running !== undefined ? status.running : session.running) === true;
          const pending = status ? status.pendingInteraction : undefined;
          if (!running && !pending) return;
          out.push({
            id: id,
            title: session.displayTitle || session.title || id.slice(0, 8),
            updatedAt: session.updatedAt || 0,
            running: running,
            pending: pending ? (pending.kind || true) : null,
          });
        });
        out.sort(function (a, b) { return b.updatedAt - a.updatedAt; });
        return out.slice(0, MAX_ROWS);
      }, [listState, statusMap]);

      // A session that was running and is not any more becomes "finished but not
      // opened yet": it keeps a row until it is clicked (or ages out, or starts
      // running again). This has to observe the transition, because once the
      // status is gone there is nothing left on the summary that says "it just
      // stopped".
      React.useEffect(function () {
        const now0 = Date.now();
        const live = {};
        active.forEach(function (row) { live[row.id] = row; });
        const previous = prevActiveRef.current;
        prevActiveRef.current = live;

        const store = completedRef.current || {};
        const next = {};
        Object.keys(store).forEach(function (id) {
          const record = store[id];
          if (!record) return;
          if (live[id]) return;
          if (now0 - (record.at || 0) > COMPLETED_TTL) return;
          next[id] = record;
        });
        if (previous) {
          Object.keys(previous).forEach(function (id) {
            if (live[id] || next[id]) return;
            const gone = previous[id];
            next[id] = {
              at: now0,
              title: gone.title,
              updatedAt: gone.updatedAt || now0,
            };
          });
        }
        let changed = Object.keys(next).length !== Object.keys(store).length;
        if (!changed) {
          const keys = Object.keys(next);
          for (let i = 0; i < keys.length; i += 1) {
            if (!store[keys[i]]) { changed = true; break; }
          }
        }
        if (!changed) return;
        completedRef.current = next;
        writeCompleted(next);
        setCompleted(next);
      }, [active]);

      const done = React.useMemo(function () {
        const store = completed || {};
        const out = [];
        Object.keys(store).forEach(function (id) {
          const record = store[id];
          if (!record) return;
          out.push({
            id: id,
            title: record.title || id.slice(0, 8),
            updatedAt: record.updatedAt || record.at || 0,
            at: record.at || 0,
          });
        });
        out.sort(function (a, b) { return b.at - a.at; });
        return out.slice(0, MAX_DONE_ROWS);
      }, [completed]);

      const total = active.length + done.length;

      React.useEffect(function () {
        if (total === 0) return undefined;
        const timer = setInterval(function () { setNow(Date.now()); }, TICK_MS);
        return function () { clearInterval(timer); };
      }, [total]);

      // Follow the column geometry: initial measure, sidebar drags (resize),
      // drawer toggles, and shell re-layouts after a collapse animation. The
      // split marker is (re)applied on every measure so it survives a column
      // remount and is always paired with the strip that justifies it.
      useLayoutEffect(function () {
        if (total === 0) return undefined;
        const commit = function (next) {
          const previous = columnRef.current;
          if (next) {
            applySplit(next.column);
            columnRef.current = next.column;
            if (previous && previous !== next.column) clearSplit(previous);
          } else if (previous) {
            clearSplit(previous);
            columnRef.current = null;
          }
          if (sameBox(boxRef.current, next)) return;
          boxRef.current = next;
          setBox(next);
        };
        const measure = function () { commit(readDock()); };
        measure();
        const timer = setInterval(measure, MEASURE_MS);
        window.addEventListener('resize', measure);
        return function () {
          clearInterval(timer);
          window.removeEventListener('resize', measure);
          clearSplit(columnRef.current);
          columnRef.current = null;
          boxRef.current = null;
        };
      }, [total]);

      if (total === 0) return null;
      if (!box) return null;

      const open = function (id) {
        try {
          if (typeof openSession === 'function') openSession(id);
        } catch (error) {
          console.error('[dsh-session-recency] openSession failed', error);
        }
      };

      // Clicking a finished row is the acknowledgement: drop it from the store
      // so it stops counting toward the yellow badge.
      const dismiss = function (id) {
        const store = completedRef.current || {};
        if (!store[id]) return;
        const next = Object.assign({}, store);
        delete next[id];
        completedRef.current = next;
        writeCompleted(next);
        setCompleted(next);
      };

      const half = function (side, dotClass, label, count, idle) {
        return h('span', {
          key: side,
          className: 'dsr-half',
          'data-side': side,
          'data-idle': idle ? 'true' : 'false',
        },
          h('span', { key: 'label', className: 'dsr-half-label' }, label),
          h('span', { key: 'pill', className: 'dsr-pill' },
            h('span', { key: 'dot', className: dotClass, 'aria-hidden': 'true' }),
            h('span', { key: 'n', className: 'dsr-count' }, String(count)),
          ),
        );
      };

      // <header>, not <div>: neighbouring plugins scan `div,section` inside the
      // overlay layer for centred panels and would restyle a div here.
      const head = h('header', { key: 'head', className: 'dsr-head' },
        half('active', 'dsr-pulse', t('recency.active'), active.length, active.length === 0),
        half('done', 'dsr-fixed', t('recency.done'), done.length, false),
      );

      const items = [];
      // 已完成会话优先显示在上面：有已完成条目时先渲染它们，再渲染进行中会话。
      // 没有已完成条目时保持原样，只显示进行中会话。
      done.forEach(function (row) {
        items.push(h('button', {
          key: 'd-' + row.id,
          type: 'button',
          className: 'dsr-row',
          'data-kind': 'done',
          'data-session-id': row.id,
          title: t('recency.doneTitle', { title: row.title }),
          onClick: function () { open(row.id); dismiss(row.id); },
        },
          h('span', { key: 'dot', className: 'dsr-dot', 'aria-hidden': 'true' }),
          h('span', { key: 'name', className: 'dsr-name' }, row.title),
          h('span', { key: 'meta', className: 'dsr-meta' }, relative(row.updatedAt, now)),
        ));
      });

      if (active.length > 0 && done.length > 0) {
        items.push(h('div', { key: 'sep', className: 'dsr-sep', 'aria-hidden': 'true' }));
      }

      active.forEach(function (row) {
        items.push(h('button', {
          key: 'a-' + row.id,
          type: 'button',
          className: 'dsr-row',
          'data-kind': row.pending ? 'pending' : 'active',
          'data-session-id': row.id,
          title: row.title + (row.pending ? ' · ' + pendingLabel(row.pending) : ''),
          onClick: function () { open(row.id); },
        },
          h('span', { key: 'dot', className: 'dsr-dot', 'aria-hidden': 'true' }),
          h('span', { key: 'name', className: 'dsr-name' }, row.title),
          h('span', { key: 'meta', className: 'dsr-meta' },
            row.pending ? pendingLabel(row.pending) : relative(row.updatedAt, now)),
        ));
      });

      return h('div', {
        className: 'dsr-dock',
        'data-testid': 'dsh-session-recency-panel',
        'data-count': String(active.length),
        'data-done': String(done.length),
        'data-narrow': box.narrow ? 'true' : 'false',
        'data-tight': box.tight ? 'true' : 'false',
        style: {
          left: box.left + 'px',
          top: box.top + 'px',
          width: box.width + 'px',
          height: box.height + 'px',
        },
      },
        h('style', { key: 'css' }, CSS),
        head,
        h('div', { key: 'list', className: 'dsr-list' }, items),
      );
    }

    return {
      inject: ['slots'],

      apply(ctx) {
        // Keep the workspace view on recency ordering. `setOrderBy` bails out
        // immediately when the mode already matches, so re-pinning is cheap.
        ctx.inject(['uiWorkspace'], function (scope) {
          scope.effect(function () {
            const view = (function () {
              try {
                const workspace = scope.get('uiWorkspace');
                return workspace && workspace.view;
              } catch (error) {
                return undefined;
              }
            })();
            // 记住用户原本的手动排序：本模块会把排序钉到「按最近更新」，
            // 关闭开关时把手动顺序恢复回去。
            let savedManual = null;
            try {
              if (typeof localStorage !== 'undefined') {
                const raw = localStorage.getItem('dsh.workspace.view.v5');
                if (raw !== null) {
                  const data = JSON.parse(raw);
                  if (data && data.orderBy === 'manual') {
                    savedManual = {
                      orders: data.sessionOrderByAccount && typeof data.sessionOrderByAccount === 'object'
                        ? data.sessionOrderByAccount
                        : {},
                    };
                  }
                }
              }
            } catch (error) {
              savedManual = null;
            }

            const pin = function () {
              try {
                const workspace = scope.get('uiWorkspace');
                const target = workspace && workspace.view;
                if (target && typeof target.setOrderBy === 'function') {
                  target.setOrderBy('updated', undefined);
                }
              } catch (error) {
                // The workspace view may not be constructed yet; the next tick retries.
              }
            };
            pin();
            const timer = setInterval(pin, PIN_INTERVAL_MS);
            return function () {
              clearInterval(timer);
              if (savedManual === null) return;
              try {
                const workspace = scope.get('uiWorkspace');
                const target = workspace && workspace.view;
                if (!target || typeof target.setOrderBy !== 'function') return;
                const raw = localStorage.getItem('dsh.workspace.view.v5');
                const data = raw === null ? null : JSON.parse(raw);
                // 只有当前仍是本模块钉住的 updated 模式才恢复，避免覆盖用户后来的选择。
                if (data && data.orderBy === 'updated') {
                  target.setOrderBy('manual', savedManual.orders);
                }
              } catch (error) {
                // Restoring the previous ordering is best effort.
              }
            };
          });
        });

        const openSession = function (id) {
          try {
            const workspace = ctx.get('uiWorkspace');
            if (workspace && typeof workspace.openSession === 'function') {
              workspace.openSession(id);
            }
          } catch (error) {
            console.error('[dsh-session-recency] openSession failed', error);
          }
        };

        ctx.slots.inject('shell.overlay', function () {
          return ctx.slots.register({
            name: 'shell.overlay',
            id: 'dsh-session-recency.panel',
            order: 20,
            locale: EFFICIENT_UI_NS,
          }, function (kit) {
            return h(ActiveSessionsDock, Object.assign({}, kit, { openSession: openSession }));
          });
        });
      },
    };
}
