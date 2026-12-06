import { browsersSuite, mobileOpenSuite } from './suites'

const closed = ['cerrado', 'con-valor', 'hover', 'presionado', 'foco', 'deshabilitado', 'al-pie']
browsersSuite({ storyId: 'nebulatimepicker', variants: closed }, '.tp')
mobileOpenSuite({ storyId: 'nebulatimepicker', variants: ['abierto', 'abierto-con-limites'], fieldSelector: '.tp-open', ariaSelector: '.tp-input' })
