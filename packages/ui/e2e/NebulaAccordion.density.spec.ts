import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulaaccordion', variants: ['abierto'] }, [{ selector: '.ac-head', count: 3 }])
densityShrinksSuite({ storyId: 'nebulaaccordion', variants: ['abierto'] }, 'abierto', '.ac-head')
