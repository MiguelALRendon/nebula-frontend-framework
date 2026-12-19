import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaskeleton'
const ESTADOS: readonly string[] = VARIANTS.NebulaSkeleton

axeSuite({ storyId: ID, variants: ESTADOS })
