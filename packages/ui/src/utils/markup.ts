const words = (list: string): ReadonlySet<string> => new Set(list.split(' '))

const ELEMENTS = words(
  'a abbr acronym address applet area article aside audio b base basefont bdi bdo bgsound big blink blockquote body br button canvas caption center cite code col colgroup data datalist dd del details dfn dialog dir div dl dt em embed fieldset figcaption figure font footer form frame frameset h1 h2 h3 h4 h5 h6 head header hgroup hr html i iframe image img input ins isindex kbd keygen label legend li link listing main map mark marquee math menu menuitem meta meter nav nobr noembed noframes noscript object ol optgroup option output p param picture plaintext portal pre progress q rb rp rt rtc ruby s samp script search section select slot small source spacer span strike strong style sub summary sup svg table tbody td template textarea tfoot th thead time title tr track tt u ul var video wbr xmp animate animatemotion animatetransform circle defs desc ellipse foreignobject g line lineargradient marker mask path pattern polygon polyline radialgradient rect set stop symbol text tspan use view',
)
const CONTENT_SWALLOWING = words('base embed frame iframe link math meta noscript object plaintext script style svg template textarea title xmp')
const BOOLEAN_ATTRIBUTES = words(
  'allowfullscreen async autofocus autoplay checked controls default defer disabled formnovalidate hidden inert ismap loop multiple muted nomodule novalidate open playsinline readonly required reversed selected',
)

const COMMENTS = /<!--[\s\S]*?(?:-->|$)/g
const DELIMITERS = /([<>])/
const DECLARATION = /^<[!?][a-z[-]/i
const TAG = /^<(\/?)([a-z][^\s/<>]*)([^<>]*)/i
const UNCLOSED = /<(?=[a-z!?/])(?![^<>]*>)/gi
const BROWSER_TAG = /<[a-z][^<>]*(?=>)/gi
const HANDLER = /[\s/"']on[a-z]+\s*=/i
const SCRIPT_URL = /(?:href|src|action|data)\s*=\s*(?:["']\s*)?javascript:/i
const URL_ATTRIBUTE = /[\s/"'](?:src|srcdoc|href|xlink:href|action|formaction|data|style)\s*=/i
const OPEN_QUOTE = /=\s*(?:"[^"]*|'[^']*)$/
const ATTRIBUTE = /([a-z_:][\w:.-]*)(\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=`]+))?/gi

function hasOnlyAttributes(rest: string): boolean {
  let known = true
  const residue = rest.replace(ATTRIBUTE, (_match, name: string, value: string | undefined) => {
    known &&= value !== undefined || BOOLEAN_ATTRIBUTES.has(name.toLowerCase())
    return ''
  })
  return known && !/[^\s/]/.test(residue)
}

function isMarkup(candidate: string): boolean {
  if (DECLARATION.test(candidate)) return true
  const tag = TAG.exec(candidate)
  if (!tag) return false
  const [, slash, rawName, rest] = tag
  if (HANDLER.test(rest) || OPEN_QUOTE.test(rest)) return true
  const name = rawName.toLowerCase()
  if (!ELEMENTS.has(name)) return false
  if (slash || CONTENT_SWALLOWING.has(name) || URL_ATTRIBUTE.test(rest)) return true
  return hasOnlyAttributes(rest)
}

function removeClosedTags(text: string): string {
  const parts: string[] = []
  const opens: number[] = []
  for (const part of text.split(DELIMITERS)) {
    if (part === '<') opens.push(parts.length)
    const start = part === '>' ? opens.at(-1) : undefined
    if (start !== undefined) {
      if (isMarkup(parts.slice(start).join(''))) {
        parts.length = start
        opens.pop()
        continue
      }
      opens.length = 0
    }
    parts.push(part)
  }
  return parts.join('')
}

function removeComments(text: string): string {
  return text.replace(COMMENTS, (comment) => (comment.endsWith('-->') ? '' : comment.replaceAll('<!--', '< !--')))
}

export function stripMarkup(text: string): string {
  return removeClosedTags(removeComments(text))
    .replace(UNCLOSED, '< ')
    .replace(BROWSER_TAG, (tag) => (HANDLER.test(tag) || SCRIPT_URL.test(tag) ? '' : tag))
}
