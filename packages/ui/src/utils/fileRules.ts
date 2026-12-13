export interface UploadRejection {
  file: File
  reason: 'type' | 'size' | 'count'
}
export interface FileLimits {
  accept?: string[]
  maxSize?: number
  capacity: number
}

export function acceptsFile(file: File, accept?: string[]): boolean {
  if (!accept?.length) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return accept.some((rule) => {
    const value = rule.trim().toLowerCase()
    if (value.startsWith('.')) return name.endsWith(value)
    if (value.endsWith('/*')) return type.startsWith(value.slice(0, -1))
    return type === value
  })
}

export function partitionFiles(files: File[], { accept, maxSize, capacity }: FileLimits): { accepted: File[]; refused: UploadRejection[] } {
  const accepted: File[] = []
  const refused: UploadRejection[] = []
  for (const file of files) {
    if (!acceptsFile(file, accept)) refused.push({ file, reason: 'type' })
    else if (maxSize !== undefined && file.size > maxSize) refused.push({ file, reason: 'size' })
    else if (accepted.length >= capacity) refused.push({ file, reason: 'count' })
    else accepted.push(file)
  }
  return { accepted, refused }
}
