import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulatabstrip', variants: [...VARIANTS.NebulaTabStrip] }, '.story-title')
