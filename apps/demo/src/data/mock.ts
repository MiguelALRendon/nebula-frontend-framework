import { TODAY_ISO } from './clock'
import { reactive } from 'vue'
import { type IconName } from '@nebula/ui'

export type Tone = 'success' | 'info' | 'warning' | 'error' | 'neutral'

export interface User {
  id: string
  name: string
  role: string
  email: string
  hue: number
  team: string
}
export interface Client {
  id: string
  name: string
  sector: string
  city: string
  contact: string
  email: string
  projects: number
  mrr: number
  hue: number
}
export type ProjectStatus = 'curso' | 'completado' | 'riesgo' | 'bloqueado' | 'planificacion'
export interface Project {
  id: string
  name: string
  client: string
  status: ProjectStatus
  priority: 'Alta' | 'Media' | 'Baja'
  owners: string[]
  progress: number
  start: string
  due: string
  budget: number
  description: string
  tasks: number
}
export interface Task {
  id: string
  title: string
  project: string
  assignee: string
  status: 'pendiente' | 'curso' | 'revision' | 'hecha'
  due: string
  priority: 'Alta' | 'Media' | 'Baja'
}
export interface ActivityItem {
  id: string
  type: 'estado' | 'comentario' | 'creado' | 'actualizado' | 'archivo' | 'asignacion'
  user: string
  text: string
  target: string
  date: string
  detail?: string
}

export const users: User[] = [
  { id: 'u1', name: 'Valeria Montoya', role: 'Directora de operaciones', email: 'valeria.montoya@nebula.app', hue: 158, team: 't1' },
  { id: 'u2', name: 'Andrés Cifuentes', role: 'Líder de producto', email: 'andres.cifuentes@nebula.app', hue: 205, team: 't1' },
  { id: 'u3', name: 'Mariana Ferrer', role: 'Diseñadora senior', email: 'mariana.ferrer@nebula.app', hue: 330, team: 't2' },
  { id: 'u4', name: 'Joaquín Salazar', role: 'Ingeniero de plataforma', email: 'joaquin.salazar@nebula.app', hue: 36, team: 't3' },
  { id: 'u5', name: 'Camila Ibáñez', role: 'Analista de datos', email: 'camila.ibanez@nebula.app', hue: 270, team: 't3' },
  { id: 'u6', name: 'Rodrigo Valdés', role: 'Gerente de cuentas', email: 'rodrigo.valdes@nebula.app', hue: 14, team: 't4' },
  { id: 'u7', name: 'Lucía Peñaloza', role: 'Desarrolladora frontend', email: 'lucia.penaloza@nebula.app', hue: 180, team: 't2' },
  { id: 'u8', name: 'Tomás Argüello', role: 'Desarrollador backend', email: 'tomas.arguello@nebula.app', hue: 120, team: 't3' },
  { id: 'u9', name: 'Renata Quiroz', role: 'Coordinadora de proyectos', email: 'renata.quiroz@nebula.app', hue: 300, team: 't1' },
  { id: 'u10', name: 'Emilio Barragán', role: 'Especialista QA', email: 'emilio.barragan@nebula.app', hue: 55, team: 't3' },
]
export const me = users[0]
export const userById = (id: string) => users.find((u) => u.id === id)!

export const teams = [
  { id: 't1', name: 'Operaciones', icon: 'zap' as IconName, focus: 'Coordinación y entregas', load: 78 },
  { id: 't2', name: 'Diseño y experiencia', icon: 'palette' as IconName, focus: 'Producto y marca', load: 64 },
  { id: 't3', name: 'Plataforma', icon: 'layers' as IconName, focus: 'Ingeniería y datos', load: 91 },
  { id: 't4', name: 'Cuentas', icon: 'briefcase' as IconName, focus: 'Relación con clientes', load: 52 },
]

