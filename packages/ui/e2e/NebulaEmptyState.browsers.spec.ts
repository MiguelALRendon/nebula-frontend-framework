import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulaemptystate', variants: [...VARIANTS.NebulaEmptyState] }, '.n-empty')
