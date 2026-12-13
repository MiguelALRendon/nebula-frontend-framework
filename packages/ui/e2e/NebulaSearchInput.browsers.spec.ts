import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulasearchinput', variants: [...VARIANTS.NebulaSearchInput] }, '.si')
