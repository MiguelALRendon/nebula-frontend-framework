import { describe, expect, it } from 'vitest'
import { safeLink, sanitizeRichHtml } from '../src/utils/richTextHtml'

describe('safeLink', () => {
  it.each(['https://x.com/a?b=1', 'http://x.com', 'mailto:a@b.com', 'HTTPS://X.COM', '  https://x.com  '])('acepta %s', (url) => {
    expect(safeLink(url)).toBe(url.trim())
  })

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'java\nscript:alert(1)',
    ' \tjavascript:alert(1)',
    'jav&#x09;ascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'vbscript:x',
    'ftp://x.com',
    'example.com',
    '/ruta',
    '',
    '   ',
    'https://x.com/a b',
    'https://x.com/a\tb',
    `https://x.com/${'a'.repeat(3000)}`,
  ])('rechaza %j', (url) => {
    expect(safeLink(url)).toBeNull()
  })
})

describe('sanitizeRichHtml', () => {
  it('conserva el formato admitido', () => {
    const html = '<h2>T</h2><h3>S</h3><p><strong>a</strong><em>b</em><u>c</u><br></p><ul><li>x</li></ul><ol><li>y</li></ol>'
    expect(sanitizeRichHtml(html)).toBe(html)
  })

  it('elimina script, estilos, manejadores y atributos', () => {
    const out = sanitizeRichHtml('<p onclick="x()" style="color:red" class="a">hola</p><script>alert(1)</script><style>p{}</style><img src=x onerror=alert(1)>')
    expect(out).toBe('<p>hola</p>')
  })

  it('desenvuelve etiquetas desconocidas y conserva su texto', () => {
    expect(sanitizeRichHtml('<div><span>uno</span> <section>dos</section></div>')).toBe('uno dos')
  })

  it('descarta svg, iframe, objeto y su contenido', () => {
    expect(sanitizeRichHtml('<p>a</p><svg><script>x</script></svg><iframe src="https://x.com"></iframe><object data="x">t</object>')).toBe('<p>a</p>')
  })

  it('mantiene enlaces seguros con rel y quita el href peligroso', () => {
    expect(sanitizeRichHtml('<a href="https://x.com" target="_blank" onclick="x">a</a>')).toBe(
      '<a href="https://x.com" rel="noopener noreferrer nofollow">a</a>',
    )
    expect(sanitizeRichHtml('<a href="javascript:alert(1)">b</a>')).toBe('<a>b</a>')
    expect(sanitizeRichHtml('<a href="&#106;avascript:alert(1)">c</a>')).toBe('<a>c</a>')
  })

  it('escapa el texto que parece marcado', () => {
    expect(sanitizeRichHtml('&lt;script&gt;alert(1)&lt;/script&gt;')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;')
  })

  it('tolera entradas vacías, no textuales y enormes', () => {
    expect(sanitizeRichHtml('')).toBe('')
    expect(sanitizeRichHtml(undefined as unknown as string)).toBe('')
    expect(sanitizeRichHtml(null as unknown as string)).toBe('')
    const big = `<p>${'x'.repeat(200_000)}</p>`
    expect(sanitizeRichHtml(big)).toBe(big)
    expect(sanitizeRichHtml('<p>'.repeat(2000))).toContain('<p>')
  })

  it('es idempotente', () => {
    const once = sanitizeRichHtml('<p onclick="x"><b>a</b><a href="https://x.com">l</a></p><script>1</script>')
    expect(sanitizeRichHtml(once)).toBe(once)
  })
})

describe('sanitizeRichHtml: contenido no HTML y separadores', () => {
  it.each([
    ['ok<svg><style>.a{fill:red}</style><text>x</text></svg>', 'ok'],
    ['ok<svg><script>alert(1)</script></svg>', 'ok'],
    ['<svg><title>t</title><desc>d</desc></svg>ok', 'ok'],
    ['<math><mi>x</mi><annotation-xml><style>q</style></annotation-xml></math>ok', 'ok'],
    ['ok<svg><g><svg><style>deep</style></svg></g></svg>', 'ok'],
    ['<object><object>a</object>b</object>ok', 'ok'],
    ['<p>a</p><style>b{}</style><title>t</title><script>s</script>', '<p>a</p>'],
  ])('descarta %s', (html, expected) => {
    expect(sanitizeRichHtml(html)).toBe(expected)
  })

  it.each([
    ['<div>one</div><div>two</div>', 'one two'],
    ['<table><tr><td>a</td><td>b</td></tr><tr><td>c</td></tr></table>', 'a b c'],
    ['<h1>t</h1><h4>u</h4>v', 't u v'],
    ['<p>a</p><section>b</section><article>c</article>', '<p>a</p>b c'],
  ])('separa bloques desconocidos en %s', (html, expected) => {
    expect(sanitizeRichHtml(html)).toBe(expected)
  })
})
