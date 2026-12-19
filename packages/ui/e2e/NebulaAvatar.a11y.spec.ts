import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaavatar'
const ESTADOS: readonly string[] = VARIANTS.NebulaAvatar

axeSuite({ storyId: ID, variants: ESTADOS })
