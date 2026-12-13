import { describe, expect, it } from 'vitest'
import { checkVueStyles, formatFinding } from '../src/utils/quality/vueStyles'

const sfc = (css: string, template = '<div />') => `<template>${template}</template>\n<style scoped>\n${css}\n</style>\n`
const rules = (source: string) => checkVueStyles(source).map((finding) => finding.rule)

describe('colores literales en bloques style', () => {
  it.each(['#fff', '#FFF', '#ffffff', '#ffffffff', '#abcd'])('marca el hexadecimal %s', (color) => {
    expect(rules(sfc(`.a { color: ${color}; }`))).toEqual(['color'])
  })

  it.each(['rgb(0 0 0)', 'rgba(0, 0, 0, 0.5)', 'hsl(210 40% 50%)', 'hsla(210, 40%, 50%, 0.5)', 'RGB(1 2 3)'])('marca %s sin var()', (color) => {
    expect(rules(sfc(`.a { background: ${color}; }`))).toEqual(['color'])
  })

  it('marca el hexadecimal que va como respaldo de var()', () => {
    expect(rules(sfc('.a { color: var(--text, #fff); }'))).toEqual(['color'])
  })

  it('marca un color literal junto a un var() en el mismo valor', () => {
    expect(rules(sfc('.a { background: linear-gradient(var(--a), #fff); }'))).toEqual(['color'])
  })

  it('marca hsl con var() y un literal fuera de su argumento', () => {
    expect(rules(sfc('.a { color: hsl(0 0% 0%) var(--x); }'))).toEqual(['color'])
  })

  it('marca un literal dentro de una variable personalizada', () => {
    expect(rules(sfc(':root { --brand: #123456; }'))).toEqual(['color'])
  })

  it('acepta var(), hsl con var() en sus argumentos y color-mix', () => {
    const css = '.a { color: var(--on-primary); background: hsl(var(--error-h) 70% 46%); border-color: color-mix(in srgb, currentColor 24%, transparent); }'
    expect(checkVueStyles(sfc(css))).toEqual([])
  })

  it('no confunde un identificador de url(#id) con un color', () => {
    expect(checkVueStyles(sfc('.a { filter: url(#add); mask: url(#fed); }'))).toEqual([])
  })

  it('ignora un color dentro de un comentario CSS', () => {
    expect(checkVueStyles(sfc('/* color: #fff; */ .a { color: var(--text); }'))).toEqual([])
  })

  it('no toma un selector con # por un color', () => {
    expect(checkVueStyles(sfc('#abc { color: var(--text); }'))).toEqual([])
  })
})

describe('radios literales', () => {
  it.each(['8px', '0.5rem', '.5em', '50px 8px', '12PX', '1.5pt'])('marca border-radius: %s', (value) => {
    expect(rules(sfc(`.a { border-radius: ${value}; }`))).toEqual(['border-radius'])
  })

  it.each(['border-top-left-radius', 'border-bottom-right-radius', 'border-start-start-radius', 'border-end-end-radius'])(
    'marca la propiedad %s',
    (property) => {
      expect(rules(sfc(`.a { ${property}: 4px; }`))).toEqual(['border-radius'])
    },
  )

  it('marca un radio literal mezclado con var()', () => {
    expect(rules(sfc('.a { border-radius: var(--r-md) 6px; }'))).toEqual(['border-radius'])
  })

  it.each(['0', '0px', '0.0rem', '50%', 'inherit', 'var(--r-pill)', 'calc(var(--r-md) / 2)', '50vw'])('acepta border-radius: %s', (value) => {
    expect(checkVueStyles(sfc(`.a { border-radius: ${value}; }`))).toEqual([])
  })

  it('un radio de pildora en px sigue siendo literal', () => {
    expect(rules(sfc('.a { border-radius: 999px; }'))).toEqual(['border-radius'])
  })

  it('no trata otras propiedades con px como radios', () => {
    expect(checkVueStyles(sfc('.a { border-width: 2px; padding: 8px; }'))).toEqual([])
  })

  it('un nombre que solo termina en radius no cuenta', () => {
    expect(checkVueStyles(sfc('.a { --border-radius: 8px; x-border-radius: 8px; }'))).toEqual([])
  })
})

