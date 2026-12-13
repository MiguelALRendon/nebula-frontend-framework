import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulafileupload', variants: [...VARIANTS.NebulaFileUpload] }, '.fu')
