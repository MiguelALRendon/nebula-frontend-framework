import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

densitySuite({ storyId: 'nebulaalert', variants: VARIANTS.NebulaAlert }, [
  { selector: '.close', count: 1 },
  { selector: '.action button', count: 1 },
])
densityShrinksSuite({ storyId: 'nebulaalert', variants: VARIANTS.NebulaAlert }, 'error', '.alert')
