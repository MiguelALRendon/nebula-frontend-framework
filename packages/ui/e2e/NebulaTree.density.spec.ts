import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulatree', variants: ['colapsado'] }, [
  { selector: '[role="treeitem"]', count: 3 },
  { selector: '.tree-toggle:not(.leaf)', count: 2 },
])
densityShrinksSuite({ storyId: 'nebulatree', variants: ['expandido'] }, 'expandido', '[role="treeitem"]')
