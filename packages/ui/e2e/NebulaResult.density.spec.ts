import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

densitySuite({ storyId: 'nebularesult', variants: VARIANTS.NebulaResult }, [{ selector: '.actions button', count: 1 }])
densityShrinksSuite({ storyId: 'nebularesult', variants: VARIANTS.NebulaResult }, '500', '.result')
