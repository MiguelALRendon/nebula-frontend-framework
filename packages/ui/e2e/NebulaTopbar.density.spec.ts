import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulatopbar', variants: ['default'] }, [
  { selector: '.tb-crumb', count: 2 },
  { selector: '.tb-search .n-field-box', count: 1 },
])
densitySuite({ storyId: 'nebulatopbar', variants: ['movil'] }, [
  { selector: '.tb-menu', count: 1 },
  { selector: '.tb-end .btn', count: 1 },
])
densityShrinksSuite({ storyId: 'nebulatopbar', variants: ['default'] }, 'default', '.tb-search .n-field-box')
