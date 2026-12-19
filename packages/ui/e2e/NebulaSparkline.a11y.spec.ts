import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulasparkline'
const ESTADOS: readonly string[] = VARIANTS.NebulaSparkline

axeSuite({ storyId: ID, variants: ESTADOS })
