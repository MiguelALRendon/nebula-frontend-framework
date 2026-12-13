import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulasortablelist', variants: ['reposo'] }, [
  { selector: '.handle', count: 3 },
  { selector: '.li-actions button', count: 6 },
])
densityShrinksSuite({ storyId: 'nebulasortablelist', variants: ['reposo'] }, 'reposo', '.sort-row')