describe('sombras literales', () => {
  it.each(['0 4px 8px var(--c)', 'inset 0 0 0 1.5px var(--primary-lo)', '0 0 0 2px', '1px 1px'])('marca box-shadow: %s', (value) => {
    expect(rules(sfc(`.a { box-shadow: ${value}; }`))).toEqual(['box-shadow'])
  })

  it('marca la parte literal de una lista que mezcla var() y literales', () => {
    expect(rules(sfc('.a { box-shadow: var(--elev-1), inset 0 0 0 1.5px var(--primary-lo); }'))).toEqual(['box-shadow'])
  })

  it('marca la sombra con color literal por las dos reglas', () => {
    expect(rules(sfc('.a { box-shadow: 0 2px 4px #000; }'))).toEqual(['color', 'box-shadow'])
  })

  it.each(['none', '0', '0 0 0 0', 'var(--elev-2)', 'var(--a), var(--b)', 'inherit', 'calc(var(--x) * 2) 0 0'])('acepta box-shadow: %s', (value) => {
    expect(checkVueStyles(sfc(`.a { box-shadow: ${value}; }`))).toEqual([])
  })

  it('no confunde box-shadow con text-shadow', () => {
    expect(checkVueStyles(sfc('.a { text-shadow: 0 1px 2px var(--c); }'))).toEqual([])
  })
})

describe('atributos style', () => {
  it('marca un color en style estatico de la plantilla', () => {
    expect(rules(sfc('', '<div style="color: #fff" />'))).toEqual(['color'])
  })

  it('marca radio y sombra en style estatico con comillas simples', () => {
    expect(rules(sfc('', "<div style='border-radius: 4px; box-shadow: 0 1px 2px var(--c)' />"))).toEqual(['border-radius', 'box-shadow'])
  })

  it('marca un :style de objeto con propiedades en camelCase', () => {
    expect(rules(sfc('', `<div :style="{ borderRadius: '8px', boxShadow: '0 2px 4px var(--c)', color: '#fff' }" />`))).toEqual([
      'border-radius',
      'box-shadow',
      'color',
    ])
  })

  it('acepta un :style dinamico con numeros calculados y variables', () => {
    const template = `<div :style="{ left: pos.x + 'px', borderRadius: 'var(--r-md)', width: size + 'px', color: 'var(--text)' }" />`
    expect(checkVueStyles(sfc('', template))).toEqual([])
  })

  it('acepta un style estatico con variables', () => {
    expect(checkVueStyles(sfc('', '<div style="color: var(--text); padding: 4px" />'))).toEqual([])
  })

  it('no toma data-style ni un texto cualquiera como atributo style', () => {
    expect(checkVueStyles(sfc('', '<div data-style="color: #fff" title="mystyle=&quot;#fff&quot;" />'))).toEqual([])
  })

  it('no cuenta dos veces un style de bloque como atributo', () => {
    expect(rules(sfc('.a { color: #fff; }'))).toEqual(['color'])
  })
})

describe('estructura del archivo', () => {
  it('un archivo sin estilos no produce hallazgos', () => {
    expect(checkVueStyles('<template><div /></template>\n<script setup lang="ts">const color = "#fff"</script>\n')).toEqual([])
  })

  it('un archivo vacio no produce hallazgos', () => {
    expect(checkVueStyles('')).toEqual([])
  })

  it('un script con literales fuera de style no se revisa', () => {
    expect(
      checkVueStyles(`<script setup lang="ts">\nconst a = { borderRadius: '8px', color: '#fff' }\n</script>\n${sfc('.a { color: var(--text); }')}`),
    ).toEqual([])
  })

  it('revisa varios bloques style', () => {
    const source = `${sfc('.a { color: #fff; }')}\n<style>\n.b { border-radius: 3px; }\n</style>\n`
    expect(rules(source)).toEqual(['color', 'border-radius'])
  })

  it('reporta la linea real de cada hallazgo, ordenados', () => {
    const source = '<template><div /></template>\n<style scoped>\n.a { color: var(--text); }\n.b {\n  border-radius: 8px;\n  color: #fff;\n}\n</style>\n'
    expect(checkVueStyles(source).map((finding) => [finding.line, finding.rule])).toEqual([
      [5, 'border-radius'],
      [6, 'color'],
    ])
  })

  it('reporta la linea de un style en la plantilla', () => {
    const source = '<template>\n  <div>\n    <p style="color: #fff" />\n  </div>\n</template>\n'
    expect(checkVueStyles(source).map((finding) => finding.line)).toEqual([3])
  })

  it('el texto del hallazgo muestra la declaracion', () => {
    expect(checkVueStyles(sfc('.a { color:   #fff ; }'))).toEqual([{ line: 3, rule: 'color', text: 'color: #fff' }])
  })

  it('dos bloques style identicos se revisan los dos', () => {
    const block = '<style>\n.a { color: #fff; }\n</style>\n'
    expect(rules(`${block}${block}`)).toEqual(['color', 'color'])
  })

  it('un parentesis sin cerrar no se cuelga y sigue marcando el literal', () => {
    expect(rules(sfc('.a { color: rgb(0 0 0; }'))).toEqual(['color'])
  })
})

