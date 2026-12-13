import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulaquerybuilder', variants: ['plana'] }, [
  { selector: '[role=radio]', count: 2 },
  { selector: '.n-field .control, .n-field-box', count: 6 },
  { selector: 'button.remove', count: 2 },
  { selector: 'button.add-condition, button.add-group', count: 2 },
])
densityShrinksSuite({ storyId: 'nebulaquerybuilder', variants: ['plana'] }, 'plana', 'button.add-condition, button.remove')
