import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulaaccordion', variants: [...VARIANTS.NebulaAccordion] }, '.story-title')
