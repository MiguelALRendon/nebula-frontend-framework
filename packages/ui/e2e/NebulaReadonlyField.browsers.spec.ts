import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulareadonlyfield', variants: [...VARIANTS.NebulaReadonlyField] }, '.n-readonly')
