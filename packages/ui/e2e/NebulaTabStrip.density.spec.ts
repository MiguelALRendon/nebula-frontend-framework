import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulatabstrip', variants: ['grupo'] }, [
  { selector: '.tab', count: 5 },
  { selector: '.tab-close', count: 4 },
  { selector: '.group-toggle', count: 1 },
  { selector: '.btn', count: 3 },
])
densityShrinksSuite({ storyId: 'nebulatabstrip', variants: ['grupo'] }, 'grupo', '.tab')
