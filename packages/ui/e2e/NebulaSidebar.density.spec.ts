import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulasidebar', variants: ['default'] }, [
  { selector: '.sb-item', count: 4 },
  { selector: '.sb-toggle-group', count: 1 },
  { selector: '.sb-collapse', count: 1 },
  { selector: '.sb-search .n-field-box', count: 1 },
])
densitySuite({ storyId: 'nebulasidebar', variants: ['colapsado'] }, [
  { selector: '.sb-item', count: 4 },
  { selector: '.sb-search-mini', count: 1 },
])
densityShrinksSuite({ storyId: 'nebulasidebar', variants: ['default'] }, 'default', '.sb-item')
