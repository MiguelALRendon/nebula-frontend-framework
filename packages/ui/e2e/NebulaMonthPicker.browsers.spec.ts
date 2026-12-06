import { browsersSuite, mobileOpenSuite } from './suites'

const closed = ['cerrado', 'con-valor', 'hover', 'presionado', 'foco', 'deshabilitado']
browsersSuite({ storyId: 'nebulamonthpicker', variants: closed }, '.mp')
mobileOpenSuite({ storyId: 'nebulamonthpicker', variants: ['abierto', 'abierto-con-limites'], fieldSelector: 'button.mp-field' })
