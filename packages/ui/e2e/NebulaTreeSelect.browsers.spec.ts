import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulatreeselect', variants: [...VARIANTS.NebulaTreeSelect] }, '.story-title')
