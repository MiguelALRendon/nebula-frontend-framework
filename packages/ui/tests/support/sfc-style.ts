import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { topLevelRules } from './css-rules'

const SRC = resolve(__dirname, '../../src')

export const sfcSource = (relative: string): string => readFileSync(resolve(SRC, relative), 'utf8')

export const sfcStyle = (relative: string): string =>
  [...sfcSource(relative).matchAll(/<style(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1]).join('\n')

export const declaredIn = (relative: string, selector: string, property: string): string | undefined =>
  topLevelRules(sfcStyle(relative))
    .filter((rule) => rule.selectors.includes(selector) && rule.declarations.has(property))
    .at(-1)
    ?.declarations.get(property)

export const mediaWidths = (relative: string): string[] => [...sfcStyle(relative).matchAll(/@media\s*\(([^)]*)\)/g)].map((match) => match[1].trim())
