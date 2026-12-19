import { densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulabadge', variants: [...VARIANTS.NebulaBadge] }

densityShrinksSuite(spec, 'tonos', '.badge')
