export type StyleRule = 'color' | 'border-radius' | 'box-shadow'
export interface StyleFinding {
  line: number
  rule: StyleRule
  text: string
}

const COLOR_FUNCTION = /(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/gi
const NAMED_COLORS = new Set(
  (
    'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse ' +
    'chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta ' +
    'darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet ' +
    'deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green ' +
    'greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan ' +
    'lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey ' +
    'lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen ' +
    'mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive ' +
    'olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple ' +
    'rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow ' +
    'springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'
  ).split(' '),
)
const COLOR_PROPERTY = /color|^background|^border|^outline|^fill$|^stroke$|shadow|^text-decoration|^--/
const PERCENT_LITERAL = /(?<![\w.-])(\d*\.?\d+)%/g
const CIRCLE_PERCENT = 50
const HEX_COLOR = /#[0-9a-f]{3,8}(?![\w-])/gi
const LENGTH_LITERAL = /(?<![\w.-])(\d*\.?\d+)(?:px|rem|em|pt|pc|cm|mm|in|ch|ex)(?![\w-])/gi
const RADIUS_PROPERTY = /^border(?:-(?:top|bottom|start|end)-(?:left|right|start|end))?-radius$/
const DECLARATION = /([\w-]+)\s*:\s*([^;{}]+)/g
const STYLE_BLOCK = /<style\b[^>]*>([\s\S]*?)<\/style>/gi
const STYLE_ATTRIBUTE = /(?<![\w-])((?:v-bind:|:)?)style\s*=\s*(?:"([^"]*)"|'([^']*)')/g
const OBJECT_ENTRY = /['"]?([A-Za-z][\w-]*)['"]?\s*:\s*('[^']*'|"[^"]*"|[^,}]+)/g

const lineAt = (source: string, offset: number): number => source.slice(0, offset).split('\n').length

const blank = (text: string): string => text.replace(/[^\n]/g, ' ')

const stripComments = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, blank)

const closingParenthesis = (text: string, open: number): number => {
  let depth = 0
  for (let index = open; index < text.length; index++) {
    if (text[index] === '(') depth++
    else if (text[index] === ')' && --depth === 0) return index
  }
  return text.length - 1
}

const removeCalls = (value: string, pattern: RegExp): string => {
  let rest = value
  for (let match = pattern.exec(rest); match; match = pattern.exec(rest)) {
    const open = match.index + match[0].length - 1
    rest = `${rest.slice(0, match.index)} ${rest.slice(closingParenthesis(rest, open) + 1)}`
  }
  return rest
}

const withoutVars = (value: string): string => removeCalls(value, /var\(/i)

const hasLiteralColor = (value: string): boolean => {
  const visible = removeCalls(value, /url\(/i)
  if (new RegExp(HEX_COLOR.source, 'i').test(visible)) return true
  for (const match of visible.matchAll(COLOR_FUNCTION)) {
    const open = match.index + match[0].length - 1
    const args = visible.slice(open, closingParenthesis(visible, open) + 1)
    if (!/var\(/i.test(args)) return true
  }
  return false
}

const hasNamedColor = (value: string): boolean => {
  const visible = removeCalls(removeCalls(value, /var\(/i), /url\(/i).replace(/"[^"]*"|'[^']*'/g, ' ')
  return visible
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .some((word) => NAMED_COLORS.has(word))
}

const hasNonCirclePercent = (value: string): boolean =>
  [...withoutVars(value).matchAll(PERCENT_LITERAL)].some((match) => Number(match[1]) !== 0 && Number(match[1]) !== CIRCLE_PERCENT)

const hasNonZeroLength = (value: string): boolean => [...withoutVars(value).matchAll(LENGTH_LITERAL)].some((match) => Number(match[1]) !== 0)

const kebab = (name: string): string => name.replace(/[A-Z]/g, (letter) => `-${letter}`)

interface Rule {
  rule: StyleRule
  appliesTo: (name: string) => boolean
  violates: (value: string, name: string) => boolean
}

const RULES: Rule[] = [
  {
    rule: 'color',
    appliesTo: () => true,
    violates: (value, name) => hasLiteralColor(value) || (COLOR_PROPERTY.test(name) && hasNamedColor(value)),
  },
  {
    rule: 'border-radius',
    appliesTo: (name) => RADIUS_PROPERTY.test(name),
    violates: (value) => hasNonZeroLength(value) || hasNonCirclePercent(value),
  },
  { rule: 'box-shadow', appliesTo: (name) => name === 'box-shadow', violates: hasNonZeroLength },
]

const evaluate = (property: string, value: string, line: number): StyleFinding[] => {
  const name = property.toLowerCase()
  const text = `${property}: ${value.trim()}`
  return RULES.filter((rule) => rule.appliesTo(name) && rule.violates(value, name)).map((rule) => ({ line, rule: rule.rule, text }))
}

const fromStyleText = (source: string, text: string, offset: number): StyleFinding[] =>
  [...stripComments(text).matchAll(DECLARATION)].flatMap((match) => evaluate(match[1], match[2], lineAt(source, offset + match.index)))

const fromAttribute = (source: string, dynamic: boolean, text: string, offset: number): StyleFinding[] => {
  if (!dynamic) return fromStyleText(source, text, offset)
  return [...text.matchAll(OBJECT_ENTRY)].flatMap((match) => evaluate(kebab(match[1]), match[2], lineAt(source, offset + match.index)))
}

export function checkVueStyles(source: string): StyleFinding[] {
  const findings: StyleFinding[] = []
  let template = source
  for (const block of source.matchAll(STYLE_BLOCK)) {
    const offset = block.index + block[0].indexOf(block[1])
    findings.push(...fromStyleText(source, block[1], offset))
    template = template.replace(block[0], blank)
  }
  for (const attribute of template.matchAll(STYLE_ATTRIBUTE)) {
    const text = attribute[2] ?? attribute[3]
    const offset = attribute.index + attribute[0].indexOf(text)
    findings.push(...fromAttribute(source, attribute[1] !== '', text, offset))
  }
  return findings.sort((a, b) => a.line - b.line)
}

export function formatFinding(file: string, finding: StyleFinding): string {
  return `${file}:${finding.line} [${finding.rule}] ${finding.text}`
}
