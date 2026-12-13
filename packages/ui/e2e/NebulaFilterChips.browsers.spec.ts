import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulafilterchips', variants: [...VARIANTS.NebulaFilterChips] }, '.story-title')
