import { browsersSuite, mobileOpenSuite } from './suites'
import { VARIANTS } from './variants'

const closed = [...VARIANTS.NebulaDateRangePicker]
browsersSuite({ storyId: 'nebuladaterangepicker', variants: closed }, '.dr')
mobileOpenSuite({ storyId: 'nebuladaterangepicker', variants: ['abierto', 'parcial'], fieldSelector: 'button.dr-field' })
