import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulatransfer', variants: ['basica'] }, [
  { selector: '.moves button', count: 4 },
  { selector: '.order button', count: 2 },
  { selector: '.grip', count: 2 },
])
densityShrinksSuite({ storyId: 'nebulatransfer', variants: ['basica'] }, 'basica', '.moves button')
