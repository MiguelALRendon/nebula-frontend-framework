export const LINK_PROTOCOLS = ['http:', 'https:', 'mailto:']

const ALLOWED = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'H2', 'H3', 'UL', 'OL', 'LI', 'A'])
const DROPPED = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'MATH', 'TEXTAREA', 'TITLE', 'HEAD'])
const SEPARATORS = new Set([
  'DIV',
  'SECTION',
  'ARTICLE',
  'ASIDE',
  'HEADER',
  'FOOTER',
  'MAIN',
  'NAV',
  'BLOCKQUOTE',
  'PRE',
  'FIGURE',
  'FIGCAPTION',
  'ADDRESS',
  'HR',
  'H1',
  'H4',
  'H5',
  'H6',
  'DL',
  'DT',
  'DD',
  'TABLE',
  'THEAD',
  'TBODY',
  'TFOOT',
  'TR',
  'TD',
  'TH',
  'CAPTION',
  'FORM',
  'FIELDSET',
  'DETAILS',
  'SUMMARY',
])
const SCHEME = /^[a-z][a-z0-9+.-]*:/i
const INVISIBLE = /[\u0000-\u0020\u007f-\u009f\u200b-\u200f\u2028\u2029\ufeff]/g

export function safeLink(url: string): string | null {
  const text = String(url).trim()
  if (text === '' || text.length > 2048 || /\s/.test(text)) return null
  const compact = text.replace(INVISIBLE, '')
  const scheme = SCHEME.exec(compact)
  return scheme && LINK_PROTOCOLS.includes(scheme[0].toLowerCase()) ? text : null
}

function clean(source: Node, target: Node, document: Document): void {
  for (const child of Array.from(source.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE) {
      target.appendChild(document.createTextNode(child.textContent ?? ''))
      continue
    }
    if (!(child instanceof Element)) continue
    const tag = child.localName.toUpperCase()
    if (DROPPED.has(tag)) continue
    if (!ALLOWED.has(tag)) {
      clean(child, target, document)
      if (SEPARATORS.has(tag) && child.nextSibling) target.appendChild(document.createTextNode(' '))
      continue
    }
    const element = document.createElement(tag.toLowerCase())
    if (tag === 'A') {
      const href = safeLink(child.getAttribute('href') ?? '')
      if (href) {
        element.setAttribute('href', href)
        element.setAttribute('rel', 'noopener noreferrer nofollow')
      }
    }
    clean(child, element, document)
    target.appendChild(element)
  }
}

export function sanitizeRichHtml(html: string): string {
  const parsed = new DOMParser().parseFromString(`<body>${String(html ?? '')}</body>`, 'text/html')
  const out = parsed.implementation.createHTMLDocument('')
  clean(parsed.body, out.body, out)
  return out.body.innerHTML
}
