import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebuladropdown', variants: [...VARIANTS.NebulaDropdown] }, '.story-title')
