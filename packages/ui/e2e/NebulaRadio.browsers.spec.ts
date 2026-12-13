import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebularadio', variants: [...VARIANTS.NebulaRadio] }, '.nr')
