import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulapagination', variants: ['muchas'] }, [
  { selector: 'button.page', count: 5 },
  { selector: 'nav button.btn', count: 2 },
  { selector: '.jump input', count: 1 },
  { selector: 'button.control', count: 1 },
])
densityShrinksSuite({ storyId: 'nebulapagination', variants: ['muchas'] }, 'muchas', 'button.page')
