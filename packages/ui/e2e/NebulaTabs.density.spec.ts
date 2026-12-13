import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulatabs', variants: ['default'] }, [{ selector: '.pt-tab', count: 3 }])
densityShrinksSuite({ storyId: 'nebulatabs', variants: ['default'] }, 'default', '.pt-tab')
