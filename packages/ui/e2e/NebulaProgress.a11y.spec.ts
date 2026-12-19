import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'
import { reducedMotionSuite } from './keyboardSuites'

const ID = 'nebulaprogress'
const ESTADOS: readonly string[] = VARIANTS.NebulaProgress

axeSuite({ storyId: ID, variants: ESTADOS })

reducedMotionSuite(ID, 'tonos', '.fill')
