import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulatable', variants: [...VARIANTS.NebulaTable] }, '.n-table')
