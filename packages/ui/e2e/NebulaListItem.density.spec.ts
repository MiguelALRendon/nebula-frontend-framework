import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulalistitem', variants: ['completa'] }, [{ selector: '.li-actions button', count: 1 }])
densitySuite({ storyId: 'nebulalistitem', variants: ['clicable'] }, [{ selector: 'button.li-main', count: 1 }])
densityShrinksSuite({ storyId: 'nebulalistitem', variants: ['completa'] }, 'completa', '.n-list-item')
