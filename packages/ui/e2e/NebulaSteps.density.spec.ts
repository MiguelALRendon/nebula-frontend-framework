import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulasteps', variants: ['medio'] }, [{ selector: '.st-marker', count: 4 }])
densityShrinksSuite({ storyId: 'nebulasteps', variants: ['medio'] }, 'medio', '.st-marker')
