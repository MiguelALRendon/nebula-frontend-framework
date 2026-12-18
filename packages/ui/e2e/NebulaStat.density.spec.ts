import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

densityShrinksSuite({ storyId: 'nebulastat', variants: VARIANTS.NebulaStat }, 'sube', '.stat')
densitySuite({ storyId: 'nebulastat', variants: ['sube'] }, [{ selector: '.trend', count: 1 }])
