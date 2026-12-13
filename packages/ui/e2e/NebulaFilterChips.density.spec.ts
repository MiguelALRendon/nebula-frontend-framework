import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulafilterchips', variants: ['cinco'] }, [
  { selector: 'button.tag-chip-remove', count: 5 },
  { selector: 'button.clear', count: 1 },
])
densityShrinksSuite({ storyId: 'nebulafilterchips', variants: ['uno'] }, 'uno', '.tag-chip')
