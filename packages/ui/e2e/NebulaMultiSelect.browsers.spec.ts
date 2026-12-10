import { browsersSuite, mobileOpenSuite } from './suites'

const closed = ['vacio', 'hover', 'presionado', 'foco', 'con-etiquetas', 'maximo', 'error', 'deshabilitado']
browsersSuite({ storyId: 'nebulamultiselect', variants: closed }, '.ms')
mobileOpenSuite({ storyId: 'nebulamultiselect', variants: ['abierto'], fieldSelector: '.ms-input' })
