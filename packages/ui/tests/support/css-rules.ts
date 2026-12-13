export interface Rule {
  selectors: string[]
  declarations: Map<string, string>
}

export function topLevelRules(css: string): Rule[] {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@import[^;]*;/g, '')
  const rules: Rule[] = []
  let depth = 0
  let selector = ''
  let body = ''
  for (const char of source) {
    if (char === '{' && depth++ === 0) continue
    if (char === '}' && --depth === 0) {
      if (!selector.trim().startsWith('@')) {
        rules.push({
          selectors: selector.split(',').map((part) => part.trim()),
          declarations: new Map(
            body
              .split(';')
              .filter((line) => line.includes(':'))
              .map((line) => {
                const at = line.indexOf(':')
                return [line.slice(0, at).trim(), line.slice(at + 1).trim()] as [string, string]
              }),
          ),
        })
      }
      selector = ''
      body = ''
      continue
    }
    if (depth === 0) selector += char
    else body += char
  }
  return rules
}

export function numericViolations(css: string): string[] {
  const declarations = new Map(
    topLevelRules(css)
      .filter((rule) => rule.selectors.includes('.n-num'))
      .flatMap((rule) => [...rule.declarations]),
  )
  const required: [string, string][] = [
    ['font-variant-numeric', 'tabular-nums'],
    ['text-align', 'right'],
  ]
  return required.filter(([name, value]) => declarations.get(name) !== value).map(([name]) => name)
}
