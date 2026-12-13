import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebuladescriptionlist', variants: [...VARIANTS.NebulaDescriptionList] }, '.story-title')
