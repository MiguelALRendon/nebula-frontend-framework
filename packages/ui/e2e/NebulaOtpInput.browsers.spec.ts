import { browsersSuite } from './suites'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulaotpinput', variants: [...VARIANTS.NebulaOtpInput] }, '.otp')
