import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulapageheader', variants: [...VARIANTS.NebulaPageHeader] }, '.story-title')
