import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulatabletoolbar', variants: ['seleccion'] }, [
  { selector: 'button.quick', count: 2 },
  { selector: 'button.bulk', count: 2 },
  { selector: '[role=radio]', count: 2 },
])
densityShrinksSuite({ storyId: 'nebulatabletoolbar', variants: ['seleccion'] }, 'seleccion', 'button.quick')
