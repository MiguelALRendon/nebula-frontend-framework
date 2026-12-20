import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const FORBIDDEN = ["from '@/", 'apps/demo', '@miguelalrendon/demo', 'data/mock', 'stores/workspace']

export const coupled = (code: string): string[] => FORBIDDEN.filter((mark) => code.includes(mark))

export const sourcesIn = (root: string): string[] => readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((file) => /\.(vue|ts)$/.test(file))

export const coupledFiles = (root: string): string[] => sourcesIn(root).filter((file) => coupled(readFileSync(join(root, file), 'utf8')).length)
