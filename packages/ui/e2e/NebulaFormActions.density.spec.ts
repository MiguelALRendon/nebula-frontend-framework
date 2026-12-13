import { densityShrinksSuite, densitySuite } from './suites'

const spec = { storyId: 'nebulaformactions', variants: ['limpio', 'dirty'] }

densitySuite(spec, [{ selector: '.fa-bar .btn', count: 2 }])
densityShrinksSuite(spec, 'dirty', '.fa-bar')
