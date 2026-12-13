import { densitySuite } from './suites'

densitySuite({ storyId: 'nebulabreadcrumb', variants: ['default'] }, [
  { selector: '.bc-link', count: 2 },
  { selector: '.bc-current', count: 1 },
])
densitySuite({ storyId: 'nebulabreadcrumb', variants: ['larga'] }, [{ selector: '.bc-link', count: 3 }])
