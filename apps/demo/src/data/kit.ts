import type { CascaderNode, ComboboxOption, MultiSelectOption, TreeNode } from '@miguelalrendon/ui'
import { clients, users } from './mock'

export const clientOptions: ComboboxOption[] = clients.map((client) => ({ value: client.id, label: client.name, hint: client.city }))

export const peopleOptions: MultiSelectOption[] = users.map((user) => ({ value: user.id, label: user.name }))

export const places: CascaderNode[] = [
  {
    value: 'mx',
    label: 'México',
    children: [
      {
        value: 'jal',
        label: 'Jalisco',
        children: [
          { value: 'gdl', label: 'Guadalajara' },
          { value: 'zap', label: 'Zapopan' },
        ],
      },
      { value: 'nl', label: 'Nuevo León', children: [{ value: 'mty', label: 'Monterrey' }] },
    ],
  },
  { value: 'co', label: 'Colombia', children: [{ value: 'ant', label: 'Antioquia', children: [{ value: 'med', label: 'Medellín' }] }] },
]

export const accounts: TreeNode[] = [
  {
    id: 'activo',
    label: 'Activo',
    children: [
      { id: 'caja', label: 'Caja y bancos' },
      { id: 'cobrar', label: 'Cuentas por cobrar' },
    ],
  },
  { id: 'pasivo', label: 'Pasivo', hasChildren: true },
  { id: 'capital', label: 'Capital', disabled: true },
]

export const loadAccounts = (node: TreeNode): Promise<TreeNode[]> =>
  new Promise((resolve) =>
    setTimeout(
      () =>
        resolve([
          { id: `${node.id}-proveedores`, label: 'Proveedores' },
          { id: `${node.id}-impuestos`, label: 'Impuestos por pagar' },
        ]),
      400,
    ),
  )