export const clients: Client[] = [
  {
    id: 'c1',
    name: 'Hidrobox Logística',
    sector: 'Logística',
    city: 'Monterrey',
    contact: 'Paola Treviño',
    email: 'paola@hidrobox.mx',
    projects: 4,
    mrr: 18400,
    hue: 200,
  },
  { id: 'c2', name: 'Casa Marea', sector: 'Hospitalidad', city: 'Mérida', contact: 'Iván Cetina', email: 'ivan@casamarea.mx', projects: 3, mrr: 9200, hue: 18 },
  {
    id: 'c3',
    name: 'Clínica Alba',
    sector: 'Salud',
    city: 'Guadalajara',
    contact: 'Dra. Elena Roque',
    email: 'elena@clinicaalba.mx',
    projects: 5,
    mrr: 24100,
    hue: 340,
  },
  {
    id: 'c4',
    name: 'Fundación Raíces',
    sector: 'Sin fines de lucro',
    city: 'Oaxaca',
    contact: 'Sofía Mendoza',
    email: 'sofia@raices.org',
    projects: 2,
    mrr: 4300,
    hue: 120,
  },
  {
    id: 'c5',
    name: 'Taller Ónix',
    sector: 'Manufactura',
    city: 'Querétaro',
    contact: 'Gustavo Lara',
    email: 'glara@talleronix.mx',
    projects: 3,
    mrr: 12750,
    hue: 260,
  },
  {
    id: 'c6',
    name: 'Verde Mercado',
    sector: 'Comercio',
    city: 'Puebla',
    contact: 'Daniela Ortuño',
    email: 'daniela@verdemercado.mx',
    projects: 4,
    mrr: 15600,
    hue: 150,
  },
  {
    id: 'c7',
    name: 'Atlas Seguros',
    sector: 'Finanzas',
    city: 'Ciudad de México',
    contact: 'Héctor Almazán',
    email: 'halmazan@atlas.mx',
    projects: 6,
    mrr: 41800,
    hue: 45,
  },
  {
    id: 'c8',
    name: 'Aula Cometa',
    sector: 'Educación',
    city: 'León',
    contact: 'Brenda Ugalde',
    email: 'brenda@aulacometa.mx',
    projects: 2,
    mrr: 6900,
    hue: 290,
  },
]
export const clientById = (id: string) => clients.find((c) => c.id === id)!

export const statusMeta: Record<ProjectStatus, { label: string; tone: Tone; icon: IconName }> = {
  curso: { label: 'En curso', tone: 'info', icon: 'refresh' },
  completado: { label: 'Completado', tone: 'success', icon: 'success' },
  riesgo: { label: 'En riesgo', tone: 'warning', icon: 'warning' },
  bloqueado: { label: 'Bloqueado', tone: 'error', icon: 'error' },
  planificacion: { label: 'Planificación', tone: 'neutral', icon: 'clock' },
}

const P = (
  n: number,
  name: string,
  client: string,
  status: ProjectStatus,
  priority: Project['priority'],
  owners: string[],
  progress: number,
  start: string,
  due: string,
  budget: number,
  tasks: number,
  description: string,
): Project => ({ id: `PRY-${1000 + n}`, name, client, status, priority, owners, progress, start, due, budget, tasks, description })

