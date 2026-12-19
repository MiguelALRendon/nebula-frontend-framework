import type { Opt as SelectOption } from './NebulaSelect.vue'

export type FormControl = 'text' | 'number' | 'email' | 'textarea' | 'select' | 'checkbox' | 'switch' | 'date'

export type FormModel = Record<string, unknown>

export const VALIDATES_ON_CHANGE: readonly FormControl[] = ['select', 'checkbox', 'switch']

export interface FormRules {
  required?: boolean
  minLength?: number
  maxLength?: number
  min?: number
  max?: number
  pattern?: RegExp
  validate?: (value: unknown, model: FormModel) => string | undefined
}

export interface FormFieldDef {
  name: string
  label: string
  control: FormControl
  required?: boolean
  hint?: string
  options?: SelectOption[]
  rules?: FormRules
  visibleWhen?: (model: FormModel) => boolean
}

export interface FormSectionDef {
  id: string
  title: string
  description?: string
  showDescription?: boolean
  columns?: 1 | 2 | 3
  fields: FormFieldDef[]
}

export interface FormSchema {
  sections: FormSectionDef[]
}

export interface FormError {
  name: string
  label: string
  message: string
}
