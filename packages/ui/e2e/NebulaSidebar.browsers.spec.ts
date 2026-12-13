import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulasidebar', variants: [...VARIANTS.NebulaSidebar] }, '.story-title')
