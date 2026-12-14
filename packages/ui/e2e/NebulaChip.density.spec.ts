import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

densitySuite({ storyId: 'nebulachip', variants: VARIANTS.NebulaChip.filter((item) => ['removible', 'foco', 'largo'].includes(item)) }, [
  { selector: '.chip-main', count: 1 },
  { selector: '.tag-chip-remove', count: 1 },
])
densityShrinksSuite({ storyId: 'nebulachip', variants: VARIANTS.NebulaChip }, 'removible', '.chip')
