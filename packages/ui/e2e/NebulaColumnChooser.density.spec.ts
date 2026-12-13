import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulacolumnchooser', variants: ['cuatro'] }, [
  { selector: '[role=checkbox]', count: 4 },
  { selector: 'button.move', count: 8 },
  { selector: '.grip', count: 4 },
  { selector: 'button.reset', count: 1 },
])
densityShrinksSuite({ storyId: 'nebulacolumnchooser', variants: ['cuatro'] }, 'cuatro', 'li')
