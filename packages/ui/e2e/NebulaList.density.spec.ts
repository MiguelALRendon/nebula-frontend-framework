import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulalist', variants: ['basica'] }, [{ selector: '.li-actions button', count: 3 }])
densitySuite({ storyId: 'nebulalist', variants: ['multiple'] }, [{ selector: '[role="option"]', count: 3 }])
densityShrinksSuite({ storyId: 'nebulalist', variants: ['basica'] }, 'basica', '.n-list-row')
