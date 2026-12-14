import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

densitySuite({ storyId: 'nebulabanner', variants: VARIANTS.NebulaBanner }, [
  { selector: '.close', count: 1 },
  { selector: '.action button', count: 1 },
])
densityShrinksSuite({ storyId: 'nebulabanner', variants: VARIANTS.NebulaBanner }, 'error', '.banner')
