import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { applyCombo, type Combo } from './matrix'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const STORY_ROOT = '[data-testid="story-root"]'

export interface AuditResult {
  violations: { id: string; nodes: number }[]
  contrastIncomplete: number
}

export async function auditStory(page: Page, storyUrl: string, combo?: Combo): Promise<AuditResult> {
  await page.goto(storyUrl)
  await page.locator(STORY_ROOT).waitFor()
  if (combo) await applyCombo(page, combo)
  const results = await new AxeBuilder({ page }).include(STORY_ROOT).withTags(WCAG_TAGS).analyze()
  return {
    violations: results.violations.map((violation) => ({ id: violation.id, nodes: violation.nodes.length })),
    contrastIncomplete: results.incomplete.filter((item) => item.id === 'color-contrast').reduce((sum, item) => sum + item.nodes.length, 0),
  }
}

export function auditFailures(result: AuditResult, contrastMeasured: boolean): string[] {
  const failures = result.violations.map((violation) => `${violation.id} (${violation.nodes})`)
  if (result.contrastIncomplete > 0 && !contrastMeasured) failures.push(`color-contrast incompleto (${result.contrastIncomplete})`)
  return failures
}