const projectsSeed: Project[] = [
  P(
    42,
    'Portal de seguimiento de envíos',
    'c1',
    'curso',
    'Alta',
    ['u2', 'u7', 'u8'],
    68,
    '2026-08-17',
    '2026-12-18',
    480000,
    34,
    'Rediseño completo del portal donde los clientes de Hidrobox consultan el estado de sus envíos en tiempo real, con alertas por excepción y rutas visibles en mapa.',
  ),
  P(
    43,
    'Sistema de reservas Casa Marea',
    'c2',
    'riesgo',
    'Alta',
    ['u1', 'u9'],
    41,
    '2026-09-02',
    '2026-12-05',
    215000,
    22,
    'Motor de reservas con disponibilidad por temporada, política de cancelación flexible y conciliación con el PMS del hotel.',
  ),
  P(
    44,
    'Expediente clínico unificado',
    'c3',
    'curso',
    'Alta',
    ['u4', 'u5', 'u10'],
    57,
    '2026-07-06',
    '2027-01-29',
    920000,
    58,
    'Consolidación de expedientes de seis sedes en un único modelo, con control de acceso por rol y bitácora de auditoría.',
  ),
  P(
    45,
    'Tablero de donaciones',
    'c4',
    'completado',
    'Baja',
    ['u3'],
    100,
    '2026-05-11',
    '2026-09-30',
    96000,
    14,
    'Panel público de transparencia con aportaciones por campaña y su avance contra la meta anual.',
  ),
  P(
    46,
    'Monitoreo de línea de producción',
    'c5',
    'bloqueado',
    'Alta',
    ['u8', 'u4'],
    33,
    '2026-08-24',
    '2026-12-22',
    540000,
    29,
    'Captura de telemetría de máquinas CNC y detección temprana de paros. Detenido por la falta de acceso a la red de planta.',
  ),
  P(
    47,
    'Catálogo omnicanal',
    'c6',
    'curso',
    'Media',
    ['u7', 'u3'],
    74,
    '2026-06-15',
    '2026-12-12',
    310000,
    31,
    'Catálogo único de productos sincronizado entre tienda en línea, punto de venta y marketplaces.',
  ),
  P(
    48,
    'Cotizador de pólizas',
    'c7',
    'curso',
    'Alta',
    ['u2', 'u6', 'u8'],
    62,
    '2026-07-27',
    '2027-02-14',
    1250000,
    63,
    'Cotizador autoservicio para seguros de auto y hogar con reglas actuariales versionadas.',
  ),
  P(
    49,
    'Plataforma de tareas escolares',
    'c8',
    'planificacion',
    'Media',
    ['u9'],
    8,
    '2026-11-30',
    '2027-03-26',
    188000,
    9,
    'Entrega y revisión de tareas con retroalimentación por voz para estudiantes de primaria alta.',
  ),
  P(
    50,
    'Migración de facturación',
    'c7',
    'riesgo',
    'Alta',
    ['u4', 'u5'],
    49,
    '2026-08-03',
    '2026-12-09',
    760000,
    41,
    'Migración del motor de facturación a la nueva plataforma con doble escritura y conciliación diaria.',
  ),
  P(
    51,
    'App de rutas de reparto',
    'c1',
    'curso',
    'Media',
    ['u7', 'u10'],
    52,
    '2026-09-14',
    '2027-01-15',
    275000,
    26,
    'Aplicación móvil para repartidores con optimización de ruta y prueba de entrega con fotografía.',
  ),
  P(
    52,
    'Programa de lealtad',
    'c6',
    'completado',
    'Media',
    ['u3', 'u6'],
    100,
    '2026-04-20',
    '2026-10-21',
    142000,
    17,
    'Esquema de puntos y niveles con canje en tienda física y digital.',
  ),
  P(
    53,
    'Intranet clínica',
    'c3',
    'planificacion',
    'Baja',
    ['u9', 'u1'],
    12,
    '2026-12-01',
    '2027-04-30',
    164000,
    11,
    'Portal interno de comunicados, turnos y protocolos para el personal médico.',
  ),
  P(
    54,
    'Auditoría de accesibilidad',
    'c2',
    'completado',
    'Media',
    ['u3', 'u7'],
    100,
    '2026-09-21',
    '2026-11-06',
    58000,
    8,
    'Evaluación WCAG 2.2 AA del sitio y plan de correcciones priorizado.',
  ),
  P(
    55,
    'Gemelo digital de planta',
    'c5',
    'curso',
    'Media',
    ['u5', 'u8'],
    28,
    '2026-10-05',
    '2027-03-12',
    690000,
    37,
    'Modelo simulado de la planta para probar cambios de distribución antes de ejecutarlos.',
  ),
  P(
    56,
    'Rediseño de la marca web',
    'c4',
    'curso',
    'Baja',
    ['u3'],
    83,
    '2026-08-10',
    '2026-11-27',
    72000,
    12,
    'Actualización del sitio institucional con nueva narrativa visual y cuaderno de marca.',
  ),
  P(
    57,
    'Conciliación bancaria automática',
    'c7',
    'riesgo',
    'Alta',
    ['u5', 'u2'],
    37,
    '2026-09-28',
    '2027-01-08',
    430000,
    33,
    'Cruce automático de movimientos bancarios con pólizas contables y detección de partidas huérfanas.',
  ),
  P(
    58,
    'Chat de soporte con IA',
    'c8',
    'curso',
    'Media',
    ['u2', 'u8'],
    45,
    '2026-10-12',
    '2027-02-05',
    205000,
    19,
    'Asistente conversacional para dudas frecuentes de familias, con escalamiento a personal humano.',
  ),
  P(
    59,
    'Panel de ocupación',
    'c2',
    'planificacion',
    'Baja',
    ['u9'],
    5,
    '2026-12-07',
    '2027-02-26',
    83000,
    6,
    'Indicadores de ocupación y tarifa media por habitación y canal.',
  ),
  P(
    60,
    'Agenda inteligente de citas',
    'c3',
    'curso',
    'Alta',
    ['u7', 'u1', 'u10'],
    71,
    '2026-07-20',
    '2026-12-16',
    390000,
    35,
    'Agenda que reduce huecos y ausencias mediante recordatorios y sobreventa controlada.',
  ),
  P(
    61,
    'Inventario con lector QR',
    'c6',
    'bloqueado',
    'Media',
    ['u4'],
    24,
    '2026-10-19',
    '2027-01-22',
    168000,
    15,
    'Conteo de inventario con lectura de códigos QR. En pausa por cambio de proveedor de hardware.',
  ),
  P(
    62,
    'Mesa de ayuda interna',
    'c1',
    'completado',
    'Baja',
    ['u6', 'u9'],
    100,
    '2026-05-25',
    '2026-10-09',
    119000,
    13,
    'Sistema de tickets internos con acuerdos de nivel de servicio y reportes semanales.',
  ),
  P(
    63,
    'API pública de partners',
    'c7',
    'curso',
    'Alta',
    ['u8', 'u4', 'u10'],
    59,
    '2026-08-31',
    '2027-01-30',
    840000,
    48,
    'API versionada con límites por socio, sandbox y documentación interactiva.',
  ),
  P(
    64,
    'Evaluación de impacto',
    'c4',
    'planificacion',
    'Media',
    ['u5'],
    15,
    '2026-12-14',
    '2027-05-14',
    99000,
    7,
    'Medición del impacto de los programas comunitarios con indicadores trimestrales.',
  ),
]
export const PROJECT_NAME_MAX = 80

