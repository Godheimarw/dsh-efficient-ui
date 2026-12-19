/**
 * Host half of dsh-efficient-ui.
 *
 * The three remaining features (left-align, layout memory, recent sessions)
 * are browser-side only; the Host entry is empty and exists so the bundle row
 * in cordis.patch.yml resolves and the Client module is injected.
 */
export function apply() {}
