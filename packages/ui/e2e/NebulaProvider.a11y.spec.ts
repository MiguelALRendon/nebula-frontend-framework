import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaprovider'
const ESTADOS: readonly string[] = VARIANTS.NebulaProvider

axeSuite({ storyId: ID, variants: ESTADOS })