describe('lineas y orden', () => {
  it('cuenta las lineas de un bloque style multilinea anterior a la plantilla', () => {
    const source = '<style>\n.a {\n  color: var(--text);\n}\n</style>\n<template>\n  <p style="color: #fff" />\n</template>\n'
    expect(checkVueStyles(source).map((finding) => finding.line)).toEqual([7])
  })

  it('cuenta las lineas de un comentario multilinea previo a la declaracion', () => {
    expect(checkVueStyles(sfc('/* uno\n dos\n tres */\n.a { color: #fff; }')).map((finding) => finding.line)).toEqual([6])
  })

  it('cuenta las lineas dentro de un style estatico multilinea', () => {
    const source = '<template>\n  <p\n    style="\n      color: #fff;\n      border-radius: 4px"\n  />\n</template>\n'
    expect(checkVueStyles(source).map((finding) => [finding.line, finding.rule])).toEqual([
      [4, 'color'],
      [5, 'border-radius'],
    ])
  })

  it('cuenta las lineas de las entradas de un :style multilinea', () => {
    const source = `<template>\n  <p :style="{\n    left: x + 'px',\n    borderRadius: '8px',\n    color: '#fff',\n  }" />\n</template>\n`
    expect(checkVueStyles(source).map((finding) => [finding.line, finding.rule])).toEqual([
      [4, 'border-radius'],
      [5, 'color'],
    ])
  })

  it('ordena por linea los hallazgos de la plantilla y de los bloques', () => {
    const source =
      '<template>\n  <p style="color: #fff" />\n  <p style="color: #eee" />\n</template>\n<style>\n.a { color: #111; }\n.b { color: #222; }\n</style>\n<template>\n  <p style="color: #000" />\n</template>\n'
    expect(checkVueStyles(source).map((finding) => finding.line)).toEqual([2, 3, 6, 7, 10])
  })
})

describe('formas de escribir las declaraciones', () => {
  it.each(['color:#fff', 'color : #fff', 'color:\n#fff', 'COLOR: #FFF'])('marca %j', (declaration) => {
    expect(rules(sfc(`.a { ${declaration}; }`))).toEqual(['color'])
  })

  it('marca la ultima declaracion sin punto y coma', () => {
    expect(rules(sfc('.a { color: #fff }'))).toEqual(['color'])
  })

  it('marca border-radius en mayusculas', () => {
    expect(rules(sfc('.a { BORDER-RADIUS: 8px; }'))).toEqual(['border-radius'])
  })

  it('no marca un nombre que continua despues de radius', () => {
    expect(checkVueStyles(sfc('.a { border-radius-x: 8px; }'))).toEqual([])
  })

  it('marca un literal que sigue a varios var() y a uno anidado', () => {
    expect(rules(sfc('.a { border-radius: var(--a) 8px var(--b) var(--c); }'))).toEqual(['border-radius'])
    expect(rules(sfc('.a { border-radius: calc(var(--a) * 2) 8px; }'))).toEqual(['border-radius'])
  })

  it('acepta varios var() consecutivos sin literales', () => {
    expect(checkVueStyles(sfc('.a { border-radius: var(--a) var(--b) calc(var(--c) * 2) var(--d); }'))).toEqual([])
  })

  it('acepta rgb con var() despues de un parentesis anidado', () => {
    expect(checkVueStyles(sfc('.a { color: rgb(calc(1 + 1) var(--g) 0); }'))).toEqual([])
  })

  it('marca rgb con parentesis anidado y sin var()', () => {
    expect(rules(sfc('.a { color: rgb(calc(1 + 1) 0 0); }'))).toEqual(['color'])
  })

  it.each([
    ['<p style = "color: #fff" />'],
    ['<p :style = "{ color: \'#fff\' }" />'],
    ['<p :style="{color:\'#fff\'}" />'],
    ['<p :style=\'{ color : "#fff" }\' />'],
    ['<p style="color:#fff" />'],
  ])('marca el style de %s', (template) => {
    expect(rules(sfc('', template))).toEqual(['color'])
  })

  it.each([':style', 'v-bind:style'])('trata %s como dinamico y marca radio y sombra en camelCase', (name) => {
    const template = `<p ${name}="{ borderRadius: '8px', boxShadow: '0 2px 4px var(--c)' }" />`
    expect(rules(sfc('', template))).toEqual(['border-radius', 'box-shadow'])
  })

  it('v-bind:style con valores dinamicos y variables no se marca', () => {
    expect(checkVueStyles(sfc('', `<p v-bind:style="{ left: x + 'px', borderRadius: 'var(--r-md)' }" />`))).toEqual([])
  })

  it('una coma dentro de un valor entre comillas no separa la sombra', () => {
    expect(rules(sfc('', `<p :style="{ boxShadow: 'var(--a), inset 0 1px 2px var(--b)', width: w }" />`))).toEqual(['box-shadow'])
  })

  it('una coma dentro de un valor con comillas dobles no separa la sombra', () => {
    expect(rules(sfc('', `<p :style='{ boxShadow: "var(--a), inset 0 1px 2px var(--b)", width: w }' />`))).toEqual(['box-shadow'])
  })

  it('un valor sin comillas hasta la coma se evalua completo', () => {
    expect(rules(sfc('', `<p :style="{ borderRadius: r + 8 + 'px', color: c }" />`))).toEqual([])
  })

  it('una entrada con valor dinamico y otra literal marca solo la literal', () => {
    expect(rules(sfc('', `<p :style="{ color: tone, borderRadius: '3px' }" />`))).toEqual(['border-radius'])
  })

  it('un style de objeto con una propiedad en kebab-case entre comillas no se toma por camelCase', () => {
    expect(rules(sfc('', `<p :style="{ 'border-radius': '3px' }" />`))).toEqual(['border-radius'])
  })
})

