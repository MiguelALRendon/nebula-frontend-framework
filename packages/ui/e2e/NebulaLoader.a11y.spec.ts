import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaloader'
const ESTADOS: readonly string[] = VARIANTS.NebulaLoader

axeSuite({ storyId: ID, variants: ESTADOS })
