const SCHEME = /^[a-z][a-z0-9+.-]*:/i
const WEB_SCHEME = /^https?:/i
const SCRIPT_SCHEME = /^(?:javascript|vbscript|data):/i

const compact = (href: string): string => href.replace(/[\u0000- ]/g, '')

export const isWebHref = (href: string | undefined): href is string => !!href && (!SCHEME.test(compact(href)) || WEB_SCHEME.test(compact(href)))

export const isScriptHref = (href: string): boolean => SCRIPT_SCHEME.test(compact(href))

export function isOtherOrigin(href: string): boolean {
  try {
    const url = new URL(href, window.location.href)
    return WEB_SCHEME.test(url.protocol) && url.origin !== window.location.origin
  } catch {
    return false
  }
}
