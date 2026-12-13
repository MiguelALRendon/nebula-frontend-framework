import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulabreadcrumb', variants: [...VARIANTS.NebulaBreadcrumb] }, '.story-title')
