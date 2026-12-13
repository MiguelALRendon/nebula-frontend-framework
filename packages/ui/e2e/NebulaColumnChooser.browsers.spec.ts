import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulacolumnchooser', variants: [...VARIANTS.NebulaColumnChooser] }, '.n-chooser')
