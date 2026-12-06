import { browsersSuite, mobileOpenSuite } from './suites'

const closed = ['cerrado', 'con-rango', 'hover', 'presionado', 'foco', 'deshabilitado']
browsersSuite({ storyId: 'nebuladaterangepicker', variants: closed }, '.dr')
mobileOpenSuite({ storyId: 'nebuladaterangepicker', variants: ['abierto', 'parcial'], fieldSelector: 'button.dr-field' })
