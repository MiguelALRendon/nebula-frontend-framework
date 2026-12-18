import { densityShrinksSuite } from './suites'
import { VARIANTS } from './variants'

densityShrinksSuite({ storyId: 'nebulascrollarea', variants: VARIANTS.NebulaScrollArea }, 'sin-desbordamiento', '.scroller')