export const projects = reactive(projectsSeed) as Project[]
export const projectById = (id: string) => projects.find((p) => p.id === id)

const tasksSeed: Task[] = [
  { id: 'TSK-3201', title: 'Definir mapa de estados del envío', project: 'PRY-1042', assignee: 'u2', status: 'hecha', due: '2026-11-12', priority: 'Alta' },
  { id: 'TSK-3202', title: 'Implementar vista de ruta en mapa', project: 'PRY-1042', assignee: 'u7', status: 'curso', due: '2026-11-26', priority: 'Alta' },
  { id: 'TSK-3203', title: 'Alertas por excepción vía correo', project: 'PRY-1042', assignee: 'u8', status: 'revision', due: '2026-11-24', priority: 'Media' },
  {
    id: 'TSK-3204',
    title: 'Pruebas de carga con 5 000 envíos',
    project: 'PRY-1042',
    assignee: 'u10',
    status: 'pendiente',
    due: '2026-12-03',
    priority: 'Media',
  },
  { id: 'TSK-3205', title: 'Documentar contratos de la API', project: 'PRY-1042', assignee: 'u8', status: 'pendiente', due: '2026-12-08', priority: 'Baja' },
  { id: 'TSK-3206', title: 'Revisar política de cancelación', project: 'PRY-1043', assignee: 'u9', status: 'revision', due: '2026-11-22', priority: 'Alta' },
  { id: 'TSK-3207', title: 'Conciliar con el PMS del hotel', project: 'PRY-1043', assignee: 'u1', status: 'curso', due: '2026-11-28', priority: 'Alta' },
  { id: 'TSK-3208', title: 'Modelo de roles del expediente', project: 'PRY-1044', assignee: 'u4', status: 'curso', due: '2026-11-25', priority: 'Alta' },
  { id: 'TSK-3209', title: 'Bitácora de auditoría inmutable', project: 'PRY-1044', assignee: 'u5', status: 'pendiente', due: '2026-12-10', priority: 'Alta' },
  { id: 'TSK-3210', title: 'Migrar sede Guadalajara norte', project: 'PRY-1044', assignee: 'u10', status: 'hecha', due: '2026-11-09', priority: 'Media' },
  { id: 'TSK-3211', title: 'Gestionar acceso a red de planta', project: 'PRY-1046', assignee: 'u8', status: 'pendiente', due: '2026-11-21', priority: 'Alta' },
  { id: 'TSK-3212', title: 'Normalizar etiquetas de producto', project: 'PRY-1047', assignee: 'u3', status: 'hecha', due: '2026-11-10', priority: 'Media' },
  { id: 'TSK-3213', title: 'Sincronizar precios con marketplace', project: 'PRY-1047', assignee: 'u7', status: 'curso', due: '2026-11-27', priority: 'Media' },
  { id: 'TSK-3214', title: 'Reglas actuariales de hogar v3', project: 'PRY-1048', assignee: 'u2', status: 'revision', due: '2026-11-23', priority: 'Alta' },
  { id: 'TSK-3215', title: 'Simulador de prima en tiempo real', project: 'PRY-1048', assignee: 'u8', status: 'curso', due: '2026-12-02', priority: 'Alta' },
  { id: 'TSK-3216', title: 'Doble escritura de facturas', project: 'PRY-1050', assignee: 'u4', status: 'curso', due: '2026-11-30', priority: 'Alta' },
  { id: 'TSK-3217', title: 'Reporte diario de diferencias', project: 'PRY-1050', assignee: 'u5', status: 'pendiente', due: '2026-12-01', priority: 'Media' },
  { id: 'TSK-3218', title: 'Prueba de entrega con fotografía', project: 'PRY-1051', assignee: 'u7', status: 'revision', due: '2026-11-25', priority: 'Media' },
  {
    id: 'TSK-3219',
    title: 'Optimizador de rutas: ventana horaria',
    project: 'PRY-1051',
    assignee: 'u10',
    status: 'pendiente',
    due: '2026-12-11',
    priority: 'Alta',
  },
  { id: 'TSK-3220', title: 'Entrevistas con personal de planta', project: 'PRY-1055', assignee: 'u5', status: 'hecha', due: '2026-11-05', priority: 'Baja' },
  { id: 'TSK-3221', title: 'Recordatorios por mensaje de texto', project: 'PRY-1060', assignee: 'u7', status: 'curso', due: '2026-11-24', priority: 'Alta' },
  {
    id: 'TSK-3222',
    title: 'Algoritmo de sobreventa controlada',
    project: 'PRY-1060',
    assignee: 'u1',
    status: 'revision',
    due: '2026-11-29',
    priority: 'Media',
  },
  { id: 'TSK-3223', title: 'Límites de uso por socio', project: 'PRY-1063', assignee: 'u8', status: 'curso', due: '2026-11-26', priority: 'Alta' },
  {
    id: 'TSK-3224',
    title: 'Entorno sandbox con datos sintéticos',
    project: 'PRY-1063',
    assignee: 'u4',
    status: 'pendiente',
    due: '2026-12-06',
    priority: 'Media',
  },
  { id: 'TSK-3225', title: 'Cuaderno de marca: versión final', project: 'PRY-1056', assignee: 'u3', status: 'revision', due: '2026-11-22', priority: 'Baja' },
  { id: 'TSK-3226', title: 'Flujo de escalamiento a humano', project: 'PRY-1058', assignee: 'u2', status: 'curso', due: '2026-12-04', priority: 'Media' },
  { id: 'TSK-3227', title: 'Detección de partidas huérfanas', project: 'PRY-1057', assignee: 'u5', status: 'curso', due: '2026-11-27', priority: 'Alta' },
]
export const tasks = reactive(tasksSeed) as Task[]
export const taskStatusMeta = {
  pendiente: { label: 'Pendiente', tone: 'neutral' as Tone, icon: 'clock' as IconName },
  curso: { label: 'En curso', tone: 'info' as Tone, icon: 'refresh' as IconName },
  revision: { label: 'En revisión', tone: 'warning' as Tone, icon: 'eye' as IconName },
  hecha: { label: 'Hecha', tone: 'success' as Tone, icon: 'success' as IconName },
}

