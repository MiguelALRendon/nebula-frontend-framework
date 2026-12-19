import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'
import { teleportedAxeSuite } from './keyboardSuites'

const ID = 'nebulafloatingbar'
const ESTADOS: readonly string[] = VARIANTS.NebulaFloatingBar

axeSuite({ storyId: ID, variants: ESTADOS })

teleportedAxeSuite(ID, 'varios-botones', '[role=toolbar]')
