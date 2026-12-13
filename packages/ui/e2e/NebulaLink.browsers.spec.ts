import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulalink', variants: [...VARIANTS.NebulaLink] }, '.story-title')
