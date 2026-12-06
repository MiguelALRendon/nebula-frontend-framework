import { browsersSuite, mobileOpenSuite } from './suites'

const closed = ['cerrado', 'con-valor', 'hover', 'presionado', 'foco', 'deshabilitado']
browsersSuite({ storyId: 'nebuladatetimepicker', variants: closed }, '.dt')
mobileOpenSuite({ storyId: 'nebuladatetimepicker', variants: ['abierto', 'abierto-vacio'], fieldSelector: 'button.dt-field' })
