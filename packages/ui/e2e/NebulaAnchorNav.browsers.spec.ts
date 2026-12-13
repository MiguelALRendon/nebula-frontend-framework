import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulaanchornav', variants: [...VARIANTS.NebulaAnchorNav] }, '.story-title')
