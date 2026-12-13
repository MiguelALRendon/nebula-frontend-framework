import { browsersSuite, mobileOpenSuite } from './suites'
import { VARIANTS } from './variants'

const closed = [...VARIANTS.NebulaMonthPicker]
browsersSuite({ storyId: 'nebulamonthpicker', variants: closed }, '.mp')
mobileOpenSuite({ storyId: 'nebulamonthpicker', variants: ['abierto', 'abierto-con-limites'], fieldSelector: 'button.mp-field' })
