import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebuladonutchart'
const ESTADOS: readonly string[] = VARIANTS.NebulaDonutChart

axeSuite({ storyId: ID, variants: ESTADOS })
