import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulapercentinput', variants: [...VARIANTS.NebulaPercentInput] }, '.pi')
