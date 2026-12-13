import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulafileupload', variants: ['vacio', 'sin-arrastre'] }, [{ selector: '.fu-choose', count: 1 }])
densitySuite({ storyId: 'nebulafileupload', variants: ['lista'] }, [
  { selector: '.fu-action', count: 7 },
  { selector: '.fu-choose', count: 1 },
])
densityShrinksSuite({ storyId: 'nebulafileupload', variants: ['lista'] }, 'lista', '.fu-row')
