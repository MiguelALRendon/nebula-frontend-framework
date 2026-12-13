import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebularadiogroup', variants: [...VARIANTS.NebulaRadioGroup] }, '.ng')
