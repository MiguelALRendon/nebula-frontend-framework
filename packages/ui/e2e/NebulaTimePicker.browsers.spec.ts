import { browsersSuite, mobileOpenSuite } from './suites'
import { VARIANTS } from './variants'

const closed = [...VARIANTS.NebulaTimePicker]
browsersSuite({ storyId: 'nebulatimepicker', variants: closed }, '.tp')
mobileOpenSuite({ storyId: 'nebulatimepicker', variants: ['abierto', 'abierto-con-limites'], fieldSelector: '.tp-open', ariaSelector: '.tp-input' })
