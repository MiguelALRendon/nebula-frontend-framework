import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebularating', variants: [...VARIANTS.NebulaRating] }, '.rt')