describe('formatFinding', () => {
  it('une archivo, linea, regla y texto', () => {
    expect(formatFinding('a/B.vue', { line: 7, rule: 'color', text: 'color: #fff' })).toBe('a/B.vue:7 [color] color: #fff')
  })
})

describe('colores con nombre y espacios de color modernos', () => {
  it.each(['red', 'White', 'rebeccapurple', 'lightgoldenrodyellow'])('marca el color con nombre %s', (name) => {
    expect(rules(sfc(`.a { color: ${name}; }`))).toEqual(['color'])
  })

  it.each(['oklch(60% 0.1 200)', 'lab(50% 10 10)', 'lch(50% 10 10)', 'oklab(0.5 0.1 0.1)', 'hwb(200 10% 10%)', 'color(display-p3 1 0 0)'])(
    'marca %s sin var()',
    (color) => {
      expect(rules(sfc(`.a { background: ${color}; }`))).toEqual(['color'])
    },
  )

  it('marca un color con nombre dentro de un borde abreviado', () => {
    expect(rules(sfc('.a { border: 1px solid red; }'))).toEqual(['color'])
  })

  it('marca un color con nombre dentro de color-mix', () => {
    expect(rules(sfc('.a { background: color-mix(in srgb, var(--a) 50%, white); }'))).toEqual(['color'])
  })

  it('marca un color con nombre asignado a una variable propia', () => {
    expect(rules(sfc('.a { --brand: tomato; }'))).toEqual(['color'])
  })

  it('marca un color con nombre en el atributo style', () => {
    expect(rules(sfc('', '<div style="color: red" />'))).toEqual(['color'])
  })

  it.each(['transparent', 'currentColor', 'inherit', 'var(--red)', 'var(--text, red)'])('acepta color: %s', (value) => {
    expect(rules(sfc(`.a { color: ${value}; }`))).toEqual([])
  })

  it('no confunde una palabra que contiene un color con el color', () => {
    expect(checkVueStyles(sfc('.a { border: 1px solid; background: url(red.png) no-repeat; }'))).toEqual([])
  })

  it('no revisa colores con nombre en propiedades que no son de color', () => {
    expect(checkVueStyles(sfc('.a { font-family: Tan, white-space; content: "red"; animation: tomato 1s; }'))).toEqual([])
  })

  it('acepta color: color-mix con solo variables y transparent', () => {
    expect(checkVueStyles(sfc('.a { border-color: color-mix(in srgb, currentColor 24%, transparent); }'))).toEqual([])
  })
})

describe('radios en porcentaje', () => {
  it.each(['30%', '10% 20%', '49.9%', '0 25%'])('marca border-radius: %s', (value) => {
    expect(rules(sfc(`.a { border-radius: ${value}; }`))).toEqual(['border-radius'])
  })

  it('marca un porcentaje en una esquina concreta', () => {
    expect(rules(sfc('.a { border-top-left-radius: 20%; }'))).toEqual(['border-radius'])
  })

  it('acepta el circulo de 50 % y el cero', () => {
    expect(checkVueStyles(sfc('.a { border-radius: 50%; } .b { border-radius: 0%; }'))).toEqual([])
  })

  it('ignora el porcentaje dentro de var()', () => {
    expect(checkVueStyles(sfc('.a { border-radius: var(--r, 30%); }'))).toEqual([])
  })
})
