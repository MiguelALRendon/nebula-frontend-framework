import { describe, expect, it } from 'vitest'
import { sanitizeValue } from '../src/utils/sanitize'

describe('sanitizeValue', () => {
  it.each([
    ['  <b>ana</b>\u0000 ', 'ana'],
    ['<<b>script>x', 'x'],
    ['<\u0000b>x', 'x'],
    ['1 < 2', '1 < 2'],
    ['a<!-- nota -->b', 'ab'],
    ['</p>', ''],
    ['línea\n\tsangrada', 'línea\n\tsangrada'],
    ['uno\r\ndos\u007F\u0085', 'uno\ndos'],
    ['<b sin cierre', '< b sin cierre'],
    ['👩‍👩‍👧 ok', '👩‍👩‍👧 ok'],
    ['si a<b y c>d', 'si a<b y c>d'],
    ['Ana <ana@x.com>', 'Ana <ana@x.com>'],
    ['ver <http://x.com/a?b=1>', 'ver <http://x.com/a?b=1>'],
    ['si x<b y y=2', 'si x< b y y=2'],
    ['si a<b', 'si a< b'],
    ['<img src=x onerror=alert(1)', '< img src=x onerror=alert(1)'],
    ['hola <script', 'hola < script'],
    ['<scr<b>ipt>alert(1)</scr<b>ipt>', 'alert(1)'],
    ['<scr<b>ipt src=x>', ''],
    ['<foo onclick=alert(1)>x', 'x'],
    ['<b/onmouseover=alert(1)//', '< b/onmouseover=alert(1)//'],
    ['<a href="javascript:x()">y</a>', 'y'],
    ['<input disabled><br/><p class="a" hidden>z</p >', 'z'],
    ['<SVG ONLOAD=x>', ''],
    ['<!-- a > b -->fin', 'fin'],
    ['fin<!-- sin cierre', 'fin< !-- sin cierre'],
    ['<!DOCTYPE html>x', 'x'],
    ['<<!---->!--x', '< !--x'],
    ['<img alt="<" onerror=alert(1) src=x>', '< img alt="<" onerror=alert(1) src=x>'],
    ['<img alt=">" onerror=alert(1) src=x>', '" onerror=alert(1) src=x>'],
    ['<img x< onerror=alert(1) src=x>', '< img x< onerror=alert(1) src=x>'],
    ['<a x< href=javascript:alert(1)>y', '< a x< href=javascript:alert(1)>y'],
    ['avance<meta mensual', 'avance< meta mensual'],
    ['precio<base de lista', 'precio< base de lista'],
    ['ver x<link al pie', 'ver x< link al pie'],
    ['stock<title', 'stock< title'],
    ['temp<max online=2', 'temp< max online=2'],
    ['si x<y entonces onda=1', 'si x< y entonces onda=1'],
    ['si i<a y data=3', 'si i< a y data=3'],
    ['stock<min, only=1', 'stock< min, only=1'],
    ['usa <!-- para comentar', 'usa < !-- para comentar'],
    ['usa <!-- a > b', 'usa < !-- a > b'],
    ['a</div', 'a< /div'],
    ['<img onerror=alert(1) src=z <a"onx=1>', '< img onerror=alert(1) src=z >'],
  ])('%j queda como %j', (input, output) => {
    expect(sanitizeValue(input)).toBe(output)
    expect(sanitizeValue(output)).toBe(output)
  })

  it.each([
    ['anidadas', `${'<'.repeat(60_000)}${'b>'.repeat(60_000)}`],
    ['sin cierre', '<a x=1 '.repeat(60_000)],
    ['comentarios', '<!--'.repeat(60_000)],
    ['comillas sueltas', `<p ${'a="'.repeat(60_000)}>`],
    ['nombre largo', `<p ${'a '.repeat(60_000)}=`],
    ['espacios tras un atributo de URL', `<x href=${' '.repeat(60_000)}>`],
  ])('no se dispara con entradas grandes: %s', (_name, input) => {
    const start = performance.now()
    sanitizeValue(input)
    expect(performance.now() - start).toBeLessThan(1500)
  })

  it('no toca números, booleanos, nulos, fechas ni otras instancias', () => {
    const date = new Date(2026, 0, 2)
    const set = new Set([' a '])
    for (const value of [0, false, null, undefined, date, set]) expect(sanitizeValue(value)).toBe(value)
  })

  it('recorre objetos planos y arreglos sin mutar el original', () => {
    const source = { a: ' <i>x</i> ', list: [' y ', { deep: '<p>z</p>' }], bare: Object.assign(Object.create(null) as object, { k: ' v ' }) }
    expect(sanitizeValue(source)).toEqual({ a: 'x', list: ['y', { deep: 'z' }], bare: { k: 'v' } })
    expect(source.a).toBe(' <i>x</i> ')
  })
})
