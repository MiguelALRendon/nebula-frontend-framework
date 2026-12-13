import { projectById } from '@/data/mock'
import { openDetail, openView } from '@/stores/workspace'

export function openProject(id: string) {
  openView('projects', { activateIt: false })
  openDetail('projects', `project:${id}`, 'projectDetail', projectById(id)?.name ?? id, 'folder', { id })
}

export function newProject() {
  openView('projects', { activateIt: false })
  openDetail('projects', 'project:new', 'projectForm', 'Nuevo proyecto', 'addcircle', {})
}

export function editProject(id: string) {
  openView('projects', { activateIt: false })
  openDetail('projects', `project-edit:${id}`, 'projectForm', `Editar ${id}`, 'edit', { id })
}
