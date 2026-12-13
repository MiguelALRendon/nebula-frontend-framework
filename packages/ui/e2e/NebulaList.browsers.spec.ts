import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulalist', variants: [...VARIANTS.NebulaList] }, '.story-title')
