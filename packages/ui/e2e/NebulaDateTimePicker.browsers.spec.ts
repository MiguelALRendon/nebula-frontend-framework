import { browsersSuite, mobileOpenSuite } from './suites'
import { VARIANTS } from './variants'

const closed = [...VARIANTS.NebulaDateTimePicker]
browsersSuite({ storyId: 'nebuladatetimepicker', variants: closed }, '.dt')
mobileOpenSuite({ storyId: 'nebuladatetimepicker', variants: ['abierto', 'abierto-vacio'], fieldSelector: 'button.dt-field' })
