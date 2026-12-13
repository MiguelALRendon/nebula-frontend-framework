import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulaemptystate', variants: ['vacia'] }, [{ selector: '.action button', count: 1 }])
densityShrinksSuite({ storyId: 'nebulaemptystate', variants: ['vacia'] }, 'vacia', '.n-empty')
