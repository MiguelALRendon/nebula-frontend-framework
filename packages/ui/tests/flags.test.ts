import { describe, expect, it } from 'vitest'
import { BASE_FLAG, parseFlags, rejectPositionals } from '../src/utils/quality/flags'

const specs = { '--base': BASE_FLAG, '--files': { missing: 'falta lista', spaced: false, allowEmpty: true } }

describe('parseFlags', () => {
  it('separa banderas con espacio, con igual y posicionales', () => {
    expect(parseFlags(['uno', '--base', 'main', '--base=dev', '--files=', 'dos'], specs)).toEqual([
      { flag: null, value: 'uno' },
      { flag: '--base', value: 'main' },
      { flag: '--base', value: 'dev' },
      { flag: '--files', value: '' },
      { flag: null, value: 'dos' },
    ])
  })

  it.each([
    [['--base'], '--base requiere una referencia'],
    [['--base', ''], '--base requiere una referencia'],
    [['--base', '--files=a'], '--base requiere una referencia'],
    [['--base='], '--base requiere una referencia'],
    [['--files', 'a'], 'argumento desconocido: --files'],
    [['--otra'], 'argumento desconocido: --otra'],
    [['--otra=1'], 'argumento desconocido: --otra=1'],
    [['--toString'], 'argumento desconocido: --toString'],
  ])('rechaza %j', (argv, message) => {
    expect(() => parseFlags(argv, specs)).toThrow(message)
  })

  it('un valor con igual puede empezar con guiones y conservar más signos igual', () => {
    expect(parseFlags(['--base=--x=y'], specs)).toEqual([{ flag: '--base', value: '--x=y' }])
  })

  it('rechaza posicionales cuando no se admiten', () => {
    expect(() => rejectPositionals(parseFlags(['suelto'], specs))).toThrow('argumento desconocido: suelto')
  })
})