export const activity: ActivityItem[] = [
  {
    id: 'a1',
    type: 'estado',
    user: 'u4',
    text: 'cambió el estado de',
    target: 'Migración de facturación',
    date: '2026-11-20T09:42',
    detail: 'En curso → En riesgo',
  },
  {
    id: 'a2',
    type: 'comentario',
    user: 'u9',
    text: 'comentó en',
    target: 'Sistema de reservas Casa Marea',
    date: '2026-11-20T09:15',
    detail: '«Iván confirmó que el PMS entrega disponibilidad cada 5 minutos, no en vivo. Necesitamos ajustar la estrategia de caché.»',
  },
  { id: 'a3', type: 'creado', user: 'u2', text: 'creó la tarea', target: 'Simulador de prima en tiempo real', date: '2026-11-20T08:58' },
  {
    id: 'a4',
    type: 'archivo',
    user: 'u3',
    text: 'adjuntó 3 archivos a',
    target: 'Rediseño de la marca web',
    date: '2026-11-19T18:20',
    detail: 'cuaderno-marca-v4.pdf · paleta-final.fig · tipografias.zip',
  },
  {
    id: 'a5',
    type: 'actualizado',
    user: 'u8',
    text: 'actualizó el presupuesto de',
    target: 'API pública de partners',
    date: '2026-11-19T17:05',
    detail: '$780,000 → $840,000',
  },
  { id: 'a6', type: 'asignacion', user: 'u1', text: 'asignó a Lucía Peñaloza en', target: 'Agenda inteligente de citas', date: '2026-11-19T15:31' },
  {
    id: 'a7',
    type: 'estado',
    user: 'u10',
    text: 'marcó como hecha',
    target: 'Migrar sede Guadalajara norte',
    date: '2026-11-19T12:47',
    detail: 'En revisión → Hecha',
  },
  {
    id: 'a8',
    type: 'comentario',
    user: 'u5',
    text: 'comentó en',
    target: 'Conciliación bancaria automática',
    date: '2026-11-19T11:02',
    detail: '«El 4 % de las partidas huérfanas proviene de un solo banco; propongo una regla específica.»',
  },
  { id: 'a9', type: 'creado', user: 'u6', text: 'registró al cliente', target: 'Aula Cometa', date: '2026-11-18T16:40' },
  {
    id: 'a10',
    type: 'estado',
    user: 'u8',
    text: 'bloqueó',
    target: 'Monitoreo de línea de producción',
    date: '2026-11-18T13:14',
    detail: 'En curso → Bloqueado · falta acceso a red de planta',
  },
  {
    id: 'a11',
    type: 'actualizado',
    user: 'u7',
    text: 'movió la fecha límite de',
    target: 'Catálogo omnicanal',
    date: '2026-11-18T10:22',
    detail: '05 dic → 12 dic',
  },
  { id: 'a12', type: 'asignacion', user: 'u9', text: 'añadió a Emilio Barragán a', target: 'Expediente clínico unificado', date: '2026-11-17T17:50' },
  {
    id: 'a13',
    type: 'archivo',
    user: 'u5',
    text: 'subió el informe de',
    target: 'Gemelo digital de planta',
    date: '2026-11-17T14:03',
    detail: 'hallazgos-entrevistas.pdf',
  },
  {
    id: 'a14',
    type: 'comentario',
    user: 'u6',
    text: 'comentó en',
    target: 'Cotizador de pólizas',
    date: '2026-11-17T09:35',
    detail: '«Atlas pidió incluir la cobertura de daños por agua en la primera versión.»',
  },
  { id: 'a15', type: 'estado', user: 'u3', text: 'completó', target: 'Auditoría de accesibilidad', date: '2026-11-06T18:00', detail: 'En curso → Completado' },
]

export const activityMeta: Record<ActivityItem['type'], { label: string; icon: IconName; tone: Tone }> = {
  estado: { label: 'Cambio de estado', icon: 'refresh', tone: 'info' },
  comentario: { label: 'Comentario', icon: 'comment', tone: 'neutral' },
  creado: { label: 'Registro creado', icon: 'addcircle', tone: 'success' },
  actualizado: { label: 'Actualización', icon: 'edit', tone: 'warning' },
  archivo: { label: 'Archivo', icon: 'clip', tone: 'neutral' },
  asignacion: { label: 'Asignación', icon: 'userplus', tone: 'info' },
}

export const weeklyActivity = {
  labels: ['L', 'M', 'X', 'J', 'V', 'S', 'D'],
  created: [14, 22, 18, 27, 24, 6, 4],
  done: [9, 16, 21, 19, 29, 8, 3],
}
export const monthlyDelivery = {
  labels: ['Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov'],
  planned: [38, 44, 41, 52, 58, 61],
  delivered: [34, 41, 43, 47, 56, 52],
}
export const monthlyRevenue = [182, 196, 204, 221, 238, 247]

export const dueSoon = TODAY_ISO
