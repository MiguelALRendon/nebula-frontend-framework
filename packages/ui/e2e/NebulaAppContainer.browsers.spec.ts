import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulaappcontainer', variants: [...VARIANTS.NebulaAppContainer] }, '.n-app')
