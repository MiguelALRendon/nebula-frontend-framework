import { browsersSuite, mobileOpenSuite } from './suites'

const closed = ['reposo', 'con-valor', 'hover', 'presionado', 'foco', 'error', 'deshabilitado']
browsersSuite({ storyId: 'nebulacombobox', variants: closed }, '.cb')
mobileOpenSuite({ storyId: 'nebulacombobox', variants: ['abierto', 'cargando'], fieldSelector: '.cb-input' })
