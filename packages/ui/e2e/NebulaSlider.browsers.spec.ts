import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulaslider', variants: [...VARIANTS.NebulaSlider] }, '.sl')
