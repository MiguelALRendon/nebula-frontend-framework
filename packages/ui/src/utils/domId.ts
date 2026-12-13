export const domId = (scope: string, part: string, id: string): string => `${scope}-${part}-${encodeURIComponent(id)}`
