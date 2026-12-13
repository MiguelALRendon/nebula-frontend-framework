import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulatabs', variants: [...VARIANTS.NebulaTabs] }, '.story-title')
