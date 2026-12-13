import { browsersSuite, mobileOpenSuite } from './suites'
import { VARIANTS } from './variants'

const closed = [...VARIANTS.NebulaCombobox]
browsersSuite({ storyId: 'nebulacombobox', variants: closed }, '.cb')
mobileOpenSuite({ storyId: 'nebulacombobox', variants: ['abierto', 'cargando'], fieldSelector: '.cb-input' })
