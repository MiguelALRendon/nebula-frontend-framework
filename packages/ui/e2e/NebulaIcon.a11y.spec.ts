import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaicon'
const ESTADOS: readonly string[] = VARIANTS.NebulaIcon

axeSuite({ storyId: ID, variants: ESTADOS })
