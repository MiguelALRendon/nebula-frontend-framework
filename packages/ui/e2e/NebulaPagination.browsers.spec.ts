import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulapagination', variants: [...VARIANTS.NebulaPagination] }, '.n-pagination')
