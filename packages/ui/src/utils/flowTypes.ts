import type { Component } from 'vue'

export interface FlowNode {
  id: string
  label: string
  position: { x: number; y: number }
}

export interface FlowEdge {
  id: string
  source: string
  target: string
}

export interface FlowModel {
  nodes: FlowNode[]
  edges: FlowEdge[]
}

export type FlowErrorReason = 'invalid-edge' | 'duplicate-node' | 'load-failed'

export type EdgeProblem = 'self' | 'duplicate' | 'missing'

export const EDGE_PROBLEM_KEYS: Record<EdgeProblem, string> = { self: 'selfEdge', duplicate: 'duplicateEdge', missing: 'missingNode' }

export interface FlowInstance {
  fitView: (options?: { duration?: number; padding?: number }) => unknown
  zoomIn: (options?: { duration?: number }) => unknown
  zoomOut: (options?: { duration?: number }) => unknown
}

export interface FlowLibrary {
  VueFlow: Component
}
