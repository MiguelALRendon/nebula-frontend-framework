import { densitySuite } from './suites'

densitySuite({ storyId: 'nebulapageheader', variants: ['default'] }, [
  { selector: '.bc-link', count: 3 },
  { selector: '.ph-actions button', count: 2 },
])
