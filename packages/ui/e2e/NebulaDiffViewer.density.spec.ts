import { densityShrinksSuite, densitySuite } from './suites'
import { VARIANTS } from './variants'

densityShrinksSuite({ storyId: 'nebuladiffviewer', variants: VARIANTS.NebulaDiffViewer }, 'todo-cambia', '.diff')
densitySuite({ storyId: 'nebuladiffviewer', variants: ['todo-cambia'] }, [{ selector: '.tag', count: 6 }])
