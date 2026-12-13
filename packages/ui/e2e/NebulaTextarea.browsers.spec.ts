import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulatextarea', variants: [...VARIANTS.NebulaTextarea] }, '.ta')
