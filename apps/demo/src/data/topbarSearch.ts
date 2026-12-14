import { projects, clients, type Project } from '@/data/mock'

export function searchTopbar(query: string): { projects: Project[]; clients: typeof clients } {
  const s = query.trim().toLowerCase()
  if (!s) return { projects: [], clients: [] }
  return {
    projects: projects.filter((p) => (p.name + p.id).toLowerCase().includes(s)).slice(0, 5),
    clients: clients.filter((c) => c.name.toLowerCase().includes(s)).slice(0, 2),
  }
}
