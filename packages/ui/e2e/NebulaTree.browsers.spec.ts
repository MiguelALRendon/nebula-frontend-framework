import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulatree', variants: [...VARIANTS.NebulaTree] }, '.story-title')
