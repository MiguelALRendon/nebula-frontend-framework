import { browsersSuite, mobileOpenSuite } from './suites'
import { VARIANTS } from './variants'

const closed = [...VARIANTS.NebulaMultiSelect]
browsersSuite({ storyId: 'nebulamultiselect', variants: closed }, '.ms')
mobileOpenSuite({ storyId: 'nebulamultiselect', variants: ['abierto'], fieldSelector: '.ms-input' })
