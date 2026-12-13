import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulatransfer', variants: [...VARIANTS.NebulaTransfer] }, '.story-title')
