import { NEBULA_I18N, type NebulaI18n } from '../../src/utils/i18n'

export const echoI18n: NebulaI18n = {
  locale: 'es',
  t: (key, params) => (key.endsWith('.weekdays') ? '⟦0⟧,⟦1⟧,⟦2⟧,⟦3⟧,⟦4⟧,⟦5⟧,⟦6⟧' : `⟦${key}${params ? ` ${JSON.stringify(params)}` : ''}⟧`),
}

export const provideI18n = (instance: NebulaI18n) => ({ [NEBULA_I18N as symbol]: instance })
