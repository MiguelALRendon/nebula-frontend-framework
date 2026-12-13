import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulasortablelist', variants: [...VARIANTS.NebulaSortableList] }, '.story-title')
