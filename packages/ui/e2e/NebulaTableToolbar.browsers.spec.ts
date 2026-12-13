import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulatabletoolbar', variants: [...VARIANTS.NebulaTableToolbar] }, '.n-toolbar')
